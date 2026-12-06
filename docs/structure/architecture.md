# Architectuur van Results Dashboard

## Doel en status

Results Dashboard is een persoonlijk basketbaldashboard voor wedstrijden, uitslagen, klassementen en clubinformatie. Deze ontwerpkeuze geldt voor de eerste versie. De bestaande browserapp wordt ontwikkeld op Windows en krijgt een eigen Python-backend op de Ubuntu-thuisserver. De eigenaar gebruikt het dashboard vanaf laptop of gsm via Tailscale. De vaste frontend en de lokale API voor clubs, ploegen, leden, kalenders en klassementen zijn beschikbaar. Start vanuit de projectmap met `python -m app.server` (Ubuntu: `python3 -m app.server`) en open `http://127.0.0.1:8764/`. De service draait op de Ubuntu-server als zelfstandige systemd-gebruikersservice.

## Hosting naast trainingDashboard

Beide toepassingen delen de Ubuntu-host en Tailscale Serve. Elke toepassing heeft een eigen projectmap, Python-omgeving, proces en systemd-service. Een update, herstart of herstel van Results Dashboard kan zo onafhankelijk van trainingDashboard gebeuren.

| Toepassing | HTTPS via Tailscale Serve | Lokaal proces op Ubuntu | systemd-unit |
|---|---|---|---|
| trainingDashboard (bestaande opzet volgens de projectdocumentatie) | 443 | `127.0.0.1:8765` | `trainingdashboard.service` |
| resultsDashboard (HTTPS actief) | 8764 | `127.0.0.1:8764` | `resultsdashboard.service` (gebruiker) |

De ingestelde URL is `https://ubuntu-server.<tailnet>.ts.net:8764/`. Een eigen HTTPS-poort geeft beide toepassingen hun eigen hoofdpagina en API-paden. Tailscale Serve verzorgt HTTPS en stuurt verkeer door naar het lokale proces. De backend luistert uitsluitend op loopback. De toegang via het tailnet is uitsluitend bedoeld voor de eigenaar. Tailscale Serve vermeldt voor deze route `tailnet only`. De Tailscale-regels voor de identiteit van de eigenaar moeten vanaf diens apparaat worden bevestigd.

## Vaste HTML en taakverdeling

De hoofdpagina is een vast HTML-bronbestand in `web/`. Python serveert dit bestand rechtstreeks. Bij een andere club, ploeg of week blijft de pagina-indeling gelijk en werkt JavaScript de betrokken onderdelen bij met gegevens uit de eigen API.

| Onderdeel | Verantwoordelijkheid |
|---|---|
| HTML en CSS | HTML bepaalt de structuur van de clubkeuze, scorebanner, kalender en het klassement. CSS bepaalt de opmaak en de indeling op laptop en gsm. |
| JavaScript | Houdt de actieve selectie bij, vraagt gegevens op via `/api/` en vult de bijbehorende paginaonderdelen. Toont per onderdeel ook de laadstatus, ophaaltijd of foutmelding wanneer die relevant is. |
| Python | Serveert de vaste webbestanden en verzorgt de gegevens-API. Haalt VBL-gegevens op, controleert de antwoorden, voegt korte weergavenamen toe, beheert de tijdelijke cache en levert gegevens met hun ophaaltijd aan JavaScript. |

## Korte namen

De backend vertaalt volledige VBL-namen naar korte weergavenamen met de tabellen in `app/namen.json`; `app/namen.py` past ze toe. Per tabel wint de eerste zoektekst die in de naam voorkomt en die tekst wordt overal in de naam vervangen, dus de volgorde telt. De tabel `reeks` heeft rijen `[zoek, kort]`; de tabel `ploeg` heeft rijen `[zoek, club, banner]` met de korte naam voor kalenders en ploegknoppen en die voor de scorebanner. `null` in een kolom betekent dat die weergave de rij overslaat en verder zoekt. Wedstrijden krijgen `tTNaamKort`, `tUNaamKort` en `pouleNaamKort` voor kalenders en `tTNaamBanner`, `tUNaamBanner` en `pouleNaamBanner` voor de scorebanner. Ploegen, poules en klassementgroepen krijgen `naamKort`. Ploegen krijgen daarnaast `naamPloeg`, de aanduiding binnen de club zoals `HSE A` of `J21 B`, voor de ploegknoppen onder de clubkop; zonder herkenbare aanduiding is dat de korte naam. De volledige namen blijven in het antwoord staan. JavaScript toont de korte naam en valt terug op de volledige naam. De ploegkalender en de iCal-dialoog tonen bewust de volledige ploegnaam.

## Licht en donker thema

De vaste HTML bevat een zichtbare themaschakelaar. `web/styles/theme.css` bepaalt de lichte en donkere kleuren; `web/scripts/theme.js` kiest bij de eerste opening de systeemvoorkeur en bewaart een handmatige keuze in de browser onder `results-dashboard-theme`. De keuze verandert alleen de weergave en doet geen API-aanvraag. Python serveert de extra CSS en JavaScript als statische bestanden.

De clubkop gebruikt een CSS-kleurenpalet per clubstijl, zowel in licht als donker. JavaScript zet alleen de clubstijl als data-attribuut op de vaste HTML. De ploegkeuze staat als horizontale, scrollbare balk onder de clubkop; de gekozen ploeg en de actieve weergave zijn zichtbaar gemarkeerd.

## Van ploegkeuze tot uitslag

1. De browser opent de hoofdpagina. De Python-service levert HTML, CSS, JavaScript en afbeeldingen uit `web/`.
2. Bij een ploegkeuze vraagt de frontend gegevens op via relatieve routes onder `/api/`, bijvoorbeeld `GET /api/teams/{team-id}/wedstrijden`. De pagina en haar API hebben dezelfde HTTPS-origin.
3. De backend vertaalt vaste routes voor clubs, ploegen, wedstrijden en klassementen naar de bijbehorende VBL-aanroepen. Eén VBL-client beheert de bronadressen, time-outs en controle van HTTP-status en antwoordstructuur. De browser geeft enkel de benodigde identificatoren en filters door.
4. De backend geeft gegevens en hun ophaaltijd terug. De frontend werkt alleen onderdelen van de actieve selectie bij. Wedstrijden en klassement kunnen worden getoond terwijl andere onderdelen nog laden.

| Lokale GET-route | Gebruik |
|---|---|
| `/api/config` | Clubweergave (laadnaam, kleurstijl, logo), standaardclub en Maps-sleutel; eenmaal geladen bij het openen. |
| `/api/clubs/{club-id}` | Clubinformatie, ploeg- en poulekeuze, bestuur, sporthallen en links naar statistieken en iCal. |
| `/api/clubs/{club-id}/leden` | Ledenlijst, opgevraagd bij het openen van de weergave. |
| `/api/clubs/{club-id}/wedstrijden` | Clubkalender en scorebanner. |
| `/api/teams/{team-id}/wedstrijden` | Ploegkalender. |
| `/api/reeksen/{poule-id}/klassement` | Klassement en deelnemende ploegen. |
| `/api/reeksen/{poule-id}/wedstrijden` | Reekskalender, samengesteld door de backend. |

De Python-service haalt de VBL-gegevens via HTTPS op. Wedstrijdlijsten komen gesorteerd op datum en begintijd (`20.30` en `20:30` worden beide herkend; zonder tijd eerst, zonder datum achteraan) en elke wedstrijd krijgt `datum` (jjjj-mm-dd) en `week`, de maandag van haar week. De browser bepaalt alleen welke week getoond wordt, op Belgische kalenderdatum, en toont de wedstrijden met die `week`. Voor de reekskalender haalt de backend het klassement en de kalenders van alle ploegen in de poule (via de cache), houdt de wedstrijden van die poule over, ontdubbelt ze op wedstrijd-ID en sorteert ze. Ontbreekt een deel van de ploegkalenders, dan meldt het antwoord `onvolledig`; ontbreken ze allemaal, dan volgt een fout. `opgehaaldOp` is de oudste verouderde bron, of anders de oudste bron. De logica staat in `app/kalender.py`.

Externe links bouwt de backend in `app/links.py`: statistieken voor club, ploeg en poule en de wedstrijdpagina `/games/<wedstrijd-ID>` voor elke wedstrijd (`statsUrl`; gebruikt in de scorebanner en op de uitslag in de kalenders) en de iCal-feed per ploeg (`icalUrl`). De clubweergave en de standaardclub staan in `app/clubs.json`. De vaste socials zijn gewone links in de HTML en de iCal-dialoog is een `<dialog>` in de HTML; JavaScript vult alleen titel en adres. Kopiëren gebruikt de Clipboard API als die er is en anders selectie met `execCommand('copy')`.

Webbestanden gaan mee met `Cache-Control: no-cache`, zodat de browser na een update geen oude HTML met nieuwe JavaScript combineert. API-antwoorden krijgen `no-store`. Het iCal-abonnement verwijst naar de bestaande externe VBL-feed voor de geselecteerde ploeg.

## Actualiteit en uitval

De Python-service bewaart geldige VBL-antwoorden in het procesgeheugen, per route en identificator. De versheidsduur begint bij een geslaagde ophaling.

| Gegevens | Versheidsduur |
|---|---|
| Club- en ploegwedstrijden | 1 minuut |
| Klassement | 5 minuten |
| Clubinformatie en ledenlijst | 4 uur |

Verlopen gegevens blijven beschikbaar als terugval tot ze worden vervangen of verdrongen. De cache bevat maximaal 512 antwoorden en verdringt bij ruimtegebrek het langst ongebruikte antwoord. Een herstart maakt de cache leeg. Gelijktijdige aanvragen voor dezelfde sleutel delen één verversing.

De API levert de oorspronkelijke UTC-tijd in `opgehaaldOp` en markeert een terugval na een mislukte verversing met `verouderd: true`. De browser toont de datum en tijd in de Belgische tijdzone. Voor een samengestelde reekskalender toont hij bij terugval de oudste ophaaltijd van de verouderde bronnen. Ontbreekt een deel van de ploegkalenders, dan blijven de beschikbare wedstrijden zichtbaar met de melding dat de reeks onvolledig is.

Zolang het antwoord vers is, gebruikt de backend de cache. Na het verstrijken van de bewaartijd probeert hij VBL opnieuw. Mislukt dit en is een eerder geldig antwoord beschikbaar, dan toont de frontend dat antwoord met de oorspronkelijke ophaaltijd en de melding dat verversen is mislukt. Zonder eerder antwoord toont alleen het betrokken onderdeel een foutmelding. Een mislukte aanvraag overschrijft het laatste geldige antwoord niet.

## Projectindeling en beheer

De ontwikkelmap is `C:\dev\resultsDashboard`. Op Ubuntu is `~/resultsDashboard/` de beoogde projectmap.

| Pad in het project | Verantwoordelijkheid |
|---|---|
| `web/` | Bestaande browserinterface, stijlen, logo’s en afbeeldingen. Alleen deze map wordt als statische inhoud aangeboden. |
| `app/` | Python-service met de lokale API, VBL-client, cache, naamtabellen (`namen.json`), clubweergave (`clubs.json`), kalenderlogica en links. |
| `.venv/` | Python-omgeving voor deze toepassing, lokaal aangemaakt per platform. |
| `docs/structure/architecture.md` | De ontwerpkeuzes en de grenzen tussen de onderdelen. |

Op Ubuntu staat het project in `/home/<gebruiker>/resultsDashboard` als Git-checkout van `main`, met een eigen `.venv`. Updates gaan via `deploy/update.sh`. De unit staat in `~/.config/systemd/user/resultsdashboard.service` en start `.venv/bin/python -B -m app.server --port 8764`. `loginctl` meldt `Linger=yes`, waardoor de gebruikersservice bij het opstarten actief kan worden. Gebruik `systemctl --user status resultsdashboard` en `journalctl --user -u resultsdashboard` voor status en logs. Tailscale Serve stuurt HTTPS-poort 8764 door naar `http://127.0.0.1:8764`. De stappen voor bijwerken en terugzetten staan in [de beheerhandleiding](../deployment/ubuntu_server.md).
