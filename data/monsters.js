/* =========================================================
 * モンスター・エリア・ガチャ景品データ
 * ---------------------------------------------------------
 * ・AREAS        … 九九バトルのエリア（dan: 0 は「ぜんぶまぜて」）
 *                  monsters の さいごの1体が「エリアボス」です
 * ・MONSTERS     … モンスター（anim は style.css の .anim-○○ に対応）
 *                  boss: true … エリアボス / secret: true … ぜんぶまぜてで たまに出る
 * ・GACHA_ITEMS  … そうび＆ペット（type: weapon / charm / pet）
 *                  atk: こうげき＋ / coin: コイン＋％ / hp: HP＋（いくつでも くみあわせOK）
 * ・GACHA_CONFIG … ガチャのねだんと出る確率（％）
 * データを足すだけで、エリア・ずかん・ガチャに自動で反映されます。
 * ※ id は セーブデータに のこるので、いちど つけたら かえないでください。
 * ========================================================= */

window.AREAS = [
  { id: 'dan2', dan: 2, name: 'スライムのもり',   emoji: '🌲', bg: 'linear-gradient(180deg,#d4f8c4 0%,#7fd67a 100%)', monsters: ['slime', 'kinokon', 'hachibun', 'kumaou'] },
  { id: 'dan3', dan: 3, name: 'おばけのやかた',   emoji: '🏚️', bg: 'linear-gradient(180deg,#d9c9ff 0%,#7c63c9 100%)', monsters: ['obake', 'koumori', 'gaikotsu', 'pumpking'] },
  { id: 'dan4', dan: 4, name: 'ほのおのかざん',   emoji: '🌋', bg: 'linear-gradient(180deg,#ffd6a8 0%,#ff6b4a 100%)', monsters: ['hinotama', 'tokage', 'sasorin', 'doragon'] },
  { id: 'dan5', dan: 5, name: 'なみなみのうみ',   emoji: '🌊', bg: 'linear-gradient(180deg,#c7f0ff 0%,#3aa6e8 100%)', monsters: ['tako', 'kani', 'fugu', 'samekingu'] },
  { id: 'dan6', dan: 6, name: 'こおりのやま',     emoji: '🏔️', bg: 'linear-gradient(180deg,#f2fbff 0%,#9fd3f2 100%)', monsters: ['yukidaruma', 'pengin', 'yukinosei', 'ookami'] },
  { id: 'dan7', dan: 7, name: 'きらきらうちゅう', emoji: '🌌', bg: 'linear-gradient(180deg,#9aa6ff 0%,#2b2d6e 100%)', monsters: ['robo', 'invader', 'alien', 'ufo'] },
  { id: 'dan8', dan: 8, name: 'おにがしま',       emoji: '🏝️', bg: 'linear-gradient(180deg,#ffe0e0 0%,#d9534f 100%)', monsters: ['kaminari', 'tengu', 'kitsune', 'oni'] },
  { id: 'dan9', dan: 9, name: 'まおうのしろ',     emoji: '🏰', bg: 'linear-gradient(180deg,#c9b6d9 0%,#3d2352 100%)', monsters: ['majo', 'vampire', 'golem', 'ryuuou'] },
  { id: 'mix',  dan: 0, name: 'ぜんぶまぜて！',   emoji: '🌈', bg: 'linear-gradient(135deg,#ffb3d9 0%,#ffe58a 35%,#9ef0b4 65%,#9ccfff 100%)', monsters: [] }
];

window.MONSTERS = [
  // ---- 2のだん：スライムのもり ----
  { id: 'slime',      name: 'スライム',       emoji: '🟢', css: 'slime', color: '#5fd35f', anim: 'squish', area: 'dan2', hp: 60,  atk: 10, coin: 7,  desc: 'ぷるぷる ゆれる もりの なかま。さわると ひんやり。' },
  { id: 'kinokon',    name: 'キノコン',       emoji: '🍄', anim: 'bounce',   area: 'dan2', hp: 60,  atk: 10, coin: 7,  desc: 'ぴょんぴょん はねる キノコ。かさの もようが じまん。' },
  { id: 'hachibun',   name: 'ハチブン',       emoji: '🐝', anim: 'fly',      area: 'dan2', hp: 65,  atk: 11, coin: 8,  desc: 'ブンブン とびまわる。はちみつを まもっている。' },
  { id: 'kumaou',     name: 'もりのクマおう', emoji: '🐻', anim: 'stomp',    area: 'dan2', hp: 140, atk: 15, coin: 25, boss: true, desc: 'もりの エリアボス。はちみつが だいすき。' },
  // ---- 3のだん：おばけのやかた ----
  { id: 'obake',      name: 'おばけ',         emoji: '👻', anim: 'float',    area: 'dan3', hp: 70,  atk: 12, coin: 8,  desc: 'ふわふわ うかぶ。ほんとうは こわがり。' },
  { id: 'koumori',    name: 'コウモリン',     emoji: '🦇', anim: 'fly',      area: 'dan3', hp: 70,  atk: 12, coin: 8,  desc: 'よるに パタパタ とびまわる。' },
  { id: 'gaikotsu',   name: 'ガイコツくん',   emoji: '💀', anim: 'wobble',   area: 'dan3', hp: 75,  atk: 12, coin: 9,  desc: 'カタカタ わらう。ほねが じまん。' },
  { id: 'pumpking',   name: 'パンプキング',   emoji: '🎃', anim: 'wobble',   area: 'dan3', hp: 150, atk: 16, coin: 27, boss: true, desc: 'やかたの エリアボス。わらいごえが ひびく。' },
  // ---- 4のだん：ほのおのかざん ----
  { id: 'hinotama',   name: 'ひのたま',       emoji: '🔥', anim: 'pulse',    area: 'dan4', hp: 80,  atk: 13, coin: 9,  desc: 'メラメラ もえる。ちかづくと あったかい。' },
  { id: 'tokage',     name: 'マグマトカゲ',   emoji: '🦎', anim: 'sidestep', area: 'dan4', hp: 80,  atk: 13, coin: 9,  desc: 'あつい いわの うえでも へっちゃら。' },
  { id: 'sasorin',    name: 'サソリン',       emoji: '🦂', anim: 'sidestep', area: 'dan4', hp: 85,  atk: 14, coin: 10, desc: 'しっぽを ふりあげて いかくする。' },
  { id: 'doragon',    name: 'マグマドラゴン', emoji: '🐉', anim: 'stomp',    area: 'dan4', hp: 160, atk: 18, coin: 30, boss: true, desc: 'かざんの エリアボス。ひを はく。' },
  // ---- 5のだん：なみなみのうみ ----
  { id: 'tako',       name: 'タコッパ',       emoji: '🐙', anim: 'wobble',   area: 'dan5', hp: 90,  atk: 14, coin: 10, desc: '8ぽんの あしで すみを はく。' },
  { id: 'kani',       name: 'チョキガニ',     emoji: '🦀', anim: 'sidestep', area: 'dan5', hp: 90,  atk: 14, coin: 10, desc: 'よこあるきが とくい。いつも チョキ。' },
  { id: 'fugu',       name: 'プクプクフグ',   emoji: '🐡', anim: 'pulse',    area: 'dan5', hp: 95,  atk: 15, coin: 11, desc: 'おこると プクーッと ふくらむ。' },
  { id: 'samekingu',  name: 'サメキング',     emoji: '🦈', anim: 'swim',     area: 'dan5', hp: 170, atk: 19, coin: 32, boss: true, desc: 'うみの エリアボス。はが ピカピカ。' },
  // ---- 6のだん：こおりのやま ----
  { id: 'yukidaruma', name: 'ゆきだるマン',   emoji: '⛄', anim: 'wobble',   area: 'dan6', hp: 100, atk: 15, coin: 11, desc: 'ころころ ころがって やってくる。' },
  { id: 'pengin',     name: 'ペンギンズ',     emoji: '🐧', anim: 'bounce',   area: 'dan6', hp: 100, atk: 15, coin: 11, desc: 'こおりの うえを すいすい すべる。' },
  { id: 'yukinosei',  name: 'ゆきのせい',     emoji: '❄️', anim: 'float',    area: 'dan6', hp: 105, atk: 16, coin: 12, desc: 'きらきら まいおちる ゆきの ようせい。' },
  { id: 'ookami',     name: 'ふぶきオオカミ', emoji: '🐺', anim: 'stomp',    area: 'dan6', hp: 180, atk: 20, coin: 34, boss: true, desc: 'こおりの やまの エリアボス。' },
  // ---- 7のだん：きらきらうちゅう ----
  { id: 'robo',       name: 'ロボロボ',       emoji: '🤖', anim: 'bounce',   area: 'dan7', hp: 110, atk: 16, coin: 12, desc: 'ピコピコ うごく ロボット。けいさんが すき。' },
  { id: 'invader',    name: 'ピコエイリアン', emoji: '👾', anim: 'sidestep', area: 'dan7', hp: 110, atk: 16, coin: 12, desc: 'とおい ほしから きた。' },
  { id: 'alien',      name: 'グレイくん',     emoji: '👽', anim: 'float',    area: 'dan7', hp: 115, atk: 17, coin: 13, desc: 'おおきな めで じっと みている。' },
  { id: 'ufo',        name: 'キャプテンUFO',  emoji: '🛸', anim: 'fly',      area: 'dan7', hp: 190, atk: 21, coin: 36, boss: true, desc: 'うちゅうの エリアボス。ビームで すいこむ。' },
  // ---- 8のだん：おにがしま ----
  { id: 'kaminari',   name: 'かみなりぐも',   emoji: '⛈️', anim: 'float',    area: 'dan8', hp: 120, atk: 17, coin: 13, desc: 'ゴロゴロ ピカッ！ おへそに ちゅうい。' },
  { id: 'tengu',      name: 'テング',         emoji: '👺', anim: 'float',    area: 'dan8', hp: 120, atk: 17, coin: 13, desc: 'はなが ながい。そらを とべる。' },
  { id: 'kitsune',    name: 'きつねび',       emoji: '🦊', anim: 'bounce',   area: 'dan8', hp: 125, atk: 18, coin: 14, desc: 'ふしぎな ひを ともす いたずらぎつね。' },
  { id: 'oni',        name: 'あかオニ',       emoji: '👹', anim: 'stomp',    area: 'dan8', hp: 200, atk: 22, coin: 38, boss: true, desc: 'おにがしまの エリアボス。ほんとうは やさしい。' },
  // ---- 9のだん：まおうのしろ ----
  { id: 'majo',       name: 'まじょ',         emoji: '🧙', anim: 'float',    area: 'dan9', hp: 130, atk: 18, coin: 14, desc: 'ふしぎな まほうを つかう。' },
  { id: 'vampire',    name: 'ヴァンパイア',   emoji: '🧛', anim: 'wobble',   area: 'dan9', hp: 130, atk: 18, coin: 14, desc: 'マントを ひるがえす。トマトが すき。' },
  { id: 'golem',      name: 'ゴーレム',       emoji: '🗿', anim: 'stomp',    area: 'dan9', hp: 140, atk: 19, coin: 15, desc: 'いわで できた しろの もんばん。' },
  { id: 'ryuuou',     name: 'やみのまおう',   emoji: '👿', anim: 'stomp',    area: 'dan9', hp: 230, atk: 24, coin: 45, boss: true, desc: 'まおうのしろの さいごの エリアボス！' },
  // ---- ひみつ（ぜんぶまぜて で たまに あらわれる） ----
  { id: 'kingslime',  name: 'キングスライム', emoji: '🟡', css: 'slime', color: '#ffd23f', anim: 'squish', area: 'mix', hp: 220, atk: 20, coin: 60, boss: true, secret: true, desc: 'きんいろに かがやく まぼろしの スライム。' },
  { id: 'kodairyu',   name: 'こだいりゅう',   emoji: '🦖', anim: 'stomp',    area: 'mix', hp: 250, atk: 25, coin: 70, boss: true, secret: true, desc: 'おおむかしから よみがえった ひみつの ボス！' }
];

window.GACHA_ITEMS = [
  // ---- ぶき（九九バトルの こうげき アップ） ----
  { id: 'hinoki',     name: 'ひのきのぼう',       emoji: '🏏', type: 'weapon', rarity: 1, atk: 3,  desc: 'ぼうけんの はじまりの ぶき。' },
  { id: 'hammer',     name: 'ピコピコハンマー',   emoji: '🔨', type: 'weapon', rarity: 1, atk: 4,  desc: 'たたくと ピコッと なる。' },
  { id: 'dagger',     name: 'ブーメラン',         emoji: '🪃', type: 'weapon', rarity: 1, atk: 5,  desc: 'なげると もどってくる。' },
  { id: 'bow',        name: 'もりのゆみ',         emoji: '🏹', type: 'weapon', rarity: 2, atk: 10, desc: 'とおくの てきにも とどく。' },
  { id: 'swords',     name: 'ゆうしゃのけん',     emoji: '⚔️', type: 'weapon', rarity: 2, atk: 12, desc: 'ゆうしゃが つかった けん。' },
  { id: 'thunder',    name: 'いなずまのつえ',     emoji: '⚡', type: 'weapon', rarity: 2, atk: 14, desc: 'ピシャーン！ と かみなりが おちる。' },
  { id: 'trident',    name: 'うみのほこ',         emoji: '🔱', type: 'weapon', rarity: 3, atk: 20, desc: 'なみを おこす ふしぎな ほこ。' },
  { id: 'legend',     name: 'でんせつのけん',     emoji: '🗡️', type: 'weapon', rarity: 3, atk: 25, coin: 10, desc: 'ひかりかがやく でんせつの けん。コインも すこし ふえる。' },
  // ---- おまもり（もらえるコイン アップ） ----
  { id: 'clover',     name: 'よつばのおまもり',   emoji: '🍀', type: 'charm',  rarity: 1, coin: 10, desc: 'ちょっぴり ラッキーに なれる。' },
  { id: 'ribbon',     name: 'ラッキーリボン',     emoji: '🎀', type: 'charm',  rarity: 1, coin: 10, hp: 5, desc: 'かわいい リボン。' },
  { id: 'diamond',    name: 'ダイヤのかけら',     emoji: '💎', type: 'charm',  rarity: 2, coin: 30, desc: 'キラキラ ひかる。' },
  { id: 'star',       name: 'ながれぼしのかけら', emoji: '🌟', type: 'charm',  rarity: 2, coin: 25, atk: 3, desc: 'ねがいが かないそう。' },
  { id: 'crown',      name: 'おうさまのかんむり', emoji: '👑', type: 'charm',  rarity: 3, coin: 50, desc: 'コインが ざくざく あつまる。' },
  // ---- ペット（HP と こうげき・コインが アップ） ----
  { id: 'dog',        name: 'こいぬ',             emoji: '🐶', type: 'pet',    rarity: 1, hp: 10, coin: 5,  desc: 'しっぽを ふって おうえん！' },
  { id: 'cat',        name: 'こねこ',             emoji: '🐱', type: 'pet',    rarity: 1, hp: 10, atk: 2,  desc: 'ネコパンチで いっしょに たたかう。' },
  { id: 'chick',      name: 'ひよこ',             emoji: '🐤', type: 'pet',    rarity: 1, hp: 5,  coin: 10, desc: 'ピヨピヨ コインを ひろってくる。' },
  { id: 'rabbit',     name: 'うさぎ',             emoji: '🐰', type: 'pet',    rarity: 2, hp: 20, coin: 10, desc: 'ぴょんと はねて げんきを くれる。' },
  { id: 'panda',      name: 'パンダ',             emoji: '🐼', type: 'pet',    rarity: 2, hp: 20, atk: 5,  desc: 'ちからもちの なかよし。' },
  { id: 'unicorn',    name: 'ユニコーン',         emoji: '🦄', type: 'pet',    rarity: 3, hp: 40, coin: 25, desc: 'まほうの ちからで まもってくれる。' },
  { id: 'minidragon', name: 'ミニドラゴン',       emoji: '🐲', type: 'pet',    rarity: 3, hp: 30, atk: 10, desc: 'ちいさくても ほのおは つよい！' }
];

window.GACHA_CONFIG = {
  cost: 30,                       // 1かい の ねだん
  multi: { count: 5, cost: 130 }, // まとめて まわす（ちょっと おとく）
  rates: { 1: 60, 2: 30, 3: 10 }  // ★1・★2・★3 の でる かくりつ（％）
};
