// Game content, checked against the Science Centre textbook (teacher's edition):
// Unit 3 Observing living things, Unit 9 Common acids and alkalis, Unit 14 Light.
var SJ = (typeof SJ !== 'undefined') ? SJ : {};

// Stage 1: living / non-living things.
// L(emoji, English, 简体, 繁體) = living thing; N(...) = non-living thing.
function L(e, en, zhs, zht) { return { e: e, alive: true, en: en, zhs: zhs, zht: zht }; }
function N(e, en, zhs, zht) { return { e: e, alive: false, en: en, zhs: zhs, zht: zht }; }
SJ.LIVING = [
  // Mammals
  L('🐘', 'Elephant', '大象', '大象'),     L('🦁', 'Lion', '狮子', '獅子'),
  L('🐯', 'Tiger', '老虎', '老虎'),        L('🐼', 'Panda', '熊猫', '熊貓'),
  L('🐨', 'Koala', '树熊', '樹熊'),        L('🦒', 'Giraffe', '长颈鹿', '長頸鹿'),
  L('🦓', 'Zebra', '斑马', '斑馬'),        L('🦘', 'Kangaroo', '袋鼠', '袋鼠'),
  L('🐒', 'Monkey', '猴子', '猴子'),       L('🐶', 'Dog', '狗', '狗'),
  L('🐱', 'Cat', '猫', '貓'),              L('🐰', 'Rabbit', '兔子', '兔子'),
  L('🐹', 'Hamster', '仓鼠', '倉鼠'),      L('🐄', 'Cow', '牛', '牛'),
  L('🐷', 'Pig', '猪', '豬'),              L('🐑', 'Sheep', '绵羊', '綿羊'),
  L('🐴', 'Horse', '马', '馬'),            L('🦇', 'Bat', '蝙蝠', '蝙蝠'),
  L('🐬', 'Dolphin', '海豚', '海豚'),      L('🐳', 'Whale', '鲸鱼', '鯨魚'),
  L('🧒', 'Child', '小朋友', '小朋友'),
  // Birds
  L('🐦', 'Bird', '鸟', '雀鳥'),           L('🐔', 'Chicken', '鸡', '雞'),
  L('🐧', 'Penguin', '企鹅', '企鵝'),      L('🦉', 'Owl', '猫头鹰', '貓頭鷹'),
  L('🦆', 'Duck', '鸭', '鴨'),             L('🦜', 'Parrot', '鹦鹉', '鸚鵡'),
  // Reptiles, amphibians, fish
  L('🐢', 'Turtle', '乌龟', '烏龜'),       L('🐍', 'Snake', '蛇', '蛇'),
  L('🦎', 'Lizard', '蜥蜴', '蜥蜴'),       L('🐊', 'Crocodile', '鳄鱼', '鱷魚'),
  L('🐸', 'Frog', '青蛙', '青蛙'),         L('🐟', 'Fish', '鱼', '魚'),
  L('🦈', 'Shark', '鲨鱼', '鯊魚'),        L('🐡', 'Pufferfish', '河豚', '河豚'),
  // Invertebrates
  L('🐙', 'Octopus', '八爪鱼', '八爪魚'),  L('🦀', 'Crab', '螃蟹', '螃蟹'),
  L('🦐', 'Shrimp', '虾', '蝦'),           L('🐌', 'Snail', '蜗牛', '蝸牛'),
  L('🐝', 'Bee', '蜜蜂', '蜜蜂'),          L('🐞', 'Ladybird', '瓢虫', '瓢蟲'),
  L('🐜', 'Ant', '蚂蚁', '螞蟻'),          L('🦋', 'Butterfly', '蝴蝶', '蝴蝶'),
  L('🕷️', 'Spider', '蜘蛛', '蜘蛛'),
  // Plants, fungi, microorganisms
  L('🌳', 'Tree', '树', '樹'),             L('🌲', 'Pine tree', '松树', '松樹'),
  L('🌴', 'Palm tree', '棕榈树', '棕櫚樹'), L('🌵', 'Cactus', '仙人掌', '仙人掌'),
  L('🌻', 'Sunflower', '向日葵', '向日葵'), L('🌹', 'Rose', '玫瑰', '玫瑰'),
  L('🌷', 'Tulip', '郁金香', '鬱金香'),    L('🍀', 'Clover', '幸运草', '幸運草'),
  L('🌾', 'Rice plant', '稻', '稻'),       L('🍄', 'Mushroom', '蘑菇', '蘑菇'),
  L('🦠', 'Bacteria', '细菌', '細菌'),

  N('🤖', 'Robot', '机械人', '機械人'),    N('🔥', 'Fire', '火', '火'),
  N('🚗', 'Car', '汽车', '汽車'),          N('☁️', 'Cloud', '云', '雲'),
  N('⚽', 'Ball', '足球', '足球'),         N('🧸', 'Teddy bear', '玩具熊', '玩具熊'),
  N('📱', 'Phone', '手机', '手機'),        N('💎', 'Diamond', '钻石', '鑽石'),
  N('☀️', 'Sun', '太阳', '太陽'),          N('🌙', 'Moon', '月亮', '月亮'),
  N('⭐', 'Star', '星星', '星星'),         N('⚡', 'Lightning', '闪电', '閃電'),
  N('🌈', 'Rainbow', '彩虹', '彩虹'),      N('❄️', 'Snowflake', '雪花', '雪花'),
  N('💧', 'Water drop', '水滴', '水滴'),   N('🧊', 'Ice', '冰', '冰'),
  N('🎈', 'Balloon', '气球', '氣球'),      N('🚀', 'Rocket', '火箭', '火箭'),
  N('✈️', 'Aeroplane', '飞机', '飛機'),    N('🚲', 'Bicycle', '单车', '單車'),
  N('💻', 'Computer', '电脑', '電腦'),     N('⏰', 'Clock', '闹钟', '鬧鐘'),
  N('🎸', 'Guitar', '结他', '結他'),       N('🌋', 'Volcano', '火山', '火山'),
  N('🎮', 'Game controller', '游戏手柄', '遊戲手掣'), N('🪨', 'Rock', '石头', '石頭')
];

// Stage 2: acids (pH < 7) and alkalis (pH > 7). No neutral items.
// e = emoji (only where the emoji really matches the item).
// pic = [shape, colour, corrosive?] for items with no matching emoji: drawn as a labelled container.
// Shapes: bottle, spray, jug, box, carton, jar, cup, pills, tube, flask, battery,
//         coil, foil, nail, bar, can, lead, eraser, glass (see SJ.drawPic in stages.js).
// Every item appears at most ONCE per round. Sources: textbook Unit 9 (common acids/alkalis, pH table).
SJ.ACIDBASE = [
  // Acids
  { e: '🍋', ph: 2,  en: 'Lemon',           zhs: '柠檬',       zht: '檸檬' },
  { pic: ['bottle', '#8b4513'], ph: 3,  en: 'Vinegar',         zhs: '醋',         zht: '醋' },
  { e: '🥤', ph: 3,  en: 'Soft drink',      zhs: '汽水',       zht: '汽水' },
  { pic: ['carton', '#e63946'], ph: 4,  en: 'Tomato juice',    zhs: '番茄汁',     zht: '番茄汁' },
  { e: '🍊', ph: 3,  en: 'Orange',          zhs: '橙',         zht: '橙' },
  { e: '🍎', ph: 3,  en: 'Apple',           zhs: '苹果',       zht: '蘋果' },
  { e: '🍇', ph: 3,  en: 'Grapes',          zhs: '葡萄',       zht: '葡萄' },
  { e: '🍓', ph: 3,  en: 'Strawberry',      zhs: '草莓',       zht: '士多啤梨' },
  { e: '🍍', ph: 4,  en: 'Pineapple',       zhs: '菠萝',       zht: '菠蘿' },
  { e: '🥝', ph: 3,  en: 'Kiwi fruit',      zhs: '奇异果',     zht: '奇異果' },
  { e: '🍒', ph: 4,  en: 'Cherry',          zhs: '樱桃',       zht: '車厘子' },
  { pic: ['jar', '#6a994e'], ph: 3,  en: 'Pickled cucumber', zhs: '腌青瓜',    zht: '醃青瓜' },
  { e: '☕', ph: 5,  en: 'Black coffee',    zhs: '黑咖啡',     zht: '黑咖啡' },
  { pic: ['cup', '#f1faee'], ph: 4,  en: 'Yoghurt',         zhs: '乳酪',       zht: '乳酪' },
  { e: '🌧️', ph: 4,  en: 'Acid rain',       zhs: '酸雨',       zht: '酸雨' },
  { pic: ['bottle', '#48cae4', true], ph: 1,  en: 'Toilet cleaner',  zhs: '厕所清洁剂', zht: '廁所清潔劑' },
  { pic: ['pills', '#ffffff'], ph: 3,  en: 'Aspirin',         zhs: '阿士匹灵',   zht: '阿士匹靈' },
  { pic: ['battery', '#495057', true], ph: 0,  en: 'Car battery acid', zhs: '汽车电池酸液', zht: '汽車電池酸液' },
  // Alkalis
  { e: '🧼', ph: 10, en: 'Soap',            zhs: '肥皂',       zht: '肥皂' },
  { pic: ['tube', '#4cc9f0'], ph: 8,  en: 'Toothpaste',      zhs: '牙膏',       zht: '牙膏' },
  { pic: ['box', '#ff9f1c'], ph: 10, en: 'Baking soda',     zhs: '梳打粉',     zht: '梳打粉' },
  { pic: ['spray', '#4895ef'], ph: 11, en: 'Glass cleaner',   zhs: '玻璃清洁剂', zht: '玻璃清潔劑' },
  { pic: ['spray', '#80ed99'], ph: 11, en: 'Kitchen cleaner', zhs: '厨房清洁剂', zht: '廚房清潔劑' },
  { pic: ['bottle', '#7209b7', true], ph: 13, en: 'Drain cleaner',   zhs: '通渠剂',     zht: '通渠劑' },
  { e: '🔋', ph: 12, en: 'Alkaline battery', zhs: '碱性电池',  zht: '鹼性電池' },
  { pic: ['flask', '#e9ecef'], ph: 12, en: 'Limewater',       zhs: '石灰水',     zht: '石灰水' },
  { pic: ['flask', '#caf0f8', true], ph: 11, en: 'Ammonia solution', zhs: '氨溶液',    zht: '氨溶液' },
  { pic: ['flask', '#dee2e6', true], ph: 14, en: 'Sodium hydroxide', zhs: '氢氧化钠',  zht: '氫氧化鈉' },
  { e: '💊', ph: 9,  en: 'Antacid',         zhs: '胃药',       zht: '胃藥' },
  { pic: ['jug', '#f8f9fa', true], ph: 12, en: 'Bleach',          zhs: '漂白水',     zht: '漂白水' },
  { pic: ['box', '#3a86ff'], ph: 10, en: 'Washing powder',  zhs: '洗衣粉',     zht: '洗衣粉' },
  { pic: ['bottle', '#ffd166', true], ph: 12, en: 'Lye water',       zhs: '碱水',       zht: '鹼水' },
  { e: '🥚', ph: 8,  en: 'Egg white',       zhs: '蛋白',       zht: '蛋白' },
  { e: '🩸', ph: 7.5, en: 'Blood',          zhs: '血液',       zht: '血液' },
  { e: '🌊', ph: 8,  en: 'Seawater',        zhs: '海水',       zht: '海水' },
  { pic: ['spray', '#f77f00', true], ph: 13, en: 'Oven cleaner',    zhs: '焗炉清洁剂', zht: '焗爐清潔劑' }
];

// ── 導電體與絕緣體（中二）: Unit 8. c = conducts electricity. Each item appears once per round.
// Textbook: metals (copper, aluminium, iron) are good conductors; graphite also conducts;
// plastic, glass and wood are insulators.
SJ.CIRCUIT_ITEMS = [
  { pic: ['coil', '#d9822b'], c: true, en: 'Copper wire', zhs: '铜线', zht: '銅線' },
  { pic: ['foil', '#ced4da'], c: true, en: 'Aluminium foil', zhs: '铝箔', zht: '鋁箔' },
  { pic: ['nail', '#868e96'], c: true, en: 'Iron nail', zhs: '铁钉', zht: '鐵釘' },
  { e: '📎', c: true, en: 'Paper clip', zhs: '万字夹', zht: '萬字夾' },
  { e: '🔩', c: true, en: 'Steel bolt', zhs: '螺丝', zht: '螺絲' },
  { e: '🔑', c: true, en: 'Metal key', zhs: '金属钥匙', zht: '金屬鑰匙' },
  { e: '🪙', c: true, en: 'Coin', zhs: '硬币', zht: '硬幣' },
  { e: '🥄', c: true, en: 'Metal spoon', zhs: '金属匙羹', zht: '金屬匙羹' },
  { pic: ['lead', '#ffd166'], c: true, en: 'Pencil lead (graphite)', zhs: '铅笔芯（石墨）', zht: '鉛筆芯（石墨）' },
  { pic: ['can', '#e63946'], c: true, en: 'Aluminium can', zhs: '铝罐', zht: '鋁罐' },
  { e: '📏', c: false, en: 'Plastic ruler', zhs: '胶尺', zht: '膠尺' },
  { pic: ['eraser', '#ffffff'], c: false, en: 'Eraser', zhs: '橡皮擦', zht: '橡皮擦' },
  { e: '🥢', c: false, en: 'Wooden chopsticks', zhs: '木筷子', zht: '木筷子' },
  { e: '📄', c: false, en: 'Paper', zhs: '纸', zht: '紙' },
  { pic: ['bottle', '#a5d8ff'], c: false, en: 'Plastic bottle', zhs: '胶樽', zht: '膠樽' },
  { e: '🧶', c: false, en: 'Wool', zhs: '毛线', zht: '毛冷' },
  { e: '🎈', c: false, en: 'Rubber balloon', zhs: '气球', zht: '氣球' },
  { e: '🍵', c: false, en: 'Ceramic cup', zhs: '陶瓷杯', zht: '陶瓷杯' },
  { pic: ['glass', 'rgba(190,227,248,0.6)'], c: false, en: 'Glass', zhs: '玻璃杯', zht: '玻璃杯' }
];

// ── 磁性金屬（中三）: Unit 13. m = attracted by a magnet.
// Textbook: NOT all metals are magnetic; common magnetic metals are iron, nickel and cobalt.
// Deliberately NOT used (could teach the wrong answer): stainless steel, brass keys, scissors, HK coins.
SJ.MAGNET_ITEMS = [
  { pic: ['nail', '#868e96'], m: true, en: 'Iron nail', zhs: '铁钉', zht: '鐵釘' },
  { e: '📎', m: true, en: 'Steel paper clip', zhs: '万字夹', zht: '萬字夾' },
  { e: '🔩', m: true, en: 'Steel bolt', zhs: '螺丝', zht: '螺絲' },
  { pic: ['can', '#adb5bd'], m: true, en: 'Iron food can', zhs: '铁罐', zht: '鐵罐' },
  { e: '⛓️', m: true, en: 'Iron chain', zhs: '铁链', zht: '鐵鏈' },
  { pic: ['bar', '#6c757d'], m: true, en: 'Iron bar', zhs: '铁枝', zht: '鐵枝' },
  { pic: ['can', '#e63946'], m: false, en: 'Aluminium can', zhs: '铝罐', zht: '鋁罐' },
  { pic: ['coil', '#d9822b'], m: false, en: 'Copper wire', zhs: '铜线', zht: '銅線' },
  { pic: ['foil', '#ced4da'], m: false, en: 'Aluminium foil', zhs: '铝箔', zht: '鋁箔' },
  { e: '💍', m: false, en: 'Gold ring', zhs: '金戒指', zht: '金戒指' },
  { e: '🪵', m: false, en: 'Wood', zhs: '木头', zht: '木頭' },
  { pic: ['bottle', '#a5d8ff'], m: false, en: 'Plastic bottle', zhs: '胶樽', zht: '膠樽' }
];

// ── 使用顯微鏡（中一）: Unit 4. Specimens drawn by the game (see stage_microscope.js).
SJ.SPECIMENS = [
  { id: 'cheek', en: 'Cheek cells', zhs: '口腔表皮细胞', zht: '口腔表皮細胞' },
  { id: 'blood', en: 'Red blood cells', zhs: '红血细胞', zht: '紅血細胞' },
  { id: 'plant', en: 'Plant cells (with chloroplasts)', zhs: '植物细胞（有叶绿体）', zht: '植物細胞（有葉綠體）' },
  { id: 'nerve', en: 'Nerve cell', zhs: '神经细胞', zht: '神經細胞' },
  { id: 'bacteria', en: 'Bacteria', zhs: '细菌', zht: '細菌' }
];

// ── 重力（中三）: Unit 11. g = gravity in game units (px/s²). Real values: Moon 1.6, Mars 3.7, Earth 9.8 N/kg.
SJ.PLACES = [
  { id: 'moon', g: 30, sky: '#0b0c1e', ground: '#adb5bd', en: 'Moon', zhs: '月球', zht: '月球' },
  { id: 'mars', g: 60, sky: '#3d1408', ground: '#c1440e', en: 'Mars', zhs: '火星', zht: '火星' },
  { id: 'earth', g: 110, sky: '#16304d', ground: '#2f6b4f', en: 'Earth', zhs: '地球', zht: '地球' }
];

// 脊椎動物分類（中一）— Unit 3: the five vertebrate groups (+ invertebrates as traps).
// V(picture, group, English, 简体, 繁體). picture = an emoji, or '#name' = a drawn picture (js/stage_vertebrate.js,
// SJ.drawAnimal) for animals with no emoji or with an emoji older Macs / Windows cannot show.
// Groups: fish, amph, rept, bird, mamm, inv (invertebrate).
// Trick items on purpose: 鯨/海豚/蝙蝠/鴨嘴獸/穿山甲 (mammals), 企鵝/鴕鳥/奇異鳥 (birds), 鱷魚 (reptile),
// 娃娃魚/六角恐龍 (amphibians), 海馬/鰻魚 (fish), 八爪魚/墨魚 (invertebrates). Textbook U3 names 藍鯨, 鴕鳥, 蝙蝠, 鴨嘴獸.
function V(e, g, en, zhs, zht) { return { e: e, g: g, en: en, zhs: zhs, zht: zht }; }
SJ.VERT_GROUPS = ['fish', 'amph', 'rept', 'bird', 'mamm'];
SJ.VERTEBRATES = [
  V('🦈', 'fish', 'Shark', '鲨鱼', '鯊魚'),          V('🐠', 'fish', 'Tropical fish', '热带鱼', '熱帶魚'),
  V('🐡', 'fish', 'Pufferfish', '河豚', '河豚'),        V('#seahorse', 'fish', 'Seahorse', '海马', '海馬'),
  V('🐟', 'fish', 'Salmon', '三文鱼', '三文魚'),        V('#eel', 'fish', 'Eel', '鳗鱼', '鰻魚'),
  V('#goldfish', 'fish', 'Goldfish', '金鱼', '金魚'),
  V('🐸', 'amph', 'Frog', '青蛙', '青蛙'),              V('#toad', 'amph', 'Toad', '蟾蜍', '蟾蜍'),
  V('#newt', 'amph', 'Newt', '蝾螈', '蠑螈'),                V('#gsal', 'amph', 'Giant salamander', '娃娃鱼', '娃娃魚'),
  V('#axolotl', 'amph', 'Axolotl', '六角恐龙', '六角恐龍'),     V('#treefrog', 'amph', "Romer's tree frog", '卢氏小树蛙', '盧氏小樹蛙'),
  V('🐊', 'rept', 'Crocodile', '鳄鱼', '鱷魚'),         V('🐢', 'rept', 'Sea turtle', '海龟', '海龜'),
  V('🐍', 'rept', 'Snake', '蛇', '蛇'),                 V('🦎', 'rept', 'Lizard', '蜥蜴', '蜥蜴'),
  V('#gecko', 'rept', 'Gecko', '壁虎', '壁虎'),               V('#chameleon', 'rept', 'Chameleon', '变色龙', '變色龍'),
  V('🐧', 'bird', 'Penguin', '企鹅', '企鵝'),           V('#ostrich', 'bird', 'Ostrich', '鸵鸟', '鴕鳥'),
  V('🦉', 'bird', 'Owl', '猫头鹰', '貓頭鷹'),           V('🦩', 'bird', 'Flamingo', '火烈鸟', '火烈鳥'),
  V('🦆', 'bird', 'Duck', '鸭', '鴨'),                  V('🦅', 'bird', 'Eagle', '鹰', '鷹'),
  V('🦜', 'bird', 'Parrot', '鹦鹉', '鸚鵡'),            V('#kiwi', 'bird', 'Kiwi', '几维鸟', '奇異鳥'),
  V('🐓', 'bird', 'Chicken', '鸡', '雞'),               V('🦢', 'bird', 'Swan', '天鹅', '天鵝'),
  V('🦚', 'bird', 'Peacock', '孔雀', '孔雀'),           V('🕊️', 'bird', 'Pigeon', '鸽子', '白鴿'),
  V('🐋', 'mamm', 'Blue whale', '蓝鲸', '藍鯨'),        V('🐬', 'mamm', 'Dolphin', '海豚', '海豚'),
  V('🦇', 'mamm', 'Bat', '蝙蝠', '蝙蝠'),               V('#platypus', 'mamm', 'Platypus', '鸭嘴兽', '鴨嘴獸'),
  V('#seal', 'mamm', 'Seal', '海豹', '海豹'),              V('🦘', 'mamm', 'Kangaroo', '袋鼠', '袋鼠'),
  V('#pangolin', 'mamm', 'Pangolin', '穿山甲', '穿山甲'),        V('🐘', 'mamm', 'Elephant', '大象', '大象'),
  V('🐒', 'mamm', 'Monkey', '猴子', '猴子'),            V('🦒', 'mamm', 'Giraffe', '长颈鹿', '長頸鹿'),
  V('🐼', 'mamm', 'Panda', '熊猫', '熊貓'),             V('🐇', 'mamm', 'Rabbit', '兔子', '兔子'),
  V('🦔', 'mamm', 'Hedgehog', '刺猬', '刺蝟'),          V('🐪', 'mamm', 'Camel', '骆驼', '駱駝'),
  V('🐙', 'inv', 'Octopus', '八爪鱼', '八爪魚'),        V('🦑', 'inv', 'Cuttlefish', '墨鱼', '墨魚'),
  V('#starfish', 'inv', 'Starfish', '海星', '海星'),             V('🦀', 'inv', 'Crab', '蟹', '蟹'),
  V('🦐', 'inv', 'Shrimp', '虾', '蝦'),                 V('#jelly', 'inv', 'Jellyfish', '水母', '水母'),
  V('🦋', 'inv', 'Butterfly', '蝴蝶', '蝴蝶'),          V('🐌', 'inv', 'Snail', '蜗牛', '蝸牛'),
  // 10 Dec: +14 everyday animals (rounds are 50 s now, so a fast player would otherwise see an animal twice)
  V('🐝', 'inv', 'Bee', '蜜蜂', '蜜蜂'),                V('🐜', 'inv', 'Ant', '蚂蚁', '螞蟻'),
  V('🕷️', 'inv', 'Spider', '蜘蛛', '蜘蛛'),             V('🐞', 'inv', 'Ladybird', '瓢虫', '瓢蟲'),
  V('🦞', 'inv', 'Lobster', '龙虾', '龍蝦')
];

// Universal indicator colours, pH 0..14.
SJ.PH_COLORS = ['#d7191c', '#e8352a', '#f15a24', '#f7931e', '#fbb03b', '#fcd34d', '#d9e021',
  '#8cc63f', '#39b54a', '#00a99d', '#29abe2', '#0071bc', '#2e3192', '#662d91', '#4b1d6e'];

// Results-screen fun facts. `stage` = the stage's key in js/stagelist.js.
SJ.FACTS = [
  { stage: 'stage1', en: 'Bacteria are living things. They grow and reproduce, even though they are too small to see!',
    zhs: '细菌是生物，它们会生长和繁殖，只是小得肉眼看不见！',
    zht: '細菌是生物，它們會生長和繁殖，只是小得肉眼看不見！' },
  { stage: 'stage1', en: 'Fire can grow and move, but it is NOT alive. It cannot reproduce or respond like living things.',
    zhs: '火会变大和移动，但它不是生物，因为它不能繁殖，也不会对刺激作出反应。',
    zht: '火會變大和移動，但它不是生物，因為它不能繁殖，也不會對刺激作出反應。' },
  { stage: 'stage2', en: 'Lemon tastes sour because it contains citric acid.',
    zhs: '柠檬带酸味，是因为它含有柠檬酸。',
    zht: '檸檬帶酸味，是因為它含有檸檬酸。' },
  { stage: 'stage2', en: 'The lower the pH, the more acidic. Stomach acid has a pH of about 1.6!',
    zhs: 'pH 值愈低，酸度愈高。胃酸的 pH 值约为 1.6！',
    zht: 'pH 值愈低，酸度愈高。胃酸的 pH 值約為 1.6！' },
  { stage: 'stage3', en: 'When light hits a mirror, the angle of incidence equals the angle of reflection.',
    zhs: '光照射到镜子时，入射角等于反射角。',
    zht: '光照射到鏡子時，入射角等於反射角。' },
  { stage: 'stage3', en: 'Periscopes use two mirrors to let submarines see above the water.',
    zhs: '潜望镜利用两块镜子，让潜艇看到水面上的东西。',
    zht: '潛望鏡利用兩塊鏡子，讓潛艇看到水面上的東西。' },
  { stage: 'vertebrate', en: 'Bats are the only mammals that can truly fly. Their wings are two layers of skin.',
    zhs: '蝙蝠是唯一能够飞行的哺乳动物，它的翅膀由两层皮肤构成。',
    zht: '蝙蝠是唯一能夠飛行的哺乳動物，牠的翅膀由兩層皮膚構成。' },
  { stage: 'vertebrate', en: 'The platypus is a mammal that lays eggs!',
    zhs: '鸭嘴兽是会产卵的哺乳动物！',
    zht: '鴨嘴獸是會產卵的哺乳動物！' },
  { stage: 'vertebrate', en: 'A whale breathes with lungs and feeds its babies milk, so it is a mammal, not a fish.',
    zhs: '鲸用肺呼吸，又用乳汁哺育幼儿，所以是哺乳类，不是鱼类。',
    zht: '鯨用肺呼吸，又用乳汁哺育幼兒，所以是哺乳類，不是魚類。' },
  { stage: 'neutral', en: 'A neutral substance has a pH of 7.',
    zhs: '中性物质的 pH 值是 7。',
    zht: '中性物質的 pH 值是 7。' },
  { stage: 'neutral', en: 'Some hair conditioners are slightly acidic. They neutralize the slightly alkaline shampoo.',
    zhs: '有些护发素略呈酸性，可以中和略呈碱性的洗发露。',
    zht: '有些護髮素略呈酸性，可以中和略呈鹼性的洗髮露。' },
  { stage: 'water', en: 'Water boils at 100 °C and freezes into ice at 0 °C.',
    zhs: '水在 100 °C 沸腾，在 0 °C 凝固成冰。',
    zht: '水在 100 °C 沸騰，在 0 °C 凝固成冰。' },
  { stage: 'water', en: 'Water on Earth can be ice, water and water vapour, all at the same time!',
    zhs: '地球上的水可以同时以冰、水和水汽三种形态存在！',
    zht: '地球上的水可以同時以冰、水和水汽三種形態存在！' },
  { stage: 'scope', en: 'Cells are so tiny that we need a microscope to see them.',
    zhs: '细胞非常细小，要用显微镜才能看见。',
    zht: '細胞非常細小，要用顯微鏡才能看見。' },
  { stage: 'scope', en: 'Green plant cells have chloroplasts, which animal cells do not have.',
    zhs: '绿色植物的一些细胞含有叶绿体，动物细胞却没有。',
    zht: '綠色植物的一些細胞含有葉綠體，動物細胞卻沒有。' },
  { stage: 'circuit', en: 'Electric wires are made of copper because copper is a good conductor.',
    zhs: '电线用铜制造，因为铜是良好的导电体。',
    zht: '電線用銅製造，因為銅是良好的導電體。' },
  { stage: 'circuit', en: 'Graphite (pencil lead) is not a metal, but it can still conduct electricity!',
    zhs: '石墨（铅笔芯）不是金属，但也能导电！',
    zht: '石墨（鉛筆芯）不是金屬，但也能導電！' },
  { stage: 'magnet', en: 'Not all metals are magnetic! Common magnetic metals are iron, nickel and cobalt.',
    zhs: '不是所有金属都会被磁铁吸引！常见的磁性金属有铁、镍和钴。',
    zht: '不是所有金屬都會被磁鐵吸引！常見的磁性金屬有鐵、鎳和鈷。' },
  { stage: 'magnet', en: 'Recycling plants use big magnets to separate iron cans from aluminium cans.',
    zhs: '回收厂会用大磁铁把铁罐和铝罐分开。',
    zht: '回收廠會用大磁鐵把鐵罐和鋁罐分開。' },
  { stage: 'curling', en: 'Curling players sweep the ice in front of the stone: a thin layer melts, friction gets smaller and the stone slides further.',
    zhs: '冰壶运动员会在冰壶前面扫冰，令冰面融出薄薄一层水，摩擦力变小，冰壶就滑得更远。',
    zht: '冰壺運動員會在冰壺前面掃冰，令冰面融出薄薄一層水，摩擦力變小，冰壺就滑得更遠。' },
  { stage: 'curling', en: 'Without friction we could not walk: our shoes would slip, just like on ice.',
    zhs: '没有摩擦力，我们就不能走路：鞋子会像在冰上一样打滑。',
    zht: '沒有摩擦力，我們就不能走路：鞋子會像在冰上一樣打滑。' },
  { stage: 'curling', en: 'Car tyres have deep patterns to increase friction, so cars do not skid so easily on wet roads.',
    zhs: '车胎有很深的坑纹，可以增加摩擦力，令汽车在湿滑路面也不易打滑。',
    zht: '車胎有很深的坑紋，可以增加摩擦力，令汽車在濕滑路面也不易打滑。' },
  { stage: 'rocket', en: "The Moon's gravity is only about 1/6 of Earth's, so astronauts can jump very high there!",
    zhs: '月球的重力只有地球的约六分之一，所以太空人在月球上可以跳得很高！',
    zht: '月球的重力只有地球的約六分之一，所以太空人在月球上可以跳得很高！' },
  { stage: 'rocket', en: 'Gravity keeps the Moon moving around the Earth.',
    zhs: '重力使月球围绕地球转动。',
    zht: '重力使月球圍繞地球轉動。' },
  // ── maths and English games ──
  { stage: 'eWhack', en: 'English has borrowed words from Cantonese: "kumquat" comes from 金橘 and "chop suey" from 雜碎.',
    zhs: '英文有些词借自粤语："kumquat"（金橘）、"chop suey"（杂碎）。',
    zht: '英文有些字借自粵語：「kumquat」（金橘）、「chop suey」（雜碎）。' },
  { stage: 'eWhack', en: 'Grouping words by topic (kitchen, weather, jobs…) makes them easier to remember than learning a random list.',
    zhs: '把生字按主题分类（厨房、天气、职业……），比随意背一串生字更容易记住。',
    zht: '把生字按主題分類（廚房、天氣、職業……），比隨意背一串生字更容易記住。' },
  { stage: 'mDash', en: 'The word "algebra" comes from the Arabic "al-jabr" in a book written about 1200 years ago.',
    zhs: '"algebra"（代数）一词来自约 1200 年前一本阿拉伯文书中的 "al-jabr"。',
    zht: '「algebra」（代數）一詞來自約 1200 年前一本阿拉伯文書中的「al-jabr」。' },
  { stage: 'mDash', en: 'Whatever you do to one side of an equation, do the same to the other side — like keeping a balance level.',
    zhs: '方程两边做同样的运算，等号仍然成立——就像保持天平平衡。',
    zht: '方程兩邊做同樣的運算，等號仍然成立——就像保持天平平衡。' },
  { stage: 'mPop', en: 'A number times 10 just gets a 0 at the end: 7 × 10 = 70.',
    zhs: '一个数乘以 10，只要在后面加一个 0：7 × 10 = 70。',
    zht: '一個數乘以 10，只要在後面加一個 0：7 × 10 = 70。' },
  { stage: 'mPop', en: 'The 9 times table has a secret: add the digits of 18, 27, 36 … and you always get 9!',
    zhs: '9 的乘法表有个秘密：把 18、27、36…… 的两个数字加起来，一定是 9！',
    zht: '9 的乘法表有個秘密：把 18、27、36…… 的兩個數字加起來，一定是 9！' },
  { stage: 'mPop', en: 'Division undoes multiplication: 6 × 7 = 42, so 42 ÷ 7 = 6.',
    zhs: '除法是乘法的相反：6 × 7 = 42，所以 42 ÷ 7 = 6。',
    zht: '除法是乘法的相反：6 × 7 = 42，所以 42 ÷ 7 = 6。' },
  { stage: 'eMemory', en: 'Your brain remembers pictures better than words, so linking a word to a picture helps you learn it.',
    zhs: '大脑记图片比记文字容易，所以把英文字和图片连起来，会记得更牢。',
    zht: '大腦記圖片比記文字容易，所以把英文字和圖片連起來，會記得更牢。' },
  { stage: 'eMemory', en: 'English has more than 170,000 words, but about 3,000 of them are enough for most everyday talk.',
    zhs: '英文有超过 17 万个词，但日常对话只需要大约 3000 个。',
    zht: '英文有超過 17 萬個字，但日常對話只需要大約 3000 個。' },
  { stage: 'mCatch', en: 'Every even number ends in 0, 2, 4, 6 or 8 — so 1,000,006 is even!',
    zhs: '所有双数的最后一个数字都是 0、2、4、6 或 8，所以 1000006 是双数！',
    zht: '所有雙數的最後一個數字都是 0、2、4、6 或 8，所以 1000006 是雙數！' },
  { stage: 'mCatch', en: 'A number is a multiple of 3 if its digits add up to a multiple of 3: 51 → 5 + 1 = 6, so 51 = 3 × 17.',
    zhs: '把一个数的数字加起来，如果是 3 的倍数，这个数也是 3 的倍数：51 → 5 + 1 = 6，所以 51 = 3 × 17。',
    zht: '把一個數的數字加起來，如果是 3 的倍數，這個數也是 3 的倍數：51 → 5 + 1 = 6，所以 51 = 3 × 17。' },
  { stage: 'mCatch', en: 'Odd + odd is always even: 3 + 5 = 8, 7 + 9 = 16.',
    zhs: '单数 + 单数一定是双数：3 + 5 = 8，7 + 9 = 16。',
    zht: '單數 + 單數一定是雙數：3 + 5 = 8，7 + 9 = 16。' },
  { stage: 'eHunt', en: 'E is the most used letter in English, and Q is one of the least used.',
    zhs: 'E 是英文中最常用的字母，Q 是最少用的字母之一。',
    zht: 'E 是英文中最常用的字母，Q 是最少用的字母之一。' },
  { stage: 'eHunt', en: '"The quick brown fox jumps over the lazy dog" uses every letter from a to z!',
    zhs: '"The quick brown fox jumps over the lazy dog" 这句话用上了 a 到 z 全部字母！',
    zht: '"The quick brown fox jumps over the lazy dog" 這句話用上了 a 到 z 全部字母！' },
  { stage: 'mHiLo', en: 'π has been worked out to more than 100 trillion digits, but 3.14 is enough for most school work.',
    zhs: 'π 已经被算到超过 100 万亿位，但学校的计算用 3.14 通常已经足够。',
    zht: 'π 已經被計算到超過 100 萬億位，但學校的計算用 3.14 通常已經足夠。' },
  { stage: 'mHiLo', en: '22/7 is a little bigger than π: 22/7 = 3.1428…, π = 3.1415…',
    zhs: '22/7 比 π 稍大：22/7 = 3.1428…，π = 3.1415…',
    zht: '22/7 比 π 稍大：22/7 = 3.1428…，π = 3.1415…' },
  { stage: 'm24', en: 'Of the 715 different hands of four numbers from 1 to 10, 566 can make 24.',
    zhs: '1 至 10 的四个数字共有 715 种不同组合，其中 566 种可以算出 24。',
    zht: '1 至 10 的四個數字共有 715 種不同組合，其中 566 種可以計出 24。' },
  { stage: 'm24', en: 'Some hands need fractions: 3, 3, 8, 8 only works as 8 ÷ (3 − 8 ÷ 3) = 24.',
    zhs: '有些牌一定要用分数：3、3、8、8 只能这样算：8 ÷ (3 − 8 ÷ 3) = 24。',
    zht: '有些牌一定要用分數：3、3、8、8 只能這樣計：8 ÷ (3 − 8 ÷ 3) = 24。' },
  { stage: 'eVerb', en: '"be" has 8 forms: be, am, is, are, was, were, being, been.',
    zhs: '动词 be 有 8 个形式：be、am、is、are、was、were、being、been。',
    zht: '動詞 be 有 8 個形式：be、am、is、are、was、were、being、been。' },
  { stage: 'eVerb', en: '"went" was first the past tense of another verb, "wend". That is why "go → went" looks so strange!',
    zhs: '「went」原本是另一个动词「wend」的过去式，所以 go → went 看起来这么奇怪！',
    zht: '「went」原本是另一個動詞「wend」的過去式，所以 go → went 看起來這麼奇怪！' },
  { stage: 'eSnake', en: 'E is the most common letter in English words.',
    zhs: '英文单字中最常出现的字母是 E。',
    zht: '英文單字中最常出現的字母是 E。' },
  { stage: 'eSnake', en: 'British and American spelling can differ: colour / color, aeroplane / airplane. Hong Kong schools usually use British spelling.',
    zhs: '英式和美式串法有时不同：colour / color、aeroplane / airplane。香港学校一般用英式串法。',
    zht: '英式和美式串法有時不同：colour / color、aeroplane / airplane。香港學校一般用英式串法。' },
  { stage: 'eError', en: 'Use "a" or "an" by the SOUND, not the letter: an hour, a university.',
    zhs: '用 a 还是 an 要看读音，不是看字母：an hour、a university。',
    zht: '用 a 還是 an 要看讀音，不是看字母：an hour、a university。' },
  { stage: 'eError', en: 'The word "I" is always a capital letter, even in the middle of a sentence.',
    zhs: '「I」（我）永远是大写，即使在句子中间。',
    zht: '「I」（我）永遠是大寫，即使在句子中間。' },
];
