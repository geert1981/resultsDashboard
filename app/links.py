"""Clubweergave en externe links (statistieken en iCal) voor de frontend."""

import json
import re
from pathlib import Path
from urllib.parse import quote

STATS = "https://app.basketballstatsvlaanderen.be"
ICAL = "https://vblcal.wisseq.eu/vblcalsync/calsync.aspx?guid="

_CLUBS = json.loads(Path(__file__).with_name("clubs.json").read_text(encoding="utf-8"))


def _deel(waarde):
    return quote(str(waarde or ""), safe="")


def clubweergave():
    """Standaardclub en per club de laadnaam, kleurstijl en het logo."""
    return {"standaardClub": _CLUBS["standaardClub"],
            "clubs": {club: {**info, "logo": f"logos/{club}.png"} for club, info in _CLUBS["clubs"].items()}}


def club(club_id):
    return f"{STATS}/clubs/{_deel(club_id)}"


def ploeg(club_id, team_id):
    return f"{club(club_id)}/{_deel(team_id)}"


def wedstrijd(wedstrijd_id):
    """Wedstrijdpagina; hangt niet af van de gekozen club of ploeg."""
    return f"{STATS}/games/{_deel(wedstrijd_id)}"


def reeks(poule_id):
    return f"{STATS}/competitions/{_deel(poule_id)}"


def ical(team_id):
    """iCal-feed van VBL; spaties in het ploeg-ID worden daar als 00 geschreven."""
    return ICAL + _deel(re.sub(r"\s+", "00", team_id or ""))


def voeg_toe(endpoint, identifier, payload):
    """Zet de links in een API-antwoord. De identifier is het club-ID bij clubroutes."""
    if endpoint == "OrgDetailByGuid":
        for gegevens in payload["clubs"]:
            gegevens["statsUrl"] = club(identifier)
            for team in gegevens["teams"]:
                team["statsUrl"] = ploeg(identifier, team["guid"])
                team["icalUrl"] = ical(team["guid"])
                for poule in team["poules"]:
                    poule["statsUrl"] = reeks(poule["guid"])
    elif "wedstrijden" in payload:
        for match in payload["wedstrijden"]:
            if match.get("guid"):
                match["statsUrl"] = wedstrijd(match["guid"])
    return payload
