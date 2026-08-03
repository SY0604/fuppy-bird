/**
 * Fluppy Bird Particle Engine & Visual Effects
 */
class ParticleEngine {
  constructor() {
    this.particles = [];
    this.confetti = [];
    this.enabled = true;
    this.shakeTime = 0;
    this.shakeIntensity = 0;
  }

  triggerShake(intensity = 10, duration = 0.3) {
    this.shakeIntensity = intensity;
    this.shakeTime = duration;
  }

  updateShake(dt) {
    if (this.shakeTime > 0) {
      this.shakeTime -= dt;
      if (this.shakeTime <= 0) {
        this.shakeIntensity = 0;
      }
    }
  }

  getShakeOffset() {
    if (this.shakeTime <= 0) return { x: 0, y: 0 };
    const dx = (Math.random() - 0.5) * 2 * this.shakeIntensity;
    const dy = (Math.random() - 0.5) * 2 * this.shakeIntensity;
    return { x: dx, y: dy };
  }

  // Particle creation helpers
  spawnFlapFeathers(x, y, color = '#ffffff') {
    if (!this.enabled) return;
    const count = 6;
    for (let i = 0; i < count; i++) {
      const angle = Math.PI / 2 + (Math.random() - 0.5) * 1.2;
      const speed = 40 + Math.random() * 80;
      this.particles.push({
        x: x,
        y: y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        size: 3 + Math.random() * 4,
        color: color,
        alpha: 1,
        life: 0.4 + Math.random() * 0.3,
        maxLife: 0.7,
        rotation: Math.random() * Math.PI * 2,
        vRot: (Math.random() - 0.5) * 6
      });
    }
  }

  spawnCoinBurst(x, y) {
    if (!this.enabled) return;
    const count = 14;
    const colors = ['#ffcb43', '#ff9421', '#ffffff', '#ffe785'];
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 / count) * i + Math.random() * 0.2;
      const speed = 60 + Math.random() * 100;
      this.particles.push({
        x: x,
        y: y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        size: 3 + Math.random() * 5,
        color: colors[Math.floor(Math.random() * colors.length)],
        alpha: 1,
        life: 0.5 + Math.random() * 0.4,
        maxLife: 0.9,
        rotation: Math.random() * Math.PI * 2,
        vRot: (Math.random() - 0.5) * 10
      });
    }
  }

  spawnCrashDebris(x, y) {
    if (!this.enabled) return;
    this.triggerShake(12, 0.35);
    const count = 25;
    const colors = ['#ff0844', '#ffb199', '#ffffff', '#333333'];
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 50 + Math.random() * 200;
      this.particles.push({
        x: x,
        y: y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        size: 4 + Math.random() * 8,
        color: colors[Math.floor(Math.random() * colors.length)],
        alpha: 1,
        life: 0.6 + Math.random() * 0.4,
        maxLife: 1.0,
        rotation: Math.random() * Math.PI * 2,
        vRot: (Math.random() - 0.5) * 8
      });
    }
  }

  spawnConfetti(width) {
    if (!this.enabled) return;
    const colors = ['#00f2fe', '#ff0844', '#ffcb43', '#00e676', '#a855f7'];
    for (let i = 0; i < 60; i++) {
      this.confetti.push({
        x: Math.random() * width,
        y: -10 - Math.random() * 40,
        vx: (Math.random() - 0.5) * 60,
        vy: 100 + Math.random() * 150,
        size: 6 + Math.random() * 6,
        color: colors[Math.floor(Math.random() * colors.length)],
        alpha: 1,
        rotation: Math.random() * Math.PI * 2,
        vRot: (Math.random() - 0.5) * 12
      });
    }
  }

  update(dt) {
    this.updateShake(dt);

    // Update normal particles
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.rotation += p.vRot * dt;
      p.life -= dt;
      p.alpha = Math.max(0, p.life / p.maxLife);

      if (p.life <= 0) {
        this.particles.splice(i, 1);
      }
    }

    // Update confetti
    for (let i = this.confetti.length - 1; i >= 0; i--) {
      const c = this.confetti[i];
      c.x += c.vx * dt;
      c.y += c.vy * dt;
      c.rotation += c.vRot * dt;
      if (c.y > 1000) {
        this.confetti.splice(i, 1);
      }
    }
  }

  draw(ctx) {
    ctx.save();
    // Render particles
    for (const p of this.particles) {
      ctx.save();
      ctx.globalAlpha = p.alpha;
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rotation);
      ctx.fillStyle = p.color;
      ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size);
      ctx.restore();
    }

    // Render confetti
    for (const c of this.confetti) {
      ctx.save();
      ctx.globalAlpha = 0.9;
      ctx.translate(c.x, c.y);
      ctx.rotate(c.rotation);
      ctx.fillStyle = c.color;
      ctx.fillRect(-c.size / 2, -c.size / 2, c.size, c.size * 1.5);
      ctx.restore();
    }
    ctx.restore();
  }

  clear() {
    this.particles = [];
    this.confetti = [];
  }
}

const particles = new ParticleEngine();
