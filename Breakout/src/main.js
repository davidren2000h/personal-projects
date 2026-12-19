// ── Entry Point ─────────────────────────────────────────────

import { Game } from './gameEngine.js';

const canvas = document.getElementById('gameCanvas');
const game = new Game(canvas);
game.start();
