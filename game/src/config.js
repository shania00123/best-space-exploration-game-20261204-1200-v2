// Shared layout constants: canvas size, the chart field, the side panel, and the goal figures.
export const VIEW_W = 1280;
export const VIEW_H = 720;
export const FIELD_W = 864;
export const PANEL_X = 864;
export const PANEL_W = VIEW_W - PANEL_X;

export const GOAL = { data: 120, samples: 8, sols: 30 };

export const SCAN_BUTTON = { x: PANEL_X + 20, y: 448, w: 178, h: 54 };
export const LAND_BUTTON = { x: PANEL_X + 218, y: 448, w: 178, h: 54 };

export const COLORS = {
  ink: '#eaf2ff',
  dim: '#9db4d6',
  gold: '#ffc857',
  teal: '#3ee6c4',
  coral: '#ff7a66',
  panel: '#0d1526',
  panelEdge: '#2b4a7a',
};

export function pointInRect(x, y, rect) {
  return x >= rect.x && x <= rect.x + rect.w && y >= rect.y && y <= rect.y + rect.h;
}
