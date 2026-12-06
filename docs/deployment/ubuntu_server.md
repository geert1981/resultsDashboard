# Beheer van Results Dashboard op Ubuntu

## Huidige inrichting

De projectmap is `/home/<gebruiker>/resultsDashboard`. De Python-omgeving staat in `.venv/`. De systemd-gebruikersunit staat in `/home/<gebruiker>/.config/systemd/user/resultsdashboard.service` en start `.venv/bin/python -B -m app.server --port 8764`. De service luistert op `127.0.0.1:8764`.

Tailscale Serve geeft `https://ubuntu-server.<tailnet>.ts.net:8764/` door aan die lokale poort. De route is `tailnet only`. Training Dashboard gebruikt apart HTTPS-poort 443 en lokale poort 8765. De Tailscale-configuratie blijft behouden na een serverherstart.

```bash
systemctl --user status resultsdashboard
journalctl --user -u resultsdashboard -n 50 --no-pager
journalctl --user -u resultsdashboard -f
tailscale serve status
curl -f http://127.0.0.1:8764/
```

## Google Maps-sleutel

De sporthalkaart gebruikt een Google Maps Embed API-sleutel. Die staat niet in de broncode: de backend leest hem uit de omgevingsvariabele `GOOGLE_MAPS_API_KEY` en geeft hem via `/api/config` aan de pagina. Zonder sleutel blijft de kaart leeg en werkt de rest van het dashboard gewoon.

```bash
systemctl --user edit resultsdashboard
# voeg toe:
# [Service]
# Environment=GOOGLE_MAPS_API_KEY=<sleutel>
systemctl --user restart resultsdashboard
curl -s http://127.0.0.1:8764/api/config
```

Beperk de sleutel in Google Cloud tot de Maps Embed API en tot de HTTP-verwijzer van de privé-URL.

## Bijwerken vanaf Windows

De bronmap op Windows is `C:\dev\resultsDashboard`. De server gebruikt geen Git-checkout. Voer deze overdracht vanuit PowerShell op Windows uit. De bestaande SSH-sleutel `~/.ssh/<sleutel>` heeft toegang als `<gebruiker>`.

```powershell
cd C:\dev\resultsDashboard
scp -i $env:USERPROFILE/.ssh/<sleutel> -r app web tests docs AGENTS.md <gebruiker>@<server-ip>:~/resultsDashboard/.incoming/
```

Voer daarna op Ubuntu deze stappen uit. Het versiearchief bevat de bestanden vóór de update. De service draait tijdens de overdracht door. De korte onderbreking begint bij `systemctl --user stop`.

```bash
cd ~/resultsDashboard
.venv/bin/python -B -m unittest discover -s .incoming/tests -p test_cache.py
mkdir -p .releases
tar -czf ".releases/pre-update-$(date +%Y%m%d-%H%M%S).tgz" app web tests docs AGENTS.md
systemctl --user stop resultsdashboard
rsync -a --delete .incoming/app/ app/
rsync -a --delete .incoming/web/ web/
rsync -a --delete .incoming/tests/ tests/
rsync -a --delete .incoming/docs/ docs/
cp .incoming/AGENTS.md AGENTS.md
systemctl --user start resultsdashboard
systemctl --user is-active resultsdashboard
curl --retry 8 --retry-delay 1 --retry-connrefused -f -o /dev/null http://127.0.0.1:8764/
curl -f -o /dev/null https://ubuntu-server.<tailnet>.ts.net:8764/
curl -f -o /dev/null https://ubuntu-server.<tailnet>.ts.net/
```

De laatste HTTPS-controle betreft Training Dashboard. Als de update mislukt, gebruik het laatst aangemaakte archief uit `.releases/` en volg de herstelstappen hieronder.

## Vorige versie terugzetten

Bekijk eerst de beschikbare archieven met `ls -lh .releases/`. Vervang in de opdracht de voorbeeldnaam door het gekozen archief. Het archief wordt eerst onder `.restore/` uitgepakt, waarna `rsync --delete` ook bestanden verwijdert die pas na die versie zijn toegevoegd.

```bash
cd ~/resultsDashboard
mkdir -p .restore
tar -xzf .releases/pre-update-YYYYMMDD-UUMMSS.tgz -C .restore
systemctl --user stop resultsdashboard
rsync -a --delete .restore/app/ app/
rsync -a --delete .restore/web/ web/
rsync -a --delete .restore/tests/ tests/
rsync -a --delete .restore/docs/ docs/
cp .restore/AGENTS.md AGENTS.md
systemctl --user start resultsdashboard
systemctl --user is-active resultsdashboard
curl --retry 8 --retry-delay 1 --retry-connrefused -f -o /dev/null http://127.0.0.1:8764/
```

De huidige eerste versie is bewaard als `.releases/baseline-2026-12-06.tgz`. Het archief is apart uitgepakt en gecontroleerd. De bijwerkstappen zijn met dezelfde versie uitgevoerd. De herstelstappen zijn tot en met het apart uitpakken gecontroleerd. Een herstel over de live bestanden is niet uitgevoerd.

