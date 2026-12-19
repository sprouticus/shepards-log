/**
 * @OnlyCurrentDoc
 *
 * Shepard's Log: a completionist tracker for Mass Effect Legendary Edition.
 * https://github.com/sprouticus/shepards-log
 *
 * This script lives inside your copy of the Shepard's Log spreadsheet. The
 * spreadsheet is the database: the data tabs (Stages, Choices, ME1, ME2, ME3)
 * hold the checklist, and the app adds Runs, Settings, Portraits and one
 * progress tab per playthrough.
 *
 * Setup: see SETUP.md in the repository. In short, paste Code.gs, Index.html,
 * Styles.html, App.html and appsscript.json into Extensions > Apps Script,
 * run "Shepard's Log > Check setup" from the spreadsheet menu, then
 * Deploy > New deployment > Web app.
 */

const CONFIG = {
  GAMES: ['ME1', 'ME2', 'ME3'],
  RUNS_TAB: 'Runs',
  STAGES_TAB: 'Stages',
  CHOICES_TAB: 'Choices',
  WAR_TAB: 'War Assets',
  PORTRAITS_TAB: 'Portraits',
  SETTINGS_TAB: 'Settings',
  DATA_TABS: ['Stages', 'ME1', 'ME2', 'ME3'],
  // Default background images, served from the images/ folder of the GitHub repo.
  // Anyone can swap in their own pictures from the Settings tab without touching code.
  IMAGE_BASE: 'https://raw.githubusercontent.com/sprouticus/shepards-log/main/images/',
  IMAGES: {
    home: { file: 'home-arp142.jpg', label: 'Home screen' },
    me1: { file: 'me1-cwleo.jpg', label: 'Mass Effect dashboard' },
    me2: { file: 'me2-ngc1929.jpg', label: 'Mass Effect 2 dashboard' },
    me3: { file: 'me3-whirlpool.jpg', label: 'Mass Effect 3 dashboard' },
    missions: { file: 'missions-cepheus.jpg', label: 'Missions list' },
    scan: { file: 'scan-w39.jpg', label: 'Scanning / Collectibles list' },
    gear: { file: 'gear-rosette.jpg', label: 'Gear and Items lists' }
  }
};

const RUN_HEADERS = ['Run ID', 'Shepard', 'Class', 'Background', 'Games', 'Started',
  'Progress tab', 'Stage ME1', 'Stage ME2', 'Stage ME3', 'Current game',
  'Ending ME1', 'Ending ME2', 'Ending ME3', 'Gender', 'Psych profile', 'Face code', 'Notes', 'ME3 New Game+'];
const PROGRESS_HEADERS = ['ID', 'Done', 'Done at', 'Note', 'Scanned', 'Turned in', 'Level'];

/* ---------- Entry points ---------- */

function doGet() {
  return HtmlService.createTemplateFromFile('Index')
    .evaluate()
    .setTitle("Shepard's Log")
    .addMetaTag('viewport', 'width=device-width, initial-scale=1, viewport-fit=cover')
    .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.DEFAULT);
}

function include(name) {
  return HtmlService.createHtmlOutputFromFile(name).getContent();
}

function onOpen() {
  SpreadsheetApp.getUi()
    .createMenu("Shepard's Log")
    .addItem('Open the app', 'openAppLink_')
    .addItem('Check setup', 'checkSetup')
    .addToUi();
}

/**
 * Makes this spreadsheet ready to be the app's database and reports anything
 * missing. Safe to run as often as you like: it never changes data you already have.
 */
function checkSetup() {
  const ss = ss_();
  const lines = [];
  const missing = CONFIG.DATA_TABS.filter(t => !ss.getSheetByName(t));
  if (missing.length) {
    lines.push('Missing data tabs: ' + missing.join(', ') + '. Import the data file from the repository (see SETUP.md), then run this again.');
  } else {
    CONFIG.DATA_TABS.forEach(t => {
      const n = Math.max(ss.getSheetByName(t).getLastRow() - 1, 0);
      lines.push('✓ ' + t + ': ' + n + ' rows');
    });
    CONFIG.GAMES.forEach(g => {
      const head = ss.getSheetByName(g).getRange(1, 1, 1, ss.getSheetByName(g).getLastColumn()).getValues()[0];
      ['ID', 'Type', 'Name'].forEach(c => { if (head.indexOf(c) < 0) lines.push('✗ ' + g + ' is missing its "' + c + '" column.'); });
    });
  }
  if (!ss.getSheetByName(CONFIG.CHOICES_TAB)) {
    const sh = ss.insertSheet(CONFIG.CHOICES_TAB);
    sh.getRange(1, 1, 1, 8).setValues([['ID', 'Game', 'Question', 'Options', 'Pick', 'Shows after', 'Mission ID', 'Notes']]).setFontWeight('bold');
    sh.setFrozenRows(1);
    lines.push('Created an empty Choices tab. (The data file includes the full list.)');
  } else {
    lines.push('✓ Choices: ' + Math.max(ss.getSheetByName(CONFIG.CHOICES_TAB).getLastRow() - 1, 0) + ' rows');
  }
  const hadSettings = !!ss.getSheetByName(CONFIG.SETTINGS_TAB);
  settingsSheet_();
  lines.push(hadSettings ? '✓ Settings' : 'Created the Settings tab (background images).');
  runsSheet_();
  lines.push('✓ Runs');
  const url = ScriptApp.getService().getUrl();
  lines.push(url ? '✓ The app is deployed.' : 'Last step: Extensions > Apps Script > Deploy > New deployment > Web app.');
  SpreadsheetApp.getUi().alert("Shepard's Log setup", lines.join('\n'), SpreadsheetApp.getUi().ButtonSet.OK);
}

/** The Settings tab: one row per background image. Value can be an image URL or a Google Drive file ID. */
function settingsSheet_() {
  const ss = ss_();
  let sh = ss.getSheetByName(CONFIG.SETTINGS_TAB);
  if (!sh) {
    sh = ss.insertSheet(CONFIG.SETTINGS_TAB);
    const rows = [['Key', 'Image (URL or Google Drive file ID)', 'Where it shows', 'Help']];
    Object.keys(CONFIG.IMAGES).forEach((k, i) => {
      rows.push(['image.' + k, '', CONFIG.IMAGES[k].label,
        i === 0 ? 'Leave blank to use the default picture. Paste an image link (https://...) or the ID of a Google Drive image shared as "Anyone with the link".' : '']);
    });
    sh.getRange(1, 1, rows.length, 4).setValues(rows);
    sh.getRange(1, 1, 1, 4).setFontWeight('bold');
    sh.setFrozenRows(1);
    sh.setColumnWidth(2, 420);
    sh.setColumnWidth(4, 420);
  }
  return sh;
}

/** Background images: the Settings tab wins, otherwise the default from the repo. */
function readImages_() {
  const out = {};
  Object.keys(CONFIG.IMAGES).forEach(k => { out[k] = CONFIG.IMAGE_BASE + CONFIG.IMAGES[k].file; });
  const sh = ss_().getSheetByName(CONFIG.SETTINGS_TAB);
  if (sh && sh.getLastRow() > 1) {
    sh.getRange(2, 1, sh.getLastRow() - 1, 2).getDisplayValues().forEach(r => {
      const m = /^image\.(\w+)$/.exec(String(r[0]).trim());
      const v = String(r[1]).trim();
      if (m && v) out[m[1]] = v;
    });
  }
  return out;
}

function openAppLink_() {
  const url = ScriptApp.getService().getUrl();
  const html = url
    ? '<p style="font-family:sans-serif">Open <a href="' + url + '" target="_blank">Shepard\'s Log</a>.</p>'
    : '<p style="font-family:sans-serif">Deploy the script as a web app first (Deploy &gt; New deployment).</p>';
  SpreadsheetApp.getUi().showModalDialog(HtmlService.createHtmlOutput(html).setWidth(320).setHeight(90), "Shepard's Log");
}

/* ---------- Helpers ---------- */

function ss_() {
  return SpreadsheetApp.getActive();
}

function runsSheet_() {
  const ss = ss_();
  let sh = ss.getSheetByName(CONFIG.RUNS_TAB);
  if (!sh) {
    sh = ss.insertSheet(CONFIG.RUNS_TAB);
    sh.getRange(1, 1, 1, RUN_HEADERS.length).setValues([RUN_HEADERS]).setFontWeight('bold');
    sh.setFrozenRows(1);
  } else if (sh.getMaxColumns() < RUN_HEADERS.length || !sh.getRange(1, RUN_HEADERS.length).getValue()) {
    // Runs tabs made before a column existed get the missing columns and headers.
    if (sh.getMaxColumns() < RUN_HEADERS.length) sh.insertColumnsAfter(sh.getMaxColumns(), RUN_HEADERS.length - sh.getMaxColumns());
    sh.getRange(1, 1, 1, RUN_HEADERS.length).setValues([RUN_HEADERS]).setFontWeight('bold');
  }
  return sh;
}

function readRuns_() {
  const sh = runsSheet_();
  const last = sh.getLastRow();
  if (last < 2) return [];
  return sh.getRange(2, 1, last - 1, RUN_HEADERS.length).getValues()
    .filter(r => r[0])
    .map((r, i) => ({
      row: i + 2,
      id: String(r[0]),
      shepard: r[1], cls: r[2], background: r[3],
      games: String(r[4]).split(',').map(s => s.trim()).filter(Boolean),
      started: r[5] instanceof Date ? Utilities.formatDate(r[5], Session.getScriptTimeZone(), 'MMM d, yyyy') : String(r[5]),
      tab: r[6],
      stages: { ME1: Number(r[7]) || 0, ME2: Number(r[8]) || 0, ME3: Number(r[9]) || 0 },
      current: r[10] || String(r[4]).split(',')[0].trim(),
      endings: { ME1: String(r[11] || ''), ME2: String(r[12] || ''), ME3: String(r[13] || '') },
      gender: String(r[14] || ''), psych: String(r[15] || ''), face: String(r[16] || ''), notes: String(r[17] || ''),
      ngplus: String(r[18] || '')
    }));
}

function findRun_(runId) {
  const run = readRuns_().find(r => r.id === runId);
  if (!run) throw new Error('Playthrough not found: ' + runId);
  return run;
}

function progressSheet_(run) {
  const sh = ss_().getSheetByName(run.tab);
  if (!sh) throw new Error('Progress tab missing: ' + run.tab);
  return sh;
}

function withLock_(fn) {
  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try { return fn(); } finally { lock.releaseLock(); }
}

function safeTabName_(s) {
  return String(s).replace(/[\[\]\*\?\/\\:']/g, '').slice(0, 80);
}

/* ---------- Called from the app ---------- */

function getBootstrap() {
  const ss = ss_();
  const stageVals = ss.getSheetByName(CONFIG.STAGES_TAB).getDataRange().getValues().slice(1);
  const stages = {};
  CONFIG.GAMES.forEach(g => { stages[g] = []; });
  stageVals.forEach(r => {
    if (!stages[r[0]]) return;
    stages[r[0]].push({ order: Number(r[1]), stage: String(r[2]), mission: String(r[3]), onTimeline: String(r[4]) === 'Yes', notes: String(r[5] || '') });
  });
  CONFIG.GAMES.forEach(g => stages[g].sort((a, b) => a.order - b.order));
  return { stages: stages, choices: readChoices_(), runs: getRunsSummary(), images: readImages_() };
}

/** All playthroughs with done counts, for the home screen. */
function getRunsSummary() {
  const ss = ss_();
  const totals = {};
  // Only missions and scanning count toward a run's percentage (gear and items don't).
  const scored = {};
  CONFIG.GAMES.forEach(g => {
    const sh = ss.getSheetByName(g);
    scored[g] = {};
    totals[g] = 0;
    if (!sh || sh.getLastRow() < 2) return;
    const vals = sh.getDataRange().getDisplayValues();
    const iId = vals[0].indexOf('ID'), iType = vals[0].indexOf('Type');
    vals.slice(1).forEach(r => {
      if (!r[iId] || !isScoredType_(r[iType])) return;
      scored[g][r[iId]] = true;
      totals[g]++;
    });
  });
  return readRuns_().map(run => {
    const sh = ss.getSheetByName(run.tab);
    const doneByGame = { ME1: 0, ME2: 0, ME3: 0 };
    if (sh && sh.getLastRow() > 1) {
      sh.getRange(2, 1, sh.getLastRow() - 1, 2).getValues().forEach(r => {
        if (r[1] === true) {
          const g = String(r[0]).slice(0, 3);
          if (doneByGame[g] !== undefined && scored[g][r[0]]) doneByGame[g]++;
        }
      });
    }
    const total = run.games.reduce((n, g) => n + (totals[g] || 0), 0);
    const done = run.games.reduce((n, g) => n + doneByGame[g], 0);
    const out = Object.assign({}, run, { done: done, total: total, doneByGame: doneByGame, totals: totals });
    delete out.row;
    return out;
  });
}

/** Master rows for one game, as arrays plus a header row. */
function getGameData(game) {
  if (CONFIG.GAMES.indexOf(game) < 0) throw new Error('Unknown game ' + game);
  const values = ss_().getSheetByName(game).getDataRange().getDisplayValues();
  return { header: values[0], rows: values.slice(1).filter(r => r[0]) };
}

/** ME3 war assets and their adjustments. Copies made before the tab existed get an empty list. */
function getWarAssets() {
  const sh = ss_().getSheetByName(CONFIG.WAR_TAB);
  if (!sh) return { header: [], rows: [] };
  const values = sh.getDataRange().getDisplayValues();
  return { header: values[0], rows: values.slice(1).filter(r => r[0]) };
}

function getProgress(runId) {
  const run = findRun_(runId);
  const sh = progressSheet_(run);
  const out = {};
  if (sh.getLastRow() > 1) {
    const nCol = Math.min(7, sh.getMaxColumns());
    sh.getRange(2, 1, sh.getLastRow() - 1, nCol).getValues().forEach(r => {
      if (!r[0]) return;
      const p = { done: r[1] === true, note: String(r[3] || '') };
      // Two-step scans (scan, then turn in) also save each step in Scanned and Turned in.
      const sc = r[4], ti = r[5];
      if ((sc !== '' && sc !== undefined) || (ti !== '' && ti !== undefined)) {
        p.scanned = sc === true;
        p.turnedIn = ti === true;
      }
      // Items with levels (ME3 weapons) save the level reached in Level.
      if (r[6] !== '' && r[6] !== undefined) p.level = Number(r[6]) || 0;
      out[r[0]] = p;
    });
  }
  return out;
}

function createRun(form) {
  return withLock_(() => {
    const games = CONFIG.GAMES.filter(g => (form.games || []).indexOf(g) >= 0);
    if (!games.length) throw new Error('Pick at least one game.');
    const name = String(form.shepard || 'Shepard').trim() || 'Shepard';
    const sh = runsSheet_();
    const n = readRuns_().length + 1;
    const id = 'R' + String(n).padStart(3, '0');
    const tab = safeTabName_('Run ' + n + ' - ' + name);
    const ss = ss_();
    const prog = ss.insertSheet(tab);
    prog.getRange(1, 1, 1, PROGRESS_HEADERS.length).setValues([PROGRESS_HEADERS]).setFontWeight('bold');
    prog.setFrozenRows(1);
    sh.appendRow([id, name, form.cls || '', form.background || '', games.join(','), new Date(), tab, 0, 0, 0, games[0]]);
    return id;
  });
}

function setDone(runId, itemId, done) {
  return withLock_(() => {
    const sh = progressSheet_(findRun_(runId));
    const hit = sh.getRange('A:A').createTextFinder(itemId).matchEntireCell(true).findNext();
    const stamp = done ? new Date() : '';
    if (hit) {
      sh.getRange(hit.getRow(), 2, 1, 2).setValues([[!!done, stamp]]);
    } else {
      sh.appendRow([itemId, !!done, stamp, '']);
      sh.getRange(sh.getLastRow(), 2).insertCheckboxes().setValue(!!done);
    }
    return true;
  });
}

/**
 * For scans you have to turn in (ME3 scan targets tied to a side mission or to
 * intel for Liara). Saves both steps; the item only counts as Done when both are checked.
 */
function setSteps(runId, itemId, scanned, turnedIn) {
  return withLock_(() => {
    const sh = progressSheet_(findRun_(runId));
    stepColumns_(sh);
    const done = !!scanned && !!turnedIn;
    const hit = sh.getRange('A:A').createTextFinder(itemId).matchEntireCell(true).findNext();
    let row;
    if (hit) {
      row = hit.getRow();
      sh.getRange(row, 2, 1, 2).setValues([[done, done ? new Date() : '']]);
    } else {
      sh.appendRow([itemId, done, done ? new Date() : '', '']);
      row = sh.getLastRow();
      sh.getRange(row, 2).insertCheckboxes().setValue(done);
    }
    sh.getRange(row, 5, 1, 2).insertCheckboxes().setValues([[!!scanned, !!turnedIn]]);
    return true;
  });
}

/** Saves the level reached on an item with levels (ME3 weapons). Done is set when it reaches this run's cap. */
function setLevel(runId, itemId, level, done) {
  const n = Math.max(0, Math.min(10, Math.floor(Number(level) || 0)));
  return withLock_(() => {
    const sh = progressSheet_(findRun_(runId));
    levelColumn_(sh);
    const hit = sh.getRange('A:A').createTextFinder(itemId).matchEntireCell(true).findNext();
    let row;
    if (hit) {
      row = hit.getRow();
      sh.getRange(row, 2, 1, 2).setValues([[!!done, done ? new Date() : '']]);
    } else {
      sh.appendRow([itemId, !!done, done ? new Date() : '', '']);
      row = sh.getLastRow();
      sh.getRange(row, 2).insertCheckboxes().setValue(!!done);
    }
    sh.getRange(row, 7).setValue(n);
    return true;
  });
}

/** Adds the Level header to progress tabs made before it existed. */
function levelColumn_(sh) {
  if (sh.getMaxColumns() < 7) sh.insertColumnsAfter(sh.getMaxColumns(), 7 - sh.getMaxColumns());
  if (!sh.getRange(1, 7).getValue()) sh.getRange(1, 7).setValue('Level').setFontWeight('bold');
}

/** Adds the Scanned and Turned in headers to progress tabs made before they existed. */
function stepColumns_(sh) {
  if (sh.getMaxColumns() < 6) sh.insertColumnsAfter(sh.getMaxColumns(), 6 - sh.getMaxColumns());
  if (!sh.getRange(1, 5).getValue()) sh.getRange(1, 5, 1, 2).setValues([['Scanned', 'Turned in']]).setFontWeight('bold');
}

function setNote(runId, itemId, note) {
  return withLock_(() => {
    const sh = progressSheet_(findRun_(runId));
    const hit = sh.getRange('A:A').createTextFinder(itemId).matchEntireCell(true).findNext();
    if (hit) {
      sh.getRange(hit.getRow(), 4).setValue(note);
    } else {
      sh.appendRow([itemId, false, '', note]);
      sh.getRange(sh.getLastRow(), 2).insertCheckboxes();
    }
    return true;
  });
}

/** Story choices from the Choices tab. Options are separated by " | ". */
/** "Option=ROW-ID; Option=ROW-ID" -> { 'ROW-ID': 'Option' }. Empty for ordinary choices. */
function parseStandsFor_(v) {
  const out = {};
  String(v || '').split(';').forEach(pair => {
    const i = pair.lastIndexOf('=');
    if (i > 0) out[pair.slice(i + 1).trim()] = pair.slice(0, i).trim();
  });
  return out;
}

function readChoices_() {
  const sh = ss_().getSheetByName(CONFIG.CHOICES_TAB);
  if (!sh || sh.getLastRow() < 2) return [];
  // Column 9, Stands for, is newer: copies made before it have 8 columns.
  const nCol = Math.min(9, Math.max(8, sh.getLastColumn()));
  return sh.getRange(2, 1, sh.getLastRow() - 1, nCol).getDisplayValues()
    .filter(r => r[0] && r[1] && r[2])
    .map(r => ({
      id: r[0], game: r[1], question: r[2],
      options: String(r[3]).split('|').map(s => s.trim()).filter(Boolean),
      many: /many/i.test(r[4]), after: r[5], mission: r[6], notes: r[7],
      standsFor: parseStandsFor_(r[8])
    }));
}

/** Saves a choice answer in the run's progress tab (Note column). Empty answer clears it. */
function setChoice(runId, choiceId, answer) {
  return withLock_(() => {
    const sh = progressSheet_(findRun_(runId));
    const val = String(answer || '');
    const hit = sh.getRange('A:A').createTextFinder(choiceId).matchEntireCell(true).findNext();
    const row = [!!val, val ? new Date() : '', val];
    if (hit) {
      sh.getRange(hit.getRow(), 2, 1, 3).setValues([row]);
    } else {
      sh.appendRow([choiceId].concat(row));
      sh.getRange(sh.getLastRow(), 2).insertCheckboxes().setValue(!!val);
    }
    return true;
  });
}

function setStage(runId, game, order) {
  return withLock_(() => {
    const run = findRun_(runId);
    const col = { ME1: 8, ME2: 9, ME3: 10 }[game];
    runsSheet_().getRange(run.row, col).setValue(Number(order) || 0);
    return true;
  });
}

function setEnding(runId, game, ending) {
  return withLock_(() => {
    const run = findRun_(runId);
    const col = { ME1: 12, ME2: 13, ME3: 14 }[game];
    runsSheet_().getRange(run.row, col).setValue(String(ending || ''));
    return true;
  });
}

/** Same sorting as sectionOf() in App.html: missions and scanning count, gear, items and credit scans don't. */
function isScoredType_(type) {
  const t = String(type).toLowerCase();
  if (/^(item|keepsake|cabin item)s?$/.test(t)) return false;
  if (/credit/.test(t)) return false; // credit scans show under Scanning but don't count
  if (/scan|collectible|intel/.test(t)) return true;
  if (/gear|license|upgrade|weapon|armor|mod/.test(t)) return false;
  return true;
}

/** Character sheet fields. Only these can be changed from the app. */
function setRunField(runId, field, value) {
  const col = { shepard: 2, cls: 3, background: 4, gender: 15, psych: 16, face: 17, notes: 18, ngplus: 19 }[field];
  if (field === 'ngplus') value = value === 'Yes' ? 'Yes' : '';
  if (!col) throw new Error('Unknown field: ' + field);
  return withLock_(() => {
    const run = findRun_(runId);
    runsSheet_().getRange(run.row, col).setValue(String(value || '').slice(0, 5000));
    return true;
  });
}

/* Portraits are small JPEGs (resized in the browser) stored as text in the Portraits tab.
   A cell holds up to 50,000 characters, so the image is split across cells in one row. */
const PORTRAIT_CHUNK = 45000;
function portraitsSheet_() {
  const ss = ss_();
  let sh = ss.getSheetByName(CONFIG.PORTRAITS_TAB);
  if (!sh) {
    sh = ss.insertSheet(CONFIG.PORTRAITS_TAB);
    sh.getRange(1, 1, 1, 3).setValues([['Run ID', 'Updated', 'Image data (split across columns)']]).setFontWeight('bold');
    sh.setFrozenRows(1);
  }
  return sh;
}
function setPortrait(runId, dataUrl) {
  const data = String(dataUrl || '');
  if (data && !/^data:image\/(jpeg|png|webp);base64,/.test(data)) throw new Error('That file is not an image.');
  if (data.length > PORTRAIT_CHUNK * 20) throw new Error('That image is too large.');
  findRun_(runId);
  return withLock_(() => {
    const sh = portraitsSheet_();
    const hit = sh.getRange('A:A').createTextFinder(runId).matchEntireCell(true).findNext();
    const row = hit ? hit.getRow() : sh.getLastRow() + 1;
    if (hit && sh.getLastColumn() > 2) sh.getRange(row, 3, 1, sh.getLastColumn() - 2).clearContent();
    const chunks = [];
    for (let i = 0; i < data.length; i += PORTRAIT_CHUNK) chunks.push(data.slice(i, i + PORTRAIT_CHUNK));
    sh.getRange(row, 1, 1, 2).setValues([[runId, new Date()]]);
    if (chunks.length) {
      if (sh.getMaxColumns() < 2 + chunks.length) sh.insertColumnsAfter(sh.getMaxColumns(), 2 + chunks.length - sh.getMaxColumns());
      sh.getRange(row, 3, 1, chunks.length).setValues([chunks]);
    }
    return true;
  });
}
function getPortrait(runId) {
  const sh = ss_().getSheetByName(CONFIG.PORTRAITS_TAB);
  if (!sh) return '';
  const hit = sh.getRange('A:A').createTextFinder(runId).matchEntireCell(true).findNext();
  if (!hit || sh.getLastColumn() < 3) return '';
  return sh.getRange(hit.getRow(), 3, 1, sh.getLastColumn() - 2).getValues()[0].join('');
}

function setCurrentGame(runId, game) {
  return withLock_(() => {
    const run = findRun_(runId);
    runsSheet_().getRange(run.row, 11).setValue(game);
    return true;
  });
}
