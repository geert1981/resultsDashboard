"""Korte namen voor ploegen en reeksen, volgens de tabellen in namen.json."""

import json
import re
from pathlib import Path


def _laad(pad=Path(__file__).with_name("namen.json")):
    tabellen = json.loads(pad.read_text(encoding="utf-8"))
    # Losse teksten zijn groepskoppen. De ploegtabel heeft per rij [zoek, club, banner];
    # null in een kolom betekent dat die weergave de rij overslaat.
    ploeg = [regel for regel in tabellen["ploeg"] if isinstance(regel, list)]
    return {
        "reeks": [tuple(regel) for regel in tabellen["reeks"] if isinstance(regel, list)],
        "club": [(zoek, club) for zoek, club, _ in ploeg if club is not None],
        "banner": [(zoek, banner) for zoek, _, banner in ploeg if banner is not None],
    }


TABELLEN = _laad()


def vervang(tekst, tabel):
    """Vervangt alle voorkomens van de eerste zoektekst die in de tekst staat."""
    if not tekst:
        return tekst
    for zoek, vervanging in TABELLEN[tabel]:
        if zoek in tekst:
            return tekst.replace(zoek, vervanging)
    return tekst


def _oefen(naam, banner):
    if naam and ("OEFEN" in naam or "Oefenwedstrijd" in naam):
        return "OEFEN" if banner else "Oefenwedstrijd"
    return naam


def ploeg(naam, banner=False):
    """Korte ploegnaam voor kalenders, klassement en knoppen, of voor de scorebanner."""
    return vervang(_oefen(naam, banner), "banner" if banner else "club")


def reeks(naam, banner=False):
    """Korte reeks- of poulenaam. Bij finales valt 'Provinciaal' weg."""
    kort = vervang(_oefen(naam, banner), "reeks")
    if kort and "Finale" in kort:
        kort = kort.replace(" Provinciaal", "", 1).replace(" provinciaal", "", 1)
    return kort


_PLOEGAANDUIDING = re.compile(r"(?:^|\s)([A-Z]{1,4}\d{0,2}\s+[A-Z0-9]{1,2})$")


def ploegaanduiding(naam):
    """Alleen de ploeg binnen de club, zoals 'HSE A' of 'J21 B'; anders de korte naam."""
    kort = ploeg(naam)
    gevonden = _PLOEGAANDUIDING.search(kort or "")
    return gevonden[1] if gevonden else kort
