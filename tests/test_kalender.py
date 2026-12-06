"""Tests voor wedstrijdvolgorde, weekindeling en de samengestelde reekskalender."""
import unittest

from app import kalender
from app.server import ROUTES, reeks_wedstrijden


def wedstrijd(guid, datum, uur=None, poule="P"):
    return {"guid": guid, "datumString": datum, "beginTijd": uur, "pouleGUID": poule}


class KalenderTests(unittest.TestCase):
    def test_tijd_in_beide_notaties(self):
        for tekst in ("20.30", "20:30", " 20.30 ", "20u30"):
            self.assertEqual(kalender.tijd(tekst), (20, 30), tekst)
        self.assertEqual(kalender.tijd("9.05"), (9, 5))
        for tekst in (None, "", "-", "25.00", "20.75", "avond"):
            self.assertIsNone(kalender.tijd(tekst), tekst)

    def test_zelfde_dag_gemengde_notaties(self):
        dag = "05-12-2026"
        lijst = [wedstrijd("c", dag, "20:30"), wedstrijd("a", dag, "9.00"),
                 wedstrijd("d", dag, "20.45"), wedstrijd("b", dag, "14:15")]
        self.assertEqual([w["guid"] for w in kalender.sorteer(lijst)], ["a", "b", "c", "d"])

    def test_datum_gaat_voor_tijd_en_ontbrekende_waarden(self):
        lijst = [wedstrijd("laat", "06-12-2026", "08.00"), wedstrijd("zonder datum", None, "07.00"),
                 wedstrijd("vroeg", "05-12-2026", "21.00"), wedstrijd("zonder tijd", "06-12-2026"),
                 wedstrijd("jaarwissel", "31-12-2025", "20.00")]
        self.assertEqual([w["guid"] for w in kalender.sorteer(lijst)],
                         ["jaarwissel", "vroeg", "zonder tijd", "laat", "zonder datum"])

    def test_week_van_maandag_tot_zondag(self):
        for datum, week in (("30-11-2026", "2026-11-30"), ("06-12-2026", "2026-11-30"),
                            ("07-12-2026", "2026-12-07"), ("03-01-2027", "2026-12-28"),
                            ("29-03-2026", "2026-03-23"), ("25-10-2026", "2026-10-19")):
            w = kalender.verrijk(wedstrijd("x", datum))
            self.assertEqual(w["week"], week, datum)
            self.assertEqual(w["datum"], "-".join(reversed(datum.split("-"))))
        leeg = kalender.verrijk(wedstrijd("x", "31-02-2026"))
        self.assertEqual((leeg["datum"], leeg["week"]), (None, None))

    def test_uniek_behoudt_eerste(self):
        lijst = [{"guid": "a", "v": 1}, {"guid": "b"}, {"guid": "a", "v": 2}]
        self.assertEqual(kalender.uniek(lijst), [{"guid": "a", "v": 1}, {"guid": "b"}])


class BronMetUitval:
    """Fictieve cache: per route en id een antwoord of een fout."""

    def __init__(self, antwoorden):
        self.antwoorden = antwoorden

    def get(self, route, identifier):
        antwoord = self.antwoorden[route[2], identifier]
        if isinstance(antwoord, Exception):
            raise antwoord
        return antwoord


class DirectePool:
    def map(self, functie, items):
        return [functie(item) for item in items]


class ReekskalenderTests(unittest.TestCase):
    def bron(self, ploeg_b):
        return BronMetUitval({
            ("klassement", "P"): {"klassement": [{"teams": [{"guid": "A"}, {"guid": "B"}]}],
                                  "opgehaaldOp": "2026-12-06T12:00:00Z", "verouderd": False},
            ("wedstrijden", "A"): {"wedstrijden": [wedstrijd("2", "06-12-2026", "20:30"),
                                                   wedstrijd("1", "06-12-2026", "18.00"),
                                                   wedstrijd("beker", "01-12-2026", poule="Q")],
                                   "opgehaaldOp": "2026-12-06T11:00:00Z", "verouderd": False},
            ("wedstrijden", "B"): ploeg_b,
        })

    def test_samengesteld_gefilterd_ontdubbeld_en_gesorteerd(self):
        ploeg_b = {"wedstrijden": [wedstrijd("2", "06-12-2026", "20.30"), wedstrijd("0", "30-11-2026")],
                   "opgehaaldOp": "2026-12-06T10:00:00Z", "verouderd": False}
        resultaat = reeks_wedstrijden("P", self.bron(ploeg_b), DirectePool())
        self.assertEqual([w["guid"] for w in resultaat["wedstrijden"]], ["0", "1", "2"])
        self.assertEqual((resultaat["onvolledig"], resultaat["verouderd"]), (False, False))
        self.assertEqual(resultaat["opgehaaldOp"], "2026-12-06T10:00:00Z")

    def test_gedeeltelijke_uitval_meldt_onvolledig(self):
        verouderd = {"wedstrijden": [], "opgehaaldOp": "2026-12-05T09:00:00Z", "verouderd": True}
        for ploeg_b, onvolledig, ophaling in ((TimeoutError(), True, "2026-12-06T11:00:00Z"),
                                              (verouderd, False, "2026-12-05T09:00:00Z")):
            with self.subTest(ploeg_b=ploeg_b):
                resultaat = reeks_wedstrijden("P", self.bron(ploeg_b), DirectePool())
                self.assertEqual([w["guid"] for w in resultaat["wedstrijden"]], ["1", "2"])
                self.assertEqual(resultaat["onvolledig"], onvolledig)
                self.assertEqual(resultaat["opgehaaldOp"], ophaling)
                self.assertEqual(resultaat["verouderd"], ophaling.startswith("2026-12-05"))

    def test_zonder_enige_ploegkalender_een_fout(self):
        bron = self.bron(TimeoutError())
        bron.antwoorden["wedstrijden", "A"] = OSError()
        with self.assertRaises(ValueError):
            reeks_wedstrijden("P", bron, DirectePool())

    def test_route_bestaat_niet_in_vbl_routes(self):
        self.assertNotIn(("reeksen", "wedstrijden"), ROUTES)


if __name__ == "__main__":
    unittest.main()
