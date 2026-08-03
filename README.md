# 🐥 Fluppy Bird Arcade

An arcade-quality HTML5 Flappy Bird clone featuring Web Audio sound synthesis, 6 unlockable bird skins, particle effects, power-ups, multiple difficulty modes, and persistent career stats!

![Fluppy Bird Arcade](https://img.shields.io/badge/HTML5-Canvas-00f2fe?style=for-the-badge)
![Web Audio](https://img.shields.io/badge/Web_Audio-API-ffcb43?style=for-the-badge)
![CSS3](https://img.shields.io/badge/CSS3-Glassmorphism-ff0844?style=for-the-badge)

---

## 🌟 Key Features

- **🎮 HTML5 2D Canvas Engine**: High-DPI crisp rendering, parallax scrolling background (sky gradient, distant mountain silhouettes, animated grass floor), smooth jump physics, and pixel-precise hitboxes.
- **⚡ 4 Difficulty Modes**:
  - **Easy**: Wider pipe gaps and gentle gravity.
  - **Classic**: Original Flappy Bird arcade difficulty.
  - **Hardcore**: Narrow gaps with vertically oscillating pipes!
  - **Zen (Practice)**: Relaxed flying mode to practice precision timing.
- **✨ Power-ups & Collectable Coins**:
  - 🪙 **Golden Coins**: Earn currency on every flight.
  - 🛡️ **Shield**: Absorbs 1 pipe collision without taking damage.
  - ⏱️ **Slow-Mo**: Dilates time, slowing pipe movement by 40%.
  - 🫐 **Shrink Berry**: Reduces bird size by 35% to squeeze through tight gaps.
  - 🧲 **Coin Magnet**: Gravitationally pulls nearby coins toward the bird.
- **🛒 Skins Shop & Persistence**: 6 unlockable skins (Classic Fluppy, Cyber Falcon, Phoenix Flame, Mecha Tweet, Vapor Flamingo, Cosmic Dragon) saved automatically in `localStorage`.
- **🎵 Zero-Dependency Web Audio Synthesis**: Procedural retro SFX (flap swooshes, score chimes, coin pings, impact sounds, power-up arpeggios) and toggleable chiptune background music loop.
- **💥 Visual Particle FX**: Feather bursts on jump, coin sparkles, screen shake on impact, and victory confetti on high scores!

---

## 🕹️ Controls

- **Flap / Jump**: Press <kbd>SPACE</kbd>, <kbd>UP ARROW</kbd>, or **Click / Tap** anywhere on screen.
- **Pause Game**: Press <kbd>P</kbd> or click the ⏸️ button in the top HUD.

---

## 🚀 Running Locally

No build tools required! Simply open `index.html` in any web browser, or serve locally:

```bash
# Using npx http-server
npx http-server . -p 8080

# Using Python
python -m http.server 8080
```

Open `http://localhost:8080` in your web browser.

---

## 📁 Project Structure

```
.
├── index.html        # Main app structure & UI overlays
├── styles.css        # Glassmorphism design system & CSS animations
├── js/
│   ├── audio.js      # Web Audio API sound synthesis & BGM
│   ├── particles.js  # Particle system, screen shake & confetti
│   ├── shop.js       # Skins shop, currency economy & local storage
│   └── game.js       # Game loop, canvas rendering, physics & collisions
└── README.md
```
