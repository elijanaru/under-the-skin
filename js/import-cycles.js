// Import period days from another tracker's export (Clue, Flo, or a CSV of dates).
// Pure function: no DOM, no network, no storage. The input is untrusted text.
//
// parseCycleExport(text, filename?, opts?) ->
//   { source: 'clue' | 'clue-legacy' | 'flo' | 'drip' | 'csv',
//     days: { 'YYYY-MM-DD': 'light' | 'medium' | 'heavy' },   // null-prototype object
//     periods: number, from: 'YYYY-MM-DD', to: 'YYYY-MM-DD' }
// or throws an Error with a short friendly .message and a stable .code
// ('not_text' | 'too_big' | 'empty' | 'zip' | 'bad_json' | 'unknown' | 'no_days' | 'ambiguous_dates').
//
// The format is read from the content only; `filename` is accepted for the caller's convenience and ignored.
//
// Formats (see the sources in each parser below):
//  - Clue "Download my data" ZIP -> measurements.json: [{ type: 'period', date: 'YYYY-MM-DD', value: { option: 'medium' } }, ...]
//  - Clue older Android backup (.cluedata): { data: [{ day: 'YYYY-MM-DD', period: 'heavy', ... }, ...] }
//  - Flo GDPR export (JSON from support): { operationalData: { cycles: [{ period_start_date, period_end_date }], point_events_manual_v2: [...] } }
//  - drip CSV export (date, bleeding.value 0-3, bleeding.exclude) and any CSV with a date column, or start/end columns.
//
// Timestamps: a date with no time, or a time with no zone ('2022-12-13 00:00:00.0'), is read as written.
// A time with a non-UTC offset ('...T23:30:00+02:00') is read as the wall-clock date it carries.
// A UTC time ('Z' or +00:00) at exactly midnight is a date stored as UTC midnight, so it is read as written;
// any other UTC time (e.g. local midnight saved as '2024-03-31T22:00:00Z' by a phone in Berlin) is moved
// to this device's time zone, which is where she logged it in almost every case.

// Mirrors PERIOD_FLOWS in js/data.js (kept local so this module stays self-contained; tests check they match).
const FLOWS = ['light', 'medium', 'heavy'];
const DEFAULT_FLOW = 'medium';
const MAX_CHARS = 15 * 1024 * 1024;
const MAX_DAYS = 3000;
const MAX_PERIOD_DAYS = 10;
const MIN_KEY = '1990-01-01';
const DAY_MS = 86400000;

function fail(code, message) { const e = new Error(message); e.code = code; return e; }

const own = (o, k) => o !== null && typeof o === 'object' && Object.prototype.hasOwnProperty.call(o, k) ? o[k] : undefined;
const isObj = v => v !== null && typeof v === 'object' && !Array.isArray(v);
const pad = n => String(n).padStart(2, '0');

// ---------- dates ----------

function keyOf(y, m, d) { return `${y}-${pad(m)}-${pad(d)}`; }

// Real calendar date check (rejects 2023-02-30, month 13...). Returns a key or null.
function validKey(y, m, d) {
  if (!Number.isInteger(y) || !Number.isInteger(m) || !Number.isInteger(d)) return null;
  if (y < 1990 || y > 9999 || m < 1 || m > 12 || d < 1 || d > 31) return null;
  const t = new Date(Date.UTC(y, m - 1, d));
  if (t.getUTCFullYear() !== y || t.getUTCMonth() !== m - 1 || t.getUTCDate() !== d) return null;
  return keyOf(y, m, d);
}

function addDaysKey(key, n) {
  const t = new Date(Date.UTC(+key.slice(0, 4), +key.slice(5, 7) - 1, +key.slice(8, 10)) + n * DAY_MS);
  return keyOf(t.getUTCFullYear(), t.getUTCMonth() + 1, t.getUTCDate());
}

function localKey(t) { return keyOf(t.getFullYear(), t.getMonth() + 1, t.getDate()); }

// ISO-like date or timestamp -> key, following the time-zone rule in the header. null if not a date.
const ISO_RE = /^(\d{4})-(\d{2})-(\d{2})(?:[T ](\d{2}):(\d{2})(?::(\d{2})(?:\.\d{1,9})?)?\s*(Z|[+-]\d{2}:?\d{2})?)?$/i;
function isoKey(s) {
  if (typeof s !== 'string' || s.length > 40) return null;
  const m = ISO_RE.exec(s.trim());
  if (!m) return null;
  const y = +m[1], mo = +m[2], d = +m[3];
  const key = validKey(y, mo, d);
  if (!key) return null;
  const zone = m[7] ? m[7].toUpperCase().replace(':', '') : '';
  const utc = zone === 'Z' || zone === '+0000' || zone === '-0000';
  const h = +(m[4] || 0), mi = +(m[5] || 0), sec = +(m[6] || 0);
  if (h > 23 || mi > 59 || sec > 59) return null;
  if (!utc || (h === 0 && mi === 0 && sec === 0)) return key;
  return localKey(new Date(Date.UTC(y, mo - 1, d, h, mi, sec)));
}

// ---------- collecting days ----------

const RANK = { light: 1, medium: 2, heavy: 3 };

function makeSink(opts) {
  const now = opts && opts.today instanceof Date && !isNaN(opts.today) ? opts.today : new Date();
  const maxKey = addDaysKey(localKey(now), 1);
  const skipSpotting = opts && opts.spotting === 'skip';
  const days = Object.create(null);
  return {
    days,
    // flow: 'light' | 'medium' | 'heavy' | 'spotting' | null (unknown -> medium)
    add(key, flow) {
      if (typeof key !== 'string' || key < MIN_KEY || key > maxKey) return;
      let f = flow == null ? DEFAULT_FLOW : flow;
      if (f === 'spotting') { if (skipSpotting) return; f = FLOWS[0]; } // PERIOD_FLOWS has no spotting: lightest flow
      if (!RANK[f]) return;
      const cur = days[key];
      if (!cur || RANK[f] > RANK[cur]) days[key] = f;
    },
    // Fill start..end (inclusive), at most MAX_PERIOD_DAYS. End missing -> the start day only.
    range(startKey, endKey, flow) {
      if (!startKey) return;
      if (!endKey) { this.add(startKey, flow); return; }
      if (endKey < startKey) return;
      for (let i = 0, k = startKey; i < MAX_PERIOD_DAYS && k <= endKey; i++, k = addDaysKey(k, 1)) this.add(k, flow);
    },
  };
}

// Words for a flow level. Returns a flow, 'spotting', or undefined when the word is not a flow.
function flowWord(v) {
  if (typeof v !== 'string' || v.length > 40) return undefined;
  const w = v.trim().toLowerCase().replace(/[\s-]+/g, '_');
  // English, plus the app's other languages (de, es, fr) for hand-made CSVs.
  if (['light', 'low', 'little', 'leicht', 'schwach', 'ligero', 'ligera', 'leve', 'léger', 'legere', 'légère', 'faible'].includes(w)) return 'light';
  if (['medium', 'moderate', 'normal', 'mittel', 'medio', 'media', 'moderado', 'moyen', 'moyenne'].includes(w)) return 'medium';
  if (['heavy', 'very_heavy', 'veryheavy', 'high', 'strong', 'stark', 'sehr_stark', 'abundante', 'fuerte', 'abondant', 'abondante', 'fort'].includes(w)) return 'heavy';
  if (['spotting', 'spot', 'schmierblutung', 'manchado', 'manchas', 'traces'].includes(w)) return 'spotting';
  return undefined;
}

// ---------- Clue ----------
// Source: Clue's current export (Settings > Download my data, password ZIP with measurements.json).
// Shape confirmed by a real sample posted in Mensinator issue #140 and by the parsers in
// EmmaTellblom/Mensinator ClueImport.kt, fabfabretti/clue-to-drip script.js, kashifulhaque/bloom clue_parser.dart:
// [{ "type": "period", "id": "...", "date": "2025-01-06", "value": { "option": "medium" } },
//  { "type": "spotting", "date": "...", "value": {...} }, { "type": "pain", "value": [{ "option": "headache" }] }, ...]
// period options: light, medium, heavy, very_heavy.
function clueOption(value) {
  if (Array.isArray(value)) { for (let i = 0; i < value.length; i++) { const f = flowWord(own(value[i], 'option')); if (f) return f; } return undefined; }
  if (typeof value === 'string') return flowWord(value);
  return flowWord(own(value, 'option'));
}

function parseClue(arr, sink) {
  for (let i = 0; i < arr.length; i++) {
    const e = arr[i];
    if (!isObj(e)) continue;
    const type = own(e, 'type');
    if (type !== 'period' && type !== 'spotting') continue;
    const key = isoKey(own(e, 'date'));
    if (!key) continue;
    if (type === 'spotting') { sink.add(key, 'spotting'); continue; }
    sink.add(key, clueOption(own(e, 'value')) || null);
  }
}

// Source: older Clue Android backup (.cluedata). The `data` array is confirmed by
// isosphere/Clue-Period-Tracker-Backup-Converter (asserts 'data' in the file); the per-day keys
// (`day`, `period` as a plain string) come from kashifulhaque/bloom (marked "partly verified" there).
function parseClueLegacy(arr, sink) {
  for (let i = 0; i < arr.length; i++) {
    const e = arr[i];
    if (!isObj(e)) continue;
    const key = isoKey(own(e, 'day')) || isoKey(own(e, 'date'));
    if (!key) continue;
    const p = own(e, 'period');
    if (p !== undefined && p !== null && p !== false && p !== '' && p !== 'none') {
      sink.add(key, clueOption(p) || null);
    }
    const s = own(e, 'spotting');
    if (s === true || (typeof s === 'string' && s && s !== 'none') || (Array.isArray(s) && s.length)) sink.add(key, 'spotting');
  }
}

// ---------- Flo ----------
// Source: Flo GDPR export (ask support; password-protected JSON). Shape confirmed by a trimmed real file in
// Mensinator issue #258 and by EmmaTellblom/Mensinator FloImport.kt and SaraVieira/flo-to-drip formatjson.js:
// { "operationalData": { "cycles": [{ "period_start_date": "2022-12-13 00:00:00.0", "period_end_date": "2022-12-18 00:00:00.0" }],
//                        "point_events_manual_v2": [{ "category": "OvulationTest", "subcategory": "Positive", "date": "..." }] } }
// Flow levels: no confirmed source. Best effort: point events with category Period/Menstruation and a
// Light/Medium/Heavy/Spotting subcategory (koulaxizis/oros fixture), and category Spotting.
// operationalData.predictions is never read.
function parseFlo(root, sink) {
  const op = isObj(own(root, 'operationalData')) ? own(root, 'operationalData') : root;
  const cycles = own(op, 'cycles');
  if (Array.isArray(cycles)) {
    for (let i = 0; i < cycles.length; i++) {
      const c = cycles[i];
      if (!isObj(c)) continue;
      sink.range(isoKey(own(c, 'period_start_date')), isoKey(own(c, 'period_end_date')), null);
    }
  }
  let events = own(op, 'point_events_manual_v2');
  if (!Array.isArray(events)) events = own(root, 'point_events_manual_v2');
  if (!Array.isArray(events)) return;
  for (let i = 0; i < events.length; i++) {
    const e = events[i];
    if (!isObj(e)) continue;
    const rawCat = own(e, 'category');
    const cat = typeof rawCat === 'string' ? rawCat.toLowerCase() : '';
    let flow;
    if (cat === 'spotting') flow = 'spotting';
    else if (cat === 'period' || cat === 'menstruation' || cat === 'menstrualflow' || cat === 'periodintensity') flow = flowWord(own(e, 'subcategory'));
    if (!flow) continue;
    const key = isoKey(own(e, 'date'));
    if (key) sink.add(key, flow);
  }
}

// ---------- CSV ----------
// drip: header `date,...,bleeding.value,bleeding.exclude,...`; bleeding.value 0 spotting, 1 light, 2 medium, 3 heavy;
// exclude=true means "not a period" (drip's own sample https://dripapp.org/assets/more-cycle-data.csv,
// gitlab.com/bloodyhealth/drip src/lib/import-export). Other apps: one date per row, or start,end columns.

function guessSep(line) {
  let best = ',', n = 0;
  for (const s of [',', ';', '\t']) { const c = line.split(s).length - 1; if (c > n) { n = c; best = s; } }
  return best;
}

function parseCsvRows(text) {
  const nl = text.search(/\r?\n/);
  const sep = guessSep(nl < 0 ? text : text.slice(0, nl));
  const rows = [];
  let row = [], cell = '', quoted = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (quoted) {
      if (c === '"') { if (text[i + 1] === '"') { cell += '"'; i++; } else quoted = false; }
      else cell += c;
    } else if (c === '"' && cell === '') quoted = true;
    else if (c === sep) { row.push(cell); cell = ''; }
    else if (c === '\n' || c === '\r') {
      row.push(cell); cell = '';
      if (!(row.length === 1 && row[0].trim() === '')) rows.push(row);
      row = [];
      if (c === '\r' && text[i + 1] === '\n') i++;
    } else cell += c;
  }
  if (cell !== '' || row.length) { row.push(cell); if (!(row.length === 1 && row[0].trim() === '')) rows.push(row); }
  return rows;
}

// Raw CSV date token: ISO (incl. timestamps), DD.MM.YYYY (always day first), or a/b/YYYY (order decided later).
const SLASH_RE = /^(\d{1,2})[/-](\d{1,2})[/-](\d{4})(?:[ T].*)?$/;
const DOT_RE = /^(\d{1,2})\.(\d{1,2})\.(\d{4})(?:[ T].*)?$/;
const ISO_LOOSE_RE = /^(\d{4})[/.](\d{1,2})[/.](\d{1,2})(?:[ T].*)?$/;
function looksLikeDate(s) {
  const t = typeof s === 'string' ? s.trim() : '';
  return !!(t && t.length <= 40 && (ISO_RE.test(t) || /^\d{4}-\d{2}-\d{2}[ T]/.test(t) || SLASH_RE.test(t) || DOT_RE.test(t) || ISO_LOOSE_RE.test(t)));
}

function csvKey(s, order) {
  const t = typeof s === 'string' ? s.trim() : '';
  if (!t || t.length > 40) return null;
  let m;
  const iso = isoKey(t);
  if (iso) return iso;
  if ((m = /^(\d{4})-(\d{2})-(\d{2})[ T]/.exec(t))) return validKey(+m[1], +m[2], +m[3]); // odd time suffix: date as written
  if ((m = ISO_LOOSE_RE.exec(t))) return validKey(+m[1], +m[2], +m[3]);
  if ((m = DOT_RE.exec(t))) return validKey(+m[3], +m[2], +m[1]);
  if ((m = SLASH_RE.exec(t))) return order === 'mdy' ? validKey(+m[3], +m[1], +m[2]) : order === 'dmy' ? validKey(+m[3], +m[2], +m[1]) : null;
  return null;
}

// Decide DD/MM vs MM/DD from every a/b/YYYY value in the used columns.
function slashOrder(values) {
  let dayFirst = false, monthFirst = false, any = false;
  for (const v of values) {
    const m = SLASH_RE.exec(typeof v === 'string' ? v.trim() : '');
    if (!m) continue;
    any = true;
    if (+m[1] > 12) dayFirst = true;
    if (+m[2] > 12) monthFirst = true;
  }
  if (!any) return null;
  if (dayFirst && !monthFirst) return 'dmy';
  if (monthFirst && !dayFirst) return 'mdy';
  if (dayFirst && monthFirst) throw fail('ambiguous_dates', 'The dates in this file mix day/month and month/day. Please export them as YYYY-MM-DD (like 2024-04-03).');
  throw fail('ambiguous_dates', 'We can’t tell if dates like 03/04/2024 are day/month or month/day. Please export them as YYYY-MM-DD (like 2024-04-03).');
}

const norm = h => String(h).replace(/^﻿/, '').trim().toLowerCase();
function findCol(header, test) { for (let i = 0; i < header.length; i++) if (test(norm(header[i]))) return i; return -1; }

// Generic flow cell: a word, a drip-style number, or a yes-mark. Returns a flow, null (period, unknown level) or false (not a period day).
function csvFlow(v, numeric) {
  const t = typeof v === 'string' ? v.trim().toLowerCase() : '';
  if (!t || t === '0' && !numeric || ['no', 'none', 'false', 'n', '-', 'nein', 'nada'].includes(t)) return false;
  if (numeric && /^[0-3]$/.test(t)) return ['spotting', 'light', 'medium', 'heavy'][+t];
  const w = flowWord(t);
  if (w) return w;
  if (['yes', 'true', 'y', 'x', '1', 'period', 'bleeding', 'menstruation', 'ja', 'sí', 'si'].includes(t)) return null;
  return false;
}

function parseCsv(text, sink) {
  const rows = parseCsvRows(text);
  if (!rows.length) throw fail('empty', 'This file is empty.');
  const first = rows[0];
  const hasHeader = !first.some(looksLikeDate);
  const header = hasHeader ? first : [];
  const body = hasHeader ? rows.slice(1) : rows;
  let source = 'csv';
  let dateCol = -1, startCol = -1, endCol = -1, flowCol = -1, excludeCol = -1, numeric = false;

  if (hasHeader) {
    if (findCol(header, h => h === 'bleeding.value') >= 0 && findCol(header, h => h === 'date') >= 0) {
      source = 'drip';
      dateCol = findCol(header, h => h === 'date');
      flowCol = findCol(header, h => h === 'bleeding.value');
      excludeCol = findCol(header, h => h === 'bleeding.exclude');
      numeric = true;
    } else {
      startCol = findCol(header, h => /\b(start|begin|from|first)\b|start_date|startdate|beginn|inicio/.test(h));
      endCol = findCol(header, h => /\b(end|until|to|last|stop)\b|end_date|enddate|ende|fin\b/.test(h));
      if (startCol < 0) endCol = -1;
      if (startCol < 0) dateCol = findCol(header, h => /date|day|datum|fecha|날짜/.test(h) && !/cycle|length|count/.test(h));
      flowCol = findCol(header, h => /flow|bleed|menstrua|period|intensity|blutung|sangrado|regla/.test(h) && !/start|end|date|length|cycle/.test(h));
      if (flowCol >= 0 && flowCol === dateCol) flowCol = -1;
      if (startCol < 0 && dateCol < 0) {
        // No recognised date header: use the first column that holds dates.
        const probe = body.slice(0, 50);
        for (let c = 0; c < header.length && dateCol < 0; c++) if (probe.some(r => looksLikeDate(r[c]))) dateCol = c;
      }
    }
  } else {
    const dateCells = [];
    for (let c = 0; c < first.length; c++) if (looksLikeDate(first[c])) dateCells.push(c);
    if (dateCells.length >= 2) { startCol = dateCells[0]; endCol = dateCells[1]; }
    else dateCol = dateCells[0];
  }
  if (dateCol < 0 && startCol < 0) throw fail('unknown', 'We couldn’t find dates in this file.');

  const used = [];
  for (const r of body) for (const c of [dateCol, startCol, endCol]) if (c >= 0 && r[c] !== undefined) used.push(r[c]);
  const order = slashOrder(used);

  for (const r of body) {
    if (startCol >= 0) {
      const s = csvKey(r[startCol], order);
      const e = endCol >= 0 ? csvKey(r[endCol], order) : null;
      const f = flowCol >= 0 ? csvFlow(r[flowCol], numeric) : null;
      sink.range(s, e, f === false ? null : f);
      continue;
    }
    const k = csvKey(r[dateCol], order);
    if (!k) continue;
    let f = null;
    if (flowCol >= 0) {
      f = csvFlow(r[flowCol], numeric);
      if (f === false) continue; // a daily log row with no bleeding
      if (excludeCol >= 0 && /^true$/i.test(String(r[excludeCol] || '').trim())) f = 'spotting'; // drip: not counted as a period
    }
    sink.add(k, f);
  }
  return source;
}

// ---------- entry point ----------

export function parseCycleExport(text, filename, opts) { // eslint-disable-line no-unused-vars
  if (typeof text !== 'string') throw fail('not_text', 'This file can’t be read.');
  if (text.length > MAX_CHARS) throw fail('too_big', 'This file is too big (over 15 MB).');
  const body = text.replace(/^﻿/, '').trim();
  if (!body) throw fail('empty', 'This file is empty.');
  if (/^PK[\u0003\u0005\u0007][\u0004\u0006\u0008]/.test(body)) throw fail('zip', 'This is still a zip file. Unzip it first (with the password the app sent you), then pick the file inside.');

  const sink = makeSink(opts || {});
  let source;
  const c0 = body[0];
  if (c0 === '{' || c0 === '[') {
    let root;
    try { root = JSON.parse(body); } catch { throw fail('bad_json', 'This file looks damaged, we couldn’t read it.'); }
    if (Array.isArray(root) && root.some(e => isObj(e) && typeof own(e, 'type') === 'string' && own(e, 'date') !== undefined)) {
      source = 'clue'; parseClue(root, sink);
    } else if (isObj(root) && Array.isArray(own(root, 'data')) && own(root, 'data').some(e => isObj(e) && (own(e, 'day') !== undefined || own(e, 'period') !== undefined))) {
      source = 'clue-legacy'; parseClueLegacy(own(root, 'data'), sink);
    } else if (isObj(root) && (isObj(own(root, 'operationalData')) || Array.isArray(own(root, 'cycles')))) {
      source = 'flo'; parseFlo(root, sink);
    } else {
      throw fail('unknown', 'We don’t recognise this file. Try the export from Clue or Flo, or a CSV of dates.');
    }
  } else {
    source = parseCsv(body, sink);
  }

  let keys = Object.keys(sink.days).sort();
  if (!keys.length) throw fail('no_days', 'We couldn’t find any period days in this file.');
  if (keys.length > MAX_DAYS) keys = keys.slice(keys.length - MAX_DAYS); // keep the most recent
  const days = Object.create(null);
  for (const k of keys) days[k] = sink.days[k];

  // Periods the way cycle.js counts them: consecutive days, a gap of one day allowed.
  let periods = 0;
  for (let i = 0; i < keys.length; i++) if (i === 0 || addDaysKey(keys[i - 1], 2) < keys[i]) periods++;

  return { source, days, periods, from: keys[0], to: keys[keys.length - 1] };
}
