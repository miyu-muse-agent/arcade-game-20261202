// EMBER RUSH — input. Keyboard (arrows / WASD) and mouse share one job:
// tell the game where the ship should go and when the player wants to act.

export class Input {
  constructor(canvas) {
    this.canvas = canvas;
    this.keys = new Set();
    this.pointer = { x: canvas.width / 2, y: canvas.height * 0.7, active: false, down: false };
    this.pressedActions = []; // one-shot actions, drained by the game loop

    window.addEventListener('keydown', (event) => {
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(event.key)) {
        event.preventDefault();
      }
      if (!event.repeat) {
        this.keys.add(event.key.toLowerCase());
        if (event.key === 'Enter' || event.key === ' ' || event.key.toLowerCase() === 'r') {
          this.pressedActions.push('confirm');
        }
        if (event.key.toLowerCase() === 'p' || event.key === 'Escape') {
          this.pressedActions.push('pause');
        }
        if (event.key.toLowerCase() === 'm') {
          this.pressedActions.push('mute');
        }
      }
    });
    window.addEventListener('keyup', (event) => {
      this.keys.delete(event.key.toLowerCase());
    });

    canvas.addEventListener('pointermove', (event) => {
      const rect = canvas.getBoundingClientRect();
      const scaleX = canvas.width / rect.width;
      const scaleY = canvas.height / rect.height;
      this.pointer.x = (event.clientX - rect.left) * scaleX;
      this.pointer.y = (event.clientY - rect.top) * scaleY;
      this.pointer.active = true;
    });
    canvas.addEventListener('pointerdown', (event) => {
      this.pointer.down = true;
      const rect = canvas.getBoundingClientRect();
      this.pointer.x = (event.clientX - rect.left) * (canvas.width / rect.width);
      this.pointer.y = (event.clientY - rect.top) * (canvas.height / rect.height);
      this.pointer.active = true;
      this.pressedActions.push('confirm');
    });
    window.addEventListener('pointerup', () => {
      this.pointer.down = false;
    });
    window.addEventListener('blur', () => {
      this.keys.clear();
      this.pointer.down = false;
    });
  }

  // -1, 0 or 1 on each axis from the keys currently held down.
  steerAxis() {
    let x = 0;
    let y = 0;
    if (this.keys.has('arrowleft') || this.keys.has('a')) x -= 1;
    if (this.keys.has('arrowright') || this.keys.has('d')) x += 1;
    if (this.keys.has('arrowup') || this.keys.has('w')) y -= 1;
    if (this.keys.has('arrowdown') || this.keys.has('s')) y += 1;
    return { x, y };
  }

  hasKeyboardSteering() {
    return this.steerAxis().x !== 0 || this.steerAxis().y !== 0;
  }

  // Actions pressed since the last drain: 'confirm', 'pause', 'mute'.
  drainActions() {
    const actions = this.pressedActions;
    this.pressedActions = [];
    return actions;
  }
}
