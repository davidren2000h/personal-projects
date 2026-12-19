// ── Game Constants ──────────────────────────────────────────

export const CANVAS_WIDTH = 800;
export const CANVAS_HEIGHT = 600;

// Paddle
export const PADDLE_WIDTH = 100;
export const PADDLE_HEIGHT = 14;
export const PADDLE_SPEED = 8;
export const PADDLE_Y_OFFSET = 40; // distance from bottom

// Ball
export const BALL_RADIUS = 7;
export const BALL_SPEED = 5;
export const BALL_MAX_SPEED = 9;
export const BALL_SPEED_INCREMENT = 0.15; // per level

// Bricks
export const BRICK_ROWS = 6;
export const BRICK_COLS = 10;
export const BRICK_WIDTH = 70;
export const BRICK_HEIGHT = 22;
export const BRICK_PADDING = 4;
export const BRICK_OFFSET_TOP = 60;
export const BRICK_OFFSET_LEFT = 25;

// Scoring
export const POINTS_PER_BRICK = 10;

// Lives
export const DEFAULT_LIVES = 3;

// Game states
export const STATE = {
  INIT: 'INIT',
  READY: 'READY',
  PLAYING: 'PLAYING',
  LIFE_LOST: 'LIFE_LOST',
  WIN: 'WIN',
  GAME_OVER: 'GAME_OVER',
  QUIT: 'QUIT',
};

// Total number of distinct level patterns (cycles after this)
export const TOTAL_PATTERNS = 10;

// Colors
export const COLORS = {
  background: '#16213e',
  paddle: '#e94560',
  ball: '#ffffff',
  hud: '#eee',
  overlay: 'rgba(0, 0, 0, 0.65)',
  overlayText: '#ffffff',
  btnContinue: '#2eb872',
  btnContinueHover: '#3dd98a',
  btnQuit: '#e94560',
  btnQuitHover: '#ff6b81',
  btnText: '#ffffff',
  brickRows: [
    '#e94560', // red
    '#f07b3f', // orange
    '#ffd460', // yellow
    '#2eb872', // green
    '#0f9bf0', // blue
    '#a259f7', // purple
  ],
};
