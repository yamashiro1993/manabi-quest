/* =========================================================
 * まなびクエスト  game.js
 *   ・画面きりかえ（タイトル / ホーム / かん字 / 九九 / ガチャ / ずかん）
 *   ・かん字ダンジョン（よみかたスライス）
 *   ・九九バトルRPG
 *   ・ガチャ / なかまずかん / そうび
 * ========================================================= */
(function () {
  'use strict';

  // ---------- データ・せってい ----------
  const KANJI = (window.KANJI_DATA || []).map(function (k, i) {
    // stage が ないデータは 16字ずつ じどうで ステージわけ
    return Object.assign({ stage: Math.floor(i / 16) + 1 }, k);
  });
  const STAGES = (window.KANJI_STAGES && window.KANJI_STAGES.length)
    ? window.KANJI_STAGES
    : Array.from(new Set(KANJI.map(function (k) { return k.stage; }))).map(function (n) { return { id: n, name: 'ステージ' + n, emoji: '⭐', color: '#9a8cff' }; });
  const AREAS = window.AREAS || [];
  const MONSTERS = window.MONSTERS || [];
  const ITEMS = window.GACHA_ITEMS || [];
  const GCONF = window.GACHA_CONFIG || { cost: 30, rates: { 1: 60, 2: 30, 3: 10 } };
  const Snd = window.AudioManager;
  const Save = window.SaveManager;
  const Prog = window.Progress;
  const Fx = window.Effects;

  const KANJI_PER_ROUND = 10;   // 1かいの もんだいすう
  const KANJI_LIVES = 4;        // ハートの かず
  const STAGE_CLEAR_COINS = 20; // ステージを はじめて クリアした ボーナス
  const KANJI_FALL_SEC = 13;    // いちばん ゆっくりの おちる じかん（びょう）
  const KANJI_STAGE_SPEEDUP = 0.2;  // ステージが 1つ すすむごとに はやくなる びょう
  const KANJI_COMBO_SPEEDUP = 0.2;  // コンボ 1つごとに はやくなる びょう
  const KANJI_FALL_MIN = 8;     // いちばん はやい おちる じかん
  const CRIT_MS = 3000;         // かいしんの いちげき の じかん
  const BASE_ATK = 20;          // ゆうしゃの こうげきりょく
  const PLAYER_BASE_HP = 100;
  const HEAL_BETWEEN = 20;
  const SECRET_CHANCE = 0.25;   // ぜんぶまぜて で ひみつの ボスが でる かくりつ      // つぎの モンスターに いくときの かいふく
  const TYPE_LABEL = { weapon: 'ぶき', charm: 'おまもり', pet: 'ペット' };
  const TYPE_ICON = { weapon: '⚔️', charm: '🍀', pet: '🐾' };
  const SCREEN_BGM = { title: 'title', home: 'title', 'kanji-stage': 'dungeon', titles: 'title', kanji: 'dungeon', 'kuku-select': 'battle', kuku: 'battle', gacha: 'gacha', zukan: 'title' };

  // ---------- べんり関数 ----------
  const $ = function (s, r) { return (r || document).querySelector(s); };
  const $$ = function (s, r) { return Array.from((r || document).querySelectorAll(s)); };
  const randInt = function (a, b) { return Math.floor(Math.random() * (b - a + 1)) + a; };
  const pick = function (a) { return a[Math.floor(Math.random() * a.length)]; };
  function shuffle(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); const t = a[i]; a[i] = a[j]; a[j] = t; }
    return a;
  }
  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; });
  }
  const monsterById = function (id) { return MONSTERS.find(function (m) { return m.id === id; }); };
  const itemById = function (id) { return ITEMS.find(function (i) { return i.id === id; }); };
  const kanjiByChar = function (k) { return KANJI.find(function (x) { return x.kanji === k; }); };
  const areaById = function (id) { return AREAS.find(function (a) { return a.id === id; }); };
  const stars = function (n) { return '★'.repeat(n) + '☆'.repeat(3 - n); };

  // 画面をかえたら ぜんぶ とめられる タイマー
  let timers = [];
  function later(fn, ms) {
    const id = setTimeout(function () { timers = timers.filter(function (t) { return t !== id; }); fn(); }, ms);
    timers.push(id);
    return id;
  }
  function clearTimers() { timers.forEach(clearTimeout); timers = []; }
  function restartAnim(el, cls) { el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls); }

  // ---------- セーブデータ ----------
  let data = null;
  function save() { if (data) Save.save(); }
  function addCoins(n) { if (!data || n <= 0) return; data.coins += n; save(); updateTopbar(true); Prog.track('coinsEarned', n); }

  // そうびの ボーナス（ぶき・おまもり・ペット ぜんぶの ごうけい）
  function equipStat(key) {
    if (!data) return 0;
    return ['weapon', 'charm', 'pet'].reduce(function (sum, t) {
      const it = itemById(data.equip[t]);
      return sum + (it && it[key] ? it[key] : 0);
    }, 0);
  }
  const atkBonus = function () { return equipStat('atk'); };
  const coinRate = function () { return 1 + equipStat('coin') / 100; };
  const hpBonus = function () { return equipStat('hp'); };
  function effectText(it) {
    const parts = [];
    if (it.atk) parts.push('⚔️こうげき+' + it.atk);
    if (it.coin) parts.push('🪙コイン+' + it.coin + '%');
    if (it.hp) parts.push('❤️HP+' + it.hp);
    return parts.join(' ');
  }
  function statsText() {
    return '⚔️ ' + (BASE_ATK + atkBonus()) + '　❤️ ' + (PLAYER_BASE_HP + hpBonus()) + '　🪙 ×' + coinRate().toFixed(2).replace(/0$/, '');
  }
  /** そうびが 見た目に でる ゆうしゃ（ぶき・おまもり・ペット の アイコンつき） */
  function heroHTML(size) {
    const w = data && itemById(data.equip.weapon);
    const c = data && itemById(data.equip.charm);
    const p = data && itemById(data.equip.pet);
    return '<span class="hero hero-' + (size || 'm') + '">' +
      '<span class="hero-body">🧒' +
      (c ? '<span class="hero-charm">' + c.emoji + '</span>' : '') +
      (w ? '<span class="hero-weapon rar-' + w.rarity + '">' + w.emoji + '</span>' : '') +
      '</span>' +
      (p ? '<span class="hero-pet rar-' + p.rarity + '">' + p.emoji + '</span>' : '') +
      '</span>';
  }

  // ---------- 画面きりかえ ----------
  let cleanup = null;
  function show(name) {
    if (cleanup) { const f = cleanup; cleanup = null; f(); }
    clearTimers();
    closeModal();
    $$('.screen').forEach(function (s) { s.classList.toggle('active', s.id === 'screen-' + name); });
    document.body.dataset.screen = name;
    Snd.playBgm(SCREEN_BGM[name] || null);
    updateTopbar();
  }

  function updateTopbar(bump) {
    const box = $('#top-player');
    if (!data || document.body.dataset.screen === 'title') { box.classList.add('hidden'); return; }
    box.classList.remove('hidden');
    $('#top-name').textContent = data.name;
    $('#top-coins').textContent = data.coins;
    if (bump) restartAnim($('#top-coin-box'), 'bump');
  }

  // ---------- ポップアップ・おしらせ ----------
  function openModal(html, buttons, opts) {
    buttons = buttons || [];
    $('#modal-body').innerHTML = html;
    const bar = $('#modal-buttons');
    bar.innerHTML = '';
    buttons.forEach(function (b) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'btn ' + (b.cls || 'btn-blue');
      btn.textContent = b.label;
      btn.addEventListener('click', function () {
        Snd.play('click');
        if (b.before) b.before();
        closeModal();
        if (b.onClick) b.onClick();
      });
      bar.appendChild(btn);
    });
    $('#modal .modal-box').className = 'modal-box ' + ((opts && opts.cls) || '');
    $('#modal').classList.remove('hidden');
  }
  function closeModal() { $('#modal').classList.add('hidden'); }

  let toastTimer = null;
  function toast(msg) {
    const t = $('#toast');
    t.textContent = msg;
    t.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { t.classList.remove('show'); }, 2200);
  }
  function flash(color) { const f = $('#flash'); f.className = 'flash'; void f.offsetWidth; f.className = 'flash ' + color; }
  function shakeScreen() { restartAnim($('#app'), 'shake'); later(function () { $('#app').classList.remove('shake'); }, 500); }

  // ---------- おと ボタン ----------
  function renderSoundBtn() {
    const on = Snd.isEnabled();
    const b = $('#btn-sound');
    b.textContent = on ? '🔊 おと ON' : '🔇 おと OFF';
    b.classList.toggle('off', !on);
  }
  function initSound() {
    Snd.setEnabled(Save.getSettings().sound !== false);
    renderSoundBtn();
    $('#btn-sound').addEventListener('click', function () {
      const on = !Snd.isEnabled();
      Snd.setEnabled(on);
      Save.setSettings({ sound: on });
      renderSoundBtn();
      if (on) Snd.play('click');
    });
    // ブラウザは タップするまで 音が出せないので、タップのたびに かくにん
    document.addEventListener('pointerdown', function () { Snd.unlock(); }, true);
    document.addEventListener('keydown', function () { Snd.unlock(); }, true);
  }

  // =========================================================
  //  タイトル（スロットえらび）
  // =========================================================
  function goTitle() {
    show('title');
    renderTitle();
  }
  function renderTitle() {
    $('#save-warning').classList.toggle('hidden', Save.isPersistent());
    const list = $('#slot-list');
    list.innerHTML = '';
    Save.SLOTS.forEach(function (n) {
      const d = Save.peek(n);
      const card = document.createElement('div');
      card.className = 'slot-card slot-' + n;
      if (d) {
        const mons = Object.keys(d.zukan).length;
        const clears = Object.keys(d.kuku.cleared).length;
        card.innerHTML =
          '<div class="slot-no">スロット' + n + '</div>' +
          '<div class="slot-name">' + esc(d.name) + '</div>' +
          (function () {
            const t = Prog.TITLES.find(function (x) { return x.id === d.title.equipped; }) || Prog.TITLES[0];
            return t ? '<div class="slot-title">' + t.emoji + ' ' + esc(t.name) + '</div>' : '';
          })() +
          '<div class="slot-stats"><span>🪙 ' + d.coins + '</span><span>👾 ' + mons + '/' + MONSTERS.length + '</span><span>⭐ ' + clears + '/' + AREAS.length + '</span></div>' +
          '<button class="btn btn-orange btn-big" data-act="play" type="button">▶ つづきから</button>' +
          '<div class="slot-sub"><button class="btn btn-small btn-white" data-act="rename" type="button">✏️ なまえ</button>' +
          '<button class="btn btn-small btn-gray" data-act="reset" type="button">🗑️ けす</button></div>';
      } else {
        card.innerHTML =
          '<div class="slot-no">スロット' + n + '</div>' +
          '<div class="slot-empty">まだ だれも<br>あそんでいないよ</div>' +
          '<button class="btn btn-green btn-big" data-act="new" type="button">✨ はじめから</button>';
      }
      card.addEventListener('click', function (e) {
        const b = e.target.closest('button'); if (!b) return;
        Snd.play('click');
        const act = b.dataset.act;
        if (act === 'play') { data = Save.select(n); goHome(); }
        else if (act === 'new') askName(n, 'プレイヤー' + n, function (name) { data = Save.select(n); data.name = name; save(); goHome(); });
        else if (act === 'rename') askName(n, d.name, function (name) { Save.update(n, function (x) { x.name = name; }); renderTitle(); });
        else if (act === 'reset') confirmReset(n, d.name);
      });
      list.appendChild(card);
    });
  }
  function askName(n, current, done) {
    openModal(
      '<h2>✏️ なまえを いれてね</h2><p>スロット' + n + '（8もじまで）</p>' +
      '<input id="name-input" class="name-input" maxlength="8" value="' + esc(current) + '" autocomplete="off">',
      [
        { label: 'やめる', cls: 'btn-gray' },
        { label: 'けってい！', cls: 'btn-green', before: function () {
          const v = ($('#name-input').value || '').trim().slice(0, 8);
          askName.result = v || current;
        }, onClick: function () { done(askName.result); } }
      ]
    );
    const input = $('#name-input');
    setTimeout(function () { input.focus(); input.select(); }, 50);
    input.addEventListener('keydown', function (e) { if (e.key === 'Enter') $('#modal-buttons .btn-green').click(); });
  }
  function confirmReset(n, name) {
    openModal(
      '<h2>🗑️ ほんとうに けす？</h2><p>「' + esc(name) + '」の データが<br>ぜんぶ きえちゃうよ。</p>',
      [
        { label: 'やめる', cls: 'btn-blue' },
        { label: 'けす', cls: 'btn-pink', onClick: function () {
          Save.reset(n);
          if (Save.currentSlot() === null) data = null;
          toast('スロット' + n + ' を けしたよ');
          renderTitle();
        } }
      ]
    );
  }

  // =========================================================
  //  ホーム
  // =========================================================
  function goHome() {
    if (!data) { goTitle(); return; }
    show('home');
    renderHome();
    maybeLoginBonus();
  }

  // ---- ログインボーナス ----
  function maybeLoginBonus() {
    const r = Prog.checkLogin();
    if (!r) return false;
    addCoins(r.coins);
    const cal = r.table.map(function (c, i) {
      const day = i + 1;
      const cls = day < r.day ? 'got' : day === r.day ? 'today' : '';
      return '<div class="lb-day ' + cls + '"><small>' + day + 'にちめ</small><span>' + (day === r.table.length ? '🎁' : '🪙') + '</span><b>' + c + '</b>' +
        (day <= r.day ? '<i class="lb-stamp">✔</i>' : '') + '</div>';
    }).join('');
    openModal(
      '<div class="lb-title">🌞 きょうの ボーナス！</div>' +
      '<div class="lb-cal">' + cal + '</div>' +
      '<p class="coin-get">🪙 +' + r.coins + ' コイン</p>' +
      '<p>' + (r.streak >= 2 ? '🔥 ' + r.streak + 'にち れんぞく！ すごい！' : 'まいにち あそぶと コインが どんどん ふえるよ！') + '</p>' +
      '<p style="font-size:16px">きょうの ミッションにも ちょうせん しよう！</p>',
      [{ label: 'やったー！', cls: 'btn-orange', onClick: renderHome }],
      { cls: 'login-modal' }
    );
    Snd.play('fanfare');
    Fx.coinRain(45);
    Fx.celebrate('small');
    Prog.checkTitles();
    return true;
  }

  // ---- デイリーミッション ----
  function renderMissions() {
    const daily = Prog.ensureDaily();
    if (!daily) return;
    const now = new Date();
    $('#mission-date').textContent = (now.getMonth() + 1) + 'がつ' + now.getDate() + 'にち';
    let html = daily.missions.map(function (m, i) {
      const pct = Math.round(m.progress / m.need * 100);
      const right = m.claimed
        ? '<span class="ms-done">✅</span>'
        : m.done
          ? '<button type="button" class="ms-claim" data-claim="' + i + '">うけとる<br>🪙' + m.reward + '</button>'
          : '<span class="ms-reward">🪙' + m.reward + '</span>';
      return '<div class="ms-row' + (m.claimed ? ' claimed' : m.done ? ' ready' : '') + '">' +
        '<span class="ms-icon">' + Prog.missionIcon(m) + '</span>' +
        '<div class="ms-body"><div class="ms-text">' + esc(Prog.missionText(m)) + '</div>' +
        '<div class="ms-bar"><i style="width:' + pct + '%"></i></div></div>' +
        '<span class="ms-count">' + m.progress + '/' + m.need + '</span>' + right + '</div>';
    }).join('');
    if (Prog.allDone()) {
      html += daily.bonusClaimed
        ? '<div class="ms-all done">🎉 きょうの ミッション ぜんぶ クリア！ また あしたね</div>'
        : '<button type="button" class="ms-all" data-claim="all">🎉 ぜんぶ たっせい！ ボーナス 🪙' + Prog.allClearBonus() + ' うけとる</button>';
    }
    $('#mission-list').innerHTML = html;
  }

  function claimFromHome(btn) {
    const key = btn.dataset.claim;
    let coins = 0;
    if (key === 'all') {
      coins = Prog.claimAllBonus();
      if (!coins) return;
      Fx.celebrate('big');
      Fx.coinRain(40);
      Snd.play('fanfare');
      toast('🎉 ぜんぶ たっせい！ 🪙+' + coins);
    } else {
      coins = Prog.claimMission(Number(key));
      if (!coins) return;
      Fx.burstAt(btn);
      Snd.play('coin');
      Snd.play('unlock');
      toast('🎯 ミッション クリア！ 🪙+' + coins);
    }
    addCoins(coins);
    renderMissions();
    if (Prog.allDone() && !data.daily.bonusClaimed) later(function () { Snd.play('pop'); }, 300);
  }

  // ---- しょうごう ----
  function renderTitleBadge() {
    const t = Prog.equippedTitle();
    const b = $('#home-title');
    if (!t) { b.classList.add('hidden'); return; }
    b.className = 'title-badge r' + t.rank;
    b.innerHTML = '<span class="tb-label">しょうごう</span> ' + t.emoji + ' ' + esc(t.name) + ' <span class="tb-edit">▸</span>';
  }

  function goTitles() {
    show('titles');
    renderTitles();
  }
  function renderTitles() {
    const eq = data.title.equipped;
    let count = 0;
    $('#titles-grid').innerHTML = Prog.TITLES.map(function (t, i) {
      const st = Prog.titleState(t);
      if (st.unlocked) count++;
      return '<button type="button" class="title-card r' + t.rank + (st.unlocked ? ' unlocked' : ' locked') + (eq === t.id ? ' equipped' : '') +
        '" data-title="' + t.id + '" style="animation-delay:' + (i * 0.02) + 's">' +
        (eq === t.id ? '<span class="tc-eq">かざりちゅう</span>' : '') +
        '<span class="tc-emoji">' + (st.unlocked ? t.emoji : '🔒') + '</span>' +
        '<span class="tc-name">' + esc(t.name) + '</span>' +
        '<small class="tc-desc">' + esc(t.desc) + '</small>' +
        (t.stat ? '<span class="tc-bar"><i style="width:' + Math.round(st.ratio * 100) + '%"></i></span><small class="tc-num">' + st.value + ' / ' + t.need + '</small>' : '') +
        '</button>';
    }).join('');
    $('#titles-count').textContent = count + '/' + Prog.TITLES.length;
  }

  function renderHome() {
    $('#home-name').textContent = data.name;
    $('#home-avatar').innerHTML = heroHTML('l');
    $('#kanji-progress-home').textContent = '👑 ' + crownCount() + '/' + STAGES.length;
    const w = data.weak.length;
    $('#revenge-badge').textContent = w;
    $('#menu-revenge').classList.toggle('disabled', w === 0);
    $('#home-stats').innerHTML =
      '<span>🏆 かん字ベスト ' + data.kanji.bestScore + '</span>' +
      '<span>👾 なかま ' + Object.keys(data.zukan).length + '/' + MONSTERS.length + '</span>' +
      '<span>⭐ クリア ' + Object.keys(data.kuku.cleared).length + '/' + AREAS.length + '</span>' +
      '<span class="stat-line">' + statsText() + '</span>';
    renderTitleBadge();
    renderMissions();
    Prog.checkTitles();
  }

  // =========================================================
  //  ゲーム1：かん字ダンジョン！よみかたスライス
  // =========================================================
  let KG = null; // いまの ゲームの じょうたい

  function addWeak(k) {
    if (data.weak.indexOf(k) === -1) { data.weak.push(k); save(); return true; }
    return false;
  }
  function removeWeak(k) {
    const i = data.weak.indexOf(k);
    if (i !== -1) { data.weak.splice(i, 1); save(); return true; }
    return false;
  }

  // ---- ステージ ----
  const stageRec = function (n) { return data.kanji.stages[n] || null; };
  const stageKanji = function (n) { return KANJI.filter(function (k) { return k.stage === n; }); };
  function stageUnlocked(n) {
    const i = STAGES.findIndex(function (st) { return st.id === n; });
    if (i <= 0) return true;
    const prev = stageRec(STAGES[i - 1].id);
    return !!(prev && prev.cleared);
  }
  function crownCount() { return STAGES.filter(function (st) { const r = stageRec(st.id); return r && r.cleared; }).length; }

  function goKanjiStages() {
    show('kanji-stage');
    $('#kanji-crowns').textContent = crownCount() + '/' + STAGES.length;
    const g = $('#stage-grid');
    g.innerHTML = STAGES.map(function (st, i) {
      const rec = stageRec(st.id);
      const open = stageUnlocked(st.id);
      const ks = stageKanji(st.id);
      const cls = 'stage-card' + (open ? '' : ' locked') + (rec && rec.cleared ? ' cleared' : '') + (rec && rec.perfect ? ' perfect' : '');
      return '<button type="button" class="' + cls + '" data-stage="' + st.id + '" style="--sc:' + st.color + ';animation-delay:' + (i * 0.03) + 's">' +
        (rec && rec.cleared ? '<span class="stage-crown" title="クリア">👑</span>' : '') +
        '<span class="stage-no">ステージ ' + st.id + '</span>' +
        '<span class="stage-emoji">' + (open ? st.emoji : '🔒') + '</span>' +
        '<span class="stage-name">' + esc(st.name) + '</span>' +
        '<span class="stage-kanji">' + (open ? esc(ks.map(function (k) { return k.kanji; }).join('')) : 'まえの ステージを クリアしよう') + '</span>' +
        '<span class="stage-best">' + (rec ? 'ベスト ' + rec.best + (rec.perfect ? '　✨パーフェクト' : '') : (open ? 'NEW!' : '')) + '</span>' +
        '</button>';
    }).join('');
  }

  function startKanji(mode, stageNo) {
    if (!KANJI.length) { toast('かん字データが ないよ'); return; }
    let list;
    if (mode === 'revenge') {
      list = data.weak.map(kanjiByChar).filter(Boolean);
      if (!list.length) { toast('にがてな かん字は ないよ！ すごい！'); return; }
      list = shuffle(list).slice(0, KANJI_PER_ROUND);
    } else {
      if (!stageUnlocked(stageNo)) { toast('まだ ひらいていないよ'); return; }
      list = shuffle(stageKanji(stageNo));
      if (!list.length) { toast('このステージの かん字が ないよ'); return; }
    }
    const stage = STAGES.find(function (st) { return st.id === stageNo; }) || null;
    show('kanji');
    KG = {
      mode: mode, stage: stage, queue: list, idx: -1, hearts: KANJI_LIVES, score: 0, combo: 0, maxCombo: 0,
      correct: 0, raw: 0, block: null, q: null, y: 0, speed: 0, raf: 0, last: 0,
      locked: true, paused: false, running: true, newWeak: [], conquered: []
    };
    cleanup = stopKanji;
    $$('.kanji-block, .slice-half, .slash-line, .spark, .combo-pop, .slash-weapon', $('#kanji-field')).forEach(function (e) { e.remove(); });
    $('#kanji-choices').innerHTML = '';
    $('#kanji-mode-label').textContent = mode === 'revenge' ? '🔥 にがてリベンジ' : stage.emoji + ' ' + stage.name;
    $('#kanji-stage-chip').innerHTML = mode === 'revenge' ? '🔥 リベンジ' : 'ステージ <b>' + stage.id + '</b>';
    $('#kanji-hero').innerHTML = heroHTML('m');
    updateKanjiHud();
    fieldMsg('よーい…');
    later(function () { fieldMsg('スタート！'); Snd.play('pop'); }, 900);
    later(nextKanji, 1600);
    KG.raf = requestAnimationFrame(kanjiLoop);
  }

  function stopKanji() {
    if (!KG) return;
    KG.running = false;
    cancelAnimationFrame(KG.raf);
    KG = null;
  }

  function fieldMsg(text) {
    const m = $('#kanji-msg');
    m.textContent = text;
    restartAnim(m, 'show');
  }

  function updateKanjiHud() {
    if (!KG) return;
    let h = '';
    for (let i = 0; i < KANJI_LIVES; i++) h += '<span class="' + (i < KG.hearts ? '' : 'lost') + '">❤️</span>';
    $('#kanji-hearts').innerHTML = h;
    $('#kanji-progress').textContent = Math.max(0, Math.min(KG.idx + 1, KG.queue.length)) + '/' + KG.queue.length;
    $('#kanji-score').textContent = KG.score;
    $('#kanji-combo').textContent = KG.combo;
    $('.combo-box').classList.toggle('hot', KG.combo >= 3);
  }

  function makeDistractors(q, n) {
    const out = [];
    const add = function (y) { if (y && y !== q.yomi && out.indexOf(y) === -1 && out.length < n) out.push(y); };
    shuffle(q.ng || []).forEach(add);
    // にている よみを えらぶ：もじすうが ちかい・おくりがなが おなじ
    const seen = {};
    KANJI.forEach(function (k) {
      if (k.yomi === q.yomi || seen[k.yomi]) return;
      let score = Math.abs(k.yomi.length - q.yomi.length) + Math.random() * 1.6;
      if (q.okuri) score += k.yomi.slice(-q.okuri.length) === q.okuri ? -1.5 : 1.5;
      else if (k.okuri) score += 1.5;
      seen[k.yomi] = score;
    });
    Object.keys(seen).sort(function (a, b) { return seen[a] - seen[b]; }).forEach(add);
    return out;
  }

  function kanjiFace(q) {
    return '<span class="kb-kanji">' + esc(q.kanji) + '</span>' + (q.okuri ? '<span class="kb-okuri">' + esc(q.okuri) + '</span>' : '');
  }

  function nextKanji() {
    if (!KG || !KG.running) return;
    KG.idx++;
    if (KG.idx >= KG.queue.length || KG.hearts <= 0) { endKanji(); return; }
    const q = KG.queue[KG.idx];
    const field = $('#kanji-field');
    const block = document.createElement('div');
    block.className = 'kanji-block';
    block.innerHTML = kanjiFace(q);
    field.appendChild(block);
    const bw = block.offsetWidth;
    const fw = field.clientWidth;
    block.style.left = randInt(16, Math.max(16, fw - bw - 16)) + 'px';
    KG.block = block;
    KG.q = q;
    KG.y = -block.offsetHeight;
    block.style.transform = 'translateY(' + KG.y + 'px)';
    // コンボが つづくと すこしずつ はやくなる
    const stageSlow = KG.stage ? (KG.stage.id - 1) * KANJI_STAGE_SPEEDUP : 0;
    const sec = Math.max(KANJI_FALL_MIN, KANJI_FALL_SEC - stageSlow - KG.combo * KANJI_COMBO_SPEEDUP);
    KG.fallSec = sec;
    renderKanjiChoices(q);
    updateKanjiHud();
    KG.last = performance.now();
    KG.locked = false;
  }

  function kanjiLoop(ts) {
    if (!KG || !KG.running) return;
    const dt = Math.min(0.05, Math.max(0, (ts - KG.last) / 1000));
    KG.last = ts;
    if (!KG.locked && !KG.paused && KG.block) {
      const field = $('#kanji-field');
      const fh = field.clientHeight;
      const bh = KG.block.offsetHeight;
      // うえ（-bh）から ゆか（fh - bh - 14）まで ちょうど fallSec びょうで おちる
      KG.y += (fh - 14) / KG.fallSec * dt;
      KG.block.style.transform = 'translateY(' + KG.y + 'px)';
      if (KG.y >= fh - bh - 14) kanjiWrong(null);
    }
    KG.raf = requestAnimationFrame(kanjiLoop);
  }

  function renderKanjiChoices(q) {
    const box = $('#kanji-choices');
    box.innerHTML = '';
    shuffle([q.yomi].concat(makeDistractors(q, 2))).forEach(function (y) {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'choice';
      b.textContent = y;
      b.dataset.yomi = y;
      b.style.setProperty('--len', Math.max(2, y.length)); // もじすうで 大きさを かえて 1ぎょうに おさめる
      b.addEventListener('click', function () { answerKanji(b); });
      box.appendChild(b);
    });
  }

  function answerKanji(btn) {
    if (!KG || KG.locked || KG.paused || !KG.block) return;
    KG.locked = true;
    $$('#kanji-choices .choice').forEach(function (b) { b.disabled = true; });
    if (btn.dataset.yomi === KG.q.yomi) kanjiCorrect(btn);
    else kanjiWrong(btn);
  }

  function kanjiCorrect(btn) {
    const q = KG.q;
    btn.classList.add('ok');
    Snd.play('slash');
    KG.combo++;
    KG.maxCombo = Math.max(KG.maxCombo, KG.combo);
    KG.correct++;
    Prog.track('kanjiCorrect');
    Prog.track('combo', KG.combo);
    KG.score += 100 + (KG.combo - 1) * 20;
    KG.raw += 1 + Math.floor(KG.combo / 3);
    if (KG.combo >= 2) Snd.play('combo', KG.combo);
    if (KG.mode === 'revenge' && removeWeak(q.kanji)) { KG.conquered.push(q.kanji); Prog.track('revengeConquer'); }
    sliceEffect(KG.block, q);
    KG.block = null;
    updateKanjiHud();
    later(nextKanji, 700);
  }

  /** btn が null のときは 下までおちた（じかんぎれ） */
  function kanjiWrong(btn) {
    if (!KG) return;
    KG.locked = true;
    const q = KG.q;
    const block = KG.block;
    KG.block = null;
    Snd.play('wrong');
    $$('#kanji-choices .choice').forEach(function (b) {
      b.disabled = true;
      if (b.dataset.yomi === q.yomi) b.classList.add('reveal');
    });
    if (btn) btn.classList.add('ng');
    KG.combo = 0;
    KG.hearts--;
    if (addWeak(q.kanji)) KG.newWeak.push(q.kanji);
    if (block) {
      block.classList.add('miss');
      const r = document.createElement('span');
      r.className = 'reveal-yomi';
      r.textContent = q.yomi;
      block.appendChild(r);
    }
    restartAnim($('#kanji-field'), 'shake');
    fieldMsg(btn ? 'ざんねん！' : 'じかんぎれ！');
    updateKanjiHud();
    later(function () {
      if (block) block.remove();
      if (KG && KG.hearts <= 0) endKanji(); else nextKanji();
    }, 1700);
  }

  function sliceEffect(block, q) {
    const field = $('#kanji-field');
    const x = block.offsetLeft;
    const y = KG.y;
    const w = block.offsetWidth;
    const hgt = block.offsetHeight;
    block.remove();

    ['l', 'r'].forEach(function (side) {
      const half = document.createElement('div');
      half.className = 'slice-half ' + side;
      half.style.left = x + 'px';
      half.style.top = y + 'px';
      half.innerHTML = '<div class="kanji-block">' + kanjiFace(q) + '</div>';
      field.appendChild(half);
      setTimeout(function () { half.remove(); }, 800);
    });
    const line = document.createElement('div');
    line.className = 'slash-line';
    line.style.width = (w * 1.8) + 'px';
    line.style.left = (x - w * 0.4) + 'px';
    line.style.top = (y + hgt / 2 - 4) + 'px';
    field.appendChild(line);
    setTimeout(function () { line.remove(); }, 400);

    const wpn = itemById(data.equip.weapon);
    const sw = document.createElement('div');
    sw.className = 'slash-weapon';
    sw.textContent = wpn ? wpn.emoji : '🗡️';
    sw.style.left = (x + w / 2 - 30) + 'px';
    sw.style.top = (y + hgt / 2 - 30) + 'px';
    field.appendChild(sw);
    setTimeout(function () { sw.remove(); }, 450);

    for (let i = 0; i < 10; i++) {
      const s = document.createElement('div');
      s.className = 'spark';
      const ang = Math.random() * Math.PI * 2;
      const dist = 50 + Math.random() * 70;
      s.style.left = (x + w / 2) + 'px';
      s.style.top = (y + hgt / 2) + 'px';
      s.style.setProperty('--dx', Math.cos(ang) * dist + 'px');
      s.style.setProperty('--dy', Math.sin(ang) * dist + 'px');
      field.appendChild(s);
      setTimeout(function () { s.remove(); }, 650);
    }

    const pop = document.createElement('div');
    pop.className = 'combo-pop';
    pop.style.left = Math.min(Math.max(x + w / 2, 90), field.clientWidth - 90) + 'px';
    pop.style.top = Math.max(10, y - 30) + 'px';
    pop.innerHTML = '<span class="big">スパッ！</span><span class="small">' + esc(q.yomi) +
      (KG.combo >= 2 ? '　' + KG.combo + ' コンボ！' : '') + '</span>';
    field.appendChild(pop);
    setTimeout(function () { pop.remove(); }, 1000);
  }

  function pauseKanji() {
    if (!KG) { goHome(); return; }
    KG.paused = true;
    openModal('<h2>✋ ひとやすみ</h2><p>ゲームを やめる？</p>', [
      { label: '▶ つづける', cls: 'btn-green', onClick: function () { if (KG) { KG.paused = false; KG.last = performance.now(); } } },
      { label: 'ホームへ もどる', cls: 'btn-gray', onClick: goHome }
    ]);
  }

  function endKanji() {
    if (!KG || !KG.running) return;
    const st = KG;
    st.running = false;
    cancelAnimationFrame(st.raf);
    const total = st.queue.length;
    const cleared = st.hearts > 0;
    const perfect = st.correct === total;
    let bonus = 0;
    if (cleared) bonus += 5;
    if (perfect && total >= 5) bonus += 5;
    const coins = Math.ceil((st.raw + bonus) * coinRate());
    data.kanji.plays++;
    if (cleared) data.kanji.clears++;
    data.kanji.totalCorrect += st.correct;
    const best = st.score > data.kanji.bestScore;
    data.kanji.bestScore = Math.max(data.kanji.bestScore, st.score);
    data.kanji.bestCombo = Math.max(data.kanji.bestCombo, st.maxCombo);
    // ステージの きろく
    let firstClear = false, unlocked = null, stageBonus = 0;
    if (st.mode !== 'revenge' && st.stage) {
      const id = st.stage.id;
      const rec = data.kanji.stages[id] || { cleared: false, perfect: false, best: 0 };
      rec.best = Math.max(rec.best || 0, st.score);
      if (cleared && !rec.cleared) {
        firstClear = true;
        stageBonus = Math.ceil(STAGE_CLEAR_COINS * coinRate());
        const i = STAGES.findIndex(function (x) { return x.id === id; });
        unlocked = STAGES[i + 1] || null;
      }
      if (cleared) rec.cleared = true;
      if (perfect) rec.perfect = true;
      data.kanji.stages[id] = rec;
    }
    addCoins(coins + stageBonus);
    save();
    if (st.mode !== 'revenge' && cleared) Prog.track('stageClear');
    if (st.mode !== 'revenge' && perfect) Prog.track('perfectStage');
    Snd.play(cleared ? 'fanfare' : 'lose');
    $('#kanji-choices').innerHTML = '';

    const title = st.mode === 'revenge'
      ? (perfect ? 'パーフェクト！' : cleared ? 'リベンジ せいこう！' : 'ざんねん… また ちょうせんしよう！')
      : (perfect ? 'ステージ ' + st.stage.id + ' パーフェクト！' : cleared ? 'ステージ ' + st.stage.id + ' クリア！' : 'ざんねん… また ちょうせんしよう！');
    let html = '<div class="result-big">' + (cleared && st.mode !== 'revenge' ? '👑' : perfect ? '🏆' : cleared ? '🎉' : '💦') + '</div>' +
      '<h2>' + title + '</h2>' +
      '<div class="result-table">' +
      '<span>せいかい</span><b>' + st.correct + ' / ' + total + '</b>' +
      '<span>スコア</span><b>' + st.score + (best ? ' 🆕' : '') + '</b>' +
      '<span>さいだいコンボ</span><b>' + st.maxCombo + '</b></div>' +
      '<p class="coin-get">🪙 +' + coins + ' コイン</p>';
    if (firstClear) html += '<p class="crown-get">👑 おうかんを ゲット！ ボーナス 🪙+' + stageBonus + '</p>';
    if (unlocked) html += '<p class="unlock-msg">🔓 ステージ ' + unlocked.id + '「' + esc(unlocked.name) + '」が ひらいた！</p>';
    if (st.mode !== 'revenge' && !cleared) html += '<p>ハートを のこして さいごまで いけば クリアだよ！</p>';
    if (st.conquered.length) html += '<p>💪 こくふく した かん字</p><div class="weak-list" style="color:var(--green-d)">' + esc(st.conquered.join('')) + '</div>';
    if (st.newWeak.length) html += '<p>📝 にがてリストに ついか</p><div class="weak-list">' + esc(st.newWeak.join('')) + '</div>';

    const mode = st.mode;
    const sid = st.stage && st.stage.id;
    const buttons = [];
    if (mode === 'revenge') {
      if (data.weak.length) buttons.push({ label: '🔥 もういちど リベンジ', cls: 'btn-orange', onClick: function () { startKanji('revenge'); } });
      buttons.push({ label: '⚔️ ステージえらび', cls: 'btn-blue', onClick: goKanjiStages });
    } else {
      const nextSt = STAGES[STAGES.findIndex(function (x) { return x.id === sid; }) + 1];
      if (cleared && nextSt && stageUnlocked(nextSt.id)) buttons.push({ label: '▶ ステージ ' + nextSt.id + ' へ', cls: 'btn-green', onClick: function () { startKanji('normal', nextSt.id); } });
      buttons.push({ label: '🔁 もういちど', cls: 'btn-orange', onClick: function () { startKanji('normal', sid); } });
      if (data.weak.length) buttons.push({ label: '🔥 にがてリベンジ', cls: 'btn-pink', onClick: function () { startKanji('revenge'); } });
      buttons.push({ label: '⚔️ ステージえらび', cls: 'btn-blue', onClick: goKanjiStages });
    }
    buttons.push({ label: '🏠 ホームへ', cls: 'btn-gray', onClick: goHome });
    later(function () {
      openModal(html, buttons);
      // おいわい演出
      if (cleared && mode !== 'revenge') {
        Fx.bigText(perfect ? 'パーフェクト！' : 'ステージ クリア！', perfect ? 'gold' : '');
        Fx.celebrate(perfect ? 'mega' : 'big', perfect ? Fx.GOLD : null);
      } else if (cleared) {
        Fx.celebrate('small');
      }
    }, 500);
  }

  // =========================================================
  //  ゲーム2：モンスター討伐！九九バトルRPG
  // =========================================================
  let KB = null;

  function monsterFace(m, extra) {
    const anim = 'anim-' + (m.anim || 'bounce');
    const cls = 'mon-face ' + anim + ' ' + (extra || '');
    if (m.css === 'slime') {
      return '<span class="' + cls + ' css-slime" style="--slime:' + (m.color || '#5fd35f') + '"><i class="eye l"></i><i class="eye r"></i><i class="mouth"></i></span>';
    }
    return '<span class="' + cls + '">' + m.emoji + '</span>';
  }

  function goKukuSelect() {
    show('kuku-select');
    const g = $('#area-grid');
    g.innerHTML = '';
    AREAS.forEach(function (a, i) {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'area-card' + (a.dan ? '' : ' mix');
      b.style.background = a.bg;
      b.style.animationDelay = (i * 0.04) + 's';
      const mons = a.monsters.length
        ? a.monsters.map(function (id) {
          const m = monsterById(id);
          return m ? monsterFace(m, data.zukan[id] ? '' : 'silhouette') : '';
        }).join('')
        : '<span>❓</span><span>❓</span><span>❓</span><span>👑</span>';
      b.innerHTML =
        '<div class="area-emoji">' + a.emoji + '</div>' +
        '<div class="area-dan">' + (a.dan ? a.dan + 'のだん' : '2〜9のだん') + '</div>' +
        '<div class="area-name">' + esc(a.name) + '</div>' +
        '<div class="area-mons">' + mons + '</div>' +
        (data.kuku.cleared[a.id] ? '<div class="area-clear">⭐ クリア</div>' : '');
      b.addEventListener('click', function () { Snd.play('click'); startBattle(a.id); });
      g.appendChild(b);
    });
  }

  function startBattle(areaId) {
    const area = areaById(areaId);
    if (!area) return;
    let lineup = area.monsters.filter(monsterById);
    if (!lineup.length) {
      // ぜんぶまぜて：ふつうの モンスター3体 ＋ ボス（たまに ひみつの ボス！）
      const normals = MONSTERS.filter(function (m) { return !m.boss; });
      const bosses = MONSTERS.filter(function (m) { return m.boss && !m.secret; });
      const secrets = MONSTERS.filter(function (m) { return m.secret; });
      lineup = shuffle(normals).slice(0, 3).map(function (m) { return m.id; });
      const boss = (secrets.length && Math.random() < SECRET_CHANCE) ? pick(secrets) : pick(bosses);
      if (boss) lineup.push(boss.id);
    }
    show('kuku');
    const maxHp = PLAYER_BASE_HP + hpBonus();
    KB = { area: area, lineup: lineup, stage: 0, maxHp: maxHp, hp: maxHp, mon: null, monHp: 0,
      a: 0, b: 0, ans: 0, qStart: 0, locked: true, lastKey: '', earned: 0 };
    cleanup = function () { KB = null; };
    $('#kuku-area-name').textContent = area.emoji + ' ' + area.name + (area.dan ? '（' + area.dan + 'のだん）' : '');
    $('#battle-stage').style.background = area.bg;
    $('#player-icon').innerHTML = heroHTML('s');
    $('#player-stats').textContent = '⚔️' + (BASE_ATK + atkBonus()) + ' 🪙×' + coinRate().toFixed(2).replace(/0$/, '');
    $('#kuku-choices').innerHTML = '';
    $('#kuku-question').textContent = '';
    spawnMonster();
  }

  function spawnMonster() {
    if (!KB) return;
    const m = monsterById(KB.lineup[KB.stage]);
    KB.mon = m;
    KB.monHp = m.hp;
    const el = $('#monster');
    el.className = 'monster' + (m.boss ? ' boss' : '');
    el.innerHTML = monsterFace(m);
    restartAnim(el, 'appear');
    $('#monster-fx').innerHTML = '';
    $('#monster-name').textContent = (m.boss ? '👑 ' : '') + m.name;
    $('#kuku-stage').textContent = (KB.stage + 1) + '/' + KB.lineup.length;
    $('#kuku-choices').innerHTML = '';
    $('#kuku-question').textContent = '';
    resetCritBar();
    updateBattleBars();
    const banner = $('#boss-banner');
    banner.classList.remove('show');
    if (m.boss) {
      // エリアボスの とうじょう えんしゅつ
      banner.querySelector('span').textContent = m.secret ? '🌟 ひみつの ボス あらわる！ 🌟' : '⚠️ エリアボス あらわる！ ⚠️';
      restartAnim(banner, 'show');
      Snd.playBgm('boss');
      Snd.play('bossAlarm');
      shakeScreen();
      flash('red');
      battleMsg((m.secret ? 'ひみつの ボス ' : 'エリアボス ') + m.name + 'が あらわれた！');
      later(nextQuestion, 2400);
    } else {
      Snd.playBgm('battle');
      battleMsg(m.name + 'が あらわれた！');
      Snd.play('pop');
      later(nextQuestion, 1300);
    }
  }

  function updateBattleBars() {
    if (!KB) return;
    const setBar = function (el, v, max) {
      const p = Math.max(0, v / max * 100);
      el.style.width = p + '%';
      el.classList.toggle('mid', p <= 50 && p > 25);
      el.classList.toggle('low', p <= 25);
    };
    setBar($('#monster-hp'), KB.monHp, KB.mon.hp);
    $('#monster-hp-text').textContent = 'HP ' + KB.monHp + ' / ' + KB.mon.hp;
    setBar($('#player-hp'), KB.hp, KB.maxHp);
    $('#player-hp-text').textContent = KB.hp + ' / ' + KB.maxHp;
  }

  function battleMsg(text, crit) {
    const m = $('#battle-msg');
    m.textContent = text;
    m.className = 'battle-msg show' + (crit ? ' crit' : '');
  }

  function kukuChoices(a, b) {
    const ans = a * b;
    const set = [ans];
    const cands = shuffle([a * (b + 1), a * (b - 1), (a + 1) * b, (a - 1) * b, ans + 1, ans - 1, ans + 2, ans + 10, ans - 10, a + b]);
    cands.forEach(function (v) { if (set.length < 4 && v > 0 && v <= 90 && set.indexOf(v) === -1) set.push(v); });
    while (set.length < 4) { const r = randInt(1, 81); if (set.indexOf(r) === -1) set.push(r); }
    return shuffle(set);
  }

  function nextQuestion() {
    if (!KB) return;
    let a, b, key, tries = 0;
    do {
      a = KB.area.dan || randInt(2, 9);
      b = randInt(1, 9);
      key = a + 'x' + b;
    } while (key === KB.lastKey && ++tries < 10);
    KB.lastKey = key;
    KB.a = a; KB.b = b; KB.ans = a * b;
    $('#kuku-question').innerHTML = a + ' × ' + b + ' = <span class="q-mark">？</span>';
    const box = $('#kuku-choices');
    box.innerHTML = '';
    kukuChoices(a, b).forEach(function (v) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'choice';
      btn.textContent = v;
      btn.dataset.v = v;
      btn.addEventListener('click', function () { kukuAnswer(btn); });
      box.appendChild(btn);
    });
    battleMsg('こたえを えらんで こうげき！');
    startCritBar();
    KB.qStart = performance.now();
    KB.locked = false;
  }

  function resetCritBar() {
    const bar = $('#crit-bar');
    bar.style.transition = 'none';
    bar.style.width = '100%';
    bar.classList.remove('over');
  }
  function startCritBar() {
    const bar = $('#crit-bar');
    resetCritBar();
    void bar.offsetWidth;
    bar.style.transition = 'width ' + CRIT_MS + 'ms linear';
    bar.style.width = '0%';
    later(function () { if (KB && !KB.locked) bar.classList.add('over'); }, CRIT_MS);
  }
  function freezeCritBar() {
    const bar = $('#crit-bar');
    const w = getComputedStyle(bar).width;
    bar.style.transition = 'none';
    bar.style.width = w;
  }

  function kukuAnswer(btn) {
    if (!KB || KB.locked) return;
    KB.locked = true;
    freezeCritBar();
    $$('#kuku-choices .choice').forEach(function (b) { b.disabled = true; });
    const v = Number(btn.dataset.v);
    if (v === KB.ans) {
      const elapsed = performance.now() - KB.qStart;
      const crit = elapsed <= CRIT_MS;
      btn.classList.add('ok');
      $('#kuku-question .q-mark').textContent = KB.ans;
      Prog.track('kukuCorrect');
      if (crit) Prog.track('crit');
      attackMonster((BASE_ATK + atkBonus()) * (crit ? 2 : 1), crit);
    } else {
      btn.classList.add('ng');
      $$('#kuku-choices .choice').forEach(function (b) { if (Number(b.dataset.v) === KB.ans) b.classList.add('reveal'); });
      monsterAttack();
    }
  }

  function attackMonster(dmg, crit) {
    const fx = $('#monster-fx');
    // そうびしている ぶき・ペットが とんでいく
    const w = itemById(data.equip.weapon);
    const p = itemById(data.equip.pet);
    const throwIcon = function (emoji, cls) {
      const t = document.createElement('div');
      t.className = 'throw-icon ' + cls;
      t.textContent = emoji;
      fx.appendChild(t);
      setTimeout(function () { t.remove(); }, 600);
    };
    throwIcon(w ? w.emoji : '👊', 'from-left');
    if (p) throwIcon(p.emoji, 'from-right');
    restartAnim($('#player-icon'), 'attack');
    const sl = document.createElement('div');
    sl.className = 'hit-slash';
    fx.appendChild(sl);
    setTimeout(function () { sl.remove(); }, 350);
    const pop = document.createElement('div');
    pop.className = 'dmg-pop' + (crit ? ' crit' : '');
    pop.textContent = '-' + dmg;
    fx.appendChild(pop);
    setTimeout(function () { pop.remove(); }, 950);

    if (crit) {
      Snd.play('crit');
      shakeScreen();
      flash('white');
      battleMsg('⚡ かいしんの いちげき！ ' + dmg + ' ダメージ！', true);
    } else {
      Snd.play('hit');
      battleMsg('せいかい！ ' + dmg + ' ダメージ！');
    }
    restartAnim($('#monster'), 'hit');
    KB.monHp = Math.max(0, KB.monHp - dmg);
    updateBattleBars();
    if (KB.monHp <= 0) later(defeatMonster, 800);
    else later(nextQuestion, crit ? 1200 : 900);
  }

  function monsterAttack() {
    const m = KB.mon;
    Snd.play('damage');
    restartAnim($('#monster'), 'attack');
    restartAnim($('.player-row'), 'hurt');
    flash('red');
    KB.hp = Math.max(0, KB.hp - m.atk);
    updateBattleBars();
    battleMsg(m.name + 'の こうげき！ こたえは ' + KB.a + '×' + KB.b + '=' + KB.ans);
    if (KB.hp <= 0) later(loseBattle, 1400);
    else later(nextQuestion, 1900);
  }

  function defeatMonster() {
    if (!KB) return;
    const st = KB;
    const m = st.mon;
    Snd.play('win');
    $('#monster').className = 'monster defeated';
    battleMsg(m.name + 'を たおした！');
    const isNew = !data.zukan[m.id];
    data.zukan[m.id] = (data.zukan[m.id] || 0) + 1;
    data.kuku.wins++;
    const coins = Math.ceil(m.coin * coinRate());
    st.earned += coins;
    st.stage++;
    const last = st.stage >= st.lineup.length;
    let extra = '';
    let bonus = 0;
    if (last) {
      const first = !data.kuku.cleared[st.area.id];
      data.kuku.cleared[st.area.id] = true;
      bonus = Math.ceil((first ? 30 : 10) * coinRate());
      extra = '<p>🎉 <b>エリア クリア！</b>' + (first ? '（はじめて！）' : '') + '</p><p class="coin-get">ボーナス 🪙 +' + bonus + '</p>';
    }
    addCoins(coins + bonus);
    save();
    Prog.track('monsterDefeat');
    if (m.boss) Prog.track('bossDefeat');
    if (last) Prog.track('areaClear');

    const html = '<div class="result-big">' + monsterFace(m) + '</div>' +
      (m.boss ? '<p class="boss-defeat">' + (m.secret ? '🌟 ひみつの ボス' : '👑 エリアボス') + ' げきは！</p>' : '') +
      '<h2>' + esc(m.name) + 'を たおした！</h2>' +
      (isNew ? '<p><span class="new-badge">NEW! なかまずかんに とうろく</span></p>' : '<p>（' + data.zukan[m.id] + 'かいめ）</p>') +
      '<p class="coin-get">🪙 +' + coins + ' コイン</p>' + extra;
    const buttons = last
      ? [{ label: '🗺️ エリアを えらぶ', cls: 'btn-blue', onClick: goKukuSelect },
         { label: '🏠 ホームへ', cls: 'btn-gray', onClick: goHome }]
      : [{ label: 'つぎへ すすむ ▶', cls: 'btn-orange', onClick: function () {
            if (KB !== st) return;
            st.hp = Math.min(st.maxHp, st.hp + HEAL_BETWEEN);
            spawnMonster();
          } },
         { label: '🏠 ホームへ', cls: 'btn-gray', onClick: goHome }];
    // おいわい演出（ボスは はなび つき）
    if (m.boss) {
      Fx.bigText(m.secret ? 'ひみつの ボス げきは！' : 'ボス げきは！', 'gold');
      Fx.celebrate(last ? 'mega' : 'big', m.secret ? Fx.GOLD : null);
    } else if (last) {
      Fx.celebrate('big');
    } else {
      Fx.burstAt($('#monster-fx'));
    }
    later(function () {
      if (last) Snd.play('fanfare');
      openModal(html, buttons);
    }, 900);
  }

  function loseBattle() {
    if (!KB) return;
    const areaId = KB.area.id;
    Snd.play('lose');
    openModal(
      '<div class="result-big">😵</div><h2>まけちゃった…</h2>' +
      '<p>でも だいじょうぶ！<br>れんしゅうすれば つよくなるよ。</p>' +
      (KB.earned ? '<p>このエリアで もらった コイン：🪙 ' + KB.earned + '</p>' : ''),
      [
        { label: '🔁 もういちど', cls: 'btn-orange', onClick: function () { startBattle(areaId); } },
        { label: '🗺️ エリアえらび', cls: 'btn-blue', onClick: goKukuSelect },
        { label: '🏠 ホーム', cls: 'btn-gray', onClick: goHome }
      ]
    );
  }

  // =========================================================
  //  ガチャ
  // =========================================================
  let gachaBusy = false;

  function goGacha() {
    show('gacha');
    gachaBusy = false;
    cleanup = function () {
      gachaBusy = false;
      $('#gacha-machine').classList.remove('spinning');
      $('#gacha-capsule').className = 'capsule hidden';
    };
    $('#gacha-rates').innerHTML = [1, 2, 3].map(function (r) {
      return '<span>' + stars(r) + ' ' + (GCONF.rates[r] || 0) + '%</span>';
    }).join('');
    renderGacha();
  }

  function renderGacha() {
    const multi = GCONF.multi;
    $('#gacha-cost').textContent = GCONF.cost;
    $('#gacha-owned').textContent = Object.keys(data.items).length + '/' + ITEMS.length;
    const can = data.coins >= GCONF.cost;
    $('#gacha-btn').disabled = !can || gachaBusy;
    const mb = $('#gacha-multi-btn');
    if (multi) {
      $('#gacha-multi-cost').textContent = multi.cost;
      $('#gacha-multi-count').textContent = multi.count;
      mb.disabled = data.coins < multi.cost || gachaBusy;
    } else mb.classList.add('hidden');
    $('#gacha-hint').textContent = can
      ? 'ボタンを おして まわそう！'
      : 'あと 🪙' + (GCONF.cost - data.coins) + ' で まわせるよ。ゲームで あつめよう！';
    $('#gacha-equip').innerHTML = ['weapon', 'charm', 'pet'].map(function (t) {
      const it = itemById(data.equip[t]);
      return '<span class="ge-slot" title="' + TYPE_LABEL[t] + '">' + (it ? it.emoji : '➖') + '<small>' + TYPE_LABEL[t] + '</small></span>';
    }).join('') + '<span class="ge-hero">' + heroHTML('m') + '</span>';
    $('#gacha-stats').textContent = statsText();
  }

  function rollItem() {
    const total = [1, 2, 3].reduce(function (s, r) { return s + (GCONF.rates[r] || 0); }, 0);
    let x = Math.random() * total;
    let rarity = 1;
    for (const r of [1, 2, 3]) { x -= (GCONF.rates[r] || 0); if (x < 0) { rarity = r; break; } }
    const pool = ITEMS.filter(function (i) { return i.rarity === rarity; });
    return pool.length ? pick(pool) : pick(ITEMS);
  }

  /** count かい まわす（cost は まとめた ねだん） */
  function spinGacha(count, cost) {
    count = count || 1;
    cost = cost || GCONF.cost;
    if (gachaBusy || !data || data.coins < cost || !ITEMS.length) return;
    gachaBusy = true;
    // 先に コインをはらって どうぐを わたしておく（とちゅうで画面をかえても きえない）
    const results = [];
    for (let i = 0; i < count; i++) {
      const item = rollItem();
      results.push({ item: item, isNew: !data.items[item.id] });
      data.items[item.id] = (data.items[item.id] || 0) + 1;
    }
    data.coins -= cost;
    save();
    updateTopbar(true);
    renderGacha();
    const best = results.reduce(function (a, r) { return r.item.rarity > a.item.rarity ? r : a; }, results[0]);
    Prog.track('gachaSpin', count);

    const machine = $('#gacha-machine');
    const cap = $('#gacha-capsule');
    machine.classList.add('spinning');
    cap.className = 'capsule hidden';
    Snd.play('gacha');
    later(function () {
      machine.classList.remove('spinning');
      cap.className = 'capsule drop r' + best.item.rarity;
      Snd.play('pop');
    }, 1300);
    later(function () {
      cap.classList.add('open');
      Snd.play(best.item.rarity >= 3 ? 'fanfare' : 'open');
      if (best.item.rarity >= 3) {
        Fx.bigText('だいあたり！', 'gold');
        Fx.celebrate('mega', Fx.GOLD);
        flash('white');
      } else if (best.item.rarity === 2) {
        Fx.celebrate('small');
      }
    }, 2200);
    later(function () {
      cap.className = 'capsule hidden';
      gachaBusy = false;
      renderGacha();
      if (count === 1) showItemModal(best.item, best.isNew, renderGacha);
      else showMultiResult(results);
    }, 2750);
  }

  function showMultiResult(results) {
    const html = '<h2>🎉 ' + results.length + 'こ ゲット！</h2><div class="multi-grid">' +
      results.map(function (r, i) {
        return '<button type="button" class="multi-item rar-' + r.item.rarity + '" data-item="' + r.item.id + '" style="animation-delay:' + (i * 0.12) + 's">' +
          (r.isNew ? '<span class="multi-new">NEW</span>' : '') +
          '<span class="multi-emoji">' + r.item.emoji + '</span>' +
          '<span class="multi-name">' + esc(r.item.name) + '</span>' +
          '<span class="stars">' + stars(r.item.rarity) + '</span></button>';
      }).join('') + '</div><p style="font-size:16px">タップすると くわしく みられるよ</p>';
    openModal(html, [
      { label: '🎒 そうびへ', cls: 'btn-purple', onClick: function () { goZukan('item'); } },
      { label: 'とじる', cls: 'btn-blue', onClick: renderGacha }
    ]);
    $$('#modal-body .multi-item').forEach(function (b) {
      b.addEventListener('click', function () {
        Snd.play('pop');
        showItemModal(itemById(b.dataset.item), false, function () { showMultiResult(results.map(function (r) { return { item: r.item, isNew: false }; })); });
      });
    });
  }

  function showItemModal(item, isNew, after) {
    const owned = data.items[item.id] || 0;
    const equipped = data.equip[item.type] === item.id;
    const html =
      (isNew ? '<p><span class="new-badge">NEW!</span></p>' : '') +
      '<div class="item-big">' + item.emoji + '</div>' +
      '<div class="item-stars">' + stars(item.rarity) + '</div>' +
      '<h2>' + esc(item.name) + '</h2>' +
      '<p>' + TYPE_ICON[item.type] + ' ' + TYPE_LABEL[item.type] + '　<span class="item-effect">' + effectText(item) + '</span></p>' +
      '<p>' + esc(item.desc || '') + '</p>' +
      '<p style="font-size:16px;color:#8b84a6">もっている かず：' + owned + (equipped ? '　（そうびちゅう）' : '') + '</p>' +
      (function () {
        const cur = itemById(data.equip[item.type]);
        return (cur && !equipped) ? '<p style="font-size:16px">いまの ' + TYPE_LABEL[item.type] + '：' + cur.emoji + ' ' + esc(cur.name) + '（' + effectText(cur) + '）</p>' : '';
      })();
    const buttons = [];
    if (owned > 0) {
      if (equipped) buttons.push({ label: 'はずす', cls: 'btn-gray', onClick: function () { data.equip[item.type] = null; save(); toast(item.name + 'を はずしたよ'); if (after) after(); } });
      else buttons.push({ label: '✨ そうびする', cls: 'btn-green', onClick: function () { data.equip[item.type] = item.id; save(); Snd.play('correct'); toast(item.emoji + ' ' + item.name + 'を そうびした！'); if (after) after(); } });
    }
    buttons.push({ label: 'とじる', cls: 'btn-blue', onClick: after });
    openModal(html, buttons);
  }

  // =========================================================
  //  なかまずかん
  // =========================================================
  let zukanTab = 'monster';

  function goZukan(tab) {
    if (tab) zukanTab = tab;
    show('zukan');
    renderZukan();
  }

  function renderZukan() {
    $$('#zukan-tabs .tab').forEach(function (t) { t.classList.toggle('active', t.dataset.tab === zukanTab); });
    const g = $('#zukan-grid');
    g.innerHTML = '';
    let html = '';
    if (zukanTab === 'monster') {
      $('#zukan-count').innerHTML = 'あつめた <b>' + Object.keys(data.zukan).length + '/' + MONSTERS.length + '</b>';
      MONSTERS.forEach(function (m, i) {
        const cnt = data.zukan[m.id] || 0;
        const area = areaById(m.area);
        html += cnt
          ? '<button type="button" class="zk-card' + (m.boss ? ' boss' : '') + '" data-mon="' + m.id + '" style="animation-delay:' + (i * 0.02) + 's">' +
            '<span class="zk-face">' + monsterFace(m) + '</span><span>' + (m.boss ? '👑' : '') + esc(m.name) + '</span><small>たおした かず ' + cnt + '</small></button>'
          : '<div class="zk-card unknown" style="animation-delay:' + (i * 0.02) + 's"><span class="zk-face">' + monsterFace(m, 'silhouette') + '</span><span>？？？</span><small>' + (m.secret ? '🌟 ひみつの ボス' : (m.boss ? '👑 ' : '') + (area ? esc(area.name) : '')) + '</small></div>';
      });
    } else if (zukanTab === 'item') {
      $('#zukan-count').innerHTML = 'あつめた <b>' + Object.keys(data.items).length + '/' + ITEMS.length + '</b>';
      ITEMS.forEach(function (it, i) {
        const cnt = data.items[it.id] || 0;
        const eq = data.equip[it.type] === it.id;
        html += cnt
          ? '<button type="button" class="zk-card rar-' + it.rarity + '" data-item="' + it.id + '" style="animation-delay:' + (i * 0.02) + 's">' +
            (eq ? '<span class="equipped-mark">そうび</span>' : '') +
            '<span class="zk-face">' + it.emoji + '</span><span>' + esc(it.name) + '</span><span class="stars">' + stars(it.rarity) + '</span><small>' + effectText(it) + '</small></button>'
          : '<div class="zk-card unknown" style="animation-delay:' + (i * 0.02) + 's"><span class="zk-face silhouette">' + it.emoji + '</span><span>？？？</span><span class="stars">' + stars(it.rarity) + '</span></div>';
      });
    } else {
      $('#zukan-count').innerHTML = 'にがて <b>' + data.weak.length + '</b>';
      const list = data.weak.map(kanjiByChar).filter(Boolean);
      if (!list.length) {
        html = '<div class="zukan-empty">🎉 にがてな かん字は ないよ！<br>かん字ダンジョンで まちがえると ここに のるよ。</div>';
      } else {
        list.forEach(function (k) {
          html += '<div class="zk-card weak-card"><span class="zk-face">' + esc(k.kanji) + '</span><span class="yomi">' + esc(k.yomi) + '</span><small>' + esc(k.rei || '') + '</small></div>';
        });
        html += '<div class="zukan-empty"><button type="button" class="btn btn-orange btn-huge" id="zukan-revenge">🔥 にがてリベンジに ちょうせん！</button></div>';
      }
    }
    g.innerHTML = html;
  }

  function showMonsterModal(m) {
    const area = areaById(m.area);
    openModal(
      '<div class="result-big">' + monsterFace(m) + '</div>' +
      '<h2>' + (m.boss ? '👑 ' : '') + esc(m.name) + '</h2>' +
      '<p>' + esc(m.desc || '') + '</p>' +
      '<div class="result-table">' +
      '<span>すんでいる ところ</span><b>' + (area ? esc(area.name) : '-') + '</b>' +
      '<span>HP</span><b>' + m.hp + '</b>' +
      '<span>こうげき</span><b>' + m.atk + '</b>' +
      '<span>たおした かず</span><b>' + (data.zukan[m.id] || 0) + '</b></div>',
      [{ label: 'とじる', cls: 'btn-blue' }]
    );
    Snd.play('pop');
  }

  // =========================================================
  //  はじめに
  // =========================================================
  function init() {
    initSound();
    Prog.attach({
      getData: function () { return data; },
      save: save,
      onMissionDone: function (m) {
        Snd.play('coin');
        Fx.notify('🎯 <b>ミッション たっせい！</b><br>' + esc(Prog.missionText(m)) + '<br><small>ホームで コインを うけとろう</small>', 'mission');
        if (document.body.dataset.screen === 'home') renderMissions();
      },
      onTitleUnlock: function (t) {
        Snd.play('unlock');
        Fx.notify('🏅 <b>しょうごう ゲット！</b><br><span class="nt-title">' + t.emoji + ' ' + esc(t.name) + '</span><br><small>ホームの「しょうごう」で かざれるよ</small>', 'title');
        Fx.celebrate('small', Fx.GOLD);
      }
    });
    $('#mission-list').addEventListener('click', function (e) {
      const b = e.target.closest('[data-claim]');
      if (b) claimFromHome(b);
    });
    $('#home-title').addEventListener('click', function () { Snd.play('click'); goTitles(); });
    $('#btn-titles').addEventListener('click', function () { Snd.play('click'); goTitles(); });
    $('#titles-grid').addEventListener('click', function (e) {
      const c = e.target.closest('[data-title]'); if (!c) return;
      const t = Prog.TITLES.find(function (x) { return x.id === c.dataset.title; });
      if (!t) return;
      if (Prog.equipTitle(t.id)) {
        Snd.play('correct');
        Fx.burstAt(c, Fx.GOLD);
        toast(t.emoji + ' ' + t.name + ' を かざったよ！');
        renderTitles();
      } else {
        Snd.play('wrong');
        toast('🔒 ' + t.desc + ' と かいほう！');
      }
    });

    $('#menu-kanji').addEventListener('click', function () { Snd.play('click'); goKanjiStages(); });
    $('#stage-grid').addEventListener('click', function (e) {
      const c = e.target.closest('[data-stage]'); if (!c) return;
      const n = Number(c.dataset.stage);
      if (!stageUnlocked(n)) { Snd.play('wrong'); toast('まえの ステージを クリアすると ひらくよ'); return; }
      Snd.play('click'); startKanji('normal', n);
    });
    $('#menu-revenge').addEventListener('click', function () { Snd.play('click'); startKanji('revenge'); });
    $('#menu-kuku').addEventListener('click', function () { Snd.play('click'); goKukuSelect(); });
    $('#menu-gacha').addEventListener('click', function () { Snd.play('click'); goGacha(); });
    $('#menu-zukan').addEventListener('click', function () { Snd.play('click'); goZukan(); });
    $('#btn-change-slot').addEventListener('click', function () { Snd.play('click'); save(); goTitle(); });
    $$('[data-back="home"]').forEach(function (b) { b.addEventListener('click', function () { Snd.play('click'); goHome(); }); });
    $('#kanji-quit').addEventListener('click', function () { Snd.play('click'); pauseKanji(); });
    $('#kuku-quit').addEventListener('click', function () { Snd.play('click'); goKukuSelect(); });
    $('#gacha-btn').addEventListener('click', function () { spinGacha(1, GCONF.cost); });
    $('#gacha-multi-btn').addEventListener('click', function () { if (GCONF.multi) spinGacha(GCONF.multi.count, GCONF.multi.cost); });
    $('#gacha-to-equip').addEventListener('click', function () { Snd.play('click'); goZukan('item'); });
    $('#zukan-tabs').addEventListener('click', function (e) {
      const t = e.target.closest('.tab'); if (!t) return;
      Snd.play('click'); zukanTab = t.dataset.tab; renderZukan();
    });
    $('#zukan-grid').addEventListener('click', function (e) {
      if (e.target.closest('#zukan-revenge')) { Snd.play('click'); startKanji('revenge'); return; }
      const mc = e.target.closest('[data-mon]');
      if (mc) { showMonsterModal(monsterById(mc.dataset.mon)); return; }
      const ic = e.target.closest('[data-item]');
      if (ic) { Snd.play('pop'); showItemModal(itemById(ic.dataset.item), false, renderZukan); }
    });

    // キーボードでも あそべる（PC）：1〜4 キーで せんたく
    document.addEventListener('keydown', function (e) {
      if (!$('#modal').classList.contains('hidden')) return;
      const n = parseInt(e.key, 10);
      if (!(n >= 1 && n <= 4)) return;
      const sc = document.body.dataset.screen;
      const box = sc === 'kanji' ? $('#kanji-choices') : sc === 'kuku' ? $('#kuku-choices') : null;
      const btn = box && box.children[n - 1];
      if (btn && !btn.disabled) btn.click();
    });

    goTitle();
  }

  init();
})();
