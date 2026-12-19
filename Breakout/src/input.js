// ── Input Handler ───────────────────────────────────────────

export class Input {
  /**
   * @param {HTMLCanvasElement} canvas – needed for mouse coordinate conversion
   */
  constructor(canvas) {
    this.canvas = canvas;
    this.keys = {};

    // Mouse state
    this.mouseX = 0;
    this.mouseY = 0;
    this._clickQueue = []; // buffered clicks consumed by wasClicked()

    this._onKeyDown = this._onKeyDown.bind(this);
    this._onKeyUp = this._onKeyUp.bind(this);
    this._onMouseMove = this._onMouseMove.bind(this);
    this._onClick = this._onClick.bind(this);

    window.addEventListener('keydown', this._onKeyDown);
    window.addEventListener('keyup', this._onKeyUp);
    canvas.addEventListener('mousemove', this._onMouseMove);
    canvas.addEventListener('click', this._onClick);
  }

  // ── Keyboard ───────────────────────────────────────────

  _onKeyDown(e) {
    this.keys[e.code] = true;
    // Prevent page scroll
    if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Space'].includes(e.code)) {
      e.preventDefault();
    }
  }

  _onKeyUp(e) {
    this.keys[e.code] = false;
  }

  isDown(code) {
    return !!this.keys[code];
  }

  /** Returns true only once per press (consumes the press). */
  wasPressed(code) {
    if (this.keys[code]) {
      this.keys[code] = false;
      return true;
    }
    return false;
  }

  // ── Mouse ──────────────────────────────────────────────

  _canvasPos(e) {
    const rect = this.canvas.getBoundingClientRect();
    const scaleX = this.canvas.width / rect.width;
    const scaleY = this.canvas.height / rect.height;
    return {
      x: (e.clientX - rect.left) * scaleX,
      y: (e.clientY - rect.top) * scaleY,
    };
  }

  _onMouseMove(e) {
    const pos = this._canvasPos(e);
    this.mouseX = pos.x;
    this.mouseY = pos.y;
  }

  _onClick(e) {
    this._clickQueue.push(this._canvasPos(e));
  }

  /** Returns the mouse position on the canvas. */
  get mousePos() {
    return { x: this.mouseX, y: this.mouseY };
  }

  /**
   * Consume buffered clicks that fall inside the given rect.
   * @param {{ x: number, y: number, w: number, h: number }} rect
   * @returns {boolean}
   */
  wasClicked(rect) {
    const idx = this._clickQueue.findIndex(
      p => p.x >= rect.x && p.x <= rect.x + rect.w &&
           p.y >= rect.y && p.y <= rect.y + rect.h
    );
    if (idx !== -1) {
      this._clickQueue.splice(idx, 1);
      return true;
    }
    return false;
  }

  /** Flush any remaining clicks (call once per frame after processing). */
  flushClicks() {
    this._clickQueue.length = 0;
  }

  // ── Cleanup ────────────────────────────────────────────

  destroy() {
    window.removeEventListener('keydown', this._onKeyDown);
    window.removeEventListener('keyup', this._onKeyUp);
    this.canvas.removeEventListener('mousemove', this._onMouseMove);
    this.canvas.removeEventListener('click', this._onClick);
  }
}
