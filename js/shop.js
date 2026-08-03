/**
 * Fluppy Bird Shop System & Skin Renderer
 */
const SKINS = [
  {
    id: 'classic',
    name: 'Classic Fluppy',
    desc: 'The original fluffy yellow chick ready to soar.',
    price: 0,
    color: '#ffcb43',
    wingColor: '#ff9421',
    eyeColor: '#1a0f00',
    beakColor: '#ff5722',
    trailColor: '#ffffff',
    specialEffect: 'feathers'
  },
  {
    id: 'cyber',
    name: 'Cyber Falcon',
    desc: 'Futuristic cyan flyer equipped with neon visor.',
    price: 50,
    color: '#00f2fe',
    wingColor: '#4facfe',
    eyeColor: '#ffffff',
    beakColor: '#78ffd6',
    trailColor: '#00f2fe',
    specialEffect: 'cyan-glow'
  },
  {
    id: 'phoenix',
    name: 'Phoenix Flame',
    desc: 'Rises from the ashes with a fiery particle trail.',
    price: 120,
    color: '#ff0844',
    wingColor: '#ffb199',
    eyeColor: '#ffea00',
    beakColor: '#ff6f00',
    trailColor: '#ff0844',
    specialEffect: 'fire'
  },
  {
    id: 'robo',
    name: 'Mecha Tweet',
    desc: 'Armored titanium bird with jetpack propulsion.',
    price: 200,
    color: '#9e9e9e',
    wingColor: '#76ff03',
    eyeColor: '#76ff03',
    beakColor: '#424242',
    trailColor: '#76ff03',
    specialEffect: 'spark'
  },
  {
    id: 'neon',
    name: 'Vapor Flamingo',
    desc: 'Retro synthwave aesthetic with star particle trail.',
    price: 300,
    color: '#e040fb',
    wingColor: '#7c4dff',
    eyeColor: '#00e5ff',
    beakColor: '#ff4081',
    trailColor: '#e040fb',
    specialEffect: 'vapor'
  },
  {
    id: 'cosmic',
    name: 'Cosmic Dragon',
    desc: 'Legendary dragon chick harnessing galaxy power.',
    price: 500,
    color: '#651fff',
    wingColor: '#3d5afe',
    eyeColor: '#ffeb3b',
    beakColor: '#d500f9',
    trailColor: '#b388ff',
    specialEffect: 'galaxy'
  }
];

class ShopManager {
  constructor() {
    this.coins = 0;
    this.unlockedSkins = ['classic'];
    this.equippedSkinId = 'classic';
    this.highScores = { easy: 0, classic: 0, hardcore: 0, zen: 0 };
    this.stats = { totalFlaps: 0, totalGames: 0, totalCoins: 0 };
    this.loadData();
  }

  loadData() {
    try {
      const raw = localStorage.getItem('fluppy_bird_save_v1');
      if (raw) {
        const data = JSON.parse(raw);
        this.coins = data.coins || 0;
        this.unlockedSkins = data.unlockedSkins || ['classic'];
        this.equippedSkinId = data.equippedSkinId || 'classic';
        this.highScores = Object.assign({ easy: 0, classic: 0, hardcore: 0, zen: 0 }, data.highScores);
        this.stats = Object.assign({ totalFlaps: 0, totalGames: 0, totalCoins: 0 }, data.stats);
      }
    } catch (e) {
      console.warn('Could not load saved data from localStorage', e);
    }
  }

  saveData() {
    try {
      const data = {
        coins: this.coins,
        unlockedSkins: this.unlockedSkins,
        equippedSkinId: this.equippedSkinId,
        highScores: this.highScores,
        stats: this.stats
      };
      localStorage.setItem('fluppy_bird_save_v1', JSON.stringify(data));
    } catch (e) {
      console.warn('Could not save data to localStorage', e);
    }
  }

  getEquippedSkin() {
    return SKINS.find(s => s.id === this.equippedSkinId) || SKINS[0];
  }

  addCoins(amount) {
    this.coins += amount;
    this.stats.totalCoins += amount;
    this.saveData();
    this.updateCoinsUI();
  }

  recordGame(mode, score, coinsEarned, flapsCount) {
    this.stats.totalGames++;
    this.stats.totalFlaps += flapsCount;
    this.addCoins(coinsEarned);

    let isNewHigh = false;
    if (score > (this.highScores[mode] || 0)) {
      this.highScores[mode] = score;
      isNewHigh = true;
    }
    this.saveData();
    return isNewHigh;
  }

  updateCoinsUI() {
    const el1 = document.getElementById('hud-coins');
    const el2 = document.getElementById('shop-coins-val');
    if (el1) el1.textContent = this.coins;
    if (el2) el2.textContent = this.coins;
  }

  renderShopGrid() {
    const container = document.getElementById('skins-container');
    if (!container) return;

    this.updateCoinsUI();
    container.innerHTML = '';

    SKINS.forEach(skin => {
      const isUnlocked = this.unlockedSkins.includes(skin.id);
      const isEquipped = this.equippedSkinId === skin.id;

      const card = document.createElement('div');
      card.className = `skin-card ${isEquipped ? 'equipped' : ''}`;

      const canvasId = `skin-cvs-${skin.id}`;

      let btnHtml = '';
      if (isEquipped) {
        btnHtml = `<button class="skin-action-btn active" disabled>EQUIPPED</button>`;
      } else if (isUnlocked) {
        btnHtml = `<button class="skin-action-btn equip" onclick="shop.equip('${skin.id}')">EQUIP</button>`;
      } else {
        const canAfford = this.coins >= skin.price;
        btnHtml = `<button class="skin-action-btn buy" ${canAfford ? '' : 'disabled style="opacity:0.6;"'} onclick="shop.buy('${skin.id}')">BUY 🪙${skin.price}</button>`;
      }

      card.innerHTML = `
        <canvas id="${canvasId}" class="skin-canvas" width="54" height="54"></canvas>
        <div class="skin-name">${skin.name}</div>
        <div class="skin-desc">${skin.desc}</div>
        ${btnHtml}
      `;

      container.appendChild(card);

      // Draw skin preview on small canvas
      setTimeout(() => {
        const cvs = document.getElementById(canvasId);
        if (cvs) {
          const ctx = cvs.getContext('2d');
          this.drawSkinPreview(ctx, skin, 27, 27, 18, 0, true);
        }
      }, 0);
    });
  }

  equip(skinId) {
    if (this.unlockedSkins.includes(skinId)) {
      this.equippedSkinId = skinId;
      this.saveData();
      this.renderShopGrid();
      audio.playClick();
      this.updateLogoBirdCanvas();
    }
  }

  buy(skinId) {
    const skin = SKINS.find(s => s.id === skinId);
    if (!skin) return;

    if (this.coins >= skin.price && !this.unlockedSkins.includes(skinId)) {
      this.coins -= skin.price;
      this.unlockedSkins.push(skinId);
      this.equippedSkinId = skinId;
      this.saveData();
      audio.playPowerup();
      this.renderShopGrid();
      this.updateLogoBirdCanvas();
    }
  }

  // Draw bird helper for shop & main menu logo
  drawSkinPreview(ctx, skin, cx, cy, radius, wingAngle = 0, clear = false) {
    if (clear) {
      ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height);
    }

    ctx.save();
    ctx.translate(cx, cy);

    ctx.shadowColor = 'transparent';
    ctx.shadowBlur = 0;

    // Glow effect if cyber/cosmic/phoenix
    if (skin.specialEffect === 'cyan-glow') {
      ctx.shadowColor = '#00f2fe';
      ctx.shadowBlur = 10;
    } else if (skin.specialEffect === 'fire') {
      ctx.shadowColor = '#ff0844';
      ctx.shadowBlur = 10;
    } else if (skin.specialEffect === 'galaxy') {
      ctx.shadowColor = '#b388ff';
      ctx.shadowBlur = 12;
    }

    // Body
    ctx.beginPath();
    ctx.arc(0, 0, radius, 0, Math.PI * 2);
    ctx.fillStyle = skin.color;
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = 'rgba(0, 0, 0, 0.4)';
    ctx.stroke();

    // Belly highlight
    ctx.beginPath();
    ctx.arc(-2, 3, radius * 0.6, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.25)';
    ctx.fill();

    // Wing
    ctx.save();
    ctx.translate(-radius * 0.3, 0);
    ctx.rotate(wingAngle);
    ctx.beginPath();
    ctx.ellipse(0, 0, radius * 0.6, radius * 0.35, Math.PI / 4, 0, Math.PI * 2);
    ctx.fillStyle = skin.wingColor;
    ctx.fill();
    ctx.strokeStyle = 'rgba(0, 0, 0, 0.3)';
    ctx.stroke();
    ctx.restore();

    // Eye
    ctx.beginPath();
    ctx.arc(radius * 0.4, -radius * 0.3, radius * 0.35, 0, Math.PI * 2);
    ctx.fillStyle = '#ffffff';
    ctx.fill();
    ctx.beginPath();
    ctx.arc(radius * 0.5, -radius * 0.3, radius * 0.18, 0, Math.PI * 2);
    ctx.fillStyle = skin.eyeColor;
    ctx.fill();

    // Beak
    ctx.beginPath();
    ctx.moveTo(radius * 0.7, -radius * 0.1);
    ctx.lineTo(radius * 1.2, 0);
    ctx.lineTo(radius * 0.7, radius * 0.25);
    ctx.closePath();
    ctx.fillStyle = skin.beakColor;
    ctx.fill();

    ctx.beginPath();
    ctx.shadowBlur = 0;
    ctx.shadowColor = 'transparent';
    ctx.restore();
  }

  updateLogoBirdCanvas() {
    const cvs = document.getElementById('logo-bird-canvas');
    if (cvs) {
      const ctx = cvs.getContext('2d');
      this.drawSkinPreview(ctx, this.getEquippedSkin(), 32, 32, 22, -0.3, true);
    }
  }

  renderStatsModal() {
    const elHSClassic = document.getElementById('st-hs-classic');
    const elHSHardcore = document.getElementById('st-hs-hardcore');
    const elFlaps = document.getElementById('st-flaps');
    const elGames = document.getElementById('st-games');
    const elCoins = document.getElementById('st-coins');

    if (elHSClassic) elHSClassic.textContent = this.highScores.classic || 0;
    if (elHSHardcore) elHSHardcore.textContent = this.highScores.hardcore || 0;
    if (elFlaps) elFlaps.textContent = this.stats.totalFlaps || 0;
    if (elGames) elGames.textContent = this.stats.totalGames || 0;
    if (elCoins) elCoins.textContent = this.stats.totalCoins || 0;
  }
}

const shop = new ShopManager();
