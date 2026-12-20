/* =========================================================
 * 小学2年生の漢字データ（全160字・10ステージ×16字）
 * ---------------------------------------------------------
 * KANJI_STAGES … ステージの名前と見た目
 * KANJI_DATA   … 1件のかたち:
 *   {
 *     id:    通し番号（重ならない数字）
 *     stage: 出てくるステージ（KANJI_STAGES の id）
 *     kanji: 漢字1文字
 *     okuri: （任意）おくりがな。ブロックに「教える」のように表示されます
 *     yomi:  正解の読み（ひらがな。おくりがなも ふくめる）
 *     ng:    （任意）まちがいの選択肢の候補。足りない分は
 *            ほかの漢字の読みから自動でえらばれます
 *     rei:   （任意）れいぶん。にがてリストに表示します
 *   }
 * 漢字やステージを増やすときは、同じかたちで追加するだけでOKです。
 * ========================================================= */
window.KANJI_STAGES = [
  { id: 1,  name: 'きせつと じかん',       emoji: '🌸', color: '#ff8fc0' },
  { id: 2,  name: 'しぜんと いろ',         emoji: '⛅', color: '#5cc0ff' },
  { id: 3,  name: 'いきものと たべもの',   emoji: '🐮', color: '#7fd67a' },
  { id: 4,  name: 'かぞくと いえ',         emoji: '🏠', color: '#ffb347' },
  { id: 5,  name: 'まちと ほうがく',       emoji: '🧭', color: '#9a8cff' },
  { id: 6,  name: 'がっこうと べんきょう', emoji: '✏️', color: '#ff7a7a' },
  { id: 7,  name: 'うごく ことば',         emoji: '🏃', color: '#3fd0b0' },
  { id: 8,  name: 'ようすの ことば',       emoji: '🌈', color: '#f7b500' },
  { id: 9,  name: 'かずと かたちと のりもの', emoji: '🚂', color: '#6c8cff' },
  { id: 10, name: 'いろいろな ことば',     emoji: '🎵', color: '#c46cff' }
];

window.KANJI_DATA = [
  // ---- ステージ1：きせつと じかん ----
  { id: 1,   stage: 1,  kanji: '春', yomi: 'はる',   rei: 'はるやすみ' },
  { id: 2,   stage: 1,  kanji: '夏', yomi: 'なつ',   rei: 'なつまつり' },
  { id: 3,   stage: 1,  kanji: '秋', yomi: 'あき',   rei: 'あきの そら' },
  { id: 4,   stage: 1,  kanji: '冬', yomi: 'ふゆ',   rei: 'ふゆの ゆき' },
  { id: 5,   stage: 1,  kanji: '朝', yomi: 'あさ',   rei: 'あさごはん' },
  { id: 6,   stage: 1,  kanji: '昼', yomi: 'ひる',   rei: 'ひるやすみ' },
  { id: 7,   stage: 1,  kanji: '夜', yomi: 'よる',   rei: 'よるの ほし' },
  { id: 8,   stage: 1,  kanji: '午', yomi: 'ご',     rei: 'ごご（午後）' },
  { id: 9,   stage: 1,  kanji: '前', yomi: 'まえ',   rei: 'えきの まえ' },
  { id: 10,  stage: 1,  kanji: '後', yomi: 'うしろ', rei: 'うしろを みる' },
  { id: 11,  stage: 1,  kanji: '今', yomi: 'いま',   rei: 'いま なんじ？' },
  { id: 12,  stage: 1,  kanji: '時', yomi: 'とき',   rei: 'あそぶ とき' },
  { id: 13,  stage: 1,  kanji: '間', yomi: 'あいだ', rei: 'いえと いえの あいだ' },
  { id: 14,  stage: 1,  kanji: '週', yomi: 'しゅう', rei: 'こんしゅう（今週）' },
  { id: 15,  stage: 1,  kanji: '曜', yomi: 'よう',   rei: 'にちようび（日曜日）' },
  { id: 16,  stage: 1,  kanji: '毎', yomi: 'まい',   rei: 'まいにち（毎日）' },

  // ---- ステージ2：しぜんと いろ ----
  { id: 17,  stage: 2,  kanji: '雲', yomi: 'くも',   rei: 'しろい くも' },
  { id: 18,  stage: 2,  kanji: '雪', yomi: 'ゆき',   rei: 'ゆきだるま' },
  { id: 19,  stage: 2,  kanji: '風', yomi: 'かぜ',   rei: 'かぜが ふく' },
  { id: 20,  stage: 2,  kanji: '光', yomi: 'ひかり', rei: 'おひさまの ひかり' },
  { id: 21,  stage: 2,  kanji: '星', yomi: 'ほし',   rei: 'ながれぼし' },
  { id: 22,  stage: 2,  kanji: '晴', okuri: 'れる', yomi: 'はれる', rei: 'そらが はれる' },
  { id: 23,  stage: 2,  kanji: '海', yomi: 'うみ',   rei: 'うみで およぐ' },
  { id: 24,  stage: 2,  kanji: '池', yomi: 'いけ',   rei: 'いけの こい' },
  { id: 25,  stage: 2,  kanji: '岩', yomi: 'いわ',   rei: 'おおきな いわ' },
  { id: 26,  stage: 2,  kanji: '谷', yomi: 'たに',   rei: 'ふかい たに' },
  { id: 27,  stage: 2,  kanji: '原', yomi: 'はら',   rei: 'のはら（野原）' },
  { id: 28,  stage: 2,  kanji: '野', yomi: 'の',     rei: 'のはらで あそぶ' },
  { id: 29,  stage: 2,  kanji: '地', yomi: 'ち',     rei: 'ちきゅう（地きゅう）' },
  { id: 30,  stage: 2,  kanji: '里', yomi: 'さと',   rei: 'ふるさと' },
  { id: 31,  stage: 2,  kanji: '黄', yomi: 'き',     rei: 'きいろ（黄色）' },
  { id: 32,  stage: 2,  kanji: '黒', yomi: 'くろ',   rei: 'くろい ねこ' },

  // ---- ステージ3：いきものと たべもの ----
  { id: 33,  stage: 3,  kanji: '牛', yomi: 'うし',   rei: 'うしの ミルク' },
  { id: 34,  stage: 3,  kanji: '馬', yomi: 'うま',   rei: 'うまに のる' },
  { id: 35,  stage: 3,  kanji: '鳥', yomi: 'とり',   rei: 'ことりが なく' },
  { id: 36,  stage: 3,  kanji: '魚', yomi: 'さかな', rei: 'さかなつり' },
  { id: 37,  stage: 3,  kanji: '羽', yomi: 'はね',   rei: 'とりの はね' },
  { id: 38,  stage: 3,  kanji: '毛', yomi: 'け',     rei: 'けいと（毛糸）' },
  { id: 39,  stage: 3,  kanji: '肉', yomi: 'にく',   rei: 'おにくを やく' },
  { id: 40,  stage: 3,  kanji: '米', yomi: 'こめ',   rei: 'おこめを たく' },
  { id: 41,  stage: 3,  kanji: '麦', yomi: 'むぎ',   rei: 'むぎちゃ（麦茶）' },
  { id: 42,  stage: 3,  kanji: '茶', yomi: 'ちゃ',   rei: 'おちゃを のむ' },
  { id: 43,  stage: 3,  kanji: '首', yomi: 'くび',   rei: 'きりんの くび' },
  { id: 44,  stage: 3,  kanji: '頭', yomi: 'あたま', rei: 'あたまを なでる' },
  { id: 45,  stage: 3,  kanji: '顔', yomi: 'かお',   rei: 'えがおの かお' },
  { id: 46,  stage: 3,  kanji: '体', yomi: 'からだ', rei: 'からだを うごかす' },
  { id: 47,  stage: 3,  kanji: '心', yomi: 'こころ', rei: 'やさしい こころ' },
  { id: 48,  stage: 3,  kanji: '声', yomi: 'こえ',   rei: 'おおきな こえ' },

  // ---- ステージ4：かぞくと いえ ----
  { id: 49,  stage: 4,  kanji: '父', yomi: 'ちち',     rei: 'ちちの ひ' },
  { id: 50,  stage: 4,  kanji: '母', yomi: 'はは',     rei: 'ははの ひ' },
  { id: 51,  stage: 4,  kanji: '兄', yomi: 'あに',     rei: 'あにと あそぶ' },
  { id: 52,  stage: 4,  kanji: '弟', yomi: 'おとうと', rei: 'おとうとが わらう' },
  { id: 53,  stage: 4,  kanji: '姉', yomi: 'あね',     rei: 'あねの ほん' },
  { id: 54,  stage: 4,  kanji: '妹', yomi: 'いもうと', rei: 'いもうとと あそぶ' },
  { id: 55,  stage: 4,  kanji: '親', yomi: 'おや',     rei: 'おやこ（親子）' },
  { id: 56,  stage: 4,  kanji: '友', yomi: 'とも',     rei: 'ともだち' },
  { id: 57,  stage: 4,  kanji: '家', yomi: 'いえ',     rei: 'あかい やねの いえ' },
  { id: 58,  stage: 4,  kanji: '自', yomi: 'じ',       rei: 'じぶん（自分）' },
  { id: 59,  stage: 4,  kanji: '才', yomi: 'さい',     rei: '8さい（8才）' },
  { id: 60,  stage: 4,  kanji: '戸', yomi: 'と',       rei: 'とを あける' },
  { id: 61,  stage: 4,  kanji: '室', yomi: 'しつ',     rei: 'きょうしつ（教室）' },
  { id: 62,  stage: 4,  kanji: '内', yomi: 'うち',     rei: 'うちがわ（内がわ）' },
  { id: 63,  stage: 4,  kanji: '外', yomi: 'そと',     rei: 'そとで あそぶ' },
  { id: 64,  stage: 4,  kanji: '門', yomi: 'もん',     rei: 'がっこうの もん' },

  // ---- ステージ5：まちと ほうがく ----
  { id: 65,  stage: 5,  kanji: '東', yomi: 'ひがし', rei: 'ひがしの そら' },
  { id: 66,  stage: 5,  kanji: '西', yomi: 'にし',   rei: 'にしび（西日）' },
  { id: 67,  stage: 5,  kanji: '南', yomi: 'みなみ', rei: 'みなみの しま' },
  { id: 68,  stage: 5,  kanji: '北', yomi: 'きた',   rei: 'きたかぜ' },
  { id: 69,  stage: 5,  kanji: '方', yomi: 'ほう',   rei: 'こっちの ほう' },
  { id: 70,  stage: 5,  kanji: '近', okuri: 'い', yomi: 'ちかい', rei: 'えきが ちかい' },
  { id: 71,  stage: 5,  kanji: '遠', okuri: 'い', yomi: 'とおい', rei: 'がっこうが とおい' },
  { id: 72,  stage: 5,  kanji: '京', yomi: 'きょう', rei: 'とうきょう（東京）' },
  { id: 73,  stage: 5,  kanji: '国', yomi: 'くに',   rei: 'くにの はた' },
  { id: 74,  stage: 5,  kanji: '市', yomi: 'し',     rei: 'しやくしょ（市やくしょ）' },
  { id: 75,  stage: 5,  kanji: '場', yomi: 'ば',     rei: 'ひろば（広場）' },
  { id: 76,  stage: 5,  kanji: '店', yomi: 'みせ',   rei: 'おみせやさん' },
  { id: 77,  stage: 5,  kanji: '寺', yomi: 'てら',   rei: 'ふるい おてら' },
  { id: 78,  stage: 5,  kanji: '社', yomi: 'しゃ',   rei: 'じんじゃ（じん社）' },
  { id: 79,  stage: 5,  kanji: '園', yomi: 'えん',   rei: 'こうえん（公園）' },
  { id: 80,  stage: 5,  kanji: '公', yomi: 'こう',   rei: 'こうえんで あそぶ' },

  // ---- ステージ6：がっこうと べんきょう ----
  { id: 81,  stage: 6,  kanji: '教', okuri: 'える', yomi: 'おしえる', rei: 'さんすうを おしえる' },
  { id: 82,  stage: 6,  kanji: '科', yomi: 'か',   rei: 'りか（理科）' },
  { id: 83,  stage: 6,  kanji: '算', yomi: 'さん', rei: 'さんすう（算数）' },
  { id: 84,  stage: 6,  kanji: '数', yomi: 'かず', rei: 'かずを かぞえる' },
  { id: 85,  stage: 6,  kanji: '図', yomi: 'ず',   rei: 'ずこう（図工）' },
  { id: 86,  stage: 6,  kanji: '画', yomi: 'が',   rei: 'がようし（画用紙）' },
  { id: 87,  stage: 6,  kanji: '工', yomi: 'こう', rei: 'こうさく（工作）' },
  { id: 88,  stage: 6,  kanji: '理', yomi: 'り',   rei: 'りか（理科）' },
  { id: 89,  stage: 6,  kanji: '語', yomi: 'ご',   rei: 'こくご（国語）' },
  { id: 90,  stage: 6,  kanji: '読', okuri: 'む', yomi: 'よむ',   rei: 'ほんを よむ' },
  { id: 91,  stage: 6,  kanji: '書', okuri: 'く', yomi: 'かく',   rei: 'じを かく' },
  { id: 92,  stage: 6,  kanji: '記', yomi: 'き',   rei: 'にっき（日記）' },
  { id: 93,  stage: 6,  kanji: '紙', yomi: 'かみ', rei: 'おりがみ' },
  { id: 94,  stage: 6,  kanji: '線', yomi: 'せん', rei: 'せんを ひく' },
  { id: 95,  stage: 6,  kanji: '点', yomi: 'てん', rei: 'ひゃくてん（百点）' },
  { id: 96,  stage: 6,  kanji: '答', okuri: 'え', yomi: 'こたえ', rei: 'こたえあわせ' },

  // ---- ステージ7：うごく ことば ----
  { id: 97,  stage: 7,  kanji: '行', okuri: 'く',   yomi: 'いく',       rei: 'がっこうへ いく' },
  { id: 98,  stage: 7,  kanji: '来', okuri: 'る',   yomi: 'くる',       rei: 'ともだちが くる' },
  { id: 99,  stage: 7,  kanji: '帰', okuri: 'る',   yomi: 'かえる',     rei: 'いえに かえる' },
  { id: 100, stage: 7,  kanji: '走', okuri: 'る',   yomi: 'はしる',     rei: 'はやく はしる' },
  { id: 101, stage: 7,  kanji: '歩', okuri: 'く',   yomi: 'あるく',     rei: 'みちを あるく' },
  { id: 102, stage: 7,  kanji: '止', okuri: 'まる', yomi: 'とまる',     rei: 'くるまが とまる' },
  { id: 103, stage: 7,  kanji: '通', okuri: 'る',   yomi: 'とおる',     rei: 'みちを とおる' },
  { id: 104, stage: 7,  kanji: '会', okuri: 'う',   yomi: 'あう',       rei: 'ともだちに あう' },
  { id: 105, stage: 7,  kanji: '言', okuri: 'う',   yomi: 'いう',       rei: 'ありがとうと いう' },
  { id: 106, stage: 7,  kanji: '話', yomi: 'はなし', rei: 'むかしばなし' },
  { id: 107, stage: 7,  kanji: '聞', okuri: 'く',   yomi: 'きく',       rei: 'おとを きく' },
  { id: 108, stage: 7,  kanji: '考', okuri: 'える', yomi: 'かんがえる', rei: 'よく かんがえる' },
  { id: 109, stage: 7,  kanji: '思', okuri: 'う',   yomi: 'おもう',     rei: 'たのしいと おもう' },
  { id: 110, stage: 7,  kanji: '知', okuri: 'る',   yomi: 'しる',       rei: 'なまえを しる' },
  { id: 111, stage: 7,  kanji: '切', okuri: 'る',   yomi: 'きる',       rei: 'かみを きる' },
  { id: 112, stage: 7,  kanji: '引', okuri: 'く',   yomi: 'ひく',       rei: 'つなを ひく' },

  // ---- ステージ8：ようすの ことば ----
  { id: 113, stage: 8,  kanji: '高', okuri: 'い',   yomi: 'たかい',     rei: 'せが たかい' },
  { id: 114, stage: 8,  kanji: '長', okuri: 'い',   yomi: 'ながい',     rei: 'ながい はし' },
  { id: 115, stage: 8,  kanji: '強', okuri: 'い',   yomi: 'つよい',     rei: 'ちからが つよい' },
  { id: 116, stage: 8,  kanji: '弱', okuri: 'い',   yomi: 'よわい',     rei: 'かぜが よわい' },
  { id: 117, stage: 8,  kanji: '多', okuri: 'い',   yomi: 'おおい',     rei: 'ひとが おおい' },
  { id: 118, stage: 8,  kanji: '少', okuri: 'し',   yomi: 'すこし',     rei: 'すこし まつ' },
  { id: 119, stage: 8,  kanji: '太', okuri: 'い',   yomi: 'ふとい',     rei: 'ふとい えだ' },
  { id: 120, stage: 8,  kanji: '細', okuri: 'い',   yomi: 'ほそい',     rei: 'ほそい みち' },
  { id: 121, stage: 8,  kanji: '新', okuri: 'しい', yomi: 'あたらしい', rei: 'あたらしい くつ' },
  { id: 122, stage: 8,  kanji: '古', okuri: 'い',   yomi: 'ふるい',     rei: 'ふるい いえ' },
  { id: 123, stage: 8,  kanji: '広', okuri: 'い',   yomi: 'ひろい',     rei: 'ひろい こうえん' },
  { id: 124, stage: 8,  kanji: '明', okuri: 'るい', yomi: 'あかるい',   rei: 'あかるい へや' },
  { id: 125, stage: 8,  kanji: '同', okuri: 'じ',   yomi: 'おなじ',     rei: 'おなじ いろ' },
  { id: 126, stage: 8,  kanji: '当', okuri: 'たる', yomi: 'あたる',     rei: 'ボールが あたる' },
  { id: 127, stage: 8,  kanji: '直', okuri: 'す',   yomi: 'なおす',     rei: 'おもちゃを なおす' },
  { id: 128, stage: 8,  kanji: '楽', okuri: 'しい', yomi: 'たのしい',   rei: 'たのしい えんそく' },

  // ---- ステージ9：かずと かたちと のりもの ----
  { id: 129, stage: 9,  kanji: '万', yomi: 'まん',   rei: 'いちまんえん（一万円）' },
  { id: 130, stage: 9,  kanji: '半', yomi: 'はん',   rei: 'さんじはん（三時半）' },
  { id: 131, stage: 9,  kanji: '分', yomi: 'ぶん',   rei: 'はんぶん（半分）' },
  { id: 132, stage: 9,  kanji: '番', yomi: 'ばん',   rei: 'いちばん（一番）' },
  { id: 133, stage: 9,  kanji: '計', yomi: 'けい',   rei: 'とけい（時計）' },
  { id: 134, stage: 9,  kanji: '回', yomi: 'かい',   rei: 'いっかい（一回）' },
  { id: 135, stage: 9,  kanji: '形', yomi: 'かたち', rei: 'まるい かたち' },
  { id: 136, stage: 9,  kanji: '丸', yomi: 'まる',   rei: 'まるを かく' },
  { id: 137, stage: 9,  kanji: '角', yomi: 'かど',   rei: 'まがりかど' },
  { id: 138, stage: 9,  kanji: '船', yomi: 'ふね',   rei: 'ふねに のる' },
  { id: 139, stage: 9,  kanji: '汽', yomi: 'き',     rei: 'きしゃ（汽車）' },
  { id: 140, stage: 9,  kanji: '電', yomi: 'でん',   rei: 'でんしゃ（電車）' },
  { id: 141, stage: 9,  kanji: '道', yomi: 'みち',   rei: 'ほそい みち' },
  { id: 142, stage: 9,  kanji: '刀', yomi: 'かたな', rei: 'さむらいの かたな' },
  { id: 143, stage: 9,  kanji: '弓', yomi: 'ゆみ',   rei: 'ゆみや（弓矢）' },
  { id: 144, stage: 9,  kanji: '矢', yomi: 'や',     rei: 'やじるし（矢じるし）' },

  // ---- ステージ10：いろいろな ことば ----
  { id: 145, stage: 10, kanji: '何', yomi: 'なに',   rei: 'なにを する？' },
  { id: 146, stage: 10, kanji: '歌', yomi: 'うた',   rei: 'うたを うたう' },
  { id: 147, stage: 10, kanji: '絵', yomi: 'え',     rei: 'えを かく' },
  { id: 148, stage: 10, kanji: '活', yomi: 'かつ',   rei: 'せいかつ（生活）' },
  { id: 149, stage: 10, kanji: '元', yomi: 'げん',   rei: 'げんき（元気）' },
  { id: 150, stage: 10, kanji: '交', yomi: 'こう',   rei: 'こうばん（交番）' },
  { id: 151, stage: 10, kanji: '合', okuri: 'う',   yomi: 'あう',   rei: 'こたえが あう' },
  { id: 152, stage: 10, kanji: '色', yomi: 'いろ',   rei: 'あおい いろ' },
  { id: 153, stage: 10, kanji: '食', okuri: 'べる', yomi: 'たべる', rei: 'ごはんを たべる' },
  { id: 154, stage: 10, kanji: '作', okuri: 'る',   yomi: 'つくる', rei: 'ケーキを つくる' },
  { id: 155, stage: 10, kanji: '組', yomi: 'くみ',   rei: 'あかぐみ（赤組）' },
  { id: 156, stage: 10, kanji: '台', yomi: 'だい',   rei: 'だいどころ（台所）' },
  { id: 157, stage: 10, kanji: '売', okuri: 'る',   yomi: 'うる',   rei: 'やおやで うる' },
  { id: 158, stage: 10, kanji: '買', okuri: 'う',   yomi: 'かう',   rei: 'パンを かう' },
  { id: 159, stage: 10, kanji: '鳴', okuri: 'く',   yomi: 'なく',   rei: 'とりが なく' },
  { id: 160, stage: 10, kanji: '用', yomi: 'よう',   rei: 'ようじ（用事）' }
];
