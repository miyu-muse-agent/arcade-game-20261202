// EMBER RUSH — void shards, the danger. They drift down from the top of
// the screen, faster and more often as the waves climb. Brushing past one
// without touching it is a near miss, and a near miss pays.

import { SHARD, VIEW } from './config.js';

function randomEdgeSpawn() {
  // Most shards fall from the top; a few slip in from the sides.
  const roll = Math.random();
  if (roll < 0.75) {
    return { x: 30 + Math.random() * (VIEW.width - 60), y: -24, vx: 0, vy: 1 };
  }
  const fromLeft = Math.random() < 0.5;
  return {
    x: fromLeft ? -24 : VIEW.width + 24,
    y: 60 + Math.random() * (VIEW.height * 0.5),
    vx: fromLeft ? 1 : -1,
    vy: 0.6,
  };
}

export class ShardField {
  constructor() {
    this.shards = [];
    this.spawnTimer = 0;
  }

  reset() {
    this.shards = [];
    this.spawnTimer = 0.5;
  }

  spawnInterval(wave) {
    return Math.max(SHARD.spawnFloor, SHARD.baseSpawnEvery - SHARD.spawnPerWave * (wave - 1));
  }

  speedFor(wave) {
    return SHARD.baseSpeed + SHARD.speedPerWave * (wave - 1);
  }

  update(dt, wave) {
    this.spawnTimer -= dt;
    if (this.spawnTimer <= 0 && this.shards.length < SHARD.maxAlive) {
      this.spawnTimer = this.spawnInterval(wave);
      const spawn = randomEdgeSpawn();
      const speed = this.speedFor(wave) * (0.85 + Math.random() * 0.4);
      this.shards.push({
        x: spawn.x,
        y: spawn.y,
        vx: spawn.vx * speed * 0.4,
        vy: spawn.vy * speed,
        radius: SHARD.radius * (0.8 + Math.random() * 0.5),
        spin: (Math.random() - 0.5) * 2.4,
        angle: Math.random() * Math.PI * 2,
        wobble: Math.random() * Math.PI * 2,
        wobbleSpeed: 1 + Math.random() * 2,
        nearMissed: false,
        points: 0,
      });
    }

    for (const shard of this.shards) {
      shard.wobble += shard.wobbleSpeed * dt;
      shard.angle += shard.spin * dt;
      shard.x += (shard.vx + Math.sin(shard.wobble) * 26) * dt;
      shard.y += shard.vy * dt;
    }
    // Gone past the bottom or the sides: out of play.
    this.shards = this.shards.filter(
      (shard) => shard.y < VIEW.height + 60 && shard.x > -80 && shard.x < VIEW.width + 80,
    );
  }

  // The first shard touching the ship, if any. Distance is measured
  // centre to centre against both radii.
  touchingShip(ship) {
    for (const shard of this.shards) {
      const dx = shard.x - ship.x;
      const dy = shard.y - ship.y;
      const reach = shard.radius + 12;
      if (dx * dx + dy * dy < reach * reach) return shard;
    }
    return null;
  }

  // Shards the ship just brushed past: each pays once, then never again.
  collectNearMisses(ship) {
    const fresh = [];
    for (const shard of this.shards) {
      if (shard.nearMissed) continue;
      const dx = shard.x - ship.x;
      const dy = shard.y - ship.y;
      const distance = Math.hypot(dx, dy);
      if (distance < SHARD.nearMissDistance + shard.radius && distance > shard.radius + 12) {
        shard.nearMissed = true;
        fresh.push(shard);
      }
    }
    return fresh;
  }

  clearAll() {
    this.shards = [];
  }
}
