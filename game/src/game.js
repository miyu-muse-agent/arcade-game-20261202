// EMBER RUSH — the game itself. A small state machine (title, playing,
// paused, wave banner, game over) over one requestAnimationFrame loop.
// This file owns the rules: what a catch is worth, what a hit costs,
// when a wave ends, and why the run ended.

import { COLORS, EMBER, NOVA, SHARD, VIEW, WAVE } from './config.js';
import { SoundBank } from './audio.js';
import { Input } from './input.js';
import { PlayerShip } from './player.js';
import { ShardField } from './shards.js';
import { EmberField } from './embers.js';
import { ParticleBurst } from './particles.js';
import { ScoreKeeper } from './scoring.js';
import { Renderer } from './render.js';

export class EmberRushGame {
  constructor(canvas) {
    this.canvas = canvas;
    this.input = new Input(canvas);
    this.sound = new SoundBank();
    this.ship = new PlayerShip();
    this.shards = new ShardField();
    this.embers = new EmberField();
    this.burst = new ParticleBurst();
    this.score = new ScoreKeeper();
    this.renderer = new Renderer(canvas);

    this.state = 'title'; // title | playing | paused | banner | over
    this.stateTime = 0; // seconds spent in the current state
    this.now = 0; // seconds since the page loaded
    this.lastFrame = 0;
    this.deathReason = '';
    this.frameCount = 0;

    // A handle for play-testing from the browser console or a script:
    // window.__emberRush.state(), .score(), .wave() and .lives().
    window.__emberRush = {
      state: () => this.state,
      score: () => this.score.score,
      wave: () => this.score.wave,
      lives: () => this.ship.lives,
      start: () => this.startRun(),
    };
  }

  setState(next) {
    this.state = next;
    this.stateTime = 0;
  }

  startRun() {
    this.sound.unlock();
    this.ship.reset();
    this.shards.reset();
    this.embers.reset();
    this.burst.reset();
    this.score.reset();
    this.deathReason = '';
    this.sound.start();
    this.setState('banner');
  }

  start() {
    const loop = (timestamp) => {
      const dt = Math.min(0.05, (timestamp - this.lastFrame) / 1000 || 0.016);
      this.lastFrame = timestamp;
      this.now = timestamp / 1000;
      this.frameCount += 1;
      this.update(dt);
      this.render();
      requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop);
  }

  update(dt) {
    this.stateTime += dt;
    for (const action of this.input.drainActions()) {
      this.sound.unlock();
      if (action === 'mute') this.sound.enabled = !this.sound.enabled;
      if (action === 'confirm') {
        if (this.state === 'title' || this.state === 'over') this.startRun();
        else if (this.state === 'paused') this.setState('playing');
      }
      if (action === 'pause' && (this.state === 'playing' || this.state === 'paused')) {
        this.setState(this.state === 'playing' ? 'paused' : 'playing');
      }
    }

    if (this.state === 'banner') {
      if (this.stateTime >= WAVE.bannerSeconds) this.setState('playing');
      return;
    }
    if (this.state !== 'playing') return;

    this.ship.update(dt, this.input, this.now);
    this.shards.update(dt, this.score.wave);
    this.embers.update(dt);
    this.burst.update(dt);
    this.score.tick(dt);

    // Catching: embers first, then the golden nova.
    const caught = this.embers.catchAt(this.ship);
    if (caught) {
      const result = caught.kind === 'nova'
        ? this.score.awardNova()
        : this.score.awardCatch(caught.points, caught.kind);
      const color = caught.kind === 'nova' ? COLORS.nova : caught.kind === 'hot' ? COLORS.emberHot : COLORS.ember;
      this.burst.sparks(caught.x, caught.y, color, caught.kind === 'nova' ? 26 : 12);
      this.burst.popup(caught.x, caught.y - 18, `+${result.points}`, color);
      if (caught.kind === 'nova') this.sound.novaPickup();
      else if (caught.kind === 'hot') this.sound.hotPickup(this.score.multiplier);
      else this.sound.pickup(this.score.multiplier);
    }

    // Near misses pay, and they pay once per shard.
    for (const shard of this.shards.collectNearMisses(this.ship)) {
      const points = this.score.awardNearMiss();
      this.burst.popup(shard.x, shard.y - 20, `CLOSE! +${points}`, '#c86bfa');
      this.sound.nearMiss();
    }

    // A hit costs a life and the combo — and says exactly why.
    if (!this.ship.isInvulnerable(this.now)) {
      const hit = this.shards.touchingShip(this.ship);
      if (hit) {
        const livesLeft = this.ship.takeHit(this.now, hit.x, hit.y);
        this.score.breakCombo();
        this.burst.explosion(this.ship.x, this.ship.y);
        this.renderer.addShake(14);
        this.sound.hit();
        this.deathReason = 'A void shard hit your ship.';
        if (!this.ship.alive || livesLeft <= 0) {
          this.endRun();
        }
      }
    }

    // Enough embers caught: the wave is done, the next one is harder.
    if (this.score.waveGoalReached()) {
      const wave = this.score.advanceWave();
      this.shards.clearAll();
      this.sound.waveStart();
      this.burst.popup(this.ship.x, this.ship.y - 30, `WAVE ${wave}!`, '#ffd166');
      this.setState('banner');
    }
  }

  endRun() {
    this.score.finishRun();
    this.sound.gameOver();
    this.setState('over');
  }

  render() {
    const renderer = this.renderer;
    renderer.clear(0.016, this.now);

    if (this.state === 'title') {
      renderer.drawTitleScreen(this.score.best);
      renderer.finish();
      return;
    }

    renderer.drawRiskBand();
    for (const ember of this.embers.embers) renderer.drawEmber(ember);
    for (const nova of this.embers.novas) renderer.drawNova(nova);
    for (const shard of this.shards.shards) renderer.drawShard(shard);
    if (this.state !== 'over') renderer.drawShip(this.ship, this.now);
    renderer.drawParticles(this.burst);

    const waveLabel = `WAVE ${this.score.wave}`;
    renderer.drawHud(this.score, this.ship, waveLabel);

    if (this.state === 'banner') {
      renderer.drawWaveBanner(this.score.wave);
    } else if (this.state === 'paused') {
      renderer.drawPauseScreen();
    } else if (this.state === 'over') {
      renderer.drawGameOver(this.score);
    }

    renderer.finish();
  }
}

// The canvas is fixed at the design size; CSS scales it to the window.
export function bootGame(canvas) {
  canvas.width = VIEW.width;
  canvas.height = VIEW.height;
  const game = new EmberRushGame(canvas);
  game.start();
  return game;
}

export { EMBER, NOVA, SHARD, VIEW };
