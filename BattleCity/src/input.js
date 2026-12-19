// ============================================================
// Input Handler - Keyboard state management
// ============================================================

export class InputHandler {
    constructor() {
        this.keys = {};
        this.justPressed = {};
        this._prevKeys = {};

        this._onKeyDown = (e) => {
            // Prevent default for game keys
            const gameKeys = [
                'KeyW', 'KeyA', 'KeyS', 'KeyD', 'Space',
                'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Enter',
                'Escape', 'KeyP'
            ];
            if (gameKeys.includes(e.code)) {
                e.preventDefault();
            }
            this.keys[e.code] = true;
        };

        this._onKeyUp = (e) => {
            this.keys[e.code] = false;
        };

        window.addEventListener('keydown', this._onKeyDown);
        window.addEventListener('keyup', this._onKeyUp);
    }

    /**
     * Update just-pressed state. Call once per frame before reading input.
     */
    update() {
        for (const key in this.keys) {
            this.justPressed[key] = this.keys[key] && !this._prevKeys[key];
        }
        this._prevKeys = { ...this.keys };
    }

    isDown(code) {
        return !!this.keys[code];
    }

    isJustPressed(code) {
        return !!this.justPressed[code];
    }

    /**
     * Get player 1 input state (WASD + Arrow Keys)
     * When allowArrows is true, arrow keys also control P1.
     */
    getP1Input(allowArrows = true) {
        if (allowArrows) {
            return {
                up: this.isDown('KeyW') || this.isDown('ArrowUp'),
                down: this.isDown('KeyS') || this.isDown('ArrowDown'),
                left: this.isDown('KeyA') || this.isDown('ArrowLeft'),
                right: this.isDown('KeyD') || this.isDown('ArrowRight'),
                shoot: this.isJustPressed('Space') || this.isJustPressed('Enter')
            };
        }
        return {
            up: this.isDown('KeyW'),
            down: this.isDown('KeyS'),
            left: this.isDown('KeyA'),
            right: this.isDown('KeyD'),
            shoot: this.isJustPressed('Space')
        };
    }

    /**
     * Get player 2 input state
     */
    getP2Input() {
        return {
            up: this.isDown('ArrowUp'),
            down: this.isDown('ArrowDown'),
            left: this.isDown('ArrowLeft'),
            right: this.isDown('ArrowRight'),
            shoot: this.isJustPressed('Enter')
        };
    }

    destroy() {
        window.removeEventListener('keydown', this._onKeyDown);
        window.removeEventListener('keyup', this._onKeyUp);
    }
}
