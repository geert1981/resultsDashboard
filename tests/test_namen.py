"""Tests voor de korte ploeg- en reeksnamen uit app/namen.json."""
import json
import unittest
from pathlib import Path
from unittest.mock import patch

from app import namen
from app.server import view_record


class NamenTests(unittest.TestCase):
    def test_tabellen_bevatten_alleen_rijen_en_koppen(self):
        ruw = json.loads(Path(namen.__file__).with_name("namen.json").read_text(encoding="utf-8"))
        for tabel, kolommen in (("reeks", 2), ("ploeg", 3)):
            for regel in ruw[tabel]:
                self.assertTrue(isinstance(regel, str) or (
                    isinstance(regel, list) and len(regel) == kolommen and isinstance(regel[0], str) and regel[0]
                    and all(isinstance(x, str) or (x is None and kolommen == 3) for x in regel[1:])
                    and any(x is not None for x in regel[1:])), regel)
            zoek = [r[0] for r in ruw[tabel] if isinstance(r, list)]
            self.assertEqual(len(zoek), len(set(zoek)), tabel)

    def test_ploegtabel_vult_club_en_banner(self):
        tabel = [["Fictief Basket", "Fictief", "FIC"], ["Alleen Club", "Club", None], ["Alleen Banner", None, "BAN"]]
        with patch.object(Path, "read_text", return_value=json.dumps({"reeks": [], "ploeg": tabel})):
            tabellen = namen._laad()
        self.assertEqual(tabellen["club"], [("Fictief Basket", "Fictief"), ("Alleen Club", "Club")])
        self.assertEqual(tabellen["banner"], [("Fictief Basket", "FIC"), ("Alleen Banner", "BAN")])

    def test_eerste_treffer_vervangt_alle_voorkomens(self):
        tabel = {"club": [("Noord", "N"), ("Noordveld", "NV")]}
        with patch.dict(namen.TABELLEN, tabel):
            self.assertEqual(namen.ploeg("Noordveld Noord A"), "Nveld N A")
            self.assertEqual(namen.ploeg("Zuidhoek A"), "Zuidhoek A")

    def test_lege_naam_blijft_ongewijzigd(self):
        for waarde in ("", None):
            self.assertEqual(namen.ploeg(waarde), waarde)
            self.assertEqual(namen.reeks(waarde, banner=True), waarde)

    def test_oefenwedstrijden(self):
        self.assertEqual(namen.ploeg("OEFEN"), "Oefenwedstrijd")
        self.assertEqual(namen.ploeg("OEFEN", banner=True), "OEFEN")
        self.assertEqual(namen.reeks("Oefenwedstrijd heren"), "Oefenwedstrijd")
        self.assertEqual(namen.reeks("Oefenwedstrijd heren", banner=True), "OEFEN")

    def test_provinciaal_valt_alleen_weg_bij_finale(self):
        with patch.dict(namen.TABELLEN, {"reeks": []}):
            self.assertEqual(namen.reeks("U14 Provinciaal Finale"), "U14 Finale")
            self.assertEqual(namen.reeks("U14 provinciaal 1/8 Finale"), "U14 1/8 Finale")
            self.assertEqual(namen.reeks("U14 Provinciaal"), "U14 Provinciaal")

    def test_club_en_banner_gebruiken_eigen_tabel(self):
        tabellen = {"club": [("Fictief Basket", "Fictief")], "banner": [("Fictief Basket", "FIC")]}
        with patch.dict(namen.TABELLEN, tabellen):
            self.assertEqual(namen.ploeg("Fictief Basket HSE A"), "Fictief HSE A")
            self.assertEqual(namen.ploeg("Fictief Basket HSE A", banner=True), "FIC HSE A")

    def test_ploegaanduiding_zonder_clubnaam(self):
        tabel = {"club": [("Fictief Basket", "Fictief")]}
        with patch.dict(namen.TABELLEN, tabel):
            for naam, verwacht in (("Fictief Basket HSE A", "HSE A"), ("Fictief Basket J21 B", "J21 B"),
                                   ("Andere Club Dessel-Retie G08 C", "G08 C"), ("Fictief Basket ROL A", "ROL A"),
                                   ("Fictief Basket", "Fictief"), ("", "")):
                self.assertEqual(namen.ploegaanduiding(naam), verwacht, naam)

    def test_api_records_krijgen_korte_namen(self):
        tabellen = {"club": [("Fictief Basket", "Fictief")], "banner": [("Fictief Basket", "FIC")],
                    "reeks": [("Tweede Provinciale", "2e Prov")]}
        with patch.dict(namen.TABELLEN, tabellen):
            match = view_record("wedstrijden", {
                "guid": "W1", "tTNaam": "Fictief Basket A", "tUNaam": "Andere Ploeg B",
                "pouleNaam": "Tweede Provinciale A", "uitslag": None})
            self.assertEqual((match["tTNaamKort"], match["tTNaamBanner"]), ("Fictief A", "FIC A"))
            self.assertEqual(match["tUNaamKort"], "Andere Ploeg B")
            self.assertEqual((match["pouleNaamKort"], match["pouleNaamBanner"]), ("2e Prov A", "2e Prov A"))
            groep = view_record("klassement", {"guid": "P1", "naam": "Tweede Provinciale A",
                                               "teams": [{"guid": "T1", "naam": "Fictief Basket A"}]})
            self.assertEqual((groep["naamKort"], groep["teams"][0]["naamKort"]), ("2e Prov A", "Fictief A"))
            club = view_record("clubs", {"guid": "C1", "naam": "Fictief Basket", "teams": [
                {"guid": "T1", "naam": "Fictief Basket A", "poules": [{"guid": "P1", "naam": "Tweede Provinciale A"}]}]})
            team = club["teams"][0]
            self.assertEqual((team["naamKort"], team["poules"][0]["naamKort"]), ("Fictief A", "2e Prov A"))
            self.assertEqual(team["naamPloeg"], "Fictief A")


if __name__ == "__main__":
    unittest.main()
