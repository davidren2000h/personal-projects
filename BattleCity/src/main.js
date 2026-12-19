// ============================================================
// Main Entry Point - Game initialization and main loop
// ============================================================
import { GameEngine, STATE } from './gameEngine.js';
import { Renderer } from './renderer.js';
import { InputHandler } from './input.js';
import { SoundManager } from './sound.js';
import { ENEMY_SPAWN_POINTS } from './constants.js';

// ---- Initialize ----
const canvas = document.getElementById('gameCanvas');
const sound = new SoundManager();
const input = new InputHandler();
const game = new GameEngine(sound);
const renderer = new Renderer(canvas);

let frameCount = 0;
let modeSelection = 0; // 0 = 1P, 1 = 2P

// ---- Init audio on first interaction ----
function initAudioOnce() {
    sound.init();
    window.removeEventListener('keydown', initAudioOnce);
    window.removeEventListener('click', initAudioOnce);
}
window.addEventListener('keydown', initAudioOnce);
window.addEventListener('click', initAudioOnce);

// ---- Main game loop ----
function gameLoop() {
    frameCount++;
    input.update();

    switch (game.state) {
        case STATE.MENU:
            handleMenu();
            break;
        case STATE.MODE_SELECT:
            handleModeSelect();
            break;
        case STATE.PLAYING:
            handlePlaying();
            break;
        case STATE.PAUSED:
            handlePaused();
            break;
        case STATE.LEVEL_COMPLETE:
            handleLevelComplete();
            break;
        case STATE.GAME_OVER:
            handleGameOver();
            break;
    }

    requestAnimationFrame(gameLoop);
}

// ---- State handlers ----

function handleMenu() {
    renderer.drawMenu();
    if (input.isJustPressed('Enter') || input.isJustPressed('Space')) {
        game.goToModeSelect();
    }
}

function handleModeSelect() {
    if (input.isJustPressed('KeyW') || input.isJustPressed('ArrowUp')) {
        modeSelection = 0;
    }
    if (input.isJustPressed('KeyS') || input.isJustPressed('ArrowDown')) {
        modeSelection = 1;
    }
    if (input.isJustPressed('Enter') || input.isJustPressed('Space')) {
        game.startGame(modeSelection === 1);
    }
    if (input.isJustPressed('Escape')) {
        game.goToMenu();
    }
    renderer.drawModeSelect(modeSelection);
}

function handlePlaying() {
    // Pause
    if (input.isJustPressed('KeyP') || input.isJustPressed('Escape')) {
        game.togglePause();
        return;
    }

    const isSinglePlayer = !game.twoPlayer;
    const p1 = game.player1 ? input.getP1Input(isSinglePlayer) : null;
    const p2 = game.player2 ? input.getP2Input() : null;

    game.update(p1, p2);
    renderer.renderGame(game, frameCount);
}

function handlePaused() {
    renderer.renderGame(game, frameCount);
    if (input.isJustPressed('KeyP') || input.isJustPressed('Escape')) {
        game.togglePause();
    }
}

function handleLevelComplete() {
    renderer.renderGame(game, frameCount);
    renderer.drawLevelComplete(game);
    if (input.isJustPressed('Enter') || input.isJustPressed('Space')) {
        game.startLevel();
    }
}

function handleGameOver() {
    renderer.renderGame(game, frameCount);
    renderer.drawGameOver(game);
    if (input.isJustPressed('Enter') || input.isJustPressed('Space')) {
        game.goToMenu();
    }
}

// ---- Start ----
console.log('Tank Battle v1.0 - Starting...');
gameLoop();
