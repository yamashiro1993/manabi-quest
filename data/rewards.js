/* =========================================================
 * ごほうびデータ（ログインボーナス・デイリーミッション・しょうごう）
 * ---------------------------------------------------------
 * ここに データを足すだけで ゲームに反映されます。
 *
 * 【event（できごと）の なまえ】ミッション・しょうごう で つかえます
 *   kanjiCorrect   かん字を せいかい した
 *   combo          かん字の コンボ数（いちばん大きい数で はんてい）
 *   stageClear     かん字ステージを クリア した
 *   perfectStage   かん字ステージを パーフェクト で クリア した
 *   revengeConquer にがてな かん字を こくふく した
 *   kukuCorrect    九九を せいかい した
 *   crit           かいしんの いちげき を だした
 *   monsterDefeat  モンスターを たおした
 *   bossDefeat     ボスを たおした
 *   areaClear      九九の エリアを クリア した
 *   gachaSpin      ガチャを まわした
 *   missionsDone   ミッションを たっせい した
 *   coinsEarned    もらった コインの ごうけい
 * 【しょうごう だけで つかえる けいさん】
 *   kanjiTotal / monsterTotal / bestCombo / crowns（おうかんの数）/ perfects /
 *   areas（クリアしたエリア数）/ zukan（なかまの数）/ items（そうびの しゅるい）/
 *   loginDays（ログインした日数）/ loginStreak（いちばん ながい れんぞくログイン）
 * ========================================================= */

/** ログインボーナス：れんぞく 1日め〜7日め に もらえる コイン（7日で 1しゅう） */
window.LOGIN_BONUS = [10, 15, 20, 25, 30, 40, 100];

/** デイリーミッション */
window.DAILY_CONFIG = {
  count: 3,          // 1日に でる ミッションの数
  allClearBonus: 30  // ぜんぶ たっせい した ときの ボーナス
};

/**
 * ミッションの もと。{n} に needs の数が はいります。
 * cat: kanji / kuku / other（1日の ミッションは かん字・九九・どれか から 1つずつ えらばれます）
 * mode: 'max' のときは「いちばん 大きい数」で はんてい（コンボなど）
 * requires: 'weak' … にがてな かん字が ある日 だけ でる
 */
window.MISSION_POOL = [
  { id: 'kanji',   cat: 'kanji', icon: '⚔️', event: 'kanjiCorrect',   text: 'かん字を {n}もん せいかい しよう',          needs: [5, 10, 20], rewards: [10, 15, 25] },
  { id: 'combo',   cat: 'kanji', icon: '🔥', event: 'combo', mode: 'max', text: 'かん字で {n}コンボ いじょう だそう',     needs: [5, 8, 12],  rewards: [15, 20, 30] },
  { id: 'stage',   cat: 'kanji', icon: '👑', event: 'stageClear',     text: 'かん字ステージを {n}つ クリア しよう',      needs: [1, 2],      rewards: [25, 40] },
  { id: 'revenge', cat: 'kanji', icon: '💪', event: 'revengeConquer', text: 'にがてな かん字を {n}こ こくふく しよう',   needs: [1, 3],      rewards: [15, 25], requires: 'weak' },
  { id: 'kuku',    cat: 'kuku',  icon: '✖️', event: 'kukuCorrect',    text: '九九を {n}もん せいかい しよう',            needs: [5, 10, 20], rewards: [10, 15, 25] },
  { id: 'crit',    cat: 'kuku',  icon: '⚡', event: 'crit',           text: 'かいしんの いちげきを {n}かい だそう',      needs: [3, 5, 10],  rewards: [10, 15, 25] },
  { id: 'monster', cat: 'kuku',  icon: '👾', event: 'monsterDefeat',  text: 'モンスターを {n}たい たおそう',             needs: [2, 3, 5],   rewards: [10, 15, 25] },
  { id: 'boss',    cat: 'kuku',  icon: '🐉', event: 'bossDefeat',     text: 'ボスを {n}たい たおそう',                   needs: [1, 2],      rewards: [25, 40] },
  { id: 'gacha',   cat: 'other', icon: '🎁', event: 'gachaSpin',      text: 'ガチャを {n}かい まわそう',                 needs: [1],         rewards: [10] }
];

/**
 * しょうごう。stat が need いじょう に なると かいほう。
 * rank: 1〜3（バッジの いろ）。stat: null は さいしょから もっている しょうごう。
 */
window.TITLES = [
  { id: 'minarai',        name: 'みならい ゆうしゃ',     emoji: '🐣', rank: 1, stat: null,             need: 0,    desc: 'さいしょから もっている しょうごう' },
  { id: 'kanji_rookie',   name: 'かんじ みならい',       emoji: '📖', rank: 1, stat: 'kanjiTotal',     need: 30,   desc: 'かん字を 30もん せいかい する' },
  { id: 'kanji_master',   name: 'かんじの たつじん',     emoji: '📚', rank: 2, stat: 'crowns',         need: 5,    desc: 'おうかんを 5こ あつめる' },
  { id: 'kanji_hakase',   name: 'かんじ はかせ',         emoji: '🎓', rank: 3, stat: 'crowns',         need: 10,   desc: 'ぜんぶの ステージで おうかんを あつめる' },
  { id: 'perfect',        name: 'パーフェクト ヒーロー', emoji: '✨', rank: 2, stat: 'perfects',       need: 3,    desc: 'ステージを 3つ パーフェクト する' },
  { id: 'combo_rookie',   name: 'コンボ ルーキー',       emoji: '💥', rank: 1, stat: 'bestCombo',      need: 8,    desc: '8コンボ を だす' },
  { id: 'combo_king',     name: 'コンボおう',            emoji: '🔥', rank: 3, stat: 'bestCombo',      need: 16,   desc: '16コンボ（ステージ ぜんもん れんぞく）を だす' },
  { id: 'revenge',        name: 'にがて こくふく',       emoji: '💪', rank: 2, stat: 'revengeConquer', need: 10,   desc: 'にがてな かん字を 10こ こくふく する' },
  { id: 'kuku_rookie',    name: 'くく みならい',         emoji: '✖️', rank: 1, stat: 'kukuCorrect',    need: 30,   desc: '九九を 30もん せいかい する' },
  { id: 'kuku_master',    name: 'くくマスター',          emoji: '🧮', rank: 3, stat: 'areas',          need: 9,    desc: '九九の エリアを ぜんぶ クリア する' },
  { id: 'crit_hunter',    name: 'かいしん ハンター',     emoji: '⚡', rank: 2, stat: 'crit',           need: 30,   desc: 'かいしんの いちげきを 30かい だす' },
  { id: 'boss_hunter',    name: 'ボスハンター',          emoji: '👑', rank: 2, stat: 'bossDefeat',     need: 5,    desc: 'ボスを 5たい たおす' },
  { id: 'monster_friend', name: 'モンスター なかよし',   emoji: '🤝', rank: 1, stat: 'zukan',          need: 10,   desc: 'なかまを 10しゅるい あつめる' },
  { id: 'monster_hakase', name: 'モンスター はかせ',     emoji: '👾', rank: 3, stat: 'zukan',          need: 34,   desc: 'なかまを ぜんぶ あつめる' },
  { id: 'collector',      name: 'コレクター',            emoji: '🎒', rank: 1, stat: 'items',          need: 10,   desc: 'そうびを 10しゅるい あつめる' },
  { id: 'legend_collect', name: 'でんせつの コレクター', emoji: '💎', rank: 3, stat: 'items',          need: 20,   desc: 'そうびを ぜんぶ あつめる' },
  { id: 'gacha_love',     name: 'ガチャ だいすき',       emoji: '🎰', rank: 1, stat: 'gachaSpin',      need: 20,   desc: 'ガチャを 20かい まわす' },
  { id: 'daily',          name: 'まいにち がんばりや',   emoji: '📅', rank: 2, stat: 'loginDays',      need: 7,    desc: '7にち あそぶ' },
  { id: 'streak',         name: 'れんぞく スター',       emoji: '🌟', rank: 2, stat: 'loginStreak',    need: 3,    desc: '3にち れんぞくで あそぶ' },
  { id: 'mission_master', name: 'ミッション マスター',   emoji: '🎯', rank: 2, stat: 'missionsDone',   need: 20,   desc: 'ミッションを 20こ たっせい する' },
  { id: 'rich',           name: 'おかねもち',            emoji: '💰', rank: 2, stat: 'coinsEarned',    need: 1000, desc: 'コインを ぜんぶで 1000まい もらう' }
];
