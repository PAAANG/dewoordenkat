// 8-bit sound: two pulse channels, a triangle bass and noise drums, all made live in the browser.
// Melody: one token per eighth note. "-" holds the last note, "." is silence.
const SONGS = {
  title: { bpm: 134, duty: .25, drums: 'k.h.s.h.k.k.s.hs', bass: '0 0 12 0 7 0 12 7',
    chords: 'C G Am F C G F G F G Em Am F G C C', mel: ['G4 . G4 C5 - E5 G5 -', 'F5 - D5 - B4 - G4 -', 'A4 . A4 C5 - E5 A5 -', 'G5 F5 E5 F5 C5 - - -', 'G4 . G4 C5 - E5 G5 -', 'B5 - A5 G5 D5 - G5 -', 'A5 - G5 F5 A5 - C6 -', 'B5 - G5 - D5 - - .', 'C6 - - A5 F5 - A5 -', 'B5 - - G5 D5 - G5 -', 'G5 - E5 - B4 - E5 -', 'A5 - - - E5 - C5 -', 'F5 - A5 - C6 - A5 -', 'G5 - B5 - D6 - B5 -', 'C6 - G5 E5 G5 - C6 -', 'C6 - - - . . G4 G4'] },
  ending: { bpm: 138, duty: .25, drums: 'k.hhs.h.k.khs.hs', bass: '0 0 12 0 7 7 12 7',
    chords: 'C C F G Am F G G C Em F G F G C C', mel: ['C5 C5 C5 - G5 - E5 -', 'C5 - E5 G5 C6 - - -', 'A5 - A5 G5 F5 - A5 -', 'B5 - G5 - D6 - - -', 'C6 - B5 A5 E5 - A5 -', 'F5 - A5 C6 A5 - F5 -', 'G5 - A5 B5 D6 - B5 -', 'G5 - - - G5 A5 B5 -', 'C6 - C6 B5 C6 - G5 -', 'B5 - G5 - E5 - G5 -', 'A5 - C6 - F5 - A5 -', 'G5 A5 B5 G5 D6 - - -', 'C6 - A5 - F5 A5 C6 -', 'D6 - B5 - G5 B5 D6 -', 'E6 - D6 C6 G5 - C6 -', 'C6 - - - G5 - - .'] },
  map: { bpm: 120, duty: .5, drums: 'k.h.s.h.k.k.s.h.', bass: '0 . 0 . 7 . 5 7',
    chords: 'C Am F G C Am F G', mel: ['G4 C5 E5 C5 G5 - E5 -', 'A4 C5 E5 C5 A5 - G5 E5', 'F5 - A5 F5 C5 - F5 -', 'D5 E5 F5 D5 B4 - G4 -', 'G4 C5 E5 C5 G5 - C6 -', 'A5 - G5 E5 C5 - E5 -', 'F5 E5 D5 C5 A4 - C5 -', 'D5 - B4 - G4 A4 B4 -'] },
  battle: { bpm: 148, duty: .25, drums: 'k.h.s.h.k.k.s.hh', bass: '0 0 12 0 0 12 0 7',
    chords: 'Am Am F G Am C F E F G Am Am F G E E', mel: ['A4 . A4 C5 E5 - D5 C5', 'E5 - A5 - G5 E5 D5 C5', 'F5 . F5 E5 C5 - A4 C5', 'D5 - B4 - G4 B4 D5 F5', 'E5 . E5 D5 C5 - B4 A4', 'G5 - E5 - C5 E5 G5 -', 'A5 - F5 - C5 D5 F5 -', 'E5 - G#5 - B5 - G#5 E5', 'C5 - - A4 C5 - F5 -', 'B4 - - G4 B4 - D5 -', 'C5 - E5 - A5 - - -', 'G5 E5 D5 C5 D5 - A4 -', 'A5 - - G5 F5 - C5 -', 'B5 - - A5 G5 - D5 -', 'E5 - F5 E5 D5 - B4 -', 'G#4 - B4 - E5 - - -'] },
  boss: { bpm: 168, duty: .125, drums: 'k.k.s.k.k.k.s.ss', bass: '0 0 0 12 0 0 11 10',
    chords: 'Em Em C D Em G Am B', mel: ['E5 E5 . E5 G5 - F#5 E5', 'B5 - A5 G5 F#5 - D5 -', 'C5 C5 . C5 E5 - G5 -', 'F#5 - D5 - A5 - F#5 D5', 'E5 E5 . G5 B5 - E6 -', 'D6 - B5 - G5 A5 B5 -', 'C6 - A5 - E5 - A5 C6', 'B5 - F#5 - D#5 - B4 -'] }
};
const Sound = (() => {
  const SEMI = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
  const pc = n => SEMI[n[0]] + (n[1] === '#' ? 1 : n[1] === 'b' ? -1 : 0);
  const midi = n => pc(n) + 12 * (+n.slice(-1) + 1);
  const hz = m => 440 * 2 ** ((m - 69) / 12);
  let ac, mg, sg, noise, waves = {}, cur = null, name = '', shift = 0, step = 0, next = 0, timer, vol = .7, sfxOn = true;
  const level = () => vol * vol; // squared, so the slider feels even to the ear
  const pulse = d => waves[d] || (waves[d] = (() => {
    const n = 32, re = new Float32Array(n), im = new Float32Array(n);
    for (let i = 1; i < n; i++) { re[i] = Math.sin(2 * Math.PI * i * d) / (i * Math.PI) * 2; im[i] = (1 - Math.cos(2 * Math.PI * i * d)) / (i * Math.PI) * 2; }
    return ac.createPeriodicWave(re, im);
  })());
  function init() {
    if (ac) { if (ac.state !== 'running') ac.resume().catch(() => {}); return; }
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
    ac = new AC(); mg = ac.createGain(); sg = ac.createGain();
    mg.gain.value = level(); sg.gain.value = sfxOn ? .7 : 0;
    const c = ac.createDynamicsCompressor(); mg.connect(c); sg.connect(c); c.connect(ac.destination);
    noise = ac.createBuffer(1, ac.sampleRate * .5, ac.sampleRate);
    const d = noise.getChannelData(0); let v = 0;
    for (let i = 0; i < d.length; i++) { if (i % 4 === 0) v = Math.random() * 2 - 1; d[i] = v; }
    ac.resume().catch(() => {});
    timer = setInterval(tick, 40);
  }
  function tone(f, t, len, vol, wave, out, slide) {
    const o = ac.createOscillator(), g = ac.createGain();
    if (wave === 'tri') o.type = 'triangle'; else o.setPeriodicWave(pulse(wave));
    o.frequency.setValueAtTime(f, t); if (slide) o.frequency.exponentialRampToValueAtTime(slide, t + len);
    g.gain.setValueAtTime(vol, t); g.gain.setValueAtTime(vol * .7, t + len * .5); g.gain.linearRampToValueAtTime(0, t + len);
    o.connect(g); g.connect(out); o.start(t); o.stop(t + len + .02);
  }
  function hiss(t, len, vol, hp, out) {
    const s = ac.createBufferSource(), g = ac.createGain(), f = ac.createBiquadFilter();
    s.buffer = noise; f.type = 'highpass'; f.frequency.value = hp;
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.001, t + len);
    s.connect(f); f.connect(g); g.connect(out); s.start(t); s.stop(t + len);
  }
  function load(n) {
    const s = SONGS[n];
    if (!s.ready) { s.m = s.mel.join(' ').split(' '); s.c = s.chords.split(' '); s.b = s.bass.split(' '); s.ready = 1; }
    return s;
  }
  function tick() {
    if (!cur || ac.state !== 'running') return;
    if (next < ac.currentTime - .3) next = ac.currentTime + .05;
    const six = 60 / cur.bpm / 4;
    while (next < ac.currentTime + .16) {
      const i = step % (cur.m.length * 2), ch = cur.c[(i / 16 | 0) % cur.c.length], minor = ch.endsWith('m');
      const root = pc(ch) + shift, tri = [0, minor ? 3 : 4, 7, 12];
      if (i % 2 === 0) {
        const e = i / 2, tok = cur.m[e];
        if (tok !== '-' && tok !== '.') { let l = 1; while (cur.m[e + l] === '-') l++; tone(hz(midi(tok) + shift), next, six * 2 * l * .92, .17, cur.duty, mg); }
        const b = cur.b[e % 8]; if (b !== '.') tone(hz(36 + root + +b), next, six * 1.8, .32, 'tri', mg);
      }
      tone(hz(60 + root + tri[i % 4]), next, six * .8, .045, .125, mg);
      const d = cur.drums[i % 16];
      if (d === 'k') tone(150, next, .1, .4, 'tri', mg, 40);
      if (d === 's') hiss(next, .12, .17, 1200, mg);
      if (d === 'h') hiss(next, .04, .07, 6000, mg);
      step++; next += six;
    }
  }
  const seq = (notes, each, wave, vol) => notes.split(' ').forEach((n, i) => n !== '.' && tone(hz(midi(n)), ac.currentTime + i * each, each * 1.3, vol, wave, sg));
  const FX = {
    shoot: () => tone(300, ac.currentTime, .14, .2, .25, sg, 1100),
    pop: () => { hiss(ac.currentTime, .1, .25, 900, sg); seq('E5 B5 E6', .06, .25, .22); },
    crit: () => { hiss(ac.currentTime, .2, .3, 600, sg); seq('E5 G5 B5 E6 G6 B6', .05, .5, .22); },
    wrong: () => { tone(220, ac.currentTime, .16, .26, .5, sg, 160); tone(160, ac.currentTime + .16, .3, .26, .5, sg, 70); },
    hurt: () => { hiss(ac.currentTime, .18, .35, 300, sg); tone(500, ac.currentTime, .2, .2, .125, sg, 90); },
    hit: () => { hiss(ac.currentTime, .12, .35, 500, sg); tone(200, ac.currentTime, .12, .25, .25, sg, 60); },
    miss: () => tone(500, ac.currentTime, .2, .12, .5, sg, 200),
    click: () => tone(880, ac.currentTime, .05, .13, .5, sg),
    coin: () => seq('B5 E6', .07, .5, .18),
    heal: () => seq('C5 E5 G5 C6', .07, .25, .2),
    level: () => seq('C5 E5 G5 C6 . G5 C6 E6', .08, .25, .24),
    boom: () => { tone(140, ac.currentTime, .25, .12, 'tri', sg, 40); hiss(ac.currentTime + .03, .35, .1, 1500, sg); },
    win: () => seq('G4 C5 E5 G5 . E5 G5 C6', .11, .25, .26),
    lose: () => seq('E5 D5 C5 B4 . A4 . E4', .17, .25, .24)
  };
  return {
    init,
    play(n, sh = 0) { if (n === name && sh === shift) return; name = n; shift = sh; cur = n ? load(n) : null; step = 0; next = ac ? ac.currentTime + .06 : 0; },
    fx(n) { if (ac && sfxOn && FX[n]) FX[n](); },
    volume(v) { vol = v / 100; if (mg) mg.gain.setTargetAtTime(level(), ac.currentTime, .02); },
    sfx(on) { sfxOn = on; if (sg) sg.gain.value = on ? .7 : 0; },
    duck(on) { if (mg) mg.gain.setTargetAtTime(level() * (on ? .2 : 1), ac.currentTime, .1); },
    sleep(on) { if (ac) (on ? ac.suspend() : ac.resume()).catch(() => {}); }
  };
})();
