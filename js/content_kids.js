// Picture words for the two primary-friendly English games (10 Dec night): 英文翻翻樂 (memory pairs) and 字母迷宮
// (spell the word). Each picture has ONE obvious English name, British spelling, and an emoji that older computers
// can show (Unicode 12 or older, like the rest of the game). lv: 1 = 3 letters, 2 = 4 letters, 3 = 5 or more.
(function (SJ) {
  var W = [
    ['🐱', 'cat'], ['🐶', 'dog'], ['🐷', 'pig'], ['🐮', 'cow'], ['🦊', 'fox'], ['🐝', 'bee'], ['🦉', 'owl'], ['🐜', 'ant'],
    ['🚌', 'bus'], ['🚗', 'car'], ['🌞', 'sun'], ['🎩', 'hat'], ['🥚', 'egg'], ['🔑', 'key'], ['📦', 'box'],
    ['🐟', 'fish'], ['🐸', 'frog'], ['🐻', 'bear'], ['🦁', 'lion'], ['🦆', 'duck'], ['🍰', 'cake'], ['🥛', 'milk'],
    ['⭐', 'star'], ['🌙', 'moon'], ['🚢', 'ship'], ['📖', 'book'], ['🔔', 'bell'], ['⚽', 'ball'], ['🌳', 'tree'],
    ['🎁', 'gift'], ['👟', 'shoe'], ['🧦', 'sock'], ['🌹', 'rose'], ['🚪', 'door'], ['💍', 'ring'], ['🥁', 'drum'],
    ['🚲', 'bike'], ['🦀', 'crab'], ['🐦', 'bird'],
    ['🐯', 'tiger'], ['🐴', 'horse'], ['🐑', 'sheep'], ['🐭', 'mouse'], ['🦓', 'zebra'], ['🐍', 'snake'], ['🐳', 'whale'],
    ['🦈', 'shark'], ['🐼', 'panda'], ['🐪', 'camel'], ['🐌', 'snail'], ['🍎', 'apple'], ['🍋', 'lemon'], ['🍞', 'bread'],
    ['🍕', 'pizza'], ['🚆', 'train'], ['✈️', 'plane'], ['⏰', 'clock'], ['🏠', 'house'], ['👻', 'ghost'], ['👑', 'crown'],
    ['🤖', 'robot'], ['❤️', 'heart'], ['🍌', 'banana'], ['🐰', 'rabbit'], ['🐵', 'monkey'], ['🥕', 'carrot'],
    ['🍒', 'cherry'], ['🧀', 'cheese'], ['🎸', 'guitar'], ['🚀', 'rocket'], ['🐧', 'penguin'], ['🦒', 'giraffe'],
    ['🐘', 'elephant'], ['🦋', 'butterfly'], ['🌂', 'umbrella'], ['🍇', 'grapes']
  ];
  SJ.KID_WORDS = W.map(function (w) { return { e: w[0], w: w[1], lv: w[1].length <= 3 ? 1 : (w[1].length === 4 ? 2 : 3) }; });
})(SJ);
