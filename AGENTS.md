# Results Dashboard — werkinstructies

Lees bij projectwerk eerst de relevante secties van de [architectuur](docs/structure/architecture.md). Dat document beschrijft de gekozen backend, privétoegang via Tailscale, gegevensstroom, cache en Ubuntu-indeling. Werk het bij als een ontwerpbeslissing verandert.

Raadpleeg de [genummerde backlog](docs/structure/backlog.md) bij het kiezen van een volgende taak. Gebruik het vaste itemnummer bij vervolgwerk en werk de status bij na verificatie.

## Ontwerpvoorbeelden vóór dashboardwijzigingen

Voor backlogpunten 010 tot en met 014 toon je per punt eerst minstens twee zelfstandige voorbeelden met dezelfde fictieve basketbalgegevens. Beschrijf per variant de voor- en nadelen en geef een aanbeveling. Wacht op de keuze van de gebruiker voordat je het dashboard voor dat punt wijzigt. Als de gebruiker alleen om voorbeelden vraagt, blijft het bij de verkenning.
## Migreren en ontwikkelen

- De oorspronkelijke toepassing staat in de OneDrive-map onder `javascript/Results`. Begin bij `results.html` en de bestanden die deze pagina laadt, waaronder `scripts/results.js`, de stijlen in `styles/` en afbeeldingen in `logos/` en `pics/`. Gebruik `scripts_OLD/` als historisch naslagwerk.
- Breng de benodigde browserbestanden onder in `web/`. Gebruik relatieve paden en controleer de hoofdletters van bestandsnamen voor Ubuntu. Het project moet vanuit zijn eigen map werken.
- Laat de frontend de eigen API aanroepen. Plaats de vertaling naar VBL-aanroepen en de cache in de Python-backend. Controleer de volledige gebruikersactie via de backend wanneer een wijziging beide lagen raakt.

## Basketbalgegevens en weergave

- Koppel clubs, ploegen, poules en wedstrijden op hun bronidentificator. Gebruik afgekorte namen voor de weergave.
- Behoud het onderscheid tussen een ontbrekende uitslag en een gespeelde wedstrijd met een score van nul.
- Filter wedstrijdweken op Belgische kalenderdatums, van maandag tot en met zondag. Het uur waarop iemand de pagina opent mag de selectie niet beïnvloeden.
- Verwerk een antwoord alleen als het nog bij de actieve club, ploeg of poule hoort. Houd beschikbare onderdelen bruikbaar als een afzonderlijke aanvraag mislukt.
- Geef externe tekst veilig weer, bijvoorbeeld met `textContent`. Gebruik fictieve leden voor tests en voorbeelden. Houd echte lidnummers, geboortedatums en contactgegevens buiten logs en versiebeheer.

## Verifiëren en documenteren

Kies controles die passen bij het gewijzigde gedrag. Test voor de weekfilter ook een maandag- en zondagwedstrijd. Test de clubselectie met twee snelle wissels waarvan de antwoorden in omgekeerde volgorde binnenkomen. Test bij wijzigingen aan de cache een bronstoring met én zonder eerder opgehaalde gegevens.

Leg werkende start- en uitrolcommando’s vast zodra de toepassing draait. Controleer bij de eerste uitrol via de privé-URL of je een club kunt openen, van ploeg kunt wisselen en een wedstrijdweek kunt bekijken. Vermeld bij oplevering welke controles zijn uitgevoerd en welke nog openstaan.
