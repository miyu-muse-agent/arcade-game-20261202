// EMBER RUSH — scoring. Points, the combo multiplier, lives and waves.
// The risk pays: catching embers quickly in a row raises the multiplier,
// hot embers in the top band are worth triple, and brushing a shard
// without touching it pays a near-miss bonus. One hit resets the streak.

import { COMBO, NOVA, SHARD, WAVE } from './config.js';

export class ScoreKeeper {
  constructor() {
    this.reset();
  }

  reset() {
    this.score = 0;
    this.best = 0;
    this.wave = 1;
    this.waveCaught = 0;
    this.multiplier = 1;
    this.comboTimer = 0;
    this.totalCaught = 0;
    this.nearMisses = 0;
  }

  // One catch: base points times the current multiplier. A fresh catch
  // inside the combo window raises the multiplier for the next one.
  awardCatch(basePoints, kind) {
    const points = basePoints * this.multiplier;
    this.score += points;
    this.totalCaught += 1;
    this.waveCaught += 1;
    if (this.comboTimer > 0) {
      this.multiplier = Math.min(COMBO.maxMultiplier, this.multiplier + COMBO.perPickup);
    }
    this.comboTimer = COMBO.windowSeconds;
    return { points, kind, multiplier: this.multiplier };
  }

  awardNearMiss() {
    const points = SHARD.nearMissPoints * this.multiplier;
    this.score += points;
    this.nearMisses += 1;
    return points;
  }

  awardNova() {
    return this.awardCatch(NOVA.points, 'nova');
  }

  tick(dt) {
    if (this.comboTimer > 0) {
      this.comboTimer -= dt;
      if (this.comboTimer <= 0) this.multiplier = 1;
    }
  }

  // Taking a hit ends the streak: the multiplier is the thing at stake.
  breakCombo() {
    this.multiplier = 1;
    this.comboTimer = 0;
  }

  waveGoalReached() {
    return this.waveCaught >= WAVE.goalForWave(this.wave);
  }

  advanceWave() {
    this.wave += 1;
    this.waveCaught = 0;
    return this.wave;
  }

  finishRun() {
    if (this.score > this.best) this.best = this.score;
    return this.best;
  }
}
