// The stages shown in the menu, in this order (4 per row). Load this file AFTER all stage files.
// key  = name text in i18n.js (also used for high scores and fun facts)
// how  = instruction text; hint = optional extra hint on the intro card
// time = seconds; stars = score needed for 2 and 3 stars (estimates; tune after playtesting)
// To hide a stage, set ready: false. Stages whose code isn't loaded are hidden automatically.
var SJ = (typeof SJ !== 'undefined') ? SJ : {};
SJ.ALL_STAGES = [
  // Row 1
  { key: 'stage1', how: 'how1', make: SJ.makeLiving, icon: '🔬', time: 45, stars: [100, 200] },
  { key: 'water', how: 'howWater', hint: 'hintWater', make: SJ.makeWater, icon: '💧', time: 45, stars: [60, 120] },
  { key: 'scope', how: 'howScope', hint: 'hintScope', make: SJ.makeScope, icon: '🦠', time: 45, stars: [50, 100] },
  { key: 'stage2', how: 'how2', hint: 'hint2', make: SJ.makeAcid, icon: '🧪', time: 60, stars: [120, 250] },
  // Row 2
  { key: 'circuit', how: 'howCircuit', hint: 'hintCircuit', make: SJ.makeCircuit, icon: '🔌', time: 45, stars: [80, 150] },
  { key: 'stage3', how: 'how3', make: SJ.makeLight, icon: '💡', time: 45, stars: [80, 180] },
  { key: 'magnet', how: 'howMagnet', hint: 'hintMagnet', make: SJ.makeMagnet, icon: '🧲', time: 45, stars: [50, 100] },
  { key: 'rocket', how: 'howRocket', hint: 'hintRocket', make: SJ.makeRocket, icon: '🚀', time: 45, stars: [40, 100] }
];
SJ.STAGES = SJ.ALL_STAGES.filter(function (d) { return d.ready !== false && typeof d.make === 'function'; });
