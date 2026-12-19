// ============================================================
// Sound Manager - Simple audio effects using Web Audio API
// ============================================================

export class SoundManager {
    constructor() {
        this.ctx = null;
        this.enabled = true;
        this._initialized = false;
    }

    /**
     * Initialize AudioContext on first user interaction
     */
    init() {
        if (this._initialized) return;
        try {
            this.ctx = new (window.AudioContext || window.webkitAudioContext)();
            this._initialized = true;
        } catch (e) {
            console.warn('Web Audio API not available');
            this.enabled = false;
        }
    }

    _playTone(freq, duration, type = 'square', volume = 0.15) {
        if (!this.enabled || !this.ctx) return;
        try {
            const osc = this.ctx.createOscillator();
            const gain = this.ctx.createGain();
            osc.type = type;
            osc.frequency.setValueAtTime(freq, this.ctx.currentTime);
            gain.gain.setValueAtTime(volume, this.ctx.currentTime);
            gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + duration);
            osc.connect(gain);
            gain.connect(this.ctx.destination);
            osc.start();
            osc.stop(this.ctx.currentTime + duration);
        } catch (e) {
            // ignore
        }
    }

    playShoot() {
        this._playTone(800, 0.08, 'square', 0.1);
    }

    playExplosion() {
        this._playTone(150, 0.2, 'sawtooth', 0.15);
        setTimeout(() => this._playTone(80, 0.15, 'sawtooth', 0.1), 50);
    }

    playBigExplosion() {
        this._playTone(100, 0.3, 'sawtooth', 0.2);
        setTimeout(() => this._playTone(60, 0.25, 'sawtooth', 0.15), 80);
        setTimeout(() => this._playTone(40, 0.2, 'sawtooth', 0.1), 160);
    }

    playPowerUp() {
        this._playTone(523, 0.1, 'square', 0.12);
        setTimeout(() => this._playTone(659, 0.1, 'square', 0.12), 100);
        setTimeout(() => this._playTone(784, 0.15, 'square', 0.12), 200);
    }

    playGameOver() {
        const notes = [392, 349, 330, 262];
        notes.forEach((freq, i) => {
            setTimeout(() => this._playTone(freq, 0.3, 'square', 0.15), i * 250);
        });
    }

    playLevelComplete() {
        const notes = [523, 587, 659, 784];
        notes.forEach((freq, i) => {
            setTimeout(() => this._playTone(freq, 0.2, 'triangle', 0.15), i * 150);
        });
    }

    toggle() {
        this.enabled = !this.enabled;
    }
}
