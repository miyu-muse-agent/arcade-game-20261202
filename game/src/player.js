// EMBER RUSH — the player's ship. It answers the keys in the same frame
// and eases toward the mouse when the mouse is the one steering.

import { PLAYER, VIEW } from './config.js';

export class PlayerShip {
  constructor() {
    this.reset();
  }

  reset() {
    this.x = VIEW.width / 2;
    this.y = VIEW.height * 0.72;
    this.vx = 0;
    this.vy = 0;
    this.angle = -Math.PI / 2; // nose points up
    this.lives = PLAYER.startLives;
    this.invulnerableUntil = 0;
    this.trail = []; // fading ghost positions for the engine trail
    this.alive = true;
  }

  isInvulnerable(now) {
    return now < this.invulnerableUntil;
  }

  update(dt, input, now) {
    const steer = input.steerAxis();
    if (steer.x !== 0 || steer.y !== 0) {
      // Keyboard: accelerate in the pressed direction, same frame.
      const length = Math.hypot(steer.x, steer.y) || 1;
      this.vx += (steer.x / length) * PLAYER.accel * dt;
      this.vy += (steer.y / length) * PLAYER.accel * dt;
    } else if (input.pointer.active) {
      // Mouse: ease toward the pointer, no keys needed.
      const dx = input.pointer.x - this.x;
      const dy = input.pointer.y - this.y;
      const distance = Math.hypot(dx, dy);
      if (distance > 4) {
        this.vx += (dx / distance) * PLAYER.accel * 0.7 * dt * Math.min(1, distance / 60);
        this.vy += (dy / distance) * PLAYER.accel * 0.7 * dt * Math.min(1, distance / 60);
      }
    }

    // Drag keeps the ship from sliding forever.
    const dragFactor = Math.max(0, 1 - PLAYER.drag * dt);
    this.vx *= dragFactor;
    this.vy *= dragFactor;

    // Cap the speed so the ship never outruns the player's eyes.
    const speed = Math.hypot(this.vx, this.vy);
    if (speed > PLAYER.maxSpeed) {
      this.vx = (this.vx / speed) * PLAYER.maxSpeed;
      this.vy = (this.vy / speed) * PLAYER.maxSpeed;
    }

    this.x += this.vx * dt;
    this.y += this.vy * dt;

    // The arena walls are soft: the ship stops, it does not bounce.
    const margin = PLAYER.radius;
    if (this.x < margin) { this.x = margin; this.vx = Math.max(0, this.vx); }
    if (this.x > VIEW.width - margin) { this.x = VIEW.width - margin; this.vx = Math.min(0, this.vx); }
    if (this.y < margin) { this.y = margin; this.vy = Math.max(0, this.vy); }
    if (this.y > VIEW.height - margin) { this.y = VIEW.height - margin; this.vy = Math.min(0, this.vy); }

    // Face the way we are flying; drift back to pointing up when still.
    if (speed > 30) {
      this.angle = Math.atan2(this.vy, this.vx) + Math.PI / 2;
    }

    this.trail.push({ x: this.x, y: this.y, age: 0 });
    for (const point of this.trail) point.age += dt;
    while (this.trail.length > 0 && this.trail[0].age > 0.35) this.trail.shift();
    void now;
  }

  // Called when a shard hits: the ship is knocked back and flashes safe.
  takeHit(now, fromX, fromY) {
    this.lives -= 1;
    this.invulnerableUntil = now + PLAYER.invulnerableSeconds;
    const dx = this.x - fromX;
    const dy = this.y - fromY;
    const distance = Math.hypot(dx, dy) || 1;
    this.vx = (dx / distance) * PLAYER.hitKnockback;
    this.vy = (dy / distance) * PLAYER.hitKnockback;
    if (this.lives <= 0) this.alive = false;
    return this.lives;
  }
}
