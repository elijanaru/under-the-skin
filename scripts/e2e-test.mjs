// Checks for js/e2e.js (run: node scripts/e2e-test.mjs). Every line must say ok.
import * as E from '../js/e2e.js';
const ok = (c, m) => { if (!c) { console.log('FAIL', m); process.exitCode = 1; } else console.log('ok  ', m); };
const A = await E.newIdentity(), B = await E.newIdentity(), X = await E.newIdentity();
ok(E.okIdentity(A) && E.PUB_RE.test(A.pb), 'identity shape');
// compression round trip for many keys (both parities)
let par = new Set(); for (let i = 0; i < 40; i++) { const k = await E.newIdentity(); par.add(E.ub64(k.pb)[0]); const s = await E.seal(E.newKey(), k.pb, { a: 1 }, A); if (!s) ok(false, 'seal to random key'); }
ok(par.has(2) && par.has(3), 'both point parities seen and usable');
const e = E.newKey(), e2 = E.newKey();
ok(E.KEY_RE.test(e), 'link key shape');
const T = await E.topics(e), T2 = await E.topics(e2);
ok(/^uts2[0-9a-f]{30}$/.test(T.live) && /^uts2[0-9a-f]{30}$/.test(T.inb) && T.live !== T.inb && T.live !== T2.live, 'topics distinct, ntfy-safe');
ok(!T.live.includes(e) , 'topic does not contain key');
// live
const snap = { n: 'Mia', s: '2026-11-10', c: 29, t: 'data:image/jpeg;base64,' + 'A'.repeat(2200), ts: Date.now() };
const L = await E.sealLive(e, snap, A);
ok(L.length < 4000, 'live message with photo under ntfy limit: ' + L.length);
ok(JSON.stringify(await E.openLive(e, L, A.pb)) === JSON.stringify(snap), 'live round trip');
ok(await E.openLive(e, L, B.pb) === null, 'live: signature must be hers');
const LX = await E.sealLive(e, { ...snap, pb: A.pb, ts: 9e15 }, X); ok(await E.openLive(e, LX, A.pb) === null, 'live: a link holder cannot forge her rhythm');
ok(await E.openLive(e, L.replace('.', '. '), A.pb) === null && await E.openLive(e, L.slice(0, 20) + ' ' + L.slice(20), A.pb) === null, 'live: spaced copy rejected');
ok(await E.openLive(e2, L, A.pb) === null, 'live: wrong link key fails');
ok(await E.openLive(e, L.slice(0, -3) + 'AAA', A.pb) === null, 'live: tampered fails');
ok(await E.openLive(e, '{"d":"plaintext"}', A.pb) === null, 'live: plaintext rejected');
// sealed
const msg = { k: 'letter', it: { love: 3 }, f: 'Ben', ts: Date.now() };
const S = await E.seal(e, A.pb, msg, B);
const o = await E.open(e, A, S);
ok(o && o.from === B.pb && JSON.stringify(o.data) === JSON.stringify(msg), 'sealed round trip, sender proven');
ok(await E.open(e, X, S) === null, 'sealed: another link holder cannot read');
ok(await E.open(e2, A, S) === null, 'sealed: wrong link key fails');
ok(await E.open(e, B, S) === null, 'sealed: sender cannot be confused with recipient');
// forge: X pretends to be B by swapping the sender field
const SX = await E.seal(e, A.pb, msg, X); const forged = SX.replace(X.pb, B.pb);
ok(await E.open(e, A, forged) === null, 'sealed: cannot claim to be someone else');
// anonymous sender
const SA = await E.seal(e, A.pb, msg, null); const oa = await E.open(e, A, SA);
ok(oa && oa.from !== B.pb && oa.data.k === 'letter', 'sealed: throwaway sender works');
ok(S !== await E.seal(e, A.pb, msg, B), 'fresh IV each time');
{ const q = S.split('.'); const spaced = [q[0], q[1], q[2].slice(0, 4) + ' ' + q[2].slice(4), q[3]].join('.'); ok(await E.open(e, A, spaced) === null, 'sealed: spaced copy rejected (replay trick)'); const sp2 = [q[0], q[1], q[2], q[3].slice(0, 9) + '\n' + q[3].slice(9)].join('.'); ok(await E.open(e, A, sp2) === null, 'sealed: newline copy rejected'); }
ok((await E.mark(S)) === (await E.mark(S)) && (await E.mark(S)) !== (await E.mark(SA)), 'replay mark');
for (const bad of ['', 'S2', 'S2.a.b.c', 'S2.' + B.pb + '.x.y', 'L2.a.b', null, undefined, 'S2.' + 'A'.repeat(44) + '.AAAAAAAAAAAAAAAA.AAAA']) ok(await E.open(e, A, bad) === null && await E.openLive(e, bad, A.pb) === null, 'garbage rejected: ' + String(bad).slice(0, 16));
try { await E.topics('short'); ok(false, 'bad key should throw'); } catch { ok(true, 'bad link key throws'); }
console.log('sealed length', S.length);
