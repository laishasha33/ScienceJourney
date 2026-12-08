// The stages shown in the menu, in this order. Load this file AFTER all stage files.
// key  = name text in i18n.js (also used for today's top 5 and fun facts)
// how  = the goal (intro screen) · keys = the controls line · tag = one line under the name on the menu card
// hint = text shown when the player presses the hint button (Y / H / 💡); a stage can also give its own hintKey()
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
    color: '#ff4fd8', time: 60, rank: [100, 250, 450] },
  { key: 'stage3', subject: 'sci', how: 'how3', keys: 'keys3', tag: 'tag3', hint: 'hint3', make: SJ.makeLight,
    color: '#ff5468', time: 45, rank: [150, 400, 750] },
  { key: 'rocket', subject: 'sci', how: 'howRocket', keys: 'keysRocket', tag: 'tagRocket', hint: 'hintRocket', make: SJ.makeRocket,
    color: '#ffc94a', time: 45, rank: [50, 130, 240] },
  // ── Maths and English (added 2026-12-07). approved: false = hidden on the normal link until the maths / English
  // teacher approves the question sheet (題目表_數學英文.html); add ?all to the address to see them anyway
  // (e.g. https://sciencejourney.vercel.app/?all for the student trial). Rank lines: estimates from test bots.
  { key: 'mLift', subject: 'math', how: 'howLift', keys: 'keysLift', tag: 'tagLift', hint: 'hintLift', make: SJ.makeLift,
    color: '#ffc94a', time: 45, rank: [90, 220, 600], approved: false },
  { key: 'mGrid', subject: 'math', how: 'howGrid', keys: 'keysGrid', tag: 'tagGrid', hint: 'hintGrid', make: SJ.makeGrid,
    color: '#ff9f43', time: 45, rank: [100, 250, 650], approved: false },
  { key: 'mLadder', subject: 'math', how: 'howLadder', keys: 'keysLadder', tag: 'tagLadder', hint: 'hintLadder', make: SJ.makeLadder,
    color: '#ffd84a', time: 45, rank: [80, 190, 450], approved: false },
  { key: 'eVerb', subject: 'eng', how: 'howVerb', keys: 'keysVerb', tag: 'tagVerb', hint: 'hintVerb', make: SJ.makeVerb,
    color: '#ff4fd8', time: 45, rank: [60, 250, 550], approved: false },
  { key: 'eSnake', subject: 'eng', how: 'howSnake', keys: 'keysSnake', tag: 'tagSnake', hint: 'hintSnake', make: SJ.makeSnake,
    color: '#c77dff', time: 45, rank: [70, 140, 280], approved: false },
  { key: 'eError', subject: 'eng', how: 'howError', keys: 'keysError', tag: 'tagError', hint: 'hintError', make: SJ.makeError,
    color: '#ff7ab8', time: 45, rank: [70, 160, 400], approved: false },
  // Hidden since 2026-12-07 (primary-school level or too easy for secondary students). Code kept.
  { key: 'stage1', how: 'how1', make: SJ.makeLiving, time: 45, rank: [100, 200, 300], ready: false },
  { key: 'scope', how: 'howScope', hint: 'hintScope', make: SJ.makeScope, time: 45, rank: [50, 100, 150], ready: false },
  { key: 'stage2', how: 'how2', hint: 'hint2', make: SJ.makeAcid, time: 60, rank: [120, 250, 350], ready: false },
  { key: 'circuit', how: 'howCircuit', hint: 'hintCircuit', make: SJ.makeCircuit, time: 45, rank: [80, 150, 220], ready: false },
  { key: 'magnet', how: 'howMagnet', hint: 'hintMagnet', make: SJ.makeMagnet, time: 45, rank: [50, 100, 150], ready: false }
];
SJ.showAll = typeof location !== 'undefined' && /[?&]all\b/.test(location.search || '');
SJ.STAGES = SJ.ALL_STAGES.filter(function (d) {
  return d.ready !== false && typeof d.make === 'function' && (d.approved !== false || SJ.showAll);
});
SJ.SUBJECTS = ['sci', 'math', 'eng'];
// subjects that have at least one ready stage (the menu shows one tab for each)
SJ.subjects = function () {
  return SJ.SUBJECTS.filter(function (sj) { return SJ.STAGES.some(function (d) { return (d.subject || 'sci') === sj; }); });
};
// indices into SJ.STAGES of the stages of one subject, in menu order
SJ.stagesOf = function (sj) {
  var out = [];
  SJ.STAGES.forEach(function (d, i) { if ((d.subject || 'sci') === sj) out.push(i); });
  return out;
};
