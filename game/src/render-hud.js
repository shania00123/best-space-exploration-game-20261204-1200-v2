// The side panel: big resource figures, the selected-planet route card, scan/land buttons,
// the discovery log, the goal line, the discovery banner, and the end-of-expedition overlay.
import { COLORS, FIELD_W, GOAL, LAND_BUTTON, PANEL_W, PANEL_X, SCAN_BUTTON, VIEW_H } from './config.js';
import { routeSummaryFor, selectedPlanet, stormSolsLeft } from './state.js';

export function wrapLogLine(text, maxChars) {
  const words = text.split(' ');
  const lines = [];
  let current = '';
  for (const word of words) {
    if ((current + ' ' + word).trim().length > maxChars && current) {
      lines.push(current);
      current = word;
    } else {
      current = (current + ' ' + word).trim();
    }
  }
  if (current) lines.push(current);
  return lines.slice(0, 2);
}

function drawResourceRow(ctx, label, valueText, fraction, color, y) {
  ctx.fillStyle = COLORS.dim;
  ctx.font = '700 15px sans-serif';
  ctx.fillText(label, PANEL_X + 20, y);
  ctx.fillStyle = COLORS.ink;
  ctx.font = '700 30px sans-serif';
  ctx.textAlign = 'right';
  ctx.fillText(valueText, PANEL_X + PANEL_W - 20, y + 4);
  ctx.textAlign = 'left';
  ctx.fillStyle = 'rgba(255,255,255,0.10)';
  ctx.fillRect(PANEL_X + 20, y + 10, PANEL_W - 40, 10);
  ctx.fillStyle = color;
  ctx.fillRect(PANEL_X + 20, y + 10, (PANEL_W - 40) * Math.max(0, Math.min(1, fraction)), 10);
}

export function drawSelectedRouteCard(ctx, state) {
  const y = 318;
  ctx.fillStyle = 'rgba(255,255,255,0.05)';
  ctx.fillRect(PANEL_X + 16, y, PANEL_W - 32, 118);
  ctx.strokeStyle = COLORS.panelEdge;
  ctx.strokeRect(PANEL_X + 16, y, PANEL_W - 32, 118);
  if (state.mode === 'surface' && state.surface) {
    const planet = state.world.planets.find((p) => p.id === state.surface.planetId);
    ctx.fillStyle = COLORS.ink;
    ctx.font = '700 24px sans-serif';
    ctx.fillText(planet.name.toUpperCase(), PANEL_X + 32, y + 36);
    ctx.font = '600 17px sans-serif';
    ctx.fillStyle = COLORS.teal;
    ctx.fillText('SAMPLES LEFT HERE: ' + planet.samplesLeft, PANEL_X + 32, y + 66);
    ctx.fillStyle = COLORS.coral;
    ctx.fillText('HAZARDS DRAIN HULL', PANEL_X + 32, y + 92);
    return;
  }
  const planet = selectedPlanet(state);
  if (!planet) return;
  const cost = routeSummaryFor(state, planet);
  ctx.fillStyle = COLORS.ink;
  ctx.font = '700 24px sans-serif';
  ctx.fillText(planet.name.toUpperCase(), PANEL_X + 32, y + 36);
  ctx.font = '700 19px sans-serif';
  ctx.fillStyle = COLORS.gold;
  ctx.fillText('ROUTE ' + cost.fuel + ' FUEL · ' + cost.sols + ' SOLS', PANEL_X + 32, y + 66);
  ctx.font = '600 16px sans-serif';
  ctx.fillStyle = planet.scanned ? COLORS.teal : COLORS.dim;
  ctx.fillText(planet.scanned ? planet.trait + ' · SAMPLES +' + planet.samplesLeft : 'UNSCANNED — SCAN REVEALS TRAIT', PANEL_X + 32, y + 92);
  ctx.font = '700 14px sans-serif';
  if (planet.id === 'cinder' && !state.heatShield) {
    ctx.fillStyle = COLORS.coral;
    ctx.fillText('HEAT SHIELD REQUIRED — LAND HALCYON FIRST', PANEL_X + 32, y + 112);
  } else if (state.routeDiscount) {
    ctx.fillStyle = COLORS.teal;
    ctx.fillText('RELAY DISCOUNT -20% FUEL · STORM IN ' + stormSolsLeft(state) + ' SOLS', PANEL_X + 32, y + 112);
  } else {
    ctx.fillStyle = COLORS.dim;
    ctx.fillText('STORM FRONT IN ' + stormSolsLeft(state) + ' SOLS', PANEL_X + 32, y + 112);
  }
}

export function drawActionButtons(ctx, state) {
  const landLabel = state.mode === 'surface' ? 'LIFT OFF' : 'LAND';
  const landReady = state.mode === 'surface' || Boolean(state.nearPlanetId);
  for (const [rect, label, ready] of [[SCAN_BUTTON, 'SCAN · 1 SOL', state.mode === 'chart'], [LAND_BUTTON, landLabel, landReady]]) {
    ctx.fillStyle = ready ? '#14532d' : '#1b2436';
    ctx.fillRect(rect.x, rect.y, rect.w, rect.h);
    ctx.strokeStyle = ready ? COLORS.teal : COLORS.panelEdge;
    ctx.lineWidth = 2;
    ctx.strokeRect(rect.x, rect.y, rect.w, rect.h);
    ctx.textAlign = 'center';
    ctx.fillStyle = ready ? COLORS.ink : COLORS.dim;
    ctx.font = '700 18px sans-serif';
    ctx.fillText(label, rect.x + rect.w / 2, rect.y + 34);
    ctx.textAlign = 'left';
  }
}

export function drawDiscoveryLog(ctx, state) {
  const y = 532;
  ctx.fillStyle = COLORS.gold;
  ctx.font = '700 17px sans-serif';
  ctx.fillText('DISCOVERY LOG', PANEL_X + 20, y);
  ctx.font = '500 15px sans-serif';
  let cursorY = y + 24;
  const recent = state.log.slice(-5);
  for (const entry of recent) {
    for (const line of wrapLogLine(entry, 38)) {
      ctx.fillStyle = COLORS.ink;
      ctx.fillText('• ' + line, PANEL_X + 20, cursorY);
      cursorY += 20;
    }
  }
}

export function drawHudPanel(ctx, state) {
  ctx.fillStyle = COLORS.panel;
  ctx.fillRect(PANEL_X, 0, PANEL_W, VIEW_H);
  ctx.strokeStyle = COLORS.panelEdge;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(PANEL_X, 0);
  ctx.lineTo(PANEL_X, VIEW_H);
  ctx.stroke();
  ctx.fillStyle = COLORS.ink;
  ctx.font = '700 24px sans-serif';
  ctx.fillText('EXPEDITION', PANEL_X + 20, 40);
  drawResourceRow(ctx, 'FUEL', String(Math.round(state.fuel)), state.fuel / 100, COLORS.gold, 76);
  drawResourceRow(ctx, 'HULL', String(Math.round(state.hull)), state.hull / 100, COLORS.coral, 128);
  drawResourceRow(ctx, 'SAMPLES', state.samples + '/' + GOAL.samples, state.samples / GOAL.samples, COLORS.teal, 180);
  drawResourceRow(ctx, 'DATA', state.data + '/' + GOAL.data, state.data / GOAL.data, '#7dd3fc', 232);
  drawResourceRow(ctx, 'SOLS', Math.floor(state.sols) + '/' + GOAL.sols, state.sols / GOAL.sols, '#c4b5fd', 284);
  drawSelectedRouteCard(ctx, state);
  drawActionButtons(ctx, state);
  drawDiscoveryLog(ctx, state);
  ctx.fillStyle = COLORS.dim;
  ctx.font = '600 14px sans-serif';
  ctx.fillText('GOAL: DATA ' + GOAL.data + ' · SAMPLES ' + GOAL.samples + ' · DOCK HOME', PANEL_X + 20, VIEW_H - 16);
}

export function drawDiscoveryBanner(ctx, state) {
  if (!state.banner || state.bannerTimer <= 0) return;
  const w = 500;
  const x = 24;
  const y = 84;
  ctx.fillStyle = 'rgba(6,10,24,0.92)';
  ctx.fillRect(x, y, w, 122);
  ctx.strokeStyle = COLORS.gold;
  ctx.lineWidth = 3;
  ctx.strokeRect(x, y, w, 122);
  ctx.textAlign = 'center';
  ctx.fillStyle = COLORS.gold;
  ctx.font = '700 22px sans-serif';
  ctx.fillText('★ ' + state.banner.title + ' ★', x + w / 2, y + 36);
  ctx.fillStyle = COLORS.ink;
  ctx.font = '700 34px sans-serif';
  ctx.fillText(state.banner.line, x + w / 2, y + 76);
  ctx.fillStyle = COLORS.teal;
  ctx.font = '700 18px sans-serif';
  ctx.fillText(state.banner.sub, x + w / 2, y + 104);
  ctx.textAlign = 'left';
}

export function drawEndOverlay(ctx, state) {
  if (!state.ended) return;
  ctx.fillStyle = 'rgba(3,5,14,0.78)';
  ctx.fillRect(0, 0, FIELD_W, VIEW_H);
  ctx.textAlign = 'center';
  ctx.fillStyle = state.ended.won ? COLORS.gold : COLORS.coral;
  ctx.font = '700 44px sans-serif';
  ctx.fillText(state.ended.won ? 'EXPEDITION COMPLETE' : 'EXPEDITION LOST', FIELD_W / 2, 300);
  ctx.fillStyle = COLORS.ink;
  ctx.font = '600 21px sans-serif';
  ctx.fillText(state.ended.reason, FIELD_W / 2, 344);
  ctx.font = '700 24px sans-serif';
  ctx.fillText('DATA ' + state.data + ' · SAMPLES ' + state.samples + ' · SOLS ' + Math.floor(state.sols), FIELD_W / 2, 392);
  ctx.fillStyle = COLORS.teal;
  ctx.font = '700 19px sans-serif';
  ctx.fillText('PRESS R FOR A NEW EXPEDITION', FIELD_W / 2, 436);
  ctx.textAlign = 'left';
}
