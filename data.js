/* Luna's Garden: data.js (load 4th, needs engine.js and models.js) */

/* ===== Data: names, prices, positions, words and rewards. Change the game's content here ===== */
// Loaded after engine.js, models.js and audio.js. Anything written as () => ... reads the live save (S) when it is called.
// CROPS, MODELS and LAND live in models.js, next to the shapes they describe.

// --- the world ---

const ZONES = [
  { n: 'Moonlit Meadow', sky: [0.3, 0.36, 0.6], leaf: '#74ad92', fl: ['#ffb0c8', '#fff0c4', '#c8b4ff'] },
  {
    n: 'Bioluminescent Marsh',
    sky: [0.22, 0.42, 0.56],
    leaf: '#58b3a3',
    fl: ['#8ff0d2', '#a9e6ff', '#fff0c4'],
  },
  { n: 'Crystal Cavern', sky: [0.36, 0.31, 0.62], leaf: '#8f82cc', fl: ['#d9a2ff', '#ffb0e0', '#a9d8ff'] },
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
  bed: { n: 'Soil bed', f: [0, 0, 43, 34], h: 6, pr: 42, cost: 20 },
  home: { n: 'Cottage', f: [39, 16, 151, 74], s: [[0, 2, 88, 62]], h: 170, pr: 92, fix: 1 },
  stall: { n: 'Hoots’ stall', f: [-14, 20, 98, 48], s: [[-12, 16, 94, 42]], h: 150, pr: 74, fix: 1 },
  board: { n: 'Task board', f: [0, 4, 54, 18], s: [[0, 4, 44, 12]], h: 92, pr: 46, fix: 1 },
  tree: { n: 'Meadow tree', f: [0, 0, 21, 17], s: 12, h: 92, pr: 34, cost: 12 },
  willow: { n: 'Glow willow', f: [0, 0, 21, 17], s: 12, h: 98, pr: 40, cost: 18 },
  pine: { n: 'Star pine', f: [0, 0, 22, 18], s: 12, h: 112, pr: 30, cost: 18 },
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
};

const GLOWS = {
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
};

const FREE = ['tree', 'willow', 'pine'],
  canPay = (k) => S[bld.pay] >= KIND[k].cost,
  MAXBEDS = 80,
  MAXOBJ = 460;

// --- upgrades, moon and sky ---

const UPS = [
  { n: 'Cozy Hearth', k: 'hearth', cost: 30, d: 'Brighter lantern and warm windows' },
  { n: 'Storage Shed', k: 'shed', cost: 120, d: '+2 Glow Dust from every harvest' },
  { n: 'Attic Observatory', k: 'dome', cost: 350, shards: 6, d: '+6 Glow Dust, lantern dims half as fast' },
];

const PHASES = ['New Moon', 'Crescent Moon', 'Half Moon', 'Full Moon'],
  PHASE_T = 90,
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
  talk: 2,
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
    talk: () => 'Chat with ' + ['Hoots', 'Nimbus', 'Pip'][q.a],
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
    'The coins are pressed from moonlight that falls in the pond. You have to be quick. By morning it is only water again.',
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
    line: 'The Great Lantern has gone dark, Luna, and mist has swallowed the valley. Its light comes from living things. Let us wake the meadow first!',
    gift: 30,
    steps: [
      {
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
        t: 'Help Hoots reopen his stall',
        h: 'Bring him ' + STALL_COST + ' Glow Dust for a new lantern.',
        p: () => [S.stall, 1],
        at: 'owl',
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
        t: 'Restore the meadow: harvest 15 Moonflowers',
        h: 'Press F to plant every bed at once.',
        p: () => [S.jr.h[0], 15],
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
// Everyone Luna can be friends with. To add someone later (Marsh, Silk), put them at the END of this list,
// then give them an entry in CAST, CHAT, THANKS and QUESTS, a portrait, a model and a place to stand
const FRIENDS = ['owl', 'cat', 'fly'];

const LOVE_CHAT = 1, // friendship for the first chat of each moon phase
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
};

// --- the building catalogue and the Cozy Score ---
const TABS = ['Meadow', 'Marsh', 'Cavern', 'Critters'];

// Everything on the Build Mode bar. tab: which page (Marsh and Cavern pages open with their area).
// cz: cozy points. lit: it gives light. need: act to reach, hearts [who, how many], task how many Nightly Tasks to finish
const BUILD = {
  bed: { tab: 0 },
  fence: { tab: 0, cz: 1 },
  stone: { tab: 0, cz: 1 },
  post: { tab: 0, cz: 3, lit: 1 },
  flowers: { tab: 0, cz: 3 },
  stool: { tab: 0, cz: 3 },
  tree: { tab: 0, cz: 2 },
  garland: { tab: 0, cz: 6, lit: 1, need: { task: 1 } },
  bench: { tab: 0, cz: 6, need: { task: 2 } },
  arch: { tab: 0, cz: 7, lit: 1, need: { task: 4 } },
  chimes: { tab: 0, cz: 6, need: { task: 5 } },
  gazebo: { tab: 0, cz: 16, lit: 1, need: { act: 2, hearts: ['cat', 2] } },
  telescope: { tab: 0, cz: 12 },
  glowstone: { tab: 1, cz: 2 },
  caplamp: { tab: 1, cz: 6, lit: 1 },
  willow: { tab: 1, cz: 3 },
  shroomring: { tab: 1, cz: 6, lit: 1, need: { task: 3 } },
  lilypond: { tab: 1, cz: 10, need: { hearts: ['fly', 2] } },
  bridge: { tab: 1, cz: 10, need: { hearts: ['owl', 2] } },
  fountain: { tab: 1, cz: 12, lit: 1, need: { task: 7 } },
  frog: { tab: 1, cz: 8, need: { task: 8 } },
  gempath: { tab: 2, cz: 2 },
  pine: { tab: 2, cz: 3 },
  crystallamp: { tab: 2, cz: 6, lit: 1, need: { task: 6 } },
  crystalarch: { tab: 2, cz: 14, lit: 1, need: { hearts: ['cat', 3] } },
  starbowl: { tab: 2, cz: 11, lit: 1, need: { act: 4 } },
  moonharp: { tab: 2, cz: 14, need: { act: 4, hearts: ['fly', 4] } },
  tower: { tab: 2, cz: 16, lit: 1 },
  frogHome: { tab: 3, cz: 8 },
  beetleHome: { tab: 3, cz: 8 },
  mothHome: { tab: 3, cz: 8 },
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
};

/* ===== The Wardrobe: outfits, cottage themes and companions =====
   To release something, change its locked: true to locked: false. That is all: the Coming Soon badge goes away and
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
  },
  {
    id: 'rose-gold-lantern',
    name: 'Rose-Gold Lantern',
    desc: 'A soft pink glow for late walks.',
    colors: { swatch: ['#ffd0c4', '#ff8f9f'], lamp: { l: [1, 0.46, 0.46], g: '#ff8f8f', c: '#ffd6cc' } },
    locked: true,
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
const COMPANIONS = [
  {
    id: 'dew-frog',
    name: 'Dew-Frog',
    desc: 'Hops along behind Luna.',
    modelKey: 'dewfrog',
    locked: true,
  },
  {
    id: 'pebble-beetle',
    name: 'Pebble-Beetle',
    desc: 'Small, steady and very loyal.',
    modelKey: 'beetle',
    locked: true,
  },
  {
    id: 'moth-sprite',
    name: 'Moth-Sprite',
    desc: 'Drifts beside the lantern light.',
    modelKey: 'moth',
    flies: 46,
    locked: true,
  },
];
