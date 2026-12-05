// Keyboard and mouse: thrust keys, scan/land keys, planet clicks, and panel button clicks.
import { LAND_BUTTON, SCAN_BUTTON, pointInRect } from './config.js';

export function createInput(canvas, handlers) {
  const input = { keys: new Set(), mouseX: 0, mouseY: 0 };
  window.addEventListener('keydown', (event) => {
    const key = event.key.toLowerCase();
    input.keys.add(key);
    if (key === ' ') { event.preventDefault(); handlers.onScan(); }
    if (key === 'l' || key === 'enter') handlers.onLand();
    if (key === 'r') handlers.onRestart();
  });
  window.addEventListener('keyup', (event) => input.keys.delete(event.key.toLowerCase()));
  canvas.addEventListener('mousemove', (event) => {
    const rect = canvas.getBoundingClientRect();
    input.mouseX = (event.clientX - rect.left) * (canvas.width / rect.width);
    input.mouseY = (event.clientY - rect.top) * (canvas.height / rect.height);
  });
  canvas.addEventListener('click', () => {
    if (pointInRect(input.mouseX, input.mouseY, SCAN_BUTTON)) { handlers.onScan(); return; }
    if (pointInRect(input.mouseX, input.mouseY, LAND_BUTTON)) { handlers.onLand(); return; }
    handlers.onFieldClick(input.mouseX, input.mouseY);
  });
  return input;
}
