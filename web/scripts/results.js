// =======================================================================================================================================
// CONFIG & INIT
// =======================================================================================================================================
const CONFIG = {
    defaultClub: "BVBL1106",
    icalBaseUrl: "https://vblcal.wisseq.eu/vblcalsync/calsync.aspx?guid=",
    logoIdLength: 8,
    weekDays: 7,
    socialUrls: {
        youtube: "https://www.youtube.com/@basketbalvlaanderen",
        instagram: "https://www.instagram.com/basketbalvlaanderen/",
        linkedin: "https://be.linkedin.com/company/basketbal-vlaanderen",
        facebook: "https://www.facebook.com/basketbalvlaanderenvzw/",
        x_twitter: "https://twitter.com/BasketbalVlaand/status/439483647046205440",
        tiktok: "https://www.tiktok.com/tag/basketbalvlaanderen",
        stats: "https://app.basketballstatsvlaanderen.be"
    },
    bestuurRollen: ["voorzitter", "secretaris", "penningmeester", "ondervoorzitter"],
    divIds: [
        "klassement", "kalender_team", "kalender_reeks", "kalender_club", "leden", "bestuur", "sporthal"
    ]
};
const DOM_ELEMENTS = {
    get bannerContainer() { return document.querySelector(".container_banner .lint_banner"); },
    get scrollLeftBanner() { return document.querySelector('.scroll_left_banner'); },
    get scrollRightBanner() { return document.querySelector('.scroll_right_banner'); },
    get teamButtonsContainer() { return document.getElementById('team_buttons_content'); },
    get gridTeams() { return document.querySelector('.grid_team_buttons'); },
    get currentYearText() { return document.getElementById("Current_year_text"); },
    get ledenTable() { return document.getElementById('table_leden'); },
    get clubnaam() { return document.getElementById('clubnaam'); },
    get stamnummer() { return document.getElementById('stamnummer_site'); },
    get adres() { return document.getElementById('adres'); },
    get secretaris() { return document.getElementById('secretaris'); },
    get klassement() { return document.getElementById('klassement'); },
    get resultClubDetails() { return document.getElementById('result_club_details'); },
    get teamLogo() { return document.getElementById('team_logo'); },
    get titleKlassement() { return document.getElementById('title_klassement'); },
    get titleReeks() { return document.getElementById('title_reeks'); },
    get klassementButtons() { return document.getElementById('klassement_buttons'); },
    get leden() { return document.getElementById('leden'); },
    get bestuur() { return document.getElementById('bestuur'); },
    get sporthal() { return document.getElementById('sporthal'); },
    get kalenderTeam() { return document.getElementById('kalender_team'); },
    get kalenderReeks() { return document.getElementById('kalender_reeks'); },
    get kalenderClub() { return document.getElementById('kalender_club'); },
    get sporthallenButtons() { return document.getElementById('sporthallen_buttons'); },
    get sporthalNaam() { return document.getElementById('sporthal_naam'); },
    get googleMapsFrame() { return document.getElementById('google_maps_frame'); },
    // Bestuur rollen
    get voorzitterTitle() { return document.getElementById('voorzitter_title'); },
    get voorzitterNaam() { return document.getElementById('voorzitter_naam'); },
    get voorzitterTel() { return document.getElementById('voorzitter_tel'); },
    get voorzitterGsm() { return document.getElementById('voorzitter_gsm'); },
    get voorzitterEmail() { return document.getElementById('voorzitter_email'); },
    get secretarisTitle() { return document.getElementById('secretaris_title'); },
    get secretarisNaam() { return document.getElementById('secretaris_naam'); },
    get secretarisTel() { return document.getElementById('secretaris_tel'); },
    get secretarisGsm() { return document.getElementById('secretaris_gsm'); },
    get secretarisEmail() { return document.getElementById('secretaris_email'); },
    get penningmeesterTitle() { return document.getElementById('penningmeester_title'); },
    get penningmeesterNaam() { return document.getElementById('penningmeester_naam'); },
    get penningmeesterTel() { return document.getElementById('penningmeester_tel'); },
    get penningmeesterGsm() { return document.getElementById('penningmeester_gsm'); },
    get penningmeesterEmail() { return document.getElementById('penningmeester_email'); },
    get ondervoorzitterTitle() { return document.getElementById('ondervoorzitter_title'); },
    get ondervoorzitterNaam() { return document.getElementById('ondervoorzitter_naam'); },
    get ondervoorzitterTel() { return document.getElementById('ondervoorzitter_tel'); },
    get ondervoorzitterGsm() { return document.getElementById('ondervoorzitter_gsm'); },
    get ondervoorzitterEmail() { return document.getElementById('ondervoorzitter_email'); },
};

// Globale opslag voor alle data
window.clubData = {
    klassement: null,
    clubWedstrijden: null,
    leden: null,
    clubDetails: null,
    teamNaam: null,
    teamNaamKort: null,
    pouleId: null,
    reeksTeamIds: [], // Array van alle team IDs in de reeks
    reeksWedstrijden: [] // Alle wedstrijden van reeksgenoten
};

// =======================================================================================================================================
// CLUB INFO
// =======================================================================================================================================
const CLUBS_INFO = {
    BVBL1106: { name: "KBBC Union Leopoldsburg", pageStyle: "green", teamLogo: "logos/BVBL1106.png" },
    BVBL1465: { name: "Hubo Limburg United", pageStyle: "darkblue", teamLogo: "logos/BVBL1465.png" },
    BVBL1156: { name: "BBC Croonen Lommel", pageStyle: "red", teamLogo: "logos/BVBL1156.png" },
    BVBL1267: { name: "Style Stevoort BBC", pageStyle: "stevoort", teamLogo: "logos/BVBL1267.png" },
    BVBL1076: { name: "KBBC Miners Beringen", pageStyle: "gray", teamLogo: "logos/BVBL1076.png" },
    BVBL1294: { name: "BasKet Tongeren", pageStyle: "blue", teamLogo: "logos/BVBL1294.png" },
    BVBL1130: { name: "Basket Zonhoven", pageStyle: "blue", teamLogo: "logos/BVBL1130.png" },
    BVBL1126: { name: "K. Vabco Mol BBC", pageStyle: "lightblue", teamLogo: "logos/BVBL1126.png" },
    BVBL1022: { name: "BC Oostende Basket@Sea", pageStyle: "yellow", teamLogo: "logos/BVBL1022.png" },
    BVBL1146: { name: "Peer BBC vzw", pageStyle: "yellow", teamLogo: "logos/BVBL1146.png" },
    BVBL1027: { name: "Kon Sint-Truidense Basketbal (KSTBB)", pageStyle: "yellow", teamLogo: "logos/BVBL1027.png" },
    BVBL1081: { name: "KBBC Zolder vzw", pageStyle: "green", teamLogo: "logos/BVBL1081.png" },
    BVBL1051: { name: "KBGO Finexa Basket@Sea", pageStyle: "darkblue", teamLogo: "logos/BVBL1051.png" },
    BVBL1104: { name: "BBC Optima Tessenderlo", pageStyle: "blue", teamLogo: "logos/BVBL1104.png" },
    BVBL1419: { name: "Basket Houthalen", pageStyle: "blue", teamLogo: "logos/BVBL1419.png" },
    BVBL1255: { name: "GSG Aarschot", pageStyle: "green", teamLogo: "logos/BVBL1255.png" },
    BVBL1195: { name: "Guco Lier", pageStyle: "stevoort", teamLogo: "logos/BVBL1195.png" },
    BVBL1217: { name: "Hades Kiewit BBC", pageStyle: "green", teamLogo: "logos/BVBL1217.png" },
    BVBL1087: { name: "Hasselt BT", pageStyle: "gray", teamLogo: "logos/BVBL1087.png" },
    BVBL1223: { name: "Nieuwerkerken", pageStyle: "red", teamLogo: "logos/BVBL1223.png" },
    BVBL1455: { name: "Bree Basket", pageStyle: "blue", teamLogo: "logos/BVBL1455.png" },
    BVBL1458: { name: "Elite Academy Antwerp", pageStyle: "gray", teamLogo: "logos/BVBL1458.png" },
    BVBL1189: { name: "Oxaco BBC Boechout", pageStyle: "green", teamLogo: "logos/BVBL1189.png" },
    BVBL1249: { name: "Zuiderkempen", pageStyle: "red", teamLogo: "logos/BVBL1249.png" },
    BVBL1004: { name: "Antwerp Giants", pageStyle: "red", teamLogo: "logos/BVBL1004.png" },
    BVBL1169: { name: "BBC Pelt", pageStyle: "green", teamLogo: "logos/BVBL1169.png" },
    BVBL1225: { name: "Basketclub Campinia Dessel-Retie", pageStyle: "red", teamLogo: "logos/BVBL1225.png" },
    BVBL1092: { name: "Basket Malle", pageStyle: "blue", teamLogo: "logos/BVBL1092.png" },
    BVBL1176: { name: "Basket Lummen", pageStyle: "yellow", teamLogo: "logos/BVBL1176.png" },
    BVBL1125: { name: "AB InBev Leuven Bears", pageStyle: "gray", teamLogo: "logos/BVBL1125.png" }
}

// =======================================================================================================================================
// API URLS
// =======================================================================================================================================
function apiPath(resource, id, view = '') {
    return ['/api', resource, encodeURIComponent(id), ...(view ? [view] : [])].join('/');
}

let configPromise = null;
function loadConfig() {
    configPromise ??= makeApiCall('/api/config').catch(() => { configPromise = null; return {}; });
    return configPromise;
}

async function makeApiCall(url) {
    const response = await fetch(url);
    if (!response.ok) throw new Error('Dashboardgegevens niet beschikbaar.');
    return response.json();
}

const fetchTime = new Intl.DateTimeFormat('nl-BE', {
    timeZone: 'Europe/Brussels', dateStyle: 'short', timeStyle: 'medium'
});

function staleNotice(...sources) {
    const times = sources.filter(source => source.verouderd).map(source => source.opgehaaldOp).sort();
    return times.length ? 'Verversen mislukt. Laatst opgehaald: ' + fetchTime.format(new Date(times[0])) + '.' : '';
}

function setNotice(section, text = '') {
    document.getElementById(section + '_status').textContent = text;
}

function tableMessage(section, message) {
    const table = document.querySelector(`#${section} table`);
    const body = table.tBodies[0];
    body.replaceChildren();
    const cell = body.insertRow().insertCell();
    cell.colSpan = table.tHead.rows[0].cells.length;
    cell.textContent = message;
}

// Ook bij A → B → A hoort alleen het antwoord van de laatste aanvraag bij de selectie.
function selectionRequest(slot) {
    const token = Symbol(slot);
    window.clubData[slot] = token;
    return () => window.clubData[slot] === token;
}

async function getClubDetails(bvbl) {
    closeIcalPopup?.();
    window.selected_bvbl = bvbl;
    const state = {clubDetails: [], teamId: null, teamNaam: '', teamNaamKort: '', pouleId: null};
    window.clubData = state;
    applyClubInfo(bvbl);
    show_div('kalender_team');
    DOM_ELEMENTS.clubnaam.textContent = CLUBS_INFO[bvbl]?.name || bvbl;
    for (const el of [DOM_ELEMENTS.stamnummer, DOM_ELEMENTS.secretaris, DOM_ELEMENTS.adres,
        DOM_ELEMENTS.teamButtonsContainer, DOM_ELEMENTS.klassementButtons, DOM_ELEMENTS.titleReeks,
        DOM_ELEMENTS.titleKlassement, DOM_ELEMENTS.bannerContainer]) el.replaceChildren();
    for (const section of ['kalender_team', 'kalender_club', 'kalender_reeks', 'klassement', 'leden']) {
        tableMessage(section, 'Club laden…');
    }
    document.getElementById('title_kalender_team').textContent = 'Ploegkalender';
    for (const section of ['club', 'banner', 'kalender_club', 'kalender_team', 'klassement', 'kalender_reeks', 'leden']) {
        setNotice(section);
    }
    const clubCalendar = getAndStoreClubWedstrijden(bvbl);
    try {
        const result = await makeApiCall(apiPath('clubs', bvbl));
        const { clubs } = result;
        if (window.clubData !== state) return;
        if (!clubs.length) throw new Error('Onbekende club');
        state.clubDetails = clubs;
        setNotice('club', staleNotice(result));
        renderClubDetails(clubs);
        if (DOM_ELEMENTS.bestuur.style.display === 'block') showClubBestuur();
        if (document.getElementById('sporthal').style.display === 'block') showClubAccommodaties();
    } catch {
        if (window.clubData === state) {
            setNotice('club', 'De clubgegevens konden niet worden geladen.');
            for (const section of ['kalender_team', 'kalender_reeks', 'klassement']) {
                tableMessage(section, 'Geen ploeggegevens beschikbaar.');
            }
        }
        return;
    }
    const team = state.clubDetails[0].teams[0];

    await Promise.all([
        getTeamWedstrijden(team?.guid, team?.naam, team?.poules || [], team?.naamKort),
        clubCalendar
    ]);
}

async function getTeamWedstrijden(teamId, teamNaam, teamPoules, teamNaamKort) {
    closeIcalPopup?.();
    Object.assign(window.clubData, {teamId, teamNaam, teamNaamKort: teamNaamKort || teamNaam});
    await Promise.all([
        getAndStoreTeamWedstrijden(teamId),
        getReeksKlassement(teamPoules[0]?.guid || null)
    ]);
}

async function getReeksKlassement(pouleId) {
    const state = window.clubData;
    const isCurrent = selectionRequest('pouleRequest');
    state.pouleId = pouleId;
    state.reeksWedstrijden = null;
    setNotice('klassement');
    setNotice('kalender_reeks');
    renderKlassementButtons();
    DOM_ELEMENTS.titleReeks.textContent = '';
    DOM_ELEMENTS.titleKlassement.textContent = state.teamNaamKort || '';
    for (const section of ['klassement', 'kalender_reeks']) {
        tableMessage(section, pouleId ? 'Reeks laden…' : 'Geen reeks beschikbaar.');
    }
    if (!pouleId) return;
    let ranking;
    try {
        ranking = await makeApiCall(apiPath('reeksen', pouleId, 'klassement'));
        if (!isCurrent()) return;
        renderKlassement(ranking.klassement, state.teamNaamKort);
        setNotice('klassement', staleNotice(ranking));
    } catch {
        if (isCurrent()) {
            tableMessage('klassement', 'Het klassement kon niet worden geladen.');
            tableMessage('kalender_reeks', 'De reeks kon niet worden geladen.');
        }
        return;
    }
    try {
        const ids = new Set(ranking.klassement.flatMap(group => group.teams.map(team => team.guid)).filter(Boolean));
        const responses = await Promise.allSettled([...ids].map(id => makeApiCall(apiPath('teams', id, 'wedstrijden'))));
        if (!isCurrent()) return;
        const calendars = responses.filter(r => r.status === 'fulfilled').map(r => r.value);
        const missing = responses.length - calendars.length;
        if (missing && !calendars.length) throw new Error('Geen ploegkalenders beschikbaar.');
        const notice = staleNotice(ranking, ...calendars);
        setNotice('kalender_reeks', [missing ? 'De reekskalender is onvolledig.' : '', notice].filter(Boolean).join(' '));
        const games = calendars.flatMap(calendar => calendar.wedstrijden).filter(game => game.pouleGUID === pouleId);
        state.reeksWedstrijden = filter_uniek_op_eigenschap(games, 'guid').sort(compare_dates_times);
        update_kalender_reeks_id();
    } catch {
        if (isCurrent()) tableMessage('kalender_reeks', 'De reekskalender kon niet worden geladen.');
    }
}
async function getAndStoreTeamWedstrijden(teamId) {
    const body = document.querySelector('#kalender_team tbody');
    const status = document.getElementById('kalender_team_status');
    const isCurrent = selectionRequest('teamRequest');
    body.replaceChildren();
    document.getElementById('title_kalender_team').textContent = window.clubData.teamNaam || 'Ploegkalender';
    status.textContent = teamId ? 'Wedstrijden laden…' : 'Geen ploeg beschikbaar.';
    if (!teamId) return;

    try {
        const response = await fetch(apiPath('teams', teamId, 'wedstrijden'));
        if (!response.ok) throw new Error('Kalender onbeschikbaar');
        const result = await response.json();
        const { wedstrijden, opgehaaldOp } = result;
        if (!isCurrent()) return;
        renderWedstrijden(wedstrijden.sort(compare_dates_times), 'kalender_team');
        const time = new Date(opgehaaldOp).toLocaleTimeString('nl-BE', {timeZone: 'Europe/Brussels', hour: '2-digit', minute: '2-digit'});
        status.textContent = staleNotice(result) || `Opgehaald om ${time}.`;
    } catch {
        if (isCurrent()) status.textContent = 'De ploegkalender kon niet worden geladen.';
    }
}
async function getAndStoreClubWedstrijden(bvbl) {
    const state = window.clubData;
    try {
        const result = await makeApiCall(apiPath('clubs', bvbl, 'wedstrijden'));
        if (window.clubData !== state) return;
        state.clubWedstrijden = result.wedstrijden.sort(compare_dates_times);
        setNotice('banner', staleNotice(result));
        setNotice('kalender_club', staleNotice(result));
        update_kalender_club();
    } catch {
        if (window.clubData === state) {
            tableMessage('kalender_club', 'De clubkalender kon niet worden geladen.');
            DOM_ELEMENTS.bannerContainer.textContent = 'De scorebanner kon niet worden geladen.';
        }
    }
}

async function getAndStoreClubLeden(bvbl) {
    const state = window.clubData;
    setNotice('leden');
    tableMessage('leden', 'Leden laden…');
    try {
        const result = await makeApiCall(apiPath('clubs', bvbl, 'leden'));
        if (window.clubData !== state) return;
        renderClubLeden(result.leden);
        setNotice('leden', staleNotice(result));
    } catch {
        if (window.clubData === state) tableMessage('leden', 'De ledenlijst kon niet worden geladen.');
    }
}

function showClubBestuur() {
    renderBestuur(window.clubData.clubDetails?.[0]?.bestuur || []);
}

function showClubAccommodaties() {
    renderAccoms(window.clubData.clubDetails?.[0]?.accomms || []);
}
function show_div(divId) {
    // Verberg alle relevante divs
    CONFIG.divIds.forEach(id => {
        const el = DOM_ELEMENTS[id] || document.getElementById(id);
        if (el) el.style.display = 'none';
    });
    // Toon geselecteerde
    const showEl = DOM_ELEMENTS[divId] || document.getElementById(divId);
    if (showEl) showEl.style.display = 'block';
    for (const button of document.querySelectorAll('.grid_menu_buttons button[data-view]')) {
        button.setAttribute('aria-pressed', String(button.dataset.view === divId));
    }
}

// =======================================================================================================================================
// UTILITY FUNCTIONS
// =======================================================================================================================================
function createTeamButton(label, onClick) {
    const button = document.createElement('button');
    button.textContent = label;
    button.classList.add('team_button');
    button.onclick = onClick;
    return button;
}
function setActiveTeamButton(teamId) {
    for (const button of DOM_ELEMENTS.teamButtonsContainer.querySelectorAll('button[data-team-id]')) {
        button.setAttribute('aria-pressed', String(button.dataset.teamId === teamId));
    }
}

function applyClubInfo(bvbl) {
    const info = CLUBS_INFO[bvbl];
    if (!info) return;
    DOM_ELEMENTS.resultClubDetails.dataset.clubStyle = info.pageStyle || 'gray';
    DOM_ELEMENTS.resultClubDetails.removeAttribute('style');
    const logoDiv = DOM_ELEMENTS.teamLogo;
    logoDiv.innerHTML = '';
    const img = document.createElement('img');
    img.src = info.teamLogo;
    img.alt = 'Club Logo';
    logoDiv.appendChild(img);

    setTimeout(function() {
        if (img.parentNode !== logoDiv) return;
        if (!img.complete || img.naturalWidth === 0 || img.naturalWidth === 16 || img.naturalWidth === 32) {
            console.error('Timeout fallback: club logo niet gevonden, vervang door NoLogo.png');
            const fallbackImg = document.createElement('img');
            fallbackImg.src = 'logos/NoLogo.png';
            fallbackImg.alt = 'Club Logo';
            logoDiv.innerHTML = '';
            logoDiv.appendChild(fallbackImg);
        }
    }, 500);
}

// =======================================================================================================================================
// RENDER FUNCTIONS
// =======================================================================================================================================
function renderClubDetails(data){
    console.groupCollapsed("<<< CLUB DETAILS >>>");
    const { naam, website, stamNr, adres, bestuur, teams } = data[0];
    DOM_ELEMENTS.clubnaam.textContent = naam || '';
    const info = DOM_ELEMENTS.stamnummer;
    info.textContent = stamNr ? `Stamnummer: ${stamNr}` : '';
    if (website && /^https?:\/\//i.test(website)) {
        const link = document.createElement('a');
        Object.assign(link, {href: website, textContent: website, target: '_blank', rel: 'noopener noreferrer'});
        if (stamNr) info.append(' | ');
        info.append(link);
    }
    renderSecretaris(bestuur, DOM_ELEMENTS.secretaris);
    renderTeams(teams)
    renderAdres(adres);
    // Update knoppen voor klassement (poules)
    renderKlassementButtons();
    console.groupEnd();
}
function renderTeams(teams){
    console.groupCollapsed("<<< CLUB TEAMS >>>");

    const teamButtonsContainer = DOM_ELEMENTS.teamButtonsContainer;

    if (!teams || teams.length === 0) {
        teamButtonsContainer.innerHTML = '<p>Geen teams gevonden.</p>';
        console.groupEnd();
        return;
    }

    // Maak de container leeg
    teamButtonsContainer.innerHTML = '';

    teams.forEach((team, index) => {
        const teamNaam = team.naam;
        const teamId = team.guid;
        const teamPoules = team.poules;
        const teamNaamKort = team.naamKort || teamNaam;

        const teamButton = createTeamButton(teamNaamKort, () => {
            setActiveTeamButton(teamId);
            show_div('kalender_team');
            return getTeamWedstrijden(teamId, teamNaam, teamPoules, teamNaamKort);
        });
        
        teamButton.dataset.teamId = teamId;
        teamButton.setAttribute('aria-pressed', String(index === 0));
        teamButtonsContainer.appendChild(teamButton);
    });
    console.groupEnd();
}
function renderClubLeden(data){
    console.groupCollapsed("<<< CLUB LEDEN >>>");
    const table = DOM_ELEMENTS.ledenTable;
    const tbody = table.querySelector('tbody');
    if (!data || data.length === 0) {
        console.log('Geen leden gevonden.');
        tbody.innerHTML = '<tr><td colspan="5">Geen leden gevonden.</td></tr>';
        console.groupEnd();
        return;
    }
    tbody.replaceChildren();
    for (const member of data) {
        const row = tbody.insertRow();
        for (const field of ['lidNr', 'naam', 'vnaam', 'cat', 'gebdat']) {
            row.insertCell().textContent = member[field] ?? '';
        }
    }
    filter_table_leden();
    console.groupEnd();
}
function displayedResult(value) {
    const score = value?.trim();
    return score && score !== '-' ? score : null;
}

function renderWedstrijden(wedstrijden, targetDivId){
    console.groupCollapsed("<<< WEDSTRIJDEN >>>");
    console.log(`Reeks wedstrijden deze week: ${wedstrijden.length}`);

    const div = DOM_ELEMENTS[targetDivId] || document.getElementById(targetDivId);
    if (!div) return;
    const tbody = div.querySelector('tbody');
    if (!tbody) return;

    if (!wedstrijden || wedstrijden.length === 0) {
        tbody.innerHTML = '<tr><td colspan="7">Geen wedstrijden gevonden.</td></tr>';
        console.groupEnd();
        return;
    }
    tbody.replaceChildren();
    for (const match of wedstrijden) {
        const row = tbody.insertRow();
        const values = [match.datumString, match.beginTijd, match.tTNaamKort ?? match.tTNaam,
            displayedResult(match.uitslag) ?? '—', match.tUNaamKort ?? match.tUNaam, match.accNaam, match.pouleNaamKort ?? match.pouleNaam];
        for (const value of values.slice(0, 5)) row.insertCell().textContent = value ?? '';
        const accommodation = row.insertCell();
        accommodation.className = 'match-accommodation';
        const desktopAccommodation = document.createElement('span');
        desktopAccommodation.className = 'desktop-accommodation';
        desktopAccommodation.textContent = values[5] ?? '';
        accommodation.append(desktopAccommodation);
        const details = document.createElement('details');
        details.className = 'mobile-match-details';
        const summary = document.createElement('summary');
        summary.textContent = 'Sporthal en reeks';
        const description = document.createElement('dl');
        for (const [label, value] of [['Sporthal', values[5]], ['Reeks', values[6]]]) {
            const term = document.createElement('dt');
            term.textContent = label;
            const definition = document.createElement('dd');
            definition.textContent = value ?? '';
            description.append(term, definition);
        }
        details.append(summary, description);
        accommodation.append(details);
        const series = row.insertCell();
        series.className = 'match-series';
        series.textContent = values[6] ?? '';
    }
    console.groupEnd();
}
function renderBestuur(bestuur){
    console.groupCollapsed("<<< CLUB BESTUUR >>>");
    // Show the bestuur section
    DOM_ELEMENTS.bestuur.style.display = 'block';
    // Clear all fields first
    CONFIG.bestuurRollen.forEach(rol => {
        DOM_ELEMENTS[`${rol}Title`].textContent = '';
        DOM_ELEMENTS[`${rol}Naam`].textContent = '';
        DOM_ELEMENTS[`${rol}Tel`].textContent = '';
        DOM_ELEMENTS[`${rol}Gsm`].textContent = '';
        DOM_ELEMENTS[`${rol}Email`].textContent = '';
    });
    // Fill in the fields for each bestuurslid
    bestuur.forEach(bestuurslid => {
        const kenmerk = (bestuurslid.kenmerk || '').toLowerCase();
        const naam = bestuurslid.naam || '';
        const tel = bestuurslid.telefoon || bestuurslid.tel || '';
        const gsm = bestuurslid.mobiel || bestuurslid.gsm || '';
        const email = bestuurslid.email || '';
        CONFIG.bestuurRollen.forEach(rol => {
            if (kenmerk.includes(rol) && !(rol === 'voorzitter' && kenmerk.includes('ondervoorzitter'))) {
                DOM_ELEMENTS[`${rol}Title`].textContent = rol.charAt(0).toUpperCase() + rol.slice(1);
                DOM_ELEMENTS[`${rol}Naam`].textContent = naam;
                DOM_ELEMENTS[`${rol}Tel`].textContent = tel;
                DOM_ELEMENTS[`${rol}Gsm`].textContent = gsm;
                DOM_ELEMENTS[`${rol}Email`].textContent = email;
            }
        });

    });
    console.groupEnd();
}
function renderSecretaris(bestuurArr, element) {
    if (!Array.isArray(bestuurArr)) {
        element.textContent = '';
        return;
    }
    const sec = bestuurArr.find(lid => (lid.kenmerk || '').toLowerCase() === 'secretaris');
    if (!sec) {
        element.textContent = '';
        return;
    }
    let out = sec.kenmerk || '';
    if (sec.naam) out += `: ${sec.naam}`;
    if (sec.email) out += ` | ${sec.email}`;
    if (sec.telefoon) out += ` | Tel: ${sec.telefoon}`;
    if (sec.mobiel) out += ` | GSM: ${sec.mobiel}`;
    element.textContent = out;
}
function renderAccoms(accomms){
    const buttons = DOM_ELEMENTS.sporthallenButtons;
    buttons.replaceChildren();
    DOM_ELEMENTS.sporthalNaam.textContent = '';
    if (!accomms.length) {
        buttons.textContent = 'Geen sporthallen gevonden.';
        DOM_ELEMENTS.googleMapsFrame.src = 'about:blank';
        return;
    }
    for (const hall of accomms) {
        const button = document.createElement('button');
        button.textContent = hall.naam;
        button.onclick = async () => {
            DOM_ELEMENTS.sporthalNaam.textContent = hall.naam;
            const {straat, huisNr, postcode, plaats, land} = hall.adres;
            const query = [straat, huisNr, postcode, plaats, land || 'België'].filter(Boolean).join(' ');
            const {googleMapsApiKey} = await loadConfig();
            if (DOM_ELEMENTS.sporthalNaam.textContent !== hall.naam) return;
            const frame = DOM_ELEMENTS.googleMapsFrame;
            frame.title = 'Kaart van ' + hall.naam;
            frame.src = googleMapsApiKey
                ? 'https://www.google.com/maps/embed/v1/place?' + new URLSearchParams({q: query, key: googleMapsApiKey})
                : 'about:blank';
        };
        buttons.append(button);
    }
    buttons.firstElementChild.click();
}
function renderAdres(adres){
    const { straat, huisNr, postcode, plaats } = adres;
    const adresStr = `Adres: ${straat || ''} ${huisNr || ''}, ${postcode || ''} ${plaats || ''}`.trim();
    DOM_ELEMENTS.adres.textContent = adresStr;
}
function renderKlassement(data, teamNaamKort = window.clubData?.teamNaamKort) {
    console.groupCollapsed("<<< REEKS KLASSEMENT >>>");

    const titleKlassementElem = DOM_ELEMENTS.titleKlassement;
    if (titleKlassementElem) titleKlassementElem.textContent = teamNaamKort || '';

    const klassementDiv = DOM_ELEMENTS.klassement;
    const tbody = klassementDiv.querySelector('tbody');

    if (!data || data.length === 0) {
        tbody.innerHTML = '<tr><td colspan="9">Geen klassement gevonden.</td></tr>';
        console.groupEnd();
        return;
    }
    tbody.replaceChildren();
    for (const group of data) {
        DOM_ELEMENTS.titleReeks.textContent = group.naamKort ?? group.naam ?? '';
        for (const team of group.teams) {
            const row = tbody.insertRow();
            const values = [team.rangNr, team.naamKort ?? team.naam, team.wedAant,
                team.wedWinst, team.wedVerloren, team.wedNOKD, team.wedPunt, team.ptVoor, team.ptTegen];
            for (const value of values) row.insertCell().textContent = value ?? '';
        }
    }
    console.groupEnd();
}

// Genereer knoppen voor beschikbare klassementen (per poule van het geselecteerde team)
function getCurrentTeamPoules() {
    try {
        const details = window.clubData?.clubDetails;
        const teamId = window.clubData?.teamId;
        const teams = Array.isArray(details) ? details[0]?.teams : [];
        const team = (teams || []).find(t => t.guid === teamId);
        return team?.poules || [];
    } catch (_) {
        return [];
    }
}
function renderKlassementButtons() {
    const container = DOM_ELEMENTS.klassementButtons;
    if (!container) return;
    const poules = getCurrentTeamPoules();
    container.innerHTML = '';
    if (!poules || poules.length === 0) return;

    poules.forEach(p => {
        const btn = document.createElement('button');
        const label = p.naamKort || p.naam || 'Reeks';
        btn.textContent = label;
        // Active state indien huidige poule
        if (p.guid === window.clubData.pouleId) btn.classList.add('active');
        btn.addEventListener('click', () => {
            show_div('klassement');
            getReeksKlassement(p.guid);
        });
        container.appendChild(btn);
    });
}
// Escape bronwaarden in zowel tekst als geciteerde attributen van het scorelint.
function bannerHtml(parts, ...values) {
    const entities = {'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'};
    return parts.reduce((html, part, index) => {
        const value = String(values[index] ?? '').replace(/[&<>"']/g, ch => entities[ch]);
        return html + part + value;
    }, '');
}

function renderBanner(wedstrijden) {
    console.groupCollapsed("<<< BANNER >>>");
    
    const bannerContainer = DOM_ELEMENTS.bannerContainer;
    if (!bannerContainer) {
        console.error('Banner container niet gevonden');
        console.groupEnd();
        return;
    }

    // Leeg de huidige inhoud van de container
    bannerContainer.innerHTML = '';

    if (!wedstrijden || wedstrijden.length === 0) {
        bannerContainer.innerHTML = `
            <div class="no-games-message">
                <p>📅 Geen wedstrijden deze week</p>
            </div>
        `;
        console.groupEnd();
        return;
    }

    // Filter op geselecteerde club
    const bvbl = window.selected_bvbl;
    const clubGames = wedstrijden.filter(game => {
        // Controleer of de club betrokken is als thuis- of uitteam
        return (game.tTGUID && game.tTGUID.startsWith(bvbl)) || (game.tUGUID && game.tUGUID.startsWith(bvbl));
    });
    if (clubGames.length === 0) {
        bannerContainer.innerHTML = `
            <div class="no-games-message">
                <p>📅 Geen wedstrijden deze week</p>
            </div>
        `;
        console.groupEnd();
        return;
    }
    console.log(`Club wedstrijden deze week: ${clubGames.length}`);
    // console.log(clubGames);
    // Loop door de gefilterde games en maak voor elk spel een li-element aan
    clubGames.forEach(game => {
        const ulElement = document.createElement("ul");
        ulElement.classList.add("lint_list_banner");
        const liElement = document.createElement("li");
        liElement.classList.add("games_banner");

        // PUT DATA IN VAR's
        const kalenderBannerGameGuid = game.guid;
        const kalenderBannerGameId = game.wedID;
        const kalenderBannerHTeamId = game.tTGUID || '';
        const kalenderBannerHTeamName = game.tTNaam || '';
        const kalenderBannerATeamId = game.tUGUID || '';
        const kalenderBannerATeamName = game.tUNaam || '';
        const kalenderBannerDatum = game.datumString;
        const kalenderBannerTijd = game.beginTijd;
        const kalenderBannerResult = displayedResult(game.uitslag);
        const kalenderBannerPlaats = game.accNaam;
        const kalenderBannerReeksId = game.pouleGUID;
        const kalenderBannerReeksName = game.pouleNaam || '';

        // BEWAAR EERSTE 8 KARAKTERS VAN STRING => BVBL1156 HSE A => BVBL1156
        const hTeamBvbl = kalenderBannerHTeamId.substring(0, CONFIG.logoIdLength);
        const aTeamBvbl = kalenderBannerATeamId.substring(0, CONFIG.logoIdLength);

        const gemapteHNaamKalenderBanner = game.tTNaamBanner ?? kalenderBannerHTeamName;
        const gemapteANaamKalenderBanner = game.tUNaamBanner ?? kalenderBannerATeamName;
        const gemapteReeksNaamKalenderBanner = game.pouleNaamBanner ?? kalenderBannerReeksName;

        const [bannerHResult, bannerAResult] = (kalenderBannerResult || '').split('-').map(part => part.trim());

        // ONCLICK EVENT
        ulElement.setAttribute('role', 'button');
        ulElement.tabIndex = 0;
        ulElement.setAttribute('aria-label',
            `Open statistieken voor ${gemapteHNaamKalenderBanner} tegen ${gemapteANaamKalenderBanner} op ${kalenderBannerDatum}`);
        ulElement.addEventListener('keydown', event => {
            if (event.key === 'Enter' || event.key === ' ') {
                event.preventDefault();
                ulElement.click();
            }
        });
        ulElement.onclick = function() {
            const wedguid = kalenderBannerGameGuid;
            const bvbl = window.selected_bvbl;
            const wedUrl = `${CONFIG.socialUrls.stats}/clubs/${bvbl}/${kalenderBannerHTeamId}/${wedguid}`;
            window.open(wedUrl, '_blank');
        };

        // Voeg de HTML-structuur toe aan het li-element
        liElement.innerHTML = bannerHtml`
            <span class="game_row_1">
                <span class="reeks">${gemapteReeksNaamKalenderBanner}</span>
                <span class="status">${kalenderBannerResult ? 'FINAL' : 'TBC'}</span>
            </span>
            <span class="game_row_2">
                <span class="h_team">
                    <span class="logo"><img src="logos/${hTeamBvbl}.png" alt="${gemapteHNaamKalenderBanner}"></span>
                    <span class="team"><t8><b>${gemapteHNaamKalenderBanner}</b></t8></span>
                    <span class="score"><b>${bannerHResult || '—'}</b></span>
                </span>
                <span class="a_team">
                    <span class="logo"><img src="logos/${aTeamBvbl}.png" alt="${gemapteANaamKalenderBanner}"></span>
                    <span class="team"><t8><b>${gemapteANaamKalenderBanner}</b></t8></span>
                    <span class="score"><b>${bannerAResult || '—'}</b></span>
                </span>
            </span>
            <span class="game_row_3">
                <span class="datefield">${kalenderBannerDatum}</span>
                <span class="viewlink">${kalenderBannerTijd}</span>
            </span>
        `;

        // Voeg het li-element toe aan het ul-element
        ulElement.appendChild(liElement);
        // Voeg het ul-element toe aan de banner-container
        bannerContainer.appendChild(ulElement);

        console.log(`${kalenderBannerDatum} ${kalenderBannerTijd} | ${gemapteHNaamKalenderBanner} vs ${gemapteANaamKalenderBanner} | ${gemapteReeksNaamKalenderBanner}`);
    });

    console.groupEnd();
}
// =======================================================================================================================================
// SCROLL FUNCTIONS
// =======================================================================================================================================
function scroll_team_buttons(direction) {
    const container = DOM_ELEMENTS.teamButtonsContainer;
    if (container) {
        container.scrollBy({
            left: Math.sign(direction) * container.clientWidth * 0.8,
            behavior: 'smooth'
        });
    }
}
function scrollBannerLeft() {
    console.log('Left button clicked');
    const bannerContainer = DOM_ELEMENTS.bannerContainer;
    if (bannerContainer) {
        bannerContainer.scrollBy({
            left: -bannerContainer.clientWidth * 0.9,
            behavior: 'smooth'
        });
    }
}
function scrollBannerRight() {
    console.log('Right button clicked');
    const bannerContainer = DOM_ELEMENTS.bannerContainer;
    if (bannerContainer) {
        bannerContainer.scrollBy({
            left: bannerContainer.clientWidth * 0.9,
            behavior: 'smooth'
        });
    }
}
function initBannerScroll() {
    const scrollLeftBtn = DOM_ELEMENTS.scrollLeftBanner;
    const scrollRightBtn = DOM_ELEMENTS.scrollRightBanner;
    
    if (scrollLeftBtn) {
        scrollLeftBtn.addEventListener('click', scrollBannerLeft);
    } else {
        console.warn('Scroll left banner button niet gevonden');
    }
    
    if (scrollRightBtn) {
        scrollRightBtn.addEventListener('click', scrollBannerRight);
    } else {
        console.warn('Scroll right banner button niet gevonden');
    }
}

// =======================================================================================================================================
// COPYRIGHT YEAR
// =======================================================================================================================================
const current_year = new Date().getFullYear();

// =======================================================================================================================================
// DOMCONTENTLOADED
// =======================================================================================================================================
function updateActiveClubButton(bvbl) {
    for (const button of document.querySelectorAll('.grid_clubs_buttons button[data-club-id]')) {
        button.setAttribute('aria-pressed', String(button.dataset.clubId === bvbl));
    }
}

function initClubSelection() {
    const clubBar = document.querySelector('.grid_clubs_buttons');
    if (!clubBar) return;
    clubBar.addEventListener('click', event => {
        const button = event.target.closest('button[data-club-id]');
        if (!button || !clubBar.contains(button)) return;
        const bvbl = button.dataset.clubId;
        updateActiveClubButton(bvbl);
        getClubDetails(bvbl);
    });
}

document.addEventListener('DOMContentLoaded', function() {
    const copyrightText = `<h8>&copy; ${current_year} Designed by Geert Kril - All rights reserved</h8>`;
    DOM_ELEMENTS.currentYearText.innerHTML += copyrightText;

    // === Default club/team laden bij openen pagina ===
    initClubSelection();
    const defaultBvbl = CONFIG.defaultClub;
    updateActiveClubButton(defaultBvbl);
    getClubDetails(defaultBvbl);
    get_current_week();
    initBannerScroll();
});

// =======================================================================================================================================
// SOCIAL MEDIA & EXTERNAL LINKS
// =======================================================================================================================================
function youtube() {
    window.open(CONFIG.socialUrls.youtube, '_blank');
}
function instagram() {
    window.open(CONFIG.socialUrls.instagram, '_blank');
}
function linkedin() {
    window.open(CONFIG.socialUrls.linkedin, '_blank');
}
function facebook() {
    window.open(CONFIG.socialUrls.facebook, '_blank');
}
function x_twitter() {
    window.open(CONFIG.socialUrls.x_twitter, '_blank');
}
function tiktok() {
    window.open(CONFIG.socialUrls.tiktok, "_blank");
}
function stats() {
    window.open(CONFIG.socialUrls.stats, "_blank");
}
function stats_team() {
    console.groupCollapsed('<<< STATS TEAM >>>');
    
    const teamNaam = window.clubData.teamNaam;
    const teamId = window.clubData.teamId;
    const bvbl = window.selected_bvbl;
    
    if (!teamId || !bvbl) {
        console.error('Geen team of club geselecteerd voor stats');
        console.groupEnd();
        return;
    }
    
    const baseUrl = `${CONFIG.socialUrls.stats}/clubs/`;
    const urlStatsTeam = `${baseUrl}${bvbl}/${teamId}`;
    const urlFinal = urlStatsTeam.replace(/ /g, '%20');
    
    console.log(`Team: ${teamNaam} | ID: ${teamId}`);
    console.log(`Stats URL: ${urlFinal}`);
    console.groupEnd();
    
    window.open(urlFinal, "_blank");
}
function stats_club() {
    console.groupCollapsed('<<< STATS CLUB >>>');
    
    const bvbl = window.selected_bvbl;
    
    if (!bvbl) {
        console.error('Geen club geselecteerd voor stats');
        console.groupEnd();
        return;
    }
    
    const baseUrl = `${CONFIG.socialUrls.stats}/clubs/`;
    const urlFinal = baseUrl + bvbl;
    
    console.log(`Club: ${bvbl}`);
    console.log(`Stats URL: ${urlFinal}`);
    console.groupEnd();
    
    window.open(urlFinal, "_blank");
}
function stats_reeks() {
    console.groupCollapsed('<<< STATS REEKS >>>');
    
    const pouleId = window.clubData.pouleId;
    
    if (!pouleId) {
        console.error('Geen reeks geselecteerd voor stats');
        console.groupEnd();
        return;
    }
    
    const baseUrl = `${CONFIG.socialUrls.stats}/competitions/`;
    const urlFinal = baseUrl + pouleId;
    
    console.log(`Poule ID: ${pouleId}`);
    console.log(`Stats URL: ${urlFinal}`);
    console.groupEnd();
    
    window.open(urlFinal, "_blank");
}

// =======================================================================================================================================
// WEEK FILTERS & SORTING
// =======================================================================================================================================

// Een UTC-middernacht vertegenwoordigt hier een kalenderdag, onafhankelijk van de browsertijdzone.
const belgianDate = new Intl.DateTimeFormat('sv-SE', {
    timeZone: 'Europe/Brussels', year: 'numeric', month: '2-digit', day: '2-digit'
});
let current_week_start_date;
let weekDates = new Set();

function get_current_week(now = new Date()) {
    const monday = new Date(belgianDate.format(now) + 'T00:00:00Z');
    monday.setUTCDate(monday.getUTCDate() - (monday.getUTCDay() + 6) % 7);
    show_week(monday);
}

function show_week(monday) {
    current_week_start_date = monday;
    const day = new Date(monday);
    const dates = [];
    for (let i = 0; i < CONFIG.weekDays; i++) {
        const [year, month, date] = day.toISOString().slice(0, 10).split('-');
        dates.push(`${date}-${month}-${year}`);
        day.setUTCDate(day.getUTCDate() + 1);
    }
    weekDates = new Set(dates);
    const range = `${dates[0]} - ${dates[dates.length - 1]}`;
    for (const id of ['date_range_kalender_club', 'date_range_kalender_reeks']) {
        document.getElementById(id).textContent = range;
    }
    update_kalender_club();
    update_kalender_reeks_id();
}

function navigateWeek(offset) {
    const monday = new Date(current_week_start_date);
    monday.setUTCDate(monday.getUTCDate() + offset * CONFIG.weekDays);
    show_week(monday);
}

function show_previous_week() { navigateWeek(-1); }
function show_current_week() { get_current_week(); }
function show_next_week() { navigateWeek(1); }

function filter_games_for_current_week(games) {
    return (games || []).filter(game => weekDates.has(game.datumString));
}

// =======================================================================================================================================
// SORTING FUNCTIONS
// =======================================================================================================================================
function compare_dates_times(a, b) {
    if (!a.datumString || !b.datumString) return 0;
    if (!a.datumString || !b.datumString) return 0;
    const date_a = new Date(a.datumString.split('-').reverse().join('-'));
    const date_b = new Date(b.datumString.split('-').reverse().join('-'));
    
    // VERGELIJK DATUMS
    if (date_a < date_b) {
        return -1;
    } else if (date_a > date_b) {
        return 1;
    } else {
        // DATUMS GELIJK, VERGELIJK OP TIJD
        const time_a = a.beginTijd ? parseTime(a.beginTijd) : null;
        const time_b = b.beginTijd ? parseTime(b.beginTijd) : null;
        
        if (time_a && time_b) {
            return time_a - time_b;
        } else if (time_a === null && time_b !== null) {
            return -1;
        } else if (time_a !== null && time_b === null) {
            return 1;
        } else {
            return 0;
        }
    }
}
function parseTime(timeString) {
    const [hours, minutes] = timeString.split('.').map(Number);
    return new Date(1970, 0, 1, hours, minutes);
}
function filter_uniek_op_eigenschap(array, eigenschap) {
    const gezien = new Set();
    return array.filter((item) => {
        const value = item[eigenschap];
        if (!gezien.has(value)) {
            gezien.add(value);
            return true;
        }
        return false;
    });
}

// =======================================================================================================================================
// TABLE FILTERS
// =======================================================================================================================================
function filter_table_leden() {
    const input = document.getElementById("filter_input");
    const tbody = DOM_ELEMENTS.ledenTable?.tBodies?.[0];
    if (!input || !tbody) return;
    const filter = input.value.trim().toLocaleUpperCase('nl-BE');
    for (const row of tbody.rows) {
        const cells = [...row.cells];
        if (cells.length === 1 && cells[0].colSpan > 1) {
            row.style.display = '';
            continue;
        }
        const found = !filter || cells.some(cell => cell.textContent.toLocaleUpperCase('nl-BE').includes(filter));
        row.style.display = found ? '' : 'none';
    }
}

// =======================================================================================================================================
// UPDATE FUNCTIONS
// =======================================================================================================================================
function update_kalender_club() {
    // Filter club wedstrijden voor huidige week
    if (window.clubData.clubWedstrijden) {
        const filtered_games = filter_games_for_current_week(window.clubData.clubWedstrijden);
        const sorted_games = filtered_games.sort(compare_dates_times);
        renderWedstrijden(sorted_games, 'kalender_club');
        renderBanner(sorted_games);
    }
}
function update_kalender_reeks_id() {
    const games = window.clubData.reeksWedstrijden;
    if (games) renderWedstrijden(filter_games_for_current_week(games), 'kalender_reeks');
}

// =======================================================================================================================================
// ICAL FUNCTION
// =======================================================================================================================================
let closeIcalPopup = null;

function ical() {
    closeIcalPopup?.();
    console.groupCollapsed('<<< ICAL >>>');
    
    // Gebruik window.clubData in plaats van localStorage
    const teamNaam = window.clubData.teamNaam;
    const teamId = window.clubData.teamId;

    if (!teamId) {
        console.error('Geen team geselecteerd voor iCal');
        console.groupEnd();
        return;
    }
    const teamIdNoSpace = teamId.replace(/\s+/g, '00');
    const urlIcal = CONFIG.icalBaseUrl + teamIdNoSpace;

    console.log(`Team: ${teamNaam} | ID: ${teamId}`);
    console.log(`iCal URL: ${urlIcal}`);
    console.groupEnd();

    // CREATE POPUP
    const popupContainer = document.createElement('div');
    popupContainer.className = 'ical-popup';
    popupContainer.style.cssText = `
        position: fixed;
        top: 50%;
        left: 50%;
        transform: translate(-50%, -50%);
        padding: 20px;
        border-radius: 8px;
        z-index: 9999;
        max-width: 500px;
        width: 90%;
    `;

    // CREATE POPUP ELEMENTS
    const popupTitle = document.createElement('h3');
    popupTitle.textContent = `iCal voor ${teamNaam}`;
    popupTitle.style.marginTop = '0';

    const popupText = document.createElement('p');
    popupText.textContent = 'Kopieer het onderstaande iCal-adres en voeg het toe aan je agenda:';

    const popupInput = document.createElement('input');
    popupInput.type = 'text';
    popupInput.value = urlIcal;
    popupInput.readOnly = true;
    popupInput.style.cssText = `
        width: 100%;
        padding: 8px;
        margin: 10px 0;
        border-radius: 4px;
        box-sizing: border-box;
    `;

    // BUTTONS CONTAINER
    const buttonContainer = document.createElement('div');
    buttonContainer.style.cssText = `
        display: flex;
        gap: 10px;
        justify-content: flex-end;
        margin-top: 15px;
    `;

    // COPY BUTTON
    const copyBtn = document.createElement('button');
    copyBtn.textContent = 'Kopiëren';
    copyBtn.className = 'ical-copy';
    copyBtn.style.cssText = `
        padding: 8px 16px;
        border-radius: 4px;
        cursor: pointer;
    `;
    copyBtn.addEventListener('click', function() {
        popupInput.select();
        navigator.clipboard.writeText(urlIcal).then(() => {
            copyBtn.textContent = 'Gekopieerd!';
            setTimeout(() => {
                copyBtn.textContent = 'Kopiëren';
            }, 2000);
        }).catch(() => {
            // Fallback voor oude browsers
            document.execCommand('copy');
            copyBtn.textContent = 'Gekopieerd!';
            setTimeout(() => {
                copyBtn.textContent = 'Kopiëren';
            }, 2000);
        });
    });

    // CLOSE BUTTON
    const closeBtn = document.createElement('button');
    closeBtn.textContent = 'Sluiten';
    closeBtn.className = 'ical-close';
    closeBtn.style.cssText = `
        padding: 8px 16px;
        border-radius: 4px;
        cursor: pointer;
    `;
    const close = () => {
        popupContainer.remove();
        document.removeEventListener('keydown', handleEscape);
        closeIcalPopup = null;
    };
    closeBtn.addEventListener('click', close);

    // ADD ELEMENTS TO POPUP
    popupContainer.appendChild(popupTitle);
    popupContainer.appendChild(popupText);
    popupContainer.appendChild(popupInput);
    buttonContainer.appendChild(copyBtn);
    buttonContainer.appendChild(closeBtn);
    popupContainer.appendChild(buttonContainer);

    // ADD POPUP TO DOM
    document.body.appendChild(popupContainer);

    // SELECT TEXT IN THE INPUT FIELD
    popupInput.select();
    popupInput.focus();

    // CLOSE ON ESCAPE KEY
    const handleEscape = (event) => {
        if (event.key === 'Escape') {
            close();
        }
    };
    closeIcalPopup = close;
    document.addEventListener('keydown', handleEscape);
}
