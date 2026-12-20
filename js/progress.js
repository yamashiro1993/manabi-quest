/* =========================================================
 * Progress … ログインボーナス・デイリーミッション・しょうごう の しくみ
 *   画面の ひょうじ は game.js、ここは 「かぞえる・はんていする」だけ。
 *
 *   Progress.attach({ getData, save, onMissionDone, onTitleUnlock })
 *   Progress.track('kanjiCorrect')        できごとを 1かい きろく
 *   Progress.track('combo', 8)            mode:'max' の できごとは 数を わたす
 *   Progress.checkLogin()                 きょう はじめてなら ボーナスの 中身を かえす
 *   Progress.ensureDaily()                日づけが かわっていたら ミッションを つくりなおす
 *   Progress.claimMission(i)              ミッションの コインを うけとる（コイン数を かえす）
 * ========================================================= */
window.Progress = (function () {
  'use strict';

  const POOL = window.MISSION_POOL || [];
  const TITLES = window.TITLES || [];
  const LOGIN = window.LOGIN_BONUS || [10];
  const DAILY = Object.assign({ count: 3, allClearBonus: 30 }, window.DAILY_CONFIG || {});
  const MAX_EVENTS = { combo: true };

  let ctx = { getData: function () { return null; }, save: function () {}, onMissionDone: function () {}, onTitleUnlock: function () {} };

  // ---------- 日づけ（その きかいの じかんで かぞえる） ----------
  function dateKey(d) {
    const pad = function (n) { return (n < 10 ? '0' : '') + n; };
    return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
  }
  function today() { return dateKey(new Date()); }
  function yesterday() { const d = new Date(); d.setDate(d.getDate() - 1); return dateKey(d); }

  const randInt = function (a, b) { return Math.floor(Math.random() * (b - a + 1)) + a; };
  function shuffle(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); const t = a[i]; a[i] = a[j]; a[j] = t; }
    return a;
  }

  // ---------- 数の けいさん（しょうごう用） ----------
  const values = function (o) { return Object.keys(o || {}).map(function (k) { return o[k]; }); };
  const CALC = {
    kanjiTotal:   function (d) { return Math.max(d.kanji.totalCorrect || 0, d.stats.kanjiCorrect || 0); },
    monsterTotal: function (d) { return Math.max(d.kuku.wins || 0, d.stats.monsterDefeat || 0); },
    bestCombo:    function (d) { return Math.max(d.kanji.bestCombo || 0, d.stats.combo || 0); },
    crowns:       function (d) { return values(d.kanji.stages).filter(function (s) { return s && s.cleared; }).length; },
    perfects:     function (d) { return values(d.kanji.stages).filter(function (s) { return s && s.perfect; }).length; },
    areas:        function (d) { return Object.keys(d.kuku.cleared || {}).length; },
    zukan:        function (d) { return Object.keys(d.zukan || {}).length; },
    items:        function (d) { return Object.keys(d.items || {}).length; },
    loginDays:    function (d) { return d.login.days || 0; },
    loginStreak:  function (d) { return Math.max(d.login.best || 0, d.login.streak || 0); }
  };
  function statValue(key, d) {
    d = d || ctx.getData();
    if (!d || !key) return 0;
    return CALC[key] ? CALC[key](d) : (d.stats[key] || 0);
  }

  // ---------- しょうごう ----------
  function titleState(t, d) {
    d = d || ctx.getData();
    const value = t.stat ? statValue(t.stat, d) : 0;
    const unlocked = !t.stat || !!(d && d.title.unlocked[t.id]);
    return { value: Math.min(value, t.need), need: t.need, ratio: t.need ? Math.min(1, value / t.need) : 1, unlocked: unlocked };
  }
  /** 新しく かいほうされた しょうごうを かえす（そのまま セーブも する） */
  function checkTitles() {
    const d = ctx.getData(); if (!d) return [];
    const fresh = [];
    TITLES.forEach(function (t) {
      if (!t.stat || d.title.unlocked[t.id]) return;
      if (statValue(t.stat, d) >= t.need) { d.title.unlocked[t.id] = Date.now(); fresh.push(t); }
    });
    if (fresh.length) {
      ctx.save();
      fresh.forEach(function (t) { ctx.onTitleUnlock(t); });
    }
    return fresh;
  }
  function equippedTitle() {
    const d = ctx.getData();
    const id = d && d.title.equipped;
    return TITLES.find(function (t) { return t.id === id; }) || TITLES[0] || null;
  }
  function equipTitle(id) {
    const d = ctx.getData();
    const t = TITLES.find(function (x) { return x.id === id; });
    if (!d || !t || !titleState(t, d).unlocked) return false;
    d.title.equipped = id;
    ctx.save();
    return true;
  }

  // ---------- デイリーミッション ----------
  function makeMission(tpl, d) {
    let idx = randInt(0, tpl.needs.length - 1);
    if (tpl.requires === 'weak') {
      while (idx > 0 && tpl.needs[idx] > d.weak.length) idx--;
      if (tpl.needs[idx] > d.weak.length) return null;
    }
    return { id: tpl.id, need: tpl.needs[idx], reward: tpl.rewards[Math.min(idx, tpl.rewards.length - 1)], progress: 0, done: false, claimed: false };
  }
  function ensureDaily() {
    const d = ctx.getData(); if (!d) return null;
    const key = today();
    if (d.daily.date === key && d.daily.missions.length) return d.daily;
    const picked = [];
    const used = {};
    const tryCat = function (cat) {
      const list = shuffle(POOL.filter(function (t) { return !used[t.id] && (!cat || t.cat === cat); }));
      for (let i = 0; i < list.length; i++) {
        const m = makeMission(list[i], d);
        if (m) { used[m.id] = true; picked.push(m); return; }
      }
    };
    tryCat('kanji');
    tryCat('kuku');
    while (picked.length < DAILY.count && picked.length < POOL.length) {
      const before = picked.length;
      tryCat(null);
      if (picked.length === before) break;
    }
    d.daily = { date: key, missions: picked.slice(0, DAILY.count), bonusClaimed: false };
    ctx.save();
    return d.daily;
  }
  function templateOf(m) { return POOL.find(function (t) { return t.id === m.id; }) || null; }
  function missionText(m) { const t = templateOf(m); return t ? t.text.replace('{n}', m.need) : '？'; }
  function missionIcon(m) { const t = templateOf(m); return t ? t.icon : '🎯'; }
  function allDone() { const d = ctx.getData(); return !!(d && d.daily.missions.length && d.daily.missions.every(function (m) { return m.claimed; })); }

  function claimMission(i) {
    const d = ctx.getData(); if (!d) return 0;
    const m = d.daily.missions[i];
    if (!m || !m.done || m.claimed) return 0;
    m.claimed = true;
    ctx.save();
    return m.reward;
  }
  function claimAllBonus() {
    const d = ctx.getData(); if (!d || d.daily.bonusClaimed || !allDone()) return 0;
    d.daily.bonusClaimed = true;
    ctx.save();
    return DAILY.allClearBonus;
  }

  // ---------- できごとの きろく ----------
  function track(event, value) {
    const d = ctx.getData(); if (!d) return;
    if (value == null) value = 1;
    if (MAX_EVENTS[event]) d.stats[event] = Math.max(d.stats[event] || 0, value);
    else d.stats[event] = (d.stats[event] || 0) + value;

    // 日づけが かわっていたら ミッションを つくりなおしてから かぞえる
    if (d.daily.date !== today()) ensureDaily();
    const finished = [];
    d.daily.missions.forEach(function (m) {
      const t = templateOf(m);
      if (!t || t.event !== event || m.done) return;
      m.progress = t.mode === 'max' ? Math.max(m.progress, value) : m.progress + value;
      if (m.progress >= m.need) { m.progress = m.need; m.done = true; finished.push(m); }
    });
    ctx.save();
    finished.forEach(function (m) {
      ctx.onMissionDone(m);
      track('missionsDone', 1);
    });
    if (event !== 'missionsDone') checkTitles();
  }

  // ---------- ログインボーナス ----------
  /** きょう はじめて なら { coins, streak, day, days } を かえす。2かいめ以降は null */
  function checkLogin() {
    const d = ctx.getData(); if (!d) return null;
    const key = today();
    if (d.login.last === key) return null;
    d.login.streak = (d.login.last === yesterday()) ? (d.login.streak || 0) + 1 : 1;
    d.login.best = Math.max(d.login.best || 0, d.login.streak);
    d.login.days = (d.login.days || 0) + 1;
    d.login.last = key;
    const day = ((d.login.streak - 1) % LOGIN.length) + 1;
    ctx.save();
    return { coins: LOGIN[day - 1], streak: d.login.streak, day: day, days: d.login.days, table: LOGIN.slice() };
  }

  return {
    attach: function (c) { ctx = Object.assign(ctx, c); },
    today: today,
    track: track,
    statValue: statValue,
    checkLogin: checkLogin,
    ensureDaily: ensureDaily,
    missionText: missionText,
    missionIcon: missionIcon,
    claimMission: claimMission,
    claimAllBonus: claimAllBonus,
    allDone: allDone,
    allClearBonus: function () { return DAILY.allClearBonus; },
    checkTitles: checkTitles,
    titleState: titleState,
    equippedTitle: equippedTitle,
    equipTitle: equipTitle,
    TITLES: TITLES
  };
})();
