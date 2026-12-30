/* Luna's Garden: data.js (load 4th, needs engine.js and models.js) */

/* ===== Data: names, prices, positions, words and rewards. Change the game's content here ===== */
// Loaded after engine.js, models.js and audio.js. Anything written as () => ... reads the live save (S) when it is called.
// CROPS, MODELS and LAND live in models.js, next to the shapes they describe.

// --- the world ---

const ZONES = [
  { n: 'Moonlit Meadow', sky: [0.31, 0.38, 0.57], leaf: '#79b48d', fl: ['#ffb0c8', '#fff0c4', '#c8b4ff'] },
  {
    n: 'Bioluminescent Marsh',
    sky: [0.17, 0.43, 0.55],
    leaf: '#58b3a3',
    fl: ['#8ff0d2', '#a9e6ff', '#fff0c4'],
  },
  { n: 'Crystal Cavern', sky: [0.4, 0.29, 0.64], leaf: '#8f82cc', fl: ['#d9a2ff', '#ffb0e0', '#a9d8ff'] },
];

const DECOR = [
  ['garland', 'Star garland', 305, 372, 0],
  ['bench', 'Cozy bench', 560, 506, 0],
  ['shroomring', 'Mushroom ring', 960, 250, 0],
  ['arch', 'Flower arch', 1120, 461, 0],
  ['chimes', 'Wind chimes', 800, 300, 0],
  ['crystallamp', 'Crystal lamp', 1330, 300, 0],
  ['fountain', 'Moon fountain', 1146, 312, 0],
  ['frog', 'Lucky frog', 1590, 330, 15],
];

const PATHS = [
  [
    [160, 300],
    [172, 350],
    [250, 410],
    [470, 425],
    [640, 420],
    [900, 440],
    [1120, 425],
    [1400, 440],
    [1640, 425],
    [1880, 400],
    [2060, 470],
  ],
  [
    [470, 295],
    [468, 350],
    [470, 425],
  ],
  [
    [640, 300],
    [640, 420],
  ],
  [
    [250, 410],
    [20, 440],
    [-190, 380],
    [-380, 250],
    [-480, 90],
  ],
  [
    [-440, 170],
    [-560, -190],
    [-420, -440],
    [-120, -560],
    [180, -520],
    [420, -440],
    [720, -410],
    [1080, -520],
    [1400, -440],
    [1700, -420],
  ],
  [
    [1700, -420],
    [1960, -330],
    [2140, -90],
    [2120, 180],
    [2060, 470],
    [2140, 640],
  ],
  [
    [-300, 320],
    [-460, 620],
    [-430, 930],
    [-290, 1190],
    [-190, 1230],
  ],
  [
    [-60, 1330],
    [180, 1240],
    [420, 1180],
    [640, 1290],
    [860, 1330],
    [1120, 1230],
    [1420, 1290],
    [1740, 1200],
    [1990, 980],
    [2140, 640],
  ],
  [
    [1120, 440],
    [1122, 640],
    [1112, 900],
    [1120, 1230],
  ],
  [
    [872, 440],
    [862, 250],
    [880, 40],
    [800, -190],
    [720, -410],
  ],
].map((p) => curve(p, 9));

// --- what can stand in the world. f: footprint [middle x, middle z, half width, half depth], s: solid parts for Luna ---
const KIND = {
  bed: { n: 'Log bed', f: [0, 0, 43, 34], h: 14, pr: 42, cost: 20 },
  home: { n: 'Cottage', f: [39, 16, 151, 74], s: [[0, 2, 88, 62]], h: 170, pr: 92, fix: 1 },
  stall: { n: 'Hoots’ stall', f: [-14, 20, 98, 48], s: [[-12, 16, 94, 42]], h: 150, pr: 74, fix: 1 },
  board: { n: 'Task board', f: [0, 4, 54, 18], s: [[0, 4, 44, 12]], h: 92, pr: 46, fix: 1 },
  tree: { n: 'Meadow tree', f: [0, 0, 21, 17], s: 12, h: 92, pr: 34, cost: 0, free: 1 },
  willow: { n: 'Glow willow', f: [0, 0, 21, 17], s: 12, h: 98, pr: 40, cost: 0, free: 1 },
  pine: { n: 'Star pine', f: [0, 0, 22, 18], s: 12, h: 112, pr: 30, cost: 0, free: 1 },
  garland: { n: 'Star garland', f: [0, 0, 74, 8], h: 74, pr: 40, cost: 30 },
  bench: { n: 'Cozy bench', f: [0, 0, 41, 17], s: [[0, -2, 36, 8]], h: 46, pr: 34, cost: 18 },
  shroomring: { n: 'Mushroom ring', f: [0, 0, 55, 41], h: 20, pr: 48, cost: 25 },
  arch: { n: 'Flower arch', f: [0, 0, 54, 11], h: 94, pr: 42, cost: 35 },
  chimes: { n: 'Wind chimes', f: [14, 0, 28, 10], h: 84, pr: 28, cost: 20 },
  crystallamp: { n: 'Crystal lamp', f: [0, 0, 17, 16], s: 12, h: 88, pr: 22, cost: 30 },
  fountain: { n: 'Moon fountain', f: [0, 0, 48, 40], s: [[0, 0, 42, 34]], h: 90, pr: 44, cost: 80 },
  frog: { n: 'Lucky frog', f: [0, 0, 29, 23], s: 22, h: 66, pr: 28, cost: 60 },
  post: { n: 'Lantern post', f: [8, 0, 20, 10], h: 72, pr: 22, cost: 12 },
  stone: { n: 'Stepping stone', f: [0, 0, 22, 15], h: 4, pr: 22, cost: 3 },
  fence: { n: 'Garden fence', f: [0, 0, 20.4, 5], h: 28, pr: 20, cost: 4 },
  // new kinds go at the end, because save codes store each kind by its position in this list
  pond: { n: 'Pond bed', f: [0, 0, 25, 21], h: 10, pr: 26, fix: 1 },
  beacon: { n: 'Great Lantern', f: [0, 0, 52, 44], s: [[0, 0, 46, 38]], h: 150, pr: 52, fix: 1 },
  alchemy: { n: 'Alchemy table', f: [0, 0, 47, 24], s: [[0, 0, 42, 17]], h: 88, pr: 42 },
  // rad is how far a critter reaches from its home
  frogHome: {
    n: 'Dew-Frog home',
    f: [0, 2, 20, 20],
    s: [[0, -3, 13, 12]],
    h: 36,
    pr: 28,
    cost: 60,
    rad: 170,
  },
  beetleHome: {
    n: 'Pebble-Beetle home',
    f: [0, 1, 20, 16],
    s: [[0, 0, 17, 12]],
    h: 34,
    pr: 28,
    cost: 90,
    rad: 220,
  },
  mothHome: { n: 'Moth-Sprite home', f: [0, 1, 17, 15], s: 10, h: 82, pr: 24, cost: 80, rad: 170 },
  chest: { n: 'Harvest Chest', f: [0, 0, 28, 20], s: [[0, 0, 24, 15]], h: 36, pr: 28, fix: 1 },
  // bp: this blueprint belongs to a friend, and can be built once their story is finished
  telescope: { n: 'Brass telescope', f: [0, 0, 20, 18], s: 10, h: 66, pr: 26, cost: 45, bp: 'owl' },
  tower: {
    n: 'Stargazing tower',
    f: [0, 0, 31, 26],
    s: [[0, 0, 24, 19]],
    h: 160,
    pr: 40,
    cost: 150,
    bp: 'cat',
  },
  flowers: { n: 'Flower patch', f: [0, 0, 24, 16], h: 18, pr: 24, cost: 8 },
  stool: { n: 'Mushroom stool', f: [0, 0, 16, 15], s: 11, h: 26, pr: 20, cost: 10 },
  gazebo: { n: 'Garden gazebo', f: [0, 0, 60, 52], s: [[0, 0, 50, 42]], h: 125, pr: 62, cost: 160 },
  glowstone: { n: 'Glowing path', f: [0, 0, 22, 15], h: 5, pr: 22, cost: 6 },
  caplamp: { n: 'Glowcap lamp', f: [3, 0, 21, 18], s: 10, h: 66, pr: 26, cost: 25 },
  lilypond: { n: 'Little lily pond', f: [0, 0, 50, 34], s: [[0, 0, 46, 30]], h: 14, pr: 48, cost: 70 },
  bridge: { n: 'Wooden bridge', f: [0, 0, 74, 23], h: 40, pr: 50, cost: 90 },
  gempath: { n: 'Gemstone path', f: [0, 0, 22, 15], h: 5, pr: 22, cost: 8 },
  crystalarch: { n: 'Crystal arch', f: [0, 0, 60, 12], h: 108, pr: 46, cost: 110 },
  starbowl: { n: 'Starfire bowl', f: [0, 0, 22, 20], s: 18, h: 64, pr: 28, cost: 75 },
  moonharp: { n: 'Moon harp', f: [0, 0, 30, 16], s: [[0, 0, 24, 11]], h: 84, pr: 36, cost: 120 },
  // the gift for opening the Cavern. Its four beds are kept with the other beds, and move with it
  greenhouse: {
    n: 'Moonlight Greenhouse',
    f: [0, 3, 121, 95],
    s: [
      [0, -84, 118, 6],
      [-112, 0, 6, 88],
      [112, 0, 6, 88],
    ],
    h: 160,
    pr: 80,
    fix: 1,
  },
  glassbed: { n: 'Greenhouse bed', f: [0, 0, 43, 34], h: 10, pr: 42, fix: 1 },
  stonebed: { n: 'Stone bed', f: [0, 0, 43, 34], h: 12, pr: 42, cost: 20 },
  // greenery costs nothing. s is left out for low plants, so Luna can brush past them
  bush: { n: 'Leafy bush', f: [0, 0, 22, 17], s: 15, h: 30, pr: 24, cost: 0, free: 1 },
  berrybush: { n: 'Moonberry bush', f: [0, 0, 23, 18], s: 16, h: 34, pr: 26, cost: 0, free: 1 },
  mossbush: { n: 'Mossy shrub', f: [0, 0, 20, 14], h: 14, pr: 22, cost: 0, free: 1 },
  weepwillow: { n: 'Weeping willow', f: [0, 0, 26, 22], s: 14, h: 130, pr: 46, cost: 0, free: 1 },
  evergreen: { n: 'Cozy evergreen', f: [0, 0, 23, 19], s: 12, h: 118, pr: 32, cost: 0, free: 1 },
  blossomtree: { n: 'Blossom tree', f: [0, 0, 23, 19], s: 12, h: 104, pr: 38, cost: 0, free: 1 },
  // where Marsh and Silk stand, until they have houses. They can move, and their owner goes along. See SPOTS
  marshspot: { n: 'Marsh’s waterside stool', f: [0, 0, 44, 22], s: [[0, -1, 38, 14]], h: 62, pr: 44, fix: 1 },
  silkspot: { n: 'Silk’s loom', f: [0, 0, 46, 22], s: [[0, -1, 40, 14]], h: 72, pr: 46, fix: 1 },
  reedlamp: { n: 'Reed lantern', f: [0, 0, 19, 15], s: 9, h: 70, pr: 26, cost: 55, bp: 'marsh' },
  silkline: { n: 'Silk lantern line', f: [0, 0, 62, 9], h: 86, pr: 46, cost: 90, bp: 'silk' },
  // the village houses. one: there is only ever one of each. The place and size of every house is on this line
  owlhouse: {
    n: 'Hoots’ Treehouse',
    f: [0, 4, 60, 48],
    s: [[0, 0, 48, 38]],
    h: 150,
    pr: 60,
    cost: 400,
    one: 1,
  },
  cathouse: {
    n: 'Nimbus’s Starlight Cabin',
    f: [0, 4, 64, 52],
    s: [[0, 0, 55, 42]],
    h: 130,
    pr: 62,
    cost: 450,
    one: 1,
  },
  flyhouse: {
    n: 'Pip’s Cozy Nook',
    f: [0, 4, 52, 46],
    s: [[0, 0, 36, 32]],
    h: 118,
    pr: 52,
    cost: 300,
    one: 1,
  },
  marshhouse: {
    n: 'Marsh’s Pondside Shack',
    f: [12, 8, 74, 52],
    s: [[0, 0, 46, 38]],
    h: 130,
    pr: 62,
    cost: 350,
    one: 1,
  },
  silkhouse: {
    n: 'Silk’s Lantern Cottage',
    f: [12, 6, 76, 52],
    s: [[0, 0, 48, 40]],
    h: 146,
    pr: 64,
    cost: 350,
    one: 1,
  },
  // Act 1: the things Luna brings back to life in the meadow. They can move, but are never put away. See GLADE
  postbox: { n: 'Dream Postbox', f: [0, 0, 17, 14], s: 9, h: 66, pr: 26, fix: 1 },
  well: { n: 'Wishing Well', f: [0, 0, 38, 33], s: 31, h: 96, pr: 44, fix: 1 },
  oldlamp0: { n: 'Old lantern', f: [0, 0, 18, 16], s: 11, h: 74, pr: 26, fix: 1 },
  oldlamp1: { n: 'Old lantern', f: [0, 0, 18, 16], s: 11, h: 74, pr: 26, fix: 1 },
  oldlamp2: { n: 'Old lantern', f: [0, 0, 18, 16], s: 11, h: 74, pr: 26, fix: 1 },
  meadowlamp: { n: 'Meadow Lantern', f: [0, 0, 36, 32], s: 27, h: 150, pr: 46, fix: 1 },
};

// where they stand in a new garden, as [across, down]
const GLADE = {
  postbox: [262, 318],
  well: [-150, 480],
  oldlamp0: [-330, 330],
  oldlamp1: [150, -330],
  oldlamp2: [560, 1010],
  meadowlamp: [330, 880],
};

const GLOWS = {
  postbox: [0, 46, 14, 120, [1, 0.74, 0.4]],
  well: [0, 34, 20, 210, [0.5, 0.86, 1]],
  oldlamp0: [0, 52, 14, 230, [1, 0.72, 0.38]],
  oldlamp1: [0, 52, 14, 230, [1, 0.72, 0.38]],
  oldlamp2: [0, 52, 14, 230, [1, 0.72, 0.38]],
  meadowlamp: [0, 96, 30, 420, [1, 0.74, 0.4]],
  garland: [0, 50, 16, 190, [1, 0.75, 0.45]],
  shroomring: [0, 26, 16, 190, [0.4, 1, 0.8]],
  arch: [0, 60, 16, 150, [1, 0.7, 0.45]],
  crystallamp: [0, 60, 16, 230, [0.75, 0.5, 1]],
  fountain: [0, 66, 16, 210, [1, 0.85, 0.5]],
  post: [21, 42, 6, 190, [1, 0.61, 0.29]],
  board: [34, 38, 24, 120, [1, 0.61, 0.29]],
  stall: [66, 92, 62, 215, [1, 0.61, 0.29]],
  tower: [0, 124, 24, 200, [1, 0.72, 0.4]],
  gazebo: [0, 60, 40, 200, [1, 0.72, 0.4]],
  caplamp: [0, 44, 22, 200, [0.4, 1, 0.8]],
  crystalarch: [0, 66, 18, 200, [0.75, 0.55, 1]],
  starbowl: [0, 46, 22, 230, [1, 0.8, 0.42]],
  alchemy: [8, 60, 22, 170, [0.8, 0.85, 0.7]],
  greenhouse: [0, 84, 10, 270, [0.62, 0.76, 1]],
  blossomtree: [0, 62, 24, 150, [1, 0.62, 0.8]],
  marshspot: [-22, 34, 22, 170, [0.5, 1, 0.75]],
  silkspot: [-6, 58, 24, 220, [1, 0.74, 0.5]],
  reedlamp: [0, 48, 16, 190, [0.6, 1, 0.72]],
  owlhouse: [0, 52, 56, 220, [1, 0.7, 0.36]],
  cathouse: [0, 44, 62, 220, [0.86, 0.8, 1]],
  flyhouse: [0, 40, 54, 220, [1, 0.78, 0.36]],
  marshhouse: [-6, 50, 56, 220, [0.62, 1, 0.72]],
  silkhouse: [0, 52, 58, 240, [1, 0.7, 0.62]],
  silkline: [0, 52, 16, 220, [1, 0.7, 0.62]],
};

const FREE = ['tree', 'willow', 'pine', 'weepwillow', 'evergreen', 'blossomtree'],
  canPay = (k) => S[bld.pay] >= KIND[k].cost,
  MAXBEDS = 80,
  MAXOBJ = 800;

// --- upgrades, moon and sky ---

const UPS = [
  { n: 'Cozy Hearth', k: 'hearth', cost: 30, d: 'Brighter lantern and warm windows' },
  { n: 'Storage Shed', k: 'shed', cost: 120, d: '+2 Glow Dust from every harvest' },
  { n: 'Attic Observatory', k: 'dome', cost: 350, shards: 6, d: '+6 Glow Dust, lantern dims half as fast' },
];

const PHASES = ['New Moon', 'Crescent Moon', 'Half Moon', 'Full Moon'],
  PHASE_T = 180, // seconds in one night, which is one moon phase
  STOCK = 5;

const EVENT_T = 55,
  MAXFRAG = 6,
  LOOKN = { roof: 3, cloth: 5, lamp: 3 };

// S.sky: k which event (0 none), t seconds left, next seconds until one starts, last the previous one. All of it only moves while you are playing
const SKIES = [
  null,
  {
    n: 'Meteor Shower',
    d: 'Stars are falling! Some land as Star Fragments. Walk up to one and press E for Moon Coins or a rare seed.',
    c: '#ffe08a',
    i: '<path d="M15 3l1.700 4.300L21 9l-4.300 1.700L15 15l-1.700-4.300L9 9l4.300-1.700zM9.500 14.500L3 21M7 11l-3 3M13 17l-3 3"/>',
  },
  {
    n: 'Dew Night',
    d: 'Soft mist covers the valley. Crops grow 25% faster.',
    c: '#a9ecff',
    i: '<path d="M12 3c3.500 4.500 5 6.700 5 9a5 5 0 0 1-10 0c0-2.300 1.500-4.500 5-9zM4 20h16"/>',
  },
  {
    n: 'Aurora Night',
    d: 'Ribbons of light fill the sky. The chance of growing a hybrid is doubled.',
    c: '#8ff0d2',
    i: '<path d="M3 17c3-9 5 3 9-6s5 2 9-6M3 21c3-6 6 1 9-5s6 1 9-5"/>',
  },
  {
    n: 'Moonbow Night',
    d: 'A rainbow made of moonlight! Every harvest gives 50% more Glow Dust.',
    c: '#ffc3e6',
    i: '<path d="M3 18a9 9 0 0 1 18 0M6.500 18a5.500 5.500 0 0 1 11 0M10 18a2 2 0 0 1 4 0"/>',
  },
];

// --- the Nightcrew ---

const CAST = {
  owl: { n: 'Hoots', t: 'The Owl Merchant', p: 330 },
  cat: { n: 'Nimbus', t: 'The Cat Architect', p: 440 },
  fly: { n: 'Pip', t: 'The Firefly Guide', p: 760 },
  marsh: { n: 'Marsh', t: 'The Pond Keeper', p: 250 },
  silk: { n: 'Silk', t: 'The Lantern Weaver', p: 590 },
};

const CHAT = {
  owl: [
    ['happy', 'Hoo! Fresh dust on your boots. That is how a good night starts.'],
    ['proud', 'I have counted every star over this meadow. Twice. Some moved.'],
    ['wow', 'Under a Full Moon, moon crops burst with double dust. Save a few!'],
    ['wink', 'Between us, the Moonpearl Rose is my favourite. Do not tell the melons.'],
    ['sleepy', 'I am awake. I am only resting one eye. Then the other.'],
    ['happy', 'Rare seeds only visit for one moon phase. I keep five of them tucked away for you.'],
  ],
  cat: [
    ['happy', 'Mrrp. The roof is warm, so the house is good. That is architecture.'],
    ['wow', 'Shelves! Imagine all the dust you could store on shelves. And knock off them.'],
    ['sleepy', 'I drew up plans for a tower. Then I slept on them. They are fluffy now.'],
    ['proud', 'Every beam here was inspected by me. With my cheeks.'],
    ['wink', 'Finish tasks on the board and I will find you something pretty for the garden.'],
    ['happy', 'You smell of moonflowers and lantern oil. Acceptable.'],
  ],
  fly: [
    ['happy', 'I follow your lantern because it hums. Can you hear it?'],
    ['wow', 'Hold E or Space while you walk and you will tend every bed you pass!'],
    ['wink', 'Hold your mouse button and sweep across ripe plants. Luna remembers them all.'],
    ['happy', 'Harvest quickly and the notes climb higher and higher. Try it!'],
    ['proud', 'I once out-glowed a star. It was a small star. Still counts.'],
    ['sleepy', 'If your lantern gets low, rest by a glowing plant or go home.'],
  ],
  marsh: [
    ['happy', 'Ribbit. Slow down a moment. Good water never hurries, and it always gets there.'],
    ['proud', 'Glowcaps like wet feet and good company. So do I.'],
    [
      'wink',
      'Each pond has two beds, side by side. Plant one of each, and let them gossip. That is how hybrids start.',
    ],
    [
      'wow',
      'Dew Nights are my favourite. Everything grows a little faster, and nobody asks me to carry the can.',
    ],
    ['sleepy', 'I once sat so still that a lily tried to grow on me. I let it. It is my hat now.'],
    [
      'happy',
      'A Dew-Frog home near your beds keeps them watered all night. My little cousins do love to help.',
    ],
  ],
  silk: [
    ['happy', 'Every lantern is a small promise that somebody will come home.'],
    ['wink', 'Moonshards grow back, you know. Leave them a while, and the crystal remembers its shape.'],
    ['proud', 'This shawl has nine hundred threads. Each one was moonlight once. It tickled.'],
    ['wow', 'Starlight Oil makes your lantern reach further, for good. Ask the alchemy table nicely.'],
    ['sleepy', 'I weave best when the cavern hums. Shh. There. Did you hear it?'],
    ['happy', 'If you roam far from home, rest by anything that glows. Light likes to share.'],
  ],
};

// --- Nightly Tasks ---

const TASKS = {
  harvest: 6,
  plant: 0,
  visit: 2,
  up: 2,
  sell: 0,
  buy: 0,
  combo: 0,
  talk: 4,
  rare: 0,
  fullmoon: 0,
};

// --- Nightly Tasks ---
const many = (c) =>
  [
    'Moonflowers',
    'Glowcaps',
    'Starcrystals',
    'Inkbells',
    'Crescent Lilies',
    'Halfmoon Melons',
    'Moonpearl Roses',
    'Dewdrop Lanterns',
    'Starlight Sprouts',
    'Aurora Plumes',
    'Eclipse Lotuses',
  ][c];

const qText = (q) =>
  ({
    harvest: () => 'Harvest ' + q.n + ' ' + many(q.a),
    plant: () => 'Plant ' + q.n + ' seeds',
    visit: () => 'Visit the ' + ZONES[q.a].n,
    up: () => 'Build the ' + UPS[q.a].n,
    sell: () => 'Sell ' + q.n + ' Glow Dust to Hoots',
    buy: () => 'Buy ' + q.n + ' seeds from Hoots',
    combo: () => 'Harvest 5 plants in a row',
    talk: () => 'Chat with ' + CAST[FRIENDS[q.a]].n,
    rare: () => 'Plant a rare moon seed',
    fullmoon: () => 'Harvest a moon crop under a Full Moon',
  })[q.t]();

const qKey = (q) => q.t + (q.a ?? '');

// every task the board can offer. More appear as you finish tasks and build upgrades
function taskPool() {
  const L = S.done,
    pool = [
      { t: 'harvest', a: 0, n: 5 + Math.min(5, L), r: 15 },
      { t: 'harvest', a: 1, n: 4, r: 30 },
      { t: 'plant', n: 8, r: 12 },
      { t: 'buy', n: 5, r: 12 },
      { t: 'combo', n: 5, r: 20 },
      { t: 'sell', n: 30, r: 18 },
      { t: 'talk', a: 0, n: 1, r: 10 },
      { t: 'talk', a: 1, n: 1, r: 10 },
      { t: 'talk', a: 2, n: 1, r: 10 },
      { t: 'talk', a: 3, n: 1, r: 14 },
      { t: 'talk', a: 4, n: 1, r: 14 },
      { t: 'visit', a: 1, n: 1, r: 12 },
      { t: 'visit', a: 2, n: 1, r: 12 },
    ];
  if (L > 1) pool.push({ t: 'harvest', a: 2, n: 3, r: 50 }, { t: 'rare', n: 1, r: 25 });
  if (L > 3)
    pool.push(
      { t: 'fullmoon', n: 1, r: 60 },
      { t: 'harvest', a: 2, n: 6, r: 90 },
      { t: 'sell', n: 100, r: 40 },
    );
  const u = S.up.indexOf(0);
  if (u >= 0) pool.push({ t: 'up', a: u, n: 1, r: [25, 50, 100][u] });
  return pool;
}

// --- Garden Journal ---

const MEM = [
  // who, title, how to unlock it, is it unlocked, the note
  [
    'owl',
    'The first perch',
    'Chat with Hoots',
    () => S.jr.chat[0] >= 1,
    'Before the stall there was only a fence post. I sat on it for one whole winter, waiting for someone to ask me what I was selling. I was not selling anything. It seemed rude to say so.',
  ],
  [
    'owl',
    'Moon Coins',
    'Chat with Hoots 4 times',
    () => S.jr.chat[0] >= 4,
    'The coins are pressed from moonlight that falls in the pond. You have to be quick. By the time the moon sets, it is only water again.',
  ],
  [
    'owl',
    'A careful ledger',
    'Finish 2 Nightly Tasks',
    () => S.done >= 2,
    'Page 12: one seed, sold to Luna. Page 13: one seed, sold to Luna. Page 14: a drawing of Luna, not for sale.',
  ],
  [
    'owl',
    'The quiet feather',
    'Finish 6 Nightly Tasks',
    () => S.done >= 6,
    'I lost a feather the night you arrived. I found it later, tucked in your satchel strap. I have decided it is where it should be.',
  ],
  [
    'owl',
    'What the stars said',
    'Grow any secret hybrid',
    () => S.hyb.some((n) => n),
    'My grandmother told me that flowers talk when nobody is listening. I told her that was silly. Grandmother, I owe you an apology.',
  ],
  [
    'cat',
    'Paw prints in the plans',
    'Chat with Nimbus',
    () => S.jr.chat[1] >= 1,
    'The blueprints are correct. The paw prints are also correct. They show where the sun lands at noon, in case there is ever a noon.',
  ],
  [
    'cat',
    'A warm chimney',
    'Build the Cozy Hearth',
    () => !!S.up[0],
    'The first fire took three tries. Luna clapped. I pretended to be asleep, but my tail gave me away.',
  ],
  [
    'cat',
    'The shelf incident',
    'Build the Storage Shed',
    () => !!S.up[1],
    'One jar fell. Then eleven jars fell. I would like it written down that gravity started it.',
  ],
  [
    'cat',
    'Closer to the moon',
    'Build the Attic Observatory',
    () => !!S.up[2],
    'From up here you can see every lantern in the valley. I counted them twice. One of them was always moving. It was you.',
  ],
  [
    'cat',
    'Home is a loose word',
    'Move the cottage, the stall or the task board',
    () => S.jr.moved > 0,
    'You picked up the whole house while I was on it. I did not wake up. That is the finest building I have ever done.',
  ],
  [
    'fly',
    'A borrowed light',
    'Chat with Pip',
    () => S.jr.chat[2] >= 1,
    'I was very small and very lost. Then a lantern came over the hill, humming. I have followed it ever since.',
  ],
  [
    'fly',
    'Names for the dark',
    'Chat with Pip 4 times',
    () => S.jr.chat[2] >= 4,
    'There are nine kinds of dark. My favourite is the kind just before you open the cottage door.',
  ],
  [
    'fly',
    'The far paths',
    'Find 3 landmarks',
    () => S.found.length >= 3,
    'I used to think the valley ended at the fence. Then you took one more step, so I did too.',
  ],
  [
    'fly',
    'Glow practice',
    'Harvest 25 plants',
    () => S.jr.h.reduce((a, b) => a + b, 0) >= 25,
    'I practise beside the flowers when you are not looking. They are very patient teachers. One said I was nearly a bloom.',
  ],
  [
    'fly',
    'Everyone together',
    'Finish 10 Nightly Tasks',
    () => S.done >= 10,
    'Tonight Hoots laughed, Nimbus purred, and you sat down for once. I made my light as big as it would go, so I could remember it.',
  ],
  [
    'marsh',
    'The first ripple',
    'Chat with Marsh',
    () => S.jr.chat[3] >= 1,
    'When the light went out, the pond kept a little of it at the bottom. I sat beside it every night, so it would not be lonely. Then you came over the bridge with a lantern.',
  ],
  [
    'marsh',
    'Slow water',
    'Chat with Marsh 4 times',
    () => S.jr.chat[3] >= 4,
    'I have been asked to hurry four times in my life. I am still thinking about the first one.',
  ],
  [
    'marsh',
    'What the reeds say',
    'Finish Marsh’s story',
    () => S.quest[3] > 2,
    'The reeds whisper all night. It is mostly gossip about the ducks. But last night they said your name, and they said it kindly.',
  ],
  [
    'silk',
    'A dropped stitch',
    'Chat with Silk',
    () => S.jr.chat[4] >= 1,
    'I left one stitch loose in the very first lantern I made. The light leaks out of it, just a little. People say that is their favourite part.',
  ],
  [
    'silk',
    'Drawn to the light',
    'Chat with Silk 4 times',
    () => S.jr.chat[4] >= 4,
    'Moths are teased for loving lanterns. I decided long ago to make the lanterns, and then nobody could tease me at all.',
  ],
  [
    'silk',
    'The ninth hundred thread',
    'Finish Silk’s story',
    () => S.quest[4] > 2,
    'The last thread in the shawl is not moonlight. It is a strand from your lantern’s wick. You did not notice me take it. Thank you for not noticing.',
  ],
];

const STAMPS = [
  // picture, name, note, progress [now, goal]
  ['crop0', 'First Harvest', 'Harvest your first plant', () => [S.jr.h.reduce((a, b) => a + b, 0), 1]],
  ['crop3', 'First Full Moon Burst', 'Harvest a moon crop under a Full Moon', () => [S.jr.full, 1]],
  ['crop7', 'First Hybrid Grown', 'Grow a secret hybrid', () => [S.hyb.reduce((a, b) => a + b, 0), 1]],
  ['crop10', 'Master Pollinator', 'Grow all four hybrids', () => [S.hyb.filter((n) => n).length, 4]],
  ['crop2', '1,000 Glow Dust Earned', 'Earn 1,000 Glow Dust in all', () => [S.jr.dust, 1000]],
  [
    'post',
    'All 3 Biomes Explored',
    'Visit the Meadow, Marsh and Cavern',
    () => [S.seen.filter((n) => n).length, 3],
  ],
  ['moonstones', 'Valley Wanderer', 'Find every landmark', () => [S.found.length, LAND.length]],
  ['cottage', 'Custom Village Moved', 'Move a building in Build Mode', () => [S.jr.moved, 1]],
  ['hearth', 'Home Complete', 'Build all three cottage upgrades', () => [up3(), 3]],
  ['board', 'Helping Hands', 'Finish 8 Nightly Tasks', () => [S.done, 8]],
  ['fly', 'Quick Fingers', 'Harvest 10 plants in a row', () => [S.jr.combo, 10]],
  ['bench', 'Full Crop Log', 'Discover every crop and hybrid', () => [grown(), CROPS.length]],
  ['fragment', 'Star Catcher', 'Collect 5 Star Fragments', () => [S.jr.frag, 5]],
  ['willow', 'Night Watcher', 'See three kinds of sky event', () => [S.jr.sky.filter((n) => n).length, 3]],
];

// --- styles ---

const ALWAYS = [() => true, ''];

const LOOKS = {
  roof: {
    n: 'Cottage',
    o: [
      {
        n: 'Classic Thatch',
        s: ['#ab6c5c', '#b5805a'],
        u: ALWAYS,
        c: ['#ab6c5c', '#96594b', '#c08468', '#b5805a', '#7f6f94', '#6d5e82', '#9a88ae'],
      },
      {
        n: 'Autumn Thatch',
        s: ['#e0934a', '#8a4b3c'],
        u: [() => S.up[0], 'Build the Cozy Hearth'],
        c: ['#d98242', '#bd6636', '#f0b45c', '#8a4b3c', '#c96a48', '#a9523c', '#e59a5c'],
      },
      {
        n: 'Mossy Cottage',
        s: ['#6fa572', '#8d6a4c'],
        u: [() => S.up[1], 'Build the Storage Shed'],
        c: ['#6b9a6e', '#557f5e', '#8cba80', '#8d6a4c', '#7da884', '#648f70', '#a2c792'],
      },
      {
        n: 'Crystal Roof',
        s: ['#b79cf5', '#e6d6ff'],
        u: [() => S.up[2], 'Build the Attic Observatory'],
        c: ['#a487e8', '#8a6fd0', '#d9c2ff', '#8f83b8', '#86a4ee', '#6f89d4', '#c2d4ff'],
        e: 0.2,
      },
    ],
  },
  cloth: {
    n: 'Luna',
    o: [
      {
        n: 'Little Sprout',
        s: ['#93c47d', '#bd8260'],
        u: ALWAYS,
        leaf: ['#93c47d', '#7fa86c'],
        bag: '#bd8260',
      },
      {
        n: 'Autumn Leaf',
        s: ['#f0a04a', '#b5553c'],
        u: [() => S.up[0], 'Build the Cozy Hearth'],
        leaf: ['#f0a04a', '#a8683c'],
        bag: '#8a5a3f',
        cape: ['#c4603f', '#f3c06a'],
      },
      {
        n: 'Moonlit Cloak',
        s: ['#a9c4ff', '#4f5fa8'],
        u: [() => S.jr.full > 0, 'Harvest a moon crop under a Full Moon'],
        leaf: ['#a9d0ff', '#6f8fc0'],
        bag: '#6b6a94',
        cape: ['#4f5fa8', '#e6ecff'],
      },
      {
        n: 'Blossom Cape',
        s: ['#ffb0cf', '#d9749c'],
        u: [() => S.hyb.some((n) => n), 'Grow a secret hybrid'],
        leaf: ['#ffb0cf', '#7fa86c'],
        bag: '#b9788c',
        cape: ['#e38bb0', '#fff0f5'],
      },
      {
        n: 'Starweaver',
        s: ['#ffe08a', '#6a4fa0'],
        u: [() => S.up.every((u) => u) && S.done >= 8, 'Build every upgrade and finish 8 tasks'],
        leaf: ['#ffe08a', '#b99a4a'],
        bag: '#4c3d78',
        cape: ['#6a4fa0', '#ffd98a'],
      },
      {
        n: 'Firefly Keeper',
        s: ['#ffdf7a', '#5f8f7a'],
        u: [() => S.quest[2] > 2, 'Finish Pip’s story'],
        leaf: ['#ffdf7a', '#8fbf6a'],
        bag: '#a8703f',
        cape: ['#5f8f7a', '#ffe6a0'],
        wings: true,
      },
    ],
  },
  lamp: {
    n: 'Lantern glow',
    o: [
      {
        n: 'Warm Amber',
        s: ['#ffd98a', '#ffb45c'],
        u: ALWAYS,
        l: [1, 0.6, 0.27],
        g: '#ffb45c',
        c: '#ffe6a0',
      },
      {
        n: 'Rose Gold',
        s: ['#ffd0c4', '#ff8f9f'],
        u: [() => S.up[0], 'Build the Cozy Hearth'],
        l: [1, 0.46, 0.46],
        g: '#ff8f8f',
        c: '#ffd6cc',
      },
      {
        n: 'Starlight Blue',
        s: ['#d6e8ff', '#7fb0ff'],
        u: [() => S.seen.every((n) => n), 'Visit all three areas'],
        l: [0.42, 0.66, 1],
        g: '#7fb0ff',
        c: '#dcebff',
      },
      {
        n: 'Bioluminescent Mint',
        s: ['#d0ffe9', '#5fe8b4'],
        u: [() => S.jr.dust >= 500, 'Earn 500 Glow Dust in all'],
        l: [0.36, 1, 0.68],
        g: '#5fe8b4',
        c: '#d6ffec',
      },
    ],
  },
};

// --- the story: Restoring the Great Lantern ---
// the names used in the save for each area, in the same order as ZONES
const ZKEY = ['meadow', 'marsh', 'cavern'];

const POST_COST = 20, // Glow Dust to mend the Dream Postbox
  LANTERN_COST = 25, // how much of Luna's own light an old lantern takes, out of 100
  // Glow Dust, and Moonflowers from the basket
  WELL_COST = [50, 6],
  LAMP_COST = [100, 10];

const STALL_COST = 15, // Glow Dust to reopen Hoots' stall
  POND_COST = 40, // Glow Dust to set out the pond beds
  SHARD_T = 75; // seconds before a Moonshard grows back

// what it takes to clear each wall of mist. seeds: [which crop, how many]
const GATES = [
  null,
  {
    dust: 60,
    seeds: [0, 4],
    n: 'The mist over the Marsh',
    d: 'Plant a trail of Moonflowers around the Waylight, and feed it Glow Dust.',
  },
  {
    dust: 150,
    seeds: [1, 4],
    n: 'The mist over the Cavern',
    d: 'Ring the Waylight with Glowcaps, and feed it Glow Dust.',
  },
];

// the three stages of the Grand Beacon
const BEACON = [
  { n: 'The frame', d: 'Moonshards and dust, set into brass.', dust: 200, shards: 12 },
  { n: 'The heart', d: 'Hybrid blooms that never close.', bloom: 4 },
  { n: 'The flame', d: 'Full Moon essence from all three areas.', ess: 2 },
];

// Each act: n name, who tells it, lines the opening words, gift the reward for finishing it, and its steps.
// Each step: t the objective, h a hint, p progress [now, goal], d finished (only if that is not when p is full), at the place its arrow points to (see storySpot in game.js)
const STORY = [
  {
    n: 'The Dimmed Meadow',
    who: 'fly',
    line: 'The Great Lantern has gone dark, Luna, and mist has swallowed the valley. Nobody else is coming to light it. But light can be grown! Let us wake the meadow first.',
    gift: 40,
    // part: a new part of the act begins with this step
    steps: [
      {
        part: 'Waking up',
        t: 'Plant 3 Moonflowers',
        h: 'Stand by a soil bed and press E, or click it.',
        p: () => [Math.max(S.sc.plant, S.jr.h[0]), 3],
      },
      {
        t: 'Harvest 3 Moonflowers',
        h: 'They glow when they are ready.',
        p: () => [S.jr.h[0], 3],
      },
      {
        t: 'Relight the 3 old lanterns of the meadow',
        h: 'Follow the arrow and press E. Each one takes a little light from your own lantern. Glowing plants fill it up again.',
        p: () => [S.glade.lit.reduce((a, b) => a + b, 0), 3],
        at: 'oldlamp',
      },
      {
        part: 'Good neighbours',
        t: 'Help Hoots reopen his stall',
        h: 'Bring him ' + STALL_COST + ' Glow Dust for a new lantern.',
        p: () => [S.stall, 1],
        at: 'owl',
      },
      {
        t: 'Chat with Hoots and with Nimbus',
        h: 'Hoots is at his stall, and Nimbus is on your roof. A chat each night makes you better friends.',
        p: () => [(S.jr.chat[0] > 0) + (S.jr.chat[1] > 0), 2],
        at: 'chat',
      },
      {
        t: 'Mend the Dream Postbox',
        h: 'It stands near your cottage. It needs ' + POST_COST + ' Glow Dust.',
        p: () => [S.glade.post, 1],
        at: 'postbox',
      },
      {
        t: 'Read your first letter',
        h: 'Something is waiting in the postbox.',
        p: () => [S.glade.read.length, 1],
        at: 'postbox',
      },
      {
        t: 'Move or place 2 things in Build Mode',
        h: 'Press B, or the hammer button. Moving things is free.',
        p: () => [S.sc.build, 2],
      },
      {
        t: 'Build the Cozy Hearth with Nimbus',
        h: 'It costs 30 Glow Dust. Look on the cottage roof.',
        p: () => [S.up[0], 1],
        at: 'cat',
      },
      {
        part: 'Meadow secrets',
        t: 'Find Grandmother Oak',
        h: 'The oldest tree in the valley, far out in the west of the meadow.',
        p: () => [S.found.includes('greatoak') ? 1 : 0, 1],
        at: 'oak',
      },
      {
        t: 'Find what Hoots has lost',
        h: 'He will ask you once you have 1 heart with him. Chat with him each night, and finish tasks from the board.',
        p: () => [S.quest[0] ? 1 : 0, 1],
        at: 'hoots1',
      },
      {
        t: 'Restore the Wishing Well',
        h: 'It needs ' + WELL_COST[0] + ' Glow Dust, and ' + WELL_COST[1] + ' Moonflowers from your basket.',
        p: () => [S.glade.well, 1],
        at: 'well',
      },
      {
        t: 'Make a wish',
        h: 'Toss something into the well. You can make one wish each night.',
        p: () => [S.glade.wishes, 1],
        at: 'well',
      },
      {
        part: 'The first Full Moon',
        t: 'Fill the meadow with light: harvest 40 Moonflowers',
        h: 'Press F to plant every bed at once.',
        p: () => [S.jr.h[0], 40],
      },
      {
        t: 'Harvest a moon crop under a Full Moon',
        h: 'Hoots sells a different moon seed each night. Grow one, and pick it while the moon is full.',
        p: () => [S.jr.full, 1],
      },
      {
        t: 'Light the Meadow Lantern',
        h: 'It needs ' + LAMP_COST[0] + ' Glow Dust, and ' + LAMP_COST[1] + ' Moonflowers from your basket.',
        p: () => [S.glade.lamp, 1],
        at: 'meadowlamp',
      },
    ],
  },
  {
    n: 'The Misty Marsh',
    who: 'owl',
    line: 'Hoo! The meadow glows again. The mist by the old Waylight looks thinner tonight. My grandmother grew flowers on the water beyond it.',
    gift: 60,
    steps: [
      {
        t: 'Clear the mist to the Marsh',
        h: 'Take 60 Glow Dust and 4 Moonflower seeds to the Waylight.',
        p: () => [S.unlockedZones.marsh ? 1 : 0, 1],
        at: 'gate1',
      },
      {
        t: 'Harvest 3 Glowcaps',
        h: 'Glowcaps grow in the Marsh. Hoots sells the seeds.',
        p: () => [S.jr.h[1], 3],
      },
      {
        t: 'Set out the pond beds',
        h: 'Take ' + POND_COST + ' Glow Dust to the marsh pond.',
        p: () => [S.pond, 1],
        at: 'pondsite',
      },
      {
        t: 'Harvest 4 plants from pond beds',
        h: 'Plants grow 30% faster on the water.',
        p: () => [S.sc.pond, 4],
        at: 'pondsite',
      },
      {
        t: 'Discover your first hybrid',
        h: 'Grow a Moonflower and a Glowcap side by side on a pond, and keep trying.',
        p: () => [S.hyb.some((n) => n) ? 1 : 0, 1],
      },
    ],
  },
  {
    n: 'The Shattered Cavern',
    who: 'cat',
    line: 'I need a better view. For research. The Observatory wants Moonshards, and those only grow in the Cavern. Off you go. I will supervise.',
    gift: 100,
    steps: [
      {
        t: 'Clear the mist to the Cavern',
        h: 'Take 150 Glow Dust and 4 Glowcap seeds to the second Waylight.',
        p: () => [S.unlockedZones.cavern ? 1 : 0, 1],
        at: 'gate2',
      },
      {
        t: 'Gather 6 Moonshards',
        h: 'They shine beside the crystal outcrops. Press E or click one.',
        p: () => [S.shardAll, 6],
        at: 'shard',
      },
      {
        t: 'Harvest 3 Starcrystals',
        h: 'They grow in the Cavern. Hoots sells the seeds.',
        p: () => [S.jr.h[2], 3],
      },
      {
        t: 'Help Nimbus build the Observatory',
        h: 'It needs 350 Glow Dust and 6 Moonshards.',
        p: () => [S.up[2], 1],
        at: 'cat',
      },
    ],
  },
  {
    n: 'The Starlight Festival',
    who: 'fly',
    line: 'I can see it from up here, Luna. The Great Lantern is ready to become a Grand Beacon! We need shards, rare blooms, and the light of a Full Moon.',
    gift: 300,
    steps: [
      {
        t: 'Build the frame of the Grand Beacon',
        h: 'It needs 200 Glow Dust and 12 Moonshards.',
        p: () => [S.beacon[0], 1],
        at: 'beacon',
      },
      {
        t: 'Fill its heart with 4 hybrid blooms',
        h: 'Every hybrid you harvest now also gives you a bloom.',
        p: () => [S.beacon[1] ? 4 : S.bloom, 4],
        d: () => S.beacon[1],
        at: 'beacon',
      },
      {
        t: 'Kindle its flame with 6 Full Moon essences',
        h: 'You need 2 from each area. Harvest anything there under a Full Moon, or craft Moon Essence.',
        p: () => [S.beacon[2] ? 6 : 6 - Math.max(0, essShort() - S.inv.moonessence), 6],
        d: () => S.beacon[2],
        at: 'beacon',
      },
      {
        t: 'Light the Grand Beacon',
        h: 'Everyone is waiting for you at the Great Lantern.',
        p: () => [S.fest, 1],
        at: 'beacon',
      },
    ],
  },
];

// the words over the opening scene: when (seconds), who, words. The pictures are in introTick() in game.js
const INTRO = [
  [1, '', 'They say that some valleys have a sun.'],
  [5.5, '', 'This one never has. Here, it has always been night.'],
  [11, '', 'So the people here learned to grow their light. In flowers. In lanterns. In each other.'],
  [18, '', 'And in the middle of it all, the Great Lantern kept the dark a friendly place.'],
  [25, '', 'Then, one night, it went out.'],
  [30, '', 'The mist came in. The flowers closed. One by one, the little lights gave up.'],
  [37, '', 'All but one.'],
];

// what everyone says when the Meadow Lantern is lit
const MEADOW_LIT = [
  [1.5, 'owl', 'Hoo! Look at it. I can see every blade of grass. I can see my own feet!'],
  [7, 'cat', 'It is warm. I approve. I will be sleeping next to it, and you may all visit me.'],
  [13, 'fly', 'You did that, Luna! One flower at a time.'],
  [18.5, 'fly', 'And look, over there. The mist is thinner. There is somebody’s light on the other side.'],
];

/* Letters for the Dream Postbox. One comes each night, in no fixed order, but the first is always first.
   from, words, gift: seeds [crop, how many], dust or coins, act: the earliest act it can come in */
const LETTERS = [
  {
    from: 'Hoots',
    t: 'Dear Luna. This is a test of the postbox. If you are reading this, it works. If you are not reading this, please let me know.',
    dust: 10,
  },
  {
    from: 'Nimbus',
    t: 'I was going to write you a long letter, but the paper was warm, so I lay down on it.',
    coins: 5,
  },
  {
    from: 'Pip',
    t: 'HELLO LUNA! I am sitting right next to you while you read this! Surprise!',
    seeds: [0, 2],
  },
  {
    from: 'Hoots',
    t: 'A tip, from one businessperson to another. Plants keep growing while you are off exploring. So go and explore.',
    dust: 8,
  },
  {
    from: 'A snail, passing through',
    t: 'Lovely meadow. Took me four nights to cross it. Will be back in about a year.',
    coins: 6,
  },
  {
    from: 'Nimbus',
    t: 'Somebody has been leaving dust in my nap spot. If it was you, thank you. If it was not you, here is some back.',
    dust: 12,
  },
  {
    from: 'The hedgehog under the board',
    t: 'I read all your task papers, because they are right above my bed. You are doing very well.',
    seeds: [0, 3],
  },
  {
    from: 'Hoots',
    t: 'My grandmother used to say that a lantern does not chase the dark away. It only gives the dark something nice to look at.',
    dust: 10,
  },
  {
    from: 'Somebody across the river',
    t: 'We can see a new light on your side. We thought we were the only ones left. Please keep it burning.',
    dust: 15,
  },
  {
    from: 'No name',
    t: 'Does the little one still hum when the moon is high? It is good that he has company.',
    dust: 5,
  },
  { from: 'Pip', t: 'I counted all the stars for you! There are lots! I lost count at nine.', coins: 5 },
  { from: 'A moth', t: 'Sorry about the hole in this letter. It was delicious.', seeds: [0, 2] },
  {
    from: 'Nimbus',
    t: 'Your roof creaks on the left. I have moved to the right. This is not a complaint. It is a review.',
    coins: 8,
  },
  {
    from: 'Hoots',
    t: 'An old book says that beyond the valley there is a great bright ball in the sky, all day long. I asked what a day was. The book did not say.',
    dust: 10,
  },
  {
    from: 'The meadow mice',
    t: 'Thank you for the lanterns. We held a dance. You were invited, but we are too small to reach the door.',
    seeds: [0, 3],
  },
  { from: 'Marsh', t: 'The pond says hello. It took a while. It is a slow talker.', act: 3, seeds: [1, 3] },
  { from: 'A frog of few words', t: 'Rain soon. Good.', act: 2, seeds: [1, 2] },
  {
    from: 'Silk',
    t: 'I wove this paper from leftover moonlight. If you hold it up, you can see tonight through it.',
    act: 4,
    dust: 20,
  },
  { from: 'Hoots', t: 'Business is booming. By booming, I mean that you came twice.', act: 2, coins: 12 },
  {
    from: 'No name',
    t: 'The jar was never meant to be a home. Only a way to carry him somewhere warmer.',
    act: 2,
    dust: 5,
  },
  {
    from: 'Nimbus',
    t: 'I have drawn up plans for a bigger cottage. It is the same cottage, but I am in more of the pictures.',
    act: 2,
    coins: 10,
  },
  { from: 'A crystal, probably', t: 'Ting.', act: 4, dust: 15 },
];

// what the Wishing Well can give. k: what happens, see wish() in game.js
const BLESSINGS = [
  { k: 'dew', t: 'Dew settles on every leaf. Your crops will grow faster for a while.' },
  { k: 'glow', t: 'Your lantern warms up. It will stay bright for a while, wherever you roam.' },
  { k: 'spark', t: 'The water sparkles. Every plant you pick tonight gives 2 more Glow Dust.' },
  { k: 'seed', t: 'Something small floats up. Seeds! The well has given you a present.' },
  { k: 'coins', t: 'A few old coins drift to the top. Somebody else’s wish, passed on to you.' },
];

// what everyone says at the Starlight Festival: when (seconds), who, words
const FESTIVAL = [
  [1.5, 'fly', 'It is lit! Luna, look up! Look at all of it!'],
  [6.5, 'owl', 'I have counted every star over this meadow. Tonight there are more.'],
  [12, 'cat', 'Structurally perfect. I am not crying. There is dust in my eye.'],
  [17.5, 'fly', 'There are nine kinds of dark, and you lit a lantern in all of them.'],
  [23, '', 'The Great Lantern shines again. Thank you for tending the night.'],
];

// --- Lantern Alchemy ---
const CRAFT_TABS = ['Elixirs', 'Lantern Oils', 'Gifts', 'Critters'],
  FX_T = 60, // seconds one elixir lasts
  FX_MAX = 180, // the most time you can stack
  HEART = 5; // friendship points in one heart. Everyone has 5 hearts

// Each recipe: k its name in S.inv and in models.js, tab which page, crops: [which crop, how many], dust, shards.
// do is the button for using it, max is how many times an oil can be used, love is how much friendship a gift gives.
// New recipes go at the end, because save codes store each one by its position in this list
const RECIPES = [
  {
    k: 'dewdrop',
    n: 'Dewdrop Elixir',
    tab: 0,
    d: 'All crops grow twice as fast for 60 seconds.',
    crops: [
      [0, 2],
      [1, 1],
    ],
    dust: 10,
    do: 'Drink',
  },
  {
    k: 'glimmer',
    n: 'Glimmer Tonic',
    tab: 0,
    d: 'Your lantern stays full for 60 seconds, wherever you roam.',
    crops: [[0, 3]],
    dust: 5,
    do: 'Drink',
  },
  {
    k: 'moonessence',
    n: 'Moon Essence',
    tab: 0,
    d: 'For the Grand Beacon in Act 4. It stands in for any Full Moon essence you are missing.',
    crops: [
      [0, 2],
      [1, 2],
      [2, 1],
    ],
    dust: 40,
    shards: 2,
  },
  {
    k: 'starlight',
    n: 'Starlight Oil',
    tab: 1,
    d: 'Luna’s lantern shines 15% further, for good. Works 3 times.',
    crops: [[2, 3]],
    dust: 60,
    shards: 1,
    do: 'Fill lantern',
    max: 3,
  },
  {
    k: 'evergleam',
    n: 'Evergleam Oil',
    tab: 1,
    d: 'Your lantern dims 25% more slowly, for good. Works twice.',
    crops: [
      [0, 3],
      [1, 3],
    ],
    dust: 40,
    do: 'Fill lantern',
    max: 2,
  },
  {
    k: 'pipoil',
    n: 'Firefly Oil',
    tab: 1,
    d: 'Pip glows brighter and lights up more of the path, for good. Works twice.',
    crops: [[0, 5]],
    dust: 25,
    do: 'Give to Pip',
    max: 2,
  },
  {
    k: 'dreamtea',
    n: 'Dream Tea',
    tab: 2,
    d: 'Everyone’s favourite. Worth a whole heart of friendship.',
    crops: [
      [0, 2],
      [1, 2],
    ],
    dust: 10,
    love: 5,
  },
  {
    k: 'posy',
    n: 'Moonflower Posy',
    tab: 2,
    d: 'A small, kind present. Worth nearly half a heart.',
    crops: [[0, 2]],
    dust: 3,
    love: 2,
  },
  {
    k: 'frogHome',
    n: 'Dew-Frog home',
    tab: 3,
    home: 'frogHome',
    d: 'A Dew-Frog mists the beds around it. Plants there grow 50% faster.',
    crops: [
      [0, 6],
      [1, 3],
    ],
    dust: 20,
  },
  {
    k: 'beetleHome',
    n: 'Pebble-Beetle home',
    tab: 3,
    home: 'beetleHome',
    d: 'A Pebble-Beetle gathers ripe plants and brings the Glow Dust to your Harvest Chest.',
    crops: [
      [0, 10],
      [1, 4],
    ],
    dust: 40,
  },
  {
    k: 'mothHome',
    n: 'Moth-Sprite home',
    tab: 3,
    home: 'mothHome',
    d: 'A Moth-Sprite visits the plants around it. Hybrids there are half as likely again.',
    crops: [
      [0, 6],
      [1, 6],
    ],
    dust: 30,
  },
];

// what each friend says when you give them something: [their favourite, anything else]
const THANKS = {
  owl: [
    'Hoo! Dream Tea. My grandmother made it just like this.',
    'For me? I will put it where I can see it.',
  ],
  cat: ['I accept this tea. I also accept you.', 'Acceptable. I will sit beside it. Possibly on it.'],
  fly: [
    'It tastes like the sky just before the stars come out!',
    'It is almost as big as I am! Thank you, Luna!',
  ],
  marsh: [
    'Oh. Dream Tea. It tastes like rain on a warm evening. I may need to sit down. I am already sitting down.',
    'For me? I will keep it by the water, where the light is best.',
  ],
  silk: [
    'Dream Tea! It smells of lilies and lamplight. I will sip it slowly, one star at a time.',
    'How lovely. I shall find it a place on the loom.',
  ],
};

// --- Spirit Critters ---
// what: the critter's model, n: its name, how it helps and how much, hi: what it says when you visit
const CRITTERS = {
  frogHome: { what: 'dewfrog', n: 'Dew-Frog', grow: 1.5, hi: ['Ribbit. Drip.', 'Plip, plop!'] },
  beetleHome: { what: 'beetle', n: 'Pebble-Beetle', wait: 5, hi: ['Tik tik. Busy!', 'Tik. Shiny!'] },
  mothHome: { what: 'moth', n: 'Moth-Sprite', luck: 1.5, hi: ['Fwip, fwip...', 'Flutter?'] },
};

const MAXHOMES = 6; // how many homes of each kind the valley can hold

// --- friendship and personal stories ---
// Everyone Luna can be friends with. To add someone later, put them at the END of this list, then give them an entry in
// CAST, CHAT, THANKS, COZY_TALK and QUESTS, a portrait, a model called mk.<name>, and a place in SPOTS
const FRIENDS = ['owl', 'cat', 'fly', 'marsh', 'silk'];

/* Where the newer friends live. Each one stands beside an object that you can move in Build Mode, and goes with it.
   k: that object, a key of KIND. To give them a house later, give the house its own KIND and model and name it here
   zone: they appear when this biome opens. x, y: roughly where, in the wide valley
   stand: where they stand, measured from the middle of the object. door: where Luna stands to talk
   h: how high their name floats. intro: their first words. news: what you hear when they arrive */
const SPOTS = {
  marsh: {
    k: 'marshspot',
    zone: 1,
    x: 1612,
    y: 272,
    stand: [17, 5],
    door: [64, 26],
    h: 100,
    intro: [
      'happy',
      'Oh. Hello, little lantern. I am Marsh. I look after the ponds, and the ponds look after me. Sit a while. When your beds are thirsty, just ask, and I will see about some rain.',
    ],
    news: 'Somebody is humming beside the marsh pond. Follow the arrow to say hello!',
  },
  silk: {
    k: 'silkspot',
    zone: 2,
    x: 2512,
    y: 350,
    stand: [18, 5],
    door: [66, 26],
    h: 108,
    intro: [
      'wow',
      'Oh! A lantern, all the way out here! Forgive me, I do flutter. I am Silk. I weave light into threads, and threads into lanterns. Yours is a little tired. May I mend it, now and then?',
    ],
    news: 'A soft light is moving near the crystals. Follow the arrow to see who it is!',
  },
};

/* The village houses. k: the house, a key of KIND. door: where Luna stands to knock.
   stand: where Marsh or Silk wait beside theirs, instead of beside the stool or the loom.
   seat: [across, up, deep] where Hoots or Nimbus sit, and where Pip likes to hover */
const HOUSES = {
  owl: { k: 'owlhouse', door: [0, 66], seat: [0, 101, 4] },
  cat: { k: 'cathouse', door: [0, 68], seat: [0, 99, 12] },
  fly: { k: 'flyhouse', door: [0, 62], seat: [44, 84, 34] },
  marsh: { k: 'marshhouse', door: [30, 76], stand: [66, 26] },
  silk: { k: 'silkhouse', door: [30, 74], stand: [66, 24] },
};

const LOVE_CHAT = 2, // friendship for the first chat of each moon phase
  LOVE_TASK = 1, // for collecting a Nightly Task that belongs to a friend
  LOVE_STEP = 3; // for each step of their story

// which friend each kind of Nightly Task belongs to. 'talk' tasks belong to whoever you talked to
const TASK_FRIEND = {
  buy: 'owl',
  sell: 'owl',
  rare: 'owl',
  up: 'cat',
  plant: 'cat',
  combo: 'cat',
  harvest: 'fly',
  visit: 'fly',
  fullmoon: 'fly',
};

// Each story has 3 steps. h: hearts needed first, ask: what they say, t: the objective, and one of
//   find: [model, x, y, size]   something to walk up to
//   bring: { crops, dust, shards }   things to hand over
//   moon: true   visit them under a Full Moon
// done: what they say at the end. gift: a blueprint for Build Mode, or wear: which of Luna's outfits it unlocks
const QUESTS = {
  owl: {
    n: 'The Lost Telescope',
    steps: [
      {
        h: 1,
        ask: 'May I ask a favour? My grandmother’s brass telescope rolled away the night the light went out. I last heard it near the old oak, out west.',
        t: 'Find the telescope near Grandmother Oak',
        find: ['telescope', -455, 85, 0.62],
        got: 'A brass telescope, a little scratched. Hoots will be so happy!',
      },
      {
        h: 2,
        ask: 'Hoo! You found it! But the lens is foggy. Grandmother always polished it with Moonflower petals.',
        t: 'Bring Hoots what he needs to polish the lens',
        bring: { crops: [[0, 6]], dust: 25 },
      },
      {
        h: 3,
        ask: 'It shines! Now we need a good sky. Come and see me under a Full Moon, and we will look through it together.',
        t: 'Visit Hoots under a Full Moon',
        moon: true,
      },
    ],
    done: 'There, beside the moon. A small, steady star that nobody has named. I am calling it Luna. Take the drawings, and build a telescope of your own.',
    gift: 'telescope',
  },
  cat: {
    n: 'The Stargazing Tower',
    steps: [
      {
        h: 1,
        ask: 'I designed a tower once. Tall. Excellent for naps. The plans blew away to the Lantern Grove, down south. I was busy sleeping.',
        t: 'Find the plans near the Lantern Grove',
        find: ['plans', -20, 1225, 1],
        got: 'Rolled-up plans, with one paw print in the corner. These are Nimbus’s.',
      },
      {
        h: 2,
        ask: 'My plans! With my paw print, which is the signature. Now the lights. Glowcaps make the best lights.',
        t: 'Bring Nimbus lights for the tower',
        bring: { crops: [[1, 5]], dust: 60 },
      },
      {
        h: 3,
        ask: 'Nearly there. The roof needs something that catches moonlight. Three Moonshards will do. I would fetch them, but I am comfortable.',
        t: 'Bring Nimbus the last pieces',
        bring: { dust: 120, shards: 3 },
      },
    ],
    done: 'It is perfect. You can see every lantern in the valley from the top. I left a spot for you. Do not tell anyone I said that.',
    gift: 'tower',
  },
  fly: {
    n: 'Where Pip Came From',
    steps: [
      {
        h: 1,
        ask: 'Luna, can I tell you something? I don’t remember where I was born. But some nights I feel a warm light calling, out past the western rocks.',
        t: 'Find the light that is calling Pip, in the west of the meadow',
        find: ['ember', -520, 640, 1],
        got: 'The little light hums the same tune as Pip. It drifts away to the north, over the marsh.',
      },
      {
        h: 2,
        ask: 'It knew my name! It flew north, to where the Giant Glowcaps grow. Will you come with me?',
        t: 'Follow the light to the Giant Glowcaps',
        find: ['ember', 660, -440, 1.15],
        got: 'It glows brighter now, and points east, to the tallest crystal in the valley.',
      },
      {
        h: 3,
        ask: 'The Starlight Spire! That is the shape I see in my dreams. I am a bit scared, Luna. Stay close?',
        t: 'Take Pip to the Starlight Spire',
        find: ['ember', 2165, 640, 1.4],
        got: 'Hundreds of tiny lights wake up around the Spire. They all hum Pip’s tune.',
      },
    ],
    done: 'I was a spark from the Spire! I floated off to see the world, and the first thing I found was your lantern. I know where I came from now. And I know where home is.',
    wear: 5,
  },
  marsh: {
    n: 'The Quiet Pond',
    steps: [
      {
        h: 1,
        ask: 'I had a watering can once. A good one, with a dent like a smile. I put it down by the Mirror Pond in the south, and then the mist came. Would you look?',
        t: 'Find the watering can near the Mirror Pond',
        find: ['can', 652, 1540, 1],
        got: 'An old copper watering can, with a dent like a smile. It is still full of starlight.',
      },
      {
        h: 2,
        ask: 'There is the dent! Now, the pond has gone quiet, and that is not like it. I think it misses its flowers.',
        t: 'Bring Marsh flowers for the pond',
        bring: {
          crops: [
            [0, 4],
            [1, 4],
          ],
          dust: 30,
        },
      },
      {
        h: 3,
        ask: 'Look, it is rippling again. One more thing. Under a Full Moon the pond sings. I would like somebody to hear it with me.',
        t: 'Visit Marsh under a Full Moon',
        moon: true,
      },
    ],
    done: 'There. That low note, that is the bottom of the pond, laughing. I have not heard it since the light went out. I made you a reed lantern, so you can bring the glow home.',
    gift: 'reedlamp',
  },
  silk: {
    n: 'Nine Hundred Threads',
    steps: [
      {
        h: 1,
        ask: 'I am weaving something important, and I have dropped my best spool! It rolled off towards the Moonstone Circle, up north. Moonthread does love other moony things.',
        t: 'Find the spool near the Moonstone Circle',
        find: ['spool', 1846, -462, 1],
        got: 'A spool of thread that glows like a tiny moon. It hums when you hold it.',
      },
      {
        h: 2,
        ask: 'You found it! Now the weave needs something that will hold the light. Starcrystals, and a Moonshard or two.',
        t: 'Bring Silk what she needs for the weave',
        bring: { crops: [[2, 4]], dust: 40, shards: 2 },
      },
      {
        h: 3,
        ask: 'It is nearly done, and it needs one night of full moonlight to set. Will you sit with me while it does?',
        t: 'Visit Silk under a Full Moon',
        moon: true,
      },
    ],
    done: 'It is finished! Not a shawl at all. A line of silk lanterns, for a village that forgot how to glow. The first one is yours, Luna. It was always going to be.',
    gift: 'silkline',
  },
};

// --- the building catalogue and the Cozy Score ---
const TABS = ['Meadow', 'Marsh', 'Cavern', 'Critters', 'Shovel', 'Greenery', 'Village'],
  SHOVEL = 4,
  GREENERY = 5,
  VILLAGE = 6;

/* Colours for decorations and houses. wood: [dark, middle, light], cloth: roofs, cushions and caps, s: the button.
   A placed thing keeps its choice as v, the position in this list. Missing means 0, which is how it always looked */
const SWATCHES = [
  { n: 'Classic', s: ['#c99a68', '#8a72b8'] },
  { n: 'Warm Oak', s: ['#c08247', '#d9824a'], wood: ['#84502e', '#bd7f45', '#e8bc7e'], cloth: '#d9824a' },
  {
    n: 'Weathered Moss',
    s: ['#8f9670', '#6f9a62'],
    wood: ['#5d6350', '#8b9170', '#bcc298'],
    cloth: '#6f9a62',
  },
  {
    n: 'Moonlit Birch',
    s: ['#dcd5e6', '#86a0dd'],
    wood: ['#8f889f', '#cfc8da', '#f4eff8'],
    cloth: '#86a0dd',
  },
  { n: 'Plum Berry', s: ['#8a5a80', '#c2557e'], wood: ['#593a55', '#8a5a80', '#c194b6'], cloth: '#c2557e' },
];

// what can be recoloured
const TINTED = new Set([
  ...['bed', 'fence', 'bench', 'post', 'stool', 'garland', 'arch', 'chimes', 'gazebo', 'bridge', 'tower'],
  ...['telescope', 'caplamp', 'shroomring', 'reedlamp', 'silkline', 'frogHome', 'beetleHome', 'mothHome'],
  ...Object.values(HOUSES).map((h) => h.k),
]);

// What the shovel can paint, in the order of the buttons. c: the button's colours
const GROUNDS = [
  { t: 1, n: 'Grass', d: 'Soft meadow turf, in any biome', c: ['#7fb497', '#5c9077'] },
  { t: 2, n: 'Dirt path', d: 'A warm path with little pebbles', c: ['#c9a590', '#9b7a70'] },
  { t: 3, n: 'Water', d: 'Shallow water that Luna can wade through', c: ['#6fd3d0', '#3f9fb0'] },
  { t: 0, n: 'Reset', d: 'Back to how the ground was', c: ['#8f82b4', '#5b5088'] },
];

// these may stand in painted water
/* The four seasons. Each moon phase counts as one night, and a season lasts SEASON_NIGHTS of them.
   say: the message when it arrives, moon and sky: how the light is tinted */
const SEASON_NIGHTS = 8,
  SEASONS = [
    {
      k: 'spring',
      n: 'Spring Blossom',
      c: '#8fd08a',
      say: 'Spring is here. Everything is fresh and green!',
      moon: [1, 1.02, 0.98],
      sky: [1, 1.02, 0.99],
    },
    {
      k: 'summer',
      n: 'Summer Meadow',
      c: '#f2c14e',
      say: 'Summer is here. The nights are full of fireflies!',
      moon: [1.02, 1, 0.96],
      sky: [1, 1, 0.98],
    },
    {
      k: 'autumn',
      n: 'Autumn Amber',
      c: '#e08a45',
      say: 'Autumn is here. The leaves are turning gold!',
      moon: [1.08, 1, 0.9],
      sky: [1.05, 1, 0.94],
    },
    {
      k: 'winter',
      n: 'Winter Frost',
      c: '#a9cdf2',
      say: 'Winter is here. Wrap up warm, it is snowing!',
      moon: [0.88, 0.98, 1.1],
      sky: [0.92, 0.98, 1.08],
    },
  ];

const WATEROK = ['marshhouse', 'bridge', 'stone', 'glowstone', 'gempath', 'lilypond'];

// Everything on the Build Mode bar. tab: which page (Marsh and Cavern pages open with their area).
// cz: cozy points. lit: it gives light. need: act to reach, hearts [who, how many], task how many Nightly Tasks to finish
const BUILD = {
  bed: { tab: 0 },
  stonebed: { tab: 0 },
  fence: { tab: 0, cz: 1 },
  stone: { tab: 0, cz: 1 },
  post: { tab: 0, cz: 3, lit: 1 },
  flowers: { tab: 0, cz: 3 },
  stool: { tab: 0, cz: 3 },
  garland: { tab: 0, cz: 6, lit: 1, need: { task: 1 } },
  bench: { tab: 0, cz: 6, need: { task: 2 } },
  arch: { tab: 0, cz: 7, lit: 1, need: { task: 4 } },
  chimes: { tab: 0, cz: 6, need: { task: 5 } },
  gazebo: { tab: 0, cz: 16, lit: 1, need: { act: 2, hearts: ['cat', 2] } },
  telescope: { tab: 0, cz: 12 },
  glowstone: { tab: 1, cz: 2 },
  caplamp: { tab: 1, cz: 6, lit: 1 },
  reedlamp: { tab: 1, cz: 8, lit: 1 },
  shroomring: { tab: 1, cz: 6, lit: 1, need: { task: 3 } },
  lilypond: { tab: 1, cz: 10, need: { hearts: ['fly', 2] } },
  bridge: { tab: 1, cz: 10, need: { hearts: ['owl', 2] } },
  fountain: { tab: 1, cz: 12, lit: 1, need: { task: 7 } },
  frog: { tab: 1, cz: 8, need: { task: 8 } },
  gempath: { tab: 2, cz: 2 },
  crystallamp: { tab: 2, cz: 6, lit: 1, need: { task: 6 } },
  silkline: { tab: 2, cz: 13, lit: 1 },
  crystalarch: { tab: 2, cz: 14, lit: 1, need: { hearts: ['cat', 3] } },
  starbowl: { tab: 2, cz: 11, lit: 1, need: { act: 4 } },
  moonharp: { tab: 2, cz: 14, need: { act: 4, hearts: ['fly', 4] } },
  tower: { tab: 2, cz: 16, lit: 1 },
  frogHome: { tab: 3, cz: 8 },
  beetleHome: { tab: 3, cz: 8 },
  mothHome: { tab: 3, cz: 8 },
  flyhouse: { tab: 6, cz: 22, lit: 1, need: { hearts: ['fly', 1] } },
  owlhouse: { tab: 6, cz: 24, lit: 1, need: { hearts: ['owl', 1] } },
  cathouse: { tab: 6, cz: 24, lit: 1, need: { hearts: ['cat', 1] } },
  marshhouse: { tab: 6, cz: 24, lit: 1, need: { hearts: ['marsh', 1] } },
  silkhouse: { tab: 6, cz: 24, lit: 1, need: { hearts: ['silk', 1] } },
  // zone: opens with that biome. green: free plants, which all count as one kind for the Cozy Score, except the first three
  tree: { tab: 5, cz: 2 },
  weepwillow: { tab: 5, cz: 2, green: 1 },
  evergreen: { tab: 5, cz: 2, green: 1 },
  blossomtree: { tab: 5, cz: 2, green: 1 },
  bush: { tab: 5, cz: 1, green: 1 },
  berrybush: { tab: 5, cz: 1, green: 1 },
  mossbush: { tab: 5, cz: 1, green: 1 },
  willow: { tab: 5, cz: 3, zone: 1 },
  pine: { tab: 5, cz: 3, zone: 2 },
};

// Sanctuary Levels. at: the Cozy Score each one starts at
const LEVELS = [
  { n: 'Quiet Clearing', at: 0 },
  { n: 'Cozy Corner', at: 180 },
  { n: 'Glowing Garden', at: 310 },
  { n: 'Moonlit Haven', at: 460 },
  { n: 'Starlight Sanctuary', at: 640 },
];

const SELL_BONUS = 0.05, // each level above the first makes Glow Dust sell for this much more
  SKY_BONUS = 0.08, // and makes sky events this much more likely each moon phase
  BOW_LEVEL = 3; // the level that brings Moonbow Nights

// what everyone says as the Sanctuary grows. The first line is for level 2, the last for level 5
const COZY_TALK = {
  owl: [
    ['happy', 'Hoo, look at this place! Somebody has been busy. I may have to charge myself rent.'],
    ['proud', 'Travellers have started asking about the glowing garden. I told them to bring coins.'],
    ['wow', 'In all my years I have never seen a haven like this. Grandmother would have wept into her tea.'],
    ['proud', 'A true Sanctuary. The stars lean closer now. I have measured it. Twice.'],
  ],
  cat: [
    ['happy', 'The garden now has four good napping spots. I have tested them all.'],
    ['proud', 'Symmetry. Lighting. Snacks nearby. You are learning, Luna.'],
    ['wow', 'I walked the whole village tonight. I did not lie down once. That is how impressed I am.'],
    ['proud', 'I have drawn up plans to improve it. The page is blank. There is nothing to improve.'],
  ],
  fly: [
    ['happy', 'It’s so cozy here now! I keep bumping into things because I’m looking at everything!'],
    ['wow', 'I heard that a rainbow can happen at night, if a place is bright enough. Keep going, Luna!'],
    ['wow', 'You can see our garden from the clouds! I flew up to check!'],
    ['happy', 'When I was lost, I dreamed about a place like this. I think I was dreaming about the future.'],
  ],
  marsh: [
    ['happy', 'The frogs have moved closer to your garden. That is the highest praise a frog can give.'],
    ['proud', 'You leave room for the quiet things. Not everybody does.'],
    ['wow', 'I saw your village reflected in the pond tonight. The pond looked very pleased with itself.'],
    ['happy', 'A Sanctuary. I have looked for one all my life. It turns out I only had to wait beside it.'],
  ],
  silk: [
    ['happy', 'So many little lights! I counted them, and then I counted them again, for joy.'],
    ['proud', 'Your garden has a pattern now. A weaver notices these things.'],
    [
      'wow',
      'I could see the glow from the crystals! I flew towards it for a whole minute before I remembered it was you.',
    ],
    ['proud', 'If I had to weave this place, I would need every thread I own. I might try.'],
  ],
};

/* ===== The Wardrobe: outfits, cottage themes and companions =====
   cost: how much Glow Dust it takes to unlock something that is locked. Locked without a cost means Coming Soon.
   To release something for free, change its locked: true to locked: false. That is all: the Coming Soon badge goes away and
   the button starts working. To add something new, copy an entry and give it an id that nothing else uses.
   swatch: the two colours on its button. The other colours are optional, and whatever is left out stays as it was. */

// leaf: [sprout, stem], bag: satchel, cape: [cape, trim], lamp: the lantern (l: light it casts, g: halo, c: glass)
const SKINS = [
  {
    id: 'classic',
    name: 'Classic Meadow',
    desc: 'Luna’s own leaf sprout and satchel.',
    colors: { swatch: ['#93c47d', '#bd8260'] },
    locked: false,
  },
  {
    id: 'starlight-cloak',
    name: 'Starlight Cloak',
    desc: 'A midnight cape with a moonlit hem.',
    colors: {
      swatch: ['#cfd9ff', '#39407f'],
      leaf: ['#cfd9ff', '#7f8fcf'],
      bag: '#5a5f96',
      cape: ['#39407f', '#f3e7b0'],
    },
    locked: true,
    cost: 150,
  },
  {
    id: 'rose-gold-lantern',
    name: 'Rose-Gold Lantern',
    desc: 'A soft pink glow for late walks.',
    colors: { swatch: ['#ffd0c4', '#ff8f9f'], lamp: { l: [1, 0.46, 0.46], g: '#ff8f8f', c: '#ffd6cc' } },
    locked: true,
    cost: 150,
  },
  {
    id: 'mossy-cape',
    name: 'Mossy Cape',
    desc: 'Woven from the softest forest moss.',
    colors: {
      swatch: ['#a9d68c', '#557f5e'],
      leaf: ['#a9d68c', '#6fa572'],
      bag: '#8d6a4c',
      cape: ['#557f5e', '#d9e8a8'],
    },
    locked: true,
    cost: 150,
  },
];

// roof: seven colours [roof, shade, light, trim, and three for the shed], glow: how much it shines,
// extra: decorations on the cottage (1 autumn leaves and pumpkins, 2 moss and flowers, 3 crystals)
const COTTAGE_THEMES = [
  {
    id: 'classic',
    name: 'Classic Thatch',
    desc: 'The cottage just as Luna found it.',
    colors: { swatch: ['#ab6c5c', '#b5805a'] },
    locked: false,
  },
  {
    id: 'autumn-thatch',
    name: 'Autumn Thatch',
    desc: 'Golden straw, fallen leaves and pumpkins.',
    colors: {
      swatch: ['#e0934a', '#8a4b3c'],
      roof: ['#d98242', '#bd6636', '#f0b45c', '#8a4b3c', '#c96a48', '#a9523c', '#e59a5c'],
      extra: 1,
    },
    locked: true,
  },
  {
    id: 'crystal-roof',
    name: 'Crystal Roof',
    desc: 'Violet tiles with glowing crystals.',
    colors: {
      swatch: ['#b79cf5', '#e6d6ff'],
      roof: ['#a487e8', '#8a6fd0', '#d9c2ff', '#8f83b8', '#86a4ee', '#6f89d4', '#c2d4ff'],
      glow: 0.2,
      extra: 3,
    },
    locked: true,
  },
  {
    id: 'mossy-cottage',
    name: 'Mossy Cottage',
    desc: 'Cushions of moss and tiny flowers.',
    colors: {
      swatch: ['#6fa572', '#8d6a4c'],
      roof: ['#6b9a6e', '#557f5e', '#8cba80', '#8d6a4c', '#7da884', '#648f70', '#a2c792'],
      extra: 2,
    },
    locked: true,
  },
];

// modelKey: which model in models.js to use. flies: how high it floats. Without it, it hops along the ground
/* Mix and match: each of these can be chosen on its own, over any outfit. Without a choice it follows the outfit.
   cost: Glow Dust, paid once. Without a cost it is Luna's from the start. The ids go into saves, so never rename one */
const WEAR = {
  cloak: {
    n: 'Cloak',
    o: [
      { id: 'cl-none', n: 'No cloak', s: ['#f6d2be', '#f6d2be'], c: null },
      { id: 'cl-meadow', n: 'Meadow Green', s: ['#6f9a62', '#f0e2a8'], c: ['#6f9a62', '#f0e2a8'] },
      { id: 'cl-rust', n: 'Autumn Rust', s: ['#c4603f', '#f3c06a'], c: ['#c4603f', '#f3c06a'], cost: 40 },
      { id: 'cl-night', n: 'Midnight Blue', s: ['#39407f', '#cfd9ff'], c: ['#39407f', '#cfd9ff'], cost: 60 },
      { id: 'cl-rose', n: 'Blossom Pink', s: ['#e38bb0', '#fff0f5'], c: ['#e38bb0', '#fff0f5'], cost: 60 },
      { id: 'cl-plum', n: 'Plum Berry', s: ['#7a4a86', '#ffd0e4'], c: ['#7a4a86', '#ffd0e4'], cost: 60 },
      { id: 'cl-mint', n: 'Glowcap Teal', s: ['#3f9a92', '#c9fff0'], c: ['#3f9a92', '#c9fff0'], cost: 60 },
      { id: 'cl-cream', n: 'Moonmilk', s: ['#efe4f2', '#e0b071'], c: ['#efe4f2', '#e0b071'], cost: 80 },
    ],
  },
  hat: {
    n: 'On her head',
    o: [
      { id: 'ha-sprout', n: 'Little Sprout', s: ['#93c47d', '#7fa86c'], k: 'sprout' },
      { id: 'ha-leaf', n: 'Leaf Hat', pic: 'hat_leaf', k: 'leaf', cost: 50 },
      { id: 'ha-clip', n: 'Moonflower Clip', pic: 'hat_clip', k: 'clip', cost: 60 },
      { id: 'ha-ribbon', n: 'Lantern Ribbon', pic: 'hat_ribbon', k: 'ribbon', cost: 80 },
      { id: 'ha-witch', n: 'Tiny Witch Hat', pic: 'hat_witch', k: 'witch', cost: 120 },
    ],
  },
  bag: {
    n: 'Satchel',
    o: [
      { id: 'ba-leather', n: 'Honey Leather', s: ['#bd8260', '#a56d51'], c: '#bd8260' },
      { id: 'ba-moss', n: 'Moss', s: ['#7f9a68', '#6a8257'], c: '#7f9a68' },
      { id: 'ba-berry', n: 'Berry', s: ['#b05a78', '#944a65'], c: '#b05a78', cost: 30 },
      { id: 'ba-night', n: 'Midnight', s: ['#565c9c', '#474c84'], c: '#565c9c', cost: 30 },
      { id: 'ba-gold', n: 'Marigold', s: ['#dda548', '#ba8a3c'], c: '#dda548', cost: 30 },
      { id: 'ba-cream', n: 'Moonmilk', s: ['#e6d8e0', '#c2b5be'], c: '#e6d8e0', cost: 40 },
    ],
  },
  glow: {
    n: 'Lantern glow',
    o: [
      {
        id: 'gl-warm',
        n: 'Warm Gold',
        s: ['#ffd98a', '#ffb45c'],
        l: { l: [1, 0.6, 0.27], g: '#ffb45c', c: '#ffe6a0' },
      },
      {
        id: 'gl-lavender',
        n: 'Moonlight Lavender',
        s: ['#ecdcff', '#b18cff'],
        l: { l: [0.68, 0.5, 1], g: '#b18cff', c: '#eadcff' },
        cost: 60,
      },
      {
        id: 'gl-mint',
        n: 'Mint Dew',
        s: ['#d8ffe9', '#6fe6b0'],
        l: { l: [0.4, 1, 0.68], g: '#6fe6b0', c: '#dcffec' },
        cost: 60,
      },
      {
        id: 'gl-peach',
        n: 'Firefly Peach',
        s: ['#ffe0cc', '#ff9a70'],
        l: { l: [1, 0.5, 0.34], g: '#ff9a70', c: '#ffdcc8' },
        cost: 60,
      },
    ],
  },
};

const COMPANIONS = [
  {
    id: 'dew-frog',
    name: 'Dew-Frog',
    desc: 'Hops along behind Luna.',
    modelKey: 'dewfrog',
    locked: true,
    cost: 250,
  },
  {
    id: 'pebble-beetle',
    name: 'Pebble-Beetle',
    desc: 'Small, steady and very loyal.',
    modelKey: 'beetle',
    locked: true,
    cost: 250,
  },
  {
    id: 'moth-sprite',
    name: 'Moth-Sprite',
    desc: 'Drifts beside the lantern light.',
    modelKey: 'moth',
    flies: 46,
    locked: true,
    cost: 250,
  },
];

// The garden everyone started with before the biomes were moved apart: [kind, x, y, turn, size]. Only old save codes use it
// prettier-ignore
const OLDSTD = [[1,160,215,0,100],[2,470,225,0,100],[3,640,262,0,100],[17,62,462,0,100],[17,103,462,0,100],[17,144,462,0,100],[17,185,462,0,100],[17,226,462,0,100],[17,267,462,0,100],[17,390,462,0,100],[17,431,462,0,100],[17,472,462,0,100],[16,160,322,0,100],[16,176,358,0,100],[16,204,391,0,100],[16,470,322,0,100],[16,466,360,0,100],[16,640,332,0,100],[16,638,372,0,100],[15,60,400,0,100],[15,560,350,0,100],[15,904,385,0,100],[15,1190,392,0,100],[15,1540,392,0,100],[15,-250,418,0,100],[15,-400,560,0,100],[15,330,1130,0,100],[15,1180,1150,0,100],[15,-90,-510,0,100],[15,960,-420,0,100],[15,1800,430,0,100],[15,2170,250,0,100],[15,1700,1140,0,100],[4,-63,32,45,112],[4,28,44,202.5,123],[4,120,43,270,91],[4,232,46,180,108],[4,334,19,67.5,95],[4,421,38,90,124],[4,521,30,90,96],[5,611,41,270,93],[5,713,29,202.5,118],[5,1003,27,135,107],[5,1101,39,135,104],[6,1191,37,315,123],[6,1296,22,0,115],[6,1411,36,292.5,120],[6,1488,20,225,90],[6,1603,34,135,102],[6,1692,21,337.5,93],[5,983,-86,0,97],[5,686,1121,0,105],[5,652,1225,270,94],[5,531,-58,157.5,119],[4,368,-53,0,110],[5,470,-108,337.5,122],[5,1202,-144,247.5,120],[6,1335,-155,202.5,101],[5,1222,1306,270,117],[6,1951,332,67.5,105],[6,1912,283,202.5,98],[4,192,1144,157.5,113],[4,273,1283,22.5,100],[5,605,-271,67.5,114],[5,618,-338,315,91],[6,1789,1048,247.5,111],[6,1640,1115,202.5,97],[4,-283,534,90,102],[6,1681,-84,270,109],[4,-16,-220,247.5,104],[4,132,-177,0,94],[4,91,-130,180,92],[6,2008,616,315,97],[6,1994,701,135,95],[4,-122,1134,22.5,118],[4,-197,1068,0,112],[4,-119,1065,67.5,99],[4,-48,1044,67.5,104],[5,1129,-372,202.5,97],[6,1457,1373,315,114],[6,1514,1427,45,98],[4,-427,288,45,110],[6,2014,134,112.5,94],[6,1941,21,337.5,107],[6,2045,73,270,108],[5,429,1466,112.5,123],[4,336,1423,247.5,105],[5,397,-530,225,103],[6,2067,1045,112.5,109],[6,2138,1023,45,90],[4,-362,857,337.5,122],[5,1153,1595,292.5,96],[5,1157,1669,22.5,107],[5,1203,1560,22.5,113],[4,-338,-194,90,104],[4,-266,-104,112.5,100],[6,2224,317,180,107],[6,2309,401,292.5,106],[6,2169,420,315,110],[4,0,1409,225,101],[5,751,-566,135,120],[5,877,-612,135,106],[5,851,-683,112.5,115],[6,1962,1302,22.5,115],[6,1854,1366,0,124],[4,-567,459,202.5,106],[5,654,1727,292.5,119],[5,697,1657,337.5,109],[5,585,1633,202.5,103],[5,569,1720,0,122],[6,2297,761,180,105],[4,-402,1189,315,90],[5,1360,-581,0,116],[5,1256,-619,90,95],[6,1420,1685,180,103],[6,1484,1642,67.5,124],[7,305,372,0,100],[8,560,506,0,100],[9,960,250,0,100],[10,1120,461,0,100],[11,800,300,0,100],[12,1330,300,0,100],[13,1146,312,0,100],[14,1590,330,337.5,100]];
