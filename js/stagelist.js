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
  { key: 'vertebrate', subject: 'sci', how: 'howVert', keys: 'keysVert', tag: 'tagVert', hint: 'hintVert', make: SJ.makeVertebrate,
    color: '#a3ff4f', time: 45, rank: [90, 350, 700] },
  { key: 'water', subject: 'sci', how: 'howWater', keys: 'keysWater', tag: 'tagWater', hint: 'hintWater', make: SJ.makeWater,
    color: '#3be8ff', time: 45, rank: [100, 260, 430] },
  { key: 'neutral', subject: 'sci', how: 'howNeutral', keys: 'keysNeutral', tag: 'tagNeutral', hint: 'hintNeutral', make: SJ.makeNeutral,
    color: '#ff4fd8', time: 45, rank: [100, 250, 450] },
  { key: 'stage3', subject: 'sci', how: 'how3', keys: 'keys3', tag: 'tag3', hint: 'hint3', make: SJ.makeLight,
    color: '#ff5468', time: 45, rank: [300, 750, 1500] },
  { key: 'rocket', subject: 'sci', how: 'howRocket', keys: 'keysRocket', tag: 'tagRocket', hint: 'hintRocket', make: SJ.makeRocket,
    color: '#ffc94a', time: 45, rank: [80, 170, 300] },
  // ── Maths and English (added 2026-12-07). Shown on the normal link since 2026-12-08 (the user's choice).
  // The maths / English teachers still check the question sheet (題目表_數學英文.html): if they reject a game,
  // set approved: false to hide it (it then shows only with ?all at the end of the address). Rank lines: estimates from test bots.
  // 合24 (the user's idea, 8 Dec, from the GeoGebra activity 「合 24」): first in the maths tab. 3 minutes (user, 9 Dec).
  { key: 'm24', subject: 'math', how: 'howM24', keys: 'keysM24', make: SJ.makeM24,
    color: '#ffd84a', time: 180, rank: [200, 600, 1300], approved: true },
  // 大過定細過 (9 Dec): compare two cards (< = >) with fractions, decimals, %, indices, roots. Rounds 45 s (10 Dec:
  // fast games get boring when long — also 酸鹼中和 and 詞彙打地鼠 went from 60 s to 45 s)
  { key: 'mHiLo', subject: 'math', how: 'howHiLo', keys: 'keysHiLo', make: SJ.makeHiLo,
    color: '#ff9f43', time: 45, rank: [100, 250, 500], approved: true },
  // 方程衝刺 (10 Dec): a lane racer — solve the equation, steer into the right answer; faster with every right one
  { key: 'mDash', subject: 'math', how: 'howDash', keys: 'keysDash', make: SJ.makeDash,
    color: '#5ee7a0', time: 45, rank: [60, 180, 350], approved: true },
  // The maths teacher's own web games (user, 9 Dec): the card opens the site full screen INSIDE this page (an iframe;
  // 「✕ 返回」 or the controller's Start button comes back). Keyboard (+ mouse) only, and they need the internet.
  // secret: hidden until the ★ (bottom-right of the menu) is pressed — the booth has only controllers (user, 9 Dec).
  { key: 'mKart', subject: 'math', url: 'https://kart.mathehk.com/', input: 'extKb', color: '#ff7a59', approved: true, secret: true },
  { key: 'mGun', subject: 'math', url: 'https://gun.mathehk.com/', input: 'extKbm', color: '#7bd88f', approved: true, secret: true },
  { key: 'eVerb', subject: 'eng', how: 'howVerb', keys: 'keysVerb', tag: 'tagVerb', hint: 'hintVerb', make: SJ.makeVerb,
    color: '#ff4fd8', time: 45, rank: [60, 250, 550], approved: true },
  // 詞彙打地鼠 (9 Dec): replaces 英文串字 (the snake — too fast, not fun; code kept, hidden below)
  { key: 'eWhack', subject: 'eng', how: 'howWhack', keys: 'keysWhack', make: SJ.makeWhack,
    color: '#c77dff', time: 45, rank: [250, 500, 800], approved: true },
  { key: 'eError', subject: 'eng', how: 'howError', keys: 'keysError', tag: 'tagError', hint: 'hintError', make: SJ.makeError,
    color: '#ff7ab8', time: 45, rank: [70, 160, 400], approved: true },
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
