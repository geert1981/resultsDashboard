const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

function dashboard() {
    const requests = [];
    const elements = new Map();
    function element(key) {
        if (!elements.has(key)) elements.set(key, {style: {}, replaceChildren() {}});
        return elements.get(key);
    }
    const document = {addEventListener() {}, getElementById: element, querySelector: element};
    const app = vm.createContext({window: {}, document, console, fetch(url) {
        return new Promise(resolve => requests.push({url, answer(payload, ok = true) {
            resolve({ok, json: async () => payload});
        }}));
    }});
    vm.runInContext(fs.readFileSync(path.join(__dirname, '../web/scripts/results.js'), 'utf8'), app);
    const views = {};
    Object.assign(app, {
        applyClubInfo() {}, show_div() {}, renderKlassementButtons() {},
        tableMessage(view, text) { views[view] = text; },
        renderClubDetails(clubs) { views.club = clubs[0].naam; },
        renderWedstrijden(matches, view) { views[view] = matches[0]?.guid; },
        renderKlassement(groups) { views.klassement = groups[0]?.naam; },
        update_kalender_reeks_id() { views.kalender_reeks = app.window.clubData.reeksWedstrijden[0]?.guid; },
        update_kalender_club() { views.kalender_club = app.window.clubData.clubWedstrijden[0]?.guid; },
        renderClubLeden(members) { views.leden = members[0]?.naam; }
    });
    function take(url) {
        const i = requests.findIndex(request => request.url === url);
        assert.notEqual(i, -1, url);
        return requests.splice(i, 1)[0];
    }
    return {app, views, take, element};
}

const tick = () => new Promise(resolve => setImmediate(resolve));
const calendar = guid => ({wedstrijden: [{guid, pouleGUID: 'P'}], opgehaaldOp: '2026-12-06T12:00:00Z'});

test('clubdetails, leden en bannergegevens negeren late antwoorden van vorige clubkeuzes', async () => {
    const {app, views, take} = dashboard();
    const old = app.getClubDetails('A');
    const oldDetails = take('/api/clubs/A');
    const oldClubGames = take('/api/clubs/A/wedstrijden');
    const middle = app.getClubDetails('B');
    take('/api/clubs/B').answer({clubs: [{naam: 'Club B', teams: []}]});
    await tick();
    const oldGames = take('/api/clubs/B/wedstrijden');
    const members = app.getAndStoreClubLeden('B');
    const oldMembers = take('/api/clubs/B/leden');
    const latest = app.getClubDetails('A');
    take('/api/clubs/A').answer({clubs: [{naam: 'Actuele club A', teams: []}]});
    await tick();
    take('/api/clubs/A/wedstrijden').answer(calendar('nieuw'));
    const newMembers = app.getAndStoreClubLeden('A');
    take('/api/clubs/A/leden').answer({leden: [{naam: 'Fictief A'}]});
    await Promise.all([latest, newMembers]);
    oldDetails.answer({clubs: [{naam: 'Verouderd A', teams: []}]});
    oldClubGames.answer(calendar('verouderd A'));
    oldGames.answer(calendar('verouderd'));
    oldMembers.answer({}, false);
    await Promise.all([old, middle, members]);
    assert.equal(views.club, 'Actuele club A');
    assert.equal(views.kalender_club, 'nieuw');
    assert.equal(views.leden, 'Fictief A');
});

for (const oldSuccess of [true, false]) {
    test('ploeg A → B → A met laat ' + (oldSuccess ? 'antwoord' : 'foutbericht'), async () => {
        const {app, views, take, element} = dashboard();
        const select = id => app.getTeamWedstrijden(id, 'Ploeg ' + id, [{guid: 'P'}]);
        const old = select('A');
        const oldTeam = take('/api/teams/A/wedstrijden');
        take('/api/reeksen/P/klassement').answer({klassement: [{naam: 'Oud', teams: [{guid: 'X'}]}]});
        await tick();
        const oldLeague = take('/api/teams/X/wedstrijden');
        const middle = select('B');
        const midTeam = take('/api/teams/B/wedstrijden');
        const midPool = take('/api/reeksen/P/klassement');
        const latest = select('A');
        take('/api/teams/A/wedstrijden').answer(calendar('nieuw'));
        take('/api/reeksen/P/klassement').answer({klassement: [{naam: 'Actueel', teams: [{guid: 'X'}]}]});
        await tick();
        take('/api/teams/X/wedstrijden').answer(calendar('nieuwe reeks'));
        await latest;
        midPool.answer({klassement: []});
        midTeam.answer(calendar('B'));
        oldTeam.answer(calendar('oud'), oldSuccess);
        oldLeague.answer(calendar('oude reeks'), oldSuccess);
        await Promise.all([old, middle]);
        assert.equal(views.kalender_team, 'nieuw');
        assert.equal(views.klassement, 'Actueel');
        assert.equal(views.kalender_reeks, 'nieuwe reeks');
        assert.match(element('kalender_team_status').textContent, /Opgehaald/);
    });
}

test('bij bronuitval behoudt de ploegkalender de gegevens en het oorspronkelijke tijdstip', async () => {
    const {app, views, take, element} = dashboard();
    const team = app.getTeamWedstrijden('A', 'Ploeg A', [{guid: 'P'}]);
    const old = calendar('bewaarde wedstrijd');
    take('/api/teams/A/wedstrijden').answer({...old, verouderd: true});
    take('/api/reeksen/P/klassement').answer({}, false);
    await team;
    const time = new Intl.DateTimeFormat('nl-BE', {
        timeZone: 'Europe/Brussels', dateStyle: 'short', timeStyle: 'medium'
    }).format(new Date(old.opgehaaldOp));
    assert.equal(views.kalender_team, 'bewaarde wedstrijd');
    assert.equal(element('kalender_team_status').textContent, 'Verversen mislukt. Laatst opgehaald: ' + time + '.');
    assert.match(views.klassement, /niet worden geladen/);
});

test('reekskalender toont beschikbare ploeggegevens wanneer een andere ploeg geen cache heeft', async () => {
    const {app, views, take, element} = dashboard();
    const request = app.getReeksKlassement('P');
    take('/api/reeksen/P/klassement').answer({klassement: [{naam: 'Poule', teams: [{guid: 'A'}, {guid: 'B'}]}]});
    await tick();
    take('/api/teams/A/wedstrijden').answer({...calendar('beschikbaar'), verouderd: true});
    take('/api/teams/B/wedstrijden').answer({}, false);
    await request;
    assert.equal(views.kalender_reeks, 'beschikbaar');
    assert.equal(views.klassement, 'Poule');
    assert.match(element('kalender_reeks_status').textContent, /onvolledig.*Laatst opgehaald/);
});

