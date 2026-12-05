// Surface rendering: tinted sky, mountain layers, textured terrain, the lander, the rover,
// glowing sample crystals, and hazard zones with animated plumes.
import { COLORS, FIELD_W, VIEW_H } from './config.js';
import { mulberry32, seedFromString } from './random.js';
import { findPlanet, terrainHeightAt } from './world.js';

const SKY_BY_KIND = {
  verdant: ['#0c2b3a', '#14532d'],
  banded: ['#082f49', '#155e75'],
  cratered: ['#2b1206', '#7c2d12'],
  ringed: ['#1c1a2e', '#4a4230'],
  violet: ['#1e1038', '#4c1d95'],
  golden: ['#2b1d05', '#92600a'],
};

export function drawSurfaceSky(ctx, planet) {
  const colors = SKY_BY_KIND[planet.kind] || SKY_BY_KIND.verdant;
  const grad = ctx.createLinearGradient(0, 0, 0, VIEW_H);
  grad.addColorStop(0, colors[0]);
  grad.addColorStop(1, colors[1]);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, FIELD_W, VIEW_H);
  ctx.fillStyle = 'rgba(255,240,200,0.9)';
  ctx.beginPath();
  ctx.arc(700, 110, 34, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,240,200,0.16)';
  ctx.beginPath();
  ctx.arc(700, 110, 62, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(190,215,255,0.85)';
  ctx.beginPath();
  ctx.arc(196, 132, 26, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(190,215,255,0.5)';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.ellipse(196, 132, 46, 12, -0.3, 0, Math.PI * 2);
  ctx.stroke();
  const rng = mulberry32(seedFromString('stars-' + planet.id));
  ctx.fillStyle = 'rgba(230,240,255,0.8)';
  for (let i = 0; i < 90; i++) {
    ctx.beginPath();
    ctx.arc(rng() * FIELD_W, rng() * 300, 0.8 + rng() * 1.6, 0, Math.PI * 2);
    ctx.fill();
  }
}

export function drawMountainLayers(ctx, planet) {
  const rng = mulberry32(seedFromString('mountains-' + planet.id));
  const layers = [
    { base: 470, amp: 90, color: 'rgba(10,16,34,0.55)' },
    { base: 520, amp: 60, color: 'rgba(8,12,26,0.75)' },
  ];
  for (const layer of layers) {
    ctx.fillStyle = layer.color;
    ctx.beginPath();
    ctx.moveTo(0, layer.base);
    for (let x = 0; x <= FIELD_W; x += 72) ctx.lineTo(x, layer.base - rng() * layer.amp);
    ctx.lineTo(FIELD_W, VIEW_H);
    ctx.lineTo(0, VIEW_H);
    ctx.closePath();
    ctx.fill();
  }
}

export function drawTexturedTerrain(ctx, layout) {
  ctx.beginPath();
  ctx.moveTo(0, VIEW_H);
  for (const point of layout.terrain) ctx.lineTo(point.x, point.y);
  ctx.lineTo(FIELD_W, VIEW_H);
  ctx.closePath();
  const grad = ctx.createLinearGradient(0, 500, 0, VIEW_H);
  grad.addColorStop(0, '#5b4a35');
  grad.addColorStop(1, '#241a10');
  ctx.fillStyle = grad;
  ctx.fill();
  ctx.strokeStyle = '#d9c9a3';
  ctx.lineWidth = 3;
  ctx.beginPath();
  layout.terrain.forEach((point, i) => (i === 0 ? ctx.moveTo(point.x, point.y) : ctx.lineTo(point.x, point.y)));
  ctx.stroke();
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  for (const rock of layout.rocks) {
    const y = terrainHeightAt(layout, rock.x);
    ctx.beginPath();
    ctx.arc(rock.x, y + 8, rock.s, 0, Math.PI * 2);
    ctx.fill();
  }
}

export function drawSampleCrystals(ctx, layout, time) {
  for (const crystal of layout.crystals) {
    if (crystal.taken) continue;
    const groundY = terrainHeightAt(layout, crystal.x);
    const pulse = 0.75 + Math.sin(time * 3 + crystal.x) * 0.25;
    ctx.fillStyle = 'rgba(62,230,196,' + 0.18 * pulse + ')';
    ctx.beginPath();
    ctx.arc(crystal.x, groundY - 16, 30, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#5ff2d0';
    for (const [dx, h] of [[-10, 26], [0, 38], [11, 22]]) {
      ctx.beginPath();
      ctx.moveTo(crystal.x + dx - 6, groundY);
      ctx.lineTo(crystal.x + dx, groundY - h);
      ctx.lineTo(crystal.x + dx + 6, groundY);
      ctx.closePath();
      ctx.fill();
    }
    ctx.textAlign = 'center';
    ctx.fillStyle = COLORS.ink;
    ctx.font = '700 14px sans-serif';
    ctx.fillText('SAMPLE', crystal.x, groundY - 52);
    ctx.textAlign = 'left';
  }
}

export function drawHazardZones(ctx, layout, time) {
  for (const hazard of layout.hazards) {
    const groundY = terrainHeightAt(layout, hazard.x + hazard.w / 2);
    ctx.fillStyle = 'rgba(255,122,102,0.18)';
    ctx.fillRect(hazard.x, groundY - 90, hazard.w, 90);
    ctx.strokeStyle = COLORS.coral;
    ctx.lineWidth = 2;
    ctx.strokeRect(hazard.x, groundY - 90, hazard.w, 90);
    if (hazard.kind === 'geyser') {
      const plume = 46 + Math.sin(time * 5 + hazard.x) * 16;
      ctx.fillStyle = 'rgba(190,240,255,0.75)';
      ctx.beginPath();
      ctx.moveTo(hazard.x + hazard.w / 2 - 9, groundY);
      ctx.lineTo(hazard.x + hazard.w / 2, groundY - plume);
      ctx.lineTo(hazard.x + hazard.w / 2 + 9, groundY);
      ctx.closePath();
      ctx.fill();
    }
    ctx.textAlign = 'center';
    ctx.fillStyle = COLORS.coral;
    ctx.font = '700 14px sans-serif';
    ctx.fillText(hazard.kind.toUpperCase(), hazard.x + hazard.w / 2, groundY - 100);
    ctx.textAlign = 'left';
  }
}

export function drawLander(ctx, layout) {
  const x = layout.landerX;
  const groundY = terrainHeightAt(layout, x);
  ctx.strokeStyle = '#cfd9e8';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(x - 22, groundY - 44);
  ctx.lineTo(x - 34, groundY);
  ctx.moveTo(x + 22, groundY - 44);
  ctx.lineTo(x + 34, groundY);
  ctx.stroke();
  const body = ctx.createLinearGradient(x, groundY - 96, x, groundY - 40);
  body.addColorStop(0, '#f4f8ff');
  body.addColorStop(1, '#7d97b8');
  ctx.fillStyle = body;
  ctx.fillRect(x - 30, groundY - 96, 60, 56);
  ctx.fillStyle = '#ffd166';
  ctx.beginPath();
  ctx.arc(x, groundY - 76, 10, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#cfd9e8';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(x + 26, groundY - 104, 13, Math.PI * 0.8, Math.PI * 1.9);
  ctx.stroke();
  ctx.textAlign = 'center';
  ctx.fillStyle = COLORS.ink;
  ctx.font = '700 15px sans-serif';
  ctx.fillText('LANDER', x, groundY - 132);
  ctx.textAlign = 'left';
}

export function drawRover(ctx, state) {
  const layout = state.surface.layout;
  const x = state.rover.x;
  const groundY = terrainHeightAt(layout, x);
  for (const particle of state.particles) {
    if (particle.kind !== 'dust') continue;
    ctx.fillStyle = 'rgba(217,201,163,' + Math.max(0, particle.life) + ')';
    ctx.beginPath();
    ctx.arc(particle.x, particle.y, particle.size, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = '#e8eef7';
  ctx.fillRect(x - 46, groundY - 54, 92, 30);
  ctx.fillStyle = '#31517d';
  ctx.fillRect(x - 46, groundY - 54, 92, 9);
  ctx.strokeStyle = '#e8eef7';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(x + 20, groundY - 54);
  ctx.lineTo(x + 20, groundY - 92);
  ctx.stroke();
  ctx.fillStyle = '#ffd166';
  ctx.fillRect(x + 10, groundY - 104, 22, 14);
  ctx.strokeStyle = '#e8eef7';
  ctx.beginPath();
  ctx.moveTo(x + 46, groundY - 40);
  ctx.lineTo(x + 70, groundY - 22);
  ctx.stroke();
  for (const dx of [-32, 0, 32]) {
    ctx.fillStyle = '#1b2436';
    ctx.beginPath();
    ctx.arc(x + dx, groundY - 12, 13, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#9fc4e8';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(x + dx, groundY - 12, 13, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.textAlign = 'center';
  ctx.fillStyle = COLORS.ink;
  ctx.font = '700 15px sans-serif';
  ctx.fillText('ROVER', x, groundY - 102);
  ctx.textAlign = 'left';
}

export function drawSurfaceScene(ctx, state, time) {
  const planet = findPlanet(state.world, state.surface.planetId);
  const layout = state.surface.layout;
  drawSurfaceSky(ctx, planet);
  drawMountainLayers(ctx, planet);
  drawTexturedTerrain(ctx, layout);
  drawHazardZones(ctx, layout, time);
  drawSampleCrystals(ctx, layout, time);
  drawLander(ctx, layout);
  drawRover(ctx, state);
  ctx.fillStyle = COLORS.ink;
  ctx.font = '700 30px sans-serif';
  ctx.fillText(planet.name.toUpperCase() + ' SURFACE', 24, 42);
  ctx.font = '600 16px sans-serif';
  ctx.fillStyle = COLORS.dim;
  ctx.fillText('A/D drive rover · collect SAMPLE crystals · avoid hazards · L at lander lifts off', 24, 68);
}
