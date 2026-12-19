// ============================================================
// Explosion effect
// ============================================================
import { EXPLOSION_DURATION } from './constants.js';

let explosionIdCounter = 0;

export class Explosion {
    constructor(x, y, big = false) {
        this.id = explosionIdCounter++;
        this.x = x;
        this.y = y;
        this.big = big;
        this.timer = EXPLOSION_DURATION;
        this.active = true;
    }

    update() {
        this.timer--;
        if (this.timer <= 0) {
            this.active = false;
        }
    }

    get progress() {
        return 1 - this.timer / EXPLOSION_DURATION;
    }
}
