// The stages shown in the menu, in this order. Load this file AFTER all stage files.
// key  = name text in i18n.js (also used for today's top 5 and fun facts)
// how  = the goal (intro screen) · keys = the controls line · tag = one line under the name on the menu card
// hint = text shown when the player presses the hint button (Y / H / 💡); a stage can also give its own hintKey()
// time = seconds · rank = score needed for B, A and S. All are estimates (2026-12-07 overhaul). vertebrate, water and
// neutral come from test bots that play like people (casual ≈ B, good ≈ A; FEVER doubles points, so S needs a long
// streak). stage3 (light) and rocket are GUESSES: their bots aim too well. Tune those two first after the trial.
// To hide a stage, set ready: false. Stages whose code isn't loaded are hidden automatically.
var SJ = (typeof SJ !== 'undefined') ? SJ : {};
SJ.ALL_STAGES = [
  { key: 'vertebrate', how: 'howVert', keys: 'keysVert', tag: 'tagVert', hint: 'hintVert', make: SJ.makeVertebrate,
    color: '#a3ff4f', time: 45, rank: [90, 350, 700] },
  { key: 'water', how: 'howWater', keys: 'keysWater', tag: 'tagWater', hint: 'hintWater', make: SJ.makeWater,
    color: '#3be8ff', time: 45, rank: [100, 260, 430] },
  { key: 'neutral', how: 'howNeutral', keys: 'keysNeutral', tag: 'tagNeutral', hint: 'hintNeutral', make: SJ.makeNeutral,
    color: '#ff4fd8', time: 60, rank: [100, 250, 450] },
  { key: 'stage3', how: 'how3', keys: 'keys3', tag: 'tag3', hint: 'hint3', make: SJ.makeLight,
    color: '#ff5468', time: 45, rank: [150, 400, 750] },
  { key: 'rocket', how: 'howRocket', keys: 'keysRocket', tag: 'tagRocket', hint: 'hintRocket', make: SJ.makeRocket,
    color: '#ffc94a', time: 45, rank: [50, 130, 240] },
  // Hidden since 2026-12-07 (primary-school level or too easy for secondary students). Code kept.
  { key: 'stage1', how: 'how1', make: SJ.makeLiving, time: 45, rank: [100, 200, 300], ready: false },
  { key: 'scope', how: 'howScope', hint: 'hintScope', make: SJ.makeScope, time: 45, rank: [50, 100, 150], ready: false },
  { key: 'stage2', how: 'how2', hint: 'hint2', make: SJ.makeAcid, time: 60, rank: [120, 250, 350], ready: false },
  { key: 'circuit', how: 'howCircuit', hint: 'hintCircuit', make: SJ.makeCircuit, time: 45, rank: [80, 150, 220], ready: false },
  { key: 'magnet', how: 'howMagnet', hint: 'hintMagnet', make: SJ.makeMagnet, time: 45, rank: [50, 100, 150], ready: false }
];
SJ.STAGES = SJ.ALL_STAGES.filter(function (d) { return d.ready !== false && typeof d.make === 'function'; });
