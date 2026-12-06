"""Datum, week en volgorde van wedstrijden."""

import re
from datetime import date, timedelta

_TIJD = re.compile(r"\s*(\d{1,2})\s*[.:hu]\s*(\d{2})\s*")


def datum(tekst):
    """'dd-mm-jjjj' als date, of None als de bron geen geldige datum geeft."""
    try:
        dag, maand, jaar = (int(deel) for deel in (tekst or "").split("-"))
        return date(jaar, maand, dag)
    except ValueError:
        return None


def tijd(tekst):
    """Begintijd '20.30' of '20:30' als (uur, minuut), of None."""
    gevonden = _TIJD.fullmatch(tekst or "")
    if not gevonden:
        return None
    uur, minuut = int(gevonden[1]), int(gevonden[2])
    return (uur, minuut) if uur < 24 and minuut < 60 else None


def verrijk(wedstrijd):
    """Voegt de ISO-datum en de maandag van de wedstrijdweek toe."""
    dag = datum(wedstrijd.get("datumString"))
    wedstrijd["datum"] = dag.isoformat() if dag else None
    wedstrijd["week"] = (dag - timedelta(days=dag.weekday())).isoformat() if dag else None
    return wedstrijd


def volgorde(wedstrijd):
    """Op datum en daarna begintijd. Zonder tijd eerst op die dag; zonder datum achteraan."""
    dag = datum(wedstrijd.get("datumString"))
    uur = tijd(wedstrijd.get("beginTijd"))
    return (dag is None, dag or date.min, uur is not None, uur or (0, 0))


def sorteer(wedstrijden):
    return sorted(wedstrijden, key=volgorde)


def uniek(wedstrijden):
    """Houdt per guid de eerste wedstrijd over; wedstrijden zonder guid blijven staan."""
    gezien = set()
    resultaat = []
    for wedstrijd in wedstrijden:
        sleutel = wedstrijd.get("guid")
        if sleutel is not None and sleutel in gezien:
            continue
        gezien.add(sleutel)
        resultaat.append(wedstrijd)
    return resultaat
