/* Spot, Describe, Code: a congenital conditions skills lab. App logic. Content lives in the content-*.js files. */
{
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const app = $('#app'), dlg = $('#dlg'), KEY = 'caseconfirmed.v1'; // the app's first name; changing it would lose saved progress
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const by = (a, id) => a.find(x => x.id === id);
const pct = (a, b) => b ? Math.round(100 * a / b) : 0;

/* ---------- saved state ---------- */
const fresh = () => ({ v: 1, pts: 0, seen: {}, days: {}, cal: { sr: 0, sw: 0, ur: 0, uw: 0 }, pairs: {}, cases: {}, limb: 0, code: 0, best: {}, miles: {}, pic: null, round: null, draft: {}, group: null, find: '' });
let S = fresh();
const clean = d => d && d.v === 1 && d.seen && typeof d.seen === 'object' ? Object.assign(fresh(), d, { best: d.best || {} }) : null;
try { S = clean(JSON.parse(localStorage.getItem(KEY))) || S; } catch (e) { /* storage unavailable: progress lasts for this visit */ }
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { /* same */ } };

const dayStr = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const dayNo = () => { const d = new Date(); return Math.round(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5); };
const active = () => { S.days[dayStr()] = (S.days[dayStr()] || 0) + 1; };
const weekDays = () => { const n = new Date(), m = (n.getDay() + 6) % 7; return [0, 1, 2, 3, 4, 5, 6].map(i => { const d = new Date(n.getFullYear(), n.getMonth(), n.getDate() - m + i); return { k: dayStr(d), l: 'MTWTFSS'[i], now: i === m }; }); };
const weekCount = () => weekDays().filter(d => S.days[d.k]).length;

/* seeded shuffle keeps option order stable when a round is resumed */
const hash = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
const shuffle = (a, seed) => { a = [...a]; let x = hash(seed) || 1; for (let i = a.length - 1; i > 0; i--) { x ^= x << 13; x ^= x >>> 17; x ^= x << 5; x >>>= 0; const j = x % (i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const rnd = () => Math.random().toString(36).slice(2);

/* ---------- spaced review: a question climbs one box per day it is due and answered right ---------- */
const GAP = [0, 1, 3, 7, 21, 60], KEEP = 3;
const box = id => S.seen[id]?.b || 0;
const due = id => S.seen[id] && S.seen[id].d <= dayNo();
function record(Q, right, sure) {
  const r = S.seen[Q.id] || { b: 0, d: 0, w: 0 }, t = dayNo(), first = !S.seen[Q.id];
  if (!right) { r.b = 0; r.d = t; r.w++; }
  else if (first || r.d <= t) { r.b = sure ? Math.min(r.b + 1, 5) : Math.max(1, Math.min(r.b, 2)); r.d = t + GAP[r.b]; }
  S.seen[Q.id] = r;
  S.cal[(sure ? 's' : 'u') + (right ? 'r' : 'w')]++;
  const p = right ? (sure ? 10 : 6) : (sure ? -6 : 0);
  S.pts = Math.max(0, S.pts + p);
  return p;
}
const unitQs = u => QUESTIONS.filter(x => x.u === u);
const unitStat = u => { const a = unitQs(u); return { n: a.length, got: a.filter(x => box(x.id) >= 1).length, kept: a.filter(x => box(x.id) >= KEEP).length }; };
function pick(pool, n) {
  const seed = rnd(), k = x => due(x.id) ? 0 : !S.seen[x.id] ? 1 : 2;
  return shuffle(pool, seed).sort((a, b) => k(a) - k(b) || box(a.id) - box(b.id)).slice(0, n).map(x => x.id);
}
function dailyPick() {
  const d = shuffle(QUESTIONS.filter(x => due(x.id)), rnd()).slice(0, 7);
  const rest = shuffle(QUESTIONS.filter(x => !d.includes(x)), rnd()).sort((a, b) => !!S.seen[a.id] - !!S.seen[b.id]);
  const out = [...d], used = {};
  for (const x of rest) { if (out.length >= 10) break; if ((used[x.u] = (used[x.u] || 0) + 1) <= 1) out.push(x); }
  return shuffle(out, rnd()).map(x => x.id);
}

const RANKS = [[0, 'Observer'], [150, 'Reporter'], [500, 'Abstractor'], [1200, 'Reviewer'], [2500, 'Central reviewer']];
const rank = () => { let i = 0; RANKS.forEach((r, j) => { if (S.pts >= r[0]) i = j; }); return { n: RANKS[i][1], next: RANKS[i + 1] }; };
const MILES = [
  ['round', 'First round', 'Finish a practice round.', () => S.miles.round],
  ['week', 'Steady week', 'Practise on three days in one week.', () => weekCount() >= 3],
  ['report', 'Reviewer-ready', 'Assemble a case report with nothing missing and nothing wrong.', () => S.miles.report],
  ['pair', 'Told apart', 'Sort a look-alike set without a mistake.', () => Object.values(S.pairs).some(x => x === 100)],
  ['pairs', 'Sharp eye', 'Sort every look-alike set without a mistake.', () => PAIRS.every(p => S.pairs[p.id] === 100)],
  ['limb', 'Every segment', 'Read eight limb radiographs in a row correctly.', () => S.limb === 8],
  ['code', 'Clean coding', 'Get ten out of ten in a code set.', () => S.code === 10],
  ['point', 'Finger on it', 'Find all eight features at once in Point to it.', () => S.best.point === 8],
  ['clue', 'Early call', 'Name a condition from its first two clues.', () => S.miles.clue],
  ['cal', 'Knows what they know', 'Be right on 90% of at least 20 “I’m sure” answers.', () => S.cal.sr + S.cal.sw >= 20 && pct(S.cal.sr, S.cal.sr + S.cal.sw) >= 90],
  ['keep', 'It stuck', 'Retain a whole unit.', () => UNITS.some(u => { const s = unitStat(u.id); return s.kept === s.n; })],
];
const milestones = () => { const got = []; MILES.forEach(m => { if (m[3]() && !S.miles['_' + m[0]]) { S.miles['_' + m[0]] = 1; got.push(m[1]); } }); save(); return got; };
const newMiles = g => g.length ? `<p><strong>New milestone${g.length > 1 ? 's' : ''}:</strong> ${g.join(', ')}</p>` : '';

/* ---------- pictures ---------- */
const img = (n, alt = '') => `<img src="img/${n}.jpg" alt="${alt}">`;
const plate = (n, alt = 'Handbook drawing for this question') => `<figure class="plate">${img(n, alt)}</figure>`;

/* Schematic limb radiograph. Digit 1 is on the left. absent = list of missing segments. */
/* o.map: wide, labelled version. o.axis: colours and names the preaxial, axial and postaxial sides. */
const AX = { pre: '#ff9aa8', mid: '#ffe08a', post: '#8fd0e0' };
function limb(absent, o = {}) {
  const tint = s => !o.axis ? '#e6f3f2' : /^(radius|d1)$/.test(s) ? AX.pre : s === 'd3' ? AX.mid : /^(ulna|d5)$/.test(s) ? AX.post : '#e6f3f2';
  const ab = new Set(absent), no = s => ab.has(s), leg = o.leg;
  const up = o.ghost ? 0 : no('humerus') && !(no('carpus') && no('radius') && no('ulna')) ? 92 : 0;
  const up2 = o.ghost ? 0 : no('radius') && no('ulna') && !no('carpus') ? 86 : 0;
  const D = [[60, 226, 26, 256], [68, 234, 58, 296], [80, 236, 79, 306], [92, 234, 99, 298], [102, 229, 117, 280]];
  const segs = [['humerus', 80, 34, 80, 112, 13, 0], ['radius', 69, 126, 67, 204, 9, up], ['ulna', 92, 122, 93, 204, 8, up]];
  if (leg) D[0] = [62, 228, 42, 270];
  D.forEach((d, i) => { const k = leg ? .72 : 1; segs.push(['d' + (i + 1), d[0], d[1], d[0] + (d[2] - d[0]) * k, d[1] + (d[3] - d[1]) * k, leg && !i ? 9 : 6, up + up2]); });
  let tissue = '', bone = '', ghost = '';
  const ln = (a, w, c, x = '') => `<line x1="${a[1]}" y1="${a[2] - a[6]}" x2="${a[3]}" y2="${a[4] - a[6]}" stroke="${c}" stroke-width="${w}" stroke-linecap="round" ${x}/>`;
  for (const a of segs) {
    const dig = a[0][0] === 'd';
    if (no(a[0])) { if (o.ghost) ghost += ln(a, 4, '#f27a8a', 'stroke-dasharray="1 8"'); continue; }
    tissue += ln(a, dig ? 15 : a[0] === 'humerus' ? 46 : 32, '#2c5560');
    if (dig) { // metacarpal plus phalanges, with joint gaps
      const cuts = a[0] === 'd1' ? [0, .44, .54, .76, .86, 1] : [0, .4, .48, .66, .74, .86, .93, 1];
      for (let i = 0; i < cuts.length - 1; i += 2) { const f = t => [a[1] + (a[3] - a[1]) * t, a[2] + (a[4] - a[2]) * t], p = f(cuts[i]), r = f(cuts[i + 1]); bone += ln([0, ...p, ...r, 0, a[6]], a[5], tint(a[0])); }
    } else {
      bone += ln(a, a[5], tint(a[0]));
      for (const e of [[a[1], a[2]], [a[3], a[4]]]) bone += `<ellipse cx="${e[0]}" cy="${e[1] - a[6]}" rx="${a[5] * .85}" ry="${a[5] * .6}" fill="${tint(a[0])}"/>`;
    }
  }
  if (!no('carpus')) {
    const y = -(up + up2);
    tissue += `<rect x="56" y="${206 + y}" width="50" height="34" rx="14" fill="#2c5560"/>`;
    [[66, 214], [76, 213], [87, 213], [97, 215], [71, 222], [82, 223], [93, 223]].forEach(c => { bone += `<circle cx="${c[0]}" cy="${c[1] + y}" r="4.4" fill="#c4dbdb"/>`; });
  } else if (o.ghost) ghost += `<rect x="60" y="208" width="42" height="18" rx="8" fill="none" stroke="#f27a8a" stroke-width="3" stroke-dasharray="1 7" stroke-linecap="round"/>`;
  if (o.map) {
    const lab = (x, y, s, end, c = '#eaf6f7') => `<text x="${x}" y="${y}" fill="${c}" ${end ? 'text-anchor="end"' : ''}>${s}</text>`, wire = (a, b, c, d) => `<path d="M${a} ${b}H${c}L${d || c} ${b}" stroke="#7fa7ae" stroke-width="1"/>`;
    const num = D.map((d, i) => { const k = leg ? .72 : 1, dx = d[2] - d[0], dy = d[3] - d[1], l = Math.hypot(dx, dy); return `<text x="${d[0] + dx * k + 13 * dx / l}" y="${d[1] + dy * k + 13 * dy / l + 4}" text-anchor="middle" font-weight="700" fill="${tint('d' + (i + 1))}">${i + 1}</text>`; }).join('');
    return `<svg class="xr map" viewBox="-84 0 334 352" role="img" aria-label="${leg ? 'Labelled lower limb: femur, tibia on the big-toe side, fibula on the little-toe side, ankle bones and toes 1 to 5' : 'Labelled upper limb: humerus, radius on the thumb side, ulna on the little-finger side, wrist bones and digits 1 to 5'}"><rect x="-84" width="334" height="352" rx="10" fill="#071417"/><path d="M0 0H160V14Q80 34 0 14Z" fill="#2c5560"/><g>${tissue}</g><g>${bone}</g><g fill="none">${wire(92, 73, 118)}${wire(38, 165, 60)}${wire(100, 165, 118)}${wire(104, 222, 118)}</g><g fill="#eaf6f7" font-family="system-ui,sans-serif" font-size="13">
    ${lab(122, 77, leg ? 'femur (thigh)' : 'humerus (arm)')}${lab(34, 169, leg ? 'tibia' : 'radius', 1, tint('radius'))}${lab(122, 169, leg ? 'fibula' : 'ulna', 0, tint('ulna'))}${lab(122, 226, leg ? 'ankle bones' : 'wrist bones')}${num}
    <g font-size="12">${lab(-76, 316, leg ? 'big-toe side' : 'thumb side', 0, tint('d1'))}${lab(242, 316, leg ? 'little-toe side' : 'little-finger side', 1, tint('d5'))}${o.axis ? lab(-76, 332, 'preaxial', 0, AX.pre) + lab(242, 332, 'postaxial', 1, AX.post) + `<text x="80" y="342" text-anchor="middle" fill="${AX.mid}">axial (digit 3)</text>` : ''}${lab(-76, 20, 'proximal', 0, '#a9ccd2')}${lab(-76, 34, '(near the trunk)', 0, '#a9ccd2')}</g></g></svg>`;
  }
  const nm = o.names ? [[leg ? 'femur' : 'humerus', 114, 76], [leg ? 'tibia' : 'radius', 18, 166], [leg ? 'fibula' : 'ulna', 114, 166]].map(t => `<text x="${t[1]}" y="${t[2]}">${t[0]}</text>`).join('') : '';
  return `<svg class="xr" viewBox="0 0 160 336" role="img" aria-label="${o.alt || 'Schematic limb radiograph'}"><rect width="160" height="336" rx="10" fill="#071417"/><path d="M0 0H160V14Q80 34 0 14Z" fill="#2c5560"/><g>${tissue}</g><g>${bone}${ghost}</g><g fill="#a9ccd2" font-family="system-ui,sans-serif" font-size="9">${o.plain ? '' : `<text x="6" y="328">${leg ? 'big-toe' : 'thumb'} side</text><text x="154" y="328" text-anchor="end">little-${leg ? 'toe' : 'finger'} side</text>`}${nm}</g></svg>`;
}

/* ---------- study cards ---------- */
const local = /^file:$/.test(location.protocol) || /^(localhost|127\.0\.0\.1)$/.test(location.hostname);
const pages = c => c.p[0] === c.p[1] ? `p. ${c.p[0]}` : `pp. ${c.p[0]}–${c.p[1]}`;
function cardBody(c, test) {
  const li = (a, cls = '') => `<ul class="${cls}">${a.map(x => test ? `<li><button class="hid" data-x="${esc(x)}">Recall it, then tap to check</button></li>` : `<li>${x}</li>`).join('')}</ul>`;
  const pics = c.img.map(n => plate(n, `${c.n}, handbook drawing`)).join('') + (c.limb ? limb(c.limb, { ghost: true, names: true, alt: `Schematic: ${c.n}` }) : '');
  return `<p class="code">${/^(Overview|Pattern)$/.test(c.code) ? c.code : 'ICD-10 ' + c.code} · handbook ${pages(c)}</p><p style="font-size:18px">${c.def}</p>
  <div class="sc"><div>${pics ? `<div class="gal">${pics}</div>` : ''}<h3 style="margin-top:${pics ? 20 : 0}px">Easily confused with</h3><ul>${c.vs.map(x => `<li>${x}</li>`).join('')}</ul>
  ${local ? `<p><a href="../Quick-reference-handbook.pdf#page=${c.p[0] + 6}" target="_blank" rel="noopener">Open p. ${c.p[0]} in the PDF</a></p>` : ''}</div>
  <div><h3>Key findings</h3>${li(c.key)}<div class="warn"><h3>Watch out</h3><ul>${c.watch.map(x => `<li>${x}</li>`).join('')}</ul></div><h3>What to report</h3>${li(c.rep, 'chk')}</div></div>`;
}
const wireHid = r => $$('.hid', r).forEach(b => b.onclick = () => { b.parentNode.textContent = b.dataset.x; });
function openCard(id) {
  const c = by(CARDS, id);
  dlg.setAttribute('aria-label', 'Handbook card');
  dlg.innerHTML = `<div class="row" style="justify-content:space-between;flex-wrap:nowrap;align-items:flex-start"><h2>${c.n}</h2><button id="dlg-x">Close</button></div>${cardBody(c)}`;
  $('#dlg-x').onclick = () => dlg.close(); dlg.showModal(); dlg.scrollTop = 0;
}
dlg.addEventListener('click', e => { if (e.target === dlg) dlg.close(); });
document.addEventListener('click', e => { const b = e.target.closest('[data-card]'); if (b) openCard(b.dataset.card); });

/* ---------- reset all ---------- */
const used = () => JSON.stringify({ ...S, find: '' }) !== JSON.stringify(fresh());
function askReset(after) {
  dlg.setAttribute('aria-label', 'Reset all');
  dlg.innerHTML = `<h2>Reset all?</h2><p>This erases your points, learned questions, drill and case results, milestones, and any round or group quiz in progress on this device. It cannot be undone.</p><p>To keep a copy, first copy your code on the <a href="#progress">Progress page</a>.</p><div class="row"><button id="keep" autofocus>Keep my progress</button><button class="danger" id="reset-yes">Reset all</button></div>`;
  $('#keep').onclick = $('a', dlg).onclick = () => dlg.close();
  $('#reset-yes').onclick = () => { S = fresh(); save(); dlg.close(); after(); };
  dlg.showModal();
}

/* ---------- question component ---------- */
const context = Q => { const x = Q.cx || [by(CARDS, Q.card).n, CTX[Q.card]]; return `<p class="ctx"><b>${x[0]}</b> ${x[1]}</p>`; };
/* questions on limb deficiencies come with the labelled limb, so that names and sides are clear */
const LIMBQ = ['limbintro', 'amelia', 'terminal', 'intercalary', 'preaxial', 'axial', 'postaxial'];
function ask(host, Q, o) { // o: {seed, plain (no confidence), done(right, sure)}
  const N = Q.num, multi = Q.k > 1, opts = N ? [] : (Q.fixed ? Q.opts : shuffle(Q.opts, Q.id + o.seed)), sel = new Set();
  const start = N ? Math.round((N.min + N.max) / 2 / 10) * 10 + (hash(Q.id + o.seed) % 2 ? 20 : -20) : 0; let touched = false;
  const side = Q.img ? plate(Q.img) : LIMBQ.includes(Q.card) ? `<figure class="mapfig">${limb([], { map: true })}<figcaption>A normal upper limb, for reference</figcaption></figure>` : '';
  host.innerHTML = `<div class="q ${side ? 'pic' : ''}">${side}<div>${context(Q)}
    <p class="stem" id="stem">${Q.stem}</p>${multi ? '<p class="dim">Select all that apply.</p>' : ''}
    ${N ? `<label for="est"><span class="dim">Move the slider to your best estimate.</span></label><p class="est"><output id="out">${start}${N.unit}</output></p><input type="range" id="est" min="${N.min}" max="${N.max}" value="${start}">`
      : `<div class="opts ${Q.imgs ? 'pics' : ''}" role="group" aria-labelledby="stem">${opts.map((x, i) => `<button class="opt" aria-pressed="false" data-i="${i}">${Q.imgs ? img(x, 'Drawing ' + 'ABCDEF'[i]) + `<span class="tag">${'ABCDEF'[i]}</span>` : `<span>${x}</span><span class="tag"></span>`}</button>`).join('')}</div>`}
    <div class="row" id="send">${o.plain ? '' : `<button class="go" id="sure" disabled>I’m sure</button><button id="think" disabled ${o.hero ? 'style="color:#fff;border-color:#fff;background:none"' : ''}>I think so</button>`}</div>
    <div id="fb" aria-live="polite"></div></div></div>`;
  const ready = () => { const ok = N ? touched : multi ? sel.size > 1 : sel.size; ['#sure', '#think'].forEach(s => { const b = $(s, host); if (b) b.disabled = !ok; }); };
  if (N) $('#est', host).oninput = e => { touched = true; $('#out', host).textContent = e.target.value + N.unit; ready(); };
  $$('.opt', host).forEach(b => b.onclick = () => {
    const i = +b.dataset.i;
    if (multi) sel.has(i) ? sel.delete(i) : sel.add(i); else { sel.clear(); sel.add(i); }
    $$('.opt', host).forEach(x => x.setAttribute('aria-pressed', sel.has(+x.dataset.i))); ready();
  });
  const good = x => Q.opts.indexOf(x) < Q.k;
  const reveal = () => {
    let right;
    if (N) { const v = +$('#est', host).value; right = Math.abs(v - N.a) <= N.tol; $('#est', host).disabled = true; if (!o.plain) $('#out', host).textContent = `${v}${N.unit}, answer ${N.a}${N.unit}`; else $('#out', host).textContent = N.a + N.unit; }
    else {
      right = opts.every((x, i) => good(x) === sel.has(i));
      $$('.opt', host).forEach((b, i) => { const g = good(opts[i]), s = sel.has(i), t = $('.tag', b); b.disabled = true; if (g) b.classList.add('yes'); else if (s) b.classList.add('no'); t.textContent = g ? (s || o.plain ? 'Correct' : multi ? 'Missed' : 'Answer') : s ? 'Not this' : (Q.imgs ? t.textContent : ''); });
    }
    $('#send', host).remove(); return right;
  };
  const submit = sure => { const right = reveal(); o.done(right, sure, $('#fb', host)); };
  if (!o.plain) { $('#sure', host).onclick = () => submit(true); $('#think', host).onclick = () => submit(false); }
  return { reveal, fb: $('#fb', host) };
}
document.addEventListener('keydown', e => { if (dlg.open || e.ctrlKey || e.metaKey || e.altKey || /INPUT|TEXTAREA/.test(e.target.tagName)) return; const o = $$('.opt:not(:disabled)')[+e.key - 1]; if (o && e.key >= '1' && e.key <= '9') o.click(); });
const verdict = (right, sure, p) => right ? (sure ? 'Right, and you knew it' : 'Right. Trust it next time') : (sure ? 'Not this time, and you were sure' : 'Not this time');
const feedback = (Q, right, sure, p, next) => `<div class="fb"><h3 class="${right ? 'yes' : 'no'}" tabindex="-1">${verdict(right, sure)}${p ? ` <span class="small">${p > 0 ? '+' : '−'}${Math.abs(p)} points</span>` : ''}</h3><p>${Q.why}</p><div class="row">${next}<button class="link" data-card="${Q.card}">Handbook p. ${Q.p}</button></div></div>`;

/* ---------- views ---------- */
const show = (h, cls = 'wrap') => { app.innerHTML = cls ? `<div class="${cls}">${h}</div>` : h; };
const thumb = x => x.img ? img(x.img) : x.limb ? limb(x.limb, { plain: true }) : '';
const band = u => { const s = unitStat(u.id); return `<li><a class="wb ${u.hue}" href="#unit-${u.id}">${img(u.img)}<span><strong>${u.n}</strong><span class="fill"><b style="width:${pct(s.got, s.n)}%"></b><b style="width:${pct(s.kept, s.n)}%"></b></span><small>${s.got ? `${s.got} of ${s.n} learned${s.kept ? `, ${s.kept} retained` : ''}` : `${s.n} questions, pages ${u.p}`}</small></span><i></i></a></li>`; };

function home() {
  const pics = QUESTIONS.filter(x => x.img), t = dayStr(), dueN = QUESTIONS.filter(x => due(x.id)).length;
  const Q = by(QUESTIONS, S.pic?.day === t ? S.pic.q : Object.keys(S.seen).length ? pics[(dayNo() * 7) % pics.length].id : 'hea-2') || pics[0], done = S.pic?.day === t;
  show(`<section class="hero"><div class="wrap"><h1>Picture of the day</h1><div id="pic"></div></div></section><div class="hem"></div>
  <div class="wrap"><div class="row" style="justify-content:space-between;margin-bottom:24px"><div><h2 style="margin-bottom:4px">${S.round ? 'Pick up where you left off' : 'Today’s round'}</h2><p class="dim" style="margin:0">${S.round ? `Question ${S.round.i + 1} of ${S.round.qs.length}` : `Ten questions from across the handbook${dueN ? `, with ${dueN} due for review` : ''}. About five minutes.`}</p></div><button class="go" id="daily">${S.round ? 'Continue the round' : 'Start today’s round'}</button></div>
  <h2>Your units</h2><p class="dim">A band fills as you learn, then darkens as you retain: right answers on three separate days.</p><ul class="bands">${UNITS.map(band).join('')}</ul></div>`, '');
  if (done) $('#pic').innerHTML = `<div class="q pic">${plate(Q.img, '')}<div><p class="stem">${by(CARDS, Q.card).n}</p><p>${Q.why}</p><p class="note">You have answered this one. A new picture comes tomorrow.</p><button class="link" data-card="${Q.card}">Handbook p. ${Q.p}</button></div></div>`;
  else ask($('#pic'), Q, { seed: t, hero: true, done: (right, sure, fb) => { const p = record(Q, right, sure); active(); S.pic = { day: t, q: Q.id }; milestones(); fb.innerHTML = feedback(Q, right, sure, p, '<button class="go" id="on">Start today’s round</button>'); $('#on').onclick = () => $('#daily').click(); } });
  $('#daily').onclick = () => { if (!S.round) startRound(dailyPick(), 'Today’s round', 'home'); location.hash = 'round'; };
}

function startRound(qs, title, back) { S.round = { qs, i: 0, res: [], seed: rnd(), title, back, base: qs.length }; save(); }
function round() {
  const R = S.round; if (!R) { location.hash = 'home'; return; }
  if (R.i >= R.qs.length) return roundEnd(R);
  const Q = by(QUESTIONS, R.qs[R.i]); if (!Q) { R.qs.splice(R.i, 1); return round(); }
  const redo = R.i >= R.base;
  show(`<div class="row" style="justify-content:space-between"><h2>${R.title}</h2><button class="link" id="quit">Leave round</button></div><ol class="steps" aria-label="Question ${R.i + 1} of ${R.qs.length}">${R.qs.map((_, i) => `<li class="${i === R.i ? 'c' : R.res[i] === 1 ? 'y' : R.res[i] === 0 ? 'n' : ''}"></li>`).join('')}</ol>${redo ? '<p class="dim">Second look: you missed this one earlier. No points this time.</p>' : ''}<div id="host"></div>`);
  $('#quit').onclick = () => { S.round = null; save(); location.hash = R.back; };
  ask($('#host'), Q, { seed: R.seed + R.i, done: (right, sure, fb) => {
    const p = redo ? 0 : record(Q, right, sure); R.res[R.i] = +right; if (!right && !redo) R.qs.push(Q.id); R.i++; save();
    fb.innerHTML = feedback(Q, right, sure, p, `<button class="go" id="next">${R.i < R.qs.length ? 'Next question' : 'See the result'}</button>`);
    $('#next').onclick = () => { round(); scrollTo(0, 0); }; $('#next').focus({ preventScroll: true }); fb.scrollIntoView({ block: 'nearest' });
  } });
}
function roundEnd(R) {
  const ok = R.res.slice(0, R.base).filter(Boolean).length, miss = [...new Set(R.qs.slice(0, R.base).filter((_, i) => !R.res[i]))].map(id => by(QUESTIONS, id));
  active(); S.miles.round = 1; S.round = null; const m = milestones(), cards = [...new Set(miss.map(x => x.card))];
  show(`<h1>Round complete</h1><p class="big">${ok} of ${R.base}</p>${newMiles(m)}
  ${cards.length ? `<h2>Read these before the next round</h2><div class="grid" style="margin-bottom:24px">${cards.map(id => cardTile(by(CARDS, id))).join('')}</div>` : '<p>Nothing missed. These questions come back in a few days, when recalling them does the most good.</p>'}
  <div class="row"><a class="btn go" href="#${R.back}">Done</a><a class="btn" href="#cases">Open a case file</a></div>`);
}

const cardTile = c => `<a class="tile" href="#card-${c.id}"><span class="th">${thumb({ img: c.img[0], limb: c.limb }) || img('head-typical')}</span><span><strong>${c.n}</strong><small>${c.code}</small></span></a>`;
function unit(id) {
  const u = by(UNITS, id); if (!u) return home(); const s = unitStat(id), ca = CASES.filter(c => c.u === id), pa = PAIRS.filter(c => c.u === id);
  show(`<h1>${u.n}</h1><ul class="bands" style="margin-bottom:24px">${band(u)}</ul><div class="row" style="margin-bottom:36px"><button class="go" id="go">Practise ${Math.min(8, s.n)} questions</button><span class="dim">Try first, then read. Guessing before studying helps the answer stick.</span></div>
  <h2>Study cards</h2><div class="grid" style="margin-bottom:36px">${CARDS.filter(c => c.u === id).map(cardTile).join('')}</div>
  ${pa.length ? `<h2>Tell them apart</h2><div class="grid" style="margin-bottom:36px">${pa.map(pairTile).join('')}</div>` : ''}${ca.length ? `<h2>Case files</h2><div class="grid">${ca.map(caseTile).join('')}</div>` : ''}`);
  $('#go').onclick = () => { startRound(pick(unitQs(id), 8), u.n, 'unit-' + id); location.hash = 'round'; };
}
function card(id, test) {
  const c = by(CARDS, id); if (!c) return handbook(); const L = CARDS.filter(x => x.u === c.u), i = L.indexOf(c), nx = L[i + 1];
  show(`<p><a href="#unit-${c.u}">${by(UNITS, c.u).n}</a></p><div class="row" style="justify-content:space-between"><h1>${c.n}</h1><button id="t" aria-pressed="${!!test}">${test ? 'Show everything' : 'Test my recall'}</button></div>${cardBody(c, test)}<div class="row">${nx ? `<a class="btn go" href="#card-${nx.id}">Next: ${nx.n}</a>` : `<a class="btn go" href="#unit-${c.u}">Back to practise</a>`}</div>`);
  wireHid(app); $('#t').onclick = () => card(id, !test);
}

/* handbook lookup */
function handbook() {
  show(`<h1>Handbook</h1><p>Look up a condition, a code or a finding.</p><input id="find" type="search" aria-label="Search the handbook cards" placeholder="Try Q79.3, lip pits or radius" value="${esc(S.find)}" autocomplete="off"><div id="hits" style="margin-top:24px" aria-live="polite"></div>`);
  const draw = () => {
    const w = S.find.toLowerCase().trim().split(/\s+/).filter(Boolean);
    const L = CARDS.filter(c => { const t = [c.n, c.code, c.def, ...c.key, ...c.watch, ...c.vs, ...c.rep, ...CODES.filter(k => c.code !== 'Pattern' && k[2] >= c.p[0] && k[2] <= c.p[1]).map(k => k[0] + ' ' + k[1])].join(' ').toLowerCase(); return w.every(x => t.includes(x)); });
    $('#hits').innerHTML = L.length ? UNITS.map(u => { const a = L.filter(c => c.u === u.id); return a.length ? `<h2>${u.n}</h2><div class="grid" style="margin-bottom:28px">${a.map(cardTile).join('')}</div>` : ''; }).join('') : '<p>No card matches. Check the spelling (the handbook uses “oesophageal”), or try a shorter word.</p>';
  };
  $('#find').oninput = e => { S.find = e.target.value; save(); draw(); }; draw();
}

/* drills */
const low = s => s.charAt(0).toLowerCase() + s.slice(1);
const pairTile = p => `<a class="tile" href="#pair-${p.id}"><span class="th">${p.ia || p.ib ? img(p.ia || p.ib) : p.la ? limb(p.la, { plain: true }) : img(p.u === 'clf' ? 'lip' : 'head-typical')}</span><span><strong>${p.a} or ${low(p.b)}</strong><small>${S.pairs[p.id] != null ? `Best ${S.pairs[p.id]}%` : `${p.items.length} findings`}</small></span></a>`;
function drills() {
  const B = S.best, tile = (h, pic, n, d, k, of) => `<a class="tile" href="#${h}"><span class="th">${pic}</span><span><strong>${n}</strong><small>${d}${k ? `. Best ${k} of ${of}` : ''}</small></span></a>`;
  show(`<h1>Drills</h1><p>Short sets for the skills that misclassification depends on.</p>
  <a class="feature" href="#clue"><span class="qm" aria-hidden="true">?</span><span><strong>Clue by clue</strong><span>Five mystery conditions. Each clue says a little more, and the sooner you name the condition, the more you score.${B.clue ? ` Your best is ${B.clue} of 25.` : ''}</span></span></a>
  <h2>Look and find</h2><div class="grid" style="margin-bottom:36px">${tile('point', img('kidney-hypoplasia'), 'Point to it', 'Tap the telling feature on eight drawings', B.point, 8)}${tile('limb', limb(['d3'], { plain: true }), 'Limb reading room', 'Learn the limb map, then read eight radiographs', S.limb, 8)}</div>
  <h2>Name and code</h2><div class="grid" style="margin-bottom:36px">${tile('match', img('palate-face'), 'Syndrome match', 'Pair six names with their findings', B.match, 6)}${tile('rules', '<b>Q?</b>', 'Code it or not?', 'Code, describe only, or leave out', B.rule, 10)}${tile('codes', '<b>Q79.3</b>', 'Code set', 'Ten ICD-10 codes, timed or not', S.code, 10)}</div>
  <h2>Look-alikes</h2><p>Sort each finding under one condition, the other, or both.</p><div class="grid">${PAIRS.map(pairTile).join('')}</div>`);
}
function pair(id) {
  const P = by(PAIRS, id); if (!P) return drills(); const its = shuffle(P.items, rnd()), res = []; let i = 0;
  const pic = (n, l) => n ? plate(n, '') : l ? limb(l, { ghost: true }) : '';
  const both = (P.ia || P.la) && (P.ib || P.lb);
  const turn = () => {
    const f = its[i];
    show(`<h1>${P.a} or ${low(P.b)}?</h1><ol class="steps">${its.map((_, j) => `<li class="${j === i ? 'c' : res[j] === 1 ? 'y' : res[j] === 0 ? 'n' : ''}"></li>`).join('')}</ol>${both ? `<div class="duel"><figure>${pic(P.ia, P.la)}<figcaption>${P.a}</figcaption></figure><figure>${pic(P.ib, P.lb)}<figcaption>${P.b}</figcaption></figure></div>` : ''}
    <p class="finding">${f[0]}</p><div class="tri" id="tri"><button data-v="A">${P.a}</button><button data-v="B">${P.b}</button><button class="both" data-v="AB">Both</button></div><div id="fb" aria-live="polite"></div>`);
    $$('#tri button').forEach(b => b.onclick = () => {
      const ok = b.dataset.v === f[1]; res[i] = +ok; if (ok) S.pts++; i++; save();
      $('#tri').remove(); $('#fb').innerHTML = `<div class="fb"><h3 class="${ok ? 'yes' : 'no'}">${ok ? 'Right' : 'Not this time'}: ${f[1] === 'AB' ? 'both' : f[1] === 'A' ? P.a : P.b}</h3><p>${f[2]}</p><button class="go" id="next">${i < its.length ? 'Next finding' : 'See the result'}</button></div>`;
      $('#next').onclick = i < its.length ? turn : end; $('#next').focus({ preventScroll: true }); $('#fb').scrollIntoView({ block: 'nearest' });
    });
  };
  const end = () => {
    const ok = res.filter(Boolean).length, sc = pct(ok, its.length); S.pairs[id] = Math.max(S.pairs[id] || 0, sc); active(); const m = milestones();
    const col = v => its.filter(f => f[1] === v).map(f => `<li>${f[0]}</li>`).join('');
    show(`<h1>${ok} of ${its.length} sorted correctly</h1>${newMiles(m)}<div class="two"><div><h2>${P.a}</h2><ul>${col('A')}</ul></div><div><h2>${P.b}</h2><ul>${col('B')}</ul></div>${col('AB') ? `<div><h2>Both</h2><ul>${col('AB')}</ul></div>` : ''}</div><p class="dim">Handbook p. ${P.p}</p><div class="row"><button class="go" id="again">Sort again</button><a class="btn" href="#drills">All drills</a></div>`);
    $('#again').onclick = () => pair(id); scrollTo(0, 0);
  };
  turn();
}

const LT = { amelia: ['Amelia', 'Every segment is absent.'], terminal: ['Transverse terminal', 'The far end is missing and everything proximal is present, like an amputation.'], intercalary: ['Transverse intercalary', 'A proximal or middle segment is missing, but the hand or foot is present.'], preaxial: ['Longitudinal preaxial', 'The missing bones are on the thumb or big-toe side.'], axial: ['Longitudinal axial', 'The central ray is missing: the third digit, with or without the second and fourth.'], postaxial: ['Longitudinal postaxial', 'The missing bones are on the little-finger or little-toe side.'] };
const ALL = ['d1', 'd2', 'd3', 'd4', 'd5'];
const LIMBS = [['amelia', ['humerus', 'radius', 'ulna', 'carpus', ...ALL]], ['terminal', ALL], ['terminal', ['carpus', ...ALL]], ['terminal', ['radius', 'ulna', 'carpus', ...ALL]], ['intercalary', ['humerus']], ['intercalary', ['radius', 'ulna']], ['intercalary', ['humerus', 'radius', 'ulna']], ['preaxial', ['d1']], ['preaxial', ['radius', 'd1']], ['preaxial', ['d1', 'd2']], ['axial', ['d3']], ['axial', ['d2', 'd3', 'd4']], ['axial', ['d2', 'd3']], ['postaxial', ['d5']], ['postaxial', ['d4', 'd5']], ['postaxial', ['ulna', 'd4', 'd5']]];
function limbIntro() {
  const ex = { amelia: LIMBS[0][1], terminal: ALL, intercalary: ['humerus', 'radius', 'ulna'], preaxial: ['radius', 'd1'], axial: ['d3'], postaxial: ['ulna', 'd4', 'd5'] };
  show(`<h1>Limb reading room</h1><p>Start with a normal limb. Limb defects are named after the bones that are missing and the side they are on.</p>
  <div class="maps">${[false, true].map(leg => `<figure class="mapfig">${limb([], { map: true, axis: true, leg })}<figcaption>${leg ? 'Normal lower limb' : 'Normal upper limb'}</figcaption></figure>`).join('')}</div>
  <p>Digits 2 and 4 are left white because they can go with either neighbour: digit 2 with a preaxial or axial defect, digit 4 with an axial or postaxial one.</p>
  <div class="row" style="margin-block:20px 36px"><button class="go" id="begin">Read eight films</button><a class="btn" href="#card-limbintro">Read the handbook card</a></div>
  <h2>Six types to tell apart</h2><p>Missing bones are dotted.</p><div class="grid types">${Object.entries(LT).map(([k, v]) => `<div class="tile"><span class="th">${limb(ex[k], { ghost: true, plain: true })}</span><span><strong>${v[0]}</strong><small>${v[1]}</small></span></div>`).join('')}</div>`);
  $('#begin').onclick = () => { limbDrill(); scrollTo(0, 0); };
}
function limbDrill() {
  const pool = shuffle(LIMBS.flatMap(x => [[...x, false], [...x, true]]), rnd()), set = [], used = {};
  for (const x of pool) { if (set.length < 8 && (used[x[0]] = (used[x[0]] || 0) + 1) <= 2) set.push(x); }
  let i = 0, ok = 0; const res = [];
  const turn = () => {
    const [t, ab, leg] = set[i];
    show(`<h1>Limb reading room</h1><ol class="steps">${set.map((_, j) => `<li class="${j === i ? 'c' : res[j] === 1 ? 'y' : res[j] === 0 ? 'n' : ''}"></li>`).join('')}</ol><div class="reader"><div class="films"><div id="film">${limb(ab, { leg })}</div><details ${innerWidth > 679 ? 'open' : ''}><summary>Compare with a normal ${leg ? 'lower' : 'upper'} limb</summary>${limb([], { map: true, axis: true, leg })}</details></div><div><p class="ctx"><b>Limb deficiencies</b> Schematic radiograph of ${leg ? 'a lower limb, big-toe side' : 'an upper limb, thumb side'} on the left.</p><p class="stem">Some bones are missing. Which type of deficiency is this?</p><div class="opts">${Object.entries(LT).map(([k, v]) => `<button class="opt" data-k="${k}"><span>${v[0]}</span><span class="tag"></span></button>`).join('')}</div><div id="fb" aria-live="polite"></div></div></div>`);
    $$('.opt').forEach(b => b.onclick = () => {
      const r = b.dataset.k === t; res[i] = +r; if (r) { ok++; S.pts += 2; } i++; save();
      $$('.opt').forEach(x => { x.disabled = true; if (x.dataset.k === t) { x.classList.add('yes'); $('.tag', x).textContent = r ? 'Correct' : 'Answer'; } else if (x === b) { x.classList.add('no'); $('.tag', x).textContent = 'Not this'; } });
      $('#film').innerHTML = limb(ab, { leg, ghost: true, names: true });
      $('#fb').innerHTML = `<div class="fb"><h3 class="${r ? 'yes' : 'no'}">${r ? 'Right' : 'Not this time'}</h3><p>${LT[t][1]} Missing segments are now dotted on the film.</p><div class="row"><button class="go" id="next">${i < 8 ? 'Next film' : 'See the result'}</button><button class="link" data-card="${t}">Handbook card</button></div></div>`;
      $('#next').onclick = i < 8 ? () => { turn(); scrollTo(0, 0); } : end; $('#next').focus({ preventScroll: true }); $('#fb').scrollIntoView({ block: 'nearest' });
    });
  };
  const end = () => { S.limb = Math.max(S.limb, ok); active(); const m = milestones(); show(`<h1>${ok} of 8 films read correctly</h1>${newMiles(m)}<p>${ok === 8 ? 'Every segment checked.' : 'Work outwards from the trunk: is the end of the limb there? If it is, which side or which segment is missing?'}</p><div class="row"><button class="go" id="again">Eight more films</button><a class="btn" href="#card-limbintro">How limb defects are classified</a></div>`); $('#again').onclick = limbDrill; scrollTo(0, 0); };
  turn();
}

let tick = null;
function codes() {
  show(`<h1>Code set</h1><p>Ten conditions. Pick the ICD-10 code printed in the handbook. Your country’s ICD-10 version may use different extensions.</p><div class="row"><button class="go" id="slow">Take my time</button><button id="fast">Ten in 60 seconds</button></div>`);
  const run = timed => {
    const set = shuffle(CODES, rnd()).slice(0, 10), miss = [], t0 = Date.now(); let i = 0, ok = 0;
    const turn = () => {
      const c = set[i], near = CODES.filter(x => x !== c).sort((a, b) => Math.abs(a[2] - c[2]) - Math.abs(b[2] - c[2])).slice(0, 6), opt = shuffle([c, ...shuffle(near, rnd()).slice(0, 3)], rnd());
      show(`<h1>Code set</h1>${timed ? '<div class="timer"><b id="bar" style="width:100%"></b></div>' : ''}<p class="dim">${i + 1} of 10</p><p class="finding">${c[1]}</p><div class="opts" style="grid-template-columns:1fr 1fr">${opt.map(x => `<button class="opt" data-c="${x[0]}" style="justify-content:center;font:800 22px var(--disp)">${x[0]}</button>`).join('')}</div><div id="fb" aria-live="polite"></div>`);
      $$('.opt').forEach(b => b.onclick = () => {
        const r = b.dataset.c === c[0]; if (r) { ok++; S.pts += 2; } else miss.push(c); i++; save();
        if (timed) return i < 10 ? turn() : end();
        $$('.opt').forEach(x => { x.disabled = true; if (x.dataset.c === c[0]) x.classList.add('yes'); else if (x === b) x.classList.add('no'); });
        $('#fb').innerHTML = `<div class="fb"><h3 class="${r ? 'yes' : 'no'}">${r ? 'Right' : 'Not this time'}: ${c[0]}</h3><p>${c[1]}, handbook p. ${c[2]}. You can compare: ${opt.filter(x => x !== c).map(x => `${x[0]} ${low(x[1])}`).join('; ')}.</p><button class="go" id="next">${i < 10 ? 'Next code' : 'See the result'}</button></div>`;
        $('#next').onclick = i < 10 ? turn : end; $('#next').focus({ preventScroll: true }); $('#fb').scrollIntoView({ block: 'nearest' });
      });
    };
    const end = () => { clearInterval(tick); while (timed && i < 10) miss.push(set[i++]); S.code = Math.max(S.code, ok); active(); const m = milestones(); show(`<h1>${ok} of 10 codes</h1>${newMiles(m)}${miss.length ? `<h2>To learn</h2><ul>${miss.map(c => `<li><strong>${c[0]}</strong> ${c[1]}, p. ${c[2]}</li>`).join('')}</ul>` : '<p>All ten correct.</p>'}<div class="row"><button class="go" id="again">Another set</button><a class="btn" href="#drills">All drills</a></div>`); $('#again').onclick = codes; scrollTo(0, 0); };
    if (timed) tick = setInterval(() => { const l = 60 - (Date.now() - t0) / 1000, b = $('#bar'); if (b) b.style.width = Math.max(0, l / .6) + '%'; if (l <= 0) end(); }, 250);
    turn();
  };
  $('#slow').onclick = () => run(false); $('#fast').onclick = () => run(true);
}

/* ---------- landing page ---------- */
function welcome(wiped) {
  const began = used();
  const skill = (h, pic, t, d) => `<li><a class="tile" href="#${h}"><span class="th">${pic}</span><span><strong>${t}</strong><small>${d}</small></span></a></li>`;
  show(`<section class="hero land"><div class="wrap"><div class="lead"><h1>Spot, Describe, Code <span>A congenital conditions skills lab</span></h1>
  <p>Practice for health workers. Look closely, tell similar conditions apart, write a report that a reviewer can rely on, and choose the right code.</p>
  <div class="row"><a class="btn go" href="#home">${began ? 'Continue training' : 'Start training'}</a><a class="btn ghost" href="#drills">See the drills</a></div>${began ? '<button class="link" id="reset">Reset all</button>' : wiped ? '<p class="done" id="wiped" tabindex="-1">Everything has been reset.</p>' : ''}<p class="credit">Adapted by the <a href="https://www.icbdcenter.org/">International Center on Birth Defects (ICBD)</a>, 2027</p></div><div id="try"></div></div></section><div class="hem"></div>
  <div class="wrap"><h2>What a case needs from you</h2><ol class="grid skills">
    ${skill('point', img('tape'), 'Spot it', 'Find the telling feature on a drawing')}${skill('drills', img('tev'), 'Tell it apart', 'Sort findings between look-alike conditions')}
    ${skill('cases', limb(['d3'], { plain: true }), 'Describe it', 'Build a report from a fictional case file')}${skill('codes', '<b>Q79.3</b>', 'Code it', 'Match ICD-10 codes, and know what not to code')}</ol>
  <div class="two" style="margin-top:44px"><section><h2>How to use it</h2><p>Five minutes a day is enough. Answer first, say how sure you are, then read the explanation. Questions come back days later, when recalling them does the most good.</p><p>There are ${QUESTIONS.length} questions, ${CARDS.length} study cards and ${CASES.length} case files, in ${UNITS.length} units that run from neural tube defects to syndromes and congenital infections. For a workshop, use the <a href="#group">group quiz</a>.</p></section>
  <section><h2>About this adaptation</h2><p>Adapted in 2027 by the <strong><a href="https://www.icbdcenter.org/">International Center on Birth Defects (ICBD)</a></strong> from <em>Birth defects surveillance: quick reference handbook of selected congenital anomalies and infections</em> (World Health Organization, 2020).</p><p>ICBD is the Study Center of the International Clearinghouse for Birth Defects Surveillance and Research (ICBDSR).</p><p>Every question and card gives its handbook page. Use this app for training, not for clinical decisions.</p></section></div></div>`, '');
  if (began) $('#reset').onclick = () => askReset(() => { welcome(true); $('#wiped').focus(); });
  // a gentle picture in plain words: visitors to this page may have no medical training
  const T = { ...by(SPOTS, 'ear'), q: 'One feature of this newborn is unusual. Tap where you see it.', why: 'The outer ear is small and some of its parts are missing. This is called microtia. It can go with hearing loss, so the baby’s hearing should be tested early.' };
  pointAt($('#try'), T, { lead: 'Try one', done: (ok, one, fb) => { fb.innerHTML = `<div class="fb"><h3 class="${ok ? 'yes' : 'no'}">${ok ? 'That is it' : 'It is in the ring'}</h3><p>${T.why}</p><a class="btn go" href="#point">Point to eight more</a></div>`; } });
}

/* ---------- point to it ---------- */
const dots = (n, i, res) => `<ol class="steps" aria-label="${Math.min(i + 1, n)} of ${n}">${Array.from({ length: n }, (_, j) => `<li class="${j === i ? 'c' : res[j] === 1 ? 'y' : res[j] === 0 ? 'n' : ''}"></li>`).join('')}</ol>`;
const inside = (s, x, y) => s.at.some(a => ((x - a[0]) / a[2]) ** 2 + ((y - a[1]) / a[3]) ** 2 <= 1.1);
function pointAt(host, s, o) { // o.done(found, firstTry, feedbackElement)
  host.innerHTML = `<div class="q pic spot"><div class="t"><p class="ctx">${o.lead ? `<b>${o.lead}</b>` : `<b>${s.cx ? s.cx[0] : by(CARDS, s.card).n}</b> ${s.cx ? s.cx[1] : CTX[s.card]}`}</p><p class="stem">${s.q}</p></div><div class="plate ${s.img ? '' : 'film'}"><div class="pin" tabindex="0" role="application" aria-label="Picture. Tap the place, or move the cross with the arrow keys and press Enter.">${s.img ? img(s.img, 'Drawing to point at') : limb(s.limb, { leg: s.leg })}</div></div>
    <div class="r"><p class="note" aria-live="polite">You have two tries.</p><button class="link giveup">Show me</button><div class="pfb" aria-live="polite"></div></div></div>`;
  const pin = $('.pin', host), note = $('.note', host), c = { x: 50, y: 50 }; let tries = 0, over = false, cross = null;
  const put = (cls, x, y, w, h) => { const e = document.createElement('i'); e.className = cls; e.style.left = x + '%'; e.style.top = y + '%'; if (w) { e.style.width = 2 * w + '%'; e.style.height = 2 * h + '%'; } pin.append(e); return e; };
  const end = ok => { over = true; cross?.remove(); s.at.forEach(a => put('ring', ...a)); note.remove(); $('.giveup', host).remove(); pin.removeAttribute('tabindex'); o.done(ok, ok && tries === 1, $('.pfb', host)); };
  const choose = (x, y) => { if (over) return; tries++; const ok = inside(s, x, y); put('mark ' + (ok ? 'yes' : 'no'), x, y); if (ok || tries > 1) end(ok); else note.textContent = 'Not there. You have one more try.'; };
  pin.onclick = e => { const r = pin.getBoundingClientRect(); choose(100 * (e.clientX - r.left) / r.width, 100 * (e.clientY - r.top) / r.height); };
  pin.onkeydown = e => {
    const d = { ArrowLeft: [-3, 0], ArrowRight: [3, 0], ArrowUp: [0, -3], ArrowDown: [0, 3] }[e.key];
    if (d && !over) { e.preventDefault(); c.x = Math.max(0, Math.min(100, c.x + d[0])); c.y = Math.max(0, Math.min(100, c.y + d[1])); cross = cross || put('cross', c.x, c.y); cross.style.left = c.x + '%'; cross.style.top = c.y + '%'; }
    else if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); choose(c.x, c.y); }
  };
  $('.giveup', host).onclick = () => { tries = 2; end(false); };
}
const best = (k, v) => { S.best[k] = Math.max(S.best[k] || 0, v); };
function point() {
  const set = shuffle(SPOTS, rnd()).slice(0, 8), res = []; let i = 0;
  const turn = () => {
    const s = set[i];
    show(`<h1>Point to it</h1>${dots(8, i, res)}<div id="host"></div>`);
    pointAt($('#host'), s, { done: (ok, one, fb) => {
      res[i] = +one; S.pts += one ? 3 : ok ? 1 : 0; i++; save();
      fb.innerHTML = `<div class="fb"><h3 class="${ok ? 'yes' : 'no'}">${one ? 'Found at once' : ok ? 'Found on the second try' : 'Not this time: it is in the ring'}</h3><p>${s.why}</p><div class="row"><button class="go" id="next">${i < 8 ? 'Next drawing' : 'See the result'}</button><button class="link" data-card="${s.card}">Handbook p. ${s.p}</button></div></div>`;
      $('#next').onclick = i < 8 ? () => { turn(); scrollTo(0, 0); } : end; $('#next').focus({ preventScroll: true }); fb.scrollIntoView({ block: 'nearest' });
    } });
  };
  const end = () => { const n = res.filter(Boolean).length; best('point', n); active(); const m = milestones(), miss = [...new Set(set.filter((_, j) => !res[j]).map(s => s.card))]; show(`<h1>${n} of 8 found at once</h1>${newMiles(m)}${miss.length ? `<h2>Look at these again</h2><div class="grid" style="margin-bottom:24px">${miss.map(c => cardTile(by(CARDS, c))).join('')}</div>` : '<p>You looked in the right place every time.</p>'}<div class="row"><button class="go" id="again">Eight more drawings</button><a class="btn" href="#drills">All drills</a></div>`); $('#again').onclick = point; scrollTo(0, 0); };
  turn();
}

/* ---------- code it or not ---------- */
function rules() {
  const A = { code: ['Code it', 'It gets its own code.'], note: ['Describe only', 'Mention it, but give it no code of its own.'], out: ['Leave out', 'It does not count as a case in surveillance.'] };
  const set = shuffle(RULES, rnd()).slice(0, 10), res = []; let i = 0;
  const turn = () => {
    const r = set[i];
    show(`<h1>Code it or not?</h1>${dots(10, i, res)}<p class="ctx"><b>${r.c}</b></p><p class="finding">${r.f}</p><div class="opts three" id="tri">${Object.entries(A).map(([k, v]) => `<button class="opt" data-v="${k}"><span><strong>${v[0]}</strong><br><span class="small">${v[1]}</span></span></button>`).join('')}</div><div id="fb" aria-live="polite"></div>`);
    $$('#tri .opt').forEach(b => b.onclick = () => {
      const ok = b.dataset.v === r.a; res[i] = +ok; if (ok) S.pts += 2; i++; save();
      $$('#tri .opt').forEach(x => { x.disabled = true; if (x.dataset.v === r.a) x.classList.add('yes'); else if (x === b) x.classList.add('no'); });
      $('#fb').innerHTML = `<div class="fb"><h3 class="${ok ? 'yes' : 'no'}">${ok ? 'Right' : 'Not this time'}: ${low(A[r.a][0])}</h3><p>${r.why} <span class="dim">Handbook p. ${r.p}</span></p><button class="go" id="next">${i < 10 ? 'Next finding' : 'See the result'}</button></div>`;
      $('#next').onclick = i < 10 ? turn : end; $('#next').focus({ preventScroll: true }); $('#fb').scrollIntoView({ block: 'nearest' });
    });
  };
  const end = () => { const n = res.filter(Boolean).length; best('rule', n); active(); const m = milestones(), miss = set.filter((_, j) => !res[j]); show(`<h1>${n} of 10 handled correctly</h1>${newMiles(m)}${miss.length ? `<h2>To remember</h2><ul>${miss.map(r => `<li><strong>${r.c}: ${low(r.f)}.</strong> ${r.why} (p. ${r.p})</li>`).join('')}</ul>` : '<p>Nothing double-coded and nothing missed.</p>'}<div class="row"><button class="go" id="again">Ten more</button><a class="btn" href="#drills">All drills</a></div>`); $('#again').onclick = rules; scrollTo(0, 0); };
  turn();
}

/* ---------- syndrome match ---------- */
function match() {
  const set = shuffle(MATCH, rnd()).slice(0, 6), L = shuffle(set, rnd()), R = shuffle(set, rnd()), bad = new Set(); let a = null, b = null, left = 6;
  show(`<h1>Syndrome match</h1><p>Tap a name, then the findings that belong to it.</p><div class="match" id="mt"><div>${L.map(x => `<button class="opt" aria-pressed="false" data-s="l" data-i="${set.indexOf(x)}"><strong>${x[0]}</strong></button>`).join('')}</div><div>${R.map(x => `<button class="opt" aria-pressed="false" data-s="r" data-i="${set.indexOf(x)}"><span>${x[1]}</span></button>`).join('')}</div></div><p id="msg" class="note" aria-live="polite">Six pairs to find.</p>`);
  const mark = () => $$('#mt .opt').forEach(x => x.setAttribute('aria-pressed', x === a || x === b));
  $$('#mt .opt').forEach(x => x.onclick = () => {
    $$('#mt .no').forEach(y => y.classList.remove('no'));
    if (x.dataset.s === 'l') a = a === x ? null : x; else b = b === x ? null : x;
    if (a && b) {
      const s = set[+a.dataset.i];
      if (a.dataset.i === b.dataset.i) { [a, b].forEach(y => { y.disabled = true; y.classList.add('yes'); }); if (!bad.has(s)) S.pts += 2; left--; $('#msg').textContent = `${s[0]}: right. ${left ? left + ' to go.' : ''}`; }
      else { bad.add(s); [a, b].forEach(y => y.classList.add('no')); $('#msg').textContent = `Those do not belong together. ${s[0]} has other findings.`; }
      a = b = null; save();
    }
    mark(); if (!left) end();
  });
  const end = () => { const n = 6 - bad.size; best('match', n); active(); const m = milestones(); $('#msg').outerHTML = `<div class="fb" id="res" style="margin-top:16px"><h3 class="yes" tabindex="-1">All matched, ${n} of 6 without a mistake</h3>${newMiles(m)}<ul>${set.map(x => `<li><strong>${x[0]}:</strong> ${low(x[1])} (p. ${x[2]})</li>`).join('')}</ul><div class="row"><button class="go" id="again">Six more</button><a class="btn" href="#drills">All drills</a></div></div>`; $('#again').onclick = () => { match(); scrollTo(0, 0); }; $('#res h3').focus({ preventScroll: true }); $('#res').scrollIntoView({ block: 'nearest' }); };
}

/* ---------- clue by clue ---------- */
function clue() {
  const N = 5, set = shuffle(CLUES, rnd()).slice(0, N), log = []; let i = 0, sum = 0;
  const turn = () => {
    const M = set[i], opts = shuffle(M.o, rnd()); let n = 1;
    show(`<div class="row" style="justify-content:space-between"><h1>Clue by clue</h1><p class="tot"><b>${sum}</b> points</p></div>${dots(N, i, log.map(x => +(x[1] > 0)))}<div class="mystery"><div><p class="ctx"><b>Mystery ${i + 1} of ${N}</b> Which condition is this?</p><ol class="clues" id="cl" aria-live="polite"></ol></div><div><p class="worth" id="wo"></p><div class="opts" id="op">${opts.map(x => `<button class="opt" data-x="${x}"><span>${x}</span><span class="tag"></span></button>`).join('')}</div><button id="more">Show the next clue</button><div id="fb" aria-live="polite"></div></div></div>`);
    const draw = () => { $('#cl').innerHTML = M.c.map((c, j) => j < n ? `<li class="${j === n - 1 ? 'new' : ''}">${c}</li>` : `<li class="shut"><span class="vh">Hidden clue</span></li>`).join(''); $('#wo').innerHTML = `Worth <b>${6 - n}</b> ${n === 5 ? 'point' : 'points'} now`; if (n === 5) $('#more')?.remove(); };
    const finish = pts => {
      sum += pts; S.pts += pts * 2; log.push([M.a, pts, M.card]); if (pts >= 4) S.miles.clue = 1; n = 5; draw(); $('#more')?.remove(); $('#wo').remove(); i++; save();
      $$('#op .opt').forEach(b => { b.disabled = true; if (b.dataset.x === M.a) { b.classList.add('yes'); $('.tag', b).textContent = pts ? 'Correct' : 'Answer'; } });
      $('#fb').innerHTML = `<div class="fb"><h3 class="${pts ? 'yes' : 'no'}">${pts ? `${M.a}: ${pts} ${pts === 1 ? 'point' : 'points'}` : `Not this time: ${M.a}`}</h3><p>${pts >= 4 ? 'You saw it early.' : pts ? 'The later clues are the ones to look for first next time.' : 'Read the last clue again: it is the one that decides.'}</p><div class="row"><button class="go" id="next">${i < N ? 'Next mystery' : 'See the result'}</button><button class="link" data-card="${M.card}">Handbook card</button></div></div>`;
      $('#next').onclick = i < N ? () => { turn(); scrollTo(0, 0); } : end; $('#next').focus({ preventScroll: true }); $('#fb').scrollIntoView({ block: 'nearest' });
    };
    if ($('#more')) $('#more').onclick = () => { n++; draw(); };
    $$('#op .opt').forEach(b => b.onclick = () => {
      if (b.dataset.x === M.a) return finish(6 - n);
      b.disabled = true; b.classList.add('no'); $('.tag', b).textContent = 'Not this';
      if (n === 5) return finish(0); n++; draw();
    });
    draw();
  };
  const end = () => { best('clue', sum); active(); const m = milestones(); show(`<h1>${sum} of ${N * 5} points</h1>${newMiles(m)}<p>${sum >= 18 ? 'You name conditions from the earliest signs.' : sum >= 10 ? 'You get there. Try to commit one clue sooner.' : 'Open the cards below, then try five more.'}</p><div class="grid" style="margin-bottom:24px">${log.map(x => { const c = by(CARDS, x[2]); return `<button class="tile" data-card="${x[2]}"><span class="th">${thumb({ img: c.img[0], limb: c.limb }) || img('head-typical')}</span><span><strong>${x[0]}</strong><small>${x[1]} of 5 points</small></span></button>`; }).join('')}</div><div class="row"><button class="go" id="again">Five more</button><a class="btn" href="#drills">All drills</a></div>`); $('#again').onclick = clue; scrollTo(0, 0); };
  turn();
}

/* cases */
const caseTile = c => `<a class="tile" href="#case-${c.id}"><span class="th">${c.cover ? img(c.cover) : c.coverLimb ? limb(c.coverLimb, { plain: true }) : thumb(c) || img('head-typical')}</span><span><strong>${c.t}</strong><small>${S.cases[c.id] != null ? `Report quality ${S.cases[c.id]}%` : by(UNITS, c.u).n}</small></span></a>`;
function cases() {
  const d = CASES.filter(c => S.cases[c.id] != null);
  show(`<h1>Case files</h1><p>Work out what you are looking at, then build a report that a central reviewer could confirm. Each file takes about four minutes. All cases are fictional.</p>${d.length ? `<p class="dim">${d.length} of ${CASES.length} reviewed</p>` : ''}<div class="grid">${CASES.map(caseTile).join('')}</div>`);
}
function playCase(id) {
  const C = by(CASES, id); if (!C) return cases(); const seed = rnd(), late = C.cover || C.coverLimb, pic = C.img ? plate(C.img, 'Drawing of the finding in this case') : C.limb ? limb(C.limb) : ''; let i = 0, ok = 0;
  show(`<div class="case"><aside><h1>${C.t}</h1><div id="cpic">${late ? '' : pic}</div><p style="margin-top:16px">${C.s}</p></aside><div id="flow"></div></div>`);
  const flow = $('#flow');
  const step = () => {
    const s = C.steps[i], k = s.k || 1, opts = shuffle(s.opts, seed + i), sel = new Set(), el = document.createElement('section'); el.className = 'step'; flow.append(el);
    el.innerHTML = `<p class="stem">${s.ask}</p>${k > 1 ? '<p class="dim">Select all that apply.</p>' : ''}<div class="opts">${opts.map((x, j) => `<button class="opt" aria-pressed="false" data-j="${j}"><span>${x}</span><span class="tag"></span></button>`).join('')}</div>${k > 1 ? '<button class="go chk1" disabled>Check</button>' : ''}<div class="f" aria-live="polite"></div>`;
    const done = () => {
      const right = opts.every((x, j) => (s.opts.indexOf(x) < k) === sel.has(j)); if (right) ok++;
      $$('.opt', el).forEach((b, j) => { const g = s.opts.indexOf(opts[j]) < k, z = sel.has(j); b.disabled = true; if (g) b.classList.add('yes'); else if (z) b.classList.add('no'); $('.tag', b).textContent = g ? (z ? 'Correct' : k > 1 ? 'Missed' : 'Answer') : z ? 'Not this' : ''; });
      $('.chk1', el)?.remove(); i++;
      $('.f', el).innerHTML = `<div class="fb"><h3 class="${right ? 'yes' : 'no'}">${right ? 'Right' : 'Not this time'}</h3><p>${s.why}</p><button class="go">${i < C.steps.length ? 'Continue' : 'Build the report'}</button></div>`;
      const n = $('.f .go', el); n.onclick = () => { n.remove(); i < C.steps.length ? step() : report(); }; n.focus({ preventScroll: true }); $('.f', el).scrollIntoView({ block: 'nearest' });
    };
    $$('.opt', el).forEach(b => b.onclick = () => { const j = +b.dataset.j; if (k === 1) { sel.add(j); return done(); } sel.has(j) ? sel.delete(j) : sel.add(j); b.setAttribute('aria-pressed', sel.has(j)); $('.chk1', el).disabled = !sel.size; });
    if (k > 1) $('.chk1', el).onclick = done;
    if (i) el.scrollIntoView({ block: 'start' });
  };
  const report = () => {
    $('#cpic').innerHTML = pic;
    const its = shuffle(C.report, seed + 'r'), el = document.createElement('section'); el.className = 'step'; flow.append(el);
    el.innerHTML = `<h2>Build the report</h2><p>Tick what the report needs. Leave out what would mislead the reviewer.</p><div class="opts">${its.map((r, j) => `<label class="tick"><input type="checkbox" id="r${j}"><span>${r[0]}</span></label>`).join('')}</div><button class="go" id="file">Send to reviewer</button><div id="res" aria-live="polite"></div>`;
    $('#file').onclick = () => {
      let good = 0; $$('.tick', el).forEach((l, j) => { const on = $('input', l).checked, r = its[j], right = on === !!r[1]; if (right) good++; $('input', l).disabled = true; l.classList.add(right ? 'yes' : 'no'); const n = !right ? (r[1] ? 'Missing from your report' : 'Should be left out. ' + r[2]) : (!r[1] ? 'Rightly left out. ' + r[2] : ''); if (n) $('span', l).insertAdjacentHTML('beforeend', `<small>${n}</small>`); });
      const q = Math.round(50 * ok / C.steps.length + 50 * good / its.length), was = S.cases[id] || 0; S.pts += Math.max(0, Math.round((q - was) / 2)); S.cases[id] = Math.max(was, q); if (good === its.length) S.miles.report = 1; active(); const m = milestones();
      $('#file').remove(); $('#res').innerHTML = `<div class="fb"><p class="big">${q}%</p><h3>Report quality</h3><p>${ok} of ${C.steps.length} decisions and ${good} of ${its.length} report items were right. ${q === 100 ? 'The reviewer can confirm this case without calling you back.' : q >= 75 ? 'The reviewer can probably confirm this case, with a question or two.' : 'The reviewer would have to call you back before confirming this case.'}</p>${newMiles(m)}<div class="row"><a class="btn go" href="#cases">More cases</a><button id="again">Try again</button><button class="link" data-card="${C.card}">Handbook pp. ${C.p}</button></div></div>`;
      $('#again').onclick = () => { playCase(id); scrollTo(0, 0); }; $('#res').scrollIntoView({ block: 'nearest' });
    };
    el.scrollIntoView({ block: 'start' });
  };
  step();
}

/* progress */
function progress() {
  const r = rank(), c = S.cal, sn = c.sr + c.sw, un = c.ur + c.uw, sp = pct(c.sr, sn), up = pct(c.ur, un);
  const weak = CARDS.map(k => ({ k, w: QUESTIONS.filter(x => x.card === k.id && S.seen[x.id] && box(x.id) === 0).length })).filter(x => x.w).sort((a, b) => b.w - a.w).slice(0, 6);
  const say = sn < 10 ? 'Answer at least ten questions with “I’m sure” to see whether your confidence can be trusted.' : sp >= 90 ? 'When you say you are sure, you are nearly always right.' : sp >= 75 ? 'You are sometimes sure and wrong. Pause on look-alikes before you commit.' : 'You are often sure and wrong. Those are the errors that end up in a registry, so look the finding up first.';
  const bar = (l, p, n) => `<div class="bar"><span>${l}</span><strong>${n ? p + '% right' : 'No answers yet'}</strong><div class="fill"><b style="width:0"></b><b style="width:${p}%"></b></div></div>`;
  show(`<h1>${r.n}</h1><p>${S.pts} points${r.next ? `. ${r.next[0] - S.pts} more to reach ${r.next[1]}` : ''}. Ranks mark your progress. They are not a qualification.</p>
  <div class="two" style="margin-block:28px 36px"><section><h2>This week</h2><ul class="week">${weekDays().map(d => `<li class="${S.days[d.k] ? 'on' : ''} ${d.now ? 'now' : ''}"><b></b>${d.l}</li>`).join('')}</ul><p class="dim">${weekCount()} of 3 practice days. Three spread-out days beat one long session.</p></section>
  <section><h2>Can you trust your confidence?</h2>${bar('“I’m sure”', sp, sn)}${bar('“I think so”', up, un)}<p class="dim">${say}</p></section></div>
  ${weak.length ? `<h2>Worth another look</h2><div class="grid" style="margin-bottom:36px">${weak.map(x => cardTile(x.k)).join('')}</div>` : ''}
  <h2>Milestones</h2><ul class="mile">${MILES.map(m => `<li class="${S.miles['_' + m[0]] ? 'got' : ''}"><strong>${m[1]}</strong><span class="small">${S.miles['_' + m[0]] ? 'Reached. ' : ''}${m[2]}</span></li>`).join('')}</ul>
  <h2 style="margin-top:36px">Move or back up progress</h2><p>Progress is kept in this browser only. Copy the code to carry it to another device.</p><textarea id="bk" rows="3" aria-label="Progress code" placeholder="Paste a progress code here to restore it"></textarea><div class="row" style="margin-top:12px"><button id="cp">Copy my code</button><button id="rs">Restore from code</button><button id="wipe" class="link">Reset all</button></div><p id="msg" aria-live="polite" style="margin-top:12px"></p>`);
  const msg = t => { $('#msg').textContent = t; };
  $('#cp').onclick = async () => { const t = btoa(unescape(encodeURIComponent(JSON.stringify(S)))); $('#bk').value = t; try { await navigator.clipboard.writeText(t); msg('Code copied.'); } catch (e) { $('#bk').select(); msg('Copying was blocked. Select the code above and copy it.'); } };
  $('#rs').onclick = () => { let d = null; try { d = clean(JSON.parse(decodeURIComponent(escape(atob($('#bk').value.trim()))))); } catch (e) { d = null; } if (!d) return msg('That code is not complete. Copy it again from the other device.'); S = sane(d); save(); progress(); $('#msg').textContent = 'Progress restored.'; };
  $('#wipe').onclick = () => askReset(() => { progress(); msg('Everything has been reset.'); $('#wipe').focus(); });
}
/* a pasted code is outside data: keep only known keys and plain numbers */
function sane(d) {
  const f = fresh(), num = x => Number.isFinite(+x) ? Math.max(0, Math.round(+x)) : 0;
  f.pts = num(d.pts); f.limb = Math.min(8, num(d.limb)); f.code = Math.min(10, num(d.code));
  for (const [k, m] of [['point', 8], ['rule', 10], ['match', 6], ['clue', 25]]) if (d.best?.[k]) f.best[k] = Math.min(m, num(d.best[k]));
  QUESTIONS.forEach(x => { const r = d.seen[x.id]; if (r) f.seen[x.id] = { b: Math.min(5, num(r.b)), d: num(r.d), w: num(r.w) }; });
  for (const k in f.cal) f.cal[k] = num(d.cal?.[k]);
  PAIRS.forEach(p => { if (d.pairs?.[p.id] != null) f.pairs[p.id] = Math.min(100, num(d.pairs[p.id])); }); CASES.forEach(p => { if (d.cases?.[p.id] != null) f.cases[p.id] = Math.min(100, num(d.cases[p.id])); });
  for (const k in d.days || {}) if (/^\d{4}-\d\d-\d\d$/.test(k)) f.days[k] = num(d.days[k]);
  ['round', 'report', 'clue', ...MILES.map(m => '_' + m[0])].forEach(k => { if (d.miles?.[k]) f.miles[k] = 1; });
  return f;
}

/* group mode for workshops */
function group() {
  const G = S.group; if (G) return G.i < G.qs.length ? groupQ(G) : groupEnd(G);
  show(`<h1>Group quiz</h1><p>For a workshop or a ward meeting. Project the question, let teams discuss it, reveal the answer, then give points for the answer and the reasoning. Individual progress is not affected.</p>
  <div class="two"><section><h2>Units</h2><div class="opts">${UNITS.map((u, i) => `<label class="tick"><input type="checkbox" id="g-${u.id}" ${i < 4 ? 'checked' : ''}><span>${u.n}</span></label>`).join('')}</div></section>
  <section><h2>Teams</h2>${[1, 2, 3, 4].map(i => `<label for="team${i}">Team ${i}${i > 2 ? ' (optional)' : ''}</label><input id="team${i}" maxlength="24" value="${i < 3 ? 'Team ' + i : ''}" style="margin:4px 0 14px" autocomplete="off">`).join('')}<label for="gn">Questions</label><input id="gn" type="number" min="3" max="30" value="10" style="margin:4px 0 20px"><button class="go" id="gs">Start the quiz</button><p id="msg" aria-live="polite" style="margin-top:12px"></p></section></div>`);
  $('#gs').onclick = () => {
    const us = UNITS.filter(u => $('#g-' + u.id).checked).map(u => u.id), ts = [1, 2, 3, 4].map(i => $('#team' + i).value.trim()).filter(Boolean), n = Math.max(3, Math.min(30, +$('#gn').value || 10));
    if (!us.length || !ts.length) { $('#msg').textContent = !us.length ? 'Tick at least one unit.' : 'Name at least one team.'; return; }
    S.group = { qs: shuffle(QUESTIONS.filter(x => us.includes(x.u)), rnd()).slice(0, n).map(x => x.id), i: 0, seed: rnd(), teams: ts.map(t => ({ n: t, p: 0 })) }; save(); group(); scrollTo(0, 0);
  };
}
const teamRows = G => G.teams.map((t, j) => `<div class="team"><span>${esc(t.n)}</span><b>${t.p}</b><span class="row" style="flex-wrap:nowrap;gap:6px"><button data-t="${j}" data-d="-1" aria-label="Take a point from ${esc(t.n)}">−1</button><button data-t="${j}" data-d="1" aria-label="Give a point to ${esc(t.n)}">+1</button></span></div>`).join('');
function groupQ(G) {
  const Q = by(QUESTIONS, G.qs[G.i]);
  show(`<div class="stage"><div class="row" style="justify-content:space-between"><h2>Question ${G.i + 1} of ${G.qs.length}</h2><button class="link" id="stop">End quiz</button></div><div id="host"></div><div id="ctl" style="margin-block:16px"><button class="go" id="rev">Reveal the answer</button></div><div id="teams">${teamRows(G)}</div></div>`);
  const a = ask($('#host'), Q, { seed: G.seed + G.i, plain: true });
  $('#rev').onclick = () => { a.reveal(); a.fb.innerHTML = `<div class="fb"><p style="font-size:20px">${Q.why}</p><button class="link" data-card="${Q.card}">Handbook p. ${Q.p}</button></div>`; $('#ctl').innerHTML = `<button class="go" id="nx">${G.i + 1 < G.qs.length ? 'Next question' : 'Final scores'}</button>`; $('#nx').onclick = () => { G.i++; save(); group(); scrollTo(0, 0); }; };
  $('#stop').onclick = () => { G.i = G.qs.length; save(); group(); };
  $('#teams').onclick = e => { const b = e.target.closest('[data-t]'); if (!b) return; const t = G.teams[+b.dataset.t]; t.p = Math.max(0, t.p + +b.dataset.d); save(); const s = `[data-t="${b.dataset.t}"][data-d="${b.dataset.d}"]`; $('#teams').innerHTML = teamRows(G); $(s).focus(); };
}
function groupEnd(G) {
  const m = Math.max(1, ...G.teams.map(t => t.p));
  show(`<h1>Final scores</h1><div style="max-width:640px;margin-bottom:24px">${[...G.teams].sort((a, b) => b.p - a.p).map(t => `<div class="bar"><span>${esc(t.n)}</span><strong>${t.p}</strong><div class="fill"><b style="width:0"></b><b style="width:${pct(t.p, m)}%"></b></div></div>`).join('')}</div><button class="go" id="new">New quiz</button>`);
  $('#new').onclick = () => { S.group = null; save(); group(); };
}

/* ---------- routing ---------- */
const VIEWS = { welcome, home, round, cases, drills, handbook, progress, group, limb: limbIntro, codes, point, rules, match, clue };
function route() {
  clearInterval(tick); if (dlg.open) dlg.close();
  const h = location.hash.slice(1) || 'welcome', m = h.match(/^(unit|card|pair|case)-(.+)$/);
  if (m) ({ unit, card, pair, case: playCase })[m[1]](m[2]); else (VIEWS[h] || welcome)();
  const top = m ? { unit: 'home', card: 'handbook', pair: 'drills', case: 'cases' }[m[1]] : { round: 'home', limb: 'drills', codes: 'drills', point: 'drills', rules: 'drills', match: 'drills', clue: 'drills' }[h] || h;
  $$('nav a').forEach(a => a.getAttribute('href') === '#' + top ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
  scrollTo(0, 0);
}
addEventListener('hashchange', () => { route(); app.focus({ preventScroll: true }); });
const start = d => { const c = clean(d); if (c) S = c; route(); };
const hot = window.claude?.hot;
hot?.snapshot?.(() => S);
hot?.ready ? hot.ready(start) : start(hot?.data);
}
