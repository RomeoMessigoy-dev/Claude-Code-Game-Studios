// PROTOTYPE - NOT FOR PRODUCTION
// Question: does moving and fighting as a sorcerer feel fluid and powerful enough that you want to keep going from Grade 4 toward Special Grade?
// Date: 2026-12-19
// audio.js — every sound is synthesised with Web Audio: impact SFX, technique sounds, voice
// blips, ambience and a small step sequencer for field, boss and domain music.
'use strict';

const Sound = (() => {
  let noiseBuf = null, musicGain = null, ambGain = null, sfxBus = null, lastPlay = {};
  function ready() { return audio && !muted; }
  function ac() { return audio.ac; }
  function bus() {
    if (!sfxBus) {
      sfxBus = audio.ac.createDynamicsCompressor();
      sfxBus.threshold.value = -14; sfxBus.ratio.value = 6; sfxBus.connect(audio.out);
    }
    return sfxBus;
  }
  function noise() {
    if (!noiseBuf) {
      const a = ac(); noiseBuf = a.createBuffer(1, a.sampleRate, a.sampleRate);
      const d = noiseBuf.getChannelData(0); let s = 12345;
      for (let i = 0; i < d.length; i++) { s = (s * 1103515245 + 12345) & 0x7fffffff; d[i] = (s / 0x3fffffff) - 1; }
    }
    return noiseBuf;
  }
  /** Oscillator voice with a pitch glide and an exponential envelope. */
  function osc({ type = 'sine', f0 = 440, f1 = f0, dur = 0.2, vol = 0.3, delay = 0, attack = 0.004, dest = null, detune = 0 }) {
    const a = ac(), t = a.currentTime + delay, o = a.createOscillator(), g = a.createGain();
    o.type = type; o.frequency.setValueAtTime(Math.max(1, f0), t); o.detune.value = detune;
    o.frequency.exponentialRampToValueAtTime(Math.max(1, f1), t + dur);
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + attack);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(dest || bus()); o.start(t); o.stop(t + dur + 0.05);
  }
  /** Filtered noise burst. */
  function nz({ dur = 0.15, vol = 0.3, f0 = 2000, f1 = f0, q = 1, type = 'bandpass', delay = 0, attack = 0.002, dest = null }) {
    const a = ac(), t = a.currentTime + delay, s = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain();
    s.buffer = noise(); s.loop = true; f.type = type; f.Q.value = q;
    f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur);
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + attack);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.connect(f).connect(g).connect(dest || bus()); s.start(t, rng() * 0.5); s.stop(t + dur + 0.05);
  }
  const S = {
    step: () => nz({ dur: 0.05, vol: 0.05, f0: 900, f1: 400 }),
    splash: () => { nz({ dur: 0.22, vol: 0.12, f0: 1800, f1: 300 }); nz({ dur: 0.1, vol: 0.06, f0: 3000, f1: 1200 }); },
    zap: () => { osc({ type: 'square', f0: 1800, f1: 200, dur: 0.12, vol: 0.08 }); nz({ dur: 0.1, vol: 0.08, f0: 6000, f1: 2000 }); },
    jump: () => { nz({ dur: 0.12, vol: 0.12, f0: 600, f1: 2400 }); },
    land: () => { nz({ dur: 0.12, vol: 0.18, f0: 300, f1: 80, type: 'lowpass' }); },
    swing: (p = 1) => nz({ dur: 0.11, vol: 0.14, f0: 900 * p, f1: 3200 * p, q: 2 }),
    swingHeavy: () => { nz({ dur: 0.22, vol: 0.2, f0: 300, f1: 1800, q: 1.5 }); },
    blade: () => { nz({ dur: 0.14, vol: 0.18, f0: 4000, f1: 9000, q: 6 }); osc({ type: 'triangle', f0: 2600, f1: 1900, dur: 0.12, vol: 0.04 }); },
    hit: (p = 1) => { osc({ type: 'square', f0: 180 * p, f1: 60, dur: 0.09, vol: 0.22 }); nz({ dur: 0.07, vol: 0.25, f0: 2500, f1: 600 }); },
    hitHeavy: () => { osc({ type: 'sine', f0: 140, f1: 38, dur: 0.32, vol: 0.5 }); nz({ dur: 0.2, vol: 0.35, f0: 1400, f1: 200, type: 'lowpass' }); osc({ type: 'square', f0: 90, f1: 40, dur: 0.12, vol: 0.15 }); },
    slash: () => { nz({ dur: 0.18, vol: 0.25, f0: 6000, f1: 1500, q: 4 }); osc({ type: 'sawtooth', f0: 1200, f1: 300, dur: 0.1, vol: 0.06 }); },
    block: () => { osc({ type: 'square', f0: 520, f1: 480, dur: 0.07, vol: 0.12 }); nz({ dur: 0.06, vol: 0.18, f0: 3000, f1: 1500 }); },
    parry: () => { osc({ type: 'triangle', f0: 1760, f1: 1700, dur: 0.5, vol: 0.22 }); osc({ type: 'triangle', f0: 2637, f1: 2600, dur: 0.4, vol: 0.12, delay: 0.02 }); nz({ dur: 0.08, vol: 0.2, f0: 5000, f1: 3000 }); },
    dodge: () => nz({ dur: 0.16, vol: 0.13, f0: 500, f1: 2500, q: 1.2 }),
    perfect: () => { osc({ type: 'sine', f0: 400, f1: 1600, dur: 0.35, vol: 0.18 }); nz({ dur: 0.5, vol: 0.12, f0: 6000, f1: 300 }); },
    whiff: () => nz({ dur: 0.08, vol: 0.06, f0: 1500, f1: 2500 }),
    slam: () => { osc({ type: 'sine', f0: 90, f1: 28, dur: 0.6, vol: 0.55 }); nz({ dur: 0.5, vol: 0.4, f0: 800, f1: 60, type: 'lowpass' }); },
    crumble: () => { for (let i = 0; i < 4; i++) nz({ dur: 0.12, vol: 0.12, f0: 400 + i * 200, f1: 100, type: 'lowpass', delay: i * 0.05 }); },
    glass: () => { for (let i = 0; i < 6; i++) osc({ type: 'triangle', f0: 2500 + rng() * 3000, f1: 2000, dur: 0.15, vol: 0.05, delay: i * 0.03 }); },
    grab: () => { nz({ dur: 0.08, vol: 0.2, f0: 700, f1: 300 }); },
    throw: () => { nz({ dur: 0.3, vol: 0.18, f0: 300, f1: 1500 }); },
    charge: () => osc({ type: 'sawtooth', f0: 80, f1: 120, dur: 0.25, vol: 0.05 }),
    ceBurst: () => { osc({ type: 'sawtooth', f0: 110, f1: 440, dur: 0.4, vol: 0.12 }); nz({ dur: 0.4, vol: 0.15, f0: 400, f1: 4000 }); },
    blackFlash: () => {
      osc({ type: 'sine', f0: 70, f1: 25, dur: 1.0, vol: 0.7 });
      osc({ type: 'sawtooth', f0: 3000, f1: 60, dur: 0.35, vol: 0.18 });
      for (let i = 0; i < 9; i++) nz({ dur: 0.05, vol: 0.3, f0: 3000 + rng() * 5000, f1: 800, delay: 0.02 + i * 0.035, q: 3 });
      nz({ dur: 0.6, vol: 0.3, f0: 200, f1: 3000, delay: 0.05 });
    },
    bfReady: () => osc({ type: 'triangle', f0: 1400, f1: 1500, dur: 0.06, vol: 0.06 }),
    hurt: () => { osc({ type: 'square', f0: 220, f1: 110, dur: 0.15, vol: 0.12 }); },
    die: () => { osc({ type: 'sawtooth', f0: 300, f1: 40, dur: 0.6, vol: 0.18 }); nz({ dur: 0.5, vol: 0.2, f0: 1200, f1: 100 }); },
    curseDie: () => { osc({ type: 'sawtooth', f0: 500, f1: 60, dur: 0.5, vol: 0.12 }); osc({ type: 'sine', f0: 900, f1: 1800, dur: 0.25, vol: 0.05 }); nz({ dur: 0.4, vol: 0.18, f0: 3000, f1: 200 }); },
    coin: () => { osc({ type: 'square', f0: 1320, dur: 0.06, vol: 0.06 }); osc({ type: 'square', f0: 1760, dur: 0.12, vol: 0.06, delay: 0.06 }); },
    levelUp: () => { [523, 659, 784, 1046, 1318].forEach((f, i) => osc({ type: 'square', f0: f, dur: 0.22, vol: 0.08, delay: i * 0.08 })); },
    rankUp: () => { [392, 523, 659, 784, 659, 784, 1046].forEach((f, i) => osc({ type: 'triangle', f0: f, dur: 0.35, vol: 0.12, delay: i * 0.12 })); osc({ type: 'sine', f0: 65, dur: 1.4, vol: 0.3 }); },
    ui: () => osc({ type: 'square', f0: 880, f1: 990, dur: 0.04, vol: 0.05 }),
    // iteration 8: sounds the game asked for that did not exist (those moments were silent)
    learn: () => { for (const [f, d] of [[660, 0], [880, 0.07], [1320, 0.14]]) osc({ type: 'triangle', f0: f, f1: f, dur: 0.14, vol: 0.09, delay: d }); },
    pickup: () => { osc({ type: 'square', f0: 990, f1: 1480, dur: 0.08, vol: 0.06 }); },
    equip: () => { nz({ dur: 0.06, vol: 0.12, f0: 3000, f1: 1500 }); osc({ type: 'triangle', f0: 520, f1: 780, dur: 0.1, vol: 0.08, delay: 0.03 }); },
    eat: () => { for (let i = 0; i < 3; i++) nz({ dur: 0.05, vol: 0.1, f0: 1400, f1: 700, delay: i * 0.09 }); osc({ type: 'sine', f0: 600, f1: 900, dur: 0.15, vol: 0.06, delay: 0.3 }); },
    rest: () => { for (const [f, d] of [[392, 0], [494, 0.18], [587, 0.36]]) osc({ type: 'sine', f0: f, f1: f, dur: 0.5, vol: 0.08, delay: d }); },
    clue: () => { osc({ type: 'triangle', f0: 1175, f1: 1175, dur: 0.1, vol: 0.07 }); osc({ type: 'triangle', f0: 1568, f1: 1568, dur: 0.16, vol: 0.07, delay: 0.09 }); },
    questStep: () => { osc({ type: 'square', f0: 784, f1: 784, dur: 0.08, vol: 0.06 }); osc({ type: 'square', f0: 1047, f1: 1047, dur: 0.12, vol: 0.06, delay: 0.09 }); },
    questDone: () => { for (const [f, d] of [[523, 0], [659, 0.1], [784, 0.2], [1047, 0.3]]) osc({ type: 'square', f0: f, f1: f, dur: 0.16, vol: 0.07, delay: d }); },
    finger: () => { osc({ type: 'sawtooth', f0: 110, f1: 55, dur: 0.6, vol: 0.14 }); osc({ type: 'triangle', f0: 1760, f1: 880, dur: 0.4, vol: 0.05, delay: 0.1 }); },
    curseGrowl: () => { osc({ type: 'sawtooth', f0: 90, f1: 60, dur: 0.45, vol: 0.12, detune: 30 }); nz({ dur: 0.4, vol: 0.12, f0: 500, f1: 200, q: 2 }); },
    meow: () => { osc({ type: 'triangle', f0: 700, f1: 1100, dur: 0.12, vol: 0.07 }); osc({ type: 'triangle', f0: 1100, f1: 600, dur: 0.22, vol: 0.07, delay: 0.12 }); },
    // iteration 7: the warning before an enemy attack (tellBig: a heavy or unblockable one)
    tell: () => { osc({ type: 'square', f0: 1320, f1: 1320, dur: 0.05, vol: 0.06 }); osc({ type: 'square', f0: 1760, f1: 1760, dur: 0.05, vol: 0.05, delay: 0.06 }); },
    tellBig: () => { osc({ type: 'sawtooth', f0: 220, f1: 440, dur: 0.3, vol: 0.12 }); osc({ type: 'square', f0: 1760, f1: 1600, dur: 0.12, vol: 0.07, delay: 0.05 }); nz({ dur: 0.15, vol: 0.08, f0: 2000, f1: 6000 }); },
    uiBack: () => osc({ type: 'square', f0: 660, f1: 520, dur: 0.05, vol: 0.05 }),
    quest: () => { [659, 880, 1174].forEach((f, i) => osc({ type: 'triangle', f0: f, dur: 0.3, vol: 0.1, delay: i * 0.1 })); },
    door: () => { nz({ dur: 0.25, vol: 0.12, f0: 400, f1: 200, type: 'lowpass' }); },
    // technique families
    blue: () => { osc({ type: 'sine', f0: 900, f1: 80, dur: 0.9, vol: 0.25 }); nz({ dur: 1.0, vol: 0.15, f0: 3000, f1: 200, q: 3 }); },
    red: () => { osc({ type: 'sawtooth', f0: 60, f1: 600, dur: 0.25, vol: 0.2 }); nz({ dur: 0.35, vol: 0.4, f0: 300, f1: 5000 }); osc({ type: 'sine', f0: 120, f1: 40, dur: 0.5, vol: 0.4, delay: 0.05 }); },
    purple: () => { [110, 138, 165, 220].forEach((f, i) => osc({ type: 'sawtooth', f0: f, f1: f * 0.5, dur: 1.6, vol: 0.09, delay: i * 0.02 })); nz({ dur: 1.4, vol: 0.35, f0: 6000, f1: 80 }); },
    teleport: () => { osc({ type: 'sine', f0: 2000, f1: 300, dur: 0.12, vol: 0.1 }); osc({ type: 'sine', f0: 300, f1: 2000, dur: 0.12, vol: 0.1, delay: 0.1 }); },
    fire: () => { nz({ dur: 0.5, vol: 0.3, f0: 1200, f1: 300, type: 'lowpass' }); for (let i = 0; i < 4; i++) nz({ dur: 0.04, vol: 0.12, f0: 3000, delay: rng() * 0.4 }); },
    explode: () => { osc({ type: 'sine', f0: 110, f1: 30, dur: 0.8, vol: 0.5 }); nz({ dur: 0.7, vol: 0.45, f0: 2000, f1: 60, type: 'lowpass' }); },
    shadow: () => { osc({ type: 'sine', f0: 160, f1: 60, dur: 0.5, vol: 0.25 }); osc({ type: 'triangle', f0: 240, f1: 90, dur: 0.5, vol: 0.08, detune: 30 }); },
    howl: () => { osc({ type: 'sawtooth', f0: 400, f1: 700, dur: 0.3, vol: 0.06 }); osc({ type: 'sawtooth', f0: 700, f1: 500, dur: 0.5, vol: 0.06, delay: 0.3 }); },
    water: () => { nz({ dur: 1.0, vol: 0.35, f0: 600, f1: 150, type: 'lowpass' }); },
    blood: () => { nz({ dur: 0.2, vol: 0.2, f0: 1500, f1: 400, q: 4 }); osc({ type: 'sine', f0: 300, f1: 120, dur: 0.2, vol: 0.1 }); },
    beam: () => { osc({ type: 'sawtooth', f0: 220, f1: 200, dur: 0.6, vol: 0.12 }); nz({ dur: 0.6, vol: 0.2, f0: 4000, f1: 3000, q: 2 }); },
    clap: () => { nz({ dur: 0.06, vol: 0.5, f0: 2200, f1: 1200, q: 0.8 }); nz({ dur: 0.04, vol: 0.3, f0: 2200, delay: 0.015 }); },
    speech: (p = 1) => { osc({ type: 'sawtooth', f0: 140 * p, f1: 90 * p, dur: 0.45, vol: 0.18 }); osc({ type: 'square', f0: 280 * p, f1: 180 * p, dur: 0.45, vol: 0.08, detune: 20 }); nz({ dur: 0.3, vol: 0.15, f0: 900, f1: 300 }); },
    nail: () => { osc({ type: 'square', f0: 1800, f1: 2400, dur: 0.05, vol: 0.06 }); nz({ dur: 0.05, vol: 0.12, f0: 5000 }); },
    resonance: () => { osc({ type: 'triangle', f0: 600, f1: 580, dur: 0.6, vol: 0.18 }); osc({ type: 'triangle', f0: 1200, f1: 1150, dur: 0.6, vol: 0.08 }); nz({ dur: 0.15, vol: 0.3, f0: 1000, f1: 200 }); },
    ice: () => { for (let i = 0; i < 5; i++) osc({ type: 'triangle', f0: 3000 + i * 400, f1: 2500, dur: 0.2, vol: 0.05, delay: i * 0.04 }); nz({ dur: 0.3, vol: 0.15, f0: 7000, f1: 3000 }); },
    crow: () => { for (let i = 0; i < 3; i++) osc({ type: 'sawtooth', f0: 700, f1: 450, dur: 0.1, vol: 0.05, delay: i * 0.13 }); },
    mass: () => { osc({ type: 'sine', f0: 60, f1: 30, dur: 0.6, vol: 0.4 }); osc({ type: 'square', f0: 45, f1: 35, dur: 0.6, vol: 0.12 }); },
    soul: () => { osc({ type: 'sine', f0: 520, f1: 260, dur: 0.6, vol: 0.12, detune: 40 }); osc({ type: 'sine', f0: 523, f1: 262, dur: 0.6, vol: 0.12 }); },
    summon: () => { osc({ type: 'triangle', f0: 200, f1: 600, dur: 0.3, vol: 0.12 }); nz({ dur: 0.3, vol: 0.12, f0: 500, f1: 2000 }); },
    // domains
    handSign: () => { nz({ dur: 0.05, vol: 0.4, f0: 2500, f1: 1500 }); osc({ type: 'sine', f0: 880, f1: 870, dur: 1.2, vol: 0.1, delay: 0.05 }); },
    domain: () => {
      osc({ type: 'sine', f0: 55, f1: 50, dur: 3.5, vol: 0.5, attack: 0.05 });
      [220, 261, 329, 392, 523].forEach((f, i) => osc({ type: 'triangle', f0: f, f1: f, dur: 3, vol: 0.06, attack: 0.4, delay: i * 0.05 }));
      nz({ dur: 2.5, vol: 0.25, f0: 100, f1: 5000, attack: 1.5 });
    },
    domainCollapse: () => { for (let i = 0; i < 10; i++) osc({ type: 'triangle', f0: 1800 + rng() * 2400, f1: 800, dur: 0.3, vol: 0.05, delay: i * 0.04 }); nz({ dur: 1, vol: 0.3, f0: 6000, f1: 200 }); },
    clash: () => { osc({ type: 'sawtooth', f0: 80, f1: 85, dur: 0.3, vol: 0.12 }); nz({ dur: 0.2, vol: 0.18, f0: 300, f1: 3000 }); },
    bossIntro: () => { osc({ type: 'sawtooth', f0: 55, f1: 52, dur: 2.2, vol: 0.25, attack: 0.1 }); osc({ type: 'sawtooth', f0: 82, f1: 78, dur: 2.2, vol: 0.2, attack: 0.1 }); nz({ dur: 1.5, vol: 0.2, f0: 200, f1: 1800, attack: 1 }); },
    roar: () => { osc({ type: 'sawtooth', f0: 120, f1: 70, dur: 1.0, vol: 0.25, detune: 25 }); nz({ dur: 1.0, vol: 0.3, f0: 600, f1: 200, q: 2 }); },
  };
  /** Play a named sound. Rapid repeats of one name are thinned so packs do not clip. */
  function play(name, arg) {
    if (!ready() || !S[name]) return;
    const now = audio.ac.currentTime;
    if (lastPlay[name] && now - lastPlay[name] < 0.025) return;
    lastPlay[name] = now;
    try { S[name](arg); } catch (e) { /* a sound never stops the game */ }
  }
  /** Dialogue blip in a character's voice pitch. */
  function voice(pitch = 1, kind = 'square') {
    if (!ready()) return;
    osc({ type: kind, f0: 300 * pitch * (0.9 + rng() * 0.2), f1: 260 * pitch, dur: 0.05, vol: 0.05 });
  }

  // ---- Music: a small step sequencer -----------------------------------------------------
  const N = s => 220 * Math.pow(2, s / 12); // semitones from A3
  const TRACKS = {
    title: { bpm: 72, scale: [0, 3, 5, 7, 10], root: -12, bass: [0, null, null, null, -5, null, null, null, -2, null, null, null, -7, null, null, null], lead: '0.2..4...3.1..0.', pad: [[0, 3, 7], [-4, 0, 3], [-2, 2, 5], [-5, -1, 2]], kick: '', hat: '', wave: 'triangle' },
    school: { bpm: 84, scale: [0, 2, 4, 7, 9], root: 0, bass: [0, null, 7, null, 5, null, 7, null, -3, null, 4, null, 2, null, 4, null], lead: '4.3.2.0.....1.2.', pad: [[0, 4, 7], [-3, 0, 4], [-7, -3, 0], [-5, -1, 2]], kick: 'x.......x.......', hat: '....x.......x...', wave: 'triangle' },
    city: { bpm: 92, scale: [0, 3, 5, 7, 10], root: 0, bass: [0, null, 0, null, null, 3, null, 5, -2, null, -2, null, null, 2, null, 3], lead: '..4.3...2...1.0.', pad: [[0, 3, 7, 10], [-4, 0, 3, 7], [-7, -4, 0, 3], [-2, 2, 5, 9]], kick: 'x.....x...x.....', snare: '....x.......x...', hat: 'x.x.x.x.x.x.x.x.', wave: 'square' },
    night: { bpm: 66, scale: [0, 2, 3, 7, 8], root: -3, bass: [0, null, null, null, null, null, null, null, -4, null, null, null, null, null, null, null], lead: '....2.......1...', pad: [[0, 3, 7], [-4, 0, 3], [-5, -2, 3], [-7, -4, 0]], kick: '', hat: '..x.......x.....', wave: 'sine' },
    cursed: { bpm: 70, scale: [0, 1, 4, 6, 7], root: -5, bass: [0, null, 1, null, 0, null, null, null, -1, null, 0, null, null, null, 6, null], lead: '.....3.......2..', pad: [[0, 1, 6], [0, 4, 6], [-1, 0, 6], [0, 1, 7]], kick: 'x.......x..x....', hat: '', wave: 'sawtooth' },
    underground: { bpm: 76, scale: [0, 1, 5, 7, 8], root: -7, bass: [0, null, null, 0, null, null, 1, null, 0, null, null, 0, null, null, -1, null], lead: '......4.........', pad: [[0, 5, 8], [1, 5, 8], [0, 3, 7], [-1, 3, 6]], kick: 'x.......x.......', hat: '......x.......x.', wave: 'sine' },
    battle: { bpm: 148, scale: [0, 3, 5, 7, 10], root: -5, bass: [0, 0, 12, 0, 0, 10, 0, 7, 0, 0, 12, 0, 3, 0, 5, 7], lead: '0.3.4.3.0...4.3.', pad: [[0, 3, 7], [-2, 2, 5], [-4, 0, 3], [-5, -1, 2]], kick: 'x...x...x...x...', snare: '....x.......x..x', hat: 'xxxxxxxxxxxxxxxx', wave: 'sawtooth' },
    boss: { bpm: 162, scale: [0, 1, 3, 5, 7, 8], root: -7, bass: [0, 0, 0, 12, 0, 0, 1, 0, 0, 0, 0, 12, 0, 13, 0, 8], lead: '5.4.3...5.4.1...', pad: [[0, 3, 7], [1, 5, 8], [-4, 0, 3], [-5, -2, 1]], kick: 'x.x.x.x.x.x.x.xx', snare: '....x.......x...', hat: 'x.xxx.xxx.xxx.xx', wave: 'sawtooth' },
    // iteration 7: each named boss has its own take on the boss track, and the last phase its own
    bossKiln: { bpm: 150, scale: [0, 1, 4, 6, 7], root: -9, bass: [0, 0, 6, 0, 0, 0, 7, 0, 0, 0, 6, 0, 1, 0, 0, 6], lead: '4.3..1..4.3..0..', pad: [[0, 4, 7], [1, 6, 7], [0, 4, 6], [-1, 4, 6]], kick: 'x...x.x.x...x.x.', snare: '....x.......x..x', hat: 'x.x.x.x.x.x.x.x.', wave: 'square' },
    bossCinder: { bpm: 170, scale: [0, 1, 4, 5, 7, 8], root: -5, bass: [0, 0, 12, 0, 1, 0, 12, 0, 0, 0, 12, 0, 1, 0, 8, 7], lead: '5.5.4.3.5...1...', pad: [[0, 4, 7], [1, 5, 8], [0, 4, 8], [-1, 4, 7]], kick: 'x.x.x.x.x.x.x.x.', snare: '....x.......x...', hat: 'xxxxxxxxxxxxxxxx', wave: 'sawtooth' },
    bossHunter: { bpm: 140, scale: [0, 2, 3, 7, 8], root: -10, bass: [0, null, 0, null, 0, 0, null, 3, 0, null, 0, null, 0, 0, 2, 3], lead: '....3...2.......', pad: [[0, 3, 7], [0, 3, 8], [-2, 2, 7], [-4, 0, 3]], kick: 'x..x..x.x..x..x.', snare: '....x.......x...', hat: '..x...x...x...x.', wave: 'triangle' },
    bossAsh: { bpm: 156, scale: [0, 1, 3, 6, 7, 10], root: -12, bass: [0, 0, 0, 12, 0, 0, 1, 0, 0, 0, 6, 12, 0, 13, 6, 1], lead: '5.4.3.1.5.4.0...', pad: [[0, 3, 6], [1, 6, 10], [0, 3, 7], [-2, 1, 6]], kick: 'x.x.x.xxx.x.x.xx', snare: '....x.......x.x.', hat: 'x.xxx.xxx.xxx.xx', wave: 'sawtooth' },
    bossFinal: { bpm: 178, scale: [0, 1, 3, 6, 7, 8], root: -7, bass: [0, 0, 12, 0, 1, 0, 13, 0, 0, 0, 12, 0, 6, 0, 7, 8], lead: '5.4.5.3.5.4.1.0.', pad: [[0, 3, 6], [1, 6, 8], [0, 3, 7], [-1, 3, 6]], kick: 'x.x.x.x.x.x.x.x.', snare: '..x...x...x...xx', hat: 'xxxxxxxxxxxxxxxx', wave: 'sawtooth' },
    void: { bpm: 60, scale: [0, 2, 4, 7, 11], root: 12, bass: [0, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null], lead: '4.3.2.1.4.3.2.1.', pad: [[0, 4, 11, 14], [2, 7, 11, 16], [-1, 4, 7, 11], [0, 4, 9, 14]], kick: '', hat: 'x...x...x...x...', wave: 'sine' },
    shrine: { bpm: 96, scale: [0, 1, 5, 7, 8], root: -12, bass: [0, null, 0, null, 1, null, 0, null, 0, null, 0, null, -1, null, 0, null], lead: '..3...4...3..1..', pad: [[0, 1, 7], [0, 5, 8], [1, 5, 8], [0, 1, 7]], kick: 'x..x..x.x..x..x.', snare: 'x.......x.......', hat: '', wave: 'sawtooth' },
    shadowgarden: { bpm: 80, scale: [0, 2, 3, 7, 8], root: -12, bass: [0, null, null, 0, null, null, 3, null, 0, null, null, 0, null, null, -1, null], lead: '...2.......3....', pad: [[0, 3, 7], [0, 3, 8], [-1, 3, 7], [0, 2, 7]], kick: 'x.....x.........', hat: '..x...x...x...x.', wave: 'triangle' },
    volcano: { bpm: 120, scale: [0, 1, 4, 5, 7], root: -12, bass: [0, 0, null, 0, 1, null, 0, null, 0, 0, null, 0, -1, null, 0, null], lead: '4...3...2...1...', pad: [[0, 4, 7], [1, 4, 8], [0, 5, 8], [-1, 4, 7]], kick: 'x.x...x.x.x...x.', snare: '....x.......x...', hat: '', wave: 'sawtooth' },
    soulscape: { bpm: 88, scale: [0, 1, 3, 6, 9], root: 0, bass: [0, null, 6, null, 0, null, 6, null, 1, null, 7, null, 1, null, 7, null], lead: '3.2.4.1.3.2.0...', pad: [[0, 6, 9], [1, 6, 10], [0, 3, 9], [-1, 6, 8]], kick: 'x.......x...x...', hat: 'x..x..x..x..x..x', wave: 'square' },
    domain: { bpm: 110, scale: [0, 2, 3, 7, 8], root: -5, bass: [0, null, 0, 7, 0, null, 0, 8, 0, null, 0, 7, 0, null, 3, 2], lead: '4.3.2...4.3.1...', pad: [[0, 3, 7], [0, 3, 8], [-1, 2, 7], [0, 3, 7]], kick: 'x...x...x...x...', snare: '....x.......x...', hat: '..x...x...x...x.', wave: 'triangle' },
    victory: { bpm: 120, scale: [0, 2, 4, 7, 9], root: 0, bass: [0, null, 7, null, 5, null, 4, null, 2, null, 7, null, 0, null, null, null], lead: '0.1.2.3.4...3.4.', pad: [[0, 4, 7], [5, 9, 12], [7, 11, 14], [0, 4, 7]], kick: 'x...x...x...x...', snare: '....x.......x...', hat: 'x.x.x.x.x.x.x.x.', wave: 'square' },
  };
  let cur = null, want = null, nextT = 0, stepI = 0, trackGain = null, fade = null;
  function music(name) { want = name; }
  function startTrack(name) {
    if (trackGain) { const g = trackGain; g.gain.setTargetAtTime(0.0001, ac().currentTime, 0.3); setTimeout(() => g.disconnect(), 1500); }
    cur = name; stepI = 0; nextT = ac().currentTime + 0.05;
    if (!musicGain) { musicGain = ac().createGain(); musicGain.connect(audio.out); }
    musicGain.gain.value = tune.musicVolume;
    trackGain = ac().createGain(); trackGain.gain.value = 0.0001; trackGain.connect(musicGain);
    trackGain.gain.setTargetAtTime(1, ac().currentTime, 0.4);
  }
  function note(t, f, dur, vol, type, dest) {
    const a = ac(), o = a.createOscillator(), g = a.createGain();
    o.type = type; o.frequency.value = f;
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(dest); o.start(t); o.stop(t + dur + 0.02);
  }
  function drum(t, kind, dest) {
    const a = ac();
    if (kind === 'k') { const o = a.createOscillator(), g = a.createGain(); o.frequency.setValueAtTime(130, t); o.frequency.exponentialRampToValueAtTime(40, t + 0.15); g.gain.setValueAtTime(0.5, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.2); o.connect(g).connect(dest); o.start(t); o.stop(t + 0.22); return; }
    const s = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain();
    s.buffer = noise(); f.type = kind === 's' ? 'bandpass' : 'highpass'; f.frequency.value = kind === 's' ? 1800 : 7000;
    const d = kind === 's' ? 0.14 : 0.03, v = kind === 's' ? 0.25 : 0.06;
    g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(0.001, t + d);
    s.connect(f).connect(g).connect(dest); s.start(t, rng() * 0.5); s.stop(t + d + 0.02);
  }
  /** Called every game step: schedules the next notes a short way ahead. */
  function update() {
    if (!audio) return;
    if (musicGain) musicGain.gain.value = muted ? 0 : tune.musicVolume;
    if (want !== cur) { if (want) startTrack(want); else { cur = null; if (trackGain) trackGain.gain.setTargetAtTime(0.0001, ac().currentTime, 0.3); } }
    if (!cur || muted) return;
    const T = TRACKS[cur], spb = 60 / T.bpm / 4, a = ac();
    if (nextT < a.currentTime - 0.25) nextT = a.currentTime; // after a stall or mute, skip ahead instead of catching up
    while (nextT < a.currentTime + 0.15) {
      const i = stepI % 16, bar = Math.floor(stepI / 16) % 4, t = nextT, R = T.root;
      if (T.bass[i] !== null && T.bass[i] !== undefined) note(t, N(R - 12 + T.bass[i]), spb * 1.8, 0.12, T.wave === 'sawtooth' ? 'sawtooth' : 'triangle', trackGain);
      if (i % 8 === 0) for (const s of T.pad[bar]) note(t, N(R + s), spb * 8, 0.025, 'triangle', trackGain);
      const l = T.lead[i];
      if (l && l !== '.') { const d = +l, sc = T.scale; note(t, N(R + 12 + sc[d % sc.length] + 12 * Math.floor(d / sc.length)), spb * 2.5, 0.045, T.wave, trackGain); }
      if (T.kick && T.kick[i] === 'x') drum(t, 'k', trackGain);
      if (T.snare && T.snare[i] === 'x') drum(t, 's', trackGain);
      if (T.hat && T.hat[i] === 'x') drum(t, 'h', trackGain);
      nextT += spb; stepI++;
    }
  }
  // ---- Ambience: a looping filtered noise bed whose colour follows the place --------------
  let ambSrc = null, ambFilter = null, ambKind = null;
  function ambience(kind, vol) {
    if (!audio) return;
    if (!ambSrc) {
      const a = ac(); ambSrc = a.createBufferSource(); ambSrc.buffer = noise(); ambSrc.loop = true;
      ambFilter = a.createBiquadFilter(); ambGain = a.createGain(); ambGain.gain.value = 0;
      ambSrc.connect(ambFilter).connect(ambGain).connect(audio.out); ambSrc.start();
    }
    const t = ac().currentTime;
    if (kind !== ambKind) {
      ambKind = kind;
      const set = { city: ['lowpass', 500, 0.6], rain: ['highpass', 2500, 0.4], forest: ['bandpass', 3500, 6], cursed: ['lowpass', 180, 1], underground: ['lowpass', 260, 2], none: ['lowpass', 100, 1] }[kind] || ['lowpass', 400, 1];
      ambFilter.type = set[0]; ambFilter.frequency.setTargetAtTime(set[1], t, 0.5); ambFilter.Q.value = set[2];
    }
    ambGain.gain.setTargetAtTime(muted ? 0 : vol, t, 0.5);
  }
  /** Occasional ambient one-shots: birds, crickets, distant cars, drips. */
  function ambientDetail(kind) {
    if (!ready()) return;
    if (kind === 'forest') { const f = 2400 + rng() * 1600; osc({ type: 'sine', f0: f, f1: f * 1.3, dur: 0.08, vol: 0.03 }); osc({ type: 'sine', f0: f * 1.2, f1: f, dur: 0.1, vol: 0.03, delay: 0.1 }); }
    else if (kind === 'night') { for (let i = 0; i < 3; i++) osc({ type: 'sine', f0: 4200, f1: 4300, dur: 0.03, vol: 0.015, delay: i * 0.06 }); }
    else if (kind === 'city') nz({ dur: 1.2, vol: 0.03, f0: 300, f1: 700, type: 'lowpass', attack: 0.5 });
    else if (kind === 'underground') osc({ type: 'sine', f0: 1400, f1: 700, dur: 0.12, vol: 0.04 });
    else if (kind === 'cursed') osc({ type: 'sawtooth', f0: 90, f1: 70, dur: 1.4, vol: 0.03, attack: 0.6, detune: 30 });
  }
  return { play, voice, music, update, ambience, ambientDetail, get track() { return cur; } };
})();
