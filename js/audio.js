/* =========================================================
 * AudioManager … Web Audio API で効果音と かんたんBGM をならす
 *   AudioManager.play('slash')   効果音
 *   AudioManager.playBgm('battle') BGM（同じ名前ならそのまま）
 *   AudioManager.setEnabled(false) おと OFF
 * ブラウザは「さいしょのタップ」まで音を出せないため、
 * unlock() をタップ時によびます（game.js で設定ずみ）。
 * ========================================================= */
window.AudioManager = (function () {
  'use strict';

  const AC = window.AudioContext || window.webkitAudioContext;
  let ctx = null, master = null, sfxGain = null, bgmGain = null, noiseBuf = null;
  let enabled = true;
  let bgmName = null, bgmTimer = null, bgmStep = 0, nextNoteTime = 0;

  function ensure() {
    if (!AC) return null;
    if (!ctx) {
      try { ctx = new AC(); } catch (e) { return null; }
      master = ctx.createGain(); master.gain.value = 0.6; master.connect(ctx.destination);
      sfxGain = ctx.createGain(); sfxGain.gain.value = 1; sfxGain.connect(master);
      bgmGain = ctx.createGain(); bgmGain.gain.value = 0.22; bgmGain.connect(master);
    }
    if (ctx.state === 'suspended') ctx.resume().catch(function () {});
    return ctx;
  }

  const mtof = function (n) { return 440 * Math.pow(2, (n - 69) / 12); };

  function tone(freq, dur, o) {
    o = o || {};
    const c = ensure(); if (!c) return;
    const t = c.currentTime + (o.when || 0);
    const osc = c.createOscillator();
    const g = c.createGain();
    osc.type = o.type || 'sine';
    osc.frequency.setValueAtTime(freq, t);
    if (o.slide) osc.frequency.exponentialRampToValueAtTime(o.slide, t + dur);
    const v = o.vol == null ? 0.3 : o.vol;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(v, t + (o.attack || 0.01));
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(g); g.connect(o.dest || sfxGain);
    osc.start(t); osc.stop(t + dur + 0.05);
  }

  function noise(dur, o) {
    o = o || {};
    const c = ensure(); if (!c) return;
    if (!noiseBuf) {
      noiseBuf = c.createBuffer(1, c.sampleRate, c.sampleRate);
      const d = noiseBuf.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    }
    const t = c.currentTime + (o.when || 0);
    const src = c.createBufferSource(); src.buffer = noiseBuf;
    const f = c.createBiquadFilter();
    f.type = o.filter || 'highpass';
    f.frequency.setValueAtTime(o.freq || 1000, t);
    if (o.freqTo) f.frequency.exponentialRampToValueAtTime(o.freqTo, t + dur);
    const g = c.createGain();
    g.gain.setValueAtTime(o.vol == null ? 0.3 : o.vol, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    src.connect(f); f.connect(g); g.connect(sfxGain);
    src.start(t); src.stop(t + dur + 0.05);
  }

  function arp(notes, step, o) {
    notes.forEach(function (n, i) { tone(mtof(n), (o && o.len) || step * 1.6, Object.assign({}, o, { when: i * step })); });
  }

  const SFX = {
    click:   function () { tone(700, 0.07, { type: 'square', vol: 0.12 }); },
    slash:   function () {
      noise(0.22, { filter: 'bandpass', freq: 900, freqTo: 7000, vol: 0.5 });
      tone(2200, 0.15, { type: 'sawtooth', slide: 500, vol: 0.12 });
      tone(1320, 0.12, { type: 'triangle', vol: 0.2, when: 0.06 });
    },
    combo:   function (n) {
      const base = 72 + Math.min(n || 1, 12);
      tone(mtof(base), 0.1, { type: 'square', vol: 0.12, when: 0.08 });
      tone(mtof(base + 7), 0.15, { type: 'square', vol: 0.12, when: 0.15 });
    },
    correct: function () { tone(880, 0.12, { type: 'triangle', vol: 0.3 }); tone(1320, 0.2, { type: 'triangle', vol: 0.3, when: 0.08 }); },
    wrong:   function () { tone(260, 0.35, { type: 'square', slide: 110, vol: 0.15 }); },
    hit:     function () { noise(0.15, { filter: 'lowpass', freq: 2000, vol: 0.5 }); tone(240, 0.15, { type: 'square', slide: 80, vol: 0.18 }); },
    crit:    function () {
      noise(0.3, { filter: 'lowpass', freq: 3000, freqTo: 300, vol: 0.6 });
      tone(180, 0.3, { type: 'sawtooth', slide: 50, vol: 0.25 });
      arp([84, 88, 91, 96], 0.06, { type: 'square', vol: 0.12, len: 0.2 });
    },
    damage:  function () { tone(160, 0.4, { type: 'sawtooth', slide: 55, vol: 0.22 }); noise(0.25, { filter: 'lowpass', freq: 800, vol: 0.35 }); },
    coin:    function () { tone(988, 0.08, { type: 'square', vol: 0.12 }); tone(1319, 0.25, { type: 'square', vol: 0.12, when: 0.07 }); },
    gacha:   function () { for (let i = 0; i < 10; i++) tone(mtof(60 + i * 2), 0.08, { type: 'square', vol: 0.1, when: i * 0.11 }); },
    open:    function () { arp([79, 84, 88, 91], 0.07, { type: 'triangle', vol: 0.25 }); },
    win:     function () { arp([72, 76, 79, 84], 0.09, { type: 'square', vol: 0.13 }); },
    fanfare: function () {
      arp([67, 67, 67, 72], 0.12, { type: 'square', vol: 0.13, len: 0.14 });
      [72, 76, 79, 84].forEach(function (n) { tone(mtof(n), 0.8, { type: 'triangle', vol: 0.12, when: 0.55 }); });
    },
    lose:    function () { arp([72, 68, 65, 60], 0.18, { type: 'triangle', vol: 0.25, len: 0.3 }); },
    bossAlarm: function () { for (let i = 0; i < 3; i++) { tone(880, 0.18, { type: 'square', vol: 0.14, when: i * 0.32 }); tone(660, 0.18, { type: 'square', vol: 0.14, when: i * 0.32 + 0.16 }); } },
    unlock:  function () { arp([72, 79, 84, 88, 91, 96], 0.07, { type: 'triangle', vol: 0.22 }); },
    pop:     function () { tone(500, 0.1, { type: 'sine', slide: 1200, vol: 0.25 }); }
  };

  // ---- BGM（8分音符のくりかえし。0 は休み） ----
  const BGMS = {
    title:   { bpm: 118, mel: [72, 76, 79, 76, 77, 81, 79, 0, 76, 79, 84, 83, 81, 79, 77, 0], bass: [48, 0, 55, 0, 53, 0, 55, 0, 48, 0, 55, 0, 53, 0, 55, 0] },
    dungeon: { bpm: 128, mel: [69, 0, 72, 74, 76, 0, 74, 72, 69, 0, 67, 69, 72, 0, 71, 0], bass: [45, 45, 0, 45, 43, 43, 0, 43, 41, 41, 0, 41, 40, 0, 44, 0] },
    battle:  { bpm: 152, mel: [76, 76, 0, 76, 0, 72, 76, 0, 79, 0, 0, 0, 67, 0, 0, 0], bass: [40, 52, 40, 52, 43, 55, 43, 55, 45, 57, 45, 57, 43, 55, 47, 59] },
    boss:    { bpm: 168, mel: [64, 0, 63, 64, 0, 67, 0, 70, 69, 0, 68, 69, 0, 72, 71, 0], bass: [40, 40, 52, 40, 41, 41, 53, 41, 42, 42, 54, 42, 43, 43, 55, 31] },
    gacha:   { bpm: 108, mel: [79, 0, 76, 0, 81, 0, 79, 76, 77, 0, 74, 0, 79, 0, 0, 0], bass: [48, 0, 52, 0, 53, 0, 52, 0, 50, 0, 55, 0, 48, 0, 55, 0] }
  };

  function schedule() {
    if (!ctx || !bgmName) return;
    const song = BGMS[bgmName]; if (!song) return;
    const stepDur = 60 / song.bpm / 2;
    while (nextNoteTime < ctx.currentTime + 0.15) {
      const i = bgmStep % song.mel.length;
      const when = Math.max(0, nextNoteTime - ctx.currentTime);
      if (song.mel[i]) tone(mtof(song.mel[i]), stepDur * 0.9, { type: 'square', vol: 0.12, dest: bgmGain, when: when });
      if (song.bass[i]) tone(mtof(song.bass[i]), stepDur * 0.95, { type: 'triangle', vol: 0.25, dest: bgmGain, when: when });
      nextNoteTime += stepDur;
      bgmStep++;
    }
  }

  function startLoop() {
    stopLoop();
    if (!enabled || !bgmName || !ctx) return;
    bgmStep = 0;
    nextNoteTime = ctx.currentTime + 0.05;
    bgmTimer = setInterval(schedule, 40);
  }
  function stopLoop() { if (bgmTimer) { clearInterval(bgmTimer); bgmTimer = null; } }

  return {
    play: function (name, arg) {
      if (!enabled) return;
      const f = SFX[name];
      if (f) { try { f(arg); } catch (e) { /* 音が出なくてもゲームは続ける */ } }
    },
    playBgm: function (name) {
      if (name === bgmName && bgmTimer) return;
      bgmName = name || null;
      if (!bgmName) { stopLoop(); return; }
      if (ctx && enabled) startLoop();
    },
    stopBgm: function () { bgmName = null; stopLoop(); },
    /** さいしょのタップで よぶ（音を出せるようにする） */
    unlock: function () {
      if (!enabled) return;
      const wasNull = !ctx;
      if (!ensure()) return;
      if ((wasNull || !bgmTimer) && bgmName) startLoop();
    },
    setEnabled: function (on) {
      enabled = !!on;
      if (!enabled) stopLoop();
      else if (ensure() && bgmName) startLoop();
    },
    isEnabled: function () { return enabled; }
  };
})();
