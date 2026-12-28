const $ = id => document.getElementById(id), show = (id, on) => { $(id).hidden = !on; };
const esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const pick = a => a[Math.random() * a.length | 0], clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const shuffle = a => { a = [...a]; for (let i = a.length; i-- > 1;) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };

/* ---------- saved game: this browser first, then the artifact's private storage ---------- */
const KEY = 'woordenkat-1';
const fresh = () => ({ v: 1, n: 0, xp: 0, lvl: 1, coins: 15, max: 5, fish: 1, bril: 2, gold: 0, band: 0, extra: 0, prog: REGIONS.map(() => 0), w: {}, vol: 70, sfx: true, fast: false, skin: 'zwart', skins: ['zwart'], acc: [], wear: {}, texts: {} });
let S = fresh(), save = null, saveT;
const adopt = d => { S = Object.assign(fresh(), JSON.parse(JSON.stringify(d))); if (d.vol == null && d.music === false) S.vol = 0; delete S.music; S.max = 5; if (S.extra) { S.coins += 60 * S.extra; S.extra = 0; } // always 5 hearts; extra hearts bought earlier are refunded
  S.prog = REGIONS.map((r, i) => (d.prog || [])[i] || 0); };
try { const d = JSON.parse(localStorage.getItem(KEY)); if (d) adopt(d); } catch (e) {}
function keep() {
  S.n++;
  try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {}
  clearTimeout(saveT); saveT = setTimeout(() => save && save(), 1500);
}
(async () => {
  if (!window.claude || !claude.use) return;
  try {
    const [db, user] = await Promise.all([claude.use('db'), claude.use('user')]);
    if (!db || !user) return;
    const id = await user.id(); if (!id) return;
    const doc = db.doc('data/users/' + id + '/save'), snap = await doc.get();
    if (snap.metadata && snap.metadata.fromCache && !snap.exists) return;
    const d = snap.exists ? snap.data() : null;
    if (d && d.n > S.n) { const idle = !B; if (idle) { adopt(d); Sound.volume(S.vol); Sound.sfx(S.sfx); if (view === 'map') openMap(); if (view === 'title') { titleText(); noteBtn($('tNote')); } } else return; }
    let busy = false, again = false;
    save = async () => { if (busy) { again = true; return; } busy = true; try { await doc.set(JSON.parse(JSON.stringify(S))); } catch (e) {} busy = false; if (again) { again = false; save(); } };
    if (S.n && (!d || S.n > d.n)) save();
  } catch (e) {}
})();

/* ---------- speech ---------- */
let voice = null, nlVoice = null;
if (window.claude && claude.use) claude.use('tts').then(t => { voice = t; }).catch(() => {});
const findNl = () => { try { nlVoice = speechSynthesis.getVoices().find(v => /^nl/i.test(v.lang)) || null; } catch (e) {} };
findNl(); try { speechSynthesis.addEventListener('voiceschanged', findNl); } catch (e) {}
async function say(text) {
  Sound.duck(true);
  try {
    if (voice) await voice.speak(text, { language: 'nl', rate: .9 });
    else await new Promise((ok, no) => { const u = new SpeechSynthesisUtterance(text); u.lang = 'nl-NL'; u.voice = nlVoice; u.rate = .9; u.onend = ok; u.onerror = no; speechSynthesis.cancel(); speechSynthesis.speak(u); });
  } catch (e) {}
  Sound.duck(false);
}
const hush = () => { try { voice ? voice.stop() : speechSynthesis.cancel(); } catch (e) {} };

/* ---------- drawing area ---------- */
const cv = $('cv'), out = cv.getContext('2d');
let low = mk(10, 10), g = low.getContext('2d'), W = 0, H = 0, P = 3, LW = 0, LH = 0, GY = 0;
// cats.png: one row per skin, in this order; 12 idle frames, then 6 running frames
const SKINS = [
  { k: 'zwart', n: 'Zwart-wit', p: 0 }, { k: 'rood', n: 'Rode kater', p: 40 }, { k: 'grijs', n: 'Grijze kat', p: 40 }, { k: 'sneeuw', n: 'Sneeuwkat', p: 60 }, { k: 'siam', n: 'Siamees', p: 80 },
  { k: 'lapjes', n: 'Lapjeskat', p: 100 }, { k: 'oranje', n: 'Oranjekat', p: 150 }, { k: 'ninja', n: 'Ninjakat', p: 180 }, { k: 'spook', n: 'Spookkat', p: 220 }, { k: 'goud', n: 'Gouden kat', p: 300 }
];
const cats = new Image(); cats.src = 'cats.png';
function drawCat(c, x, y, t, run, flash, skin = S.skin, wear = S.wear) {
  const row = Math.max(0, SKINS.findIndex(s => s.k === skin)), ride = wear.ride; if (!cats.complete || !cats.naturalWidth) return;
  const go = run && !ride, n = go ? 6 : 12, f = (go ? 12 : 0) + (calm ? 0 : Math.floor(t * (go ? 12 : 8)) % n); // on a board or in a box he doesn't run
  x = Math.round(x); y = Math.round(y - 48); const y0 = y, cat = (a, b, w, h) => c.drawImage(cats, f * 48 + a, row * 48 + b, w, h, x + a, y + b, w, h);
  if (flash) c.globalAlpha = .35;
  if (ride === 'doos' && run && !calm) y = Math.round(y - Math.abs(Math.sin(t * 9)) * 5);
  const base = y; if (ride === 'skateboard') { WEAR.skateboard(c, x, y0, t); y -= 7; }
  cat(0, 0, 48, 48);
  const [hx, hy] = HEAD[f];
  if (wear.neck) { WEAR[wear.neck](c, x + hx, y + hy); if (wear.neck === 'bloem') cat(hx, hy, 12, 12); }
  if (wear.eyes) WEAR[wear.eyes](c, x + hx, y + hy);
  if (wear.head) WEAR[wear.head](c, x + hx, y + hy);
  if (ride === 'doos') WEAR.doos(c, x, base);
  c.globalAlpha = 1;
}
function resize() {
  document.documentElement.style.setProperty('--z', clamp($('probe').offsetHeight / 100, 1, 2)); // phones can enlarge all text; the title must still fit
  W = innerWidth; H = innerHeight; P = clamp(Math.round(Math.min(W / 120, H / 190)), 2, 6);
  LW = Math.ceil(W / P); LH = Math.ceil(H / P); GY = Math.round((H - 72) / P) - 12;
  low = mk(LW, LH); g = low.getContext('2d'); cv.width = LW * P; cv.height = LH * P; cv.style.width = LW * P + 'px'; cv.style.height = LH * P + 'px';
  if (B && B.bubs.length) placeBubbles(); if (view === 'map') paintMap();
}
addEventListener('resize', resize);

/* ---------- screens ---------- */
let view = 'title', B = null, cam = 0, clock = 0;
function go(v) {
  volume(false);
  view = v;
  show('title', v === 'title'); show('map', v === 'map'); show('page', v === 'page'); show('fight', v === 'fight'); show('hud', v === 'fight');
  if (v !== 'fight') { show('sheet', false); B = null; }
}
function toast(s) { $('toast').textContent = s; clearTimeout(toast.t); toast.t = setTimeout(() => { $('toast').textContent = ''; }, 1300); }
const need = l => 50 + (l - 1) * 30;
const open = r => r === 0 || S.prog[r - 1] >= 3;
const known = q => (S.w[q.id] || [0])[0], seen = q => !!S.w[q.id];
const weak = () => ALLQ.filter(q => seen(q) && known(q) < 2);
function titleText() { $('bStart').textContent = S.n ? 'Verder spelen' : 'Start'; }
function noteBtn(b) { b.innerHTML = icon('note', 2.5); b.classList.toggle('off', !S.vol); }
const slider = id => `<label class="vol" for="${id}"><span>Muziek</span><output id="${id}O">${S.vol}%</output><input type="range" id="${id}" min="0" max="100" step="5" value="${S.vol}"></label>`;
function bindSlider(id) {
  const e = $(id); e.oninput = () => { Sound.init(); S.vol = +e.value; Sound.volume(S.vol); $(id + 'O').textContent = S.vol + '%'; ['bNote', 'mNote', 'tNote'].forEach(n => $(n) && noteBtn($(n))); }; e.onchange = keep;
}
function volume(on = $('vol').hidden) {
  show('vol', on); ['bNote', 'mNote', 'tNote'].forEach(n => $(n) && $(n).setAttribute('aria-expanded', on)); if (!on) return;
  $('vol').innerHTML = slider('vR') + `<div class="acts"><button id="vS" aria-pressed="${S.sfx}">Effecten ${S.sfx ? 'aan' : 'uit'}</button><button class="go" id="vX">Klaar</button></div>`;
  bindSlider('vR'); $('vX').onclick = () => { Sound.fx('click'); volume(false); };
  $('vS').onclick = () => { S.sfx = !S.sfx; Sound.sfx(S.sfx); Sound.fx('click'); keep(); $('vS').textContent = 'Effecten ' + (S.sfx ? 'aan' : 'uit'); $('vS').setAttribute('aria-pressed', S.sfx); };
}

function openMap() {
  go('map'); Sound.play('map');
  const cur = Math.max(0, S.prog.findIndex(p => p < 3)), wn = ALLQ.filter(q => known(q) >= 2).length;
  $('map').innerHTML = `<div class="top"><h2>Kaart</h2><button class="go" id="mText">Teksten</button><button id="mNote" aria-label="Volume" aria-expanded="false"></button></div>
  <div class="info"><span>Niveau ${S.lvl}</span><span>${S.xp} van ${need(S.lvl)} xp</span><span>${icon('coin', 2)} ${S.coins}</span><span>${wn} van ${ALLQ.length} woorden geleerd</span></div>
  ${REGIONS.map((r, i) => `<button class="land" data-r="${i}" ${open(i) ? '' : 'disabled'}><canvas></canvas>
    <span class="tag box">${r.name}<small>${open(i) ? r.theme : 'Versla eerst ' + FOES[REGIONS[i - 1].foes[2]].name}</small></span>
    <span class="stars" role="img" aria-label="${S.prog[i]} van 3 gevechten gewonnen">${open(i) ? [0, 1, 2].map(k => icon(S.prog[i] > k ? 'star' : 'star0', 3)).join('') : icon('lock', 3)}</span></button>`).join('')}
  <div class="foot"><button id="mTrain">${icon('gold', 3)} Oefenen</button><button id="mShop">${icon('shop', 3)} Winkel</button><button id="mBook">${icon('book', 3)} Woordenboek</button><button id="mHelp">Uitleg</button></div>`;
  $('map').dataset.cur = cur;
  noteBtn($('mNote')); $('mNote').onclick = () => volume();
  $('map').querySelectorAll('.land').forEach(b => { b.onclick = () => { Sound.fx('click'); fight(+b.dataset.r); }; });
  $('mText').onclick = () => { Sound.fx('click'); openTexts(); }; $('mShop').onclick = openShop; $('mBook').onclick = () => openBook('all'); $('mHelp').onclick = openHelp;
  $('mTrain').onclick = () => { if (weak().length < 3) return toast('Speel eerst een gevecht'); fight(pick(REGIONS.map((q, i) => i).filter(open)), true); };
  paintMap();
  const el = $('map').querySelectorAll('.land')[cur]; if (el && cur > 1) el.scrollIntoView({ block: 'center' });
}
function paintBand(i) {
  const c = $('map').querySelectorAll('.land canvas')[i]; if (!c) return;
  const w = Math.ceil(c.clientWidth / 2), h = Math.ceil(c.clientHeight / 2), gy = h - 9;
  if (c.width !== w || c.height !== h) { c.width = w; c.height = h; }
  const x = c.getContext('2d'); drawLand(x, i, w, h, gy, i * 40, clock, true);
  if (open(i)) { drawFoe(x, REGIONS[i].foes[Math.min(2, S.prog[i])], w - 58, gy - 48, false, clock); if (+$('map').dataset.cur === i) drawCat(x, w * .36, gy + 2, clock, false); }
  else { for (let y = 0; y < h; y += 2) for (let k = (y / 2) % 2; k < w; k += 2) R(x, '#8a7fb0', k, y, 1, 2); x.globalAlpha = .55; R(x, '#a79cce', 0, 0, w, h); x.globalAlpha = 1; }
}
const paintMap = () => REGIONS.forEach((r, i) => paintBand(i));

const head = t => `<div class="head"><h2>${t}</h2><button id="pBack">Terug</button></div>`;
function page(html, back = openMap) { go('page'); $('page').innerHTML = `<div>${html}</div>`; $('page').scrollTop = 0; const b = $('pBack'); if (b) b.onclick = () => { Sound.fx('click'); back(); }; }

const SHOP = [
  { k: 'fish', ic: 'fish', n: 'Haring', d: 'Geeft je 2 harten terug in een gevecht.', p: 12 },
  { k: 'bril', ic: 'bril', n: 'Leesbril', d: 'Laat twee foute bubbels verdwijnen.', p: 10 },
  { k: 'gold', ic: 'gold', n: 'Gouden bol wol', d: 'Een kritieke worp doet 3 schade in plaats van 2.', p: 90, m: 1 },
  { k: 'band', ic: 'band', n: 'Geluksbandje', d: 'Je krijgt de helft meer munten.', p: 70, m: 1 }
];
const ACC = [ // one item per slot at a time: head, eyes, neck, ride
  { k: 'pet', at: 'head', n: 'Pet', p: 40 }, { k: 'zonnebril', at: 'eyes', n: 'Zonnebril', p: 50 }, { k: 'bloem', at: 'neck', n: 'Bloemenkraag', p: 80 }, { k: 'skateboard', at: 'ride', n: 'Skateboard', p: 150 }, { k: 'doos', at: 'ride', n: 'Kartonnen doos', p: 100 },
  { k: 'strik', at: 'neck', n: 'Strikje', p: 30 }, { k: 'muts', at: 'head', n: 'Wintermuts', p: 60 }, { k: 'hartjes', at: 'eyes', n: 'Hartjesbril', p: 70 }, { k: 'koptelefoon', at: 'head', n: 'Koptelefoon', p: 90 }, { k: 'hoed', at: 'head', n: 'Tovenaarshoed', p: 120 }
];
const shopTop = tab => head('Winkel') + `<p class="lead">${icon('coin', 3)} Je hebt ${S.coins} munten.</p><div class="filters">${[['skins', 'Skins'], ['acc', 'Accessoires'], ['items', 'Spullen']].map(([k, n]) => `<button data-tab="${k}" aria-pressed="${tab === k}">${n}</button>`).join('')}</div>`;
function shopTabs() { $('page').querySelectorAll('[data-tab]').forEach(b => { b.onclick = () => { Sound.fx('click'); ({ skins: openSkins, acc: openAcc, items: openItems })[b.dataset.tab](); }; }); }
// A page of cards with a live cat on each. look(i) gives [skin, wear] for that card.
function cards(tab, list, o, keepAt) {
  const y = keepAt ? $('page').scrollTop : 0;
  page(shopTop(tab) + (o.intro || '') + '<div class="skins">' + list.map((s, i) => {
    const own = o.own(s), on = o.on(s);
    return `<div class="box skin${on ? ' on' : ''}"><canvas width="48" height="46" data-c="${i}" role="img" aria-label="${s.n}"></canvas><h3>${s.n}</h3><button data-s="${i}" class="${own ? '' : 'go'}" ${(on && !o.off) || (!own && S.coins < s.p) ? 'disabled' : ''} ${own ? '' : `aria-label="${s.n} kopen voor ${s.p} munten"`}>${on ? o.off || 'Gekozen' : own ? 'Kies' : icon('coin', 2) + ' ' + s.p}</button></div>`;
  }).join('') + '</div>');
  $('page').scrollTop = y; shopTabs();
  $('page').querySelectorAll('[data-s]').forEach(b => { b.onclick = () => {
    const s = list[b.dataset.s];
    if (o.own(s)) { Sound.fx('click'); o.pick(s, o.on(s)); }
    else { if (S.coins < s.p) return; S.coins -= s.p; o.buy(s); o.pick(s, false); Sound.fx('level'); toast(s.n + '!'); }
    keep(); o.again();
  }; });
  const cs = [...$('page').querySelectorAll('[data-c]')], me = $('me');
  const loop = () => { if (!cs[0].isConnected || view !== 'page') return;
    cs.forEach((c, i) => { const x = c.getContext('2d'), [skin, wear] = o.look(list[i]); x.clearRect(0, 0, 48, 46); drawCat(x, 0, 46, clock, o.on(list[i]), 0, skin, wear); });
    if (me) { const x = me.getContext('2d'); drawLand(x, 4, 116, 60, 54, clock * 40, clock, true); drawCat(x, 34, 57, clock, true); }
    requestAnimationFrame(loop); }; loop();
}
function openSkins(keepAt) {
  cards('skins', SKINS, { own: s => S.skins.includes(s.k), on: s => S.skin === s.k, look: s => [s.k, {}], buy: s => { S.skins = [...S.skins, s.k]; }, pick: s => { S.skin = s.k; }, again: () => openSkins(true) }, keepAt);
}
function openAcc(keepAt) {
  cards('acc', ACC, { intro: '<canvas id="me" width="116" height="60" role="img" aria-label="Zo ziet Milo er nu uit"></canvas>', off: 'Doe af', own: s => S.acc.includes(s.k), on: s => S.wear[s.at] === s.k, look: s => [S.skin, { [s.at]: s.k }],
    buy: s => { S.acc = [...S.acc, s.k]; }, pick: (s, on) => { S.wear = { ...S.wear, [s.at]: on ? '' : s.k }; }, again: () => openAcc(true) }, keepAt);
}
const openShop = () => openSkins();
function openItems() {
  page(shopTop('items') + SHOP.map((s, i) => {
    const full = s.m && S[s.k] >= s.m;
    return `<div class="box item">${icon(s.ic, 4)}<div><h3>${s.n}${s.m ? '' : ' (je hebt er ' + S[s.k] + ')'}</h3><p>${s.d}</p></div><button data-i="${i}" class="go" aria-label="${s.n} kopen voor ${s.p} munten" ${full || S.coins < s.p ? 'disabled' : ''}>${full ? 'Klaar' : icon('coin', 2) + ' ' + s.p}</button></div>`;
  }).join(''));
  $('page').querySelectorAll('[data-i]').forEach(b => { b.onclick = () => { const s = SHOP[b.dataset.i]; if (S.coins < s.p) return; S.coins -= s.p; S[s.k]++; Sound.fx('coin'); keep(); openItems(); }; }); shopTabs();
}
function openBook(f) {
  const all = ALLQ.filter(seen), list = f === 'weak' ? weak() : f === 'ok' ? all.filter(q => known(q) >= 2) : all;
  const fb = (k, t, n) => `<button data-f="${k}" aria-pressed="${f === k}">${t} (${n})</button>`;
  page(head('Woordenboek') + `<div class="filters">${fb('all', 'Alles', all.length)}${fb('weak', 'Nog oefenen', weak().length)}${fb('ok', 'Geleerd', all.length - weak().length)}</div>` +
    (list.length ? list.map(q => `<div class="box word"><h3><span>${esc(q.w[0].nl)} <em>${esc(q.w[0].en)}</em></span><span role="img" aria-label="${Math.min(3, known(q))} van 3 sterren">${[0, 1, 2].map(k => icon(known(q) > k ? 'star' : 'star0', 2)).join(' ')}</span></h3><p lang="nl">${filled(q)}</p><p><em lang="en">${esc(q.en)}</em></p></div>`).join('')
      : `<p>${f === 'weak' ? 'Niets te oefenen. Goed bezig!' : 'Hier komen de woorden die je in gevechten tegenkomt.'}</p>`));
  $('page').querySelectorAll('[data-f]').forEach(b => { b.onclick = () => { Sound.fx('click'); openBook(b.dataset.f); }; });
}
function openHelp() {
  const back = view === 'title' ? () => { go('title'); titleText(); noteBtn($('tNote')); } : openMap;
  page(head('Uitleg') + `<div class="box" lang="en"><ol><li>Read the sentence and work out which word fits the gap.</li><li>Tap that bubble. You can also drag to aim and let go to throw.</li><li>Right word: the monster loses health. Wrong word: you lose a heart.</li><li>Every third right answer in a row is a critical hit with extra damage.</li><li>Win three fights in a place to open the next one. The third is the boss.</li></ol><p>After every throw you see what all four words mean. Words you miss come back sooner. On a keyboard, press 1 to 4.</p></div>
  <div class="box item"><span>${icon('star', 5)}</span><div><h3>Spannende modus</h3><p>Je hebt 15 seconden per zin en krijgt dubbele munten.</p></div><button id="oFast" aria-pressed="${S.fast}">${S.fast ? 'Aan' : 'Uit'}</button></div>
  <div class="box">${slider('oV')}</div>
  <div class="box item"><span>${icon('ear', 4)}</span><div><h3>Geluidseffecten</h3></div><button id="oSfx" aria-pressed="${S.sfx}">${S.sfx ? 'Aan' : 'Uit'}</button></div>
  <p class="credit">Kat: Tuxedo Cat (Free) van Carysaurus, met extra kleuren voor dit spel. Letter: Jersey 25 van Sarah Cadigan-Fried. Alle andere tekeningen en de muziek zijn voor dit spel gemaakt.</p>`, back);
  const flip = (id, k, fn) => { $(id).onclick = () => { S[k] = !S[k]; if (fn) fn(S[k]); keep(); $(id).textContent = S[k] ? 'Aan' : 'Uit'; $(id).setAttribute('aria-pressed', S[k]); Sound.fx('click'); }; };
  flip('oFast', 'fast'); bindSlider('oV'); flip('oSfx', 'sfx', Sound.sfx);
}

/* ---------- long texts with several gaps ---------- */
function openTexts() {
  page(head('Teksten') + `<p class="lead">Lees een langer verhaal en vul zeven woorden in. Bij elke plaats hoort een tekst.</p>` + TEXTS.map((T, i) => {
    const best = S.texts[i], on = open(i);
    return `<div class="box item text"><canvas width="44" height="44" data-t="${i}"></canvas><div><h3 lang="nl">${T.t}</h3><p>${!on ? 'Versla eerst ' + FOES[REGIONS[i - 1].foes[2]].name : REGIONS[i].name + (best == null ? '' : ': ' + best + ' van ' + T.gaps.length + ' goed')}</p></div><button data-o="${i}" class="${best === T.gaps.length ? '' : 'go'}" ${on ? '' : 'disabled'}>${on ? 'Lees' : icon('lock', 2)}</button></div>`;
  }).join(''));
  $('page').querySelectorAll('[data-t]').forEach(c => { const i = +c.dataset.t, x = c.getContext('2d'); drawLand(x, i, 44, 44, 38, i * 60 + 20, 0, true); if (!open(i)) { x.globalAlpha = .7; R(x, '#a79cce', 0, 0, 44, 44); } });
  $('page').querySelectorAll('[data-o]').forEach(b => { b.onclick = () => { Sound.fx('click'); readText(+b.dataset.o); }; });
}
function readText(i) {
  const T = TEXTS[i], n = T.gaps.length, bank = shuffle(T.bank), fill = Array(n).fill(null), foe = REGIONS[i].foes[1]; // fill holds bank numbers
  let cur = 0, done = false, hp = n, ball = null, flash = 0, lunge = 0, hurt = 0, gone = 0;
  Sound.play('title');
  page(head(T.t) + `<canvas id="tc" aria-hidden="true"></canvas><div class="box" id="story2" lang="nl">${T.parts.map(p => typeof p === 'number' ? `<button class="slot" data-g="${p}"></button>` : esc(p).replace(/\n\n/g, '<br><br>')).join('')}</div>
    <div id="after"></div><div id="bank"><div id="words" role="group" aria-label="Woorden" lang="nl"></div><button class="go" id="tGo">Controleer</button></div>`, () => { hush(); Sound.play('map'); openTexts(); });
  $('page').firstElementChild.classList.add('read');
  const slots = [...$('page').querySelectorAll('.slot')];
  function paint() {
    slots.forEach((e, k) => { const w = fill[k]; e.textContent = w == null ? k + 1 : bank[w].nl; e.className = 'slot' + (w == null ? ' none' : '') + (k === cur ? ' cur' : ''); e.setAttribute('aria-label', 'Plek ' + (k + 1) + ': ' + (w == null ? 'leeg' : bank[w].nl)); });
    $('words').innerHTML = bank.map((w, k) => fill.includes(k) ? '' : `<button data-w="${k}">${esc(w.nl)}</button>`).join('');
    $('words').querySelectorAll('button').forEach(b => { b.onclick = () => { if (cur < 0) return; Sound.fx('click'); fill[cur] = +b.dataset.w; const k = fill.indexOf(null, cur); cur = k >= 0 ? k : fill.indexOf(null); paint(); const s = slots[cur]; if (s) s.scrollIntoView({ block: 'center', behavior: calm ? 'auto' : 'smooth' }); }; });
    $('tGo').hidden = fill.includes(null);
  }
  slots.forEach((e, k) => { e.onclick = () => { if (done) return; Sound.fx('click'); fill[k] = null; cur = k; paint(); }; });
  $('tGo').onclick = async () => {
    if (done || fill.includes(null)) return; done = true; cur = -1; paint(); $('bank').hidden = true; $('tc').classList.add('stay');
    const pause = ms => new Promise(r => setTimeout(r, ms)), here = () => slots[0].isConnected && view === 'page';
    let good = 0;
    for (let k = 0; k < n; k++) {
      if (!here()) return;
      const w = bank[fill[k]], ok = w.nl === T.gaps[k].nl, e = slots[k];
      e.scrollIntoView({ block: 'center', behavior: calm ? 'auto' : 'smooth' }); await pause(260); if (!here()) return;
      if (ok) { good++; ball = 0; Sound.fx('shoot'); await pause(300); hp--; flash = .3; Sound.fx('hit'); e.className = 'slot right'; e.textContent = w.nl; }
      else { lunge = .001; Sound.fx('wrong'); await pause(250); hurt = .4; e.className = 'slot bad'; e.innerHTML = `<s>${esc(w.nl)}</s> ${esc(T.gaps[k].nl)}`; }
      e.setAttribute('aria-label', T.gaps[k].nl + (ok ? ', goed' : ', jij koos ' + w.nl)); await pause(330);
    }
    if (!here()) return;
    const old = S.texts[i] == null ? 0 : S.texts[i]; let c = Math.max(0, good - old) * 3 + (good === n && old < n ? 15 : 0); if (S.band) c = Math.ceil(c * 1.5); // coins only for doing better than before
    S.coins += c; S.texts[i] = Math.max(old, good); S.xp += good * 5; const up = S.xp >= need(S.lvl); if (up) { S.xp -= need(S.lvl); S.lvl++; }
    keep(); if (good === n) gone = .001; Sound.fx(up ? 'level' : good === n ? 'win' : 'coin'); if (up) toast('Niveau ' + S.lvl + '!');
    $('after').innerHTML = `<div class="box"><h2>${good === n ? 'Alles goed!' : good + ' van ' + n + ' goed'}</h2><p>${c ? icon('coin', 3) + ' ' + c + ' munten verdiend' : 'Je krijgt munten als je je beste score verbetert.'}</p>
      <ul id="gloss2">${T.gaps.map(w => `<li><b lang="nl">${esc(w.nl)}</b> <span lang="en">${esc(w.en)}</span></li>`).join('')}</ul></div>
      <details class="box"><summary>English translation</summary><p lang="en">${esc(T.en)}</p></details>
      <div class="acts">${voice || nlVoice ? '<button id="aSay">Luister</button>' : ''}<button id="aList">Andere tekst</button><button class="go" id="aAgain">Opnieuw</button></div>`;
    if ($('aSay')) $('aSay').onclick = () => say(T.parts.map(p => typeof p === 'number' ? T.gaps[p].nl : p).join('').replace(/\s+/g, ' '));
    $('aList').onclick = () => { hush(); Sound.fx('click'); Sound.play('map'); openTexts(); }; $('aAgain').onclick = () => { hush(); Sound.fx('click'); readText(i); };
    $('after').scrollIntoView({ block: 'center', behavior: calm ? 'auto' : 'smooth' });
  };
  paint();
  const c = $('tc'); let was = clock;
  (function loop() {
    if (!c.isConnected || view !== 'page') return;
    const w = Math.max(100, Math.round(c.clientWidth / 2)), dt = Math.min(.05, clock - was); was = clock; if (c.width !== w) { c.width = w; c.height = 54; }
    const x = c.getContext('2d'), fx = w - 52; flash = Math.max(0, flash - dt); hurt = Math.max(0, hurt - dt); if (lunge) { lunge += dt; if (lunge > .6) lunge = 0; } if (gone) gone += dt;
    drawLand(x, i, w, 54, 47, 30, clock);
    if (gone < 1.5) { drawFoe(x, foe, fx - Math.sin(lunge / .6 * Math.PI) * (fx - 60), 2 - gone * 50 - Math.sin(lunge / .6 * Math.PI) * 6, flash > 0 && (clock * 20 | 0) % 2, clock); for (let k = 0; k < n; k++) R(x, k < hp ? '#e5484d' : '#55516a', fx + 8 + k * 5, 50, 4, 3); }
    drawCat(x, 8, 50, clock, gone > 0, hurt && (clock * 16 | 0) % 2);
    if (ball != null) { ball += dt / .3; if (ball >= 1) ball = null; else yarn(x, 50 + (fx - 30) * ball, 30 - Math.sin(ball * Math.PI) * 14, clock); }
    requestAnimationFrame(loop);
  })();
}

/* ---------- fights ---------- */
const cap = s => s[0].toUpperCase() + s.slice(1);
function filled(q, w = q.w[0].nl) { return esc(q.s).replace('___', `<span class="gap full">${esc(q.s.startsWith('___') ? cap(w) : w)}</span>`); }
const plain = q => q.s.replace('___', q.s.startsWith('___') ? cap(q.w[0].nl) : q.w[0].nl);
function fight(r, train) {
  const no = Math.min(2, S.prog[r]), foe = train ? 'wolk' : REGIONS[r].foes[no], hp = train ? 5 : [4, 5, 8][no];
  B = { r, no, train, foe, hp, max: hp, hearts: S.max, bubs: [], recent: [], combo: 0, state: 'run', t: 0, ball: null, spark: null, bits: [], fx: LW + 10, lunge: 0, hurt: 0, flash: 0, right: 0, total: 0, coins: 0 };
  go('fight'); Sound.play(FOES[foe].boss ? 'boss' : 'battle', FOES[foe].boss ? 0 : [0, 2, -2, 3, 1, -3, 2, 0, 4, -1][r]);
  show('ask', false); show('tools', false); $('bubs').innerHTML = ''; noteBtn($('bNote')); hud(); toast(FOES[foe].name + '!');
}
function hud() {
  $('hearts').innerHTML = Array.from({ length: S.max }, (_, i) => icon(i < B.hearts ? 'heart' : 'empty', 2.5)).join('');
  $('hearts').setAttribute('aria-label', B.hearts + ' harten');
  $('lv').innerHTML = `Niv. ${S.lvl} <span class="bar"><i style="width:${100 * S.xp / need(S.lvl)}%"></i></span> ${icon('coin', 2)} ${S.coins}`;
  $('tools').innerHTML = `<button id="tF" ${S.fish && B.hearts < S.max ? '' : 'disabled'}>${icon('fish', 3)} Haring ${S.fish}</button><button id="tB" ${S.bril && B.state === 'ask' && !B.hint ? '' : 'disabled'}>${icon('bril', 3)} Leesbril ${S.bril}</button>`;
  $('tF').onclick = () => { if (!S.fish || B.hearts >= S.max || B.state !== 'ask') return; S.fish--; B.hearts = Math.min(S.max, B.hearts + 2); Sound.fx('heal'); keep(); hud(); };
  $('tB').onclick = () => { if (!S.bril || B.state !== 'ask' || B.hint) return; S.bril--; B.hint = true; shuffle(B.bubs.filter(b => !b.ok && !b.gone)).slice(0, 2).forEach(b => pop(b, '#9fd3ee')); Sound.fx('pop'); keep(); hud(); };
}
function nextQ() {
  const pool = B.train ? weak().concat(ALLQ.filter(seen)).slice(0, 40) : REGIONS[B.r].q;
  const score = q => (seen(q) ? [0, 14, 24, 34][Math.min(3, known(q))] : 9) + Math.random() * 8 + (B.recent.slice(-3).includes(q.id) ? 200 : 0) + (B.recent.includes(q.id) && known(q) ? 40 : 0);
  return pool.map(q => [score(q), q]).sort((a, b) => a[0] - b[0])[0][1];
}
function ask() {
  const q = B.q = nextQ(); B.recent.push(q.id); B.state = 'ask'; B.hint = false; B.left = 15;
  show('sheet', false); show('ask', true); show('tools', true); show('time', S.fast);
  $('foeName').textContent = FOES[B.foe].name; $('fightNo').textContent = B.train ? 'Oefenen' : B.no === 2 ? 'Eindbaas' : 'Gevecht ' + (B.no + 1) + ' van 3';
  $('sent').innerHTML = esc(q.s).replace(/___([.,:!?]*)/, '<span class="nb"><span class="gap" role="img" aria-label="leeg"></span>$1</span>');
  B.bubs = shuffle(q.w).map((w, i) => ({ nl: w.nl, ok: w === q.w[0], i, ph: Math.random() * 6 }));
  $('bubs').innerHTML = '';
  B.bubs.forEach(b => { const e = document.createElement('button'); e.textContent = b.nl; e.lang = 'nl'; if (b.nl.length > 12) e.className = 'long'; e.onclick = () => fire(b); $('bubs').append(e); b.el = e; const z = $('probe').offsetHeight / 100 || 1; e.style.fontSize = 29 / z + 'px'; for (let fs = 29; e.offsetWidth > Math.min(W, 1000) / 2 - 40 && fs > 13;) e.style.fontSize = --fs / z + 'px'; b.tw = e.offsetWidth; });
  hud(); placeBubbles();
}
function placeBubbles() {
  const top = $('ask').getBoundingClientRect().bottom + 14, bot = (GY - 34) * P, span = Math.min(W, 1000), x0 = (W - span) / 2;
  const cols = W >= 700 ? 4 : 2, rows = 4 / cols, rh = Math.max(46, (bot - top) / rows);
  B.bubs.forEach((b, i) => {
    const c = i % cols, r = i / cols | 0, cw = span / cols;
    b.w = b.tw + (b.tw > cw - 40 ? 22 : 30); b.h = cols === 4 ? 58 : Math.min(58, rh - 6);
    b.bx = x0 + cw * (c + .5); b.by = top + rh * (r + .5) + (cols === 4 ? (c % 2 ? 16 : -16) : c ? Math.min(9, rh * .1) : -Math.min(9, rh * .1));
    b.free = Math.max(0, Math.min(16, (cw - b.w) / 2 - 3)); b.x = b.bx; b.y = b.by;
  });
}
const mouth = () => ({ x: (catX() + 40) * P, y: (GY - 20) * P });
const catX = () => Math.max(2, LW / 2 - Math.min(LW * .5, 130) + 2);
const foeX = () => Math.min(LW - 50, LW / 2 + Math.min(LW * .5, 130) - 50);
function fire(b, x, y) {
  if (!B || B.state !== 'ask' || B.ball || (b && b.gone)) return;
  const m = mouth(); B.aim = null; Sound.init(); Sound.fx('shoot');
  B.ball = { x: m.x, y: m.y, sx: m.x, sy: m.y, b, t: 0, tr: [] };
  if (!b) { const d = Math.hypot(x - m.x, y - m.y) || 1; B.ball.vx = (x - m.x) / d * 900; B.ball.vy = (y - m.y) / d * 900; }
}
function pop(b, col) {
  b.gone = true; b.el.hidden = true;
  for (let i = 0; i < 14; i++) { const a = i / 14 * 6.28; B.bits.push({ x: b.x / P + Math.cos(a) * b.w / P / 2, y: b.y / P + Math.sin(a) * b.h / P / 2, vx: Math.cos(a) * 40, vy: Math.sin(a) * 30, t: .5, c: col }); }
}
function resolve(b) {
  const q = B.q, ok = !!(b && b.ok), rec = S.w[q.id] || (S.w[q.id] = [0, 0, 0]);
  B.state = 'shot'; B.total++; rec[1]++; B.said = b ? b.nl : null;
  if (b) pop(b, ok ? EYE : '#8d8a99');
  if (ok) {
    B.combo++; B.right++; rec[0] = Math.min(3, rec[0] + 1);
    const crit = B.combo % 3 === 0; B.dmg = crit ? (S.gold ? 3 : 2) : 1; Sound.fx(crit ? 'crit' : 'pop'); if (crit) toast('Kritiek!');
    B.spark = { x: b.x / P, y: b.y / P, sx: b.x / P, sy: b.y / P, t: 0, crit };
    let c = crit ? 4 : 2; if (S.fast) c *= 2; if (S.band) c = Math.ceil(c * 1.5); S.coins += c; B.coins += c; S.xp += crit ? 15 : 10;
    if (S.xp >= need(S.lvl)) { S.xp -= need(S.lvl); S.lvl++; B.hearts = S.max; B.up = true; }
  } else { B.combo = 0; rec[0] = 0; rec[2]++; Sound.fx('wrong'); B.lunge = .001; }
  keep(); hud(); B.ok = ok;
}
function feedback() {
  const q = B.q; B.state = 'read'; $('sheet').className = 'box ' + (B.ok ? 'ok' : 'no');
  $('fbT').textContent = B.ok ? pick(['Goed zo!', 'Raak!', 'Precies goed!', 'Knap gedaan!']) : B.said ? 'Helaas, dat woord past niet.' : 'De tijd is om.';
  $('fbNl').innerHTML = filled(q); $('fbEn').textContent = q.en;
  $('gloss').innerHTML = q.w.map((w, i) => `<li><span class="${i ? w.nl === B.said ? 'm' : '' : 'r'}"><b lang="nl">${esc(w.nl)}</b></span> <span lang="en">${esc(w.en)}</span></li>`).join('');
  show('bSay', !!(voice || nlVoice)); show('tools', false); $('bubs').innerHTML = ''; B.bubs = []; show('sheet', true); show('ask', false); $('bNext').focus({ preventScroll: true });
  if (B.up) { B.up = false; Sound.fx('level'); toast('Niveau ' + S.lvl + '!'); }
}
function onward() {
  if (!B || B.state !== 'read') return; hush(); Sound.fx('click'); show('sheet', false);
  if (B.hp <= 0) { B.state = 'win'; B.t = 0; Sound.play(null); Sound.fx('win'); toast('Gewonnen!'); }
  else if (B.hearts <= 0) result(false); else ask();
}
function result(won) {
  const b = B, r = b.r, first = won && !b.train && S.prog[r] < 3, boss = FOES[b.foe].boss;
  let bonus = 0; if (won) { bonus = boss ? 25 : 8; S.coins += bonus; if (first) S.prog[r]++; } else { Sound.play(null); Sound.fx('lose'); }
  keep();
  const lastR = REGIONS.length - 1, end = first && r === lastR && S.prog[r] === 3, opened = first && S.prog[r] === 3 && r < lastR;
  const h = end ? 'Je hebt het gehaald!' : won ? 'Gewonnen!' : 'Even uitrusten';
  const p = end ? 'Je hebt de letterdief verslagen. Alle zinnen in Nederland hebben hun woorden terug.' : opened ? `${REGIONS[r + 1].name} is nu open.` : won ? `${FOES[b.foe].name} vlucht weg.` : 'Je harten zijn op, maar je munten, xp en woorden houd je.';
  const more = won ? (opened ? r + 1 : r) : r;
  page(`<div class="big"><canvas id="rc" width="48" height="48"></canvas><h2>${h}</h2></div><p class="lead big">${p}</p><div class="box big"><p>${b.right} van ${b.total} zinnen goed</p><p>${icon('coin', 3)} ${b.coins + bonus} munten verdiend</p></div><div class="acts"><button id="rMap">Kaart</button><button class="go" id="rGo">${won ? 'Volgend gevecht' : 'Opnieuw proberen'}</button></div>`);
  const loop = () => { const c = $('rc'); if (!c || view !== 'page') return; const x = c.getContext('2d'); x.clearRect(0, 0, 48, 48); drawCat(x, 0, 48, clock, won); requestAnimationFrame(loop); }; loop();
  $('rMap').onclick = () => { Sound.fx('click'); openMap(); }; $('rGo').onclick = () => { Sound.fx('click'); fight(more, b.train && weak().length > 2); };
  setTimeout(() => { if (view === 'page' && $('rc')) Sound.play('map'); }, 1800);
}

/* ---------- controls ---------- */
const at = (x, y) => B.bubs.filter(b => !b.gone).map(b => [Math.max(Math.abs(b.x - x) - b.w / 2, Math.abs(b.y - y) - b.h / 2), b]).filter(a => a[0] < 6).sort((a, b) => a[0] - b[0]).map(a => a[1])[0];
cv.addEventListener('pointerdown', e => { Sound.init(); if (!$('vol').hidden) return volume(false); if (B && B.state === 'ask') { B.aim = { x: e.clientX, y: e.clientY }; try { cv.setPointerCapture(e.pointerId); } catch (x) {} } });
cv.addEventListener('pointermove', e => { if (B && B.aim) B.aim = { x: e.clientX, y: e.clientY }; });
cv.addEventListener('pointerup', e => { if (B && B.aim) { const m = mouth(), x = e.clientX, y = e.clientY; B.aim = null; if (y > m.y + 10) return; fire(at(x, y), x, y); } });
cv.addEventListener('pointercancel', () => { if (B) B.aim = null; });
addEventListener('keydown', e => { if (e.key === 'Escape') volume(false); if ($('vol').hidden && B && B.state === 'ask' && e.key >= '1' && e.key <= '4' && !e.repeat) fire(B.bubs[e.key - 1]); });
$('title').onclick = () => { // browsers allow sound only after a tap, so the opening tune starts here
  if (!$('title').classList.contains('wait')) return;
  Sound.init(); $('title').classList.remove('wait');
};
$('tNote').onclick = () => volume(); noteBtn($('tNote'));
$('bStart').onclick = () => { Sound.init(); Sound.fx('click'); openMap(); };
$('bHelp').onclick = () => { Sound.init(); Sound.fx('click'); openHelp(); };
$('bNext').onclick = onward; $('bSay').onclick = () => say(plain(B.q));
$('bNote').onclick = () => volume(); $('bBack').onclick = () => { hush(); Sound.fx('click'); openMap(); };
document.addEventListener('visibilitychange', () => Sound.sleep(document.hidden));

/* ---------- game loop ---------- */
function yarn(g, x, y, t) { E(g, INK, x, y, 4, 4); E(g, S.gold ? EYE : '#e5484d', x, y, 3, 3); const a = t * 14; L(g, S.gold ? '#fff' : NOSE, x - 2 * Math.cos(a), y - 2 * Math.sin(a), x + 2 * Math.cos(a), y + 2 * Math.sin(a)); }
function bubble(b, aimed) {
  const x = Math.round(b.x / P), y = Math.round(b.y / P), rx = Math.round(b.w / P / 2), ry = Math.round(b.h / P / 2), r = Math.min(ry, 7);
  const pill = (c, a, d) => { g.fillStyle = c; for (let i = -d; i <= d; i++) { const k = Math.max(0, Math.abs(i) - (d - r)), cut = k ? Math.round(r - Math.sqrt(Math.max(0, r * r - k * k))) : 0; g.fillRect(x - a + cut, y + i, (a - cut) * 2, 1); } };
  pill(INK, rx, ry); pill(aimed ? EYE : '#e2f5fb', rx - 1, ry - 1); if (!aimed) pill('#fbffff', rx - 2, ry - 3);
  R(g, '#fff', x - rx + 5, y - ry + 2, 4, 1); R(g, '#9fd3ee', x + rx - 9, y + ry - 3, 5, 1);
}
function step(dt) {
  B.t += dt; B.hurt = Math.max(0, B.hurt - dt); B.flash = Math.max(0, B.flash - dt);
  if (B.state === 'run') { cam += dt * 90; const k = clamp((B.t - .7) / .7, 0, 1); B.fx = LW + 10 + (foeX() - LW - 10) * k; if (B.t > 1.4) ask(); }
  else if (B.state === 'win') { B.fx += dt * 80; B.sink = (B.sink || 0) - dt * 60; if (B.t > 1.2) return result(true); }
  else B.fx = foeX();
  const sp = FOES[B.foe].boss ? 1.5 : 1;
  for (const b of B.bubs) if (!b.gone) {
    if (!calm) { b.x = b.bx + Math.sin(clock * .8 * sp + b.ph) * b.free; b.y = b.by + Math.sin(clock * 1.3 * sp + b.ph * 2) * 4; }
    b.el.style.width = b.w + 'px'; b.el.style.height = b.h + 'px'; b.el.style.transform = `translate(${b.x - b.w / 2}px,${b.y - b.h / 2}px)`;
  }
  if (B.state === 'ask' && S.fast) { if (!B.ball && $('vol').hidden) B.left -= dt; $('time').firstElementChild.style.width = Math.max(0, B.left / 15 * 100) + '%'; if (B.left <= 0) resolve(null); }
  const o = B.ball;
  if (o && B.state === 'ask') {
    o.t += dt; o.tr.push([o.x, o.y]); if (o.tr.length > 9) o.tr.shift();
    if (o.b) { const k = Math.min(1, o.t / .3); o.x = o.sx + (o.b.x - o.sx) * k; o.y = o.sy + (o.b.y - o.sy) * k; if (k >= 1) { B.ball = null; resolve(o.b); } }
    else { o.x += o.vx * dt; o.y += o.vy * dt; if (o.x < -20 || o.x > W + 20 || o.y < -20) { B.ball = null; Sound.fx('miss'); toast('Mis!'); } }
  } else if (o) B.ball = null;
  const s = B.spark;
  if (s) { s.t += dt; const k = Math.min(1, s.t / .38), tx = B.fx + 25, ty = GY - 24; s.x = s.sx + (tx - s.sx) * k; s.y = s.sy + (ty - s.sy) * k * k;
    if (k >= 1) { B.spark = null; B.hp = Math.max(0, B.hp - B.dmg); B.flash = .3; Sound.fx('hit'); for (let i = 0; i < 12; i++) B.bits.push({ x: tx, y: ty, vx: Math.random() * 100 - 50, vy: Math.random() * -80, t: .6, c: pick([EYE, PAW, NOSE]) }); B.wait = .65; } }
  if (B.lunge) { B.lunge += dt; if (!B.bit && B.lunge > .35) { B.bit = true; B.hearts--; B.hurt = .6; Sound.fx('hurt'); hud(); } if (B.lunge > .7) { B.lunge = 0; B.bit = false; B.wait = .35; } }
  if (B.wait) { B.wait -= dt; if (B.wait <= 0) { B.wait = 0; feedback(); } }
  B.bits = B.bits.filter(p => (p.t -= dt) > 0 && (p.x += p.vx * dt, p.y += p.vy * dt, p.vy += 160 * dt, true));
}
function paintFight() {
  const f = FOES[B.foe], cx = catX(), jump = B.lunge ? Math.sin(Math.min(1, B.lunge / .7) * Math.PI) : 0;
  if (B.hurt && !calm) g.translate((clock * 40 | 0) % 2 ? 1 : -1, 0);
  drawLand(g, B.r, LW, LH, GY, cam, clock);
  g.globalAlpha = .25; E(g, INK, B.fx + 25, GY + 3, 17, 2); E(g, INK, cx + 25, GY + 3, 15, 2); g.globalAlpha = 1;
  const bob = calm ? 0 : f.fly ? Math.sin(clock * 3) * 3 - 4 : Math.round(Math.abs(Math.sin(clock * 3)) * -1.5);
  drawFoe(g, B.foe, B.fx - jump * (B.fx - cx - 34), GY - 45 + bob - jump * 14 + (B.sink || 0), B.flash > .15 || (B.flash && (clock * 20 | 0) % 2), clock);
  if (B.state !== 'run' && B.state !== 'win') { const n = B.max, pw = 5, x0 = Math.round(B.fx + 25 - n * pw / 2), y = GY + 7; R(g, INK, x0 - 1, y - 1, n * pw + 1, 5); for (let i = 0; i < n; i++) R(g, i < B.hp ? '#e5484d' : '#55516a', x0 + i * pw, y, pw - 1, 3); }
  drawCat(g, cx, GY + 3, clock, B.state === 'run', B.hurt && (clock * 16 | 0) % 2);
  if (B.combo % 3 === 2 && B.state === 'ask') for (let i = 0; i < 4; i++) { const a = clock * 4 + i * 1.57; R(g, EYE, cx + 26 + Math.cos(a) * 20, GY - 13 + Math.sin(a) * 14, 2, 2); }
  const m = mouth(), hot = B.aim && at(B.aim.x, B.aim.y);
  if (B.aim) for (let i = 1; i < 14; i++) R(g, i % 2 ? INK : PAW, (m.x + (B.aim.x - m.x) * i / 14) / P, (m.y + (B.aim.y - m.y) * i / 14) / P, 2, 2);
  for (const b of B.bubs) if (!b.gone) bubble(b, b === hot || document.activeElement === b.el);
  if (B.ball) { B.ball.tr.forEach(([x, y]) => R(g, S.gold ? EYE : '#e5484d', x / P, y / P, 1, 1)); yarn(g, B.ball.x / P, B.ball.y / P, B.ball.t); } else if (B.state === 'ask') yarn(g, m.x / P + 3, GY - 1, 0);
  if (B.spark) { const s = B.spark, r = s.crit ? 6 : 4; E(g, EYE, s.x, s.y, r, r); E(g, '#fff', s.x, s.y, r - 2, r - 2); }
  for (const p of B.bits) R(g, p.c, p.x, p.y, 2, 2);
  g.setTransform(1, 0, 0, 1, 0, 0);
}
let last = 0, bandT = 0;
function frame(now) {
  const dt = Math.min(.05, (now - last) / 1000 || 0); last = now; clock += dt;
  if (view === 'fight' && B) { step(dt); if (B) paintFight(); }
  if (view === 'title') { if (!calm) cam += dt * 40; const y = Math.round(($('bStart').getBoundingClientRect().top - 14) / P); drawLand(g, 4, LW, LH, y, cam, clock); drawCat(g, LW / 2 - 24, y + 3, clock, !calm); }
  if (view === 'map' && now - bandT > 120) { bandT = now; paintBand(+$('map').dataset.cur); }
  if (view === 'title' || view === 'fight') { out.imageSmoothingEnabled = false; out.drawImage(low, 0, 0, LW * P, LH * P); }
  requestAnimationFrame(frame);
}
if (document.fonts) document.fonts.load('29px "Jersey 25"').then(() => { if (B && B.state === 'ask') { B.bubs.forEach(b => { b.el.style.width = ''; b.tw = b.el.offsetWidth; }); placeBubbles(); } }).catch(() => {});
const story = $('story'), drawStory = () => { if (story.offsetWidth) story.style.backgroundImage = `url(${scrollURL(Math.round(story.offsetWidth / 3), Math.round(story.offsetHeight / 3))})`; };
const storyRO = new ResizeObserver(drawStory); storyRO.observe(story);
Sound.volume(S.vol); Sound.sfx(S.sfx); Sound.play('title'); titleText(); resize(); requestAnimationFrame(frame);
addEventListener('pointerdown', () => Sound.init(), { capture: true });
