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

## Bijwerken via GitHub

De projectmap op de server is een Git-checkout van `https://github.com/geert1981/resultsDashboard` (branch `main`). De repository is openbaar, dus `git pull` heeft geen inloggegevens nodig. `.venv/`, `.releases/` en `__pycache__/` staan in `.gitignore`. De Maps-sleutel staat buiten Git in `~/.config/systemd/user/resultsdashboard.service.d/maps-key.conf`.

Werk op Windows, commit en push naar `main`. Voer daarna op Ubuntu uit:

```bash
~/resultsDashboard/deploy/update.sh
```

Het script stopt als er lokale wijzigingen zijn. Het haalt `origin/main` op, toont de nieuwe commits, draait de Python-tests, herstart de service en controleert `http://127.0.0.1:8764/`. Mislukt een test of de controle, dan zet het de vorige commit terug en herstart het de service. De korte onderbreking valt bij de herstart. Controleer daarna de privé-URL:

```bash
curl -f -o /dev/null https://ubuntu-server.<tailnet>.ts.net:8764/
```

Vanaf Windows kan het in één stap:

```powershell
ssh -i $env:USERPROFILE/.ssh/<sleutel> <gebruiker>@<server-ip> '~/resultsDashboard/deploy/update.sh'
```

## Vorige versie terugzetten

Kies een eerdere commit en zet de map daarop terug:

```bash
cd ~/resultsDashboard
git log --oneline -10
git reset --hard <commit>
systemctl --user restart resultsdashboard
curl --retry 8 --retry-delay 1 --retry-connrefused -f -o /dev/null http://127.0.0.1:8764/
```

Een volgende `deploy/update.sh` brengt de map weer naar `origin/main`. Draai de wijziging op GitHub terug met `git revert` als die versie niet meer terug mag komen. De archieven in `.releases/` dateren van vóór de omschakeling naar Git; `pre-git-*.tgz` is de toestand vlak ervoor.

