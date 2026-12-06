# Results Dashboard — backlog

De items staan in de voorgestelde uitvoeringsvolgorde. Elk item behoudt zijn nummer wanneer de prioriteit verandert. Geef een nieuw item het eerstvolgende vrije nummer boven het hoogste bestaande nummer. Vink een item af zodra het beschreven resultaat is gecontroleerd. De [architectuur](architecture.md) beschrijft de gemaakte ontwerpkeuzes.

## Lokaal werkend dashboard

- [x] **001 — Bestaande frontend overnemen.** Breng de actieve HTML, JavaScript, stijlen, logo’s en afbeeldingen onder in `web/`. Controleer dat de pagina en haar lokale bestanden laden vanuit de nieuwe projectmap, ook op een hoofdlettergevoelig bestandssysteem.
- [x] **002 — Eén ploegkalender via de eigen backend tonen.** Laat de Python-service op loopback de hoofdpagina en een eerste API-route voor ploegwedstrijden aanbieden. Controleer of de VBL-bron HTTPS ondersteunt. Het item is klaar zodra de browser voor een gekozen ploeg echte wedstrijden via de lokale API toont.
- [x] **003 — Overige weergaven aansluiten.** Sluit clubgegevens, leden, club- en reekskalenders en klassementen aan op de eigen API. Controleer ook de scorebanner, sporthallen, bestuursinformatie en bestaande iCal-link. Gebruik fictieve persoonsgegevens in tests.

## Correcte en betrouwbare gegevens

- [x] **004 — Weekgrenzen en scores controleren.** Herstel de weekfilter en test maandag en zondag op verschillende openingsuren. Controleer met voorbeeldwedstrijden dat een gespeelde nulscore en een ontbrekende uitslag verschillend worden weergegeven.
- [x] **005 — Snel wisselen van selectie afhandelen.** Simuleer twee club- of ploegkeuzes waarvan de antwoorden in omgekeerde volgorde binnenkomen. Alle zichtbare onderdelen moeten bij de laatst gekozen selectie horen.
- [x] **006 — Cache en gedeeltelijke uitval afhandelen.** Hergebruik verse gegevens per aanvraag en leg de gekozen bewaartijden vast. Test dat bij een bronstoring het laatste geldige antwoord met de oorspronkelijke ophaaltijd verschijnt. Zonder eerder antwoord krijgt alleen het betrokken onderdeel een foutmelding.

## Privé-uitrol op Ubuntu

- [x] **007 — Zelfstandige service installeren.** Controleer de beschikbaarheid van de lokale poort 8764. Installeer de eigen Python-omgeving en systemd-unit. Controleer dat de service op loopback luistert, automatisch start en afzonderlijk kan herstarten terwijl trainingDashboard bereikbaar blijft.
- [x] **008 — Toegang voor de eigenaar via Tailscale inrichten.** HTTPS-poort 8764 stuurt binnen het tailnet door naar de lokale service op 8764. Op de gsm met Tailscale zijn clubkeuze, ploegwissel en weeknavigatie gecontroleerd. De laptop heeft geen Tailscale en is daarom geen toegangspunt voor deze inrichting.
- [x] **009 — Beheer reproduceerbaar maken.** Documenteer de gebruikte paden, startopdracht, poorten en Tailscale-configuratie. Controleer de instructies voor het bekijken van logs, bijwerken en terugzetten van een versie.
## HTML- en CSS-verbeteringen

Voor elk punt hieronder volgt eerst een verkenning met minstens twee concrete voorbeelden op basis van dezelfde fictieve basketbalgegevens. Toon de voorbeelden afzonderlijk van het draaiende dashboard, vermeld de voor- en nadelen en geef een aanbeveling. Begin pas met aanpassen nadat de gebruiker voor dat punt een richting heeft gekozen. Vink het punt af na implementatie en controle van de gekozen variant.

- [x] **010 — Mobiele indeling en tabellen.** Controleer de huidige weergave op een smal en een breed scherm. Toon eerst voorbeelden voor clubkeuze, kalenders en klassement op gsm, met leesbare tekst, celruimte en bruikbare navigatie. Controleer de gekozen indeling daarna op gsm en laptop.
- [x] **011 — Toegankelijke bediening.** Toon eerst voorbeelden voor de namen en bediening van pijlen, pictogramknoppen, tabellen en de kaart. Werk daarna de HTML bij met passende toegankelijke namen, tabelbeschrijvingen en een titel voor het kaartvenster. Controleer toetsenbordbediening en schermlezersemantiek.
- [x] **012 — Dubbele ID's voor verborgen kolommen.** Toon eerst voorbeelden van de kleine-schermweergave van de betrokken tabelkolommen. Vervang na de gekozen richting de zes `id="hide_small"`-verwijzingen door een passende klasse of een andere gekozen structuur. Controleer dat elke ID uniek is en dat de kolommen op beide schermgroottes correct verschijnen.
- [x] **013 — Vaste afmetingen en CSS-onderhoud.** Toon eerst voorbeelden voor een scorebanner en ploegknoppen op verschillende breedtes en bij lange namen. Werk na de keuze de vaste hoogtes, afknippende overflow, overbodige oude regels en onnodige `!important`-regels bij. Controleer scrollen, focus en inhoud die groter wordt.
- [x] **014 — HTML-structuur en consistentie.** Toon eerst voorbeelden van een vereenvoudigde paginastructuur en de bediening van clubknoppen zonder herhaalde inline handlers. Werk na de keuze de taalinstelling, de verouderde lokale startinstructie en relevante markup bij. Controleer dat bestaande club- en ploegkeuze blijven werken.
- [x] **015 — Licht en donker thema.** Voeg een zichtbare schakelaar toe, volg zonder opgeslagen keuze de systeeminstelling en bewaar een handmatige voorkeur in de browser. Controleer leesbaarheid van clubbalk, kalenders, scorebanner en iCal-dialoog op breed en smal scherm, en verifieer dat de keuze na herladen behouden blijft.
- [x] **016 — Clubkleuren en ploegbalk verfijnen.** Behoud herkenbare clubkleuren in beide thema's. Maak de ploegkeuze een brede horizontale balk met actieve ploeg, bruikbare scrollknoppen en zichtbaarheid op gsm. Verbeter ruimtegebruik, menu en tabelbreedte op breed en smal scherm. Controleer club- en ploegwissels en alle acht kleurvarianten.

- [x] **021 — Themaknop en ophaaltijd beter plaatsen.** Varianten getoond; gekozen: de themaknop als pictogram aan het einde van de clubbalk en de ophaaltijd als gedempte regel onder de sectietitel. Controleer beide thema's, breed en smal scherm, en dat de knop op gsm niet meescrollt met de clubbalk.

## Review van results.js

- [x] **017 — iCal-kopieerknop zonder Clipboard API.** De knop gebruikt `navigator.clipboard.writeText` alleen als die bestaat en valt anders terug op selecteren en `execCommand('copy')`; lukt ook dat niet, dan vraagt de knop om zelf te kopiëren. Met een echte klik getest met en zonder Clipboard API.
- [x] **018 — Ledenfilter na gegevenswissel.** Een ingevulde filter wordt opnieuw toegepast zodra ledengegevens zijn geladen; meldingsrijen zoals "Leden laden…" blijven zichtbaar. Met fictieve leden in de browser getest: filter bij club A, wissel naar club B, alleen overeenkomende rijen zichtbaar; lege filter en filter zonder treffer gecontroleerd.
- [ ] **019 — Google Maps API-sleutel beperken.** De sleutel staat niet meer in de broncode: de backend leest `GOOGLE_MAPS_API_KEY` en levert hem via `/api/config`. Stel de variabele in op de server, beperk de sleutel in Google Cloud tot de Maps Embed API en de privé-URL, en controleer daarna dat de sporthalkaart nog laadt. Leg geen sleutelwaarden vast in documentatie of tests.
- [x] **020 — Wedstrijdtijden robuust sorteren.** De backend sorteert nu op datum en tijd en herkent `20.30`, `20:30` en `20u30`. Getest in `tests/test_kalender.py` met vier wedstrijden op één dag in gemengde notatie.

## Opbouw van de frontend

- [x] **022 — Naamtabellen naar de backend verplaatsen.** De zoek-en-vervangtabellen voor club-, banner- en reeksnamen staan in `app/namen.json` en worden in Python toegepast; de API levert korte namen mee. `results.js` kromp van 2.768 naar 1.222 regels. Vooraf gecontroleerd dat Python en de oude JavaScript voor 2.381 ploeg- en 537 reeksnamen (echte clubs en alle zoekteksten) in beide weergaven identiek vertalen. Pythontests in `tests/test_namen.py`; kalenders, klassement, ploegknoppen, scorebanner en club- en ploegwissel in de browser nagekeken.
- [ ] **023 — `results.js` opsplitsen in ES-modules.** Verdeel de overige code over kleinere bestanden zonder buildstap, bijvoorbeeld voor API, weergave, week en scorebanner. Vervang de inline `onclick`-attributen door event listeners en pas de JavaScript-tests aan. Eerst bespreken met de gebruiker.
- [x] **024 — Sorteren, weekindeling en reekskalender naar de backend.** Wedstrijden komen gesorteerd en met `datum` en `week` uit de API; de nieuwe route `/api/reeksen/{poule-id}/wedstrijden` stelt de reekskalender samen en meldt `onvolledig` bij gedeeltelijke uitval. De browser houdt alleen de getoonde week bij. Vooraf vergeleken met de oude JavaScript: identieke volgorde en inhoud voor 8 clubkalenders en 25 reekskalenders. Pythontests voor maandag/zondag, jaarwissel, zomertijdweken, gemengde tijdnotaties en uitval met en zonder bewaarde gegevens. De JavaScript-tests zijn aangepast maar niet gedraaid (geen Node).
- [x] **025 — Clubweergave en links naar de backend.** Clubnaam, kleurstijl, logo en standaardclub staan in `app/clubs.json` en komen via `/api/config`. Statistiek- en iCal-links komen uit `app/links.py` mee in de API. Socials zijn gewone links en de iCal-dialoog is een `<dialog>` in de HTML. Webbestanden krijgen `Cache-Control: no-cache`. Vooraf vergeleken met de oude JavaScript: identieke links voor 23 clubs, 433 ploegen (statistiek en iCal), 858 poules en 6.738 wedstrijden, en identieke clubweergave voor 30 clubs. In de browser gecontroleerd: clubkop direct bij clubwissel, statistiekknoppen, scorebanner, iCal-dialoog (Escape, kopiëren) en footer.
