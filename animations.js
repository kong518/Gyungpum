/**
 * Animations Engine - Duolingo Bright Storybook Edition
 * 1. Ambient Joyful Stardust (Zero-RAF Static Background)
 * 2. High-Energy Celebration Confetti Cannon
 * 3. Cute Storybook Fishing Draw Stage (낚시하는 사람이 물 안에서 번호를 꺼내는 연출)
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

// --- 3. High-Quality Storybook Fishing Draw Stage (물 안에서 황금 보물상자를 낚아올리는 연출) ---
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

    this.ambientFish = [];
    this.seaweeds = [];
    this.pebbles = [];
    this.bubbles = [];
    this.splashes = [];
    this.stars = [];
    this.onFinish = null;

    this.fishColors = [
      { fill: '#ff9600', fin: '#d97706' },
      { fill: '#ff4b4b', fin: '#dc2626' },
      { fill: '#ffc800', fin: '#eab308' },
      { fill: '#ce82ff', fin: '#9333ea' },
      { fill: '#58cc02', fin: '#46a302' }
    ];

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
    const parent = this.canvas.parentElement;
    const w = parent ? parent.clientWidth : 920;
    const h = 410;
    this.canvas.width = Math.min(w, 1020);
    this.canvas.height = h;
    this.waterY = Math.round(h * 0.43);

    // Pre-cache all gradients once per resize so runtime frames have 0 allocations
    const ctx = this.ctx;
    this.skyGrad = ctx.createLinearGradient(0, 0, 0, this.waterY);
    this.skyGrad.addColorStop(0, '#cceeff');
    this.skyGrad.addColorStop(0.65, '#edf8ff');
    this.skyGrad.addColorStop(1, '#ffffff');

    this.waterGrad = ctx.createLinearGradient(0, this.waterY, 0, h);
    this.waterGrad.addColorStop(0, '#38bdf8');
    this.waterGrad.addColorStop(0.35, '#1cb0f6');
    this.waterGrad.addColorStop(0.85, '#0284c7');
    this.waterGrad.addColorStop(1, '#0369a1');
  }

  initScene() {
    this.resize();
    this.mode = 'idle';
    this.elapsed = 0;
    this.openTimer = 0;
    this.bubbles = [];
    this.splashes = [];
    this.stars = [];

    const w = this.canvas.width;
    const h = this.canvas.height;
    const waterTop = this.waterY + 34;
    const waterBottom = h - 38;

    // Cute tropical/storybook fish swimming gracefully in the clear pond
    this.ambientFish = [];
    for (let i = 0; i < 7; i++) {
      const pal = this.fishColors[i % this.fishColors.length];
      const baseY = waterTop + ((i * 31) % Math.max(40, waterBottom - waterTop));
      this.ambientFish.push({
        x: w * 0.28 + (i / 7) * (w * 0.64),
        y: baseY,
        baseY: baseY,
        speed: (i % 2 === 0 ? 1 : -1) * (20 + (i % 3) * 10),
        size: 0.85 + (i % 3) * 0.22,
        fill: pal.fill,
        fin: pal.fin,
        phase: i * 1.3
      });
    }

    // Swaying underwater seaweeds
    this.seaweeds = [];
    for (let i = 0; i < 8; i++) {
      this.seaweeds.push({
        x: w * 0.22 + (i * (w * 0.72) / 7) + (i % 2) * 18,
        height: 36 + (i % 3) * 16,
        color: i % 2 === 0 ? '#58cc02' : '#22c55e',
        phase: i * 0.9
      });
    }

    // Smooth river pebbles on sandy seabed
    this.pebbles = [];
    const pebblePalette = ['#94a3b8', '#cbd5e1', '#d97706', '#a8a29e'];
    for (let i = 0; i < 14; i++) {
      this.pebbles.push({
        x: w * 0.18 + (i * (w * 0.80) / 13),
        y: h - 10 - (i % 3) * 4,
        rx: 10 + (i % 4) * 4,
        ry: 5 + (i % 2) * 2,
        color: pebblePalette[i % pebblePalette.length]
      });
    }

    // Resting rod & bobber & submerged mystery chest silhouette
    this.rodTipX = 258;
    this.rodTipY = this.waterY - 94;
    this.rodBend = 0;
    this.bobberX = w * 0.60;
    this.bobberY = this.waterY + 2;
    this.hookX = this.bobberX;
    this.hookY = this.waterY + 72;

    // Single Golden Treasure Chest waiting deep underwater
    this.chest = {
      x: w * 0.60,
      y: h - 54,
      startX: w * 0.60,
      startY: h - 54,
      targetX: w * 0.60,
      targetY: this.waterY - 72,
      scale: 0.85,
      tilt: 0,
      lidOpen: 0,
      splashed: false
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

  spawnSplash(x, y, count = 14) {
    for (let i = 0; i < count; i++) {
      if (this.splashes.length >= 42) break;
      const angle = -Math.PI * 0.12 - Math.random() * Math.PI * 0.76;
      const spd = 85 + Math.random() * 175;
      this.splashes.push({
        x: x + (Math.random() - 0.5) * 24,
        y: y,
        vx: Math.cos(angle) * spd,
        vy: Math.sin(angle) * spd,
        r: 2.5 + Math.random() * 4.5,
        alpha: 1.0
      });
    }
  }

  spawnBubble(x, y) {
    if (this.bubbles.length >= 24) return;
    this.bubbles.push({
      x: x + (Math.random() - 0.5) * 42,
      y: y,
      vy: -(50 + Math.random() * 55),
      r: 3 + Math.random() * 5,
      alpha: 0.88
    });
  }

  spawnGoldenStars(x, y, count = 20) {
    const colors = ['#ffc800', '#58cc02', '#1cb0f6', '#ff4b4b', '#ffffff'];
    for (let i = 0; i < count; i++) {
      const angle = -Math.PI * 0.1 - Math.random() * Math.PI * 0.8;
      const spd = 90 + Math.random() * 180;
      this.stars.push({
        x: x,
        y: y,
        vx: Math.cos(angle) * spd,
        vy: Math.sin(angle) * spd - 35,
        size: 5 + Math.random() * 6,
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
    const w = this.canvas.width;

    // Gentle swimming motion for ambient fish
    for (let i = 0; i < this.ambientFish.length; i++) {
      const f = this.ambientFish[i];
      f.x += f.speed * dt;
      f.phase += dt * 3.5;
      f.y = f.baseY + Math.sin(f.phase) * 5;
      if (f.x < w * 0.25) {
        f.x = w * 0.25;
        f.speed = Math.abs(f.speed);
      } else if (f.x > w * 0.94) {
        f.x = w * 0.94;
        f.speed = -Math.abs(f.speed);
      }
    }

    // --- Phase 1: Casting Line into Clear Pond (0.0s ~ 0.55s) ---
    if (t < 0.55) {
      this.mode = 'casting';
      const p = t / 0.55;
      const easeOut = 1 - (1 - p) * (1 - p);

      this.rodTipX = 210 + easeOut * 54;
      this.rodTipY = (this.waterY - 122) + easeOut * 30;
      this.rodBend = 0.05;

      const targetBobX = w * 0.60;
      this.bobberX = 240 + (targetBobX - 240) * easeOut;
      this.bobberY = (this.waterY - 82) + Math.sin(p * Math.PI) * -58 + (84 * p);
      this.hookX = this.bobberX;
      this.hookY = this.bobberY + 22 * p;

      if (p > 0.86 && this.splashes.length === 0) {
        this.spawnSplash(this.bobberX, this.waterY, 14);
      }
    }
    // --- Phase 2: Hook Latches & Exciting Bite Tension (0.55s ~ 1.80s) ---
    else if (t < 1.80) {
      this.mode = 'biting';
      const subT = t - 0.55;
      const p = subT / 1.25;

      // Hook descends right onto the treasure chest clasp!
      const hookDrop = Math.min(1, subT / 0.45);
      this.hookX = this.chest.x;
      this.hookY = (this.waterY + 35) + ((this.chest.y - 22) - (this.waterY + 35)) * hookDrop;

      // Intense bobber dips & rod bending once latched!
      const isTugging = subT > 0.4;
      const dip = isTugging ? Math.max(0, Math.sin(subT * 16)) * 13 : 2;
      this.bobberX = this.chest.x + (isTugging ? Math.sin(subT * 9) * 7 : 0);
      this.bobberY = this.waterY + 3 + dip;

      this.rodBend = isTugging ? 0.35 + Math.sin(subT * 15) * 0.12 : 0.10;
      this.rodTipX = 264 + Math.sin(subT * 20) * (isTugging ? 4 : 1);
      this.rodTipY = (this.waterY - 92) + dip * 1.4;

      if (isTugging) {
        this.chest.tilt = Math.sin(subT * 18) * 0.08;
        this.chest.y = this.chest.startY - Math.abs(Math.sin(subT * 8)) * 6;
      }

      if (Math.random() < (p > 0.35 ? 0.45 : 0.2)) {
        this.spawnBubble(this.chest.x, this.chest.y - 12);
      }
    }
    // --- Phase 3: Reeling & Hauling ONE Golden Treasure Chest Out of the Water! (1.80s ~ 2.95s) ---
    else if (t < 2.95) {
      this.mode = 'reeling';
      const p = Math.min(1, (t - 1.80) / 1.15);
      // Smooth heroic pull-up curve
      const lift = 1 - Math.pow(1 - p, 2.7);

      // Angler leans back & fishing rod bows dynamically!
      this.rodBend = 0.55 * (1 - p * 0.45);
      this.rodTipX = 264 - lift * 48;
      this.rodTipY = (this.waterY - 82) - lift * 44;

      // Lift chest from deep pond up into bright sunny sky
      this.chest.x = this.chest.startX;
      this.chest.y = this.chest.startY + (this.chest.targetY - this.chest.startY) * lift;
      this.chest.scale = 0.85 + lift * 0.35;
      this.chest.tilt = Math.sin(p * Math.PI * 3) * 0.09 * (1 - p);

      this.bobberX = this.chest.x;
      this.bobberY = this.chest.y - 44;
      this.hookX = this.chest.x;
      this.hookY = this.chest.y - 24;

      // Big dramatic surface splash as the chest breaks through the water!
      if (!this.chest.splashed && this.chest.y <= this.waterY + 4) {
        this.chest.splashed = true;
        this.spawnSplash(this.chest.x, this.waterY, 22);
      }
    }
    // --- Phase 4: Chest Pops Open in Mid-Air with Golden Burst! (2.95s ~ 3.90s) ---
    else if (this.mode !== 'finished') {
      if (this.mode !== 'open') {
        this.mode = 'open';
        this.openTimer = 0;
        this.spawnGoldenStars(this.chest.x, this.chest.y - 12, 24);
      }
      this.openTimer += dt;
      const p = Math.min(1, this.openTimer / 0.35);
      this.chest.lidOpen = 1 - Math.pow(1 - p, 2);
      this.chest.y = this.chest.targetY + Math.sin(this.openTimer * 6) * 3;
      this.rodBend = 0.08;

      if (this.openTimer >= this.openDuration) {
        this.mode = 'finished';
        this.stopLoop();
        if (this.onFinish) {
          this.onFinish();
        }
      }
    }

    // Update bubbles
    for (let i = this.bubbles.length - 1; i >= 0; i--) {
      const b = this.bubbles[i];
      b.y += b.vy * dt;
      b.alpha -= dt * 0.65;
      if (b.y < this.waterY + 4 || b.alpha <= 0) {
        this.bubbles.splice(i, 1);
      }
    }

    // Update water splash droplets
    for (let i = this.splashes.length - 1; i >= 0; i--) {
      const s = this.splashes[i];
      s.x += s.vx * dt;
      s.y += s.vy * dt;
      s.vy += 450 * dt;
      s.alpha -= dt * 1.45;
      if (s.alpha <= 0 || s.y > this.waterY + 14) {
        this.splashes.splice(i, 1);
      }
    }

    // Update golden star burst
    for (let i = this.stars.length - 1; i >= 0; i--) {
      const st = this.stars[i];
      st.x += st.vx * dt;
      st.y += st.vy * dt;
      st.vy += 160 * dt;
      st.rot += st.rotSpd * dt;
      st.alpha -= dt * 1.05;
      if (st.alpha <= 0) {
        this.stars.splice(i, 1);
      }
    }
  }

  render() {
    const ctx = this.ctx;
    const w = this.canvas.width;
    const h = this.canvas.height;
    const waterY = this.waterY;

    // 1. Bright Sunny Sky + Rolling Hills + Clouds
    ctx.fillStyle = this.skyGrad || '#e0f4ff';
    ctx.fillRect(0, 0, w, waterY);
    this.drawSkyAndHills(ctx, w, waterY);

    // 2. Clear Spark Blue Pond + Sunbeams
    ctx.fillStyle = this.waterGrad || '#1cb0f6';
    ctx.fillRect(0, waterY, w, h - waterY);
    this.drawUnderwaterLightShafts(ctx, w, waterY, h);

    // 3. Sandy Seabed, Pebbles & Swaying Seaweed
    this.drawSeabedAndSeaweed(ctx, w, h);

    // 4. Water Surface Wave Crest
    ctx.fillStyle = '#bae6fd';
    ctx.beginPath();
    ctx.moveTo(0, waterY);
    const waveOffset = this.elapsed * 3.5;
    for (let x = 0; x <= w; x += 26) {
      ctx.lineTo(x, waterY + Math.sin(x * 0.032 + waveOffset) * 3.2);
    }
    ctx.lineTo(w, waterY + 9);
    ctx.lineTo(0, waterY + 9);
    ctx.closePath();
    ctx.fill();

    // 5. Swimming Cute Fish
    for (let i = 0; i < this.ambientFish.length; i++) {
      this.drawAmbientFish(ctx, this.ambientFish[i]);
    }

    // 6. Golden Treasure Chest (Underwater before lift, or soaring out into the sky!)
    this.drawTreasureChest(ctx, this.chest);

    // 7. Underwater Bubbles
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 1.6;
    for (let i = 0; i < this.bubbles.length; i++) {
      const b = this.bubbles[i];
      ctx.globalAlpha = Math.max(0, b.alpha);
      ctx.beginPath();
      ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.globalAlpha = 1.0;

    // 8. Detailed Shore, Tree, Wooden Pier & Mooring Post
    this.drawPierAndShore(ctx, waterY, h);

    // 9. Expressive Angler Character & Flexing Fishing Rod
    this.drawAngler(ctx, waterY);

    // 10. Fishing Line & Classic Bobber
    this.drawFishingLineAndBobber(ctx, waterY);

    // 11. Water Splash Droplets & Golden Chest Burst Stars
    ctx.fillStyle = '#e0f4ff';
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

  drawSkyAndHills(ctx, w, waterY) {
    // Cheerful Sun with Halo Ring
    const sunX = w - 82;
    const sunY = 50;
    ctx.fillStyle = 'rgba(255, 200, 0, 0.22)';
    ctx.beginPath();
    ctx.arc(sunX, sunY, 36, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#ffc800';
    ctx.beginPath();
    ctx.arc(sunX, sunY, 24, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#f59e0b';
    ctx.lineWidth = 2.5;
    ctx.stroke();

    // Rolling Storybook Hills on Horizon
    ctx.fillStyle = '#a5ed6e';
    ctx.beginPath();
    ctx.moveTo(0, waterY);
    ctx.quadraticCurveTo(w * 0.18, waterY - 48, w * 0.42, waterY);
    ctx.quadraticCurveTo(w * 0.68, waterY - 36, w, waterY - 12);
    ctx.lineTo(w, waterY);
    ctx.closePath();
    ctx.fill();

    // Fluffy White Storybook Clouds
    const drawCloud = (cx, cy, s) => {
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(cx, cy, 16 * s, 0, Math.PI * 2);
      ctx.arc(cx + 15 * s, cy - 6 * s, 19 * s, 0, Math.PI * 2);
      ctx.arc(cx + 32 * s, cy, 15 * s, 0, Math.PI * 2);
      ctx.fill();
    };
    const drift = (this.elapsed * 8) % 60;
    drawCloud(w * 0.34 + drift * 0.5, 48, 1.05);
    drawCloud(w * 0.66 - drift * 0.3, 40, 0.85);
  }

  drawUnderwaterLightShafts(ctx, w, waterY, h) {
    ctx.save();
    ctx.fillStyle = 'rgba(255, 255, 255, 0.10)';
    for (let i = 0; i < 3; i++) {
      const sx = w * (0.34 + i * 0.22);
      ctx.beginPath();
      ctx.moveTo(sx, waterY);
      ctx.lineTo(sx + 44, waterY);
      ctx.lineTo(sx - 18, h);
      ctx.lineTo(sx - 72, h);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
  }

  drawSeabedAndSeaweed(ctx, w, h) {
    // Soft sandy pond floor
    ctx.fillStyle = '#eab308';
    ctx.beginPath();
    ctx.moveTo(0, h - 18);
    ctx.quadraticCurveTo(w * 0.5, h - 28, w, h - 16);
    ctx.lineTo(w, h);
    ctx.lineTo(0, h);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#fef08a';
    ctx.beginPath();
    ctx.moveTo(0, h - 14);
    ctx.quadraticCurveTo(w * 0.5, h - 22, w, h - 12);
    ctx.lineTo(w, h);
    ctx.lineTo(0, h);
    ctx.closePath();
    ctx.fill();

    // Smooth pebbles
    for (let i = 0; i < this.pebbles.length; i++) {
      const pb = this.pebbles[i];
      ctx.fillStyle = pb.color;
      ctx.beginPath();
      ctx.ellipse(pb.x, pb.y, pb.rx, pb.ry, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    // Swaying underwater seaweeds
    for (let i = 0; i < this.seaweeds.length; i++) {
      const sw = this.seaweeds[i];
      const sway = Math.sin(this.elapsed * 2.4 + sw.phase) * 7;
      ctx.strokeStyle = sw.color;
      ctx.lineWidth = 6;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(sw.x, h - 14);
      ctx.quadraticCurveTo(sw.x + sway, h - 14 - sw.height * 0.55, sw.x + sway * 1.3, h - 14 - sw.height);
      ctx.stroke();
    }
  }

  drawPierAndShore(ctx, waterY, h) {
    // Lush Left Grass Bank
    ctx.fillStyle = '#58cc02';
    ctx.beginPath();
    ctx.moveTo(0, waterY - 22);
    ctx.quadraticCurveTo(95, waterY - 32, 134, waterY + 6);
    ctx.lineTo(134, h);
    ctx.lineTo(0, h);
    ctx.closePath();
    ctx.fill();

    // Cute Storybook Tree on Far Left Shore
    ctx.fillStyle = '#92400e';
    ctx.fillRect(30, waterY - 72, 14, 48);
    ctx.fillStyle = '#46a302';
    ctx.beginPath();
    ctx.arc(37, waterY - 88, 28, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#58cc02';
    ctx.beginPath();
    ctx.arc(42, waterY - 94, 22, 0, Math.PI * 2);
    ctx.fill();

    // Wooden Pier Posts underwater + shadow
    ctx.fillStyle = '#78350f';
    ctx.strokeStyle = '#451a03';
    ctx.lineWidth = 2;
    const posts = [110, 194];
    for (let px of posts) {
      ctx.fillRect(px, waterY - 12, 14, h - waterY + 12);
      ctx.strokeRect(px, waterY - 12, 14, h - waterY + 12);
    }

    // Pier Deck Planks
    ctx.fillStyle = '#f59e0b';
    ctx.beginPath();
    ctx.roundRect(10, waterY - 20, 218, 18, 6);
    ctx.fill();
    ctx.strokeStyle = '#78350f';
    ctx.lineWidth = 2.5;
    ctx.stroke();

    // Plank Highlight + Mooring Bollard on Dock Edge
    ctx.fillStyle = '#fbbf24';
    ctx.fillRect(14, waterY - 17, 208, 5);
    ctx.fillStyle = '#92400e';
    ctx.beginPath();
    ctx.roundRect(204, waterY - 32, 14, 14, 3);
    ctx.fill();
    ctx.stroke();
  }

  drawAngler(ctx, waterY) {
    ctx.save();
    const ax = 154;
    const ay = waterY - 48;

    const lean = this.mode === 'reeling' ? -0.22 : this.mode === 'casting' ? 0.16 : 0;
    ctx.translate(ax, ay);
    ctx.rotate(lean);

    // Boots & Denim Overalls Legs dangling over dock
    ctx.fillStyle = '#1cb0f6';
    ctx.strokeStyle = '#2b2b2b';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.roundRect(8, 12, 26, 11, 5);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#78350f';
    ctx.beginPath();
    ctx.roundRect(30, 12, 10, 12, 4);
    ctx.fill();
    ctx.stroke();

    // Torso: Duolingo Green Shirt + Blue Overall Bib
    ctx.fillStyle = '#58cc02';
    ctx.beginPath();
    ctx.roundRect(-15, -14, 32, 32, 12);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#1cb0f6';
    ctx.beginPath();
    ctx.roundRect(-10, -2, 24, 18, 6);
    ctx.fill();
    ctx.stroke();

    // Cute Chubby Head
    ctx.fillStyle = '#fde68a';
    ctx.beginPath();
    ctx.arc(2, -29, 17, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Rosy Cheek
    ctx.fillStyle = '#fb7185';
    ctx.beginPath();
    ctx.arc(9, -24, 3.8, 0, Math.PI * 2);
    ctx.fill();

    // Expressive Cartoon Eyes + Smile based on fishing phase!
    ctx.strokeStyle = '#2b2b2b';
    ctx.fillStyle = '#2b2b2b';
    ctx.lineWidth = 2;
    if (this.mode === 'reeling' || this.mode === 'biting') {
      // Determined squinting effort >_<
      ctx.beginPath();
      ctx.moveTo(6, -33);
      ctx.lineTo(11, -30);
      ctx.lineTo(6, -27);
      ctx.stroke();
    } else if (this.mode === 'open') {
      // Happy joyful ^ eye!
      ctx.beginPath();
      ctx.arc(9, -29, 3.5, Math.PI, 0);
      ctx.stroke();
    } else {
      ctx.beginPath();
      ctx.arc(9, -30, 2.5, 0, Math.PI * 2);
      ctx.fill();
    }

    // Mouth
    ctx.beginPath();
    if (this.mode === 'open') {
      ctx.fillStyle = '#ff4b4b';
      ctx.arc(10, -22, 4.5, 0, Math.PI);
      ctx.fill();
      ctx.stroke();
    } else {
      ctx.arc(10, -24, 4, 0.1, Math.PI * 0.78);
      ctx.stroke();
    }

    // Yellow Fisherman Hat + Green Hatband
    ctx.fillStyle = '#ffc800';
    ctx.beginPath();
    ctx.arc(1, -39, 16, Math.PI, 0);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#58cc02';
    ctx.fillRect(-13, -42, 28, 5);
    ctx.fillStyle = '#ffc800';
    ctx.beginPath();
    ctx.ellipse(2, -38, 22, 5.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Flexing Fishing Rod
    ctx.strokeStyle = '#92400e';
    ctx.lineWidth = 4.5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(14, -1);
    const localTipX = this.rodTipX - ax;
    const localTipY = this.rodTipY - ay;
    // Dynamic bend curve proportional to rodBend!
    const ctrlX = localTipX * 0.55;
    const ctrlY = localTipY - 18 + this.rodBend * 45;
    ctx.quadraticCurveTo(ctrlX, ctrlY, localTipX, localTipY);
    ctx.stroke();

    // Cute Hand Holding Rod
    ctx.fillStyle = '#fde68a';
    ctx.strokeStyle = '#2b2b2b';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(15, 0, 4.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.restore();
  }

  drawFishingLineAndBobber(ctx, waterY) {
    // Crisp Line from Rod Tip
    ctx.strokeStyle = '#4b4b4b';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(this.rodTipX, this.rodTipY);

    if (this.mode === 'reeling' || this.mode === 'open') {
      ctx.lineTo(this.chest.x, this.chest.y - 24 * this.chest.scale);
      ctx.stroke();
      return;
    }

    ctx.lineTo(this.bobberX, this.bobberY);
    ctx.stroke();

    // Underwater Line + Golden Hook
    if (this.bobberY >= waterY - 8) {
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.8)';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(this.bobberX, this.bobberY + 6);
      ctx.lineTo(this.hookX, this.hookY);
      ctx.stroke();

      ctx.strokeStyle = '#ffc800';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.arc(this.hookX - 4, this.hookY, 5.5, 0, Math.PI);
      ctx.stroke();
    }

    // Classic Red & White Bobber
    ctx.fillStyle = '#ff4b4b';
    ctx.beginPath();
    ctx.arc(this.bobberX, this.bobberY - 3, 7.5, Math.PI, 0);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(this.bobberX, this.bobberY - 3, 7.5, 0, Math.PI);
    ctx.fill();
    ctx.strokeStyle = '#2b2b2b';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.arc(this.bobberX, this.bobberY - 3, 7.5, 0, Math.PI * 2);
    ctx.stroke();

    // Ripples when biting
    if (this.mode === 'biting') {
      const rScale = ((this.elapsed * 2.8) % 1);
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.8)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(this.bobberX, waterY + 2, 12 + rScale * 30, 4 + rScale * 8, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
  }

  drawAmbientFish(ctx, f) {
    ctx.save();
    ctx.translate(f.x, f.y);
    ctx.scale(f.speed < 0 ? -f.size : f.size, f.size);

    // Tail
    ctx.fillStyle = f.fin;
    ctx.beginPath();
    ctx.moveTo(-12, 0);
    ctx.lineTo(-21, -8);
    ctx.lineTo(-21, 8);
    ctx.closePath();
    ctx.fill();

    // Top Fin
    ctx.beginPath();
    ctx.moveTo(-4, -8);
    ctx.lineTo(3, -14);
    ctx.lineTo(6, -7);
    ctx.closePath();
    ctx.fill();

    // Body
    ctx.fillStyle = f.fill;
    ctx.beginPath();
    ctx.ellipse(0, 0, 15, 9.5, 0, 0, Math.PI * 2);
    ctx.fill();

    // Cute White Eye
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(7, -2, 3, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#2b2b2b';
    ctx.beginPath();
    ctx.arc(8, -2, 1.4, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }

  // --- Detailed Golden Treasure Chest (Single Hero Catch!) ---
  drawTreasureChest(ctx, ch) {
    ctx.save();
    ctx.translate(ch.x, ch.y);
    ctx.rotate(ch.tilt);
    ctx.scale(ch.scale, ch.scale);

    // Radiant sunburst behind chest when lifted into sky or opened
    if (this.mode === 'reeling' || this.mode === 'open') {
      ctx.fillStyle = this.mode === 'open' ? 'rgba(255, 200, 0, 0.35)' : 'rgba(255, 255, 255, 0.45)';
      ctx.beginPath();
      ctx.arc(0, -4, this.mode === 'open' ? 54 : 38, 0, Math.PI * 2);
      ctx.fill();
    }

    const bw = 54;
    const bh = 24;

    // 1. Chest Base (Warm Wood + Gold Trim)
    ctx.fillStyle = '#b45309';
    ctx.strokeStyle = '#451a03';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.roundRect(-bw / 2, 0, bw, bh, [2, 2, 7, 7]);
    ctx.fill();
    ctx.stroke();

    // Gold Vertical Straps on Base
    ctx.fillStyle = '#ffc800';
    ctx.fillRect(-17, 1, 7, bh - 2);
    ctx.fillRect(10, 1, 7, bh - 2);

    // Glowing light pouring out from inside when lid opens!
    if (ch.lidOpen > 0.05) {
      ctx.fillStyle = '#fef08a';
      ctx.beginPath();
      ctx.moveTo(-bw / 2 + 4, 2);
      ctx.lineTo(-bw / 2 - 22 * ch.lidOpen, -38 * ch.lidOpen);
      ctx.lineTo(bw / 2 + 22 * ch.lidOpen, -38 * ch.lidOpen);
      ctx.lineTo(bw / 2 - 4, 2);
      ctx.closePath();
      ctx.fill();
    }

    // 2. Chest Rounded Lid (Tilts up when opened!)
    ctx.save();
    ctx.translate(0, 0);
    ctx.translate(-bw / 2, 0);
    ctx.rotate(-ch.lidOpen * 0.72);
    ctx.translate(bw / 2, 0);

    ctx.fillStyle = '#d97706';
    ctx.strokeStyle = '#451a03';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.roundRect(-bw / 2, -18, bw, 18, [12, 12, 2, 2]);
    ctx.fill();
    ctx.stroke();

    // Gold Straps on Lid
    ctx.fillStyle = '#ffc800';
    ctx.fillRect(-17, -17, 7, 16);
    ctx.fillRect(10, -17, 7, 16);

    // Center Emerald Lucky Clasp Lock
    ctx.fillStyle = '#ffc800';
    ctx.beginPath();
    ctx.roundRect(-8, -6, 16, 13, 4);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#58cc02';
    ctx.beginPath();
    ctx.arc(0, 0, 4, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore(); // Lid
    ctx.restore(); // Chest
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
    this.ambientFish = [];
    this.seaweeds = [];
    this.pebbles = [];
    this.bubbles = [];
    this.splashes = [];
    this.stars = [];
    window.removeEventListener('resize', this.resize);
  }
}

window.BackgroundParticleSystem = BackgroundParticleSystem;
window.ConfettiCannon = ConfettiCannon;
window.FishingDrawStage = FishingDrawStage;
