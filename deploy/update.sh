#!/usr/bin/env bash
# Haalt de nieuwste versie van GitHub op en herstart de service.
# Bij een mislukte test of controle wordt de vorige commit teruggezet.
set -euo pipefail
cd "$(dirname "$0")/.."

vorige=$(git rev-parse HEAD)
git fetch --quiet origin main
if [ "$(git rev-parse origin/main)" = "$vorige" ]; then
    echo "Al up-to-date op $(git log --oneline -1)."
    exit 0
fi
if [ -n "$(git status --porcelain --untracked-files=no)" ]; then
    echo "Lokale wijzigingen gevonden; update afgebroken." >&2
    git status --short --untracked-files=no >&2
    exit 1
fi

echo "Nieuwe commits:"
git log --oneline "$vorige"..origin/main

terugzetten() {
    echo "Update mislukt; terug naar $vorige." >&2
    git reset --quiet --hard "$vorige"
    systemctl --user restart resultsdashboard
    exit 1
}

git merge --quiet --ff-only origin/main
.venv/bin/python -B -m unittest discover -s tests -p 'test_*.py' || terugzetten
systemctl --user restart resultsdashboard
curl --silent --retry 8 --retry-delay 1 --retry-connrefused -f -o /dev/null http://127.0.0.1:8764/ || terugzetten
echo "Bijgewerkt naar $(git log --oneline -1)."
