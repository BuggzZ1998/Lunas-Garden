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
  // where Sionann and Silk stand, until they have houses. They can move, and their owner goes along. See SPOTS
  marshspot: {
    n: 'Sionann’s waterside stool',
    f: [0, 0, 44, 22],
    s: [[0, -1, 38, 14]],
    h: 62,
    pr: 44,
    fix: 1,
  },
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
    n: 'Sionann’s Pondside Shack',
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
  // Act 2: see MIRE
  mirelamp0: { n: 'Old lantern', f: [0, 0, 18, 16], s: 11, h: 74, pr: 26, fix: 1 },
  mirelamp1: { n: 'Old lantern', f: [0, 0, 18, 16], s: 11, h: 74, pr: 26, fix: 1 },
  mirelamp2: { n: 'Old lantern', f: [0, 0, 18, 16], s: 11, h: 74, pr: 26, fix: 1 },
  marshlamp: { n: 'Marsh Lantern', f: [0, 0, 36, 32], s: 27, h: 150, pr: 46, fix: 1 },
  bakery: {
    n: 'Bramble’s bakery',
    f: [14, 5, 74, 38],
    s: [
      [-8, 0, 44, 24],
      [73, 14, 24, 18],
    ],
    h: 122,
    pr: 74,
    dx: 38, // Luna stands a little to the right, in front of Bramble
    fix: 1,
  },
  // Act 3: see PEAK
  peaklamp0: { n: 'Old lantern', f: [0, 0, 18, 16], s: 11, h: 74, pr: 26, fix: 1 },
  peaklamp1: { n: 'Old lantern', f: [0, 0, 18, 16], s: 11, h: 74, pr: 26, fix: 1 },
  peaklamp2: { n: 'Old lantern', f: [0, 0, 18, 16], s: 11, h: 74, pr: 26, fix: 1 },
  cavernlamp: { n: 'Cavern Lantern', f: [0, 0, 36, 32], s: 27, h: 150, pr: 46, fix: 1 },
  turtle: { n: 'Pebble', f: [2, 2, 54, 30], s: [[0, 0, 42, 22]], h: 96, pr: 50, fix: 1 },
  waystone0: { n: 'Meadow compass stone', f: [0, 0, 24, 20], s: 15, h: 44, pr: 28, fix: 1 },
  waystone1: { n: 'Marsh compass stone', f: [0, 0, 24, 20], s: 15, h: 44, pr: 28, fix: 1 },
  waystone2: { n: 'Cavern compass stone', f: [0, 0, 24, 20], s: 15, h: 44, pr: 28, fix: 1 },
  echochime: { n: 'Echo Chime', f: [0, 0, 20, 12], s: 8, h: 78, pr: 26, cost: 35 },
  signpost: { n: 'Wooden signpost', f: [0, 0, 20, 12], s: 7, h: 62, pr: 24, cost: 15 },
  maprug: { n: 'Map rug', f: [0, 0, 44, 30], h: 4, pr: 44, cost: 40 },
  cometlamp: { n: 'Comet lamp', f: [0, 0, 19, 17], s: 11, h: 92, pr: 26 },
  // Act 4: what everyone brings to the festival
  festbook: { n: 'Storyteller’s stand', f: [0, 0, 32, 22], s: 14, h: 66, pr: 36, cost: 60 },
  festbanner: {
    n: 'Moon banners',
    f: [0, 0, 76, 10],
    s: [
      [-66, 0, 6, 6],
      [66, 0, 6, 6],
    ],
    h: 96,
    pr: 78,
    cost: 60,
  },
  festdrums: { n: 'Lily drums', f: [0, 0, 40, 24], s: [[0, 0, 34, 16]], h: 44, pr: 42, cost: 60 },
  skystand: { n: 'Sky lantern stand', f: [0, 0, 40, 20], s: [[0, 0, 34, 10]], h: 86, pr: 44, fix: 1 },
  festtable: { n: 'Festival table', f: [0, 0, 46, 24], s: [[0, 0, 42, 18]], h: 60, pr: 48, cost: 60 },
  festfire: { n: 'Cozy bonfire', f: [0, 0, 58, 48], s: 20, h: 60, pr: 56, cost: 60 },
  // the clearing where Luna woke up
  firstflower: { n: 'First Flower', f: [0, 0, 24, 20], s: 12, h: 60, pr: 34, fix: 1 },
  // after the festival: see AFTER and GATESTONES
  moongate: { n: 'The Moon Gate', f: [0, 8, 116, 70], s: [[0, 2, 100, 50]], h: 178, pr: 96, fix: 1 },
  moonarch: { n: 'Little Moon Gate', f: [0, 1, 42, 24], s: [[0, 1, 36, 15]], h: 76, pr: 44, cost: 120 },
  moonstring: {
    n: 'Woven string lights',
    f: [0, 0, 80, 12],
    s: [
      [-70, 0, 9, 8],
      [70, 0, 9, 8],
    ],
    h: 94,
    pr: 78,
    cost: 90,
  },
  watchstand: { n: 'Pebble’s old watch', f: [0, 0, 18, 14], s: 9, h: 52, pr: 26, cost: 30 },
  // from Dawdle's mystery parcels, and nowhere else
  dw_teapot: { n: 'Sleepy teapot', f: [0, 0, 34, 21], s: [[0, 0, 24, 18]], h: 46, pr: 40, cost: 200 },
  dw_moonswing: {
    n: 'Moon swing',
    f: [0, 0, 46, 16],
    s: [
      [-38, 0, 8, 8],
      [38, 0, 8, 8],
    ],
    h: 94,
    pr: 58,
    cost: 200,
  },
  dw_globe: { n: 'Star globe', f: [0, 0, 21, 20], s: 18, h: 50, pr: 32, cost: 200 },
  dw_jelly: { n: 'Jellyfish lantern', f: [0, 0, 22, 20], s: 13, h: 74, pr: 40, cost: 200 },
  dw_whale: { n: 'Little sky whale', f: [0, 0, 30, 20], s: [[0, 0, 20, 11]], h: 68, pr: 42, cost: 200 },
  dw_books: { n: 'Tower of stories', f: [0, 0, 22, 17], s: 17, h: 78, pr: 42, cost: 200 },
  dw_carousel: { n: 'Tiny carousel', f: [0, 0, 34, 31], s: 30, h: 86, pr: 50, cost: 200 },
  dw_glasstree: { n: 'Glass tree', f: [0, 0, 24, 18], s: 9, h: 88, pr: 52, cost: 200 },
  dw_mousehouse: { n: 'Mouse house', f: [0, 0, 29, 25], s: 20, h: 62, pr: 38, cost: 200 },
  dw_dragon: { n: 'Napping dragon', f: [0, 0, 34, 27], s: [[0, 2, 27, 21]], h: 34, pr: 40, cost: 200 },
  dw_shell: { n: 'Seashell lamp', f: [0, 0, 26, 19], s: [[2, 0, 20, 13]], h: 48, pr: 34, cost: 200 },
  dw_cloud: { n: 'Cloud to sit on', f: [0, 0, 36, 22], s: [[0, -3, 30, 14]], h: 40, pr: 40, cost: 200 },
  dw_puff: { n: 'Giant wish flower', f: [0, 0, 18, 15], s: 6, h: 82, pr: 44, cost: 200 },
  dw_piano: { n: 'Mushroom piano', f: [0, 4, 31, 30], s: [[0, 0, 29, 14]], h: 66, pr: 42, cost: 200 },
  roadlamp: { n: 'Road lamp', f: [6, 0, 16, 7], s: [[0, 0, 5, 5]], h: 80, pr: 24, cost: 90 },
  clayoven: {
    n: 'Garden bread oven',
    f: [0, 2, 30, 27],
    s: [[0, 0, 24, 20]],
    h: 62,
    pr: 42,
    cost: 90,
    bp: 'bram',
  },
  // from the prize stall in the market. See PRIZES
  pz_wispjar: { n: 'Jar of wisps', f: [0, 0, 14, 14], s: 10, h: 44, pr: 26, cost: 60 },
  pz_cairn: { n: 'Skipping-stone tower', f: [0, 0, 16, 14], s: 11, h: 42, pr: 26, cost: 60 },
  pz_pinwheel: { n: 'Pinwheel', f: [0, 0, 12, 10], s: 5, h: 72, pr: 28, cost: 60 },
  pz_toyboat: { n: 'Toy boat pond', f: [0, 0, 26, 21], s: [[0, 0, 22, 17]], h: 44, pr: 32, cost: 60 },
  pz_pipplush: { n: 'Giant plush Pip', f: [0, 0, 22, 19], s: [[0, 0, 15, 12]], h: 54, pr: 32, cost: 60 },
  pz_kite: { n: 'Moon kite', f: [0, 0, 12, 10], s: 7, h: 126, pr: 48, cost: 60 },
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

// the same for Act 2. These arrive once the Marsh is open, and Bramble a little later, in the meadow
const MIRE = {
  mirelamp0: [1180, 640],
  mirelamp1: [1330, -120],
  mirelamp2: [1560, 1130],
  marshlamp: [1420, 860],
  bakery: [-60, 250],
};

// and for Act 3, once the Cavern is open. A compass stone arrives when Pebble has woken it
const PEAK = {
  peaklamp0: [2320, 860],
  peaklamp1: [2500, -160],
  peaklamp2: [2980, 700],
  cavernlamp: [2640, 900],
  turtle: [2260, 330],
  waystone0: [560, 400],
  waystone1: [1300, 340],
  waystone2: [2420, 330],
};

// Act 4: only its name is used here. It goes next to the Great Lantern
const STAND = { skystand: [160, 600] };

// the middle of the clearing where Luna wakes up. It is hidden in the forest, west of the meadow
const CLEAR = { x: -1860, y: 480 };

// the way from there to the meadow: [across, down, half its width]. The last one is just inside the tree line.
// Nothing in the game ever tells the player where this is
const SECRET = [
  [-1860, 480, 90],
  [-1690, 600, 74],
  [-1540, 700, 62],
  [-1380, 690, 58],
  [-1250, 790, 62],
  [-1150, 935, 66],
  [-1010, 1005, 54],
  [-870, 955, 40],
  [-720, 935, 44],
];

// this arrives after the festival
const AFTER = { moongate: [3170, 1480] };

const PLACES = { ...GLADE, ...MIRE, ...PEAK, ...STAND, ...AFTER, firstflower: [CLEAR.x, CLEAR.y] };

const GLOWS = {
  firstflower: [0, 30, 6, 230, [0.72, 0.8, 1]],
  moongate: [0, 40, 96, 190, [0.5, 0.56, 0.72]],
  dw_moonswing: [0, 38, 8, 190, [1, 0.88, 0.6]],
  dw_globe: [0, 30, 16, 170, [0.8, 0.88, 1]],
  dw_jelly: [0, 50, 10, 170, [0.78, 0.68, 1]],
  dw_whale: [0, 46, 12, 190, [0.66, 0.8, 1]],
  dw_books: [10, 66, 6, 190, [1, 0.76, 0.44]],
  dw_carousel: [0, 50, 20, 160, [1, 0.82, 0.58]],
  dw_glasstree: [0, 56, 16, 150, [0.76, 0.85, 1]],
  dw_mousehouse: [0, 20, 22, 170, [1, 0.8, 0.52]],
  dw_shell: [8, 26, 18, 160, [1, 0.8, 0.68]],
  dw_cloud: [0, 18, 16, 150, [0.86, 0.82, 1]],
  dw_puff: [0, 60, 6, 150, [0.93, 0.88, 1]],
  dw_piano: [0, 48, 12, 150, [0.88, 0.74, 1]],
  roadlamp: [19, 54, 8, 170, [1, 0.76, 0.46]],
  clayoven: [0, 18, 24, 190, [1, 0.62, 0.34]],
  pz_wispjar: [0, 22, 8, 160, [0.86, 1, 0.74]],
  pz_cairn: [0, 36, 4, 110, [0.62, 0.9, 1]],
  pz_kite: [16, 90, 8, 150, [1, 0.88, 0.6]],
  moonarch: [0, 34, 12, 150, [0.76, 0.84, 1]],
  moonstring: [0, 54, 16, 230, [1, 0.8, 0.66]],
  festbook: [10, 44, 14, 120, [1, 0.74, 0.42]],
  skystand: [0, 44, 16, 180, [0.55, 0.38, 0.22]],
  festfire: [0, 26, 6, 280, [0.75, 0.45, 0.2]],
  peaklamp0: [0, 52, 14, 230, [0.8, 0.66, 1]],
  peaklamp1: [0, 52, 14, 230, [0.8, 0.66, 1]],
  peaklamp2: [0, 52, 14, 230, [0.8, 0.66, 1]],
  cavernlamp: [0, 96, 30, 420, [0.76, 0.6, 1]],
  turtle: [0, 50, 30, 210, [1, 0.76, 0.44]],
  waystone0: [0, 24, 14, 150, [1, 0.8, 0.46]],
  waystone1: [0, 24, 14, 150, [0.5, 1, 0.8]],
  waystone2: [0, 24, 14, 150, [0.8, 0.66, 1]],
  echochime: [0, 48, 12, 90, [0.26, 0.33, 0.42]],
  cometlamp: [0, 64, 14, 260, [0.66, 0.9, 1]],
  mirelamp0: [0, 52, 14, 230, [0.6, 1, 0.8]],
  mirelamp1: [0, 52, 14, 230, [0.6, 1, 0.8]],
  mirelamp2: [0, 52, 14, 230, [0.6, 1, 0.8]],
  marshlamp: [0, 96, 30, 420, [0.55, 1, 0.8]],
  bakery: [-24, 34, 34, 230, [1, 0.64, 0.32]],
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

// the reasons for which Luna can call the moon, and what is said while it comes
const MOONCALLS = ['marsh', 'cavern', 'flame', 'beacon', 'owl', 'pond', 'silk', 'first', 'gate'],
  CALL_SAY = [
    'Luna holds her lantern up as high as she can, and asks.',
    'The Full Moon comes. It is almost as if it had been waiting to be asked.',
    'The Full Moon comes, a little quicker this time.',
    'The Full Moon is up. Harvest in all three areas before the night is over!',
    'The Full Moon is up! Pick your moon crop as soon as it is ripe.',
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
  fly: { n: 'Pip', t: 'The Glow Bug Guide', p: 760 },
  marsh: { n: 'Sionann', t: 'The Pond Keeper', p: 250 },
  silk: { n: 'Silk', t: 'The Lantern Weaver', p: 590 },
  bram: { n: 'Bramble', t: 'The Midnight Baker', p: 205 },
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
    ['happy', 'Easy, now. Slow down a moment. Good water never hurries, and it always gets there.'],
    ['proud', 'Glowcaps like wet feet and good company. So do I.'],
    [
      'wink',
      'Each pond has two beds, side by side. Plant one of each, and let them gossip. That is how hybrids start.',
    ],
    [
      'wow',
      'Dew Nights are my favourite. Everything grows a little faster, and nobody asks me to carry the can.',
    ],
    ['sleepy', 'I once floated so still that a lily tried to grow on my hat. I let it. It suits me.'],
    ['happy', 'A Dew-Frog home near your beds keeps them watered all night. They make very good neighbours.'],
  ],
  silk: [
    ['happy', 'Every lantern is a small promise that somebody will come home.'],
    ['wink', 'Moonshards grow back, you know. Leave them a while, and the crystal remembers its shape.'],
    ['proud', 'This shawl has nine hundred threads. Each one was moonlight once. It tickled.'],
    ['wow', 'Starlight Oil makes your lantern reach further, for good. Ask the alchemy table nicely.'],
    ['sleepy', 'I weave best when the cavern hums. Shh. There. Did you hear it?'],
    ['happy', 'If you roam far from home, rest by anything that glows. Light likes to share.'],
  ],
  bram: [
    ['happy', 'Flour on the paws, that’s how you know it’s good.'],
    ['proud', 'I bake at midnight. It is always midnight. I am very rarely late.'],
    ['wink', 'That cat has been sitting on my warm bricks again. I pretend that I haven’t noticed.'],
    ['happy', 'Eat up, dear. You can’t hold a lantern on an empty tummy.'],
    ['proud', 'My gran said that every village starts with a light, and then a smell of bread.'],
    ['sleepy', 'The trick with dough is to leave it alone. I find that is the trick with most people.'],
    [
      'wow',
      'A Fisher’s Pie makes every crop grow twice as fast. I don’t know why. I don’t like to ask the fish.',
    ],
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
      { t: 'talk', a: 5, n: 1, r: 14 },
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
    'Chat with Sionann',
    () => S.jr.chat[3] >= 1,
    'When the light went out, the pond kept a little of it at the bottom. I sat beside it every night, so it would not be lonely. Then you came over the bridge with a lantern.',
  ],
  [
    'marsh',
    'Slow water',
    'Chat with Sionann 4 times',
    () => S.jr.chat[3] >= 4,
    'I have been asked to hurry four times in my life. I am still thinking about the first one.',
  ],
  [
    'marsh',
    'What the reeds say',
    'Finish Sionann’s story',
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
  [
    'bram',
    'The first loaf',
    'Chat with Bramble',
    () => S.jr.chat[5] >= 1,
    'I was six. It was flat, and black underneath, and you could have mended a roof with it. Gran ate two slices, and asked if there was any more.',
  ],
  [
    'bram',
    'A light in the window',
    'Chat with Bramble 4 times',
    () => S.jr.chat[5] >= 4,
    'When everything went dark, I kept the oven going. Not for bread. There was nobody to eat it. I only thought that if somebody was out there, they might like to know that I was in here.',
  ],
  [
    'bram',
    'Burnt on purpose',
    'Eat 5 of Bramble’s treats',
    () => S.mire.treats >= 5,
    'Nimbus likes the burnt ones. He has never said so. I have never said that I know. Every batch, one of them gets left in a little too long.',
  ],
  [
    'bram',
    'Three small apprentices',
    'Open the Bakehouse',
    () => S.mill.s > 3,
    'They turned up with one teaspoon between them, and asked if there was any work. I said no. Then I saw how they had polished the spoon.',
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

const PEAK_COST = [160, 8]; // Glow Dust, and Starcrystals from the basket. It takes a Comet Core too

const JETTY_COST = [60, 6], // Glow Dust, and Glowcaps from the basket
  MIRE_COST = [120, 3]; // Glow Dust, and pieces of Lantern Glass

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
    line: 'The mist has swallowed the whole valley, Luna, and nobody else is coming to clear it. But light can be grown! You have done it once already. Let us wake the meadow first.',
    gift: 40,
    // part: a new part of the act begins with this step
    steps: [
      {
        part: 'Waking up',
        t: 'Wake the garden: plant 4 beds',
        h: 'Hold Space and walk along the beds. On a phone, drag your finger across them.',
        p: () => [Math.max(S.sc.plant, S.jr.h[0]), 4],
      },
      {
        t: 'Harvest all 4 Moonflowers',
        h: 'Hold Space and walk past them when they glow. One after the other makes a combo!',
        p: () => [S.jr.h[0], 4],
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
        h: 'Hoots sells a different moon seed each night. Plant one, and then you can ask for the Full Moon at the Wishing Well.',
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
    line: 'Hoo! The meadow glows again, and the mist by the old Waylight looks thinner tonight. My grandmother grew flowers on the water beyond it. And I am almost certain that somebody is still over there.',
    gift: 80,
    steps: [
      {
        part: 'Into the mist',
        t: 'Clear the mist to the Marsh',
        h: 'Take 60 Glow Dust and 4 Moonflower seeds to the Waylight.',
        p: () => [S.unlockedZones.marsh ? 1 : 0, 1],
        at: 'gate1',
      },
      {
        t: 'Find out who is humming',
        h: 'Follow the arrow over the bridge. Somebody lives beside the marsh pond.',
        p: () => [S.met[0], 1],
        at: 'marsh',
      },
      {
        t: 'Harvest 3 Glowcaps',
        h: 'Glowcaps grow in the Marsh. Hoots and Sionann both have seeds.',
        p: () => [S.jr.h[1], 3],
      },
      {
        t: 'Relight the 3 old lanterns of the marsh',
        h: 'Follow the arrow and press E. Glowing plants fill your own lantern up again.',
        p: () => [S.mire.lit.reduce((a, b) => a + b, 0), 3],
        at: 'mirelamp',
      },
      {
        part: 'The quiet pond',
        t: 'Find Sionann’s lost watering can',
        h: 'Talk to Sionann first. She last saw it by the Mirror Pond, in the south.',
        p: () => [S.quest[3] ? 1 : 0, 1],
        at: 'can',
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
        t: 'Mend the old jetty',
        h:
          'It is at the Mirror Pond, in the south of the marsh. It needs ' +
          JETTY_COST[0] +
          ' Glow Dust, and ' +
          JETTY_COST[1] +
          ' Glowcaps from your basket.',
        p: () => [S.mire.jetty, 1],
        at: 'jetty',
      },
      {
        t: 'Catch a Moonfin',
        h: 'Cast from the jetty, wait for the float to dip, then press E, click or tap.',
        p: () => [S.mire.fish.moonfin, 1],
        at: 'jetty',
      },
      {
        part: 'Mixing light',
        t: 'Ask Sionann how to mix light',
        h: 'She has been growing things on the water for a very long time.',
        p: () => [S.mire.lesson, 1],
        at: 'marsh',
      },
      {
        t: 'Discover your first hybrid',
        h: 'Grow a Moonflower and a Glowcap side by side on a pond, and keep trying.',
        p: () => [S.hyb.some((n) => n) ? 1 : 0, 1],
        at: 'pondsite',
      },
      {
        t: 'Try something from Bramble’s bakery',
        h: 'Something smells wonderful, back in the meadow.',
        p: () => [S.mire.treats, 1],
        at: 'bakery',
      },
      {
        t: 'Visit the Giant Glowcaps with Pip',
        h: 'They are far in the north of the marsh. Pip has been looking that way all night.',
        p: () => [S.found.includes('giantcaps') ? 1 : 0, 1],
        at: 'caps',
      },
      {
        part: 'The pond sings',
        t: 'Catch Old Whiskers',
        h: 'The oldest fish in the marsh. He only comes up for somebody patient.',
        p: () => [S.mire.fish.whisker, 1],
        at: 'jetty',
      },
      {
        t: 'Bring Sionann a hybrid plant',
        h: 'Any hybrid from your basket will do. She wants to float it on the pond.',
        p: () => [S.mire.gift, 1],
        at: 'marsh',
      },
      {
        t: 'Light the Marsh Lantern under a Full Moon',
        h:
          'It needs ' +
          MIRE_COST[0] +
          ' Glow Dust, and ' +
          MIRE_COST[1] +
          ' pieces of Lantern Glass from the fishing pond. When you have them, Luna can ask the moon to come.',
        p: () => [S.mire.lamp, 1],
        at: 'marshlamp',
      },
    ],
  },
  {
    n: 'The Shattered Cavern',
    who: 'cat',
    line: 'I need a better view. For research. An Observatory wants Moonshards, and those only grow in the Cavern, on the far side of the ridge. Off you go. I will supervise.',
    gift: 120,
    steps: [
      {
        part: 'Behind the ridge',
        t: 'Clear the mist to the Cavern',
        h: 'Take 150 Glow Dust and 4 Glowcap seeds to the second Waylight.',
        p: () => [S.unlockedZones.cavern ? 1 : 0, 1],
        at: 'gate2',
      },
      {
        t: 'Follow the soft light between the crystals',
        h: 'Somebody is weaving over there.',
        p: () => [S.met[1], 1],
        at: 'silk',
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
        t: 'Relight the 3 old lanterns of the cavern',
        h: 'Follow the arrow and press E. Glowing plants fill your own lantern up again.',
        p: () => [S.peak.lit.reduce((a, b) => a + b, 0), 3],
        at: 'peaklamp',
      },
      {
        part: 'Nine hundred threads',
        t: 'Find Silk’s lost spool',
        h: 'Talk to Silk first. It rolled off towards the Moonstone Circle, up north.',
        p: () => [S.quest[4] ? 1 : 0, 1],
        at: 'spool',
      },
      {
        t: 'Hang an Echo Chime, and walk past it',
        h: 'Silk has given you one. It is waiting in Build Mode, on the Cavern page. Press B.',
        p: () => [S.peak.heard, 1],
      },
      {
        t: 'Wake 2 compass stones with Pebble',
        h: 'Someone slow and friendly has set up shop in the cavern.',
        p: () => [S.peak.own.reduce((a, b) => a + b, 0), 2],
        at: 'turtle',
      },
      {
        part: 'The Observatory',
        t: 'Help Nimbus build the Observatory',
        h: 'It needs 350 Glow Dust and 6 Moonshards.',
        p: () => [S.up[2], 1],
        at: 'cat',
      },
      {
        t: 'Look up',
        h: 'Talk to Nimbus on the roof, and choose “Look at the sky”.',
        p: () => [S.peak.looked, 1],
        at: 'sky',
      },
      {
        t: 'Join the stars of a constellation',
        h: 'Hold down on a star, and draw along the faint lines to the next one.',
        p: () => [S.peak.stars.length, 1],
        at: 'sky',
      },
      {
        t: 'Take Pip to the Starlight Spire',
        h: 'It is the tallest crystal in the valley, far in the east. He keeps looking at it.',
        p: () => [S.found.includes('spire') ? 1 : 0, 1],
        at: 'spire',
      },
      {
        part: 'The sky remembers',
        t: 'Find 3 constellations',
        h: 'Each one gives you a small blessing. The sky gives one blessing each night.',
        p: () => [S.peak.stars.length, 3],
        at: 'sky',
      },
      {
        t: 'Follow the fallen comet',
        h: 'Something just fell out of the sky! Follow the shimmering trail.',
        p: () => [S.peak.comets, 1],
        at: 'comet',
      },
      {
        t: 'Harvest 12 Starcrystals',
        h: 'Their light will wake the last of the big lanterns.',
        p: () => [S.jr.h[2], 12],
      },
      {
        t: 'Light the Cavern Lantern under a Full Moon',
        h:
          'It needs ' +
          PEAK_COST[0] +
          ' Glow Dust, ' +
          PEAK_COST[1] +
          ' Starcrystals from your basket, and the Comet Core. When you have them, Luna can ask the moon to come.',
        p: () => [S.peak.lamp, 1],
        at: 'cavernlamp',
      },
    ],
  },
  {
    n: 'The Starlight Festival',
    who: 'fly',
    line: 'Three lanterns lit, Luna! There is only the big one left. In the old days, the whole valley came to light it together. So... shall we ask everyone?',
    gift: 300,
    steps: [
      {
        part: 'The invitation',
        t: 'Build the frame of the Grand Beacon',
        h: 'It needs 200 Glow Dust and 12 Moonshards.',
        p: () => [S.beacon[0], 1],
        at: 'beacon',
      },
      {
        t: 'Write 6 invitations at the Dream Postbox',
        h: 'Moonflower petals make the best paper. You need 6 Moonflowers in your basket.',
        p: () => [S.star.ink, 1],
        at: 'postbox',
      },
      {
        t: 'Deliver the invitations',
        h: 'To Hoots, Nimbus, Bramble, Sionann, Silk and Pebble. The compass stones make it a short walk.',
        p: () => [S.star.inv.reduce((a, b) => a + b, 0), 6],
        at: 'invite',
      },
      {
        part: 'Everybody brings something',
        t: 'Help your friends get ready',
        h: 'Everyone wants to bring something, and everyone is missing something. Talk to them to see what.',
        p: () => [S.star.fav.reduce((a, b) => a + b, 0), 6],
        at: 'favour',
      },
      {
        t: 'Catch 5 things for the festival supper',
        h: 'Anything from the fishing pond will do. Bramble says that he can cook a boot.',
        p: () => [S.star.supper, 5],
        at: 'jetty',
      },
      {
        t: 'Send up a sky lantern with a wish',
        h: 'Silk’s lantern stand is next to the Great Lantern.',
        p: () => [S.star.wish >= 0 ? 1 : 0, 1],
        at: 'skystand',
      },
      {
        part: 'The heart of the lantern',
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
        t: 'Find 6 constellations',
        h: 'Hoots says that the sky has to agree. Four new shapes have come out for the festival.',
        p: () => [S.peak.stars.length, 6],
        at: 'sky',
      },
      {
        t: 'Carry an ember from each of the three big lanterns',
        h: 'Your little lantern can hold one at a time. Take it to the Great Lantern.',
        p: () => [S.star.ember.reduce((a, b) => a + b, 0), 3],
        at: 'ember',
      },
      {
        part: 'The longest night',
        t: 'Fill your own lantern to the brim',
        h: 'The embers are in, but nothing is catching. Rest by some glowing plants, or at home.',
        p: () => [S.star.gave || S.lan >= 95 ? 1 : 0, 1],
      },
      {
        t: 'Give the Great Lantern your own light',
        h: 'It is a big thing to give. Go to the Great Lantern when you are ready.',
        p: () => [S.star.gave, 1],
        at: 'beacon',
      },
      {
        t: 'Light the Grand Beacon under a Full Moon',
        h: 'Everyone is waiting for you at the Great Lantern. Luna can ask the moon to come.',
        p: () => [S.fest, 1],
        at: 'beacon',
      },
    ],
  },
];

// the words over the opening scene: when (seconds), who, words. After them Luna wakes up in the clearing
const INTRO = [
  [0.8, '', 'They say that some valleys have a sun.'],
  [4.8, '', 'This one never has. Here, it has always been night.'],
  [9.4, '', 'So the people here learned to grow their light.'],
];

/* The clearing in the mist, where every new garden begins. Its place is CLEAR.
   PRO_SAY: what Pip says at each part of it. {move} and {act} become the right words for a keyboard or a touch screen */
const PRO_SAY = {
  hello: [
    'Oh! Oh my. Somebody else is awake!',
    'I am Pip. I thought that I was the only light left out here.',
    'And you have a lantern. It is ever so small... but it is lit! Come on, let’s find the way out.',
  ],
  move: 'Can you come over here to me? {move}',
  seed: 'Look, a Moonflower seed! It has been waiting for somebody. Go up to the soil, and {act} to plant it.',
  grow: 'Now stay close to it. A little light helps it to grow.',
  bloom:
    'Look at that! And look at your lantern! It is bright again. That is how it works here. We grow our light. {act} to pick it.',
  second: 'You woke another one up! Pick that one too.',
  keep: 'I will plant one right here. This place has been dark for such a long time.',
  path: 'The mist is opening! This way. The others are not far.',
  lantern: 'This is the Great Lantern. It used to keep all of this mist away. Then, one night, it went out.',
  end: 'The flowers closed, and the little lights gave up, one by one. But not yours. Shall we wake them all up?',
};

/* ===== Wandering Travelers =====
   They arrive, ask for one small thing, leave a present, and move on. S.travelers remembers each one by its key.
   n: name, t: what they are, hi: the first words of each visit, ask: the favour, done: when it is finished, bye: what they say as they leave.
   Where and when they come is decided by tvWhen in game.js */
const TRAVELERS = {
  mapmaker: {
    n: 'Saffron',
    t: 'The Wandering Mapmaker',
    here: 'A fox with a very large map has stopped by. Follow the arrow to say hello!',
    hi: [
      'Oh, splendid, somebody local! I am Saffron. I draw maps, or the first half of them. Something always catches my eye, and off I go. Would you help me with the second half?',
      'Me again! New season, new map. The hills have hardly moved at all. Shall we?',
    ],
    ask: 'Visit these places before the night is over, so that the light matches. Or stand near any one of them and open Photo Mode. I can draw the rest from a good picture.',
    done: 'Look at that! Edges and everything. I have never had edges before.',
    bye: 'Right. Over the next hill, then. There is always a next hill!',
    late: 'The moon has moved on, so Saffron starts a clean page. No hurry at all.',
  },
  minstrel: {
    n: 'Fennel',
    t: 'The Traveling Minstrel',
    here: 'Somebody is playing a fiddle by the fire. Follow the arrow to listen!',
    hi: [
      'Good evening! Fennel, at your service, and this is my fiddle. We are both a little flat. I need something true to tune to. Do you know the sound of an Echo Chime?',
      'I heard about your festival from three valleys away, so I turned straight round! I have a dance with no beat. Would you play the lily drums for me?',
    ],
    ask: 'Listen first, and then play it back to me.',
    done: 'That is it! That is the one! I have been looking for that note since spring.',
    bye: 'I will leave the tune with you. It likes company. Good night, and good nights!',
  },
  cloudwatcher: {
    n: 'Wisp',
    t: 'The Cloud-Watcher',
    here: 'Somebody is sitting very still, looking up at the falling stars. Follow the arrow to see who it is!',
    hi: [
      'Shh. Sit, sit. You are just in time. I am Wisp. I follow the falling stars, and I have never once been early.',
      'You again! Good. Two people see twice as much sky. That is only mathematics.',
    ],
    ask: 'I would love to hold one. Just one Star Fragment, for a moment. Or stay here, and we will count three together.',
    done: 'There. Did you see? They are not falling at all. They are only coming to visit.',
    bye: 'The wind has changed, so I must go where it goes. Look up now and then. I will be under the same one.',
  },
};

const CHART_SWATCH = 5, // the map rug colours that Saffron leaves behind, by their place in SWATCHES
  NIGHT_WALK = 240; // seconds to visit every place on the chart

// how many steps each story has. Reaching the last one means that it is finished
const ARC_END = { bake: 3, string: 3, oldmap: 4, choir: 2 };

/* ===== Side stories that bring two or three neighbours together =====
   S.arcs remembers how far each one is. n: its name, who: who begins it, hi: how it begins, and every other line in order */
const ARCS = {
  bake: {
    n: 'The Great Bake-Off',
    who: 'bakery',
    hi: 'Can you keep a secret, dear? I want to bake a Full-Moon Tart. A proper one, as round as the real thing, to surprise everybody. My gran made one once. People still whisper about it. I need two things, and I can’t leave the oven.',
    need: 'Glowcap spice from Hoots, and something secret that only grows in the Mirror Pond. Sionann will know.',
    owl: 'Spice? For a tart? It must be rare Glowcap spice, or I will not be associated with it. Bring me six Glowcaps. I shall grind them myself. With supervision. Also mine.',
    owlDone:
      'There. Finer than stardust, and a good deal harder to get out of feathers. Tell him not to sneeze.',
    marsh:
      'For a tart? Ah. He means silver pondmint. It grows at the bottom of the Mirror Pond, and it only comes up if you are patient. Cast a line, little lamp. It will find you.',
    ready: 'You have both! Oh, my whiskers. Wash your paws, dear. We are baking.',
    oven: 'Take each tray out when the light is in the golden part. Three good trays, and we have a tart.',
    pale: [
      'Still a bit pale, that one. I’ll eat it, don’t you worry.',
      'Not quite. Warm in the middle, though. Like me.',
    ],
    good: ['Oh, that’s golden, that is!', 'Would you look at that!', 'Perfect! That’s the one!'],
    scene: [
      [1.5, 'bram', 'Everybody? It’s only a tart. Well. It’s the tart.'],
      [7.5, 'owl', 'I supplied the spice. I would like that to be known. I supplied the spice.'],
      [13.5, 'marsh', 'It is glowing. I have never eaten anything that looked back at me.'],
      [19.5, 'cat', 'I will judge it. Fairly. Somebody cut me a large slice, so that I can be fair.'],
      [25.5, 'silk', 'It tastes like the first night after a long rain! How did you do that?'],
      [31.5, 'fly', 'Can we have a secret every week?'],
      [36.5, 'bram', 'My gran would have liked you lot.'],
    ],
  },
  string: {
    n: 'The Lantern-String Project',
    who: 'silk',
    hi: 'I have had an idea, and it is rather a long one! A glowing string, all the way from here to the Moonlit Meadow, so that nobody has to walk in the dark. I have begun to weave it. But both halves must match, like wings, and I have been looking at it for too long.',
    loom: 'Tap the empty threads until the right side is a mirror of the left.',
    woven:
      'Oh, it is symmetrical! It nearly flew off by itself. Now it needs something to hang from. Would you ask Nimbus? He is good at posts. He is very worried about posts.',
    cat: 'You want to hang that between two posts? In this wind? It would be in the next valley by breakfast. Bring me 3 bundles of good wood and 3 river stones. They are lying about between the Marsh and the Cavern. I will do the worrying.',
    done: 'Anchored. Tested. I sat on it. It will hold in any weather, and it looks acceptable. Tell Silk that I said acceptable.',
    thanks: 'Hundreds of little lights, and not one of them alone. The first one is for you, Luna.',
  },
  oldmap: {
    n: 'The Old Map',
    who: 'turtle',
    hi: 'I was mending my oldest map... and I found a line that I do not remember drawing. A quiet trail... that used to loop around the western edge. The trees closed over it, long ago. It does not go anywhere now. I would ask my watch when I drew it. But I lost my watch... by the oldest tree in the meadow.',
    found: 'A pocket-watch. It is warm, and it has stopped. Or perhaps it is only waiting.',
    fly: 'Oh. That is a nice watch. It is ever so quiet, isn’t it? ... No. I don’t know any trail. I don’t. Can we look at something else now?',
    back: 'He said that? ... Hm. He did not ask what was on the map. Most people ask. ... Then I shall leave that corner empty. Some pages are kinder... when they are not finished. Keep the watch, Luna. It likes you.',
  },
  choir: {
    n: 'The Nocturnal Choir',
    who: 'marsh',
    hi: 'Listen to that. Three Dew-Frogs, and three different songs. They used to sing together, but each of them remembers it a little differently. I have hung four chimes around the pond here. Let them sing it to you, and then tap the chimes in the same order. They will hear it. They only need reminding.',
    wrong: [
      'The frogs look at each other. That was not quite it. Listen once more.',
      'Ribbit? They would like to try that again.',
    ],
    half: 'They heard it! Now the whole song.',
    done: 'The Dew-Frogs are singing together! You can hear them all over the valley now.',
    thanks: 'There. The same song, all at once. The water has been waiting for that. So have I.',
  },
};

// where the wood and the river stones lie, and where Pebble lost his watch: [model, across, down]
const PICKS = [
    ['windlog', 690, 800],
    ['windlog', 1240, 1010],
    ['windlog', 1930, 250],
    ['riverstone', 800, 130],
    ['riverstone', 1540, 820],
    ['riverstone', 2080, 930],
  ],
  WATCHAT = [-430, -170],
  CHOIRAT = [
    [-235, 20],
    [-120, 165],
    [120, 165],
    [235, 20],
  ], // the four chimes, seen from the marsh pond
  SPICE = 6; // Glowcaps for the spice

// everybody who can speak in a scene
const VOICES = { ...CAST, bram: { n: 'Bramble', p: 205 }, snail: { n: 'Dawdle', p: 128 } };

/* ===== The Riverside Market, and the Snail Caravan =====
   It stands on the strip of wild land by the river, where nothing can be built. S.market.s is how far it has come:
   0 old stones, 1 pulling up the weeds, 2 mending the stall, 3 Silk's tiles are open, 4 the bell has rung and Dawdle is here, 5 the Night Market */
const MARKET = {
  x: 722,
  y: 640,
  weeds: [
    [-52, 68],
    [46, 84],
    [-14, -44],
    [66, 4],
    [-84, 12],
  ],
  stall: { dust: 60, crops: [[0, 8]] }, // to mend the stall: Glow Dust, and Moonflowers to dye the cloth
  ring: 250, // Glow Dust to mend the fountain, in Act 4. It takes the bell too
  night: {
    dust: 2000,
    crops: [
      [0, 10],
      [1, 10],
      [2, 10],
    ],
  }, // for the Night Market, after the festival
  // a parcel costs base, and step more for each rare find so far. full: once all of them are found
  price: { base: 150, step: 60, full: 600 },
  stock: [3, 5], // how many parcels he brings each night, before and after the Night Market opens
  cloth: [
    { n: 'Rose', c: ['#f3a6bd', '#fff0dc'] },
    { n: 'River', c: ['#7fbcc4', '#f4fbff'] },
    { n: 'Honey', c: ['#f0bf6e', '#fff6df'] },
    { n: 'Plum', c: ['#a78ac6', '#f6ecff'] },
  ],
  early:
    'Old stones, under a lot of leaves. Somebody cut a little star into this one. I wonder what it was for.',
  hi: 'Cobbles, a dry fountain, and a stall with no roof. This was a market! People must have come from everywhere. It only needs somebody to start.',
  weed: 'Roots, leaves, and one very surprised beetle. Pull up every tangle, and see what is underneath.',
  clear:
    'The old sign says it all, without a single word. A snail, a star, and a heart. Silk would love this stall. It needs cloth, and somebody to dye it.',
  mended:
    'Oh! It has corners! I can hang things from corners! I am going to put out my tiles, and nobody may stop me.',
  later:
    'The fountain is still dry, and the bell is gone from its frame. That can wait. The market grows along with the story.',
  bell: 'There is a frame for a bell, but no bell. Hoots says that it rolled down the hill one winter, and into the Mirror Pond. It may still be down there, for anybody with a fishing rod.',
  found: 'The bell fits its frame exactly. Mend the fountain, give it one good ring, and see who hears it.',
  open: 'The fountain is full, and the bell has been polished twice. There is always something new under that shell.',
  nightly:
    'Hoots has an idea. A market is good. A Night Market, with every light lit, would be better. Everybody will want supper, of course.',
  full: 'Lights from one end to the other, and somebody is always laughing. It is hard to remember the weeds.',
  // Silk at her stall
  tiles: [
    'Two and two! That is all it is. Two and two, until everything has a friend.',
    'I painted them myself. The moth is the best one. I am not biased.',
    'No hurry. The tiles are not going anywhere. I glued the table down.',
  ],
  // Dawdle
  first: 'Good evening. I heard a bell. It was a while ago, I expect. I set off at once.',
  snail: [
    'Every parcel is a surprise. I wrapped them so long ago that they surprise me, too.',
    'I have been nearly everywhere. Slowly, so I remember all of it.',
    'People ask what is inside. Something good. I don’t carry anything else. It would be a waste of a shell.',
    'Take your time. I always do.',
  ],
  sold: 'That is all for tonight. I will have unpacked some more by the time the moon changes.',
  all: 'You have one of everything I ever found. Nobody has managed that before. Shall we start on a second village?',
  // the friends who have moved on, and came back for the market
  chat: {
    mapmaker: [
      'I put this square on the map. I drew it twice, because I liked it.',
      'I came for one pencil. I have bought nine.',
    ],
    minstrel: [
      'A market needs a tune. This one wrote itself.',
      'Dawdle claps on the slow beats. It is very restful.',
    ],
    cloudwatcher: [
      'There is a cloud above us that looks exactly like a snail. He is pretending not to notice.',
      'I like it here. Everybody looks up.',
    ],
  },
  arrive: [
    [1, null, 'The bell rings, all the way down the river...'],
    [6, 'owl', 'Did anybody hear that? Something heavy. Something in no hurry whatsoever.'],
    [12, 'fly', 'It’s a house! A house is coming! With a hat on!'],
    [18, 'snail', 'Good evening. I heard a bell. It was a while ago, I expect. I set off at once.'],
    [24, 'cat', 'He has parked across two spaces. I will allow it.'],
    [29, 'silk', 'PARCELS! Oh, he has parcels. Look at the little bows!'],
    [34, 'snail', 'One each, if you like. I never know what is in them either.'],
  ],
  lights: [
    [1, null, 'One string of lights, and then another, and another...'],
    [6, 'bram', 'Supper’s out! There’s plenty. There’s always plenty.'],
    [12, 'owl', 'Customers. At night. In a queue! I may need to sit down.'],
    [18, 'marsh', 'You can see it from the pond, you know. All of it, upside down. The fish are delighted.'],
    [24, 'snail', 'I have seen a great many markets. I believe I will stay at this one.'],
    [30, 'fly', 'It used to be so dark here. Do you remember? I don’t, hardly.'],
  ],
  find: {
    dw_teapot: 'It is never empty. Nobody has ever filled it, either.',
    dw_moonswing: 'The moon said it could spare a slice.',
    dw_globe: 'Look closely. That is somebody’s whole evening.',
    dw_jelly: 'It floated out of the sea one night, and liked the view.',
    dw_whale: 'Only a small one. The big ones don’t fit in parcels.',
    dw_books: 'Every one of them ends well. I have checked.',
    dw_carousel: 'Snails are the best thing to ride. You see so much more.',
    dw_glasstree: 'It sings a little, when the wind is kind.',
    dw_mousehouse: 'The tenants are no trouble at all. They asked for a garden.',
    dw_dragon: 'Please don’t wake him. He is having the one about the biscuits.',
    dw_shell: 'Hold your ear to it. That is the sea, saying goodnight.',
    dw_cloud: 'It rains stars, but only very small ones.',
    dw_puff: 'One wish for every seed. Take your time.',
    dw_piano: 'It knows four songs, and it is learning a fifth.',
  },
  // the pictures on Silk's tiles
  pics: [
    'crop0',
    'moth',
    'moonshard',
    'dewfrog',
    'fish_moonfin',
    'crop2',
    'hat_witch',
    'beetle',
    'crop5',
    'parcel',
  ],
};

/* ===== Silk's Lantern Road =====
   Old lamp posts along the main path, from the cottage to the far end of the cavern. S.road.s is how far it has come:
   0 not looked at, 1 straightening the posts in the meadow, 2 the meadow is lit, 3 catching moth silk in the marsh,
   4 weaving it, 5 the marsh is lit, 6 carrying the flame through the cavern, 7 every lamp is lit.
   x: where each lamp would like to stand. It steps aside if something is in the way. parts: how many lamps each biome has */
const ROAD = {
  parts: [6, 9, 9],
  // the marsh part ends just before the mist that hides the cavern in Act 3
  x: [
    205, 390, 510, 620, 740, 850, 1165, 1275, 1385, 1495, 1605, 1715, 1825, 1935, 2045, 2230, 2418, 2606,
    2794, 2982, 3170, 3358, 3546, 3734,
  ],
  // the tune Silk's grandmother used to hum. One note for each lamp, in the order Luna walks past them
  tune: [5, 7, 8, 9, 8, 7, 6, 7, 5, 4, 5, 6, 7, 8, 9, 10, 9, 8, 7, 6, 7, 6, 4, 5],
  shades: [
    { n: 'Paper Moon', t: 'Round, and a little bit proud of it.' },
    { n: 'Sleeping Moth', t: 'Wrapped up warm, with the wings left out.' },
    { n: 'Shy Flower', t: 'It looks at its feet, and lights the path.' },
    { n: 'Small Star', t: 'For anybody who is too short to reach a real one.' },
  ],
  cost: [
    { dust: 80, crops: [[0, 6]] }, // shades for the meadow
    { dust: 160, crops: [[1, 6]] }, // and for the marsh
    { dust: 320, crops: [[2, 6]] }, // oil for the cavern
  ],
  gift: 600, // Glow Dust, when every lamp is lit
  hum: 80, // Moon Coins, the first time Luna walks the whole road in one go
  early:
    'A lamp post, leaning on nothing at all. There are more of them, all along the path. None of them are lit.',
  hi: 'A lamp post, leaning on nothing at all. There are more, all along the path, as far as you can see. Somebody has carved a little moth into the wood. They only need a good push, and something to hang on them.',
  push: 'Give every post a good push, until it stands up straight. Then it gets its new shade.',
  wait: [
    'The meadow is lit, from the cottage to the river. On the other side, the road is still dark. Whoever carved the moths would know what to do about that.',
    'The marsh is lit, and it smells faintly of lavender. The road goes on over the ridge, into the cavern. That part belongs to the last chapter.',
  ],
  silk1:
    'Oh. Oh! That is my grandmother’s moth! She lit these. Every evening, one by one, so that nobody had to walk home in the dark. She wove the lights herself, out of silk. I know how! I watched her! We only need some silk. It blows about over this path, and it does not like to be caught.',
  catch:
    'Nine loose threads, please! They drift across the path. Walk right into them. They will pretend that they don’t want to come.',
  weave: 'That is all of it! Now we weave. Grandmother never lifted the thread, not once. Shall we try?',
  woven: [
    'That is a kite! It wants to go up. Three lamps done!',
    'A cottage! Look, it even has a roof. Three more!',
    'It is her. That is exactly her moth. Oh, I am going to need a moment.',
  ],
  flame1:
    'This is how she did the last part. She took one flame, and carried it from lamp to lamp. Only one. She said that lights like to be introduced. But there is a draught in the cavern, and it is very rude.',
  flame:
    'Take a flame from the last lamp that is lit. Carry it to the next one. Wait for the wind to pass, and then go! If it goes out, nothing is lost. The last lamp you lit will give you another.',
  full: 'Every lamp is lit, from your own front door to the end of the cavern. Your lantern fills up as you walk, and if you keep going, the road hums.',
  done: [
    'Nobody has to walk home in the dark. She would be so pleased. She would pretend not to be.',
    'I walked it twice last night. I did not need to go anywhere.',
    'If you walk it without stopping, it hums. All of it. I checked.',
  ],
  hummed: 'That was the whole tune! That was how she hummed it! Here. She would want you to have these.',
  shapes: [
    {
      n: 'The kite',
      p: [
        [50, 6],
        [84, 46],
        [50, 94],
        [16, 46],
      ],
      l: [
        [0, 1],
        [1, 2],
        [2, 3],
        [3, 0],
        [0, 2],
      ],
    },
    {
      n: 'The cottage',
      p: [
        [20, 92],
        [80, 92],
        [80, 42],
        [20, 42],
        [50, 8],
      ],
      l: [
        [0, 1],
        [1, 2],
        [2, 3],
        [3, 0],
        [0, 2],
        [1, 3],
        [3, 4],
        [4, 2],
      ],
    },
    {
      n: 'Her moth',
      p: [
        [50, 32],
        [50, 58],
        [50, 88],
        [10, 24],
        [20, 84],
        [90, 24],
        [80, 84],
        [34, 6],
        [66, 6],
      ],
      l: [
        [0, 1],
        [1, 2],
        [0, 3],
        [3, 1],
        [1, 4],
        [4, 2],
        [0, 5],
        [5, 1],
        [1, 6],
        [6, 2],
        [0, 7],
        [7, 8],
        [8, 0],
      ],
    },
  ],
  scene: [
    [1, null, 'The last lamp takes the flame...'],
    [5, 'silk', 'Wait. Listen. Grandmother used to hum when she did this part. All the way home.'],
    [14, 'silk', 'That one always flickered. She said that it was only shy.'],
    [24, 'silk', 'Over the river now. Nearly there...'],
    [33, null, '...and home again.'],
    [37, 'owl', 'I flew over it. One line of light, from end to end. I had something in my eye.'],
    [43, 'cat', 'I have measured it. It is perfectly straight, apart from the bends.'],
    [
      48,
      'marsh',
      'The fish have been looking up at it all evening. They think it is a very tidy sort of sky.',
    ],
    [54, 'silk', 'That was her tune. I had forgotten the middle. I had forgotten that I knew it.'],
    [60, 'fly', 'Now nobody has to walk home in the dark. Not even me, and I glow!'],
  ],
};
/* ===== Bramble's Bakehouse =====
   An old watermill on the far bank of the river, just below the main bridge. S.mill.s is how far it has come:
   0 not looked at, 1 leading the water back to the wheel, 2 asking the neighbours for the baking tins, 3 ready for opening night, 4 open */
const MILL = {
  y: 770, // how far down the river. It stands 148 steps from the middle of the water
  cost: { dust: 90, crops: [] }, // new stones for the channel
  roof: { dust: 240, crops: [[1, 8]] }, // a new roof, once the tins are back
  open: {
    dust: 420,
    crops: [
      [0, 8],
      [1, 8],
      [2, 4],
    ],
  }, // everything for opening night, in Act 4
  gift: 500,
  longer: 1.5, // once it is open, Bramble's treats last this much longer
  roofs: ['Raspberry', 'River Slate', 'Plum', 'Meadow Moss'],
  grid: [5, 4], // the channel puzzle: across, down
  early: 'A watermill, fast asleep. The wheel is stuck, and something small has been nibbling the door.',
  hi: 'My gran’s mill! I thought that it had fallen in the river years ago. Oh, there was flour in the air from morning to night. Well. Night to night. If that wheel ever turned again, dear, I could bake for everybody.',
  water:
    'The river has found another way round. Turn the stones in the channel, until the water runs all the way to the wheel.',
  turned:
    'Listen to that! That’s the sound of breakfast! Now, Gran’s five best baking tins. She lent them to the neighbours. In forty years nobody has given one back. Would you ask?',
  tins: 'Five tins, and five neighbours. Ask nicely. They may have got used to them.',
  ready:
    'All five! And only one of them has been slept in. Now she wants a roof, and a lick of paint. You choose the colour, dear. I’d only pick brown.',
  later:
    'It’s ready, and so are we. But an opening night wants a proper reason. Let’s wait for the festival. It won’t be long now.',
  opens:
    'The whole valley’s coming. I’ve ironed my hat. All we need is a bit of everything that glows, and somebody quick on their feet to carry the plates.',
  open4: [
    'Sit anywhere, dear. They all wobble a bit. That’s charm.',
    'The mice have asked for a day off. I said, what’s a day? They had to think about that.',
    'Everything lasts longer when it’s baked slowly. I read that on a loaf.',
  ],
  // who has a tin, and what it has been used for
  ask: {
    owl: 'A baking tin? Hoo. I have been keeping my change in it. I did wonder why it had a recipe for shortbread on the bottom.',
    cat: 'That is my bed. ... It was a round bed. ... Very well. But I want the first bun. And I want it warm.',
    silk: 'Oh! It makes the loveliest sound when it rains moonlight! I hung it up. I will just untie it. And this bit. And that bit.',
    marsh:
      'A frog lives in it. She says that she was thinking of moving anyway. Here. I have given it a rinse.',
    turtle: 'I borrowed it... to carry soup. I am still on my way home... with the soup.',
  },
  arrive: [
    [1, null, 'The door opens, and the whole riverbank smells of warm bread...'],
    [6, 'bram', 'Well, don’t stand there letting the warm out! In! In! There’s plenty!'],
    [12, 'owl', 'I have paid for one bun. I would like it noted that I was given three.'],
    [18, 'cat', 'The chimney is warm. I have moved in. This is not a discussion.'],
    [24, 'silk', 'There are MICE! In HATS! Nobody told me about the hats!'],
    [
      30,
      'marsh',
      'You can hear the wheel from the pond, you know. It keeps time. The frogs have started to rely on it.',
    ],
    [36, 'fly', 'Bramble, why are you crying? Is it the onions?'],
    [41, 'bram', 'There aren’t any onions, little one. It’s only that there are so many of you.'],
  ],
};

/* ===== Sionann's Boathouse =====
   S.boat.s: 0 not looked at, 1 catching the planks that float past, 2 patching the hull, 3 afloat, 4 the logs in the north are cleared */
const BOAT = {
  y: 120, // where the boathouse stands
  planks: 5,
  cost: { dust: 60, crops: [[1, 5]] }, // pitch and rope
  paint: ['Pond Blue', 'Rosehip', 'Twilight', 'Honey'],
  gift: 400, // Glow Dust, once the whole river is open
  // the landings, from north to south. side: which bank, s: how far the boathouse has to be, mill: only once the Bakehouse is open
  stops: [
    { k: 'north', n: 'North Landing', y: -470, side: 1, s: 4 },
    { k: 'boat', n: 'The Boathouse', y: 120, side: 1, s: 3 },
    { k: 'market', n: 'Market Landing', y: 540, side: -1, s: 3 },
    { k: 'mill', n: 'Bakehouse Landing', y: 900, side: 1, s: 3, mill: 1 },
    { k: 'south', n: 'South Landing', y: 1180, side: 1, s: 3 },
  ],
  jam: -215, // where the logs lie
  early:
    'A little shed, with a boat for a roof. Another boat is lying on the bank, upside down. There is a hole in it the shape of a surprise.',
  hi: 'You found her. That is the Drowsy Duck. She was never fast, but she always got there. The planks went floating off when she tipped over, and they have been going round and round the river ever since. If you caught a few, we could mend her.',
  plank: 'Five planks, drifting along with the water. Walk beside the river, and pull them out as they pass.',
  got: 'That is the last of them. Good, wet, honest planks. Now we only have to find out which one goes where. Come and sit with me by the boat.',
  patch:
    'There are five gaps. Every gap has one plank that fits it. They may need turning around a bit. So do I, some mornings.',
  done: 'Look at her! Not a drip. Well. One drip. She has to have something to talk about. What colour shall we paint her?',
  afloat: 'The Drowsy Duck is ready when you are. Hop in, and mind the wet bit. Where to?',
  jammed:
    'There is a pile of logs in the river, up in the north. It is not in any hurry to leave. I think we had better ask it, one log at a time.',
  logs: 'They are all leaning on each other. Take one that has nothing on top of it, or the whole heap will only settle down again.',
  free: 'There they go. Nobody ever says thank you to a log. Thank you, logs. Now we can row all the way, from the top of the river to the bottom.',
  duck: ['Heads down!', 'Mind your leaf!', 'Duck! No, not you, Duck.', 'And... breathe in.'],
  // what she talks about on the way. Each one is a short conversation, and she starts again once all of them have been told
  talk: [
    [
      'My mother taught me to row. She said, don’t fight the river. It has been here longer, and it has more friends.',
      'I only fell in twice. The second time was on purpose.',
    ],
    [
      'Do you see how the lights stretch out on the water? I used to think that they were trying to reach us.',
      'I still think so, really.',
    ],
    [
      'Everything that is lost comes down the river in the end. Hats. Boots. Me, once.',
      'It was a very good hat.',
    ],
    [
      'It was so quiet here, before you lit the lanterns. I talked to the boat. The boat is a good listener.',
      'You are better. You nod.',
    ],
    [
      'The frogs wave, you know. You have to wave back, or they sulk.',
      'That one is sulking about something else.',
    ],
    [
      'Put your hand in the water. Go on. It is never as cold as you think.',
      '... It is a bit cold. But you are glad that you did it.',
    ],
    ['Somebody asked me once where the river goes. I said, past.', 'They wrote it down. I don’t know why.'],
    ['I like this bit. Nothing happens in it at all.', '... There. Wasn’t that nice?'],
  ],
  drift: [
    'No hurry, then. We will go all the way down, and let the river do the work.',
    'Listen. That is the whole valley, having supper.',
    'I used to do this by myself. It is the same river. It is much better now.',
  ],
  first: [
    [1, null, 'The Drowsy Duck slides into the water, and floats...'],
    [6, 'marsh', 'There now. She remembers.'],
    [11, 'fly', 'Does it go fast? Can it go fast? Can I steer?'],
    [16, 'marsh', 'No, no, and we will see.'],
    [21, 'owl', 'A boat called the Duck, rowed by an otter. I am an owl, and even I am confused.'],
    [27, 'marsh', 'Any time that you would like to go somewhere, or nowhere, come and find me by the water.'],
  ],
};

/* ===== Little games out in the valley, and Button's prize stall in the market =====
   Every game pays in Star Tickets, for the first few goes each night. PRIZES: what Button has, and how many tickets he wants */
const GAMES = {
  paid: 3, // how many goes each night pay tickets
  jar: { t: 30, need: [6, 11, 17], x: -260, y: 1590 }, // seconds, and how many wisps for 1, 2 and 3 tickets. It stands by the Lantern Grove
  skip: { need: [3, 5, 8] },
  tag: { t: 25, n: 3, tix: 3 },
  stall: [150, 30], // where the stall stands, from the middle of the market
  hog: [
    'Zzz... Hm? Oh! Prizes! Yes. I am awake. I have been awake the whole time.',
    'I count them every night. It sends me straight to sleep.',
    'My name is Button. I have a button. That is how we remember.',
    'No pushing. It is only you, I know, but there may be a queue later.',
  ],
  none: 'You need Star Tickets for these. Skip a stone at the Mirror Pond. Catch wisps in the Lantern Grove. Or ask Pip for a game of tag. I would show you, but I have only just sat down.',
};
const PRIZES = [
  { k: 'pz_pinwheel', c: 6 },
  { k: 'pz_cairn', c: 8 },
  { k: 'pz_wispjar', c: 10 },
  { k: 'pz_toyboat', c: 14 },
  { k: 'pz_pipplush', c: 18 },
  { k: 'pz_kite', c: 24 },
];

/* ===== Rain and snow =====
   Mostly for the look of it. Rain helps the plants along only a little: a Dew-Frog does much more */
const WEATHER = {
  grow: 1.06,
  chance: [0.16, 0.14, 0.2, 0.3], // each new moon phase, in spring, summer, autumn and winter
  rest: 3, // at least this many phases without any, after it stops
  say: {
    rain: [
      'It has started to rain. The plants look pleased.',
      'The rain has stopped. Everything is shining.',
    ],
    snow: ['It is snowing! Look up!', 'The snow has stopped. How quiet it is.'],
  },
};
// things that hang between two posts may reach over water, as long as both posts stand on the ground: how far out each post is
const HANGS = { garland: 70, arch: 48, silkline: 56, festbanner: 66, moonstring: 70, crystalarch: 46 };
// what the switch for random turning in Build Mode is for, besides everything in Greenery
const SPINS = ['stone', 'glowstone', 'gempath', 'stool', 'shroomring', 'flowers', 'bush'];

/* ===== The Moon Gate, after the festival. GATE_COST: Glow Dust to light it =====
   GATESTONES: where the missing stones lie, near a landmark. n: once it is found, t: the clue */
const GATE_COST = 1500,
  GATESTONES = [
    {
      at: [-430, 90],
      n: 'The sleepy stone',
      t: 'One rolled away to the oldest tree in the meadow, and fell asleep there.',
    },
    { at: [700, -440], n: 'The shy stone', t: 'One is hiding where the mushrooms are taller than houses.' },
    {
      at: [1010, 1330],
      n: 'The patient stone',
      t: 'One likes to listen to the fishing floats, down in the south.',
    },
    {
      at: [1990, -520],
      n: 'The proud stone',
      t: 'One is standing beside a ring of much taller stones, hoping that nobody notices.',
    },
  ],
  GATE_FLOWERS = ['Moonflower', 'Rose', 'Glowcap', 'Honey'],
  GATE_SAY = {
    drawing:
      'I have read this book a hundred times, and never seen this page! A great round gate, in a glade among the pines. Grandmother wrote one word under it. ‘Listen.’ It must be in the far corner, where the mist has just lifted. Will you go and look?',
    1: '',
    2: 'Just like the drawing, only broken. Half of the ring has fallen, and the ivy has been here for a very long time. What is left looks a little like a crescent moon.',
    3: 'Four stones are still missing. They must have rolled away, long ago.',
    4: 'The ring is whole. There are four carvings in it, one for each moon, and every one of them is asleep.',
    5: 'All four carvings are awake. The stones are humming, very quietly. It needs a lot of light, and a Full Moon.',
    6: 'Moonlight rests inside the ring, and a little of it spills out over the grass.',
    quiet:
      'Moonlight rests inside the ring. It is not pointing at anything just now. It will find something new tomorrow night.',
    all: 'Moonlight rests inside the ring. It has found everything that was lost. Now it just likes the company.',
    last: 'You have found them all. There is a drawing on the back of the map: a little gate, for a garden. It is in Build Mode now.',
    near: [
      'Ooh. Luna, we are close. I can feel it!',
      'Warm. Warmer. Look down by the grass!',
      'Something is glowing over there. Shall we look?',
    ],
  },
  // what everyone says when it is lit
  GATE_LIT = [
    [1.5, 'owl', 'It is exactly like the drawing. She even got the shadows right.'],
    [8, 'cat', 'I have no notes. Please write that down. It will not happen again.'],
    [14, 'marsh', 'Look at the light on the grass. It knows where it is going.'],
    [20, 'silk', 'It is pointing at something! Oh, I do think that it wants to show us!'],
    [26.5, null, 'Pip does not say anything. He is looking through the gate.'],
    [32, 'fly', 'Hm? Oh! Sorry. I was... What were we doing?'],
  ];

/* Keepsakes from the old village, in the order they are found. z: the area each one is hidden in, n: its name, t: its story.
   Each has its own little model, keep0 to keep11, in models.js */
const KEEPS = [
  {
    z: 2,
    n: 'A tiny tin lantern',
    t: 'Every child in the old village was given one. There was only one rule. Light it for somebody else.',
  },
  {
    z: 1,
    n: 'A child’s drawing',
    t: 'Three people, holding hands beside a big round gate. On the back it says, ‘Us, waving at the moon. It was a good night for it.’',
  },
  {
    z: 0,
    n: 'A brass key',
    t: 'The label says ‘Front door’. There was never a lock on it. Somebody just liked keys.',
  },
  { z: 1, n: 'A wooden flute', t: 'It only plays one note. It is a very good one.' },
  {
    z: 0,
    n: 'A teacup for two',
    t: 'Two names are painted underneath. They shared it, and took turns to be late.',
  },
  {
    z: 2,
    n: 'A left mitten',
    t: 'There is a note in the cuff. ‘No need to make the other one. You hold that hand.’',
  },
  {
    z: 0,
    n: 'The supper bell',
    t: 'It rang every night, and the whole village came to the same table. Nobody ever ate alone.',
  },
  {
    z: 1,
    n: 'A pressed Moonflower',
    t: '‘The last one before the lights went out,’ says the page. ‘I kept it, so that we would remember the colour.’',
  },
  {
    z: 1,
    n: 'A little boat',
    t: 'The sail is a love letter. It got as far as the first bend in the river. She found it anyway.',
  },
  {
    z: 2,
    n: 'Round spectacles',
    t: 'There is a feather caught in the hinge. Hoots looked at them for a long time, and then he had something in his eye.',
  },
  {
    z: 0,
    n: 'A paper crown',
    t: 'From the very first Starlight Festival. It did not quite fit anybody, so everybody had a turn.',
  },
  {
    z: 2,
    n: 'A map of the village',
    t: 'Every house is on it, and every light. In the corner, in small writing: ‘If you have found this, then somebody lit the lanterns again. Thank you.’',
  },
];

/* Pip's tips. Each one is shown once, when its moment comes, and can be read again in the Journal.
   n: its name there, on: when it is time, t: the words. Saves remember them by id, so an id is never renamed */
const TIPS = [
  {
    id: 'boat',
    n: 'The upside-down boat',
    on: () => !!S.met[0] && !S.boat.s && S.road.s > 1,
    t: 'There is an upside-down boat on the other side of the river, just above the bridge! Sionann might know whose it is.',
  },
  {
    id: 'mill',
    n: 'The sleeping mill',
    on: () => S.act > 2 && !S.mill.s && S.boat.s > 0,
    t: 'Did you see the old mill by the river? Bramble goes very quiet when he looks at it. Bramble is never quiet!',
  },
  {
    id: 'games',
    n: 'Star Tickets',
    on: () => S.market.s > 2 && !S.play.seen,
    t: 'There is a hedgehog asleep in the market, with a whole shelf of prizes! He wants Star Tickets. I know a game. Ask me!',
  },
  {
    id: 'road',
    n: 'Old lamp posts',
    on: () => S.act > 1 && S.glade.lit[0] && !S.road.s,
    t: 'Have you seen the old lamp posts along the path? They are all asleep! Have a look at the one by the cottage.',
  },
  {
    id: 'market',
    n: 'Old stones',
    on: () => marketOpen() && !S.market.s,
    t: 'There are old stones by the river, just below the bridge. I always wondered what they were for!',
  },
  {
    id: 'tasks',
    n: 'Nightly Tasks',
    on: () => S.stall && S.storyStep > 4,
    t: 'The board by the path has small jobs each night. They pay in Glow Dust and coins!',
  },
  {
    id: 'build',
    n: 'Build Mode',
    on: () => S.act === 1 && S.storyStep === 7,
    t: 'Press B, or the hammer, to move things about. Moving is free, and nothing can break!',
  },
  {
    id: 'shovel',
    n: 'The Shovel',
    on: () => S.sc.build > 1,
    t: 'There is a Shovel in Build Mode too. It paints paths and grass, and even water!',
  },
  {
    id: 'moon',
    n: 'Moon crops',
    on: () => S.act === 1 && S.storyStep === 14,
    t: 'Moon crops wait for you once they are ripe. Pick them under a Full Moon for double dust!',
  },
  {
    id: 'mix',
    n: 'Hybrids',
    on: () => S.act === 2 && S.pond && S.storyStep > 6,
    t: 'Two different plants, side by side on the water? Sionann knows all about that. Ask her!',
  },
  {
    id: 'fish',
    n: 'Fishing',
    on: () => S.mire.jetty,
    t: 'Wait for the float to dip, then press E or tap. If you miss, the fish will not mind!',
  },
  {
    id: 'alchemy',
    n: 'Lantern Alchemy',
    on: () => S.act > 1 && S.basket[0] > 3 && S.basket[1] > 1,
    t: 'Your basket is filling up. The alchemy table can turn plants into elixirs and gifts!',
  },
  {
    id: 'critters',
    n: 'Spirit Critters',
    on: () => S.objs.some((o) => o.k in CRITTERS),
    t: 'Your critter only looks after the beds nearby, so put its home close to your plants.',
  },
  {
    id: 'glass',
    n: 'The greenhouse',
    on: () => S.glassSeen,
    t: 'Any seed will grow in here, and all of the beds are close enough to make hybrids!',
  },
  {
    id: 'chimes',
    n: 'Echo Chimes',
    on: () => S.peak.heard > 0,
    t: 'Every chime has its own note. Hang a few in a row, and your walk plays a tune!',
  },
  {
    id: 'stones',
    n: 'Compass stones',
    on: () => S.peak.own.filter((q) => q).length > 1,
    t: 'Step on one compass stone, and step off another one, all the way across the valley!',
  },
  {
    id: 'sky',
    n: 'The night sky',
    on: () => S.up[2],
    t: 'The sky gives one blessing each night. Ask Nimbus to look up with you!',
  },
  {
    id: 'callmoon',
    n: 'Calling the moon',
    on: () => firstMoon(),
    t: 'Your moon crop is growing! If you would like the Full Moon sooner, ask for it at the Wishing Well.',
  },
  {
    id: 'keepsakes',
    n: 'The Moon Gate',
    on: () => S.mg.s > 5 && !!S.mg.at && S.mg.kp < 2,
    t: 'The gate points to one small thing each night. Stand close to see which way, and then just walk!',
  },
  {
    id: 'sides',
    n: 'Valley stories',
    on: () => sideList().length > 0,
    t: 'Somebody has a little story for you! They are all on the Task Board, with a button that shows the way.',
  },
];

// what everyone says when the Meadow Lantern is lit
const MEADOW_LIT = [
  [1.5, 'owl', 'Hoo! Look at it. I can see every blade of grass. I can see my own feet!'],
  [7, 'cat', 'It is warm. I approve. I will be sleeping next to it, and you may all visit me.'],
  [13, 'fly', 'You did that, Luna! One flower at a time.'],
  [18.5, 'fly', 'And look, over there. The mist is thinner. There is somebody’s light on the other side.'],
];

// what everyone says when the Marsh Lantern is lit and the pond begins to sing
const MARSH_LIT = [
  [1.5, 'marsh', 'Shh now. Listen.'],
  [
    6,
    'marsh',
    'There. That low note is the bottom of the pond. The high one is the lilies. They have not sung since the light went out.',
  ],
  [13, 'owl', 'My grandmother used to hum this. I never knew where she had learned it.'],
  [19, 'cat', 'I do not cry. I am simply near water.'],
  [24, 'fly', 'Luna, look, over the ridge! Something is glittering behind the mist!'],
];

// what everyone says when the Cavern Lantern is lit
const CAVERN_LIT = [
  [1.5, 'silk', 'Oh, listen! The crystals are passing it along, one to the next, all the way up!'],
  [8, 'owl', 'Three great lanterns. My grandmother only ever saw them in drawings.'],
  [14, 'cat', 'The view is now acceptable. More than acceptable. Do not quote me.'],
  [20, 'fly', 'There is only one left, Luna. The big one. The first one.'],
  [26, 'fly', 'I think that I remember what it looked like. Isn’t that strange?'],
];

/* The night sky. x: where it hangs, from 0 to 3200 across. p: its stars, in a box of about 400. e: which ones are joined.
   art: the model that appears behind it, b: its blessing (see BLESS), t: the words when it is found, act: the earliest act.
   Saves remember them by id, so an id is never renamed */
const CONST = [
  {
    id: 'lantern',
    n: 'The Little Lantern',
    x: 420,
    y: 330,
    art: 'oldlamp0',
    b: 'glow',
    p: [
      [200, 10],
      [130, 95],
      [270, 95],
      [115, 280],
      [285, 280],
    ],
    e: [
      [0, 1],
      [0, 2],
      [1, 2],
      [1, 3],
      [2, 4],
      [3, 4],
    ],
    t: 'They say that somebody hung it there first, and everyone else copied.',
  },
  {
    id: 'cat',
    n: 'The Sleeping Cat',
    x: 880,
    y: 420,
    art: 'cat',
    b: 'coins',
    p: [
      [55, 205],
      [40, 120],
      [90, 150],
      [140, 110],
      [155, 185],
      [260, 150],
      [345, 225],
      [280, 295],
      [120, 295],
    ],
    e: [
      [0, 1],
      [1, 2],
      [2, 3],
      [3, 4],
      [4, 5],
      [5, 6],
      [6, 7],
      [7, 8],
      [8, 0],
    ],
    t: 'Nimbus says that it is a distant relative. It has not moved in nine hundred years. He is very proud.',
  },
  {
    id: 'fish',
    n: 'The Moonfin',
    x: 1330,
    y: 320,
    art: 'fish_moonfin',
    b: 'swift',
    p: [
      [35, 125],
      [35, 255],
      [105, 190],
      [200, 115],
      [310, 145],
      [365, 195],
      [310, 245],
      [200, 272],
    ],
    e: [
      [0, 2],
      [2, 1],
      [2, 3],
      [3, 4],
      [4, 5],
      [5, 6],
      [6, 7],
      [7, 2],
    ],
    t: 'It swims across the sky once a year, and nobody has ever caught it. Nobody has tried.',
  },
  {
    id: 'owl',
    n: 'The Night Reader',
    x: 1780,
    y: 430,
    art: 'owl',
    b: 'seeds',
    p: [
      [105, 40],
      [150, 95],
      [250, 95],
      [295, 40],
      [315, 185],
      [260, 315],
      [140, 315],
      [85, 185],
    ],
    e: [
      [0, 1],
      [1, 2],
      [2, 3],
      [3, 4],
      [4, 5],
      [5, 6],
      [6, 7],
      [7, 0],
    ],
    t: 'Hoots’ grandmother drew this one in the margin of every book she owned.',
  },
  {
    id: 'frog',
    n: 'The Patient Otter',
    x: 2200,
    y: 330,
    art: 'marsh',
    b: 'dew',
    act: 4,
    p: [
      [85, 115],
      [140, 65],
      [180, 120],
      [240, 120],
      [280, 65],
      [335, 115],
      [355, 235],
      [210, 305],
      [65, 235],
    ],
    e: [
      [0, 1],
      [1, 2],
      [2, 3],
      [3, 4],
      [4, 5],
      [5, 6],
      [6, 7],
      [7, 8],
      [8, 0],
    ],
    t: 'This one has been about to dive since the sky was new. Any night now.',
  },
  {
    id: 'moth',
    n: 'The Weaver',
    x: 2620,
    y: 430,
    art: 'silk',
    b: 'spark',
    act: 4,
    p: [
      [200, 180],
      [90, 55],
      [35, 170],
      [110, 255],
      [200, 335],
      [290, 255],
      [365, 170],
      [310, 55],
    ],
    e: [
      [0, 1],
      [1, 2],
      [2, 3],
      [3, 0],
      [0, 7],
      [7, 6],
      [6, 5],
      [5, 0],
      [0, 4],
    ],
    t: 'Silk learned to weave by following her threads. She still looks up when she drops a stitch.',
  },
  {
    id: 'turtle',
    n: 'The Long Walk',
    x: 3000,
    y: 320,
    art: 'turtle',
    b: 'seeds',
    act: 4,
    p: [
      [35, 265],
      [95, 165],
      [195, 115],
      [295, 160],
      [340, 235],
      [390, 190],
      [415, 245],
      [345, 295],
      [120, 295],
    ],
    e: [
      [0, 1],
      [1, 2],
      [2, 3],
      [3, 4],
      [4, 5],
      [5, 6],
      [6, 7],
      [7, 8],
      [8, 0],
    ],
    t: 'Pebble uses it to find his way home. It is always a little further on.',
  },
  {
    id: 'spark',
    n: 'The One Without a Name',
    x: 640,
    y: 650,
    art: 'fly',
    b: 'glow',
    act: 4,
    p: [
      [200, 60],
      [228, 150],
      [320, 180],
      [228, 210],
      [200, 300],
      [172, 210],
      [80, 180],
      [172, 150],
    ],
    e: [
      [0, 1],
      [1, 2],
      [2, 3],
      [3, 4],
      [4, 5],
      [5, 6],
      [6, 7],
      [7, 0],
    ],
    t: 'It is not in any of the books. Pip looked at it for a long time, and did not say anything.',
  },
];

const BLESS = {
  glow: 'Your lantern will stay bright for 4 minutes.',
  coins: 'You found 20 Moon Coins in your satchel.',
  swift: 'Luna feels light on her feet for 3 minutes.',
  seeds: 'Three rare seeds have drifted down for you.',
  dew: 'Every crop grows twice as fast for 2 minutes.',
  spark: 'Every plant you pick tonight gives 2 more Glow Dust.',
};

const PEBBLE = [
  'Oh... hello there. I am Pebble. I am drawing a map... of everywhere. I began it... some time ago.',
  'No hurry. The path... is not going anywhere. I have checked.',
  'I measured your meadow... in turtle steps. It came to... quite a lot.',
  'These stones remember each other. Wake two of them... and you can step from one to the other.',
  'I met a snail once. Terribly fast. We lost touch.',
];

/* What lives in the fishing pond. w: how often it bites, and what it brings: dust, coins, or a few seeds */
const FISH = {
  moonfin: { n: 'Moonfin', w: 34, dust: 8, t: 'Its tail is shaped like a new moon.' },
  gill: { n: 'Glowgill', w: 28, dust: 5, t: 'Small, bright, and very surprised.' },
  glass: {
    n: 'Lantern Glass',
    w: 16,
    coins: 4,
    t: 'A smooth piece of an old lantern. Good for making a new one.',
  },
  bottle: {
    n: 'Lost Seed Bottle',
    w: 14,
    seeds: 3,
    t: 'Somebody put seeds in here to keep them safe. Thank you, somebody.',
  },
  boot: {
    n: 'A left boot',
    w: 8,
    coins: 2,
    t: 'Sionann says that the right one lives here too. They are not on speaking terms.',
  },
  whisker: {
    n: 'Old Whiskers',
    w: 0,
    dust: 30,
    t: 'He looks at you for a long time. Then he winks, and slips back into the water.',
  },
};

// what Bramble bakes. crops: from the basket, fish: from the pond, k: what it does, for how many seconds
const TREATS = [
  {
    k: 'tart',
    n: 'Moonberry Tart',
    crops: [[1, 2]],
    dust: 6,
    s: 120,
    d: 'Luna walks a good bit faster for 2 minutes',
  },
  {
    k: 'bun',
    n: 'Lantern Bun',
    crops: [[0, 3]],
    dust: 4,
    s: 120,
    d: 'Your lantern stays bright for 2 minutes',
  },
  {
    k: 'pie',
    n: 'Fisher’s Pie',
    fish: ['moonfin', 1],
    dust: 10,
    s: 90,
    d: 'Every crop grows twice as fast for 90 seconds',
  },
  {
    k: 'moontart',
    n: 'Full-Moon Tart',
    crops: [
      [1, 3],
      [0, 3],
    ],
    dust: 30,
    s: 120,
    d: 'Luna walks faster, her lantern stays bright and every crop grows twice as fast, for 2 minutes',
    arc: 'bake',
  },
];

const BRAMBLE = [
  'Hullo, dear! Bramble, that’s me. I followed the light, and then I followed my nose, and here we both are. Hungry?',
  'Flour on the paws, that’s how you know it’s good.',
  'I bake at midnight. It is always midnight. I am very rarely late.',
  'That cat has been sitting on my warm bricks again. I pretend that I haven’t noticed.',
  'Eat up, dear. You can’t hold a lantern on an empty tummy.',
  'My gran said that every village starts with a light, and then a smell of bread.',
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
  { from: 'Sionann', t: 'The pond says hello. It took a while. It is a slow talker.', act: 3, seeds: [1, 3] },
  { from: 'A Dew-Frog of few words', t: 'Rain soon. Good.', act: 2, seeds: [1, 2] },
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
  [7, 'owl', 'I have counted every star over this meadow. Tonight there are more.'],
  [12.5, 'cat', 'Structurally perfect. I am not crying. There is dust in my eye.'],
  [18, 'marsh', 'The pond has joined in. Even the reeds know the tune.'],
  [23.5, 'silk', 'Nine hundred threads, and every single one of them is glowing!'],
  [29, 'fly', 'There are nine kinds of dark, and you lit a lantern in all of them.'],
  [35, 'fly', ''], // her wish goes here
  [41.5, 'fly', 'Can we do this again? Can we do this every night, for always?'],
  [47, '', 'The Great Lantern shines again. Thank you for tending the night.'],
];

// Luna gives the Great Lantern her own light, and everyone gives her a little of theirs
const GIFT_LIT = [
  [1.5, '', 'Luna opens her little lantern, and gives all of its light away.'],
  [7.5, 'fly', 'It went out. Luna, your lantern went out! Now you are the only dark thing here!'],
  [13.5, 'marsh', 'Shh now, small one. Watch.'],
  [18, 'owl', 'Hold it up, dear. I have a little light to spare. Hoo, there we are.'],
  [24, 'cat', 'Fine. Have some of mine. I was only using it to look magnificent.'],
  [30, 'silk', 'And mine! There is plenty! Light is the one thing you can share and still have!'],
  [36, 'fly', 'And mine, Luna. You can always have mine.'],
  [42, '', 'A little of everyone burns in Luna’s lantern now. It will never go dark again.'],
];

/* The festival in Act 4. Each guest: k who, n name, i what they say to the invitation, w what they are missing,
   crops, dust, coins, shards or marks: what it takes, g the decoration they bring, at: where it goes, seen from the Great Lantern, y their thanks.
   S.star remembers them by their place in this list, so new ones go at the end */
const GUESTS = [
  {
    k: 'owl',
    n: 'Hoots',
    i: 'An invitation! With my name on it! I shall read the Tale of the First Lantern. All forty chapters.',
    w: 'The pages have gone dim. Moonflowers would brighten them',
    crops: [[0, 8]],
    g: 'festbook',
    at: [-240, 20],
    y: 'I can read every word again. I have cut it down to nine chapters.',
  },
  {
    k: 'cat',
    n: 'Nimbus',
    i: 'I accept. I will be designing the banners. Nobody else is to touch the banners.',
    w: 'Moons for the banners. Real ones. Moonshards will do',
    dust: 50,
    shards: 5,
    g: 'festbanner',
    at: [0, -150],
    y: 'Adequate. By which I mean that they are the best banners in history.',
  },
  {
    k: 'marsh',
    n: 'Sionann',
    i: 'A party, little lamp? Then there must be drums. Slow ones.',
    w: 'The drums need new skins. Glowcaps are nice and stretchy',
    crops: [[1, 8]],
    g: 'festdrums',
    at: [-270, 160],
    y: 'Listen to that. Like rain on a lily pad.',
  },
  {
    k: 'silk',
    n: 'Silk',
    i: 'For me? A festival! I will weave sky lanterns! One for each wish!',
    w: 'Starcrystals, spun very fine. That is what makes them float',
    crops: [[2, 8]],
    g: 'skystand',
    at: [235, 20],
    y: 'They are ready! Oh, do go and send one up. Make it a good wish!',
  },
  {
    k: 'bakery',
    n: 'Bramble',
    i: 'You want me to do the food? All of it? For everybody? ... Yes. Yes! I was born for this!',
    w: 'Flour, sugar, and some of everything that glows',
    coins: 25,
    crops: [
      [0, 4],
      [1, 4],
    ],
    g: 'festtable',
    at: [265, 160],
    y: 'Three layers! And only one of them is leaning!',
  },
  {
    k: 'turtle',
    n: 'Pebble',
    i: 'I will set off now... so that I am on time.',
    w: 'He would like his map to have all 6 landmarks on it, so that nobody gets lost on the way',
    marks: 6,
    g: 'festfire',
    at: [20, 250],
    y: 'There. The whole valley... on one page. I have brought a fire... and somewhere to sit.',
  },
];

const INVITE_COST = 6; // Moonflowers

const WISHES = [
  { n: 'For the valley', l: 'You wished for the valley, and just look at it.' },
  { n: 'For my friends', l: 'You wished for all of us. I read it. I am not sorry.' },
  {
    n: 'For somebody far away',
    l: 'You wished for somebody far away. I think that they can see it from there.',
  },
  { n: 'It is a secret', l: 'And I still don’t know what you wished for. I asked it. It wouldn’t tell me.' },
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
  bram: [
    'Dream Tea! Sit down, sit down. Nobody ever makes the tea for me.',
    'Oh, now. For me? You’ll set me off, dear. Mind the flour.',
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
const FRIENDS = ['owl', 'cat', 'fly', 'marsh', 'silk', 'bram'];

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
      'Oh. Hello, little lantern. I am Sionann. I look after the ponds, and the ponds look after me. We saw your light from over here. We had thought we were the only ones left. Sit a while.',
    ],
    news: 'Somebody is humming beside the marsh pond. Follow the arrow to say hello!',
  },
  silk: {
    k: 'silkspot',
    zone: 2,
    x: 2512,
    y: 350,
    stand: [28, 8],
    door: [72, 30],
    h: 108,
    intro: [
      'wow',
      'Oh! A lantern, all the way out here! Forgive me, I do flutter. I am Silk. I weave light into threads, and threads into lanterns. Yours is a little tired. May I mend it, now and then?',
    ],
    news: 'A soft light is moving near the crystals. Follow the arrow to see who it is!',
  },
};

/* The village houses. k: the house, a key of KIND. door: where Luna stands to knock.
   stand: where Sionann or Silk wait beside theirs, instead of beside the stool or the loom.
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
        h: 0, // asked as soon as you meet
        ask: 'I had a watering can once. A good one, with a dent like a smile. I put it down by the Mirror Pond in the south, and then the mist came. Would you look?',
        t: 'Find the watering can near the Mirror Pond',
        find: ['can', 652, 1540, 1],
        got: 'An old copper watering can, with a dent like a smile. It is still full of starlight.',
      },
      {
        h: 2,
        ask: 'There is the dent! Now, the pond has gone quiet, and that is not like it. I think it misses its flowers.',
        t: 'Bring Sionann flowers for the pond',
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
        t: 'Visit Sionann under a Full Moon',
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
        h: 0, // she asks as soon as you meet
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
  bram: {
    n: 'Forty Years of Gladys',
    steps: [
      {
        h: 1,
        ask: 'Can I trouble you, dear? I had a sourdough starter. Forty years old. Gladys. One night she bubbled right over, popped her lid, and off she rolled, up towards the north bridge. I’m too round to chase a jar.',
        t: 'Find Gladys near the north bridge',
        find: ['starter', 350, -500, 1.1],
        got: 'A jar, with something round and bubbling inside. It burps. You are fairly sure it means hello.',
      },
      {
        h: 2,
        ask: 'Gladys! You haven’t aged a day! Oh, but she’s hungry, poor love. She’ll want a proper supper before anybody bakes with her.',
        t: 'Bring Bramble a supper for Gladys',
        bring: {
          crops: [
            [0, 5],
            [1, 5],
          ],
          dust: 40,
        },
      },
      {
        h: 3,
        ask: 'Look at her go! Now for Gran’s very last recipe. She never wrote it, she drew it. I put the drawing somewhere safe, up by the Moonstone Circle, and then I forgot where safe was.',
        t: 'Find the drawing near the Moonstone Circle',
        find: ['breadcard', 1740, -430, 1],
        got: 'A small drawing, soft at the corners. It smells of cinnamon.',
      },
    ],
    done: 'It isn’t a recipe at all, is it? It’s a long table, and everybody’s at it. She even drew a chair for Gladys. Here, dear. Build one of these. Every garden wants a warm corner.',
    gift: 'clayoven',
  },
};

// --- the building catalogue and the Cozy Score ---
const TABS = ['Meadow', 'Marsh', 'Cavern', 'Critters', 'Shovel', 'Greenery', 'Village', 'Finds'],
  SHOVEL = 4,
  GREENERY = 5,
  VILLAGE = 6,
  FINDTAB = 7; // only there once something has come out of a parcel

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
  // only: this one is for a single thing. It has to be earned, see swatchOk in game.js
  {
    n: 'Saffron’s Chart',
    s: ['#e3a04c', '#3f8f9a'],
    wood: ['#7a4a2c', '#d98f3e', '#ffe2a8'],
    cloth: '#3f9aa6',
    only: 'maprug',
  },
];

// what can be recoloured
const TINTED = new Set([
  ...['bed', 'fence', 'bench', 'post', 'stool', 'garland', 'arch', 'chimes', 'gazebo', 'bridge', 'tower'],
  ...['signpost', 'echochime', 'maprug'],
  ...['festbook', 'festbanner', 'festdrums', 'festtable', 'festfire'],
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

const WATEROK = ['marshhouse', 'bridge', 'fence', 'stone', 'glowstone', 'gempath', 'lilypond'];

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
  echochime: { tab: 2, cz: 8, lit: 1, need: { act: 3 } },
  signpost: { tab: 0, cz: 4, need: { act: 3 } },
  moonarch: { tab: 2, cz: 18, lit: 1, need: { act: 4, keep: 12 } },
  // arc: unlocked by a side story. See ARCS
  moonstring: { tab: 0, cz: 13, lit: 1, arc: 'string' },
  watchstand: { tab: 0, cz: 7, arc: 'oldmap' },
  maprug: { tab: 2, cz: 7, need: { act: 3 } },
  festbook: { tab: 2, cz: 8, need: { act: 4 } },
  festbanner: { tab: 0, cz: 8, need: { act: 4 } },
  festdrums: { tab: 2, cz: 8, need: { act: 4 } },
  festtable: { tab: 2, cz: 8, need: { act: 4 } },
  festfire: { tab: 0, cz: 9, lit: 1, need: { act: 4 } },
  // snail: only ever found in a mystery parcel
  dw_teapot: { tab: 7, cz: 14, snail: 1 },
  dw_moonswing: { tab: 7, cz: 16, lit: 1, snail: 1 },
  dw_globe: { tab: 7, cz: 14, lit: 1, snail: 1 },
  dw_jelly: { tab: 7, cz: 15, lit: 1, snail: 1 },
  dw_whale: { tab: 7, cz: 16, lit: 1, snail: 1 },
  dw_books: { tab: 7, cz: 14, lit: 1, snail: 1 },
  dw_carousel: { tab: 7, cz: 18, lit: 1, snail: 1 },
  dw_glasstree: { tab: 7, cz: 16, lit: 1, snail: 1 },
  dw_mousehouse: { tab: 7, cz: 15, lit: 1, snail: 1 },
  dw_dragon: { tab: 7, cz: 16, snail: 1 },
  dw_shell: { tab: 7, cz: 14, lit: 1, snail: 1 },
  dw_cloud: { tab: 7, cz: 15, lit: 1, snail: 1 },
  dw_puff: { tab: 7, cz: 14, lit: 1, snail: 1 },
  dw_piano: { tab: 7, cz: 16, lit: 1, snail: 1 },
  roadlamp: { tab: 0, cz: 6, lit: 1, need: { act: 4, road: 1 } },
  clayoven: { tab: 0, cz: 12, lit: 1 },
  // prize: only ever from Button's stall
  pz_wispjar: { tab: 7, cz: 9, lit: 1, prize: 1 },
  pz_cairn: { tab: 7, cz: 8, lit: 1, prize: 1 },
  pz_pinwheel: { tab: 7, cz: 8, prize: 1 },
  pz_toyboat: { tab: 7, cz: 11, prize: 1 },
  pz_pipplush: { tab: 7, cz: 12, prize: 1 },
  pz_kite: { tab: 7, cz: 14, lit: 1, prize: 1 },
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
    [
      'happy',
      'The Dew-Frogs have moved closer to your garden. That is the highest praise that they can give.',
    ],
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
  bram: [
    ['happy', 'I can see your lights from the oven door. It’s a lovely thing to bake to.'],
    ['proud', 'Folk have started asking for their usual. Their usual! That’s how you know it’s a village.'],
    [
      'wow',
      'I had to make a second batch tonight. And then a third. I’ve never been so happy to be so tired.',
    ],
    [
      'proud',
      'Gran would have walked around this whole place with her hands on her hips. That was her highest praise.',
    ],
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
      { id: 'ha-cloud', n: 'Wisp’s Cloud', pic: 'hat_cloud', k: 'cloud', locked: true }, // a present from the Cloud-Watcher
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
      {
        // a present from the Cloud-Watcher
        id: 'gl-comet',
        n: 'Falling Star',
        s: ['#e8f4ff', '#6fb4ff'],
        l: { l: [0.46, 0.74, 1], g: '#6fb4ff', c: '#e4f2ff' },
        locked: true,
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

// the starting garden of the wide valley, from before it grew (Versions up to 59). Never change this
// prettier-ignore
const OLDSTD2 = [[1,160,215,0,100],[2,470,225,0,100],[3,640,262,0,100],[17,62,462,0,100],[17,103,462,0,100],[17,144,462,0,100],[17,185,462,0,100],[17,226,462,0,100],[17,267,462,0,100],[17,390,462,0,100],[17,431,462,0,100],[17,472,462,0,100],[16,160,322,0,100],[16,176,358,0,100],[16,204,391,0,100],[16,470,322,0,100],[16,466,360,0,100],[16,640,332,0,100],[16,638,372,0,100],[15,60,400,0,100],[15,560,350,0,100],[15,1464,385,0,100],[15,2310,392,0,100],[15,2660,392,0,100],[15,-250,418,0,100],[15,-400,560,0,100],[15,330,1130,0,100],[15,1740,1150,0,100],[15,-90,-510,0,100],[15,1520,-420,0,100],[15,2920,430,0,100],[15,3290,250,0,100],[15,2820,1140,0,100],[4,-73,37,45,110],[4,31,47,292.5,95],[4,122,21,22.5,124],[4,214,35,202.5,97],[4,329,24,0,102],[4,420,29,22.5,122],[4,521,26,90,107],[5,1185,29,315,119],[5,1269,46,202.5,123],[5,1380,38,315,92],[5,1576,28,112.5,116],[5,1671,23,315,115],[6,2336,44,45,94],[6,2420,33,0,116],[6,2530,23,157.5,104],[6,2618,35,157.5,114],[6,2730,44,202.5,119],[6,2816,47,270,97],[5,1197,1115,67.5,104],[5,1234,1193,67.5,108],[5,1061,1121,45,120],[5,1172,1171,247.5,124],[5,1197,-345,270,104],[5,1255,-289,180,109],[5,1162,-244,180,110],[6,2423,1104,202.5,109],[6,2428,-69,135,112],[6,2477,-95,135,98],[6,2436,-159,337.5,103],[6,2933,688,180,105],[6,2890,567,225,109],[6,2828,650,45,113],[4,165,1063,292.5,100],[4,257,1050,90,117],[4,115,1112,0,103],[5,1729,-340,337.5,98],[5,1693,-445,225,97],[5,886,-357,0,93],[6,2924,931,292.5,92],[6,2850,892,22.5,111],[4,-260,865,202.5,98],[4,-187,808,45,125],[4,-238,787,45,99],[5,1656,1566,157.5,121],[5,1826,1493,337.5,100],[5,1717,1483,292.5,97],[5,1748,1542,270,94],[4,26,-157,337.5,115],[4,25,-88,270,118],[4,16,-23,180,105],[6,3081,342,0,91],[4,293,1307,157.5,101],[4,369,1364,315,116],[5,1278,-533,292.5,118],[5,1394,-580,315,117],[6,2623,1342,247.5,125],[6,2586,1219,270,107],[4,-328,503,202.5,94],[6,2789,-159,292.5,122],[5,1161,1662,202.5,113],[5,1061,1679,337.5,98],[4,323,-364,315,102],[4,290,-415,135,92],[6,3303,746,247.5,96],[6,3133,773,112.5,109],[4,-197,1040,270,118],[4,-285,1035,270,106],[4,-130,1039,202.5,122],[4,-338,106,67.5,102],[4,-406,8,202.5,112],[6,3164,135,337.5,90],[5,978,-667,202.5,110],[6,3112,1122,225,117],[6,2996,1199,90,100],[6,2568,-509,0,104],[6,2667,-486,0,118],[5,1645,1737,292.5,94],[5,1523,1727,247.5,120],[4,-172,-280,270,119],[4,-127,-365,292.5,111],[5,1637,-651,67.5,119],[5,1504,-756,315,113],[5,1571,-701,247.5,117],[5,1598,-768,90,95],[7,305,372,0,100],[8,560,506,0,100],[9,1520,250,0,100],[10,2240,461,0,100],[11,1360,300,0,100],[12,2450,300,0,100],[13,2266,312,0,100],[14,2710,330,337.5,100]];
