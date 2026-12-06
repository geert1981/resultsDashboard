"""Tests voor clubweergave en externe links in de API-antwoorden."""
import unittest

from app import links


class LinkTests(unittest.TestCase):
    def test_statistieken_en_ical(self):
        self.assertEqual(links.club("BVBL9999"), "https://app.basketballstatsvlaanderen.be/clubs/BVBL9999")
        self.assertEqual(links.ploeg("BVBL9999", "BVBL9999HSE  1"),
                         "https://app.basketballstatsvlaanderen.be/clubs/BVBL9999/BVBL9999HSE%20%201")
        self.assertEqual(links.wedstrijd("BVBL9999", "BVBL8888DSE  2", "W1"),
                         "https://app.basketballstatsvlaanderen.be/clubs/BVBL9999/BVBL8888DSE%20%202/W1")
        self.assertEqual(links.reeks("P 1"), "https://app.basketballstatsvlaanderen.be/competitions/P%201")
        self.assertEqual(links.ical("BVBL9999HSE  1"),
                         "https://vblcal.wisseq.eu/vblcalsync/calsync.aspx?guid=BVBL9999HSE001")

    def test_links_in_clubantwoord(self):
        payload = {"clubs": [{"teams": [{"guid": "T 1", "poules": [{"guid": "P1"}]}]}]}
        links.voeg_toe("OrgDetailByGuid", "BVBL9999", payload)
        club = payload["clubs"][0]
        team = club["teams"][0]
        self.assertTrue(club["statsUrl"].endswith("/clubs/BVBL9999"))
        self.assertTrue(team["statsUrl"].endswith("/clubs/BVBL9999/T%201"))
        self.assertTrue(team["icalUrl"].endswith("guid=T001"))
        self.assertTrue(team["poules"][0]["statsUrl"].endswith("/competitions/P1"))

    def test_wedstrijdlink_gebruikt_gekozen_club_en_thuisploeg(self):
        payload = {"wedstrijden": [{"guid": "W1", "tTGUID": "BVBL8888 A"}]}
        links.voeg_toe("OrgMatchesByGuid", "BVBL9999", payload)
        self.assertTrue(payload["wedstrijden"][0]["statsUrl"].endswith("/clubs/BVBL9999/BVBL8888%20A/W1"))
        ploeg = {"wedstrijden": [{"guid": "W1"}]}
        links.voeg_toe("TeamMatchesByGuid", "T", ploeg)
        self.assertNotIn("statsUrl", ploeg["wedstrijden"][0])

    def test_clubweergave(self):
        weergave = links.clubweergave()
        self.assertIn(weergave["standaardClub"], weergave["clubs"])
        for club, info in weergave["clubs"].items():
            self.assertEqual(info["logo"], f"logos/{club}.png")
            self.assertTrue(info["naam"] and info["stijl"], club)


if __name__ == "__main__":
    unittest.main()
