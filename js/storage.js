/* =========================================================
 * SaveManager … localStorage を使ったセーブデータ管理
 *   ・スロット1 / スロット2 を べつべつに保存
 *   ・データに新しい項目を足しても、古いセーブと自動でまざる（merge）
 *   ・localStorage が使えない環境では メモリにだけ保存
 * ========================================================= */
window.SaveManager = (function () {
  'use strict';

  const KEY_PREFIX = 'manabiQuest_v1_slot';
  const SETTINGS_KEY = 'manabiQuest_v1_settings';
  const VERSION = 1;
  const SLOTS = [1, 2];

  const memory = {};
  let persistent = true;
  try {
    const k = '__manabi_test__';
    localStorage.setItem(k, '1');
    localStorage.removeItem(k);
  } catch (e) { persistent = false; }

  function rawGet(k) {
    if (persistent) { try { return localStorage.getItem(k); } catch (e) { /* fallthrough */ } }
    return Object.prototype.hasOwnProperty.call(memory, k) ? memory[k] : null;
  }
  function rawSet(k, v) {
    memory[k] = v;
    if (persistent) { try { localStorage.setItem(k, v); } catch (e) { /* 容量オーバーなど */ } }
  }
  function rawDel(k) {
    delete memory[k];
    if (persistent) { try { localStorage.removeItem(k); } catch (e) { /* noop */ } }
  }

  /** 新しいセーブデータのかたち。項目を足すときは ここに書くだけ */
  function defaults(slot) {
    return {
      version: VERSION,
      name: 'プレイヤー' + slot,
      coins: 0,
      kanji: { plays: 0, clears: 0, bestScore: 0, bestCombo: 0, totalCorrect: 0, stages: {} }, // stages: { 1: { cleared, perfect, best } }
      weak: [],                 // にがて漢字（漢字の文字のリスト）
      kuku: { cleared: {}, wins: 0 },
      zukan: {},                // { monsterId: たおした回数 }
      items: {},                // { itemId: もっている数 }
      equip: { weapon: null, charm: null, pet: null },
      stats: {},                // できごとの かいすう（ミッション・しょうごう用）
      login: { last: '', streak: 0, best: 0, days: 0 },
      daily: { date: '', missions: [], bonusClaimed: false },
      title: { equipped: 'minarai', unlocked: {} },
      createdAt: Date.now(),
      updatedAt: Date.now()
    };
  }

  const isObj = function (v) { return v && typeof v === 'object' && !Array.isArray(v); };

  function merge(def, src) {
    if (!isObj(src)) return def;
    const out = {};
    Object.keys(def).forEach(function (k) {
      const d = def[k], s = src[k];
      if (isObj(d)) out[k] = merge(d, s);
      else if (Array.isArray(d)) out[k] = Array.isArray(s) ? s.slice() : d;
      else if (d === null) out[k] = (s === undefined) ? null : s;
      else out[k] = (s !== undefined && typeof s === typeof d) ? s : d;
    });
    // デフォルトにない キー（ずかん等のID）も のこす
    Object.keys(src).forEach(function (k) { if (!(k in out)) out[k] = src[k]; });
    return out;
  }

  function key(slot) { return KEY_PREFIX + slot; }

  function peek(slot) {
    const raw = rawGet(key(slot));
    if (!raw) return null;
    try { return merge(defaults(slot), JSON.parse(raw)); } catch (e) { return null; }
  }

  function write(slot, data) {
    data.updatedAt = Date.now();
    data.version = VERSION;
    rawSet(key(slot), JSON.stringify(data));
  }

  let currentSlot = null;
  let current = null;

  function select(slot) {
    currentSlot = slot;
    current = peek(slot) || defaults(slot);
    write(slot, current);
    return current;
  }

  function save() { if (current && currentSlot) write(currentSlot, current); }

  // ページをとじる時にも ねんのため保存
  window.addEventListener('pagehide', save);
  document.addEventListener('visibilitychange', function () { if (document.hidden) save(); });

  return {
    SLOTS: SLOTS,
    isPersistent: function () { return persistent; },
    peek: peek,
    select: select,
    get: function () { return current; },
    currentSlot: function () { return currentSlot; },
    save: save,
    /** スロットの中身を書きかえる（えらんでいなくてもOK） */
    update: function (slot, fn) {
      const d = (slot === currentSlot && current) ? current : (peek(slot) || defaults(slot));
      fn(d);
      write(slot, d);
      return d;
    },
    reset: function (slot) {
      rawDel(key(slot));
      if (slot === currentSlot) { current = null; currentSlot = null; }
    },
    getSettings: function () {
      try { return Object.assign({ sound: true }, JSON.parse(rawGet(SETTINGS_KEY) || '{}')); }
      catch (e) { return { sound: true }; }
    },
    setSettings: function (obj) {
      const s = Object.assign(this.getSettings(), obj);
      rawSet(SETTINGS_KEY, JSON.stringify(s));
      return s;
    }
  };
})();
