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
  tree: { n: 'Meadow tree', f: [0, 0, 21, 17], s: 12, h: 92, pr: 34 },
  willow: { n: 'Glow willow', f: [0, 0, 21, 17], s: 12, h: 98, pr: 40 },
  pine: { n: 'Star pine', f: [0, 0, 22, 18], s: 12, h: 112, pr: 30 },
  garland: { n: 'Star garland', f: [0, 0, 74, 8], h: 74, pr: 40 },
  bench: { n: 'Cozy bench', f: [0, 0, 41, 17], s: [[0, -2, 36, 8]], h: 46, pr: 34 },
  shroomring: { n: 'Mushroom ring', f: [0, 0, 55, 41], h: 20, pr: 48 },
  arch: { n: 'Flower arch', f: [0, 0, 54, 11], h: 94, pr: 42 },
  chimes: { n: 'Wind chimes', f: [14, 0, 28, 10], h: 84, pr: 28 },
  crystallamp: { n: 'Crystal lamp', f: [0, 0, 17, 16], s: 12, h: 88, pr: 22 },
  fountain: { n: 'Moon fountain', f: [0, 0, 48, 40], s: [[0, 0, 42, 34]], h: 90, pr: 44 },
  frog: { n: 'Lucky frog', f: [0, 0, 29, 23], s: 22, h: 66, pr: 28 },
  post: { n: 'Lantern post', f: [8, 0, 20, 10], h: 72, pr: 22, cost: 12 },
  stone: { n: 'Stepping stone', f: [0, 0, 22, 15], h: 4, pr: 22, cost: 3 },
  fence: { n: 'Garden fence', f: [0, 0, 20.4, 5], h: 28, pr: 20, cost: 4 },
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
};

const FREE = ['tree', 'willow', 'pine'],
  canPay = (k) => S[bld.pay] >= KIND[k].cost,
  MAXBEDS = 80,
  MAXOBJ = 460;

// --- upgrades, moon and sky ---

const UPS = [
  { n: 'Cozy Hearth', k: 'hearth', cost: 30, d: 'Brighter lantern and warm windows' },
  { n: 'Storage Shed', k: 'shed', cost: 120, d: '+2 Glow Dust from every harvest' },
  { n: 'Attic Observatory', k: 'dome', cost: 350, d: '+6 Glow Dust, lantern dims half as fast' },
];

const PHASES = ['New Moon', 'Crescent Moon', 'Half Moon', 'Full Moon'],
  PHASE_T = 90,
  STOCK = 5;

const EVENT_T = 55,
  MAXFRAG = 6,
  LOOKN = { roof: 3, cloth: 4, lamp: 3 };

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
  ['willow', 'Night Watcher', 'See every kind of sky event', () => [S.jr.sky.filter((n) => n).length, 3]],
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
