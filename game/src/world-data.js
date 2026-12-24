// world-data.js — the vale itself: size, river, lake, roads, named landmarks,
// the parcel quest chain and the scattered lanterns. Pure data, no drawing.
export const WORLD = { width: 5200, height: 3600 };
export const VIEW = { width: 1280, height: 720 };

// The River Liss winds north to south and splits the vale in two.
export const RIVER = [
  [2780, -80], [2620, 420], [2820, 900], [2680, 1350], [2880, 1750],
  [2700, 2200], [2620, 2650], [2850, 3150], [3000, 3680],
];
export const LAKE = { x: 4380, y: 3060, rx: 680, ry: 430 };
export const BRIDGE = { x1: 2560, x2: 3200, y: 1750, half: 78 };
export const FORD = { x: 2620, y: 2650, r: 210 };
export const PASS = { x: 2880, y: 560, r: 300 };

// Dirt roads. Carts roll fast here and crawl off them, so route choice matters.
export const ROADS = [
  [[850, 2750], [1220, 2420], [1460, 1960], [1650, 1500]],                    // Emberford -> Willowmere
  [[1650, 1500], [2080, 1620], [2560, 1750], [3200, 1750], [3300, 1750]],     // Willowmere -> bridge -> Stone Arch
  [[3300, 1750], [3680, 1380], [4180, 980], [4550, 650]],                     // Stone Arch -> Lighthouse
  [[1650, 1500], [1820, 1040], [2100, 750]],                                  // Willowmere -> Windmill
  [[2100, 750], [2520, 620], [2880, 560], [3560, 620], [4180, 700], [4550, 650]], // Windmill -> pass -> Lighthouse
  [[3300, 1750], [3620, 2150], [3800, 2550], [4050, 2920]],                   // Stone Arch -> Pinewatch -> shrine shore
  [[850, 2750], [1500, 2720], [2150, 2680], [2620, 2650], [3250, 2620], [3800, 2550]], // south road via the ford
  [[2100, 750], [2400, 1180], [2620, 1520], [2880, 1750]],                    // windmill lane down to the bridge
];

export const LANDMARKS = [
  { id: 'emberford', name: 'Emberford Village', kind: 'village', x: 850, y: 2750, r: 150, note: 'Your home depot. Parcels start here.' },
  { id: 'willowmere', name: 'Willowmere Village', kind: 'village', x: 1650, y: 1500, r: 145, note: 'Willow shade and a warm bakery.' },
  { id: 'pinewatch', name: 'Pinewatch Village', kind: 'village', x: 3800, y: 2550, r: 145, note: 'Pine resin, lake fish, loud geese.' },
  { id: 'lighthouse', name: 'Lantern Lighthouse', kind: 'lighthouse', x: 4550, y: 650, r: 120, note: 'Its lamp guides carts over the pass.' },
  { id: 'windmill', name: 'Old Windmill', kind: 'windmill', x: 2100, y: 750, r: 115, note: 'Sails creak above the wheat.' },
  { id: 'arch', name: 'Stone Arch', kind: 'arch', x: 3300, y: 1750, r: 110, note: 'Older than every road in the vale.' },
  { id: 'shrine', name: 'Mirror Lake Shrine', kind: 'shrine', x: 4050, y: 2920, r: 110, note: 'Leave a parcel, take a wish.' },
  { id: 'pass', name: 'Gale Mountain Pass', kind: 'pass', x: 2880, y: 560, r: 130, note: 'The short way north. Wind included.' },
];

export function landmarkById(id) { return LANDMARKS.find((l) => l.id === id); }

// Six deliveries across the whole vale. `route` is the suggested dashed road;
// the player may always cut across country, ford the river or climb the pass.
export const QUESTS = [
  { from: 'emberford', to: 'willowmere', parcel: 'a crate of plum jam',
    hint: 'Follow the north road, or cut through the pinewood.',
    route: [[850, 2750], [1220, 2420], [1460, 1960], [1650, 1500]] },
  { from: 'willowmere', to: 'lighthouse', parcel: 'a new lighthouse lens',
    hint: 'Cross by the bridge, the ford, or the mountain pass.',
    route: [[1650, 1500], [2080, 1620], [2560, 1750], [3200, 1750], [3680, 1380], [4180, 980], [4550, 650]] },
  { from: 'lighthouse', to: 'windmill', parcel: 'a sack of lamp oil',
    hint: 'The pass road is short and windy; the bridge road is safe.',
    route: [[4550, 650], [4180, 700], [3560, 620], [2880, 560], [2520, 620], [2100, 750]] },
  { from: 'windmill', to: 'arch', parcel: 'a millstone chisel',
    hint: 'Drop down the windmill lane to the bridge.',
    route: [[2100, 750], [2400, 1180], [2620, 1520], [2880, 1750], [3300, 1750]] },
  { from: 'arch', to: 'shrine', parcel: 'a bundle of wish ribbons',
    hint: 'South past Pinewatch to the lake shore.',
    route: [[3300, 1750], [3620, 2150], [3800, 2550], [4050, 2920]] },
  { from: 'shrine', to: 'pinewatch', parcel: 'a basket of lake pearls',
    hint: 'One last short hop. Then the vale is yours.',
    route: [[4050, 2920], [3800, 2550]] },
];

// Twelve vale lanterns hidden off the roads: the discovery system.
export const LANTERNS = [
  [520, 2050], [1150, 1050], [2380, 2050], [2880, 500], [3550, 900], [4750, 1300],
  [1980, 3150], [2620, 2650], [3450, 3050], [4550, 2050], [900, 650], [4050, 2920],
].map(([x, y], i) => ({ id: i, x, y }));

export function distanceBetween(ax, ay, bx, by) { return Math.hypot(bx - ax, by - ay); }

// Deterministic seeded random so the painted vale is identical every load.
export function seededRandom(seed) {
  let s = seed >>> 0;
  return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
}

export function distanceToSegment(px, py, ax, ay, bx, by) {
  const dx = bx - ax, dy = by - ay;
  const len2 = dx * dx + dy * dy || 1;
  const t = Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / len2));
  return Math.hypot(px - (ax + t * dx), py - (ay + t * dy));
}

export function distanceToPolyline(px, py, points) {
  let best = Infinity;
  for (let i = 0; i < points.length - 1; i++) {
    best = Math.min(best, distanceToSegment(px, py, points[i][0], points[i][1], points[i + 1][0], points[i + 1][1]));
  }
  return best;
}
