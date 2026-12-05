// Game boot and loop: wires input to the expedition state, steps flight and rover physics,
// checks landings, samples, hazards and sites, then draws the chart or surface plus the HUD.
import { playDiscoveryChime, playSampleClink, playScanPing } from './audio.js';
import { createInput } from './input.js';
import { stepRoverDrive, stepShipFlight } from './physics.js';
import { drawChartScene } from './render-chart.js';
import { drawDiscoveryBanner, drawEndOverlay, drawHudPanel } from './render-hud.js';
import { drawSurfaceScene } from './render-surface.js';
import { stageShot } from './shots.js';
import {
  addLogEntry,
  checkExpeditionEnd,
  collectSurfaceSample,
  createExpeditionState,
  landOnSelectedPlanet,
  liftOffToChart,
  runLongRangeScan,
  visitRevealedSite,
} from './state.js';
import { distanceBetween } from './world.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
let state = createExpeditionState();

const shotName = new URLSearchParams(window.location.search).get('shot');
const shotMode = shotName ? stageShot(state, shotName) : false;

function handleScan() {
  if (shotMode) return;
  const findings = runLongRangeScan(state);
  playScanPing();
  if (findings.length > 2) playDiscoveryChime();
}

function handleLand() {
  if (shotMode) return;
  if (state.mode === 'surface') {
    if (liftOffToChart(state)) playDiscoveryChime();
    return;
  }
  const landed = landOnSelectedPlanet(state);
  if (landed) playDiscoveryChime();
}

function handleFieldClick(x, y) {
  if (shotMode || state.mode !== 'chart') return;
  for (const planet of state.world.planets) {
    if (Math.hypot(x - planet.x, y - planet.y) <= planet.r + 14) {
      state.selectedId = planet.id;
      addLogEntry(state, 'Route plotted to ' + planet.name + '.');
      return;
    }
  }
  state.waypoint = { x, y };
}

function handleRestart() {
  if (shotMode) return;
  state = createExpeditionState();
}

const input = createInput(canvas, {
  onScan: handleScan,
  onLand: handleLand,
  onFieldClick: handleFieldClick,
  onRestart: handleRestart,
});

function updateChart(dt) {
  stepShipFlight(state, input, dt);
  state.nearPlanetId = null;
  for (const planet of state.world.planets) {
    if (distanceBetween(state.ship, planet) <= planet.r + 44) state.nearPlanetId = planet.id;
  }
  for (const site of state.world.sites) {
    if (site.revealed && distanceBetween(state.ship, site) < 34) visitRevealedSite(state, site);
  }
}

function updateSurface(dt) {
  stepRoverDrive(state, input, dt);
  const layout = state.surface.layout;
  for (const crystal of layout.crystals) {
    if (!crystal.taken && Math.abs(state.rover.x - crystal.x) < 30) {
      collectSurfaceSample(state, crystal);
      playSampleClink();
    }
  }
  for (const hazard of layout.hazards) {
    if (state.rover.x >= hazard.x && state.rover.x <= hazard.x + hazard.w) {
      state.hull = Math.max(0, state.hull - 7 * dt);
    }
  }
}

function update(dt) {
  if (state.ended) return;
  if (state.mode === 'chart') updateChart(dt);
  else updateSurface(dt);
  if (state.scanPulse > 0) state.scanPulse = Math.max(0, state.scanPulse - dt * 0.55);
  if (state.bannerTimer > 0) state.bannerTimer -= dt;
  checkExpeditionEnd(state);
}

function draw(time) {
  if (state.mode === 'chart') drawChartScene(ctx, state, time);
  else drawSurfaceScene(ctx, state, time);
  drawHudPanel(ctx, state);
  drawDiscoveryBanner(ctx, state);
  drawEndOverlay(ctx, state);
}

let lastTimestamp = performance.now();
function frame(timestamp) {
  const dt = Math.min(0.05, (timestamp - lastTimestamp) / 1000);
  lastTimestamp = timestamp;
  if (shotMode) {
    draw(1.35);
  } else {
    update(dt);
    draw(timestamp / 1000);
  }
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
