// ============================================================
// Game Engine - Core game logic, state management, collision
// ============================================================
import {
    MAP_COLS, MAP_ROWS, TILE_SIZE, TILE, DIR,
    PLAYER_SPEED, PLAYER_BULLET_SPEED, PLAYER_LIVES, PLAYER_MAX_BULLETS,
    P1_SPAWN, P2_SPAWN,
    ENEMY_TYPES, ENEMY_SPAWN_POINTS, MAX_ACTIVE_ENEMIES, ENEMY_SPAWN_DELAY,
    POWERUP_TYPES, POWERUP_DROP_CHANCE, SHIELD_DURATION, BASE_SHIELD_DURATION
} from './constants.js';
import { PlayerTank, EnemyTank } from './tank.js';
import { Explosion } from './explosion.js';
import { PowerUp } from './powerup.js';
import { getLevelMap, getLevelEnemies } from './levels.js';

// Game states
export const STATE = {
    MENU: 'menu',
    MODE_SELECT: 'mode_select',
    PLAYING: 'playing',
    PAUSED: 'paused',
    LEVEL_COMPLETE: 'level_complete',
    GAME_OVER: 'game_over'
};

export class GameEngine {
    constructor(soundManager) {
        this.sound = soundManager;
        this.state = STATE.MENU;
        this.twoPlayer = false;
        this.level = 0;
        this.score = 0;
        this.hiScore = parseInt(localStorage.getItem('tankBattleHiScore') || '0');

        // Game objects
        this.map = [];
        this.player1 = null;
        this.player2 = null;
        this.enemies = [];
        this.bullets = [];
        this.explosions = [];
        this.powerUps = [];

        // Enemy spawning
        this.enemyQueue = [];
        this.spawnTimer = 0;
        this.spawnPointIndex = 0;

        // Base state
        this.baseAlive = true;
        this.baseShieldTimer = 0;
        this.baseCol = 6;
        this.baseRow = 12;

        // Transition timers
        this.levelCompleteTimer = 0;
        this.gameOverTimer = 0;
        this.friendlyFire = false;

        // Stats for end-of-level screen
        this.levelStats = { basic: 0, fast: 0, armored: 0 };
    }

    // ---- State transitions ----

    goToMenu() {
        this.state = STATE.MENU;
    }

    goToModeSelect() {
        this.state = STATE.MODE_SELECT;
    }

    startGame(twoPlayer) {
        this.twoPlayer = twoPlayer;
        this.level = 0;
        this.score = 0;
        this.levelStats = { basic: 0, fast: 0, armored: 0 };
        this.startLevel();
    }

    startLevel() {
        this.state = STATE.PLAYING;
        this.map = getLevelMap(this.level);
        this.enemyQueue = getLevelEnemies(this.level);
        this.enemies = [];
        this.bullets = [];
        this.explosions = [];
        this.powerUps = [];
        this.spawnTimer = 0;
        this.spawnPointIndex = 0;
        this.baseAlive = true;
        this.baseShieldTimer = 0;
        this.levelCompleteTimer = 0;
        this.gameOverTimer = 0;
        this.levelStats = { basic: 0, fast: 0, armored: 0 };

        // Find base position from map
        for (let r = 0; r < MAP_ROWS; r++) {
            for (let c = 0; c < MAP_COLS; c++) {
                if (this.map[r][c] === TILE.BASE) {
                    this.baseCol = c;
                    this.baseRow = r;
                }
            }
        }

        // Preserve lives across levels
        const p1Lives = this.player1 ? this.player1.lives : PLAYER_LIVES;
        const p2Lives = this.player2 ? this.player2.lives : PLAYER_LIVES;

        // Create players
        this.player1 = new PlayerTank(
            P1_SPAWN.col, P1_SPAWN.row, 1,
            PLAYER_SPEED, PLAYER_BULLET_SPEED
        );
        this.player1.lives = this.level === 0 ? PLAYER_LIVES : p1Lives;
        this.player1.maxBullets = PLAYER_MAX_BULLETS;

        if (this.twoPlayer) {
            this.player2 = new PlayerTank(
                P2_SPAWN.col, P2_SPAWN.row, 2,
                PLAYER_SPEED, PLAYER_BULLET_SPEED
            );
            this.player2.lives = this.level === 0 ? PLAYER_LIVES : p2Lives;
            this.player2.maxBullets = PLAYER_MAX_BULLETS;
        } else {
            this.player2 = null;
        }

        // Mark some enemies as power-up carriers (every 4th enemy type)
        for (let i = 0; i < this.enemyQueue.length; i++) {
            if ((i + 1) % 4 === 0) {
                // We'll mark them when they spawn
            }
        }
    }

    togglePause() {
        if (this.state === STATE.PLAYING) {
            this.state = STATE.PAUSED;
        } else if (this.state === STATE.PAUSED) {
            this.state = STATE.PLAYING;
        }
    }

    // ---- Main update loop ----

    update(p1Input, p2Input) {
        if (this.state !== STATE.PLAYING) return;

        // Update base shield
        if (this.baseShieldTimer > 0) {
            this.baseShieldTimer--;
            if (this.baseShieldTimer === 0) {
                // Remove steel around base, restore brick
                this.setBaseProtection(TILE.BRICK);
            }
        }

        // Process player input
        const allTanks = this.getAllActiveTanks();

        if (this.player1 && this.player1.active) {
            this.player1.update();
            const bullet = this.player1.processInput(p1Input, this.map, allTanks);
            if (bullet) {
                this.bullets.push(bullet);
                this.sound.playShoot();
            }
        } else if (this.player1 && this.player1.lives > 0) {
            this.player1.respawnTimer++;
            if (this.player1.respawnTimer > 60) {
                this.player1.lives--;
                this.player1.respawn();
            }
        }

        if (this.player2 && this.player2.active) {
            this.player2.update();
            const bullet = this.player2.processInput(p2Input, this.map, allTanks);
            if (bullet) {
                this.bullets.push(bullet);
                this.sound.playShoot();
            }
        } else if (this.player2 && this.player2.lives > 0) {
            this.player2.respawnTimer++;
            if (this.player2.respawnTimer > 60) {
                this.player2.lives--;
                this.player2.respawn();
            }
        }

        // Spawn enemies
        this.updateEnemySpawning();

        // Update enemies AI
        for (const enemy of this.enemies) {
            if (!enemy.active) continue;
            enemy.update();
            const basePos = {
                x: this.baseCol * TILE_SIZE + TILE_SIZE / 2,
                y: this.baseRow * TILE_SIZE + TILE_SIZE / 2
            };
            const bullet = enemy.aiUpdate(this.map, allTanks, basePos);
            if (bullet) {
                this.bullets.push(bullet);
            }
        }

        // Update bullets
        for (const bullet of this.bullets) {
            if (!bullet.active) continue;
            const wasActive = bullet.active;
            bullet.update();
            // If bullet went out of bounds, notify owner
            if (wasActive && !bullet.active) {
                this.removeBulletFromOwner(bullet);
            }
            if (bullet.active) {
                this.checkBulletCollisions(bullet);
            }
        }

        // Update explosions
        for (const explosion of this.explosions) {
            explosion.update();
        }

        // Update power-ups
        for (const pu of this.powerUps) {
            pu.update();
            if (pu.active) {
                // Check collection by players
                if (this.player1 && this.player1.active && pu.collidesWithTank(this.player1)) {
                    this.collectPowerUp(pu, this.player1);
                } else if (this.player2 && this.player2.active && pu.collidesWithTank(this.player2)) {
                    this.collectPowerUp(pu, this.player2);
                }
            }
        }

        // Cleanup dead objects
        this.bullets = this.bullets.filter(b => b.active);
        this.enemies = this.enemies.filter(e => e.active);
        this.explosions = this.explosions.filter(e => e.active);
        this.powerUps = this.powerUps.filter(p => p.active);

        // Check win/lose conditions
        this.checkEndConditions();
    }

    // ---- Enemy spawning ----

    updateEnemySpawning() {
        if (this.enemyQueue.length === 0) return;
        if (this.enemies.length >= MAX_ACTIVE_ENEMIES) return;

        this.spawnTimer++;
        if (this.spawnTimer < ENEMY_SPAWN_DELAY) return;
        this.spawnTimer = 0;

        // Find a clear spawn point
        const spawnPoint = ENEMY_SPAWN_POINTS[this.spawnPointIndex % ENEMY_SPAWN_POINTS.length];
        this.spawnPointIndex++;

        // Check if spawn point is blocked
        const sx = spawnPoint.col * TILE_SIZE + TILE_SIZE / 2;
        const sy = spawnPoint.row * TILE_SIZE + TILE_SIZE / 2;
        const blocked = this.getAllActiveTanks().some(t => {
            return Math.abs(t.x - sx) < TILE_SIZE && Math.abs(t.y - sy) < TILE_SIZE;
        });
        if (blocked) return;

        const typeId = this.enemyQueue.shift();
        const typeConfig = ENEMY_TYPES[typeId];
        const enemy = new EnemyTank(spawnPoint.col, spawnPoint.row, typeConfig);

        // Every 4th enemy carries a power-up
        const totalSpawned = this.getTotalEnemiesSpawned();
        if ((totalSpawned + 1) % 4 === 0) {
            enemy.hasPowerUp = true;
        }

        this.enemies.push(enemy);
    }

    getTotalEnemiesSpawned() {
        const originalTotal = getLevelEnemies(this.level).length;
        return originalTotal - this.enemyQueue.length;
    }

    // ---- Collision detection ----

    checkBulletCollisions(bullet) {
        if (!bullet.active) return;

        const bx = bullet.x;
        const by = bullet.y;
        const col = Math.floor(bx / TILE_SIZE);
        const row = Math.floor(by / TILE_SIZE);

        // Check map tile collision
        if (col >= 0 && col < MAP_COLS && row >= 0 && row < MAP_ROWS) {
            const tile = this.map[row][col];

            if (tile === TILE.BRICK) {
                this.map[row][col] = TILE.EMPTY;
                bullet.active = false;
                this.removeBulletFromOwner(bullet);
                this.explosions.push(new Explosion(
                    col * TILE_SIZE + TILE_SIZE / 2,
                    row * TILE_SIZE + TILE_SIZE / 2, false
                ));
                return;
            }

            if (tile === TILE.STEEL) {
                if (bullet.powerful) {
                    this.map[row][col] = TILE.EMPTY;
                }
                bullet.active = false;
                this.removeBulletFromOwner(bullet);
                this.explosions.push(new Explosion(
                    col * TILE_SIZE + TILE_SIZE / 2,
                    row * TILE_SIZE + TILE_SIZE / 2, false
                ));
                return;
            }

            if (tile === TILE.BASE) {
                bullet.active = false;
                this.removeBulletFromOwner(bullet);
                this.destroyBase();
                return;
            }
        }

        // Check bullet-bullet collision
        for (const other of this.bullets) {
            if (other.id === bullet.id || !other.active) continue;
            if (Math.abs(bullet.x - other.x) < 8 && Math.abs(bullet.y - other.y) < 8) {
                bullet.active = false;
                other.active = false;
                this.removeBulletFromOwner(bullet);
                this.removeBulletFromOwner(other);
                return;
            }
        }

        // Check bullet-tank collision
        if (bullet.owner === 'enemy' || bullet.owner === 'player1' || bullet.owner === 'player2') {
            // Enemy bullets hit players
            if (bullet.owner === 'enemy') {
                if (this.checkBulletHitPlayer(bullet, this.player1)) return;
                if (this.checkBulletHitPlayer(bullet, this.player2)) return;
            }

            // Player bullets hit enemies
            if (bullet.owner === 'player1' || bullet.owner === 'player2') {
                for (const enemy of this.enemies) {
                    if (!enemy.active) continue;
                    if (this.bulletHitsEntity(bullet, enemy)) {
                        bullet.active = false;
                        this.removeBulletFromOwner(bullet);
                        const destroyed = enemy.hit();
                        if (destroyed) {
                            enemy.active = false;
                            this.score += enemy.score;
                            this.trackEnemyKill(enemy);
                            this.explosions.push(new Explosion(enemy.x, enemy.y, true));
                            this.sound.playExplosion();

                            // Power-up drop
                            if (enemy.hasPowerUp) {
                                this.spawnPowerUp(enemy);
                            }
                        } else {
                            this.explosions.push(new Explosion(bullet.x, bullet.y, false));
                        }
                        return;
                    }
                }

                // Check friendly fire
                if (this.friendlyFire) {
                    if (bullet.owner === 'player1' && this.player2) {
                        if (this.checkBulletHitPlayer(bullet, this.player2)) return;
                    }
                    if (bullet.owner === 'player2' && this.player1) {
                        if (this.checkBulletHitPlayer(bullet, this.player1)) return;
                    }
                }
            }
        }
    }

    checkBulletHitPlayer(bullet, player) {
        if (!player || !player.active) return false;
        if (this.bulletHitsEntity(bullet, player)) {
            bullet.active = false;
            this.removeBulletFromOwner(bullet);
            if (!player.isShielded) {
                player.active = false;
                this.explosions.push(new Explosion(player.x, player.y, true));
                this.sound.playBigExplosion();
            }
            return true;
        }
        return false;
    }

    bulletHitsEntity(bullet, entity) {
        const hs = entity.halfSize;
        return bullet.x > entity.x - hs && bullet.x < entity.x + hs &&
               bullet.y > entity.y - hs && bullet.y < entity.y + hs;
    }

    removeBulletFromOwner(bullet) {
        // Find owner tank by matching tank ID
        for (const tank of [...(this.player1 ? [this.player1] : []),
                            ...(this.player2 ? [this.player2] : []),
                            ...this.enemies]) {
            if (tank.id === bullet.ownerTankId) {
                tank.onBulletDestroyed();
                return;
            }
        }
    }

    // ---- Power-ups ----

    spawnPowerUp(enemy) {
        // Spawn at a random empty location
        let attempts = 50;
        while (attempts-- > 0) {
            const col = Math.floor(Math.random() * MAP_COLS);
            const row = Math.floor(Math.random() * MAP_ROWS);
            if (this.map[row][col] === TILE.EMPTY) {
                this.powerUps.push(new PowerUp(col, row));
                return;
            }
        }
        // Fallback: spawn at enemy location
        const col = Math.floor(enemy.x / TILE_SIZE);
        const row = Math.floor(enemy.y / TILE_SIZE);
        this.powerUps.push(new PowerUp(col, row));
    }

    collectPowerUp(pu, player) {
        pu.active = false;
        this.sound.playPowerUp();

        switch (pu.type) {
            case POWERUP_TYPES.STAR:
                player.addStar();
                break;
            case POWERUP_TYPES.SHIELD:
                player.shieldTimer = SHIELD_DURATION;
                break;
            case POWERUP_TYPES.BOMB:
                // Destroy all active enemies
                for (const enemy of this.enemies) {
                    if (enemy.active) {
                        enemy.active = false;
                        this.score += enemy.score;
                        this.trackEnemyKill(enemy);
                        this.explosions.push(new Explosion(enemy.x, enemy.y, true));
                    }
                }
                this.sound.playBigExplosion();
                break;
            case POWERUP_TYPES.BASE_SHIELD:
                this.baseShieldTimer = BASE_SHIELD_DURATION;
                this.setBaseProtection(TILE.STEEL);
                break;
            case POWERUP_TYPES.EXTRA_LIFE:
                player.lives++;
                break;
        }
    }

    setBaseProtection(tileType) {
        // Set tiles around the base
        const br = this.baseRow;
        const bc = this.baseCol;
        const positions = [
            [br - 1, bc - 1], [br - 1, bc], [br - 1, bc + 1],
            [br, bc - 1], [br, bc + 1],
        ];
        for (const [r, c] of positions) {
            if (r >= 0 && r < MAP_ROWS && c >= 0 && c < MAP_COLS) {
                if (this.map[r][c] === TILE.BRICK || this.map[r][c] === TILE.STEEL ||
                    this.map[r][c] === TILE.EMPTY) {
                    this.map[r][c] = tileType;
                }
            }
        }
    }

    // ---- Base ----

    destroyBase() {
        this.baseAlive = false;
        this.map[this.baseRow][this.baseCol] = TILE.BASE_DESTROYED;
        this.explosions.push(new Explosion(
            this.baseCol * TILE_SIZE + TILE_SIZE / 2,
            this.baseRow * TILE_SIZE + TILE_SIZE / 2,
            true
        ));
        this.sound.playBigExplosion();
    }

    // ---- End conditions ----

    checkEndConditions() {
        // Game over: base destroyed
        if (!this.baseAlive) {
            this.gameOverTimer++;
            if (this.gameOverTimer > 120) {
                this.endGame();
            }
            return;
        }

        // Game over: all players dead
        const p1Dead = !this.player1 || (!this.player1.active && this.player1.lives <= 0);
        const p2Dead = !this.twoPlayer || !this.player2 || (!this.player2.active && this.player2.lives <= 0);
        if (p1Dead && p2Dead) {
            this.gameOverTimer++;
            if (this.gameOverTimer > 120) {
                this.endGame();
            }
            return;
        }

        // Level complete: all enemies destroyed and queue empty
        if (this.enemyQueue.length === 0 && this.enemies.length === 0) {
            this.levelCompleteTimer++;
            if (this.levelCompleteTimer > 120) {
                this.sound.playLevelComplete();
                this.level++;
                this.state = STATE.LEVEL_COMPLETE;
            }
        }
    }

    endGame() {
        this.sound.playGameOver();
        if (this.score > this.hiScore) {
            this.hiScore = this.score;
            localStorage.setItem('tankBattleHiScore', String(this.hiScore));
        }
        this.state = STATE.GAME_OVER;
    }

    // ---- Stats ----

    trackEnemyKill(enemy) {
        if (enemy.typeId === 'basic') this.levelStats.basic++;
        else if (enemy.typeId === 'fast') this.levelStats.fast++;
        else if (enemy.typeId === 'armored') this.levelStats.armored++;
    }

    // ---- Helpers ----

    getAllActiveTanks() {
        const tanks = [];
        if (this.player1 && this.player1.active) tanks.push(this.player1);
        if (this.player2 && this.player2.active) tanks.push(this.player2);
        for (const e of this.enemies) {
            if (e.active) tanks.push(e);
        }
        return tanks;
    }

    get enemiesRemaining() {
        return this.enemyQueue.length + this.enemies.length;
    }
}
