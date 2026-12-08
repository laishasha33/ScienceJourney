// Question banks for the MATHS and ENGLISH games (Hong Kong EDB junior secondary curriculum, S1–S3).
// To be checked by the maths / English teachers: open 題目表_數學英文.html (made from THIS file by
// tools/make_question_sheet.js, so the sheet and the game always match).
// lv = level 1 / 2 / 3 (the game gets harder during the 45 s round). Maths answers are worked out by the program.
var SJ = (typeof SJ !== 'undefined') ? SJ : {};
(function (SJ) {
  var MINUS = '−';                                      // a real minus sign "−" (the hyphen "-" looks too short)
  SJ.MINUS = MINUS;
  // grade shown on each card, 課題（年級）. Teachers confirm these on the sheet.
  SJ.MATH_ENG_GRADE = { mLift: 1, mGrid: 1, mLadder: 2, eVerb: 1, eSnake: 1, eError: 3 };

  // A number for the screen: negative numbers in brackets, e.g. (−5); plus = true shows (+3).
  SJ.fmtNum = function (n, plus) {
    if (n < 0) return '(' + MINUS + Math.abs(n) + ')';
    return plus ? '(+' + n + ')' : String(n);
  };
  var OPS = { '+': '+', '-': MINUS, '*': '×', '/': '÷' };
  // tokens = [n, op, n, op, n ...] with op '+', '-', '*', '/'. × and ÷ first, then + and −, left to right.
  SJ.evalOps = function (tok) {
    var t = tok.slice();
    for (var i = 1; i < t.length; i += 2) {
      if (t[i] === '*' || t[i] === '/') {
        var v = t[i] === '*' ? t[i - 1] * t[i + 1] : t[i - 1] / t[i + 1];
        t.splice(i - 1, 3, v); i -= 2;
      }
    }
    var out = t[0];
    for (var k = 1; k < t.length; k += 2) out = t[k] === '+' ? out + t[k + 1] : out - t[k + 1];
    return out;
  };
  SJ.fmtOps = function (tok, plus) {
    return tok.map(function (x, i) { return i % 2 ? OPS[x] : SJ.fmtNum(x, plus); }).join(' ');
  };
  function pickSome(list, n, seed) {                        // a fixed, well-mixed choice of n items
    var r = SJ.rng(seed), a = list.slice();
    for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(r() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; }
    return a.slice(0, n);
  }
  var nz = function (lo, hi) { var o = []; for (var v = lo; v <= hi; v++) if (v) o.push(v); return o; };

  // ───────── 正負數（中一）mLift: directed numbers. Answer = the floor (−10 … 10, 0 = ground floor) ─────────
  SJ.LIFT_Q = (function () {
    var L1 = [], L2 = [], L3 = [], N9 = nz(-9, 9);
    N9.forEach(function (a) { N9.forEach(function (b) {
      ['+', '-'].forEach(function (op) {
        var tok = [a, op, b], v = SJ.evalOps(tok);
        if ((a < 0 || b < 0) && Math.abs(v) <= 10 && v !== 0) L1.push(tok);
      });
      if (Math.abs(a) >= 2 && Math.abs(b) >= 2 && (a < 0 || b < 0)) {
        if (Math.abs(a * b) <= 10) L2.push([a, '*', b]);
        if (Math.abs(a * b) <= 40 && Math.abs(a) <= 10) L2.push([a * b, '/', b]);
      }
    }); });
    L2 = L2.filter(function (t) { return Math.abs(t[0]) <= 40 && Math.abs(SJ.evalOps(t)) <= 10 && SJ.evalOps(t) !== 0; });
    // two steps: one × or ÷ and one + or −
    var S = nz(-6, 6);
    S.forEach(function (a) { S.forEach(function (b) { S.forEach(function (c) {
      [['*', '+'], ['*', '-'], ['+', '*'], ['-', '*']].forEach(function (o) {
        var tok = [a, o[0], b, o[1], c], v = SJ.evalOps(tok);
        if ((a < 0 || b < 0 || c < 0) && Math.abs(v) <= 10 && v !== 0 && Math.abs(a) + Math.abs(b) + Math.abs(c) >= 6) L3.push(tok);
      });
    }); }); });
    // ÷ in two steps: (a·b) ÷ b ± c
    S.forEach(function (q) { S.forEach(function (b) { S.forEach(function (c) {
      if (Math.abs(b) < 2) return;
      ['+', '-'].forEach(function (op) {
        var tok = [q * b, '/', b, op, c], v = SJ.evalOps(tok);
        if ((q * b < 0 || b < 0 || c < 0) && Math.abs(v) <= 10 && v !== 0) L3.push(tok);
      });
    }); }); });
    var out = [];
    pickSome(L1, 24, 101).forEach(function (t) { out.push({ lv: 1, tok: t, text: SJ.fmtOps(t, true), a: SJ.evalOps(t) }); });
    var mul = L2.filter(function (t) { return t[1] === '*'; }), div = L2.filter(function (t) { return t[1] === '/'; });
    pickSome(mul, 12, 202).concat(pickSome(div, 12, 203)).forEach(function (t) { out.push({ lv: 2, tok: t, text: SJ.fmtOps(t), a: SJ.evalOps(t) }); });
    pickSome(L3, 24, 303).forEach(function (t) { out.push({ lv: 3, tok: t, text: SJ.fmtOps(t), a: SJ.evalOps(t) }); });
    return out;
  })();

  // ───────── 直角坐標（中一）mGrid: read / reflect / translate points on a −5 … 5 grid ─────────
  // kind: 'pt' = shoot (x, y) · 'rx' = reflect in the x-axis · 'ry' = reflect in the y-axis · 'mv' = translate
  // from = the starting point (for rx / ry / mv) · a = the answer point · dir/k = translation direction and units
  SJ.GRID_Q = (function () {
    var pts = [], out = [];
    nz(-5, 5).forEach(function (x) { nz(-5, 5).forEach(function (y) { if (Math.abs(x) !== Math.abs(y)) pts.push([x, y]); }); });
    pickSome(pts, 24, 404).forEach(function (p) { out.push({ lv: 1, kind: 'pt', a: p }); });
    var tr = [];
    pts.forEach(function (p) {
      tr.push({ kind: 'rx', from: p, a: [p[0], -p[1]] });
      tr.push({ kind: 'ry', from: p, a: [-p[0], p[1]] });
      [['R', 1, 0], ['L', -1, 0], ['U', 0, 1], ['D', 0, -1]].forEach(function (d) {
        for (var k = 2; k <= 4; k++) {
          var a = [p[0] + d[1] * k, p[1] + d[2] * k];
          if (Math.abs(a[0]) <= 5 && Math.abs(a[1]) <= 5 && a[0] && a[1] && Math.abs(a[0]) !== Math.abs(a[1]))
            tr.push({ kind: 'mv', from: p, a: a, dir: d[0], k: k });
        }
      });
    });
    var refl = pickSome(tr.filter(function (q) { return q.kind !== 'mv'; }), 24, 505);
    var mv = pickSome(tr.filter(function (q) { return q.kind === 'mv'; }), 24, 506);
    refl.slice(0, 12).concat(mv.slice(0, 12)).forEach(function (q) { q.lv = 2; out.push(q); });       // no item in both levels
    refl.slice(12).concat(mv.slice(12)).forEach(function (q) { q.lv = 3; out.push(q); });
    return out;
  })();
  // The order text, e.g. 「擊落 (3, −2)」 or 「(2, 4) 對 x 軸反射」.
  SJ.pt = function (p) { return '(' + p.map(function (v) { return v < 0 ? MINUS + (-v) : v; }).join(', ') + ')'; };
  SJ.gridText = function (q, lang) {
    var DIR = { zht: { R: '向右', L: '向左', U: '向上', D: '向下' }, zhs: { R: '向右', L: '向左', U: '向上', D: '向下' },
                en: { R: 'right', L: 'left', U: 'up', D: 'down' } }[lang] || {};
    if (q.kind === 'pt') return SJ.pt(q.a);
    if (lang === 'en') {
      if (q.kind === 'rx') return SJ.pt(q.from) + ' reflected in the x-axis';
      if (q.kind === 'ry') return SJ.pt(q.from) + ' reflected in the y-axis';
      return SJ.pt(q.from) + ' moved ' + q.k + ' units ' + DIR[q.dir];
    }
    var zh = lang === 'zhs';
    if (q.kind === 'rx') return SJ.pt(q.from) + (zh ? ' 对 x 轴反射' : ' 對 x 軸反射');
    if (q.kind === 'ry') return SJ.pt(q.from) + (zh ? ' 对 y 轴反射' : ' 對 y 軸反射');
    return SJ.pt(q.from) + ' ' + DIR[q.dir] + (zh ? '平移 ' : '平移 ') + q.k + (zh ? ' 个单位' : ' 個單位');
  };
  // Decoy aliens: the common mistakes for this order (x and y swapped, wrong sign, the starting point).
  SJ.gridDecoys = function (q) {
    var a = q.a, c = [[a[1], a[0]], [a[0], -a[1]], [-a[0], a[1]], [-a[0], -a[1]], [-a[1], -a[0]]];
    if (q.from) c.unshift(q.from);
    var out = [];
    c.forEach(function (p) {
      var dup = out.concat([a]).some(function (o) { return o[0] === p[0] && o[1] === p[1]; });
      if (!dup && Math.abs(p[0]) <= 5 && Math.abs(p[1]) <= 5 && p[0] && p[1]) out.push(p);
    });
    return out.slice(0, 3);
  };

  // ───────── 畢氏定理（中二）mLadder: base² + height² = ladder² ─────────
  // base = truck to wall, height = window, ladder = the ladder. find = which length the player chooses.
  SJ.LADDER_Q = (function () {
    var T1 = [[3, 4, 5], [6, 8, 10], [5, 12, 13], [9, 12, 15], [8, 15, 17], [12, 16, 20]];
    var T3 = [[7, 24, 25], [15, 20, 25], [10, 24, 26], [20, 21, 29], [12, 16, 20], [8, 15, 17], [9, 12, 15]];
    var out = [];
    T1.forEach(function (t) { out.push({ lv: 1, base: t[0], height: t[1], ladder: t[2], find: 'ladder' }); });
    T1.forEach(function (t) {
      out.push({ lv: 2, base: t[0], height: t[1], ladder: t[2], find: 'height' });
      out.push({ lv: 2, base: t[0], height: t[1], ladder: t[2], find: 'base' });
    });
    T3.forEach(function (t) { ['ladder', 'height', 'base'].forEach(function (f) { out.push({ lv: 3, base: t[0], height: t[1], ladder: t[2], find: f }); }); });
    out.forEach(function (q) { q.a = q[q.find]; });
    return out;
  })();

  // ───────── 動詞時態（中一）eVerb: choose the verb form. a = the right one; the others are wrong here ─────────
  // Every sentence has a time word (yesterday, every day, now, since …) so that only ONE box is right.
  SJ.VERB_Q = [
    // level 1: simple present / simple past
    { lv: 1, s: 'Yesterday Tom ___ (go) to the park.', o: ['go', 'goes', 'went', 'gone'], a: 'went' },
    { lv: 1, s: 'We ___ (play) football last Sunday.', o: ['play', 'plays', 'played', 'playing'], a: 'played' },
    { lv: 1, s: 'I ___ (eat) noodles for lunch yesterday.', o: ['eat', 'eats', 'ate', 'eaten'], a: 'ate' },
    { lv: 1, s: 'They ___ (visit) Grandma two days ago.', o: ['visit', 'visits', 'visited', 'visiting'], a: 'visited' },
    { lv: 1, s: 'She ___ (buy) a new bag last week.', o: ['buy', 'buys', 'bought', 'buyed'], a: 'bought' },
    { lv: 1, s: 'Ben ___ (write) a letter last night.', o: ['write', 'writes', 'wrote', 'written'], a: 'wrote' },
    { lv: 1, s: 'Mary ___ (walk) to school every day.', o: ['walk', 'walks', 'walking', 'to walk'], a: 'walks' },
    { lv: 1, s: 'My dad ___ (drink) coffee every morning.', o: ['drink', 'drinks', 'drinking', 'drunk'], a: 'drinks' },
    { lv: 1, s: 'The sun ___ (rise) in the east.', o: ['rise', 'rises', 'rising', 'risen'], a: 'rises' },
    { lv: 1, s: 'Water ___ (boil) at 100 °C.', o: ['boil', 'boils', 'boiling', 'to boil'], a: 'boils' },
    { lv: 1, s: 'He usually ___ (get) up at seven.', o: ['get', 'gets', 'getting', 'to get'], a: 'gets' },
    { lv: 1, s: 'We ___ (have) a party last Friday.', o: ['have', 'has', 'had', 'having'], a: 'had' },
    { lv: 1, s: 'Lily ___ (see) a rainbow yesterday.', o: ['see', 'sees', 'saw', 'seen'], a: 'saw' },
    { lv: 1, s: 'Ken ___ (take) the bus to school every day.', o: ['take', 'takes', 'taking', 'taken'], a: 'takes' },
    // level 2: present continuous / present perfect
    { lv: 2, s: 'Look! The baby ___ (sleep).', o: ['sleeps', 'is sleeping', 'slept', 'has slept'], a: 'is sleeping' },
    { lv: 2, s: 'Listen! Someone ___ (sing) next door.', o: ['sings', 'is singing', 'sang', 'has sung'], a: 'is singing' },
    { lv: 2, s: 'My brother ___ (watch) TV now.', o: ['watches', 'is watching', 'watched', 'has watched'], a: 'is watching' },
    { lv: 2, s: 'Be quiet! The students ___ (do) a test.', o: ['do', 'are doing', 'did', 'have done'], a: 'are doing' },
    { lv: 2, s: 'It ___ (rain) now. Take an umbrella!', o: ['rains', 'is raining', 'rained', 'has rained'], a: 'is raining' },
    { lv: 2, s: 'I ___ (live) here since 2020.', o: ['live', 'lived', 'have lived', 'am living'], a: 'have lived' },
    { lv: 2, s: 'We ___ (know) each other since 2019.', o: ['know', 'knew', 'have known', 'are knowing'], a: 'have known' },
    { lv: 2, s: 'They ___ (be) friends since Primary 1.', o: ['are', 'were', 'have been', 'being'], a: 'have been' },
    { lv: 2, s: 'Mr Chan ___ (teach) here since 2015.', o: ['teaches', 'taught', 'has taught', 'teach'], a: 'has taught' },
    { lv: 2, s: 'Look! The bus ___ (come).', o: ['comes', 'is coming', 'came', 'come'], a: 'is coming' },
    { lv: 2, s: 'Sam ___ (have) this phone since May.', o: ['has', 'had', 'has had', 'is having'], a: 'has had' },
    { lv: 2, s: 'Mum ___ (cook) dinner at the moment.', o: ['cooks', 'is cooking', 'cooked', 'has cooked'], a: 'is cooking' },
    // level 3: passive voice (many with irregular verbs)
    { lv: 3, s: 'The window ___ (break) by Tom yesterday.', o: ['broke', 'was broken', 'is broken', 'has broken'], a: 'was broken' },
    { lv: 3, s: 'English ___ (speak) in many countries.', o: ['speaks', 'is spoken', 'is speaking', 'spoke'], a: 'is spoken' },
    { lv: 3, s: 'This bridge ___ (build) in 1990.', o: ['built', 'was built', 'is built', 'has built'], a: 'was built' },
    { lv: 3, s: 'The letters ___ (send) yesterday.', o: ['sent', 'were sent', 'are sent', 'was sent'], a: 'were sent' },
    { lv: 3, s: 'Our classroom ___ (clean) every day.', o: ['cleans', 'is cleaned', 'cleaned', 'is cleaning'], a: 'is cleaned' },
    { lv: 3, s: 'Many trees ___ (cut) down last year.', o: ['cut', 'were cut', 'are cut', 'cutted'], a: 'were cut' },
    { lv: 3, s: 'The cake ___ (eat) by the kids an hour ago.', o: ['ate', 'was eaten', 'is eaten', 'was ate'], a: 'was eaten' },
    { lv: 3, s: 'Rice ___ (grow) by farmers in many parts of Asia.', o: ['grows', 'is grown', 'is growing', 'grew'], a: 'is grown' },
    { lv: 3, s: 'The thief ___ (catch) by the police last night.', o: ['caught', 'was caught', 'is caught', 'catched'], a: 'was caught' },
    { lv: 3, s: 'These photos ___ (take) in Japan last summer.', o: ['took', 'were taken', 'are taken', 'was taken'], a: 'were taken' },
    { lv: 3, s: 'Paper ___ (make) from wood.', o: ['makes', 'is made', 'is making', 'made'], a: 'is made' },
    { lv: 3, s: 'The song ___ (sing) by a famous singer in 2010.', o: ['sang', 'was sung', 'is sung', 'was sang'], a: 'was sung' }
  ];

  // ───────── 英文串字（中一）eSnake: spell the word. e = emoji; zht / zhs = meaning; en = a short clue ─────────
  // British spelling (HK schools). No emoji made of several joined emoji (older computers show them as boxes).
  SJ.SNAKE_Q = [
    { lv: 1, w: 'CAT', e: '🐱', zht: '貓', zhs: '猫', en: 'a pet that says "meow"' },
    { lv: 1, w: 'DOG', e: '🐶', zht: '狗', zhs: '狗', en: 'a pet that says "woof"' },
    { lv: 1, w: 'BUS', e: '🚌', zht: '巴士', zhs: '巴士', en: 'a big car for many people' },
    { lv: 1, w: 'SUN', e: '☀️', zht: '太陽', zhs: '太阳', en: 'it shines in the day' },
    { lv: 1, w: 'EGG', e: '🥚', zht: '蛋', zhs: '蛋', en: 'a hen lays it' },
    { lv: 1, w: 'CAKE', e: '🍰', zht: '蛋糕', zhs: '蛋糕', en: 'a sweet food for birthdays' },
    { lv: 1, w: 'FISH', e: '🐟', zht: '魚', zhs: '鱼', en: 'it swims in water' },
    { lv: 1, w: 'BOOK', e: '📖', zht: '書', zhs: '书', en: 'you read it' },
    { lv: 1, w: 'MILK', e: '🥛', zht: '牛奶', zhs: '牛奶', en: 'a white drink from cows' },
    { lv: 1, w: 'TREE', e: '🌳', zht: '樹', zhs: '树', en: 'a tall plant with leaves' },
    { lv: 1, w: 'STAR', e: '⭐', zht: '星星', zhs: '星星', en: 'it shines at night' },
    { lv: 1, w: 'BIRD', e: '🐦', zht: '雀鳥', zhs: '鸟', en: 'an animal with wings and feathers' },
    { lv: 1, w: 'RAIN', e: '🌧️', zht: '雨', zhs: '雨', en: 'water falling from clouds' },
    { lv: 1, w: 'MOON', e: '🌙', zht: '月亮', zhs: '月亮', en: 'it shines in the night sky' },
    { lv: 2, w: 'APPLE', e: '🍎', zht: '蘋果', zhs: '苹果', en: 'a red or green fruit' },
    { lv: 2, w: 'HOUSE', e: '🏠', zht: '房屋', zhs: '房屋', en: 'people live in it' },
    { lv: 2, w: 'TRAIN', e: '🚆', zht: '火車', zhs: '火车', en: 'it runs on rails' },
    { lv: 2, w: 'PIZZA', e: '🍕', zht: '薄餅', zhs: '比萨', en: 'an Italian food with cheese' },
    { lv: 2, w: 'TIGER', e: '🐯', zht: '老虎', zhs: '老虎', en: 'a big cat with stripes' },
    { lv: 2, w: 'CLOCK', e: '🕐', zht: '時鐘', zhs: '时钟', en: 'it tells the time' },
    { lv: 2, w: 'PENCIL', e: '✏️', zht: '鉛筆', zhs: '铅笔', en: 'you write and draw with it' },
    { lv: 2, w: 'ORANGE', e: '🍊', zht: '橙', zhs: '橙子', en: 'a round fruit; its colour has the same name' },
    { lv: 2, w: 'RABBIT', e: '🐰', zht: '兔子', zhs: '兔子', en: 'an animal with long ears' },
    { lv: 2, w: 'ROBOT', e: '🤖', zht: '機械人', zhs: '机器人', en: 'a machine that can move and work' },
    { lv: 2, w: 'SCHOOL', e: '🏫', zht: '學校', zhs: '学校', en: 'students learn here' },
    { lv: 2, w: 'GUITAR', e: '🎸', zht: '結他', zhs: '吉他', en: 'a music instrument with strings' },
    { lv: 2, w: 'BANANA', e: '🍌', zht: '香蕉', zhs: '香蕉', en: 'a long yellow fruit' },
    { lv: 2, w: 'MONKEY', e: '🐒', zht: '猴子', zhs: '猴子', en: 'an animal that climbs trees' },
    { lv: 3, w: 'COMPUTER', e: '💻', zht: '電腦', zhs: '电脑', en: 'a machine for typing and the internet' },
    { lv: 3, w: 'ELEPHANT', e: '🐘', zht: '大象', zhs: '大象', en: 'a huge grey animal with a trunk' },
    { lv: 3, w: 'UMBRELLA', e: '☂️', zht: '雨傘', zhs: '雨伞', en: 'it keeps you dry in the rain' },
    { lv: 3, w: 'BICYCLE', e: '🚲', zht: '單車', zhs: '自行车', en: 'it has two wheels and pedals' },
    { lv: 3, w: 'DOLPHIN', e: '🐬', zht: '海豚', zhs: '海豚', en: 'a clever sea mammal' },
    { lv: 3, w: 'HOSPITAL', e: '🏥', zht: '醫院', zhs: '医院', en: 'doctors work here' },
    { lv: 3, w: 'BIRTHDAY', e: '🎂', zht: '生日', zhs: '生日', en: 'the day you were born' },
    { lv: 3, w: 'PENGUIN', e: '🐧', zht: '企鵝', zhs: '企鹅', en: 'a bird that cannot fly' },
    { lv: 3, w: 'SANDWICH', e: '🥪', zht: '三文治', zhs: '三明治', en: 'bread with food inside' },
    { lv: 3, w: 'CHOCOLATE', e: '🍫', zht: '朱古力', zhs: '巧克力', en: 'a sweet brown food' },
    { lv: 3, w: 'AEROPLANE', e: '✈️', zht: '飛機', zhs: '飞机', en: 'it flies people to other countries' },
    { lv: 3, w: 'TELEPHONE', e: '☎️', zht: '電話', zhs: '电话', en: 'you call people with it' },
    { lv: 3, w: 'KANGAROO', e: '🦘', zht: '袋鼠', zhs: '袋鼠', en: 'an Australian animal that jumps' },
    { lv: 3, w: 'VOLCANO', e: '🌋', zht: '火山', zhs: '火山', en: 'a mountain that can erupt' }
  ];
  // Letters that are easy to mix up when spelling: used as trap letters at level 3.
  SJ.SPELL_TRAPS = { A: 'EU', B: 'PD', C: 'KS', D: 'BT', E: 'IA', F: 'V', G: 'J', H: 'N', I: 'EY', K: 'C', L: 'R',
    M: 'N', N: 'M', O: 'U', P: 'B', R: 'L', S: 'CZ', T: 'D', U: 'O', V: 'F', W: 'V', Y: 'I', Z: 'S' };

  // ───────── 改錯（中三）eError: one wrong word in each sentence ─────────
  // w = the wrong word (exactly as in the sentence, never the last word), f = the correction, o = 2 wrong corrections.
  SJ.ERROR_Q = [
    // level 1 (S1): subject–verb agreement, plurals, a / an, be
    { lv: 1, s: 'She go to school by bus every day.', w: 'go', f: 'goes', o: ['going', 'gone'] },
    { lv: 1, s: 'I have two book in my bag.', w: 'book', f: 'books', o: ['bookes', 'booking'] },
    { lv: 1, s: 'There is many apples on the table.', w: 'is', f: 'are', o: ['be', 'am'] },
    { lv: 1, s: "My sister don't like carrots.", w: "don't", f: "doesn't", o: ["isn't", "aren't"] },
    { lv: 1, s: 'They was very happy yesterday.', w: 'was', f: 'were', o: ['is', 'be'] },
    { lv: 1, s: 'I can swims very fast.', w: 'swims', f: 'swim', o: ['swimming', 'swam'] },
    { lv: 1, s: 'We has a big garden.', w: 'has', f: 'have', o: ['having', 'is'] },
    { lv: 1, s: 'He watch TV every evening.', w: 'watch', f: 'watches', o: ['watching', 'watchs'] },
    { lv: 1, s: 'There are three childs in the room.', w: 'childs', f: 'children', o: ['child', 'childes'] },
    { lv: 1, s: 'Does he likes ice cream?', w: 'likes', f: 'like', o: ['liking', 'liked'] },
    { lv: 1, s: 'I am study English now.', w: 'study', f: 'studying', o: ['studies', 'studied'] },
    { lv: 1, s: 'Mary and I is classmates.', w: 'is', f: 'are', o: ['am', 'be'] },
    { lv: 1, s: 'He is a honest boy.', w: 'a', f: 'an', o: ['much', 'these'] },
    // level 2 (S2): past tense with time words, prepositions, comparatives
    { lv: 2, s: 'I see a film last night.', w: 'see', f: 'saw', o: ['seen', 'seeing'] },
    { lv: 2, s: 'We will meet on 3 p.m. tomorrow.', w: 'on', f: 'at', o: ['in', 'of'] },
    { lv: 2, s: 'He was born on 2010 in Hong Kong.', w: 'on', f: 'in', o: ['at', 'of'] },
    { lv: 2, s: 'Tom is tallest than Ken.', w: 'tallest', f: 'taller', o: ['tall', 'more tall'] },
    { lv: 2, s: 'This bag is more cheaper than that one.', w: 'more', f: 'much', o: ['most', 'very'] },
    { lv: 2, s: 'She has lived here since three years.', w: 'since', f: 'for', o: ['in', 'at'] },
    { lv: 2, s: 'We have been friends for 2018.', w: 'for', f: 'since', o: ['in', 'at'] },
    { lv: 2, s: 'Yesterday she buyed a new hat.', w: 'buyed', f: 'bought', o: ['buys', 'buy'] },
    { lv: 2, s: 'The weather today is gooder than yesterday.', w: 'gooder', f: 'better', o: ['best', 'well'] },
    { lv: 2, s: 'This is the goodest film I have seen.', w: 'goodest', f: 'best', o: ['better', 'most good'] },
    { lv: 2, s: 'I get up in 7 a.m. every day.', w: 'in', f: 'at', o: ['on', 'for'] },
    { lv: 2, s: 'I have finish my homework already.', w: 'finish', f: 'finished', o: ['finishing', 'finishes'] },
    { lv: 2, s: 'He goes swimming at Sundays.', w: 'at', f: 'on', o: ['in', 'of'] },
    // level 3 (S3): passive voice, relative pronouns, -ing / to, prepositions after adjectives
    { lv: 3, s: 'I enjoy swim in the summer.', w: 'swim', f: 'swimming', o: ['swam', 'swims'] },
    { lv: 3, s: 'The man which lives next door is a doctor.', w: 'which', f: 'who', o: ['whose', 'what'] },
    { lv: 3, s: 'The book who I bought is very interesting.', w: 'who', f: 'which', o: ['whose', 'where'] },
    { lv: 3, s: 'This house was build in 1990.', w: 'build', f: 'built', o: ['building', 'builds'] },
    { lv: 3, s: 'The cake was eat by Tom.', w: 'eat', f: 'eaten', o: ['ate', 'eating'] },
    { lv: 3, s: 'The letters was sent yesterday.', w: 'was', f: 'were', o: ['are', 'is'] },
    { lv: 3, s: 'I am interested on music.', w: 'on', f: 'in', o: ['at', 'with'] },
    { lv: 3, s: 'She is good in drawing.', w: 'in', f: 'at', o: ['on', 'of'] },
    { lv: 3, s: 'English is speak in many countries.', w: 'speak', f: 'spoken', o: ['spoke', 'speaking'] },
    { lv: 3, s: 'The girl whose is singing is my sister.', w: 'whose', f: 'who', o: ['which', 'whom'] },
    { lv: 3, s: 'If it rain tomorrow, we will stay at home.', w: 'rain', f: 'rains', o: ['rained', 'raining'] },
    { lv: 3, s: 'The room is cleaning every day.', w: 'cleaning', f: 'cleaned', o: ['clean', 'cleans'] },
    { lv: 3, s: 'I look forward to see you soon.', w: 'see', f: 'seeing', o: ['saw', 'seen'] },
    { lv: 3, s: 'Mobile phones are using by many students.', w: 'using', f: 'used', o: ['use', 'uses'] }
  ];
})(SJ);
