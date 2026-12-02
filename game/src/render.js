// EMBER RUSH — rendering. Everything on screen is drawn here on one
// canvas: the starfield, the risky top band, the ship, embers, shards,
// particles, the HUD (score on top, lives in a corner, wave number) and
// the title / pause / game-over screens.

import { COLORS, EMBER, VIEW } from './config.js';

export class Renderer {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.stars = [];
    for (let i = 0; i < 110; i += 1) {
      this.stars.push({
        x: Math.random() * VIEW.width,
        y: Math.random() * VIEW.height,
        size: 0.6 + Math.random() * 1.8,
        twinkle: Math.random() * Math.PI * 2,
        speed: 6 + Math.random() * 18,
      });
    }
    this.shake = 0;
  }

  addShake(amount) {
    this.shake = Math.max(this.shake, amount);
  }

  clear(dt, now) {
    const { ctx } = this;
    this.shake = Math.max(0, this.shake - dt * 26);
    const ox = (Math.random() - 0.5) * this.shake;
    const oy = (Math.random() - 0.5) * this.shake;
    ctx.save();
    ctx.translate(ox, oy);

    const sky = ctx.createLinearGradient(0, 0, 0, VIEW.height);
    sky.addColorStop(0, COLORS.backgroundTop);
    sky.addColorStop(1, COLORS.backgroundBottom);
    ctx.fillStyle = sky;
    ctx.fillRect(-20, -20, VIEW.width + 40, VIEW.height + 40);

    for (const star of this.stars) {
      const alpha = 0.35 + 0.4 * Math.abs(Math.sin(now * 0.7 + star.twinkle));
      ctx.globalAlpha = alpha;
      ctx.fillStyle = '#dfe6ff';
      ctx.fillRect(star.x, star.y, star.size, star.size);
    }
    ctx.globalAlpha = 1;
    void dt;
  }

  finish() {
    this.ctx.restore();
  }

  drawRiskBand() {
    const { ctx } = this;
    ctx.save();
    ctx.fillStyle = 'rgba(255, 123, 61, 0.07)';
    ctx.fillRect(0, 0, VIEW.width, EMBER.hotBandHeight);
    ctx.strokeStyle = 'rgba(255, 123, 61, 0.35)';
    ctx.setLineDash([8, 8]);
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, EMBER.hotBandHeight);
    ctx.lineTo(VIEW.width, EMBER.hotBandHeight);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = 'rgba(255, 123, 61, 0.85)';
    ctx.font = 'bold 13px system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('HOT ZONE — embers here are worth ×3', 14, EMBER.hotBandHeight - 10);
    ctx.restore();
  }

  drawEmber(ember) {
    const { ctx } = this;
    const fade = ember.age > ember.life - 1.5
      ? Math.max(0.15, (ember.life - ember.age) / 1.5)
      : 1;
    const pulse = 1 + 0.12 * Math.sin(ember.pulse);
    const color = ember.hot ? COLORS.emberHot : COLORS.ember;
    ctx.save();
    ctx.globalAlpha = fade;
    const glow = ctx.createRadialGradient(ember.x, ember.y, 0, ember.x, ember.y, ember.radius * 3);
    glow.addColorStop(0, color);
    glow.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.globalAlpha = fade * 0.5;
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(ember.x, ember.y, ember.radius * 3, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = fade;
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(ember.x, ember.y, ember.radius * pulse, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fff7e0';
    ctx.beginPath();
    ctx.arc(ember.x, ember.y, ember.radius * 0.45 * pulse, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  drawNova(nova) {
    const { ctx } = this;
    const blink = 0.6 + 0.4 * Math.sin(nova.pulse);
    const radius = nova.radius * (1 + 0.15 * Math.sin(nova.pulse));
    ctx.save();
    const glow = ctx.createRadialGradient(nova.x, nova.y, 0, nova.x, nova.y, radius * 4);
    glow.addColorStop(0, 'rgba(255, 230, 109, 0.9)');
    glow.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.globalAlpha = blink * 0.6;
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(nova.x, nova.y, radius * 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;
    ctx.fillStyle = COLORS.nova;
    ctx.beginPath();
    for (let i = 0; i < 8; i += 1) {
      const angle = (i / 8) * Math.PI * 2 + nova.pulse * 0.2;
      const outer = i % 2 === 0 ? radius * 1.5 : radius * 0.7;
      const px = nova.x + Math.cos(angle) * outer;
      const py = nova.y + Math.sin(angle) * outer;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#fffbe6';
    ctx.beginPath();
    ctx.arc(nova.x, nova.y, radius * 0.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  drawShard(shard) {
    const { ctx } = this;
    ctx.save();
    ctx.translate(shard.x, shard.y);
    ctx.rotate(shard.angle);
    ctx.beginPath();
    const spikes = 7;
    for (let i = 0; i < spikes; i += 1) {
      const angle = (i / spikes) * Math.PI * 2;
      const outer = shard.radius * (1.25 + 0.3 * Math.sin(i * 2.7));
      const px = Math.cos(angle) * outer;
      const py = Math.sin(angle) * outer;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
      const innerAngle = angle + Math.PI / spikes;
      ctx.lineTo(Math.cos(innerAngle) * shard.radius * 0.55, Math.sin(innerAngle) * shard.radius * 0.55);
    }
    ctx.closePath();
    ctx.fillStyle = COLORS.shardFill;
    ctx.fill();
    ctx.strokeStyle = COLORS.shardEdge;
    ctx.lineWidth = 2.5;
    ctx.stroke();
    ctx.fillStyle = '#e9d5ff';
    ctx.beginPath();
    ctx.arc(0, 0, shard.radius * 0.22, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  drawShip(ship, now) {
    const { ctx } = this;
    // While invulnerable the ship blinks, so the player can see the grace.
    if (ship.isInvulnerable(now) && Math.floor(now * 12) % 2 === 0) return;
    ctx.save();
    ctx.translate(ship.x, ship.y);

    // Engine trail.
    for (let i = 0; i < ship.trail.length; i += 1) {
      const point = ship.trail[i];
      const alpha = Math.max(0, 0.5 * (1 - point.age / 0.35));
      ctx.globalAlpha = alpha;
      ctx.fillStyle = COLORS.shipFlame;
      ctx.beginPath();
      ctx.arc(point.x - ship.x, point.y - ship.y, 5 * (1 - point.age / 0.35), 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    ctx.rotate(ship.angle);
    const glow = ctx.createRadialGradient(0, 0, 0, 0, 0, 30);
    glow.addColorStop(0, 'rgba(125, 249, 255, 0.5)');
    glow.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(0, 0, 30, 0, Math.PI * 2);
    ctx.fill();

    // A little comet-ship: a dart with a bright core.
    ctx.beginPath();
    ctx.moveTo(0, -18);
    ctx.lineTo(12, 12);
    ctx.lineTo(0, 6);
    ctx.lineTo(-12, 12);
    ctx.closePath();
    ctx.fillStyle = COLORS.ship;
    ctx.fill();
    ctx.strokeStyle = '#eafcff';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(0, -4, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  drawParticles(burst) {
    const { ctx } = this;
    ctx.save();
    for (const particle of burst.particles) {
      const alpha = Math.max(0, 1 - particle.age / particle.life);
      ctx.globalAlpha = alpha;
      ctx.fillStyle = particle.color;
      ctx.beginPath();
      ctx.arc(particle.x, particle.y, particle.size, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    ctx.textAlign = 'center';
    ctx.font = 'bold 18px system-ui, sans-serif';
    for (const popup of burst.popups) {
      const alpha = Math.max(0, 1 - popup.age / popup.life);
      ctx.globalAlpha = alpha;
      ctx.fillStyle = popup.color;
      ctx.fillText(popup.text, popup.x, popup.y);
    }
    ctx.restore();
  }

  // The HUD: wave at the top left, score across the top, lives top right.
  drawHud(score, ship, waveLabel) {
    const { ctx } = this;
    ctx.save();
    ctx.fillStyle = 'rgba(4, 6, 18, 0.55)';
    ctx.fillRect(0, 0, VIEW.width, 52);

    ctx.textBaseline = 'middle';
    ctx.textAlign = 'left';
    ctx.fillStyle = COLORS.text;
    ctx.font = 'bold 20px system-ui, sans-serif';
    ctx.fillText(waveLabel, 16, 27);

    ctx.textAlign = 'center';
    ctx.font = 'bold 26px system-ui, sans-serif';
    ctx.fillText(`SCORE ${String(score.score).padStart(6, '0')}`, VIEW.width / 2, 24);
    if (score.multiplier > 1) {
      ctx.fillStyle = COLORS.ember;
      ctx.font = 'bold 15px system-ui, sans-serif';
      ctx.fillText(`COMBO ×${score.multiplier}`, VIEW.width / 2, 44);
    }

    ctx.textAlign = 'right';
    ctx.font = '20px system-ui, sans-serif';
    let hearts = '';
    for (let i = 0; i < ship.lives; i += 1) hearts += '♥ ';
    ctx.fillStyle = COLORS.danger;
    ctx.fillText(hearts.trim(), VIEW.width - 16, 27);
    ctx.fillStyle = COLORS.textDim;
    ctx.font = '13px system-ui, sans-serif';
    ctx.fillText('LIVES', VIEW.width - 16, 45);
    ctx.restore();
  }

  drawCenteredTitle(lines) {
    const { ctx } = this;
    ctx.save();
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    let y = VIEW.height / 2 - (lines.length - 1) * 26;
    for (const line of lines) {
      ctx.fillStyle = line.color || COLORS.text;
      ctx.font = line.font || '20px system-ui, sans-serif';
      ctx.fillText(line.text, VIEW.width / 2, y);
      y += line.gap || 52;
    }
    ctx.restore();
  }

  drawTitleScreen(best) {
    const { ctx } = this;
    ctx.save();
    ctx.fillStyle = 'rgba(4, 6, 18, 0.45)';
    ctx.fillRect(0, 0, VIEW.width, VIEW.height);
    ctx.restore();
    this.drawCenteredTitle([
      { text: 'EMBER RUSH', font: 'bold 64px system-ui, sans-serif', color: '#ffd166', gap: 76 },
      { text: 'Catch the embers. Dodge the void shards.', font: '22px system-ui, sans-serif', gap: 44 },
      { text: 'Hot embers in the top zone are worth ×3. Chain catches to raise your combo.', font: '17px system-ui, sans-serif', color: COLORS.textDim, gap: 34 },
      { text: 'Brush past a shard for a near-miss bonus — but one touch costs a life.', font: '17px system-ui, sans-serif', color: COLORS.textDim, gap: 52 },
      { text: 'Move: WASD / arrows / mouse      Start: click or press Enter', font: '18px system-ui, sans-serif', gap: 40 },
      { text: best > 0 ? `Best score so far: ${best}` : 'First flight — good luck, pilot!', font: '17px system-ui, sans-serif', color: COLORS.ember },
    ]);
  }

  drawPauseScreen() {
    this.drawCenteredTitle([
      { text: 'PAUSED', font: 'bold 48px system-ui, sans-serif', color: COLORS.text, gap: 60 },
      { text: 'Press P or click to keep flying', font: '19px system-ui, sans-serif', color: COLORS.textDim },
    ]);
  }

  drawGameOver(score) {
    const { ctx } = this;
    ctx.save();
    ctx.fillStyle = 'rgba(10, 4, 12, 0.62)';
    ctx.fillRect(0, 0, VIEW.width, VIEW.height);
    ctx.restore();
    this.drawCenteredTitle([
      { text: 'GAME OVER', font: 'bold 56px system-ui, sans-serif', color: COLORS.danger, gap: 72 },
      { text: `FINAL SCORE  ${score.score}`, font: 'bold 34px system-ui, sans-serif', color: '#ffd166', gap: 52 },
      { text: `Wave ${score.wave}  •  ${score.totalCaught} embers caught  •  ${score.nearMisses} near misses`, font: '18px system-ui, sans-serif', color: COLORS.textDim, gap: 44 },
      { text: score.score >= score.best && score.score > 0 ? 'A new best score!' : `Best this session: ${score.best}`, font: '18px system-ui, sans-serif', color: COLORS.ember, gap: 56 },
      { text: 'Press R or click to fly again', font: '20px system-ui, sans-serif' },
    ]);
  }

  drawWaveBanner(wave) {
    const { ctx } = this;
    ctx.save();
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = COLORS.ember;
    ctx.font = 'bold 44px system-ui, sans-serif';
    ctx.fillText(`WAVE ${wave}`, VIEW.width / 2, VIEW.height / 2 - 40);
    ctx.fillStyle = COLORS.textDim;
    ctx.font = '18px system-ui, sans-serif';
    ctx.fillText('Faster shards. Richer embers.', VIEW.width / 2, VIEW.height / 2 + 8);
    ctx.restore();
  }
}
