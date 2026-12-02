// EMBER RUSH — particles and floating score popups. Pure decoration:
// sparks when something is caught, a burst when the ship is hit, and the
// "+30" that floats up so the player sees what each catch was worth.

export class ParticleBurst {
  constructor() {
    this.particles = [];
    this.popups = [];
  }

  reset() {
    this.particles = [];
    this.popups = [];
  }

  sparks(x, y, color, count = 14, speed = 180) {
    for (let i = 0; i < count; i += 1) {
      const angle = Math.random() * Math.PI * 2;
      const power = speed * (0.4 + Math.random() * 0.8);
      this.particles.push({
        x, y,
        vx: Math.cos(angle) * power,
        vy: Math.sin(angle) * power,
        age: 0,
        life: 0.45 + Math.random() * 0.35,
        size: 2 + Math.random() * 3,
        color,
      });
    }
  }

  explosion(x, y) {
    this.sparks(x, y, '#ff4d6d', 26, 260);
    this.sparks(x, y, '#ffd166', 16, 180);
    this.sparks(x, y, '#7df9ff', 10, 140);
  }

  popup(x, y, text, color = '#ffe66d') {
    this.popups.push({ x, y, text, color, age: 0, life: 1.1 });
  }

  update(dt) {
    for (const particle of this.particles) {
      particle.age += dt;
      particle.x += particle.vx * dt;
      particle.y += particle.vy * dt;
      particle.vx *= Math.max(0, 1 - 2.4 * dt);
      particle.vy *= Math.max(0, 1 - 2.4 * dt);
    }
    this.particles = this.particles.filter((particle) => particle.age < particle.life);
    for (const popup of this.popups) {
      popup.age += dt;
      popup.y -= 34 * dt;
    }
    this.popups = this.popups.filter((popup) => popup.age < popup.life);
  }
}
