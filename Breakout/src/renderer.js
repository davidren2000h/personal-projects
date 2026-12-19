// ── Renderer (HUD & overlays) ───────────────────────────────

import {
  CANVAS_WIDTH,
  CANVAS_HEIGHT,
  COLORS,
  STATE,
} from './constants.js';

// ── Button geometry (shared with game engine for hit-testing) ──

const BTN_WIDTH = 160;
const BTN_HEIGHT = 46;
const BTN_GAP = 30;
const BTN_Y = CANVAS_HEIGHT / 2 + 50;
const BTN_CONTINUE_X = CANVAS_WIDTH / 2 - BTN_WIDTH - BTN_GAP / 2;
const BTN_QUIT_X = CANVAS_WIDTH / 2 + BTN_GAP / 2;

export const BUTTONS = {
  continue: { x: BTN_CONTINUE_X, y: BTN_Y, w: BTN_WIDTH, h: BTN_HEIGHT },
  quit:     { x: BTN_QUIT_X,     y: BTN_Y, w: BTN_WIDTH, h: BTN_HEIGHT },
};

/**
 * Draw HUD (score, lives, level) at the top.
 */
export function drawHUD(ctx, score, lives, level) {
  ctx.fillStyle = COLORS.hud;
  ctx.font = '16px "Segoe UI", Arial, sans-serif';

  ctx.textAlign = 'left';
  ctx.fillText(`Score: ${score}`, 12, 24);

  ctx.textAlign = 'center';
  ctx.fillText(`Level ${level}`, CANVAS_WIDTH / 2, 24);

  ctx.textAlign = 'right';
  // Draw lives as small circles
  const lifeRadius = 6;
  const rightEdge = CANVAS_WIDTH - 12;
  for (let i = 0; i < lives; i++) {
    ctx.beginPath();
    ctx.arc(rightEdge - i * (lifeRadius * 2 + 6), 20, lifeRadius, 0, Math.PI * 2);
    ctx.fill();
  }
}

/**
 * Semi-transparent overlay with centred text.
 */
export function drawOverlay(ctx, lines) {
  ctx.fillStyle = COLORS.overlay;
  ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

  ctx.fillStyle = COLORS.overlayText;
  ctx.textAlign = 'center';

  const startY = CANVAS_HEIGHT / 2 - ((lines.length - 1) * 20);
  lines.forEach((line, i) => {
    const isTitle = i === 0;
    ctx.font = isTitle ? 'bold 32px sans-serif' : '18px sans-serif';
    ctx.fillText(line, CANVAS_WIDTH / 2, startY + i * 44);
  });
}

/**
 * Draw a rounded-rect button.
 */
function drawButton(ctx, rect, label, bgColor, hoverColor, mousePos) {
  const hovered = mousePos &&
    mousePos.x >= rect.x && mousePos.x <= rect.x + rect.w &&
    mousePos.y >= rect.y && mousePos.y <= rect.y + rect.h;

  ctx.fillStyle = hovered ? hoverColor : bgColor;
  ctx.beginPath();
  ctx.roundRect(rect.x, rect.y, rect.w, rect.h, 8);
  ctx.fill();

  // Button label
  ctx.fillStyle = COLORS.btnText;
  ctx.font = 'bold 20px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, rect.x + rect.w / 2, rect.y + rect.h / 2);
}

/**
 * State-specific overlays.
 * @param {{ x: number, y: number } | null} mousePos – current mouse position on canvas
 * @param {number} score – current score (used in quit screen)
 */
export function drawStateOverlay(ctx, state, mousePos, score = 0) {
  switch (state) {
    case STATE.INIT:
    case STATE.READY:
      drawOverlay(ctx, ['Brick Breaker', 'Press SPACE to launch']);
      break;
    case STATE.LIFE_LOST:
      drawOverlay(ctx, ['Life Lost!', 'Press SPACE to continue']);
      break;
    case STATE.WIN:
      drawOverlay(ctx, ['🎉 Round Clear!']);
      drawButton(ctx, BUTTONS.continue, 'Continue', COLORS.btnContinue, COLORS.btnContinueHover, mousePos);
      drawButton(ctx, BUTTONS.quit, 'Quit', COLORS.btnQuit, COLORS.btnQuitHover, mousePos);
      break;
    case STATE.GAME_OVER:
      drawOverlay(ctx, ['Game Over', 'Press R to restart']);
      break;
    case STATE.QUIT:
      drawOverlay(ctx, ['Thanks for playing!', `Final Score: ${score}`, 'Press R to restart']);
      break;
  }
}
