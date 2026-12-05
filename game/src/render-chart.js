// Chart rendering: nebula starfield, range rings, textured planets, sites, the plotted route,
// the scan pulse, and the ship with its thrust trail and drift line.
import { COLORS, FIELD_W, VIEW_H } from './config.js';
import { mulberry32, seedFromString } from './random.js';
import { routeSummaryFor } from './state.js';

const STARFIELD = (() => {
  const rng = mulberry32(20261204);
  const stars = [];
  for (let i = 0; i < 260; i++) stars.push({ x: rng() * FIELD_W, y: rng() * VIEW_H, r: 0.8 + rng() * 2.2, warm: rng() > 0.7 });
  return stars;
})();

export function drawSpaceBackdrop(ctx) {
  const grad = ctx.createLinearGradient(0, 0, FIELD_W, VIEW_H);
  grad.addColorStop(0, '#070d24');
  grad.addColorStop(0.55, '#0a1230');
  grad.addColorStop(1, '#120b2e');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, FIELD_W, VIEW_H);
  const nebulae = [
    { x: 220, y: 150, r: 230, color: 'rgba(62,230,196,0.10)' },
    { x: 640, y: 420, r: 270, color: 'rgba(150,90,255,0.12)' },
    { x: 470, y: 640, r: 210, color: 'rgba(255,150,90,0.08)' },
  ];
  for (const nebula of nebulae) {
    const glow = ctx.createRadialGradient(nebula.x, nebula.y, 10, nebula.x, nebula.y, nebula.r);
    glow.addColorStop(0, nebula.color);
    glow.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(nebula.x - nebula.r, nebula.y - nebula.r, nebula.r * 2, nebula.r * 2);
  }
  for (const star of STARFIELD) {
    ctx.fillStyle = star.warm ? 'rgba(255,220,170,0.9)' : 'rgba(210,230,255,0.85)';
    ctx.beginPath();
    ctx.arc(star.x, star.y, star.r, 0, Math.PI * 2);
    ctx.fill();
  }
}

export function drawRangeRings(ctx, home) {
  ctx.strokeStyle = 'rgba(120,170,255,0.16)';
  ctx.lineWidth = 1.5;
  for (const radius of [150, 300, 450, 600]) {
    ctx.beginPath();
    ctx.arc(home.x, home.y, radius, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.fillStyle = 'rgba(157,180,214,0.8)';
  ctx.font = '600 13px sans-serif';
  ctx.fillText('RANGE RINGS FROM HOME', 24, 706);
}

const PLANET_PALETTES = {
  verdant: ['#7fe0a8', '#2e9e6b', '#14532d'],
  banded: ['#9be8ff', '#3aa7c9', '#155e75'],
  cratered: ['#ffb08a', '#d96f3f', '#7c2d12'],
  ringed: ['#f3ead2', '#cdbb8a', '#8a7648'],
  violet: ['#d8b4fe', '#8b5cf6', '#4c1d95'],
  golden: ['#ffe29a', '#f5b93f', '#92600a'],
};

export function drawTexturedPlanet(ctx, planet, selected, time) {
  const palette = PLANET_PALETTES[planet.kind];
  const rng = mulberry32(seedFromString('tex-' + planet.id));
  if (planet.kind === 'ringed') {
    ctx.strokeStyle = 'rgba(243,234,210,0.55)';
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.ellipse(planet.x, planet.y, planet.r * 1.55, planet.r * 0.42, -0.28, Math.PI, Math.PI * 2);
    ctx.stroke();
  }
  const glow = ctx.createRadialGradient(planet.x, planet.y, planet.r * 0.7, planet.x, planet.y, planet.r * 1.5);
  glow.addColorStop(0, 'rgba(160,210,255,0.20)');
  glow.addColorStop(1, 'rgba(160,210,255,0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(planet.x, planet.y, planet.r * 1.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.save();
  ctx.beginPath();
  ctx.arc(planet.x, planet.y, planet.r, 0, Math.PI * 2);
  ctx.clip();
  const body = ctx.createRadialGradient(planet.x - planet.r * 0.4, planet.y - planet.r * 0.4, planet.r * 0.2, planet.x, planet.y, planet.r * 1.25);
  body.addColorStop(0, palette[0]);
  body.addColorStop(0.55, palette[1]);
  body.addColorStop(1, palette[2]);
  ctx.fillStyle = body;
  ctx.fillRect(planet.x - planet.r, planet.y - planet.r, planet.r * 2, planet.r * 2);
  if (planet.kind === 'banded' || planet.kind === 'ringed') {
    for (let i = 0; i < 5; i++) {
      ctx.fillStyle = i % 2 ? 'rgba(255,255,255,0.18)' : 'rgba(0,0,0,0.14)';
      ctx.fillRect(planet.x - planet.r, planet.y - planet.r + i * planet.r * 0.4, planet.r * 2, planet.r * 0.2);
    }
  } else if (planet.kind === 'verdant' || planet.kind === 'violet') {
    for (let i = 0; i < 7; i++) {
      ctx.fillStyle = i % 2 ? 'rgba(255,255,255,0.24)' : 'rgba(0,0,0,0.20)';
      ctx.beginPath();
      ctx.ellipse(planet.x + (rng() - 0.5) * planet.r * 1.3, planet.y + (rng() - 0.5) * planet.r * 1.3, 8 + rng() * 16, 5 + rng() * 9, rng() * 3, 0, Math.PI * 2);
      ctx.fill();
    }
  } else {
    for (let i = 0; i < 9; i++) {
      ctx.strokeStyle = 'rgba(0,0,0,0.25)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(planet.x + (rng() - 0.5) * planet.r * 1.4, planet.y + (rng() - 0.5) * planet.r * 1.4, 4 + rng() * 9, 0, Math.PI * 2);
      ctx.stroke();
    }
  }
  const shade = ctx.createRadialGradient(planet.x + planet.r * 0.55, planet.y + planet.r * 0.3, planet.r * 0.3, planet.x, planet.y, planet.r * 1.3);
  shade.addColorStop(0, 'rgba(0,0,0,0)');
  shade.addColorStop(1, 'rgba(2,4,16,0.55)');
  ctx.fillStyle = shade;
  ctx.fillRect(planet.x - planet.r, planet.y - planet.r, planet.r * 2, planet.r * 2);
  ctx.restore();
  if (planet.kind === 'ringed') {
    ctx.strokeStyle = 'rgba(243,234,210,0.75)';
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.ellipse(planet.x, planet.y, planet.r * 1.55, planet.r * 0.42, -0.28, 0, Math.PI);
    ctx.stroke();
  }
  ctx.strokeStyle = selected ? COLORS.gold : 'rgba(220,240,255,0.5)';
  ctx.lineWidth = selected ? 3.5 : 1.5;
  ctx.beginPath();
  ctx.arc(planet.x, planet.y, planet.r + (selected ? 7 + Math.sin(time * 3) * 2 : 2), 0, Math.PI * 2);
  ctx.stroke();
  ctx.textAlign = 'center';
  ctx.fillStyle = COLORS.ink;
  ctx.font = '700 21px sans-serif';
  ctx.fillText(planet.name.toUpperCase(), planet.x, planet.y + planet.r + 28);
  ctx.font = '600 15px sans-serif';
  ctx.fillStyle = COLORS.teal;
  ctx.fillText('SAMPLES +' + planet.samplesLeft + ' · DATA +' + planet.data, planet.x, planet.y + planet.r + 50);
  if (planet.scanned) {
    ctx.fillStyle = COLORS.gold;
    ctx.font = '700 14px sans-serif';
    ctx.fillText(planet.trait.toUpperCase(), planet.x, planet.y - planet.r - 14);
  }
  ctx.textAlign = 'left';
}

export function drawHomeAnchorage(ctx, home) {
  ctx.strokeStyle = COLORS.teal;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(home.x, home.y, home.r, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = '#dff7ef';
  ctx.beginPath();
  ctx.moveTo(home.x, home.y - 18);
  ctx.lineTo(home.x + 14, home.y + 12);
  ctx.lineTo(home.x - 14, home.y + 12);
  ctx.closePath();
  ctx.fill();
  ctx.textAlign = 'center';
  ctx.fillStyle = COLORS.ink;
  ctx.font = '700 17px sans-serif';
  ctx.fillText('HEARTH ANCHORAGE', home.x + 10, home.y + home.r + 24);
  ctx.font = '600 13px sans-serif';
  ctx.fillStyle = COLORS.teal;
  ctx.fillText('HOME · DOCK TO WIN', home.x + 10, home.y + home.r + 44);
  ctx.textAlign = 'left';
}

export function drawSiteMarker(ctx, site) {
  if (!site.revealed) return;
  ctx.save();
  ctx.translate(site.x, site.y);
  ctx.fillStyle = site.kind === 'fuel' ? COLORS.gold : COLORS.teal;
  ctx.beginPath();
  ctx.moveTo(0, -16);
  ctx.lineTo(12, 0);
  ctx.lineTo(0, 16);
  ctx.lineTo(-12, 0);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
  ctx.textAlign = 'center';
  ctx.fillStyle = COLORS.ink;
  ctx.font = '700 15px sans-serif';
  ctx.fillText(site.name.toUpperCase(), site.x, site.y + 36);
  ctx.textAlign = 'left';
}

export function drawPlottedRoute(ctx, state) {
  const planet = state.world.planets.find((p) => p.id === state.selectedId);
  if (!planet) return;
  const cost = routeSummaryFor(state, planet);
  ctx.strokeStyle = COLORS.gold;
  ctx.lineWidth = 3;
  ctx.setLineDash([10, 8]);
  ctx.beginPath();
  ctx.moveTo(state.ship.x, state.ship.y);
  ctx.lineTo(planet.x, planet.y);
  ctx.stroke();
  ctx.setLineDash([]);
  const dx = planet.x - state.ship.x;
  const dy = planet.y - state.ship.y;
  const len = Math.hypot(dx, dy) || 1;
  const midX = state.ship.x + dx * 0.38 + (-dy / len) * 56;
  const midY = state.ship.y + dy * 0.38 + (dx / len) * 56;
  ctx.fillStyle = 'rgba(6,10,24,0.88)';
  ctx.fillRect(midX - 108, midY - 20, 216, 40);
  ctx.strokeStyle = COLORS.gold;
  ctx.lineWidth = 1.5;
  ctx.strokeRect(midX - 108, midY - 20, 216, 40);
  ctx.textAlign = 'center';
  ctx.fillStyle = COLORS.gold;
  ctx.font = '700 18px sans-serif';
  ctx.fillText('ROUTE ' + cost.fuel + ' FUEL · ' + cost.sols + ' SOLS', midX, midY + 6);
  ctx.textAlign = 'left';
}

export function drawScanPulse(ctx, state) {
  if (state.scanPulse <= 0) return;
  const progress = 1 - state.scanPulse;
  for (let i = 0; i < 3; i++) {
    const radius = 40 + progress * 330 - i * 46;
    if (radius <= 0) continue;
    ctx.strokeStyle = 'rgba(62,230,196,' + (0.75 - i * 0.2) + ')';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(state.ship.x, state.ship.y, radius, 0, Math.PI * 2);
    ctx.stroke();
  }
}

export function drawShipWithThrustTrail(ctx, state, time) {
  for (const particle of state.particles) {
    if (particle.kind !== 'thrust') continue;
    ctx.fillStyle = 'rgba(255,170,80,' + Math.max(0, particle.life) + ')';
    ctx.beginPath();
    ctx.arc(particle.x, particle.y, particle.size, 0, Math.PI * 2);
    ctx.fill();
  }
  const ship = state.ship;
  const speed = Math.hypot(ship.vx, ship.vy);
  if (speed > 10) {
    ctx.strokeStyle = 'rgba(255,255,255,0.65)';
    ctx.lineWidth = 2;
    ctx.setLineDash([6, 6]);
    ctx.beginPath();
    ctx.moveTo(ship.x, ship.y);
    ctx.lineTo(ship.x + (ship.vx / speed) * 74, ship.y + (ship.vy / speed) * 74);
    ctx.stroke();
    ctx.setLineDash([]);
  }
  ctx.save();
  ctx.translate(ship.x, ship.y);
  ctx.rotate(ship.angle);
  ctx.scale(1.32, 1.32);
  if (state.thrustVisual > 0.05) {
    const flame = 26 + state.thrustVisual * 34 + Math.sin(time * 24) * 6;
    const flameGrad = ctx.createLinearGradient(-34, 0, -34 - flame, 0);
    flameGrad.addColorStop(0, 'rgba(255,240,180,0.95)');
    flameGrad.addColorStop(0.5, 'rgba(255,150,60,0.8)');
    flameGrad.addColorStop(1, 'rgba(255,80,40,0)');
    ctx.fillStyle = flameGrad;
    ctx.beginPath();
    ctx.moveTo(-32, -9);
    ctx.lineTo(-34 - flame, 0);
    ctx.lineTo(-32, 9);
    ctx.closePath();
    ctx.fill();
  }
  const hull = ctx.createLinearGradient(0, -18, 0, 18);
  hull.addColorStop(0, '#f4f8ff');
  hull.addColorStop(0.5, '#9fc4e8');
  hull.addColorStop(1, '#4a6f9e');
  ctx.fillStyle = hull;
  ctx.beginPath();
  ctx.moveTo(48, 0);
  ctx.lineTo(18, -13);
  ctx.lineTo(-24, -16);
  ctx.lineTo(-36, -8);
  ctx.lineTo(-36, 8);
  ctx.lineTo(-24, 16);
  ctx.lineTo(18, 13);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#31517d';
  ctx.beginPath();
  ctx.moveTo(-8, -14);
  ctx.lineTo(-30, -30);
  ctx.lineTo(-18, -6);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(-8, 14);
  ctx.lineTo(-30, 30);
  ctx.lineTo(-18, 6);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#ffd166';
  ctx.beginPath();
  ctx.arc(16, 0, 8, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#123';
  ctx.beginPath();
  ctx.arc(18, 0, 4, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  ctx.textAlign = 'center';
  ctx.fillStyle = COLORS.ink;
  ctx.font = '700 16px sans-serif';
  ctx.fillText('KSV MERIDIAN', ship.x, ship.y - 46);
  ctx.textAlign = 'left';
}

export function drawChartScene(ctx, state, time) {
  drawSpaceBackdrop(ctx);
  drawRangeRings(ctx, state.world.home);
  drawHomeAnchorage(ctx, state.world.home);
  for (const planet of state.world.planets) drawTexturedPlanet(ctx, planet, planet.id === state.selectedId, time);
  drawPlottedRoute(ctx, state);
  for (const site of state.world.sites) drawSiteMarker(ctx, site);
  drawScanPulse(ctx, state);
  drawShipWithThrustTrail(ctx, state, time);
  ctx.fillStyle = COLORS.ink;
  ctx.font = '700 30px sans-serif';
  ctx.fillText('STARWARD LEDGER', 24, 42);
  ctx.font = '600 16px sans-serif';
  ctx.fillStyle = COLORS.dim;
  ctx.fillText('WASD thrust · SPACE scan · click planet to plot · L land', 24, 68);
  if (state.nearPlanetId) {
    ctx.fillStyle = 'rgba(6,10,24,0.9)';
    ctx.fillRect(250, 656, 380, 44);
    ctx.strokeStyle = COLORS.teal;
    ctx.strokeRect(250, 656, 380, 44);
    ctx.textAlign = 'center';
    ctx.fillStyle = COLORS.teal;
    ctx.font = '700 19px sans-serif';
    ctx.fillText('IN RANGE — PRESS L TO LAND', 440, 685);
    ctx.textAlign = 'left';
  }
}
