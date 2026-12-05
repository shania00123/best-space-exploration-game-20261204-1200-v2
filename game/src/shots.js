// Deterministic staged states for the entry screenshots: each shot drives the real game state
// into a representative moment (cover flight, scan answer, surface drive, discovery landing).
import { findPlanet, surfaceLayoutFor } from './world.js';
import { addLogEntry, showDiscoveryBanner } from './state.js';

function stageTrail(state) {
  state.thrustVisual = 1;
  for (let i = 0; i < 22; i++) {
    state.particles.push({
      x: state.ship.x - 44 - i * 5.5,
      y: state.ship.y + 10 + Math.sin(i * 1.7) * 6,
      vx: -40,
      vy: 6,
      life: 0.9 - i * 0.02,
      size: 4 + (i % 4),
      kind: 'thrust',
    });
  }
}

function stageCover(state) {
  state.ship.x = 455;
  state.ship.y = 425;
  state.ship.vx = 40;
  state.ship.vy = -50;
  state.ship.angle = -0.89;
  state.selectedId = 'shepherd';
  state.fuel = 76;
  state.hull = 92;
  state.samples = 3;
  state.data = 54;
  state.sols = 9;
  findPlanet(state.world, 'verdigris').scanned = true;
  findPlanet(state.world, 'shepherd').scanned = true;
  state.world.sites.find((site) => site.id === 'beacon').revealed = true;
  state.log = [
    'Discovery: Singing Moss Flats (+18 DATA).',
    'Sample secured (3/8) on Verdigris.',
    'Storm front in 21 sols. Route plotted.',
  ];
  stageTrail(state);
}

function stageScan(state) {
  state.ship.x = 500;
  state.ship.y = 340;
  state.ship.vx = 18;
  state.ship.vy = 8;
  state.ship.angle = 0.3;
  state.selectedId = 'shepherd';
  state.fuel = 68;
  state.hull = 92;
  state.samples = 3;
  state.data = 74;
  state.sols = 12;
  state.scanPulse = 0.55;
  findPlanet(state.world, 'shepherd').scanned = true;
  findPlanet(state.world, 'halcyon').scanned = true;
  state.world.sites.forEach((site) => { site.revealed = true; });
  state.heatShield = true;
  state.routeDiscount = true;
  state.log = [
    'Scan: Pale Shepherd: Ice rings (+6 DATA).',
    'Beacon relay: routes cost 20% less fuel.',
    'Heat shield fitted: Cinder Vale open.',
  ];
}

function stageSurface(state) {
  const planet = findPlanet(state.world, 'verdigris');
  planet.scanned = true;
  planet.landed = true;
  planet.samplesLeft = 1;
  state.mode = 'surface';
  state.surface = { planetId: 'verdigris', layout: surfaceLayoutFor(planet) };
  state.surface.layout.crystals[0].taken = true;
  state.surface.layout.crystals[1].taken = true;
  state.rover.x = 560;
  state.fuel = 63;
  state.hull = 88;
  state.samples = 5;
  state.data = 74;
  state.sols = 14;
  state.log = [
    'Discovery: Singing Moss Flats (+18 DATA).',
    'Sample secured (5/8).',
    'Geyser ahead: hull at risk.',
  ];
}

function stageDiscovery(state) {
  state.ship.x = 470;
  state.ship.y = 400;
  state.ship.vx = 36;
  state.ship.vy = -44;
  state.ship.angle = -0.87;
  state.selectedId = 'shepherd';
  state.fuel = 58;
  state.hull = 90;
  state.samples = 6;
  state.data = 96;
  state.sols = 17;
  const shepherd = findPlanet(state.world, 'shepherd');
  shepherd.scanned = true;
  shepherd.landed = true;
  state.world.sites.forEach((site) => { site.revealed = true; });
  state.heatShield = true;
  state.routeDiscount = true;
  showDiscoveryBanner(state, 'DISCOVERY', 'Singing Ice Shelf', '+40 DATA · ROUTES -20% FUEL');
  state.bannerTimer = 4.5;
  state.log = [
    'Discovery: Singing Ice Shelf (+40 DATA).',
    'Relay discount: Far Lantern route reopened.',
    'Storm in 13 sols: dock home after crystals.',
  ];
  stageTrail(state);
}

export function stageShot(state, shotName) {
  if (shotName === 'cover') stageCover(state);
  else if (shotName === 'scan') stageScan(state);
  else if (shotName === 'surface') stageSurface(state);
  else if (shotName === 'discovery') stageDiscovery(state);
  else return false;
  return true;
}

export function noteShotStaged(state, shotName) {
  addLogEntry(state, 'Staged view: ' + shotName + '.');
}
