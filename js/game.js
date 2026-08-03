/**
 * Fluppy Bird Main Game Engine
 */
class FluppyGame {
  constructor() {
    this.canvas = document.getElementById('gameCanvas');
    this.ctx = this.canvas.getContext('2d');

    // State
    this.state = 'START'; // START, PLAYING, PAUSED, GAMEOVER
    this.mode = 'classic'; // easy, classic, hardcore, zen
    this.score = 0;
    this.coinsEarned = 0;
    this.flapsCount = 0;
    this.lastTime = 0;

    // Viewport dimensions
    this.width = 360;
    this.height = 640;

    // Bird Physics
    this.bird = {
      x: 80,
      y: 300,
      radius: 18,
      baseRadius: 18,
      vy: 0,
      gravity: 1200,
      jumpImpulse: -420,
      rotation: 0,
      wingAngle: 0,
      wingSpeed: 15
    };

    // Game Objects
    this.pipes = [];
    this.coins = [];
    this.powerups = [];
    this.bgOffset = 0;
    this.groundOffset = 0;

    // Pipe Spawning Settings
    this.pipeTimer = 0;
    this.pipeInterval = 1.7; // seconds between pipes
    this.pipeSpeed = 190;
    this.pipeGap = 135;

    // Active Powerup
    this.activePowerup = null; // { type: 'shield'|'slowmo'|'shrink'|'magnet', duration: 8, timer: 8 }

    // Init Engine
    this.resizeCanvas();
    window.addEventListener('resize', () => this.resizeCanvas());

    this.bindEvents();
    shop.updateLogoBirdCanvas();
    this.initLoop();
  }

  resizeCanvas() {
    const rect = this.canvas.parentElement.getBoundingClientRect();
    this.width = rect.width || 360;
    this.height = rect.height || 640;

    const dpr = window.devicePixelRatio || 1;
    this.canvas.width = this.width * dpr;
    this.canvas.height = this.height * dpr;
    this.ctx.scale(dpr, dpr);
  }

  setDifficulty(mode) {
    this.mode = mode;
    document.querySelectorAll('.mode-btn').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.mode === mode);
    });

    switch (mode) {
      case 'easy':
        this.pipeGap = 165;
        this.pipeSpeed = 160;
        this.bird.gravity = 1000;
        break;
      case 'classic':
        this.pipeGap = 135;
        this.pipeSpeed = 190;
        this.bird.gravity = 1200;
        break;
      case 'hardcore':
        this.pipeGap = 115;
        this.pipeSpeed = 225;
        this.bird.gravity = 1350;
        break;
      case 'zen':
        this.pipeGap = 160;
        this.pipeSpeed = 160;
        this.bird.gravity = 1000;
        break;
    }
  }

  bindEvents() {
    // Canvas & Keyboard Controls
    const handleFlap = (e) => {
      if (e && e.target && (e.target.tagName === 'BUTTON' || e.target.closest('.modal-layer') || e.target.closest('.icon-btn'))) {
        return; // Don't trigger flap when clicking buttons
      }
      if (this.state === 'START') {
        this.startGame();
      } else if (this.state === 'PLAYING') {
        this.flap();
      } else if (this.state === 'GAMEOVER') {
        this.restartGame();
      }
    };

    window.addEventListener('keydown', (e) => {
      if (e.code === 'Space' || e.code === 'ArrowUp') {
        e.preventDefault();
        handleFlap(e);
      } else if (e.code === 'KeyP') {
        this.togglePause();
      }
    });

    this.canvas.parentElement.addEventListener('pointerdown', (e) => {
      handleFlap(e);
    });

    // UI Buttons
    document.getElementById('btn-play').addEventListener('click', () => this.startGame());
    document.getElementById('btn-restart').addEventListener('click', () => this.restartGame());
    document.getElementById('btn-pause').addEventListener('click', (e) => {
      e.stopPropagation();
      this.togglePause();
    });
    document.getElementById('btn-resume').addEventListener('click', () => this.togglePause());
    document.getElementById('btn-pause-restart').addEventListener('click', () => this.restartGame());
    document.getElementById('btn-pause-menu').addEventListener('click', () => this.showMenu());
    document.getElementById('btn-go-menu').addEventListener('click', () => this.showMenu());

    // Difficulty buttons
    document.querySelectorAll('.mode-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        this.setDifficulty(btn.dataset.mode);
        audio.playClick();
      });
    });

    // Shop & Stats Modals
    const shopModal = document.getElementById('shop-modal');
    const statsModal = document.getElementById('stats-modal');

    document.getElementById('btn-shop').addEventListener('click', (e) => {
      e.stopPropagation();
      shop.renderShopGrid();
      shopModal.classList.remove('hidden');
      audio.playClick();
    });
    document.getElementById('btn-go-shop').addEventListener('click', (e) => {
      e.stopPropagation();
      shop.renderShopGrid();
      shopModal.classList.remove('hidden');
      audio.playClick();
    });
    document.getElementById('btn-close-shop').addEventListener('click', () => {
      shopModal.classList.add('hidden');
      audio.playClick();
    });

    document.getElementById('btn-stats').addEventListener('click', (e) => {
      e.stopPropagation();
      shop.renderStatsModal();
      statsModal.classList.remove('hidden');
      audio.playClick();
    });
    document.getElementById('btn-close-stats').addEventListener('click', () => {
      statsModal.classList.add('hidden');
      audio.playClick();
    });

    // Audio & Settings Toggles
    const btnSfx = document.getElementById('btn-toggle-sfx');
    const btnBgm = document.getElementById('btn-toggle-bgm');
    const btnParticles = document.getElementById('btn-toggle-particles');

    btnSfx.addEventListener('click', () => {
      const active = audio.toggleSfx();
      btnSfx.textContent = active ? 'ON' : 'OFF';
      btnSfx.classList.toggle('active', active);
    });

    btnBgm.addEventListener('click', () => {
      const active = audio.toggleBgm();
      btnBgm.textContent = active ? 'ON' : 'OFF';
      btnBgm.classList.toggle('active', active);
    });

    btnParticles.addEventListener('click', () => {
      particles.enabled = !particles.enabled;
      btnParticles.textContent = particles.enabled ? 'HIGH' : 'OFF';
      btnParticles.classList.toggle('active', particles.enabled);
    });
  }

  showMenu() {
    this.state = 'START';
    document.getElementById('hud').classList.add('hidden');
    document.getElementById('start-screen').classList.remove('hidden');
    document.getElementById('gameover-screen').classList.add('hidden');
    document.getElementById('pause-screen').classList.add('hidden');
    shop.updateLogoBirdCanvas();
    audio.stopBgm();
  }

  startGame() {
    this.setDifficulty(this.mode);
    this.state = 'PLAYING';
    this.score = 0;
    this.coinsEarned = 0;
    this.flapsCount = 0;
    this.pipes = [];
    this.coins = [];
    this.powerups = [];
    this.activePowerup = null;
    particles.clear();

    this.bird.y = this.height * 0.4;
    this.bird.vy = 0;
    this.bird.radius = this.bird.baseRadius;
    this.bird.rotation = 0;

    this.pipeTimer = 1.0; // spawn first pipe quickly

    document.getElementById('start-screen').classList.add('hidden');
    document.getElementById('gameover-screen').classList.add('hidden');
    document.getElementById('pause-screen').classList.add('hidden');
    document.getElementById('hud').classList.remove('hidden');
    document.getElementById('hud-score').textContent = '0';
    document.getElementById('powerup-active-bar').classList.add('hidden');

    this.flap();
    if (audio.bgmEnabled) audio.startBgm();
  }

  restartGame() {
    this.startGame();
  }

  togglePause() {
    if (this.state === 'PLAYING') {
      this.state = 'PAUSED';
      document.getElementById('pause-screen').classList.remove('hidden');
    } else if (this.state === 'PAUSED') {
      this.state = 'PLAYING';
      document.getElementById('pause-screen').classList.add('hidden');
    }
  }

  flap() {
    this.bird.vy = this.bird.jumpImpulse;
    this.bird.rotation = -0.4;
    this.flapsCount++;
    audio.playFlap();

    const skin = shop.getEquippedSkin();
    particles.spawnFlapFeathers(this.bird.x - 10, this.bird.y, skin.trailColor);
  }

  spawnPipe() {
    const minHeight = 80;
    const groundHeight = 80;
    const maxPipeHeight = this.height - groundHeight - this.pipeGap - minHeight;
    const topHeight = minHeight + Math.random() * (maxPipeHeight - minHeight);

    const pipe = {
      x: this.width + 50,
      width: 64,
      topHeight: topHeight,
      bottomY: topHeight + this.pipeGap,
      passed: false,
      // Hardcore mode vertical movement
      sy: topHeight,
      moveDir: Math.random() > 0.5 ? 1 : -1,
      moveSpeed: this.mode === 'hardcore' ? 40 : 0
    };

    this.pipes.push(pipe);

    // Spawn Coin inside gap (75% chance)
    if (Math.random() < 0.75) {
      this.coins.push({
        x: pipe.x + pipe.width / 2,
        y: topHeight + this.pipeGap / 2,
        radius: 12,
        hoverOffset: Math.random() * Math.PI * 2,
        collected: false
      });
    }

    // Spawn Powerup inside gap (25% chance)
    if (Math.random() < 0.25) {
      const types = ['shield', 'slowmo', 'shrink', 'magnet'];
      const pType = types[Math.floor(Math.random() * types.length)];
      this.powerups.push({
        x: pipe.x + pipe.width / 2,
        y: topHeight + this.pipeGap / 2 + (Math.random() - 0.5) * 40,
        type: pType,
        radius: 14,
        collected: false
      });
    }
  }

  triggerPowerup(type) {
    this.activePowerup = {
      type: type,
      duration: 7.0,
      timer: 7.0
    };

    if (type === 'shrink') {
      this.bird.radius = this.bird.baseRadius * 0.65;
    } else {
      this.bird.radius = this.bird.baseRadius;
    }

    audio.playPowerup();

    // HUD powerup meter
    const bar = document.getElementById('powerup-active-bar');
    const icon = document.getElementById('powerup-icon');
    const icons = { shield: '🛡️', slowmo: '⏱️', shrink: '🫐', magnet: '🧲' };

    icon.textContent = icons[type] || '✨';
    bar.classList.remove('hidden');
  }

  update(dt) {
    particles.update(dt);
    if (this.state !== 'PLAYING') return;

    // Powerup Timer Update
    if (this.activePowerup) {
      this.activePowerup.timer -= dt;
      const progressPct = (this.activePowerup.timer / this.activePowerup.duration) * 100;
      const fillEl = document.getElementById('powerup-progress');
      if (fillEl) fillEl.style.width = `${Math.max(0, progressPct)}%`;

      if (this.activePowerup.timer <= 0) {
        if (this.activePowerup.type === 'shrink') {
          this.bird.radius = this.bird.baseRadius;
        }
        this.activePowerup = null;
        document.getElementById('powerup-active-bar').classList.add('hidden');
      }
    }

    // Effective Speed (Slow-mo calculation)
    const speedMult = (this.activePowerup && this.activePowerup.type === 'slowmo') ? 0.6 : 1.0;
    const currentSpeed = this.pipeSpeed * speedMult;

    // Bird Physics
    this.bird.vy += this.bird.gravity * dt;
    this.bird.y += this.bird.vy * dt;

    // Wing flapping animation
    this.bird.wingAngle += this.bird.wingSpeed * dt;

    // Smooth Pitch Rotation
    if (this.bird.vy > 100) {
      this.bird.rotation = Math.min(Math.PI / 2, this.bird.rotation + 4.0 * dt);
    }

    // Ceiling & Ground Bounds
    const groundY = this.height - 70;
    if (this.bird.y - this.bird.radius <= 0) {
      this.bird.y = this.bird.radius;
      this.bird.vy = 0;
    }

    if (this.bird.y + this.bird.radius >= groundY) {
      this.bird.y = groundY - this.bird.radius;
      this.gameOver();
      return;
    }

    // Parallax Scrolling
    this.bgOffset += 20 * dt;
    this.groundOffset += currentSpeed * dt;

    // Pipe Spawning & Updating
    this.pipeTimer -= dt;
    if (this.pipeTimer <= 0) {
      this.spawnPipe();
      this.pipeTimer = this.pipeInterval / speedMult;
    }

    for (let i = this.pipes.length - 1; i >= 0; i--) {
      const p = this.pipes[i];
      p.x -= currentSpeed * dt;

      // Hardcore mode pipe movement
      if (this.mode === 'hardcore') {
        p.topHeight += p.moveDir * p.moveSpeed * dt;
        p.bottomY = p.topHeight + this.pipeGap;
        if (p.topHeight < 60 || p.topHeight > this.height - 210) {
          p.moveDir *= -1;
        }
      }

      // Check Pass Score
      if (!p.passed && p.x + p.width < this.bird.x) {
        p.passed = true;
        this.score++;
        document.getElementById('hud-score').textContent = this.score;
        audio.playScore();
      }

      // Remove off-screen pipes
      if (p.x < -100) {
        this.pipes.splice(i, 1);
        continue;
      }

      // Pipe Collision Check (Circle to AABB with Pipe Caps)
      const birdLeft = this.bird.x - this.bird.radius;
      const birdRight = this.bird.x + this.bird.radius;
      const birdTop = this.bird.y - this.bird.radius;
      const birdBottom = this.bird.y + this.bird.radius;

      const capLeft = p.x - 4;
      const capRight = p.x + p.width + 4;

      const hitTopPipe = (birdRight > capLeft && birdLeft < capRight && birdTop < p.topHeight);
      const hitBottomPipe = (birdRight > capLeft && birdLeft < capRight && birdBottom > p.bottomY);

      if (hitTopPipe || hitBottomPipe) {
        if (this.activePowerup && this.activePowerup.type === 'shield') {
          // Shield absorbs crash!
          this.activePowerup = null;
          document.getElementById('powerup-active-bar').classList.add('hidden');
          particles.triggerShake(14, 0.3);
          particles.spawnCrashDebris(this.bird.x, this.bird.y);
          audio.playHit();
          p.x = -200; // destroy pipe
        } else {
          this.gameOver();
          return;
        }
      }
    }

    // Coin Collection & Magnet Logic
    const hasMagnet = (this.activePowerup && this.activePowerup.type === 'magnet');
    for (let i = this.coins.length - 1; i >= 0; i--) {
      const c = this.coins[i];
      c.x -= currentSpeed * dt;
      c.hoverOffset += 4 * dt;
      const hoverY = c.y + Math.sin(c.hoverOffset) * 6;

      // Magnet pull
      if (hasMagnet) {
        const dx = this.bird.x - c.x;
        const dy = this.bird.y - hoverY;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < 180) {
          c.x += (dx / dist) * 350 * dt;
          c.y += (dy / dist) * 350 * dt;
        }
      }

      // Check pickup
      const dx = this.bird.x - c.x;
      const dy = this.bird.y - hoverY;
      if (Math.sqrt(dx * dx + dy * dy) < this.bird.radius + c.radius) {
        this.coinsEarned++;
        particles.spawnCoinBurst(c.x, hoverY);
        audio.playCoin();
        this.coins.splice(i, 1);
      } else if (c.x < -40) {
        this.coins.splice(i, 1);
      }
    }

    // Powerup Collection
    for (let i = this.powerups.length - 1; i >= 0; i--) {
      const p = this.powerups[i];
      p.x -= currentSpeed * dt;

      const dx = this.bird.x - p.x;
      const dy = this.bird.y - p.y;
      if (Math.sqrt(dx * dx + dy * dy) < this.bird.radius + p.radius) {
        this.triggerPowerup(p.type);
        particles.spawnCoinBurst(p.x, p.y);
        this.powerups.splice(i, 1);
      } else if (p.x < -40) {
        this.powerups.splice(i, 1);
      }
    }
  }

  gameOver() {
    this.state = 'GAMEOVER';
    particles.spawnCrashDebris(this.bird.x, this.bird.y);
    audio.playHit();
    audio.stopBgm();

    const isNewHigh = shop.recordGame(this.mode, this.score, this.coinsEarned, this.flapsCount);

    if (isNewHigh && this.score > 0) {
      particles.spawnConfetti(this.width);
      audio.playPowerup();
    }

    // Award Medal
    let medal = '🥉';
    if (this.score >= 40) medal = '💎';
    else if (this.score >= 25) medal = '🥇';
    else if (this.score >= 10) medal = '🥈';

    document.getElementById('medal-icon').textContent = medal;
    document.getElementById('go-score').textContent = this.score;
    document.getElementById('go-highscore').textContent = shop.highScores[this.mode] || 0;
    document.getElementById('go-coins').textContent = `+${this.coinsEarned}`;

    const newTag = document.getElementById('new-highscore-tag');
    if (isNewHigh) {
      newTag.classList.remove('hidden');
    } else {
      newTag.classList.add('hidden');
    }

    setTimeout(() => {
      document.getElementById('gameover-screen').classList.remove('hidden');
    }, 400);
  }

  draw() {
    this.ctx.clearRect(0, 0, this.width, this.height);

    this.ctx.save();
    // Screen Shake Translation
    const shake = particles.getShakeOffset();
    this.ctx.translate(shake.x, shake.y);

    // 1. Draw Parallax Background
    this.drawBackground();

    // 2. Draw Pipes
    this.drawPipes();

    // 3. Draw Coins & Powerups
    this.drawItems();

    // 4. Draw Bird & Skin
    this.drawBird();

    // 5. Draw Particles
    particles.draw(this.ctx);

    // 6. Draw Foreground Ground
    this.drawGround();

    this.ctx.restore();
  }

  drawBackground() {
    // Dynamic Sky Gradient
    const gradient = this.ctx.createLinearGradient(0, 0, 0, this.height);
    gradient.addColorStop(0, '#0c102b');
    gradient.addColorStop(0.6, '#1a234d');
    gradient.addColorStop(1, '#2c1e4a');
    this.ctx.fillStyle = gradient;
    this.ctx.fillRect(0, 0, this.width, this.height);

    // Distant Mountain Silhouettes
    this.ctx.fillStyle = 'rgba(25, 30, 70, 0.4)';
    this.ctx.beginPath();
    const mountainStep = 120;
    const startX = -this.bgOffset % mountainStep;
    this.ctx.moveTo(startX, this.height - 120);
    for (let x = startX; x < this.width + mountainStep; x += mountainStep) {
      this.ctx.lineTo(x + mountainStep / 2, this.height - 220);
      this.ctx.lineTo(x + mountainStep, this.height - 120);
    }
    this.ctx.lineTo(this.width + mountainStep, this.height);
    this.ctx.lineTo(-mountainStep, this.height);
    this.ctx.closePath();
    this.ctx.fill();
  }

  drawPipes() {
    for (const p of this.pipes) {
      const grad = this.ctx.createLinearGradient(p.x, 0, p.x + p.width, 0);
      grad.addColorStop(0, '#00e676');
      grad.addColorStop(0.5, '#69f0ae');
      grad.addColorStop(1, '#00a152');

      this.ctx.fillStyle = grad;
      this.ctx.strokeStyle = '#004d40';
      this.ctx.lineWidth = 3;

      // Top Pipe Body
      this.ctx.fillRect(p.x, 0, p.width, p.topHeight);
      this.ctx.strokeRect(p.x, 0, p.width, p.topHeight);

      // Top Pipe Cap
      this.ctx.fillRect(p.x - 4, p.topHeight - 24, p.width + 8, 24);
      this.ctx.strokeRect(p.x - 4, p.topHeight - 24, p.width + 8, 24);

      // Bottom Pipe Body
      const bottomHeight = this.height - p.bottomY;
      this.ctx.fillRect(p.x, p.bottomY, p.width, bottomHeight);
      this.ctx.strokeRect(p.x, p.bottomY, p.width, bottomHeight);

      // Bottom Pipe Cap
      this.ctx.fillRect(p.x - 4, p.bottomY, p.width + 8, 24);
      this.ctx.strokeRect(p.x - 4, p.bottomY, p.width + 8, 24);
    }
  }

  drawItems() {
    // Draw Coins
    for (const c of this.coins) {
      const hoverY = c.y + Math.sin(c.hoverOffset) * 6;
      this.ctx.save();
      this.ctx.translate(c.x, hoverY);

      this.ctx.beginPath();
      this.ctx.arc(0, 0, c.radius, 0, Math.PI * 2);
      this.ctx.fillStyle = '#ffcb43';
      this.ctx.fill();
      this.ctx.lineWidth = 2;
      this.ctx.strokeStyle = '#ff9421';
      this.ctx.stroke();

      this.ctx.fillStyle = '#ffffff';
      this.ctx.font = '900 12px sans-serif';
      this.ctx.textAlign = 'center';
      this.ctx.textBaseline = 'middle';
      this.ctx.fillText('$', 0, 0);

      this.ctx.restore();
    }

    // Draw Powerup Orbs
    for (const p of this.powerups) {
      const icons = { shield: '🛡️', slowmo: '⏱️', shrink: '🫐', magnet: '🧲' };
      this.ctx.save();
      this.ctx.translate(p.x, p.y);

      // Pulsing aura
      this.ctx.beginPath();
      this.ctx.arc(0, 0, p.radius + 4, 0, Math.PI * 2);
      this.ctx.fillStyle = 'rgba(0, 242, 254, 0.3)';
      this.ctx.fill();

      this.ctx.font = '16px sans-serif';
      this.ctx.textAlign = 'center';
      this.ctx.textBaseline = 'middle';
      this.ctx.fillText(icons[p.type] || '✨', 0, 0);

      this.ctx.restore();
    }
  }

  drawBird() {
    this.ctx.save();
    this.ctx.translate(this.bird.x, this.bird.y);
    this.ctx.rotate(this.bird.rotation);

    // Active Shield Effect Aura
    if (this.activePowerup && this.activePowerup.type === 'shield') {
      this.ctx.beginPath();
      this.ctx.arc(0, 0, this.bird.radius + 8, 0, Math.PI * 2);
      this.ctx.strokeStyle = '#00f2fe';
      this.ctx.lineWidth = 3;
      this.ctx.stroke();
      this.ctx.fillStyle = 'rgba(0, 242, 254, 0.2)';
      this.ctx.fill();
    }

    const skin = shop.getEquippedSkin();
    const wingAngle = Math.sin(this.bird.wingAngle) * 0.5;

    shop.drawSkinPreview(this.ctx, skin, 0, 0, this.bird.radius, wingAngle);

    this.ctx.restore();
  }

  drawGround() {
    const groundY = this.height - 70;
    const groundHeight = 70;

    // Ground Body
    this.ctx.fillStyle = '#1e293b';
    this.ctx.fillRect(0, groundY, this.width, groundHeight);

    // Grass Top Strip with moving stripes
    this.ctx.fillStyle = '#00e676';
    this.ctx.fillRect(0, groundY, this.width, 14);

    this.ctx.fillStyle = '#00c853';
    const stripeWidth = 20;
    for (let x = -this.groundOffset % (stripeWidth * 2); x < this.width + stripeWidth; x += stripeWidth * 2) {
      this.ctx.fillRect(x, groundY, stripeWidth, 14);
    }
  }

  initLoop() {
    const loop = (timestamp) => {
      if (!this.lastTime) this.lastTime = timestamp;
      const dt = Math.min(0.05, (timestamp - this.lastTime) / 1000); // cap max delta time
      this.lastTime = timestamp;

      this.update(dt);
      this.draw();

      requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop);
  }
}

// Instantiate Game on Page Load
let game;
window.addEventListener('DOMContentLoaded', () => {
  game = new FluppyGame();
});
