// Expedition state: resources, the discovery log, scanning, landing, collecting, and win/lose checks.
import { GOAL } from './config.js';
import { createWorld, distanceBetween, findPlanet, plotRouteCost, surfaceLayoutFor } from './world.js';

export function createExpeditionState() {
  const world = createWorld();
  return {
    world,
    mode: 'chart',
    ship: { x: 176, y: 512, vx: 0, vy: 0, angle: -0.5 },
    rover: { x: 150, vx: 0 },
    fuel: 100,
    hull: 100,
    samples: 0,
    data: 0,
    sols: 0,
    selectedId: 'halcyon',
    heatShield: false,
    routeDiscount: false,
    waypoint: null,
    nearPlanetId: null,
    surface: null,
    log: ['Expedition opened at Hearth Anchorage.', 'Plot a route: click a planet, then burn.'],
    banner: null,
    bannerTimer: 0,
    scanPulse: 0,
    thrustVisual: 0,
    particles: [],
    ended: null,
  };
}

export function addLogEntry(state, text) {
  state.log.push(text);
  if (state.log.length > 14) state.log.shift();
}

export function showDiscoveryBanner(state, title, line, sub) {
  state.banner = { title, line, sub };
  state.bannerTimer = 4.5;
}

export function selectedPlanet(state) {
  return findPlanet(state.world, state.selectedId);
}

export function runLongRangeScan(state) {
  if (state.mode !== 'chart' || state.ended) return [];
  state.sols += 1;
  state.scanPulse = 1;
  const findings = [];
  for (const planet of state.world.planets) {
    if (!planet.scanned && distanceBetween(state.ship, planet) < 360) {
      planet.scanned = true;
      state.data += 6;
      findings.push(planet.name + ': ' + planet.trait + ' (+6 DATA)');
      if (planet.id === 'shepherd') {
        const cache = state.world.sites.find((site) => site.id === 'cache');
        if (cache && !cache.revealed) {
          cache.revealed = true;
          findings.push('Fuel Cache revealed beyond the rings.');
        }
      }
    }
  }
  for (const site of state.world.sites) {
    if (!site.revealed && distanceBetween(state.ship, site) < 300) {
      site.revealed = true;
      findings.push(site.name + ' located on chart.');
    }
  }
  if (findings.length === 0) addLogEntry(state, 'Scan answered: nothing new in range.');
  for (const finding of findings) addLogEntry(state, 'Scan: ' + finding);
  return findings;
}

export function landOnSelectedPlanet(state) {
  const planet = selectedPlanet(state);
  if (!planet || state.mode !== 'chart') return false;
  if (distanceBetween(state.ship, planet) > planet.r + 44) return false;
  if (Math.hypot(state.ship.vx, state.ship.vy) > 110) {
    addLogEntry(state, 'Too fast to land. Brake with reverse thrust.');
    return false;
  }
  if (planet.id === 'cinder' && !state.heatShield) {
    addLogEntry(state, 'Cinder Vale is too hot. Fit a heat shield at Halcyon Reef first.');
    return false;
  }
  state.fuel = Math.max(0, state.fuel - 3);
  state.sols += 1;
  state.mode = 'surface';
  state.surface = { planetId: planet.id, layout: surfaceLayoutFor(planet) };
  state.rover.x = 150;
  state.rover.vx = 0;
  state.ship.vx = 0;
  state.ship.vy = 0;
  if (!planet.landed) {
    planet.landed = true;
    state.data += planet.data;
    showDiscoveryBanner(state, 'DISCOVERY', planet.discovery, '+' + planet.data + ' DATA · ' + planet.name.toUpperCase());
    addLogEntry(state, 'Discovery: ' + planet.discovery + ' (+' + planet.data + ' DATA).');
    if (planet.id === 'halcyon' && !state.heatShield) {
      state.heatShield = true;
      addLogEntry(state, 'Heat shield fitted: Cinder Vale is open now.');
    }
  } else {
    addLogEntry(state, 'Landed on ' + planet.name + ' again.');
  }
  return true;
}

export function liftOffToChart(state) {
  if (state.mode !== 'surface' || !state.surface) return false;
  const planet = findPlanet(state.world, state.surface.planetId);
  if (Math.abs(state.rover.x - state.surface.layout.landerX) > 70) {
    addLogEntry(state, 'Return the rover to the lander to lift off.');
    return false;
  }
  state.fuel = Math.max(0, state.fuel - 3);
  state.mode = 'chart';
  state.surface = null;
  if (planet) {
    state.ship.x = planet.x;
    state.ship.y = planet.y - planet.r - 34;
    addLogEntry(state, 'Lifted off from ' + planet.name + '.');
  }
  return true;
}

export function collectSurfaceSample(state, crystal) {
  crystal.taken = true;
  state.samples += 1;
  const planet = findPlanet(state.world, state.surface.planetId);
  if (planet) planet.samplesLeft = Math.max(0, planet.samplesLeft - 1);
  addLogEntry(state, 'Sample secured (' + state.samples + '/' + GOAL.samples + ').');
}

export function visitRevealedSite(state, site) {
  if (site.visited) return;
  site.visited = true;
  if (site.kind === 'fuel') {
    state.fuel = Math.min(100, state.fuel + 35);
    showDiscoveryBanner(state, 'FUEL CACHE', 'Tanks topped up', '+35 FUEL · ROUTE REOPENED');
    addLogEntry(state, 'Fuel Cache: +35 FUEL. The far route is open again.');
  } else {
    state.data += 20;
    state.routeDiscount = true;
    showDiscoveryBanner(state, 'QUIET BEACON', 'Old survey relay', '+20 DATA · ROUTES -20% FUEL');
    addLogEntry(state, 'Beacon relay online: every route costs 20% less fuel.');
  }
}

export function checkExpeditionEnd(state) {
  if (state.ended) return state.ended;
  const homeDist = distanceBetween(state.ship, state.world.home);
  if (state.mode === 'chart' && homeDist < 64 && state.data >= GOAL.data && state.samples >= GOAL.samples) {
    state.ended = { won: true, reason: 'Ledger complete. The expedition came home rich.' };
  } else if (state.hull <= 0) {
    state.ended = { won: false, reason: 'Hull breached. The ledger ends here.' };
  } else if (state.sols > GOAL.sols) {
    state.ended = { won: false, reason: 'Thirty sols spent. Relief ship takes over.' };
  } else if (state.fuel <= 0 && state.mode === 'chart' && Math.hypot(state.ship.vx, state.ship.vy) < 4 && homeDist > 90) {
    state.ended = { won: false, reason: 'Stranded without fuel, far from home.' };
  }
  if (state.ended) addLogEntry(state, state.ended.reason);
  return state.ended;
}

export function routeSummaryFor(state, planet) {
  if (!planet) return null;
  const cost = plotRouteCost(state.ship, planet);
  if (state.routeDiscount) cost.fuel = Math.max(3, Math.ceil(cost.fuel * 0.8));
  return cost;
}

export function stormSolsLeft(state) {
  return Math.max(0, GOAL.sols - Math.floor(state.sols));
}
