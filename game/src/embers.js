// EMBER RUSH — embers and nova embers, the things worth catching.
// Plain embers drift anywhere. Hot embers appear in the risky top band
// and are worth triple. A golden nova ember appears rarely, burns out
// fast, and is worth a hundred.

import { EMBER, NOVA, VIEW } from './config.js';

export class EmberField {
  constructor() {
    this.embers = [];
    this.novas = [];
    this.spawnTimer = 0;
    this.novaTimer = NOVA.everySeconds * 0.6;
  }

  reset() {
    this.embers = [];
    this.novas = [];
    this.spawnTimer = 0.2;
    this.novaTimer = NOVA.everySeconds * 0.6;
    for (let i = 0; i < 3; i += 1) this.spawnEmber(false);
  }

  spawnEmber(hot) {
    const x = 40 + Math.random() * (VIEW.width - 80);
    const y = hot
      ? 50 + Math.random() * (EMBER.hotBandHeight - 60)
      : EMBER.hotBandHeight + 40 + Math.random() * (VIEW.height - EMBER.hotBandHeight - 90);
    this.embers.push({
      x,
      y,
      vx: (Math.random() - 0.5) * EMBER.drift * 2,
      vy: (Math.random() - 0.5) * EMBER.drift,
      radius: EMBER.radius,
      hot,
      age: 0,
      life: EMBER.lifeSeconds * (0.8 + Math.random() * 0.4),
      pulse: Math.random() * Math.PI * 2,
    });
  }

  spawnNova() {
    this.novas.push({
      x: 60 + Math.random() * (VIEW.width - 120),
      y: 70 + Math.random() * (VIEW.height * 0.45),
      radius: NOVA.radius,
      age: 0,
      life: NOVA.lifeSeconds,
      pulse: 0,
    });
  }

  update(dt) {
    this.spawnTimer -= dt;
    if (this.spawnTimer <= 0) {
      this.spawnTimer = EMBER.spawnEvery;
      if (this.embers.length < EMBER.targetAlive) {
        // One in three embers is hot: the top band pays, and it shows.
        this.spawnEmber(Math.random() < 0.33);
      }
    }

    this.novaTimer -= dt;
    if (this.novaTimer <= 0) {
      this.novaTimer = NOVA.everySeconds;
      if (this.novas.length === 0) this.spawnNova();
    }

    for (const ember of this.embers) {
      ember.age += dt;
      ember.pulse += dt * 4;
      ember.x += ember.vx * dt;
      ember.y += ember.vy * dt;
      if (ember.x < 24 || ember.x > VIEW.width - 24) ember.vx *= -1;
      if (ember.y < 24 || ember.y > VIEW.height - 24) ember.vy *= -1;
    }
    this.embers = this.embers.filter((ember) => ember.age < ember.life);

    for (const nova of this.novas) {
      nova.age += dt;
      nova.pulse += dt * 6;
    }
    this.novas = this.novas.filter((nova) => nova.age < nova.life);
  }

  // The ember or nova the ship just caught, if any, with what it is worth.
  catchAt(ship) {
    for (let i = 0; i < this.embers.length; i += 1) {
      const ember = this.embers[i];
      const dx = ember.x - ship.x;
      const dy = ember.y - ship.y;
      const reach = ember.radius + 14;
      if (dx * dx + dy * dy < reach * reach) {
        this.embers.splice(i, 1);
        return { kind: ember.hot ? 'hot' : 'ember', points: ember.hot ? EMBER.hotPoints : EMBER.basePoints, x: ember.x, y: ember.y };
      }
    }
    for (let i = 0; i < this.novas.length; i += 1) {
      const nova = this.novas[i];
      const dx = nova.x - ship.x;
      const dy = nova.y - ship.y;
      const reach = nova.radius + 14;
      if (dx * dx + dy * dy < reach * reach) {
        this.novas.splice(i, 1);
        return { kind: 'nova', points: NOVA.points, x: nova.x, y: nova.y };
      }
    }
    return null;
  }

  clearAll() {
    this.embers = [];
    this.novas = [];
  }
}
