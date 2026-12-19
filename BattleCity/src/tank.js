// ============================================================
// Tank entity (base class for Player and Enemy)
// ============================================================
import {
    DIR, DIR_DX, DIR_DY, TILE_SIZE, TANK_SIZE,
    MAP_COLS, MAP_ROWS, TILE
} from './constants.js';
import { Bullet } from './bullet.js';

let tankIdCounter = 0;

export class Tank {
    constructor(col, row, direction, speed, bulletSpeed, maxBullets = 1) {
        this.id = tankIdCounter++;
        // Position is the center of the tank
        this.x = col * TILE_SIZE + TILE_SIZE / 2;
        this.y = row * TILE_SIZE + TILE_SIZE / 2;
        this.direction = direction;
        this.speed = speed;
        this.bulletSpeed = bulletSpeed;
        this.maxBullets = maxBullets;
        this.activeBullets = 0;
        this.size = TANK_SIZE - 4; // slightly smaller than tile for movement
        this.active = true;
        this.shieldTimer = 0;    // frames of invulnerability remaining
        this.moveAnimFrame = 0;
    }

    get halfSize() {
        return this.size / 2;
    }

    getBounds() {
        return {
            left: this.x - this.halfSize,
            right: this.x + this.halfSize,
            top: this.y - this.halfSize,
            bottom: this.y + this.halfSize
        };
    }

    /**
     * Try to move the tank in the given direction.
     * Returns true if movement happened; handles wall collision and alignment.
     */
    move(direction, map) {
        this.direction = direction;
        this.moveAnimFrame++;

        const dx = DIR_DX[direction] * this.speed;
        const dy = DIR_DY[direction] * this.speed;

        // Snap to grid on the perpendicular axis for smoother navigation
        let newX = this.x;
        let newY = this.y;

        if (direction === DIR.UP || direction === DIR.DOWN) {
            // Snap X to nearest tile center
            const targetX = Math.round((this.x - TILE_SIZE / 2) / TILE_SIZE) * TILE_SIZE + TILE_SIZE / 2;
            const snapDiff = targetX - this.x;
            if (Math.abs(snapDiff) <= this.speed + 1) {
                newX = targetX;
            } else {
                newX += Math.sign(snapDiff) * Math.min(this.speed, Math.abs(snapDiff));
            }
            newY = this.y + dy;
        } else {
            // Snap Y to nearest tile center
            const targetY = Math.round((this.y - TILE_SIZE / 2) / TILE_SIZE) * TILE_SIZE + TILE_SIZE / 2;
            const snapDiff = targetY - this.y;
            if (Math.abs(snapDiff) <= this.speed + 1) {
                newY = targetY;
            } else {
                newY += Math.sign(snapDiff) * Math.min(this.speed, Math.abs(snapDiff));
            }
            newX = this.x + dx;
        }

        // Clamp to map bounds
        const hs = this.halfSize;
        newX = Math.max(hs, Math.min(MAP_COLS * TILE_SIZE - hs, newX));
        newY = Math.max(hs, Math.min(MAP_ROWS * TILE_SIZE - hs, newY));

        // Check tile collisions
        if (!this.collidesWithMap(newX, newY, map)) {
            this.x = newX;
            this.y = newY;
            return true;
        }

        return false;
    }

    /**
     * Check if the tank at (nx, ny) collides with any solid tile.
     */
    collidesWithMap(nx, ny, map) {
        const hs = this.halfSize;
        const left = nx - hs;
        const right = nx + hs - 1;
        const top = ny - hs;
        const bottom = ny + hs - 1;

        // Get all tiles the tank would overlap
        const colStart = Math.max(0, Math.floor(left / TILE_SIZE));
        const colEnd = Math.min(MAP_COLS - 1, Math.floor(right / TILE_SIZE));
        const rowStart = Math.max(0, Math.floor(top / TILE_SIZE));
        const rowEnd = Math.min(MAP_ROWS - 1, Math.floor(bottom / TILE_SIZE));

        for (let r = rowStart; r <= rowEnd; r++) {
            for (let c = colStart; c <= colEnd; c++) {
                const tile = map[r][c];
                if (tile === TILE.BRICK || tile === TILE.STEEL ||
                    tile === TILE.WATER || tile === TILE.BASE) {
                    return true;
                }
            }
        }
        return false;
    }

    /**
     * Check collision with another tank
     */
    collidesWithTank(other) {
        if (!other.active || other.id === this.id) return false;
        const hs = this.halfSize;
        const ohs = other.halfSize;
        return Math.abs(this.x - other.x) < (hs + ohs) &&
               Math.abs(this.y - other.y) < (hs + ohs);
    }

    /**
     * Create a bullet from this tank
     */
    shoot(powerful = false) {
        if (this.activeBullets >= this.maxBullets) return null;

        const bx = this.x + DIR_DX[this.direction] * (this.halfSize + 4);
        const by = this.y + DIR_DY[this.direction] * (this.halfSize + 4);

        this.activeBullets++;
        return new Bullet(bx, by, this.direction, this.bulletSpeed,
            this.owner || 'enemy', powerful, this.id);
    }

    onBulletDestroyed() {
        this.activeBullets = Math.max(0, this.activeBullets - 1);
    }

    update() {
        if (this.shieldTimer > 0) this.shieldTimer--;
    }

    get isShielded() {
        return this.shieldTimer > 0;
    }
}

// ============================================================
// Player Tank
// ============================================================
export class PlayerTank extends Tank {
    constructor(col, row, playerNum, speed, bulletSpeed) {
        super(col, row, DIR.UP, speed, bulletSpeed, 1);
        this.playerNum = playerNum;  // 1 or 2
        this.owner = playerNum === 1 ? 'player1' : 'player2';
        this.lives = 0; // set by game
        this.stars = 0;  // upgrade level (0-3)
        this.spawnCol = col;
        this.spawnRow = row;
        this.respawnTimer = 0;
        this.shieldTimer = 120; // brief spawn shield
    }

    /**
     * Apply star upgrade
     */
    addStar() {
        this.stars = Math.min(3, this.stars + 1);
        if (this.stars >= 1) {
            this.bulletSpeed += 1;
        }
        if (this.stars >= 2) {
            this.maxBullets = 2;
        }
    }

    /**
     * Respawn back to initial position
     */
    respawn() {
        this.x = this.spawnCol * TILE_SIZE + TILE_SIZE / 2;
        this.y = this.spawnRow * TILE_SIZE + TILE_SIZE / 2;
        this.direction = DIR.UP;
        this.active = true;
        this.activeBullets = 0;
        this.stars = 0;
        this.maxBullets = 1;
        this.shieldTimer = 120;
        this.respawnTimer = 0;
    }

    processInput(input, map, allTanks) {
        if (!this.active) return null;

        let moved = false;
        if (input.up) moved = this.tryMove(DIR.UP, map, allTanks);
        else if (input.down) moved = this.tryMove(DIR.DOWN, map, allTanks);
        else if (input.left) moved = this.tryMove(DIR.LEFT, map, allTanks);
        else if (input.right) moved = this.tryMove(DIR.RIGHT, map, allTanks);

        if (input.shoot) {
            return this.shoot(this.stars >= 3);
        }
        return null;
    }

    tryMove(direction, map, allTanks) {
        const oldX = this.x;
        const oldY = this.y;
        const moved = this.move(direction, map);
        if (moved) {
            // Check collision with other tanks
            for (const other of allTanks) {
                if (other.id !== this.id && other.active && this.collidesWithTank(other)) {
                    this.x = oldX;
                    this.y = oldY;
                    return false;
                }
            }
        }
        return moved;
    }
}

// ============================================================
// Enemy Tank
// ============================================================
export class EnemyTank extends Tank {
    constructor(col, row, typeConfig) {
        super(col, row, DIR.DOWN, typeConfig.speed, typeConfig.bulletSpeed, 1);
        this.owner = 'enemy';
        this.typeId = typeConfig.id;
        this.hp = typeConfig.hp;
        this.score = typeConfig.score;
        this.color = typeConfig.color;
        this.shootInterval = typeConfig.shootInterval;
        this.shootTimer = Math.floor(Math.random() * this.shootInterval);
        this.moveTimer = 0;
        this.moveDuration = 60 + Math.floor(Math.random() * 60); // frames before changing direction
        this.hasPowerUp = false; // whether this enemy drops a power-up when destroyed
    }

    /**
     * Take a hit, return true if destroyed
     */
    hit() {
        this.hp--;
        return this.hp <= 0;
    }

    /**
     * AI update: move and shoot
     */
    aiUpdate(map, allTanks, basePos) {
        if (!this.active) return null;

        this.moveTimer++;
        this.shootTimer++;

        // Change direction periodically or when blocked
        if (this.moveTimer >= this.moveDuration) {
            this.changeDirection(basePos);
            this.moveTimer = 0;
            this.moveDuration = 60 + Math.floor(Math.random() * 60);
        }

        // Try to move
        const oldX = this.x;
        const oldY = this.y;
        const moved = this.move(this.direction, map);

        if (moved) {
            // Check collision with other tanks
            for (const other of allTanks) {
                if (other.id !== this.id && other.active && this.collidesWithTank(other)) {
                    this.x = oldX;
                    this.y = oldY;
                    this.changeDirection(basePos);
                    break;
                }
            }
        } else {
            // Blocked by wall, change direction
            this.changeDirection(basePos);
            this.moveTimer = 0;
        }

        // Shoot
        if (this.shootTimer >= this.shootInterval) {
            this.shootTimer = 0;
            return this.shoot(false);
        }

        return null;
    }

    changeDirection(basePos) {
        // 40% chance to aim towards base, 60% random
        if (basePos && Math.random() < 0.4) {
            const dx = basePos.x - this.x;
            const dy = basePos.y - this.y;
            if (Math.abs(dy) > Math.abs(dx)) {
                this.direction = dy > 0 ? DIR.DOWN : DIR.UP;
            } else {
                this.direction = dx > 0 ? DIR.RIGHT : DIR.LEFT;
            }
        } else {
            this.direction = Math.floor(Math.random() * 4);
        }
    }
}
