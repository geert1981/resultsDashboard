// Uitvoeren vanuit de projectmap met node --test tests/weekkalender.test.cjs
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

function dashboard() {
    const labels = new Map();
    const document = {
        addEventListener() {},
        getElementById(id) {
            if (!labels.has(id)) labels.set(id, {});
            return labels.get(id);
        }
    };
    const context = vm.createContext({window: {}, document, console});
    const script = path.join(__dirname, '../web/scripts/results.js');
    vm.runInContext(fs.readFileSync(script, 'utf8'), context);
    context.window.clubData = {};
    return context;
}

const weeks = [
    // Belgische jaarwisseling, start zomertijd en einde zomertijd.
    ['2027-01-03T22:59:59Z', '28-12-2026', '03-01-2027', '27-12-2026', '04-01-2027'],
    ['2026-03-22T23:00:00Z', '23-03-2026', '29-03-2026', '22-03-2026', '30-03-2026'],
    ['2026-03-23T12:00:00Z', '23-03-2026', '29-03-2026', '22-03-2026', '30-03-2026'],
    ['2026-03-29T21:59:59Z', '23-03-2026', '29-03-2026', '22-03-2026', '30-03-2026'],
    ['2026-03-29T22:00:00Z', '30-03-2026', '05-04-2026', '29-03-2026', '06-04-2026'],
    ['2026-10-25T22:59:59Z', '19-10-2026', '25-10-2026', '18-10-2026', '26-10-2026']
];

for (const [instant, monday, sunday, before, after] of weeks) {
    test('Belgische wedstrijdweek op ' + instant, () => {
        const app = dashboard();
        // Zoals de backend: 'week' is de maandag van de wedstrijddatum.
        const week = datumString => {
            const day = new Date(datumString.split('-').reverse().join('-') + 'T00:00:00Z');
            day.setUTCDate(day.getUTCDate() - (day.getUTCDay() + 6) % 7);
            return day.toISOString().slice(0, 10);
        };
        const games = [before, monday, sunday, after].map(datumString => ({datumString, week: week(datumString)}));
        app.get_current_week(new Date(instant));
        const visible = () => Array.from(app.filter_games_for_current_week(games), g => g.datumString);
        assert.deepEqual(visible(), [monday, sunday]);
        for (const id of ['date_range_kalender_club', 'date_range_kalender_reeks']) {
            assert.equal(app.document.getElementById(id).textContent, monday + ' - ' + sunday);
        }
        app.show_next_week();
        assert.deepEqual(visible(), [after]);
        app.show_previous_week();
        app.show_previous_week();
        assert.deepEqual(visible(), [before]);
    });
}

test('wedstrijduitslagen behouden de nul van beide ploegen', () => {
    const app = dashboard();
    for (const score of ['0-0', '0-68', '68-0']) assert.equal(app.displayedResult(score), score);
    for (const missing of [null, undefined, '', '  ', ' - ']) assert.equal(app.displayedResult(missing), null);
});
