// The star chart: home anchorage, six named planets with yields and hidden traits, two sites,
// route costs, and the surface layout (terrain, sample crystals, hazards) for each planet.
import { mulberry32, randomRange, seedFromString } from './random.js';

const PLANET_DEFS = [
  { id: 'verdigris', name: 'Verdigris', x: 218, y: 414, r: 56, kind: 'verdant', samples: 3, data: 18, trait: 'Rich soil', discovery: 'Singing Moss Flats' },
  { id: 'halcyon', name: 'Halcyon Reef', x: 372, y: 238, r: 66, kind: 'banded', samples: 2, data: 26, trait: 'Calm shallows', discovery: 'Glass Coral Shelf' },
  { id: 'cinder', name: 'Cinder Vale', x: 548, y: 478, r: 50, kind: 'cratered', samples: 4, data: 14, trait: 'Geyser fields', discovery: 'Ember Glass Beds' },
  { id: 'shepherd', name: 'Pale Shepherd', x: 656, y: 176, r: 80, kind: 'ringed', samples: 2, data: 40, trait: 'Ice rings', discovery: 'Singing Ice Shelf' },
  { id: 'umbral', name: 'Umbral Garden', x: 758, y: 392, r: 58, kind: 'violet', samples: 3, data: 22, trait: 'Fuel blooms', discovery: 'Lantern Pollen Drift' },
  { id: 'farlantern', name: 'Far Lantern', x: 700, y: 580, r: 46, kind: 'golden', samples: 5, data: 30, trait: 'Dense crystals', discovery: 'Aurum Choir Vein' },
];

export function createWorld() {
  const planets = PLANET_DEFS.map((def) => ({
    ...def,
    scanned: false,
    landed: false,
    samplesLeft: def.samples,
  }));
  return {
    home: { id: 'home', name: 'Hearth Anchorage', x: 118, y: 566, r: 34 },
    planets,
    sites: [
      { id: 'beacon', name: 'Quiet Beacon', x: 596, y: 64, kind: 'beacon', revealed: false, visited: false },
      { id: 'cache', name: 'Fuel Cache', x: 660, y: 332, kind: 'fuel', revealed: false, visited: false },
    ],
  };
}

export function findPlanet(world, planetId) {
  return world.planets.find((planet) => planet.id === planetId) || null;
}

export function distanceBetween(a, b) {
  return Math.hypot(b.x - a.x, b.y - a.y);
}

export function plotRouteCost(from, to) {
  const dist = distanceBetween(from, to);
  return {
    fuel: Math.max(4, Math.round(dist / 13)),
    sols: Math.max(1, Math.round(dist / 170)),
    dist: Math.round(dist),
  };
}

export function surfaceLayoutFor(planet) {
  const rng = mulberry32(seedFromString('surface-' + planet.id));
  const terrain = [];
  for (let x = 0; x <= 864; x += 24) {
    const y = 566 + Math.sin(x / 90 + rng() * 2) * 26 + Math.sin(x / 37) * 10 + randomRange(rng, -6, 6);
    terrain.push({ x, y });
  }
  const crystals = [];
  for (let i = 0; i < planet.samples; i++) {
    crystals.push({ id: planet.id + '-sample-' + i, x: 210 + i * 150 + randomRange(rng, -30, 30), taken: false });
  }
  const hazards = [
    { x: 330 + randomRange(rng, -40, 40), w: 74, kind: 'geyser' },
    { x: 610 + randomRange(rng, -40, 40), w: 84, kind: 'storm' },
  ];
  const rocks = [];
  for (let i = 0; i < 26; i++) rocks.push({ x: randomRange(rng, 20, 844), s: randomRange(rng, 4, 14) });
  return { terrain, crystals, hazards, rocks, landerX: 96 };
}

export function terrainHeightAt(layout, x) {
  const points = layout.terrain;
  const clamped = Math.max(0, Math.min(864, x));
  const index = Math.min(points.length - 2, Math.floor(clamped / 24));
  const a = points[index];
  const b = points[index + 1];
  const t = (clamped - a.x) / (b.x - a.x);
  return a.y + (b.y - a.y) * t;
}
