// ============================================================
// Renderer - Canvas drawing for all game elements
// ============================================================
import {
    MAP_COLS, MAP_ROWS, TILE_SIZE, TILE, DIR,
    CANVAS_WIDTH, CANVAS_HEIGHT, HUD_WIDTH, TOTAL_WIDTH, TOTAL_HEIGHT,
    COLORS, POWERUP_TYPES, ENEMY_TYPES
} from './constants.js';
import { STATE } from './gameEngine.js';

export class Renderer {
    constructor(canvas) {
        this.canvas = canvas;
        this.ctx = canvas.getContext('2d');
        canvas.width = TOTAL_WIDTH;
        canvas.height = TOTAL_HEIGHT;

        // Water animation
        this.waterFrame = 0;
    }

    clear() {
        this.ctx.fillStyle = COLORS.BG;
        this.ctx.fillRect(0, 0, TOTAL_WIDTH, TOTAL_HEIGHT);
    }

    // ---- Map rendering ----

    drawMap(map, baseAlive, baseShieldTimer) {
        for (let r = 0; r < MAP_ROWS; r++) {
            for (let c = 0; c < MAP_COLS; c++) {
                const x = c * TILE_SIZE;
                const y = r * TILE_SIZE;
                const tile = map[r][c];

                switch (tile) {
                    case TILE.BRICK:
                        this.drawBrick(x, y);
                        break;
                    case TILE.STEEL:
                        this.drawSteel(x, y);
                        break;
                    case TILE.WATER:
                        this.drawWater(x, y);
                        break;
                    case TILE.BASE:
                        this.drawBase(x, y, true);
                        break;
                    case TILE.BASE_DESTROYED:
                        this.drawBase(x, y, false);
                        break;
                }
            }
        }
    }

    // Draw grass on top of everything (after tanks)
    drawGrassLayer(map) {
        for (let r = 0; r < MAP_ROWS; r++) {
            for (let c = 0; c < MAP_COLS; c++) {
                if (map[r][c] === TILE.GRASS) {
                    this.drawGrass(c * TILE_SIZE, r * TILE_SIZE);
                }
            }
        }
    }

    drawBrick(x, y) {
        const ctx = this.ctx;
        ctx.fillStyle = COLORS.BRICK;
        ctx.fillRect(x, y, TILE_SIZE, TILE_SIZE);
        // Brick pattern
        ctx.fillStyle = COLORS.BRICK_LIGHT;
        const bs = TILE_SIZE / 4;
        for (let r = 0; r < 4; r++) {
            for (let c = 0; c < 4; c++) {
                const offsetX = (r % 2 === 0) ? 0 : bs / 2;
                ctx.fillRect(x + c * bs + offsetX, y + r * bs, bs - 1, bs - 1);
            }
        }
        ctx.fillStyle = COLORS.BRICK;
        for (let r = 0; r < 4; r++) {
            for (let c = 0; c < 4; c++) {
                const offsetX = (r % 2 === 0) ? 0 : bs / 2;
                ctx.fillRect(x + c * bs + offsetX + 1, y + r * bs + 1, bs - 3, bs - 3);
            }
        }
    }

    drawSteel(x, y) {
        const ctx = this.ctx;
        ctx.fillStyle = COLORS.STEEL;
        ctx.fillRect(x, y, TILE_SIZE, TILE_SIZE);
        ctx.fillStyle = COLORS.STEEL_LIGHT;
        ctx.fillRect(x + 2, y + 2, TILE_SIZE - 4, TILE_SIZE - 4);
        ctx.fillStyle = COLORS.STEEL;
        ctx.fillRect(x + 6, y + 6, TILE_SIZE - 12, TILE_SIZE - 12);
        // Diagonal highlight
        ctx.fillStyle = '#BBB';
        ctx.fillRect(x + 2, y + 2, TILE_SIZE / 2 - 2, 2);
        ctx.fillRect(x + 2, y + 2, 2, TILE_SIZE / 2 - 2);
    }

    drawGrass(x, y) {
        const ctx = this.ctx;
        ctx.fillStyle = COLORS.GRASS;
        ctx.fillRect(x, y, TILE_SIZE, TILE_SIZE);
        // Grass pattern
        ctx.fillStyle = '#1A7A1A';
        for (let i = 0; i < 8; i++) {
            const gx = x + Math.floor(Math.random() * TILE_SIZE);
            const gy = y + Math.floor(Math.random() * TILE_SIZE);
            ctx.fillRect(gx, gy, 3, 6);
        }
    }

    drawWater(x, y) {
        const ctx = this.ctx;
        this.waterFrame++;
        const offset = Math.sin(this.waterFrame * 0.03) * 3;
        ctx.fillStyle = COLORS.WATER;
        ctx.fillRect(x, y, TILE_SIZE, TILE_SIZE);
        ctx.fillStyle = COLORS.WATER_DARK;
        for (let i = 0; i < 3; i++) {
            const wy = y + 8 + i * 14 + offset;
            ctx.fillRect(x, wy, TILE_SIZE, 4);
        }
    }

    drawBase(x, y, alive) {
        const ctx = this.ctx;
        if (alive) {
            // Eagle/flag symbol
            ctx.fillStyle = '#333';
            ctx.fillRect(x, y, TILE_SIZE, TILE_SIZE);
            ctx.fillStyle = COLORS.BASE_EAGLE;
            // Simple eagle shape
            const cx = x + TILE_SIZE / 2;
            const cy = y + TILE_SIZE / 2;
            ctx.beginPath();
            ctx.moveTo(cx, y + 6);
            ctx.lineTo(cx + 16, cy + 4);
            ctx.lineTo(cx + 8, cy + 8);
            ctx.lineTo(cx + 12, y + TILE_SIZE - 6);
            ctx.lineTo(cx, cy + 4);
            ctx.lineTo(cx - 12, y + TILE_SIZE - 6);
            ctx.lineTo(cx - 8, cy + 8);
            ctx.lineTo(cx - 16, cy + 4);
            ctx.closePath();
            ctx.fill();
            ctx.fillStyle = '#FFF';
            ctx.fillRect(cx - 2, y + 10, 4, 4);
        } else {
            // Destroyed base
            ctx.fillStyle = '#333';
            ctx.fillRect(x, y, TILE_SIZE, TILE_SIZE);
            ctx.fillStyle = '#555';
            ctx.fillRect(x + 8, y + 8, TILE_SIZE - 16, TILE_SIZE - 16);
            ctx.strokeStyle = '#F00';
            ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.moveTo(x + 8, y + 8);
            ctx.lineTo(x + TILE_SIZE - 8, y + TILE_SIZE - 8);
            ctx.moveTo(x + TILE_SIZE - 8, y + 8);
            ctx.lineTo(x + 8, y + TILE_SIZE - 8);
            ctx.stroke();
        }
    }

    // ---- Tank rendering ----

    drawTank(tank, color) {
        if (!tank || !tank.active) return;
        const ctx = this.ctx;
        const x = tank.x;
        const y = tank.y;
        const hs = tank.halfSize;

        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(tank.direction * Math.PI / 2);

        // Tank body
        ctx.fillStyle = color;
        ctx.fillRect(-hs, -hs, hs * 2, hs * 2);

        // Tracks
        ctx.fillStyle = darkenColor(color, 0.5);
        ctx.fillRect(-hs, -hs, 6, hs * 2);
        ctx.fillRect(hs - 6, -hs, 6, hs * 2);

        // Track animation
        const trackOffset = (tank.moveAnimFrame % 8) * 3;
        ctx.fillStyle = darkenColor(color, 0.3);
        for (let i = -hs; i < hs; i += 8) {
            const ty = i + (trackOffset % 8);
            if (ty >= -hs && ty < hs - 2) {
                ctx.fillRect(-hs, ty, 6, 3);
                ctx.fillRect(hs - 6, ty, 6, 3);
            }
        }

        // Turret
        ctx.fillStyle = lightenColor(color, 0.2);
        ctx.fillRect(-8, -8, 16, 16);

        // Gun barrel
        ctx.fillStyle = lightenColor(color, 0.3);
        ctx.fillRect(-3, -hs - 4, 6, hs / 2 + 4);

        ctx.restore();

        // Shield effect
        if (tank.isShielded) {
            ctx.strokeStyle = tank.shieldTimer % 6 < 3 ? '#0FF' : '#FFF';
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.arc(x, y, hs + 4, 0, Math.PI * 2);
            ctx.stroke();
        }
    }

    drawEnemyTank(tank) {
        if (!tank || !tank.active) return;
        let color = tank.color;
        // Flash red if carrying power-up
        if (tank.hasPowerUp) {
            color = (Math.floor(Date.now() / 150) % 2 === 0) ? '#F00' : tank.color;
        }
        this.drawTank(tank, color);
    }

    // ---- Bullet rendering ----

    drawBullet(bullet) {
        if (!bullet.active) return;
        const ctx = this.ctx;
        ctx.fillStyle = COLORS.BULLET;
        ctx.fillRect(bullet.x - 3, bullet.y - 3, 6, 6);
    }

    // ---- Explosion rendering ----

    drawExplosion(explosion) {
        if (!explosion.active) return;
        const ctx = this.ctx;
        const progress = explosion.progress;
        const maxRadius = explosion.big ? 30 : 18;
        const radius = maxRadius * (progress < 0.5 ? progress * 2 : 2 - progress * 2);

        ctx.fillStyle = progress < 0.3 ? '#FFF' :
                        progress < 0.6 ? '#FF0' : '#F80';
        ctx.beginPath();
        ctx.arc(explosion.x, explosion.y, radius, 0, Math.PI * 2);
        ctx.fill();

        if (explosion.big && progress < 0.5) {
            ctx.fillStyle = '#FFF';
            ctx.beginPath();
            ctx.arc(explosion.x, explosion.y, radius * 0.5, 0, Math.PI * 2);
            ctx.fill();
        }
    }

    // ---- Power-up rendering ----

    drawPowerUp(pu) {
        if (!pu.active || !pu.isBlinking) return;
        const ctx = this.ctx;
        const x = pu.x;
        const y = pu.y;
        const s = TILE_SIZE / 2 - 2;

        // Background
        ctx.fillStyle = COLORS.POWERUP_BG;
        ctx.fillRect(x - s, y - s, s * 2, s * 2);
        ctx.fillStyle = '#FFF';
        ctx.fillRect(x - s + 2, y - s + 2, s * 2 - 4, s * 2 - 4);
        ctx.fillStyle = COLORS.POWERUP_BG;
        ctx.fillRect(x - s + 4, y - s + 4, s * 2 - 8, s * 2 - 8);

        // Icon
        ctx.fillStyle = '#FFF';
        ctx.font = '12px monospace';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';

        const labels = {
            [POWERUP_TYPES.STAR]: '★',
            [POWERUP_TYPES.SHIELD]: 'S',
            [POWERUP_TYPES.BOMB]: 'B',
            [POWERUP_TYPES.BASE_SHIELD]: 'F',
            [POWERUP_TYPES.EXTRA_LIFE]: '♥'
        };
        ctx.fillText(labels[pu.type] || '?', x, y);
    }

    // ---- HUD rendering ----

    drawHUD(game) {
        const ctx = this.ctx;
        const hx = CANVAS_WIDTH; // HUD start x

        // HUD background
        ctx.fillStyle = COLORS.HUD_BG;
        ctx.fillRect(hx, 0, HUD_WIDTH, TOTAL_HEIGHT);

        ctx.fillStyle = COLORS.HUD_TEXT;
        ctx.font = '12px monospace';
        ctx.textAlign = 'left';

        let y = 20;

        // Level
        ctx.fillText(`LEVEL ${game.level + 1}`, hx + 10, y);
        y += 25;

        // Enemy indicators
        ctx.fillText('ENEMIES:', hx + 10, y);
        y += 18;
        const remaining = game.enemiesRemaining;
        for (let i = 0; i < remaining; i++) {
            const ex = hx + 14 + (i % 5) * 20;
            const ey = y + Math.floor(i / 5) * 16;
            ctx.fillStyle = '#F44';
            ctx.fillRect(ex, ey, 12, 12);
            ctx.fillStyle = '#A00';
            ctx.fillRect(ex + 4, ey, 4, 12);
        }
        y += Math.ceil(remaining / 5) * 16 + 20;

        // Player 1 info
        ctx.fillStyle = COLORS.PLAYER1;
        ctx.fillText('1P', hx + 10, y);
        y += 16;
        ctx.fillStyle = COLORS.HUD_TEXT;
        if (game.player1) {
            const livesStr = '♥'.repeat(Math.max(0, game.player1.lives));
            ctx.fillText(`LIVES: ${livesStr}`, hx + 10, y);
            y += 16;
            ctx.fillText(`★ x${game.player1.stars}`, hx + 10, y);
        }
        y += 25;

        // Player 2 info
        if (game.twoPlayer && game.player2) {
            ctx.fillStyle = COLORS.PLAYER2;
            ctx.fillText('2P', hx + 10, y);
            y += 16;
            ctx.fillStyle = COLORS.HUD_TEXT;
            const livesStr = '♥'.repeat(Math.max(0, game.player2.lives));
            ctx.fillText(`LIVES: ${livesStr}`, hx + 10, y);
            y += 16;
            ctx.fillText(`★ x${game.player2.stars}`, hx + 10, y);
            y += 25;
        }

        // Score
        ctx.fillStyle = COLORS.HUD_TEXT;
        ctx.fillText(`SCORE`, hx + 10, y);
        y += 16;
        ctx.fillText(`${game.score}`, hx + 10, y);
        y += 25;

        ctx.fillText(`HI-SCORE`, hx + 10, y);
        y += 16;
        ctx.fillText(`${game.hiScore}`, hx + 10, y);
    }

    // ---- Screen overlays ----

    drawMenu() {
        const ctx = this.ctx;
        this.clear();

        ctx.fillStyle = '#FFD700';
        ctx.font = 'bold 36px monospace';
        ctx.textAlign = 'center';
        ctx.fillText('TANK BATTLE', TOTAL_WIDTH / 2, 150);

        ctx.fillStyle = '#FFF';
        ctx.font = '18px monospace';
        ctx.fillText('Classic Top-Down Tank Action', TOTAL_WIDTH / 2, 200);

        // Tank art (simple ASCII-style)
        ctx.font = '16px monospace';
        ctx.fillStyle = '#888';
        const tankArt = [
            '  ▄██▄  ',
            ' █╬██╬█ ',
            ' █╬██╬█ ',
            '  ████  ',
            '  ████  '
        ];
        tankArt.forEach((line, i) => {
            ctx.fillText(line, TOTAL_WIDTH / 2, 260 + i * 20);
        });

        ctx.fillStyle = '#FFF';
        ctx.font = '20px monospace';
        ctx.fillText('Press ENTER to Start', TOTAL_WIDTH / 2, 420);

        ctx.fillStyle = '#888';
        ctx.font = '14px monospace';
        ctx.fillText('v1.0 - David Ren', TOTAL_WIDTH / 2, TOTAL_HEIGHT - 30);
    }

    drawModeSelect(selected) {
        const ctx = this.ctx;
        this.clear();

        ctx.fillStyle = '#FFD700';
        ctx.font = 'bold 28px monospace';
        ctx.textAlign = 'center';
        ctx.fillText('SELECT MODE', TOTAL_WIDTH / 2, 150);

        ctx.font = '22px monospace';

        // 1 Player
        ctx.fillStyle = selected === 0 ? '#FFD700' : '#888';
        ctx.fillText(selected === 0 ? '▶ 1 PLAYER' : '  1 PLAYER', TOTAL_WIDTH / 2, 280);

        // 2 Players
        ctx.fillStyle = selected === 1 ? '#FFD700' : '#888';
        ctx.fillText(selected === 1 ? '▶ 2 PLAYERS' : '  2 PLAYERS', TOTAL_WIDTH / 2, 330);

        ctx.fillStyle = '#AAA';
        ctx.font = '14px monospace';
        ctx.fillText('W/S or ↑/↓ to select, ENTER to confirm', TOTAL_WIDTH / 2, 450);
        ctx.fillText('ESC to go back', TOTAL_WIDTH / 2, 480);
    }

    drawPaused() {
        const ctx = this.ctx;
        ctx.fillStyle = 'rgba(0, 0, 0, 0.6)';
        ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
        ctx.fillStyle = '#FFF';
        ctx.font = 'bold 32px monospace';
        ctx.textAlign = 'center';
        ctx.fillText('PAUSED', CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2 - 10);
        ctx.font = '16px monospace';
        ctx.fillText('Press P to Resume', CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2 + 30);
    }

    drawGameOver(game) {
        const ctx = this.ctx;
        ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
        ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

        ctx.fillStyle = '#F00';
        ctx.font = 'bold 40px monospace';
        ctx.textAlign = 'center';
        ctx.fillText('GAME OVER', CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2 - 60);

        ctx.fillStyle = '#FFF';
        ctx.font = '18px monospace';
        ctx.fillText(`SCORE: ${game.score}`, CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2);
        ctx.fillText(`LEVEL: ${game.level + 1}`, CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2 + 30);

        if (game.score >= game.hiScore && game.score > 0) {
            ctx.fillStyle = '#FFD700';
            ctx.fillText('NEW HIGH SCORE!', CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2 + 70);
        }

        ctx.fillStyle = '#AAA';
        ctx.font = '14px monospace';
        ctx.fillText('Press ENTER to return to menu', CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2 + 120);
    }

    drawLevelComplete(game) {
        const ctx = this.ctx;
        ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
        ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

        ctx.fillStyle = '#FFD700';
        ctx.font = 'bold 32px monospace';
        ctx.textAlign = 'center';
        ctx.fillText(`LEVEL ${game.level} COMPLETE!`, CANVAS_WIDTH / 2, 150);

        ctx.fillStyle = '#FFF';
        ctx.font = '16px monospace';

        let y = 230;
        ctx.fillText(`BASIC TANKS:   ${game.levelStats.basic} × 100 = ${game.levelStats.basic * 100}`, CANVAS_WIDTH / 2, y);
        y += 30;
        ctx.fillText(`FAST TANKS:    ${game.levelStats.fast} × 200 = ${game.levelStats.fast * 200}`, CANVAS_WIDTH / 2, y);
        y += 30;
        ctx.fillText(`ARMORED TANKS: ${game.levelStats.armored} × 300 = ${game.levelStats.armored * 300}`, CANVAS_WIDTH / 2, y);
        y += 40;
        ctx.fillText(`TOTAL SCORE: ${game.score}`, CANVAS_WIDTH / 2, y);

        ctx.fillStyle = '#AAA';
        ctx.font = '14px monospace';
        ctx.fillText('Press ENTER for next level', CANVAS_WIDTH / 2, CANVAS_HEIGHT - 60);
    }

    // ---- Spawn point indicators ----

    drawSpawnIndicators(spawnPoints, frame) {
        const ctx = this.ctx;
        if (frame % 16 < 8) return; // blink
        ctx.strokeStyle = '#F00';
        ctx.lineWidth = 1;
        for (const sp of spawnPoints) {
            const x = sp.col * TILE_SIZE;
            const y = sp.row * TILE_SIZE;
            ctx.strokeRect(x + 4, y + 4, TILE_SIZE - 8, TILE_SIZE - 8);
        }
    }

    // ---- Full game frame render ----

    renderGame(game, frameCount) {
        this.clear();

        // Draw map (without grass - grass is drawn on top)
        this.drawMap(game.map, game.baseAlive, game.baseShieldTimer);

        // Draw spawn point indicators
        this.drawSpawnIndicators(
            [{ col: 0, row: 0 }, { col: 6, row: 0 }, { col: 12, row: 0 }],
            frameCount
        );

        // Draw power-ups
        for (const pu of game.powerUps) {
            this.drawPowerUp(pu);
        }

        // Draw tanks
        if (game.player1 && game.player1.active) {
            this.drawTank(game.player1, COLORS.PLAYER1);
        }
        if (game.player2 && game.player2.active) {
            this.drawTank(game.player2, COLORS.PLAYER2);
        }
        for (const enemy of game.enemies) {
            this.drawEnemyTank(enemy);
        }

        // Draw grass layer on top of tanks
        this.drawGrassLayer(game.map);

        // Draw bullets
        for (const bullet of game.bullets) {
            this.drawBullet(bullet);
        }

        // Draw explosions
        for (const explosion of game.explosions) {
            this.drawExplosion(explosion);
        }

        // Draw HUD
        this.drawHUD(game);

        // Draw overlays
        if (game.state === STATE.PAUSED) {
            this.drawPaused();
        }

        // Base shield timer indicator
        if (game.baseShieldTimer > 0) {
            const ctx = this.ctx;
            ctx.fillStyle = '#0FF';
            ctx.font = '10px monospace';
            ctx.textAlign = 'center';
            ctx.fillText(`BASE SHIELD: ${Math.ceil(game.baseShieldTimer / 60)}s`,
                game.baseCol * TILE_SIZE + TILE_SIZE / 2,
                game.baseRow * TILE_SIZE - 6);
        }
    }
}

// ---- Color utility functions ----

function darkenColor(hex, factor) {
    const num = parseInt(hex.replace('#', ''), 16);
    const r = Math.floor((num >> 16) * (1 - factor));
    const g = Math.floor(((num >> 8) & 0xFF) * (1 - factor));
    const b = Math.floor((num & 0xFF) * (1 - factor));
    return `rgb(${r},${g},${b})`;
}

function lightenColor(hex, factor) {
    const num = parseInt(hex.replace('#', ''), 16);
    const r = Math.min(255, Math.floor((num >> 16) + (255 - (num >> 16)) * factor));
    const g = Math.min(255, Math.floor(((num >> 8) & 0xFF) + (255 - ((num >> 8) & 0xFF)) * factor));
    const b = Math.min(255, Math.floor((num & 0xFF) + (255 - (num & 0xFF)) * factor));
    return `rgb(${r},${g},${b})`;
}
