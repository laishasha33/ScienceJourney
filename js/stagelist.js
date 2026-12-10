// The stages shown in the menu, in this order. Load this file AFTER all stage files.
// key  = name text in i18n.js (also used for today's top 5 and fun facts)
// how  = the goal (intro screen, one short line) · keys = the controls line
// tag / hint = texts kept in i18n.js but NOT shown since 8 Dec (the user wants clean screens: no card description,
// no hint button). Names have no grade label such as （中一） (also the user's choice, 8 Dec).
// time = seconds · rank = score needed for B, A and S. All are estimates (2026-12-07 overhaul). vertebrate, water and
// neutral come from test bots that play like people (casual ≈ B, good ≈ A; FEVER doubles points, so S needs a long
// streak). stage3 (light) and rocket are GUESSES: their bots aim too well. Tune those two first after the trial.
// subject = which menu tab: 'sci' 科學 · 'math' 數學 · 'eng' 英文. A tab with no ready stage is not shown.
// To hide a stage, set ready: false. Stages whose code isn't loaded are hidden automatically.
var SJ = (typeof SJ !== 'undefined') ? SJ : {};
SJ.ALL_STAGES = [
  { key: 'vertebrate', subject: 'sci', how: 'howVert', keys: 'keysVert', steps: 'stepsVert', tag: 'tagVert', hint: 'hintVert', make: SJ.makeVertebrate,
    color: '#a3ff4f', time: 50, rank: [100, 400, 900] },
  { key: 'water', subject: 'sci', how: 'howWater', keys: 'keysWater', steps: 'stepsWater', tag: 'tagWater', hint: 'hintWater', make: SJ.makeWater,
    color: '#3be8ff', time: 50, rank: [100, 250, 400] },
  { key: 'neutral', subject: 'sci', how: 'howNeutral', keys: 'keysNeutral', steps: 'stepsNeutral', tag: 'tagNeutral', hint: 'hintNeutral', make: SJ.makeNeutral,
    color: '#ff4fd8', time: 50, rank: [110, 280, 500] },
  { key: 'stage3', subject: 'sci', how: 'how3', keys: 'keys3', steps: 'steps3', tag: 'tag3', hint: 'hint3', make: SJ.makeLight,
    color: '#ff5468', time: 50, rank: [330, 830, 1650] },
  // 摩擦力冰壺 (10 Dec, the user's choice) replaces 重力 (the user: not fun). Rank lines: estimates from test bots.
  { key: 'curling', subject: 'sci', how: 'howCurl', keys: 'keysCurl', steps: 'stepsCurl', make: SJ.makeCurling,
    color: '#ffc94a', time: 50, rank: [100, 200, 350] },
  { key: 'rocket', subject: 'sci', how: 'howRocket', keys: 'keysRocket', steps: 'stepsRocket', tag: 'tagRocket', hint: 'hintRocket', make: SJ.makeRocket,
    color: '#ffc94a', time: 50, rank: [90, 190, 330], ready: false },
  // ── Maths and English (added 2026-12-07). Shown on the normal link since 2026-12-08 (the user's choice).
  // The maths / English teachers still check the question sheet (題目表_數學英文.html): if they reject a game,
  // set approved: false to hide it (it then shows only with ?all at the end of the address). Rank lines: estimates from test bots.
  // 合24 (the user's idea, 8 Dec, from the GeoGebra activity 「合 24」): first in the maths tab. 3 minutes (user, 9 Dec).
  { key: 'm24', subject: 'math', how: 'howM24', keys: 'keysM24', steps: 'stepsM24', make: SJ.makeM24,
    color: '#ffd84a', time: 180, rank: [200, 600, 1300], approved: true },
  // 大過定細過 (9 Dec): compare two cards (< = >) with fractions, decimals, %, indices, roots. Rounds 45 s (10 Dec:
  // fast games get boring when long — also 酸鹼中和 and 詞彙打地鼠 went from 60 s to 45 s)
  { key: 'mHiLo', subject: 'math', how: 'howHiLo', keys: 'keysHiLo', steps: 'stepsHiLo', make: SJ.makeHiLo,
    color: '#ff9f43', time: 50, rank: [110, 380, 650], approved: true },   // A 380 (10 Dec, prize test)
  // 方程衝刺 (10 Dec): a lane racer — solve the equation, steer into the right answer; faster with every right one
  { key: 'mDash', subject: 'math', how: 'howDash', keys: 'keysDash', steps: 'stepsDash', make: SJ.makeDash,
    color: '#5ee7a0', time: 50, rank: [70, 200, 400], approved: true },
  // 算術射氣球 (10 Dec night, the user: 2 more maths games, simple and fun, good for primary students too)
  { key: 'mPop', subject: 'math', how: 'howPop', keys: 'keysPop', steps: 'stepsPop', make: SJ.makePop,
    color: '#5bc0ff', time: 50, rank: [80, 200, 450], approved: true },
  // 數字接接樂 (10 Dec night): catch only the numbers that fit the rule (單數 / 雙數, multiples, answers)
  { key: 'mCatch', subject: 'math', how: 'howCatch', keys: 'keysCatch', steps: 'stepsCatch', make: SJ.makeCatch,
    color: '#ff9fd6', time: 50, rank: [110, 185, 340], approved: true },
  // Web games opened full screen INSIDE this page (an iframe; 「✕ 返回」, SELECT or Esc comes back).
  // 腦力賽車 (11 Dec): the maths teacher's kart game rebuilt without any Nintendo material (promotion/kart_work), hosted
  // here, played with the controller (pad: START pauses inside the kart instead of closing it). On the menu for everyone.
  { key: 'mKart', subject: 'math', url: 'kart/index.html', input: 'extPad', pad: true, color: '#ff7a59', approved: true },
  // The maths teacher's own web game (user, 9 Dec): keyboard + mouse, needs the internet, START also closes it.
  // secret: hidden until the ★ (bottom-right of the menu) is pressed — the booth has only controllers (user, 9 Dec).
  { key: 'mGun', subject: 'math', url: 'https://gun.mathehk.com/', input: 'extKbm', color: '#7bd88f', approved: true, secret: true },
  { key: 'eVerb', subject: 'eng', how: 'howVerb', keys: 'keysVerb', steps: 'stepsVerb', tag: 'tagVerb', hint: 'hintVerb', make: SJ.makeVerb,
    color: '#ff4fd8', time: 50, rank: [60, 280, 650], approved: true },
  // 詞彙打地鼠 (9 Dec): replaces 英文串字 (the snake — too fast, not fun; code kept, hidden below)
  { key: 'eWhack', subject: 'eng', how: 'howWhack', keys: 'keysWhack', steps: 'stepsWhack', make: SJ.makeWhack,
    color: '#c77dff', time: 50, rank: [330, 600, 880], approved: true },
  { key: 'eError', subject: 'eng', how: 'howError', keys: 'keysError', steps: 'stepsError', tag: 'tagError', hint: 'hintError', make: SJ.makeError,
    color: '#ff7ab8', time: 50, rank: [80, 200, 450], approved: true },
  // 英文翻翻樂 (10 Dec night, the user: 2 more English games, simple and fun, good for primary students too)
  { key: 'eMemory', subject: 'eng', how: 'howMemory', keys: 'keysMemory', steps: 'stepsMemory', make: SJ.makeMemory,
    color: '#ffc94a', time: 50, rank: [150, 330, 560], approved: true },
  // 字母尋寶 (10 Dec night): walk on the letters in order to spell the picture's word
  { key: 'eHunt', subject: 'eng', how: 'howHunt', keys: 'keysHunt', steps: 'stepsHunt', make: SJ.makeHunt,
    color: '#5ee7a0', time: 50, rank: [65, 130, 300], approved: true },
  { key: 'eSnake', subject: 'eng', how: 'howSnake', keys: 'keysSnake', tag: 'tagSnake', hint: 'hintSnake', make: SJ.makeSnake,
    color: '#c77dff', time: 45, rank: [70, 140, 280], approved: true, ready: false },
  // Hidden since 2026-12-07 (primary-school level or too easy for secondary students). Code kept.
  { key: 'stage1', how: 'how1', make: SJ.makeLiving, time: 45, rank: [100, 200, 300], ready: false },
  { key: 'scope', how: 'howScope', hint: 'hintScope', make: SJ.makeScope, time: 45, rank: [50, 100, 150], ready: false },
  { key: 'stage2', how: 'how2', hint: 'hint2', make: SJ.makeAcid, time: 60, rank: [120, 250, 350], ready: false },
  { key: 'circuit', how: 'howCircuit', hint: 'hintCircuit', make: SJ.makeCircuit, time: 45, rank: [80, 150, 220], ready: false },
  { key: 'magnet', how: 'howMagnet', hint: 'hintMagnet', make: SJ.makeMagnet, time: 45, rank: [50, 100, 150], ready: false }
];
SJ.showAll = typeof location !== 'undefined' && /[?&]all\b/.test(location.search || '');
SJ.STAGES = SJ.ALL_STAGES.filter(function (d) {
  return d.ready !== false && (typeof d.make === 'function' || !!d.url) && (d.approved !== false || SJ.showAll);
});
SJ.SUBJECTS = ['sci', 'math', 'eng'];
// subjects that have at least one ready stage (the menu shows one tab for each)
// ★ on the menu shows the "secret" stages (the maths teacher's keyboard games); hidden again on every page load.
// SJ.STAGES itself never changes, so stage numbers stay the same when the ★ is pressed.
SJ.showSecret = false;
SJ.stageOn = function (d) { return !d.secret || SJ.showSecret; };
SJ.subjects = function () {
  return SJ.SUBJECTS.filter(function (sj) { return SJ.STAGES.some(function (d) { return (d.subject || 'sci') === sj && SJ.stageOn(d); }); });
};
// indices into SJ.STAGES of the stages of one subject, in menu order
SJ.stagesOf = function (sj) {
  var out = [];
  SJ.STAGES.forEach(function (d, i) { if ((d.subject || 'sci') === sj && SJ.stageOn(d)) out.push(i); });
  return out;
};
