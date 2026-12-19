// ============================================================
// Bullet entity
// ============================================================
import { DIR_DX, DIR_DY, TILE_SIZE, MAP_COLS, MAP_ROWS, TILE } from './constants.js';

let bulletIdCounter = 0;

export class Bullet {
    /**
     * @param {number} x - pixel x
     * @param {number} y - pixel y
     * @param {number} direction - DIR enum
     * @param {number} speed - pixels per frame
     * @param {string} owner - 'player1' | 'player2' | 'enemy'
     * @param {boolean} powerful - can destroy steel walls
     */
    constructor(x, y, direction, speed, owner, powerful = false, ownerTankId = -1) {
        this.id = bulletIdCounter++;
        this.x = x;
        this.y = y;
        this.direction = direction;
        this.speed = speed;
        this.owner = owner;
        this.ownerTankId = ownerTankId;
        this.powerful = powerful;
        this.active = true;
        this.size = 6; // bullet size in pixels
    }

    update() {
        if (!this.active) return;
        this.x += DIR_DX[this.direction] * this.speed;
        this.y += DIR_DY[this.direction] * this.speed;

        // Check bounds
        if (this.x < 0 || this.x >= MAP_COLS * TILE_SIZE ||
            this.y < 0 || this.y >= MAP_ROWS * TILE_SIZE) {
            this.active = false;
        }
    }

    /**
     * Get the tile coordinates the bullet is currently in
     */
    getTilePos() {
        return {
            col: Math.floor(this.x / TILE_SIZE),
            row: Math.floor(this.y / TILE_SIZE)
        };
    }

    getBounds() {
        const hs = this.size / 2;
        return {
            left: this.x - hs,
            right: this.x + hs,
            top: this.y - hs,
            bottom: this.y + hs
        };
    }
}
