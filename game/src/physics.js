// Movement: ship thrust with visible drift, rover driving over terrain, and particle trails.
import { FIELD_W } from './config.js';
import { terrainHeightAt } from './world.js';

export function spawnThrustParticles(state, count) {
  const ship = state.ship;
  for (let i = 0; i < count; i++) {
    const back = ship.angle + Math.PI + (Math.random() - 0.5) * 0.5;
    state.particles.push({
      x: ship.x + Math.cos(ship.angle + Math.PI) * 40,
      y: ship.y + Math.sin(ship.angle + Math.PI) * 40,
      vx: Math.cos(back) * (60 + Math.random() * 70) + ship.vx * 0.4,
      vy: Math.sin(back) * (60 + Math.random() * 70) + ship.vy * 0.4,
      life: 0.7 + Math.random() * 0.5,
      size: 3 + Math.random() * 5,
      kind: 'thrust',
    });
  }
  if (state.particles.length > 260) state.particles.splice(0, state.particles.length - 260);
}

export function stepShipFlight(state, input, dt) {
  const ship = state.ship;
  let tx = 0;
  let ty = 0;
  if (input.keys.has('arrowleft') || input.keys.has('a')) tx -= 1;
  if (input.keys.has('arrowright') || input.keys.has('d')) tx += 1;
  if (input.keys.has('arrowup') || input.keys.has('w')) ty -= 1;
  if (input.keys.has('arrowdown') || input.keys.has('s')) ty += 1;
  const thrusting = (tx !== 0 || ty !== 0) && state.fuel > 0;
  state.thrustVisual = thrusting ? Math.min(1, state.thrustVisual + dt * 6) : Math.max(0, state.thrustVisual - dt * 4);
  if (thrusting) {
    const len = Math.hypot(tx, ty);
    ship.vx += (tx / len) * 150 * dt;
    ship.vy += (ty / len) * 150 * dt;
    ship.angle = Math.atan2(ty, tx);
    state.fuel = Math.max(0, state.fuel - 2.4 * dt);
    spawnThrustParticles(state, 2);
  }
  const damping = Math.exp(-0.22 * dt);
  ship.vx *= damping;
  ship.vy *= damping;
  ship.x += ship.vx * dt;
  ship.y += ship.vy * dt;
  ship.x = Math.max(30, Math.min(FIELD_W - 30, ship.x));
  ship.y = Math.max(70, Math.min(690, ship.y));
  const speed = Math.hypot(ship.vx, ship.vy);
  if (!thrusting && speed > 12) ship.angle = Math.atan2(ship.vy, ship.vx);
  if (speed > 8) state.sols += dt * 0.07;
  stepParticles(state, dt);
}

export function stepRoverDrive(state, input, dt) {
  const rover = state.rover;
  let drive = 0;
  if (input.keys.has('arrowleft') || input.keys.has('a')) drive -= 1;
  if (input.keys.has('arrowright') || input.keys.has('d')) drive += 1;
  rover.vx += drive * 240 * dt;
  rover.vx *= Math.exp(-3.2 * dt);
  rover.x += rover.vx * dt;
  rover.x = Math.max(40, Math.min(FIELD_W - 40, rover.x));
  if (Math.abs(rover.vx) > 30 && Math.random() < 0.5) {
    const groundY = terrainHeightAt(state.surface.layout, rover.x);
    state.particles.push({ x: rover.x - 20, y: groundY - 4, vx: -rover.vx * 0.3, vy: -18 - Math.random() * 20, life: 0.5, size: 3 + Math.random() * 3, kind: 'dust' });
  }
  stepParticles(state, dt);
}

export function stepParticles(state, dt) {
  for (const particle of state.particles) {
    particle.x += particle.vx * dt;
    particle.y += particle.vy * dt;
    particle.life -= dt;
  }
  state.particles = state.particles.filter((particle) => particle.life > 0);
}
