"""Lokale webserver voor Results Dashboard. Start met python -m app.server."""

from collections import OrderedDict
from concurrent.futures import Future, ThreadPoolExecutor
import argparse
import json
import os
import re
from datetime import datetime, timezone
from http import HTTPStatus
from http.client import HTTPException
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import Lock
from time import monotonic
from urllib.parse import unquote, urlencode, urlsplit
from urllib.request import urlopen

from app import kalender, links, namen


WEB = Path(__file__).resolve().parents[1] / "web"
VBL_BASE = "https://vblcb.wisseq.eu/VBLCB_WebService/data"
ROUTES = {
    ("clubs", ""): ("OrgDetailByGuid", "issguid", "clubs"),
    ("clubs", "leden"): ("RelatiesByOrgGuid", "orgguid", "leden"),
    ("clubs", "wedstrijden"): ("OrgMatchesByGuid", "issguid", "wedstrijden"),
    ("teams", "wedstrijden"): ("TeamMatchesByGuid", "teamguid", "wedstrijden"),
    ("reeksen", "klassement"): ("PouleByGuid", "Pouleguid", "klassement"),
}


def fields(record, names):
    if not isinstance(record, dict):
        raise ValueError("Ongeldig VBL-record")
    values = {name: record.get(name) for name in names.split()}
    if any(isinstance(v, (list, dict)) for v in values.values()):
        raise ValueError("Ongeldig VBL-veld")
    return values


def records(value):
    if not isinstance(value, list) or not all(isinstance(row, dict) for row in value):
        raise ValueError("Ongeldige VBL-lijst")
    return value


def club_details(record):
    club = fields(record, "guid naam stamNr website")
    address_fields = "straat huisNr postcode plaats land"
    club["adres"] = fields(record.get("adres") or {}, address_fields)
    club["teams"] = []
    for team in records(record.get("teams") or []):
        item = fields(team, "guid naam")
        item["naamKort"] = namen.ploeg(item["naam"])
        item["naamPloeg"] = namen.ploegaanduiding(item["naam"])
        item["poules"] = [fields(p, "guid naam") for p in records(team.get("poules") or [])]
        for poule in item["poules"]:
            poule["naamKort"] = namen.reeks(poule["naam"])
        club["teams"].append(item)
    club["bestuur"] = [fields(b, "kenmerk naam telefoon mobiel tel gsm email")
                       for b in records(record.get("bestuur") or [])]
    club["accomms"] = [
        {"naam": hall.get("naam"), "adres": fields(hall.get("adres") or {}, address_fields)}
        for hall in records(record.get("accomms") or [])
    ]
    return club


def view_record(kind, row):
    if kind == "clubs":
        return club_details(row)
    if kind == "leden":
        return fields(row, "lidNr naam vnaam cat gebdat")
    if kind == "klassement":
        result = fields(row, "guid naam")
        result["naamKort"] = namen.reeks(result["naam"])
        result["teams"] = [fields(team, "guid naam rangNr wedAant wedWinst wedVerloren wedNOKD wedPunt ptVoor ptTegen")
                           for team in records(row.get("teams") or [])]
        for team in result["teams"]:
            team["naamKort"] = namen.ploeg(team["naam"])
        return result
    if not {"tTNaam", "tUNaam"} <= row.keys():
        raise ValueError("Ongeldige wedstrijd")
    match = fields(row, "guid wedID datumString beginTijd tTGUID tUGUID tTNaam tUNaam uitslag accNaam pouleGUID pouleNaam")
    for field in ("datumString", "beginTijd", "tTNaam", "tUNaam", "uitslag", "accNaam", "pouleNaam"):
        if match[field] is not None and not isinstance(match[field], str):
            raise ValueError("Ongeldig wedstrijdveld")
    for field in ("tTNaam", "tUNaam"):
        match[field + "Kort"] = namen.ploeg(match[field])
        match[field + "Banner"] = namen.ploeg(match[field], banner=True)
    match["pouleNaamKort"] = namen.reeks(match["pouleNaam"])
    match["pouleNaamBanner"] = namen.reeks(match["pouleNaam"], banner=True)
    return match


def fetch_view(route, identifier):
    endpoint, parameter, kind = route
    url = f"{VBL_BASE}/{endpoint}?" + urlencode({parameter: identifier})
    with urlopen(url, timeout=12) as response:
        rows = records(json.load(response))
    if kind == "clubs" and (not rows or not all(row.get("naam") for row in rows)):
        raise ValueError("Ongeldige clubgegevens")
    items = [view_record(kind, row) for row in rows]
    if kind == "wedstrijden":
        items = kalender.sorteer(kalender.verrijk(item) for item in items)
    payload = {kind: items, "opgehaaldOp": datetime.now(timezone.utc).isoformat()}
    return links.voeg_toe(endpoint, identifier, payload)


# Versheidsduur in seconden. Een verlopen antwoord blijft bruikbaar bij bronuitval.
FRESH_SECONDS = {"wedstrijden": 60, "klassement": 300, "clubs": 4 * 3600, "leden": 4 * 3600}
VBL_ERRORS = (OSError, ValueError, HTTPException)


class ViewCache:
    def __init__(self, loader, clock=monotonic, capacity=512):
        self.loader = loader
        self.clock = clock
        self.capacity = capacity
        self.entries = OrderedDict()
        self.pending = {}
        self.lock = Lock()

    def get(self, route, identifier):
        key = (route, identifier)
        with self.lock:
            entry = self.entries.get(key)
            if entry is not None:
                self.entries.move_to_end(key)
                expires, payload = entry
                if self.clock() < expires:
                    return {**payload, "verouderd": False}
            pending = self.pending.get(key)
            if pending is None:
                pending = self.pending[key] = Future()
                owner = True
            else:
                owner = False

        # Gelijktijdige lezers delen deze verversing. Andere sleutels blijven bereikbaar.
        if not owner:
            return pending.result()
        try:
            try:
                payload = self.loader(route, identifier)
            except VBL_ERRORS:
                if entry is None:
                    raise
                result = {**entry[1], "verouderd": True}
            else:
                expires = self.clock() + FRESH_SECONDS[route[2]]
                with self.lock:
                    self.entries[key] = (expires, payload)
                    self.entries.move_to_end(key)
                    if len(self.entries) > self.capacity:
                        self.entries.popitem(last=False)
                result = {**payload, "verouderd": False}
            pending.set_result(result)
            return result
        except BaseException as error:
            pending.set_exception(error)
            raise
        finally:
            with self.lock:
                del self.pending[key]


view_cache = ViewCache(fetch_view)
team_pool = ThreadPoolExecutor(max_workers=8)


def oudste_ophaling(bronnen):
    """Bij verouderde bronnen telt de oudste daarvan, anders de oudste bron."""
    verouderd = [bron for bron in bronnen if bron.get("verouderd")]
    return {"opgehaaldOp": min(bron["opgehaaldOp"] for bron in verouderd or bronnen),
            "verouderd": bool(verouderd)}


def reeks_wedstrijden(poule_id, cache=view_cache, pool=team_pool):
    """Alle wedstrijden van een poule, samengesteld uit de kalenders van haar ploegen."""
    klassement = cache.get(ROUTES["reeksen", "klassement"], poule_id)
    team_ids = list(dict.fromkeys(team["guid"] for groep in klassement["klassement"]
                                  for team in groep["teams"] if team.get("guid")))

    def ploeg(team_id):
        try:
            return cache.get(ROUTES["teams", "wedstrijden"], team_id)
        except VBL_ERRORS:
            return None

    kalenders = [k for k in pool.map(ploeg, team_ids) if k is not None]
    if team_ids and not kalenders:
        raise ValueError("Geen ploegkalenders beschikbaar")
    wedstrijden = [w for k in kalenders for w in k["wedstrijden"] if w.get("pouleGUID") == poule_id]
    return {"wedstrijden": kalender.sorteer(kalender.uniek(wedstrijden)),
            "onvolledig": len(kalenders) < len(team_ids),
            **oudste_ophaling([klassement, *kalenders])}


class DashboardHandler(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(WEB), **kwargs)

    def end_headers(self):
        # Webbestanden altijd hervalideren, zodat HTML en JavaScript na een update bij elkaar passen.
        if not self.path.startswith("/api/"):
            self.send_header("Cache-Control", "no-cache")
        super().end_headers()

    def send_json(self, status, payload):
        body = json.dumps(payload, ensure_ascii=False).encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.send_header("Cache-Control", "no-store")
        self.end_headers()
        self.wfile.write(body)

    def do_GET(self):
        path = urlsplit(self.path).path
        if path == "/":
            self.path = "/results.html"
        if not path.startswith("/api/"):
            return super().do_GET()
        if path == "/api/config":
            return self.send_json(HTTPStatus.OK, {"googleMapsApiKey": os.environ.get("GOOGLE_MAPS_API_KEY", ""),
                                                  **links.clubweergave()})
        match = re.fullmatch(r"/api/(clubs|teams|reeksen)/([^/]+)(?:/([a-z]+))?", path)
        key = (match[1], match[3] or "") if match else None
        route = ROUTES.get(key) if key else None
        if not route and key != ("reeksen", "wedstrijden"):
            return self.send_json(HTTPStatus.NOT_FOUND, {"fout": "Onbekende API-route."})
        identifier = unquote(match[2])
        if not re.fullmatch(r"[A-Za-z0-9][A-Za-z0-9 ._-]{0,79}", identifier):
            return self.send_json(HTTPStatus.BAD_REQUEST, {"fout": "Ongeldige identificator."})
        try:
            data = view_cache.get(route, identifier) if route else reeks_wedstrijden(identifier)
        except VBL_ERRORS:
            return self.send_json(HTTPStatus.BAD_GATEWAY, {"fout": "VBL-gegevens tijdelijk onbeschikbaar."})
        self.send_json(HTTPStatus.OK, data)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description="Results Dashboard")
    parser.add_argument("--port", type=int, default=8764)
    args = parser.parse_args()
    with ThreadingHTTPServer(("127.0.0.1", args.port), DashboardHandler) as server:
        server.serve_forever()
