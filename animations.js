/**
 * Animations Engine - Duolingo Bright Storybook Edition
 * 1. Ambient Joyful Stardust (Zero-RAF Static Background)
 * 2. High-Energy Celebration Confetti Cannon
 * 3. Warm Storybook Hamster Fishing Draw Stage (16:9, Offscreen Cached Scenery, Hidden Underwater Mystery Catch)
 */

// --- 1. Ambient Background Particles (Zero-RAF Static = 0% Idle Lag) ---
class BackgroundParticleSystem {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.particles = [];
    this.count = 20;
    this.paused = false;

    this.resize = this.resize.bind(this);
    window.addEventListener('resize', this.resize);
    this.resize();
  }

  setPaused(paused) {
    this.paused = paused;
  }

  resize() {
    this.canvas.width = Math.max(320, Math.floor(window.innerWidth * 0.5));
    this.canvas.height = Math.max(240, Math.floor(window.innerHeight * 0.5));
    this.initParticles();
    this.renderStatic();
  }

  initParticles() {
    this.particles = [];
    const colors = [
      'rgba(88, 204, 2, 0.12)',   // Eager Green
      'rgba(28, 176, 246, 0.12)', // Spark Blue
      'rgba(165, 237, 110, 0.18)',// Fresh Leaf
      'rgba(255, 200, 0, 0.14)'   // Gold
    ];

    for (let i = 0; i < this.count; i++) {
      this.particles.push({
        x: Math.random() * this.canvas.width,
        y: Math.random() * this.canvas.height,
        radius: Math.random() * 4 + 2,
        color: colors[i % colors.length]
      });
    }
  }

  renderStatic() {
    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
    for (let i = 0; i < this.particles.length; i++) {
      const p = this.particles[i];
      this.ctx.beginPath();
      this.ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
      this.ctx.fillStyle = p.color;
      this.ctx.fill();
    }
  }

  destroy() {
    this.paused = true;
    window.removeEventListener('resize', this.resize);
  }
}

// --- 2. High-Energy Celebration Confetti Cannon ---
class ConfettiCannon {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.particles = [];
    this.animating = false;
    this.animationFrame = null;

    this.resize = this.resize.bind(this);
    this.loop = this.loop.bind(this);
    window.addEventListener('resize', this.resize);
    this.resize();
  }

  resize() {
    this.canvas.width = window.innerWidth;
    this.canvas.height = window.innerHeight;
  }

  fire(count = 110) {
    this.resize();
    const actualCount = Math.min(count, 110);
    const colors = [
      '#58cc02', '#1cb0f6', '#ffc800', '#ff4b4b',
      '#ce82ff', '#a5ed6e', '#ff9600'
    ];

    for (let i = 0; i < actualCount; i++) {
      const sourceSide = Math.random();
      let startX = this.canvas.width * 0.5;
      let startY = this.canvas.height * 0.7;
      let angle = -Math.PI / 2 + (Math.random() - 0.5) * 1.6;
      let speed = Math.random() * 20 + 12;

      if (sourceSide < 0.35) {
        startX = this.canvas.width * 0.15;
        startY = this.canvas.height * 0.9;
        angle = -Math.PI / 3 + (Math.random() - 0.5) * 0.6;
      } else if (sourceSide > 0.65) {
        startX = this.canvas.width * 0.85;
        startY = this.canvas.height * 0.9;
        angle = (-2 * Math.PI) / 3 + (Math.random() - 0.5) * 0.6;
      }

      this.particles.push({
        x: startX,
        y: startY,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        width: Math.random() * 11 + 6,
        height: Math.random() * 14 + 7,
        color: colors[i % colors.length],
        rotation: Math.random() * Math.PI * 2,
        rotSpeed: (Math.random() - 0.5) * 0.25,
        tilt: Math.random() * 10,
        tiltSpeed: Math.random() * 0.16 + 0.06,
        gravity: 0.4,
        drag: 0.965,
        alpha: 1.0,
        decay: Math.random() * 0.008 + 0.006,
        type: i % 4 === 0 ? 'circle' : 'rect'
      });
    }

    if (!this.animating) {
      this.animating = true;
      this.loop();
    }
  }

  loop() {
    if (!this.animating) return;
    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.vx *= p.drag;
      p.vy = p.vy * p.drag + p.gravity;
      p.x += p.vx;
      p.y += p.vy;
      p.rotation += p.rotSpeed;
      p.tilt += p.tiltSpeed;
      p.alpha -= p.decay;

      if (p.alpha <= 0 || p.y > this.canvas.height + 60) {
        this.particles.splice(i, 1);
        continue;
      }

      this.ctx.save();
      this.ctx.translate(p.x, p.y);
      this.ctx.rotate(p.rotation);
      this.ctx.globalAlpha = p.alpha;
      this.ctx.fillStyle = p.color;
      this.ctx.scale(Math.sin(p.tilt), 1);

      if (p.type === 'rect') {
        this.ctx.fillRect(-p.width / 2, -p.height / 2, p.width, p.height);
      } else {
        this.ctx.beginPath();
        this.ctx.arc(0, 0, p.width * 0.45, 0, Math.PI * 2);
        this.ctx.fill();
      }

      this.ctx.restore();
    }

    if (this.particles.length > 0) {
      this.animationFrame = requestAnimationFrame(this.loop);
    } else {
      this.animating = false;
      this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
    }
  }

  stop() {
    this.particles = [];
    this.animating = false;
    if (this.animationFrame) cancelAnimationFrame(this.animationFrame);
    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
  }
}

// --- 3. Storybook Hamster Fishing Draw Stage (16:9, Offscreen Cached Scenery, Zero Underwater Spoiler) ---
class FishingDrawStage {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d', { alpha: false });
    this.mode = 'idle'; // 'idle', 'casting', 'biting', 'reeling', 'open', 'finished'
    this.isRunning = false;
    this.paused = false;
    this.animationFrame = null;
    this.lastTime = 0;
    this.elapsed = 0;
    this.openTimer = 0;
    this.openDuration = 0.95;

    this.fishSilhouettes = [];
    this.bubbles = [];
    this.splashes = [];
    this.stars = [];
    this.onFinish = null;

    // Offscreen static scenery cache for ultra-fast 60fps performance
    this.bgCacheCanvas = document.createElement('canvas');
    this.bgCacheCtx = this.bgCacheCanvas.getContext('2d', { alpha: false });

    this.resize = this.resize.bind(this);
    this.loop = this.loop.bind(this);
    this.resize();
  }

  setPaused(paused) {
    this.paused = paused;
    if (!paused && this.isRunning && !this.animationFrame) {
      this.lastTime = performance.now();
      this.animationFrame = requestAnimationFrame(this.loop);
    }
  }

  resize() {
    // Crisp 16:9 internal resolution matching reference composition
    this.canvas.width = 960;
    this.canvas.height = 540;
    this.waterY = 278; // Calm wide turquoise river occupying lower ~50% + under-arch vista

    this.bgCacheCanvas.width = 960;
    this.bgCacheCanvas.height = 540;
    this.buildStaticSceneryCache();
  }

  // Renders rich hand-drawn storybook background ONCE into offscreen cache!
  buildStaticSceneryCache() {
    const ctx = this.bgCacheCtx;
    const w = 960;
    const h = 540;
    const waterY = this.waterY;

    // 1. Sunny Pastel Sky
    const skyGrad = ctx.createLinearGradient(0, 0, 0, waterY);
    skyGrad.addColorStop(0, '#59b9f5');
    skyGrad.addColorStop(0.65, '#a8e1ff');
    skyGrad.addColorStop(1, '#dcf4ff');
    ctx.fillStyle = skyGrad;
    ctx.fillRect(0, 0, w, waterY);

    // Soft Storybook Clouds
    const drawCloud = (cx, cy, s) => {
      ctx.fillStyle = 'rgba(255, 255, 255, 0.94)';
      ctx.beginPath();
      ctx.arc(cx, cy, 22 * s, 0, Math.PI * 2);
      ctx.arc(cx + 22 * s, cy - 8 * s, 26 * s, 0, Math.PI * 2);
      ctx.arc(cx + 46 * s, cy - 2 * s, 21 * s, 0, Math.PI * 2);
      ctx.arc(cx + 62 * s, cy + 5 * s, 15 * s, 0, Math.PI * 2);
      ctx.fill();
    };
    drawCloud(210, 42, 0.95);
    drawCloud(610, 52, 1.1);
    drawCloud(485, 172, 0.72); // Cloud visible through the bridge arch!

    // 2. Calm Turquoise River Base (Wide center & bottom area)
    const waterGrad = ctx.createLinearGradient(0, waterY - 40, 0, h);
    waterGrad.addColorStop(0, '#6ee7e7');
    waterGrad.addColorStop(0.28, '#3ec9c9');
    waterGrad.addColorStop(0.75, '#27b0b5');
    waterGrad.addColorStop(1, '#1e969e');
    ctx.fillStyle = waterGrad;
    ctx.fillRect(0, waterY - 50, w, h - (waterY - 50));

    // Distant Horizon Foliage & Tiny Village Cottage peeking under Bridge Arch!
    ctx.fillStyle = '#73c059';
    ctx.beginPath();
    ctx.moveTo(220, 232);
    ctx.quadraticCurveTo(360, 175, 480, 208);
    ctx.quadraticCurveTo(580, 175, 720, 232);
    ctx.lineTo(720, 255);
    ctx.lineTo(220, 255);
    ctx.closePath();
    ctx.fill();

    // Distant Red-Roof Cottage under the Stone Arch (Center-Left under arch)
    ctx.fillStyle = '#f8f0dc';
    ctx.strokeStyle = '#5c4b3b';
    ctx.lineWidth = 1.6;
    ctx.fillRect(398, 200, 38, 30);
    ctx.strokeRect(398, 200, 38, 30);
    ctx.fillStyle = '#e06b50';
    ctx.beginPath();
    ctx.moveTo(392, 202);
    ctx.lineTo(417, 178);
    ctx.lineTo(442, 202);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#7dd3fc';
    ctx.fillRect(411, 210, 11, 11);
    ctx.strokeRect(411, 210, 11, 11);

    // Distant grassy banks flanking the river vista under the arch
    ctx.fillStyle = '#89cf5e';
    ctx.beginPath();
    ctx.moveTo(190, 245);
    ctx.quadraticCurveTo(310, 228, 435, 242);
    ctx.lineTo(190, 260);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(740, 245);
    ctx.quadraticCurveTo(610, 228, 505, 242);
    ctx.lineTo(740, 260);
    ctx.closePath();
    ctx.fill();

    // 3. Soft Hexagonal Water Caustics & Light Reflection Bands (Calm Watercolor Look)
    ctx.fillStyle = 'rgba(255, 255, 255, 0.14)';
    for (let row = 0; row < 5; row++) {
      const cy = waterY + 55 + row * 48;
      const rw = 26 + row * 8;
      const rh = 9 + row * 2.5;
      for (let col = 0; col < 10; col++) {
        const cx = 75 + col * 92 + (row % 2) * 42;
        ctx.beginPath();
        ctx.ellipse(cx, cy, rw, rh, 0, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Lush Green Trees Framing Top Left & Top Right
    const drawCanopy = (cx, cy, r, cMain, cLight) => {
      ctx.fillStyle = cMain;
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.arc(cx - r * 0.65, cy + r * 0.25, r * 0.72, 0, Math.PI * 2);
      ctx.arc(cx + r * 0.65, cy + r * 0.2, r * 0.75, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = cLight;
      ctx.beginPath();
      ctx.arc(cx - r * 0.15, cy - r * 0.2, r * 0.55, 0, Math.PI * 2);
      ctx.fill();
    };
    drawCanopy(195, 52, 62, '#55a638', '#8ad65a');
    drawCanopy(310, 32, 48, '#62b644', '#9ae06a');
    drawCanopy(715, 36, 56, '#55a638', '#8ad65a');
    drawCanopy(865, 54, 72, '#4c9832', '#7fd052');
    drawCanopy(925, 140, 58, '#62b644', '#a5ed6e');

    // 4. Old Arched Stone Bridge Across Top Center!
    this.drawArchedStoneBridge(ctx, w);

    // 5. Left-Side Cozy Cottage, Hanging Warm Lantern & Stone Bank
    this.drawLeftCottageAndBank(ctx, waterY);

    // 6. Right-Side Lush Bank, Wooden Pier & Cute Pastel-Blue Fish Bucket!
    this.drawRightBankPierAndBucket(ctx, waterY);

    // 7. Foreground Corner Rocks & Cute White 5-Petal Flowers (Bottom Left & Right)
    this.drawForegroundCornerRocks(ctx, w, h);
  }

  drawArchedStoneBridge(ctx, w) {
    const archCenterX = 482;
    const archCenterY = 266;
    const innerR = 166;
    const outerR = 218;

    // Wooden Bridge Railing along top curve
    ctx.strokeStyle = '#6c4d38';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(145, 92);
    ctx.quadraticCurveTo(archCenterX, 16, 845, 86);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(145, 76);
    ctx.quadraticCurveTo(archCenterX, 2, 845, 70);
    ctx.stroke();

    // Vertical Wooden Railing Posts
    ctx.fillStyle = '#8b654a';
    ctx.strokeStyle = '#4f3726';
    ctx.lineWidth = 1.6;
    for (let i = 0; i <= 8; i++) {
      const t = i / 8;
      const px = 165 + t * 660;
      const curveY = (1 - t) * (1 - t) * 76 + 2 * (1 - t) * t * (-28) + t * t * 70;
      ctx.fillRect(px - 5, curveY, 10, 34);
      ctx.strokeRect(px - 5, curveY, 10, 34);
    }

    // Bridge Stone Body (Spandrel + Arch)
    ctx.save();
    ctx.fillStyle = '#c4a98f';
    ctx.strokeStyle = '#5c4b3b';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(135, 102);
    ctx.quadraticCurveTo(archCenterX, 24, 855, 96);
    ctx.lineTo(855, 250);
    ctx.lineTo(652, 250);
    ctx.arc(archCenterX, archCenterY, innerR, -0.09, Math.PI + 0.09, true);
    ctx.lineTo(135, 250);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Stone Arch Ring Voussoirs (Individual rounded stone blocks along arch)
    const stones = 18;
    for (let i = 0; i < stones; i++) {
      const a1 = Math.PI + 0.08 - (i / stones) * (Math.PI + 0.16);
      const a2 = Math.PI + 0.08 - ((i + 1) / stones) * (Math.PI + 0.16);
      ctx.fillStyle = i % 2 === 0 ? '#d8c2aa' : '#cbb299';
      ctx.beginPath();
      ctx.arc(archCenterX, archCenterY, innerR + 28, a1, a2, true);
      ctx.arc(archCenterX, archCenterY, innerR, a2, a1, false);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }

    // Bridge Coping Top Stone Trim
    ctx.strokeStyle = '#dfd0be';
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.moveTo(135, 104);
    ctx.quadraticCurveTo(archCenterX, 26, 855, 98);
    ctx.stroke();

    // Stone Abutment Pebbles by the Water
    const bankStones = [
      { x: 300, y: 248, r: 16 }, { x: 325, y: 252, r: 12 },
      { x: 645, y: 252, r: 14 }, { x: 672, y: 248, r: 18 }
    ];
    ctx.fillStyle = '#9aa59d';
    ctx.strokeStyle = '#545e58';
    ctx.lineWidth = 1.8;
    for (const s of bankStones) {
      ctx.beginPath();
      ctx.ellipse(s.x, s.y, s.r, s.r * 0.65, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
    ctx.restore();
  }

  drawLeftCottageAndBank(ctx, waterY) {
    // Left Cozy Cottage
    ctx.fillStyle = '#f5ecd8';
    ctx.strokeStyle = '#5c4b3b';
    ctx.lineWidth = 2;
    ctx.fillRect(0, 10, 138, 135);
    ctx.strokeRect(0, 10, 138, 135);

    // Cottage Roof Corner
    ctx.fillStyle = '#d96b4d';
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(155, 0);
    ctx.lineTo(150, 26);
    ctx.lineTo(0, 26);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Arched Wooden Door & Window
    ctx.fillStyle = '#c89b6d';
    ctx.beginPath();
    ctx.roundRect(74, 58, 36, 76, [18, 18, 0, 0]);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#93c5fd';
    ctx.fillRect(14, 34, 38, 34);
    ctx.strokeRect(14, 34, 38, 34);
    ctx.beginPath();
    ctx.moveTo(33, 34);
    ctx.lineTo(33, 68);
    ctx.moveTo(14, 51);
    ctx.lineTo(52, 51);
    ctx.stroke();

    // Hanging Warm Street Lantern Post!
    ctx.fillStyle = '#6c4d38';
    ctx.fillRect(146, 78, 8, 72);
    ctx.fillRect(146, 78, 38, 6);
    // Warm Lantern Glow
    ctx.fillStyle = 'rgba(255, 210, 80, 0.32)';
    ctx.beginPath();
    ctx.arc(178, 104, 20, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fbbf24';
    ctx.strokeStyle = '#5c4b3b';
    ctx.beginPath();
    ctx.roundRect(170, 92, 16, 22, 3);
    ctx.fill();
    ctx.stroke();

    // Left Rocky Stone Retaining Wall & Greenery
    ctx.fillStyle = '#8ad65a';
    ctx.beginPath();
    ctx.moveTo(0, 125);
    ctx.quadraticCurveTo(105, 118, 228, 178);
    ctx.lineTo(228, 250);
    ctx.lineTo(0, 250);
    ctx.closePath();
    ctx.fill();

    const rocks = [
      { x: 35, y: 205, rx: 45, ry: 34, c: '#bfb0a1' },
      { x: 105, y: 215, rx: 42, ry: 30, c: '#d1c2b2' },
      { x: 170, y: 222, rx: 36, ry: 26, c: '#b8a99a' },
      { x: 48, y: 248, rx: 40, ry: 22, c: '#d5c7b8' },
      { x: 120, y: 252, rx: 35, ry: 20, c: '#c4b5a5' },
      { x: 220, y: 254, rx: 28, ry: 18, c: '#b8a99a' }
    ];
    ctx.strokeStyle = '#5c4b3b';
    ctx.lineWidth = 2;
    for (const rk of rocks) {
      ctx.fillStyle = rk.c;
      ctx.beginPath();
      ctx.ellipse(rk.x, rk.y, rk.rx, rk.ry, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }

    // Little White Flowers on Left Bank
    this.drawWhiteFlower(ctx, 118, 164, 0.8);
    this.drawWhiteFlower(ctx, 146, 172, 0.7);
    this.drawWhiteFlower(ctx, 194, 188, 0.75);
  }

  drawRightBankPierAndBucket(ctx, waterY) {
    // Lush Right Shoreline behind Pier
    ctx.fillStyle = '#73c059';
    ctx.beginPath();
    ctx.moveTo(740, 210);
    ctx.quadraticCurveTo(855, 160, 960, 175);
    ctx.lineTo(960, 295);
    ctx.lineTo(740, 295);
    ctx.closePath();
    ctx.fill();

    // Right Bank Rocks under Pier
    ctx.fillStyle = '#bfb0a1';
    ctx.strokeStyle = '#5c4b3b';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(905, 290, 38, 22, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Wooden Pier Support Posts in Turquoise Water
    const posts = [726, 868, 932];
    for (const px of posts) {
      ctx.fillStyle = '#8b6346';
      ctx.strokeStyle = '#4f3726';
      ctx.lineWidth = 2;
      ctx.fillRect(px, waterY - 14, 18, 56);
      ctx.strokeRect(px, waterY - 14, 18, 56);

      // Subtle water ripple ring around pier posts
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.48)';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.ellipse(px + 9, waterY + 38, 16, 4, 0, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Wooden Pier Horizontal Beam & Deck Planks
    ctx.fillStyle = '#9c7151';
    ctx.strokeStyle = '#4f3726';
    ctx.lineWidth = 2.2;
    ctx.fillRect(712, waterY - 22, 248, 16);
    ctx.strokeRect(712, waterY - 22, 248, 16);

    ctx.fillStyle = '#c4966e';
    ctx.beginPath();
    ctx.roundRect(700, waterY - 40, 260, 20, 5);
    ctx.fill();
    ctx.stroke();

    // Deck plank seams
    ctx.strokeStyle = '#7c583d';
    ctx.lineWidth = 1.5;
    for (let x = 735; x < 955; x += 38) {
      ctx.beginPath();
      ctx.moveTo(x, waterY - 40);
      ctx.lineTo(x - 6, waterY - 20);
      ctx.stroke();
    }

    // Cute Pastel-Blue Metal Bucket with Fish Sticker on Right Edge of Pier!
    const bx = 918;
    const by = waterY - 40;
    ctx.strokeStyle = '#4b5563';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(bx, by - 36, 17, Math.PI, 0);
    ctx.stroke();

    ctx.fillStyle = '#93c5fd';
    ctx.strokeStyle = '#475569';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(bx - 16, by - 34);
    ctx.lineTo(bx + 16, by - 34);
    ctx.lineTo(bx + 13, by);
    ctx.lineTo(bx - 13, by);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // White oval sticker + tiny fish on bucket
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.ellipse(bx, by - 17, 10, 6.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#475569';
    ctx.beginPath();
    ctx.ellipse(bx - 1, by - 17, 4.5, 2.5, 0, 0, Math.PI * 2);
    ctx.fill();

    // White Flowers on Right Foliage
    this.drawWhiteFlower(ctx, 885, 195, 0.85);
    this.drawWhiteFlower(ctx, 932, 165, 0.9);
  }

  drawForegroundCornerRocks(ctx, w, h) {
    // Bottom-Left Corner Rocks, Grass & White Flowers
    ctx.fillStyle = '#c4b5a5';
    ctx.strokeStyle = '#5c4b3b';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(55, h - 8, 68, 28, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#d8cbbd';
    ctx.beginPath();
    ctx.ellipse(145, h - 2, 46, 20, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#62b644';
    ctx.beginPath();
    ctx.moveTo(0, h - 62);
    ctx.quadraticCurveTo(38, h - 42, 48, h);
    ctx.lineTo(0, h);
    ctx.closePath();
    ctx.fill();

    this.drawWhiteFlower(ctx, 50, h - 42, 1.15);
    this.drawWhiteFlower(ctx, 84, h - 28, 0.85);

    // Bottom-Right Corner Rocks & White Flowers
    ctx.fillStyle = '#c4b5a5';
    ctx.beginPath();
    ctx.ellipse(w - 50, h - 6, 72, 28, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#62b644';
    ctx.beginPath();
    ctx.moveTo(w, h - 55);
    ctx.quadraticCurveTo(w - 40, h - 38, w - 45, h);
    ctx.lineTo(w, h);
    ctx.closePath();
    ctx.fill();

    this.drawWhiteFlower(ctx, w - 32, h - 34, 1.0);
  }

  drawWhiteFlower(ctx, x, y, s = 1) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(s, s);
    ctx.fillStyle = '#ffffff';
    for (let i = 0; i < 5; i++) {
      const a = (i * Math.PI * 2) / 5;
      ctx.beginPath();
      ctx.arc(Math.cos(a) * 6, Math.sin(a) * 6, 4.5, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#ffc800';
    ctx.beginPath();
    ctx.arc(0, 0, 3.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  initScene() {
    this.resize();
    this.mode = 'idle';
    this.elapsed = 0;
    this.openTimer = 0;
    this.bubbles = [];
    this.splashes = [];
    this.stars = [];

    // Subtle dark-teal underwater fish silhouettes (complete underwater mystery!)
    this.fishSilhouettes = [];
    for (let i = 0; i < 7; i++) {
      const baseY = 395 + (i % 3) * 34;
      this.fishSilhouettes.push({
        x: 190 + i * 85,
        y: baseY,
        baseY: baseY,
        speed: (i % 2 === 0 ? 1 : -1) * (16 + (i % 3) * 7),
        size: 0.78 + (i % 3) * 0.16,
        phase: i * 1.1
      });
    }

    // Center-right resting bobber on calm turquoise water (zero treasure chest visible!)
    this.rodTipX = 694;
    this.rodTipY = 175;
    this.rodBend = 0.08;
    this.hamsterLean = 0;
    this.bobberX = 540;
    this.bobberY = 370;
    this.bobberTilt = 0;

    // Exclamation mark alert beside hamster (pops when bite starts!)
    this.alertBadge = {
      visible: false,
      scale: 0,
      alpha: 0
    };

    // Golden Treasure Chest is completely HIDDEN underwater until lifted above surface!
    this.chest = {
      x: 540,
      y: 445,
      startY: 445,
      targetY: 222,
      scale: 0.9,
      tilt: 0,
      lidOpen: 0,
      splashed: false,
      visible: false // Strictly hidden until pulled above water!
    };

    this.stopLoop();
    this.render();
  }

  startFishing(winners, onFinish) {
    this.onFinish = onFinish;
    this.initScene();
    this.mode = 'casting';
    this.elapsed = 0;
    this.openTimer = 0;
    this.startLoop();
  }

  startLoop() {
    if (!this.isRunning) {
      this.isRunning = true;
      this.lastTime = performance.now();
      this.animationFrame = requestAnimationFrame(this.loop);
    }
  }

  stopLoop() {
    this.isRunning = false;
    if (this.animationFrame) cancelAnimationFrame(this.animationFrame);
    this.animationFrame = null;
  }

  loop(currentTime) {
    if (!this.isRunning || this.paused || document.hidden || this.mode === 'idle' || this.mode === 'finished') {
      this.animationFrame = null;
      return;
    }

    const dt = Math.min((currentTime - this.lastTime) / 1000, 0.05);
    this.lastTime = currentTime;

    this.update(dt);
    this.render();

    this.animationFrame = requestAnimationFrame(this.loop);
  }

  spawnSplash(x, y, count = 16) {
    for (let i = 0; i < count; i++) {
      if (this.splashes.length >= 44) break;
      const angle = -Math.PI * 0.12 - Math.random() * Math.PI * 0.76;
      const spd = 95 + Math.random() * 180;
      this.splashes.push({
        x: x + (Math.random() - 0.5) * 26,
        y: y,
        vx: Math.cos(angle) * spd,
        vy: Math.sin(angle) * spd,
        r: 2.5 + Math.random() * 4.5,
        alpha: 1.0
      });
    }
  }

  spawnBubble(x, y) {
    if (this.bubbles.length >= 22) return;
    this.bubbles.push({
      x: x + (Math.random() - 0.5) * 32,
      y: y,
      vy: -(48 + Math.random() * 48),
      r: 3 + Math.random() * 4.5,
      alpha: 0.85
    });
  }

  spawnGoldenStars(x, y, count = 24) {
    const colors = ['#ffc800', '#58cc02', '#1cb0f6', '#ff4b4b', '#ffffff'];
    for (let i = 0; i < count; i++) {
      const angle = -Math.PI * 0.08 - Math.random() * Math.PI * 0.84;
      const spd = 100 + Math.random() * 190;
      this.stars.push({
        x: x,
        y: y,
        vx: Math.cos(angle) * spd,
        vy: Math.sin(angle) * spd - 40,
        size: 6 + Math.random() * 6,
        rot: Math.random() * Math.PI,
        rotSpd: (Math.random() - 0.5) * 6,
        color: colors[i % colors.length],
        alpha: 1.0
      });
    }
  }

  update(dt) {
    this.elapsed += dt;
    const t = this.elapsed;

    // Gentle swimming motion for subtle fish silhouettes
    for (let i = 0; i < this.fishSilhouettes.length; i++) {
      const f = this.fishSilhouettes[i];
      f.x += f.speed * dt;
      f.phase += dt * 2.8;
      f.y = f.baseY + Math.sin(f.phase) * 4;
      if (f.x < 140) {
        f.x = 140;
        f.speed = Math.abs(f.speed);
      } else if (f.x > 790) {
        f.x = 790;
        f.speed = -Math.abs(f.speed);
      }
    }

    // Smoothly approach targets each frame so transitions across phases never snap!
    let targetTipX = this.rodTipX;
    let targetTipY = this.rodTipY;
    let targetBend = this.rodBend;
    let targetLean = 0;

    // --- Phase 1: Hamster Casts Line Toward Center River (0.0s ~ 0.55s) ---
    if (t < 0.55) {
      this.mode = 'casting';
      this.chest.visible = false;
      this.alertBadge.visible = false;
      const p = t / 0.55;
      const easeOut = 1 - Math.pow(1 - p, 2.2);

      this.rodTipX = 738 - easeOut * 44;
      this.rodTipY = 148 + easeOut * 27;
      this.rodBend = 0.06;
      this.hamsterLean = -0.14 * (1 - p);

      this.bobberX = 708 + (540 - 708) * easeOut;
      this.bobberY = 212 + Math.sin(p * Math.PI) * -66 + (158 * p);
      this.bobberTilt = (1 - p) * -0.25;

      if (p > 0.88 && this.splashes.length === 0) {
        this.spawnSplash(540, 370, 14);
      }
      targetTipX = this.rodTipX;
      targetTipY = this.rodTipY;
      targetBend = this.rodBend;
      targetLean = this.hamsterLean;
    }
    // --- Phase 2: Peaceful Wait (~1.1s: 0.55s ~ 1.65s) — Bobber floats calmly in water ---
    else if (t < 1.65) {
      this.mode = 'waiting';
      this.chest.visible = false;
      this.alertBadge.visible = false;
      const subT = t - 0.55;

      // Gentle, serene float on calm turquoise water for ~1.1 seconds
      this.bobberX = 540;
      this.bobberY = 370 + Math.sin(subT * 3.0) * 1.3;
      this.bobberTilt = Math.sin(subT * 2.4) * 0.04;

      targetTipX = 694;
      targetTipY = 175 + Math.sin(subT * 2.5) * 1.2;
      targetBend = 0.08;
      targetLean = 0;
    }
    // --- Phase 3: Exclamation Mark Pops (`!`) & Bobber Shakes (1.65s ~ 2.60s) ---
    else if (t < 2.60) {
      this.mode = 'biting';
      this.chest.visible = false; // Zero underwater spoiler!
      const subT = t - 1.65;

      // Exclamation badge pops beside the hamster with snappy elastic overshoot!
      this.alertBadge.visible = true;
      const popP = Math.min(1, subT / 0.18);
      // Elastic overshoot: 0 -> 1.22 -> 1.0
      this.alertBadge.scale = popP < 0.65
        ? (popP / 0.65) * 1.22
        : 1.22 - ((popP - 0.65) / 0.35) * 0.22;
      this.alertBadge.alpha = 1.0;

      // Bobber shakes energetically side-to-side & dips into water right as `!` appears!
      const shakeRamp = Math.min(1, subT / 0.15);
      this.bobberX = 540 + Math.sin(subT * 26) * 9.5 * shakeRamp;
      this.bobberY = 370 + (6 + Math.abs(Math.sin(subT * 18)) * 10) * shakeRamp;
      this.bobberTilt = Math.sin(subT * 22) * 0.36 * shakeRamp;

      targetTipX = 694 - Math.sin(subT * 20) * 5 * shakeRamp;
      targetTipY = 180 + Math.abs(Math.sin(subT * 18)) * 12 * shakeRamp;
      targetBend = 0.14 + 0.34 * shakeRamp + Math.sin(subT * 15) * 0.06;
      targetLean = 0.05 * shakeRamp;

      if (Math.random() < 0.42) {
        this.spawnBubble(this.bobberX, 392);
      }
    }
    // --- Phase 4: Hamster Lifts Rod Smoothly & Treasure Chest Emerges Above Water! (2.60s ~ 3.85s) ---
    else if (t < 3.85) {
      this.mode = 'reeling';
      const p = Math.min(1, (t - 2.60) / 1.25);
      // Smooth continuous cubic ease-in-out / out lift
      const lift = p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2.4) / 2;

      // Fade out `!` badge smoothly
      this.alertBadge.alpha = Math.max(0, 1 - p * 3.5);
      this.alertBadge.visible = this.alertBadge.alpha > 0.02;

      targetBend = 0.56 * (1 - p * 0.42);
      targetTipX = 694 + lift * 46;
      targetTipY = 186 - lift * 54;
      targetLean = 0.17 * Math.sin(Math.min(1, p * 1.4) * Math.PI * 0.5);

      const surfaceY = 372;
      const curY = 435 + (this.chest.targetY - 435) * lift;
      this.chest.x = 540;
      this.chest.y = curY;
      this.chest.scale = 0.85 + lift * 0.40;
      this.chest.tilt = Math.sin(p * Math.PI * 2.5) * 0.07 * (1 - p);

      // Chest remains hidden until it breaks through the water surface!
      if (curY <= surfaceY - 8) {
        this.chest.visible = true;
        if (!this.chest.splashed) {
          this.chest.splashed = true;
          this.spawnSplash(this.chest.x, surfaceY, 24);
        }
      } else {
        this.chest.visible = false;
        this.bobberX = 540;
        this.bobberY = curY;
        this.bobberTilt = 0;
        if (Math.random() < 0.45) {
          this.spawnBubble(540, surfaceY + 12);
        }
      }
    }
    // --- Phase 5: Treasure Chest Pops Open Above Water (3.85s ~ 4.80s) -> Reveals Winning Numbers! ---
    else if (this.mode !== 'finished') {
      this.alertBadge.visible = false;
      if (this.mode !== 'open') {
        this.mode = 'open';
        this.chest.visible = true;
        this.openTimer = 0;
        this.spawnGoldenStars(this.chest.x, this.chest.y - 14, 28);
      }
      this.openTimer += dt;
      const p = Math.min(1, this.openTimer / 0.35);
      this.chest.lidOpen = 1 - Math.pow(1 - p, 2);
      this.chest.y = this.chest.targetY + Math.sin(this.openTimer * 6) * 3;
      targetTipX = 740;
      targetTipY = 132;
      targetBend = 0.10;
      targetLean = 0.12;

      if (this.openTimer >= this.openDuration) {
        this.mode = 'finished';
        this.stopLoop();
        if (this.onFinish) {
          this.onFinish();
        }
      }
    }

    // Apply silky-smooth frame-rate independent damping during active phases after cast
    if (t >= 0.55) {
      const k = 1 - Math.exp(-dt * 14);
      this.rodTipX += (targetTipX - this.rodTipX) * k;
      this.rodTipY += (targetTipY - this.rodTipY) * k;
      this.rodBend += (targetBend - this.rodBend) * k;
      this.hamsterLean += (targetLean - this.hamsterLean) * k;
    }

    // Update bubbles
    for (let i = this.bubbles.length - 1; i >= 0; i--) {
      const b = this.bubbles[i];
      b.y += b.vy * dt;
      b.alpha -= dt * 0.7;
      if (b.y < 365 || b.alpha <= 0) {
        this.bubbles.splice(i, 1);
      }
    }

    // Update water splash droplets
    for (let i = this.splashes.length - 1; i >= 0; i--) {
      const s = this.splashes[i];
      s.x += s.vx * dt;
      s.y += s.vy * dt;
      s.vy += 480 * dt;
      s.alpha -= dt * 1.35;
      if (s.alpha <= 0 || s.y > 395) {
        this.splashes.splice(i, 1);
      }
    }

    // Update golden star burst
    for (let i = this.stars.length - 1; i >= 0; i--) {
      const st = this.stars[i];
      st.x += st.vx * dt;
      st.y += st.vy * dt;
      st.vy += 170 * dt;
      st.rot += st.rotSpd * dt;
      st.alpha -= dt * 1.0;
      if (st.alpha <= 0) {
        this.stars.splice(i, 1);
      }
    }
  }

  render() {
    const ctx = this.ctx;

    // 1. Blit pre-rendered rich storybook background in ONE ultra-fast call!
    ctx.drawImage(this.bgCacheCanvas, 0, 0);

    // 2. Gentle Floating Lilypads on Left Water
    this.drawLilypads(ctx);

    // 3. Subtle Dark-Teal Fish Silhouettes Underwater
    for (let i = 0; i < this.fishSilhouettes.length; i++) {
      this.drawFishSilhouette(ctx, this.fishSilhouettes[i]);
    }

    // 4. Underwater Air Bubbles
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.85)';
    ctx.lineWidth = 1.8;
    for (let i = 0; i < this.bubbles.length; i++) {
      const b = this.bubbles[i];
      ctx.globalAlpha = Math.max(0, b.alpha);
      ctx.beginPath();
      ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.globalAlpha = 1.0;

    // 5. Cute Chubby Hamster Angler on Right Wooden Pier + Flexing Rod!
    this.drawChubbyHamster(ctx);

    // 5.5 Exclamation Mark Alert Badge beside Hamster when Bite Hits!
    if (this.alertBadge.visible && this.alertBadge.scale > 0.05) {
      this.drawExclamationAlert(ctx);
    }

    // 6. Crisp Fishing Line + Bobber + Surface Ripples
    this.drawLineAndBobber(ctx);

    // 7. Golden Treasure Chest (ONLY drawn once pulled up above water!)
    if (this.chest.visible) {
      this.drawTreasureChest(ctx, this.chest);
    }

    // 8. Water Splashes & Golden Burst Stars
    ctx.fillStyle = '#e0faff';
    for (let i = 0; i < this.splashes.length; i++) {
      const s = this.splashes[i];
      ctx.globalAlpha = Math.max(0, s.alpha);
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1.0;

    for (let i = 0; i < this.stars.length; i++) {
      this.drawBurstStar(ctx, this.stars[i]);
    }
  }

  drawLilypads(ctx) {
    const sway = Math.sin(this.elapsed * 1.8) * 2;
    const pads = [
      { x: 112 + sway, y: 382, rx: 22, ry: 7 },
      { x: 146 + sway * 0.8, y: 392, rx: 14, ry: 5 },
      { x: 64 - sway * 0.6, y: 406, rx: 28, ry: 9 }
    ];
    for (const p of pads) {
      ctx.fillStyle = '#6ec256';
      ctx.strokeStyle = '#3f8a2a';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.ellipse(p.x, p.y, p.rx, p.ry, 0, 0.25, Math.PI * 1.85);
      ctx.lineTo(p.x, p.y);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }
  }

  drawFishSilhouette(ctx, f) {
    ctx.save();
    ctx.translate(f.x, f.y);
    ctx.scale(f.speed < 0 ? -f.size : f.size, f.size);
    ctx.fillStyle = 'rgba(12, 92, 102, 0.30)';
    ctx.beginPath();
    ctx.ellipse(0, 0, 14, 6.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(-11, 0);
    ctx.lineTo(-19, -6);
    ctx.lineTo(-19, 6);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  // --- Adorable Chubby Hamster Character on Right Wooden Pier ---
  drawChubbyHamster(ctx) {
    ctx.save();
    const hx = 842;
    const hy = 212;
    const lean = this.hamsterLean || 0;

    ctx.translate(hx, hy);
    ctx.rotate(lean);

    // Chubby Hamster Torso (Warm Cream & White Belly)
    ctx.fillStyle = '#f5cfa0';
    ctx.strokeStyle = '#4a3525';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.ellipse(0, 2, 32, 29, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Soft White Chubby Belly Patch
    ctx.fillStyle = '#fff8ee';
    ctx.beginPath();
    ctx.ellipse(-3, 8, 20, 20, 0, 0, Math.PI * 2);
    ctx.fill();

    // Cute Olive-Green Fishing Vest (Open down the front)
    ctx.fillStyle = '#8b9a5b';
    ctx.beginPath();
    ctx.roundRect(-27, -14, 16, 30, 7);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.roundRect(10, -14, 19, 30, 7);
    ctx.fill();
    ctx.stroke();

    // Little Dangling Feet with Pink Paw Pads!
    const drawFoot = (fx, fy) => {
      ctx.fillStyle = '#f5cfa0';
      ctx.beginPath();
      ctx.ellipse(fx, fy, 9, 11, 0.15, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#f9a8d4';
      ctx.beginPath();
      ctx.arc(fx, fy + 2, 3.8, 0, Math.PI * 2);
      ctx.fill();
    };
    drawFoot(-18, 26);
    drawFoot(15, 26);

    // Round Chubby Hamster Head & Cheeks
    ctx.fillStyle = '#f5cfa0';
    ctx.beginPath();
    ctx.ellipse(-2, -32, 31, 26, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // White Cheek/Muzzle Fur
    ctx.fillStyle = '#fff8ee';
    ctx.beginPath();
    ctx.ellipse(-4, -22, 23, 13, 0, 0, Math.PI * 2);
    ctx.fill();

    // Small Round Hamster Ears (Peeking above hat brim)
    const drawEar = (ex, ey) => {
      ctx.fillStyle = '#d9a46c';
      ctx.beginPath();
      ctx.arc(ex, ey, 8.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#f9a8d4';
      ctx.beginPath();
      ctx.arc(ex, ey + 1, 4.5, 0, Math.PI * 2);
      ctx.fill();
    };
    drawEar(-24, -54);
    drawEar(20, -54);

    // Tan Fishing Bucket Hat + Tiny Green Fish Badge!
    ctx.fillStyle = '#d9be94';
    ctx.beginPath();
    ctx.arc(-2, -48, 22, Math.PI, 0);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#cbb083';
    ctx.beginPath();
    ctx.ellipse(-2, -45, 32, 7.5, -0.05, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Tiny green fish emblem on hat
    ctx.fillStyle = '#58cc02';
    ctx.beginPath();
    ctx.ellipse(-3, -55, 6, 3.2, 0, 0, Math.PI * 2);
    ctx.fill();

    // Rosy Pink Cheeks
    ctx.fillStyle = 'rgba(251, 113, 133, 0.55)';
    ctx.beginPath();
    ctx.ellipse(-21, -24, 6.5, 4.2, 0, 0, Math.PI * 2);
    ctx.ellipse(14, -24, 6.5, 4.2, 0, 0, Math.PI * 2);
    ctx.fill();

    // Sparkling Big Hamster Eyes (Expressive per phase!)
    ctx.fillStyle = '#2b1d14';
    ctx.strokeStyle = '#2b1d14';
    ctx.lineWidth = 2.2;
    if (this.mode === 'biting' && this.elapsed < 1.92) {
      // Surprised wide eyes right when `!` alert pops!
      for (const ex of [-13, 8]) {
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(ex, -31, 5.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#2b1d14';
        ctx.beginPath();
        ctx.arc(ex, -31, 2.2, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (this.mode === 'reeling' || this.mode === 'biting') {
      // Determined effort > < while pulling rod!
      ctx.beginPath();
      ctx.moveTo(-16, -34);
      ctx.lineTo(-10, -31);
      ctx.lineTo(-16, -28);
      ctx.moveTo(11, -34);
      ctx.lineTo(5, -31);
      ctx.lineTo(11, -28);
      ctx.stroke();
    } else {
      // Big Sparkling Eyes
      for (const ex of [-13, 8]) {
        ctx.beginPath();
        ctx.arc(ex, -31, 4.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(ex - 1.2, -32.4, 1.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#2b1d14';
      }
    }

    // Cute Tiny Pink Nose & Happy Mouth
    ctx.fillStyle = '#f472b6';
    ctx.beginPath();
    ctx.ellipse(-3, -25, 3.2, 2.2, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#ef4444';
    ctx.beginPath();
    ctx.arc(-3, -21, this.mode === 'open' ? 6 : 4.5, 0, Math.PI);
    ctx.fill();
    ctx.stroke();

    // Flexing Fishing Rod Held by Hamster's Cute Paws
    const gripX = -16;
    const gripY = 0;
    const localTipX = this.rodTipX - hx;
    const localTipY = this.rodTipY - hy;
    const ctrlX = (gripX + localTipX) * 0.5;
    const ctrlY = Math.min(gripY, localTipY) - 24 + this.rodBend * 68;

    ctx.strokeStyle = '#6c4d38';
    ctx.lineWidth = 4.5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(gripX + 16, gripY + 12);
    ctx.quadraticCurveTo(ctrlX, ctrlY, localTipX, localTipY);
    ctx.stroke();

    // Fishing Reel beside Grip
    ctx.fillStyle = '#94a3b8';
    ctx.strokeStyle = '#334155';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.arc(gripX + 4, gripY + 6, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Cute Paws Holding Rod
    ctx.fillStyle = '#f5cfa0';
    ctx.strokeStyle = '#4a3525';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(gripX - 4, gripY - 2, 5.5, 0, Math.PI * 2);
    ctx.arc(gripX + 10, gripY + 8, 5.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.restore();
  }

  drawLineAndBobber(ctx) {
    // Crisp White-Silver Fishing Line from Rod Tip
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.92)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(this.rodTipX, this.rodTipY);

    if (this.chest.visible) {
      ctx.lineTo(this.chest.x, this.chest.y - 26 * this.chest.scale);
      ctx.stroke();
      return;
    }

    ctx.lineTo(this.bobberX, this.bobberY);
    ctx.stroke();

    // Classic Red & White Bobber on Calm Water (tilts & shakes smoothly on bite!)
    const bobScale = this.mode === 'biting' ? 0.92 : 1.0;
    ctx.save();
    ctx.translate(this.bobberX, this.bobberY);
    ctx.rotate(this.bobberTilt || 0);
    ctx.scale(bobScale, bobScale);

    // Top White Half
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(0, -3, 8.5, Math.PI, 0);
    ctx.fill();
    // Bottom Red Half
    ctx.fillStyle = '#ff4b4b';
    ctx.beginPath();
    ctx.arc(0, -3, 8.5, 0, Math.PI);
    ctx.fill();
    ctx.strokeStyle = '#2b2b2b';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.arc(0, -3, 8.5, 0, Math.PI * 2);
    ctx.stroke();

    // Tiny stem
    ctx.beginPath();
    ctx.moveTo(0, -11);
    ctx.lineTo(0, -15);
    ctx.stroke();
    ctx.restore();

    // Expanding White Water Ripples Around Bobber
    const ripplePulse = this.mode === 'biting' ? ((this.elapsed * 3.0) % 1) : 0.35;
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.72)';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.ellipse(this.bobberX, 372, 18 + ripplePulse * 34, 4.5 + ripplePulse * 8, 0, 0, Math.PI * 2);
    ctx.stroke();

    if (this.mode === 'idle' || this.mode === 'waiting' || this.mode === 'biting') {
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.45)';
      ctx.beginPath();
      ctx.ellipse(this.bobberX, 372, 34 + ripplePulse * 38, 8 + ripplePulse * 9, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
  }

  // --- Snappy Comic Exclamation Mark Alert Beside Hamster ("!") ---
  drawExclamationAlert(ctx) {
    ctx.save();
    const ax = 782;
    const ay = 136;
    ctx.translate(ax, ay);
    ctx.scale(this.alertBadge.scale, this.alertBadge.scale);
    ctx.globalAlpha = this.alertBadge.alpha;

    // Bright Yellow-Orange Comic Speech Burst Bubble
    ctx.fillStyle = '#ffc800';
    ctx.strokeStyle = '#2b1d14';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(0, 0, 22, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Pointer tail toward hamster
    ctx.fillStyle = '#ffc800';
    ctx.beginPath();
    ctx.moveTo(12, 14);
    ctx.lineTo(25, 24);
    ctx.lineTo(18, 6);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Bold Red Exclamation Mark (`!`)
    ctx.fillStyle = '#ff4b4b';
    ctx.strokeStyle = '#2b1d14';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(-4.5, -13, 9, 17, 4);
    ctx.fill();
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(0, 10.5, 4.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.restore();
  }

  // --- Detailed Golden Treasure Chest (Appears ONLY once hoisted out of water!) ---
  drawTreasureChest(ctx, ch) {
    ctx.save();
    ctx.translate(ch.x, ch.y);
    ctx.rotate(ch.tilt);
    ctx.scale(ch.scale, ch.scale);

    // Radiant Sunburst Behind Lifted Chest
    ctx.fillStyle = this.mode === 'open' ? 'rgba(255, 210, 40, 0.38)' : 'rgba(255, 255, 255, 0.5)';
    ctx.beginPath();
    ctx.arc(0, -4, this.mode === 'open' ? 62 : 42, 0, Math.PI * 2);
    ctx.fill();

    const bw = 60;
    const bh = 28;

    // 1. Chest Base
    ctx.fillStyle = '#b45309';
    ctx.strokeStyle = '#451a03';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.roundRect(-bw / 2, 0, bw, bh, [2, 2, 8, 8]);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#ffc800';
    ctx.fillRect(-19, 1, 8, bh - 2);
    ctx.fillRect(11, 1, 8, bh - 2);

    // Golden Light Beams Pouring Out When Opened
    if (ch.lidOpen > 0.05) {
      ctx.fillStyle = '#fef08a';
      ctx.beginPath();
      ctx.moveTo(-bw / 2 + 5, 2);
      ctx.lineTo(-bw / 2 - 26 * ch.lidOpen, -44 * ch.lidOpen);
      ctx.lineTo(bw / 2 + 26 * ch.lidOpen, -44 * ch.lidOpen);
      ctx.lineTo(bw / 2 - 5, 2);
      ctx.closePath();
      ctx.fill();
    }

    // 2. Chest Rounded Lid
    ctx.save();
    ctx.translate(-bw / 2, 0);
    ctx.rotate(-ch.lidOpen * 0.72);
    ctx.translate(bw / 2, 0);

    ctx.fillStyle = '#d97706';
    ctx.strokeStyle = '#451a03';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.roundRect(-bw / 2, -20, bw, 20, [13, 13, 2, 2]);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#ffc800';
    ctx.fillRect(-19, -19, 8, 18);
    ctx.fillRect(11, -19, 8, 18);

    // Center Emerald Lucky Clasp Lock
    ctx.fillStyle = '#ffc800';
    ctx.beginPath();
    ctx.roundRect(-9, -7, 18, 14, 4);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#58cc02';
    ctx.beginPath();
    ctx.arc(0, 0, 4.5, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
    ctx.restore();
  }

  drawBurstStar(ctx, st) {
    ctx.save();
    ctx.translate(st.x, st.y);
    ctx.rotate(st.rot);
    ctx.globalAlpha = Math.max(0, st.alpha);
    ctx.fillStyle = st.color;
    ctx.beginPath();
    for (let i = 0; i < 5; i++) {
      const outerA = (i * Math.PI * 2) / 5 - Math.PI / 2;
      const innerA = outerA + Math.PI / 5;
      const ox = Math.cos(outerA) * st.size;
      const oy = Math.sin(outerA) * st.size;
      const ix = Math.cos(innerA) * (st.size * 0.45);
      const iy = Math.sin(innerA) * (st.size * 0.45);
      if (i === 0) ctx.moveTo(ox, oy);
      else ctx.lineTo(ox, oy);
      ctx.lineTo(ix, iy);
    }
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  destroy() {
    this.stopLoop();
    this.fishSilhouettes = [];
    this.bubbles = [];
    this.splashes = [];
    this.stars = [];
    window.removeEventListener('resize', this.resize);
  }
}

window.BackgroundParticleSystem = BackgroundParticleSystem;
window.ConfettiCannon = ConfettiCannon;
window.FishingDrawStage = FishingDrawStage;
