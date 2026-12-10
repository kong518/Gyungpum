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

// --- 3. Cute Storybook Fishing Draw Stage (물 안에서 번호를 꺼내는 낚시 추첨) ---
class FishingDrawStage {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d', { alpha: false });
    this.mode = 'idle'; // 'idle', 'casting', 'biting', 'reeling', 'showcase', 'finished'
    this.isRunning = false;
    this.paused = false;
    this.animationFrame = null;
    this.lastTime = 0;
    this.elapsed = 0;
    this.showcaseTimer = 0;
    this.showcaseDuration = 1.5;

    this.winners = [];
    this.ambientFish = [];
    this.bubbles = [];
    this.splashes = [];
    this.caughtCapsules = [];
    this.onFinish = null;

    this.capsuleColors = [
      { fill: '#58cc02', dark: '#46a302', text: '#ffffff' },
      { fill: '#ffc800', dark: '#e5a400', text: '#4b4b4b' },
      { fill: '#1cb0f6', dark: '#1899d6', text: '#ffffff' },
      { fill: '#ff9600', dark: '#d97706', text: '#ffffff' },
      { fill: '#ce82ff', dark: '#a855f7', text: '#ffffff' }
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
    this.waterY = Math.round(h * 0.42); // Upper sky & pier, lower vibrant pond

    // Pre-cache gradients so 0 allocations happen per frame
    const ctx = this.ctx;
    this.skyGrad = ctx.createLinearGradient(0, 0, 0, this.waterY);
    this.skyGrad.addColorStop(0, '#e0f4ff');
    this.skyGrad.addColorStop(1, '#ffffff');

    this.waterGrad = ctx.createLinearGradient(0, this.waterY, 0, h);
    this.waterGrad.addColorStop(0, '#38bdf8');
    this.waterGrad.addColorStop(0.35, '#1cb0f6');
    this.waterGrad.addColorStop(1, '#0284c7');
  }

  initScene(availableNumbers = [], previewCount = 1) {
    this.resize();
    this.mode = 'idle';
    this.elapsed = 0;
    this.showcaseTimer = 0;
    this.winners = [];
    this.bubbles = [];
    this.splashes = [];
    this.caughtCapsules = [];

    const w = this.canvas.width;
    const h = this.canvas.height;
    const waterTop = this.waterY + 34;
    const waterBottom = h - 30;

    // Populate cute swimming fish & sample numbered prize capsules underwater
    // Sample evenly from availableNumbers (crypto-friendly sampling via random indices)
    this.ambientFish = [];
    const sampleCount = Math.min(10, Math.max(6, previewCount));
    for (let i = 0; i < sampleCount; i++) {
      const sampleNum = availableNumbers.length > 0
        ? availableNumbers[Math.floor((i + Math.random()) * availableNumbers.length / sampleCount) % availableNumbers.length]
        : (i * 15 + 7);
      const colorPair = this.capsuleColors[i % this.capsuleColors.length];
      this.ambientFish.push({
        num: sampleNum,
        x: w * 0.30 + ((i + 0.5) / sampleCount) * (w * 0.62),
        y: waterTop + ((i * 37) % Math.max(40, waterBottom - waterTop)),
        baseY: waterTop + ((i * 37) % Math.max(40, waterBottom - waterTop)),
        speed: (i % 2 === 0 ? 1 : -1) * (18 + (i % 4) * 8),
        color: colorPair.fill,
        dark: colorPair.dark,
        phase: i * 1.1
      });
    }

    // Hook & Bobber resting position in water
    this.rodTipX = 248;
    this.rodTipY = this.waterY - 96;
    this.bobberX = w * 0.56;
    this.bobberY = this.waterY + 2;
    this.hookX = this.bobberX;
    this.hookY = this.waterY + 95;

    this.stopLoop();
    this.render();
  }

  startFishing(winners, onFinish) {
    this.winners = [...winners];
    this.onFinish = onFinish;
    this.mode = 'casting';
    this.elapsed = 0;
    this.showcaseTimer = 0;
    this.bubbles = [];
    this.splashes = [];

    const w = this.canvas.width;
    const h = this.canvas.height;
    const count = this.winners.length;

    // Prepare the winning capsules deep inside the pond to be pulled UP into the sky!
    this.caughtCapsules = [];
    const cols = count === 1 ? 1 : count <= 4 ? count : Math.min(5, Math.ceil(count / (count <= 10 ? 2 : 4)));
    const rows = Math.ceil(count / cols);
    const areaLeft = w * 0.34;
    const areaRight = w * 0.90;
    const colStep = cols > 1 ? (areaRight - areaLeft) / (cols - 1) : 0;

    for (let i = 0; i < count; i++) {
      const col = i % cols;
      const row = Math.floor(i / cols);
      const pal = this.capsuleColors[i % this.capsuleColors.length];

      // Target display position proudly floating above the water in bright sky
      const finalX = cols === 1 ? w * 0.60 : areaLeft + col * colStep;
      const topSky = count <= 5 ? 78 : count <= 10 ? 64 : 46;
      const rowGap = count <= 10 ? 54 : 38;
      const finalY = topSky + row * rowGap;

      // Starting underwater position
      const startX = w * 0.56 + (Math.sin(i * 1.9) * 90);
      const startY = this.waterY + 75 + (row * 22);

      this.caughtCapsules.push({
        num: this.winners[i],
        pal: pal,
        x: startX,
        y: startY,
        startX: startX,
        startY: startY,
        finalX: finalX,
        finalY: finalY,
        radius: count === 1 ? 38 : count <= 5 ? 25 : count <= 10 ? 21 : 17,
        splashed: false
      });
    }

    this.rodTipX = 248;
    this.rodTipY = this.waterY - 96;
    this.bobberX = w * 0.56;
    this.bobberY = this.waterY + 2;
    this.hookX = this.bobberX;
    this.hookY = this.waterY + 110;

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

  spawnSplash(x, y, count = 10) {
    for (let i = 0; i < count; i++) {
      if (this.splashes.length >= 36) break;
      const angle = -Math.PI * 0.15 - Math.random() * Math.PI * 0.7;
      const spd = 70 + Math.random() * 140;
      this.splashes.push({
        x: x,
        y: y,
        vx: Math.cos(angle) * spd,
        vy: Math.sin(angle) * spd,
        r: 2.5 + Math.random() * 3.5,
        alpha: 1.0
      });
    }
  }

  spawnBubble(x, y) {
    if (this.bubbles.length >= 22) return;
    this.bubbles.push({
      x: x + (Math.random() - 0.5) * 40,
      y: y,
      vy: -(45 + Math.random() * 45),
      r: 3 + Math.random() * 4.5,
      alpha: 0.85
    });
  }

  update(dt) {
    this.elapsed += dt;
    const t = this.elapsed;
    const w = this.canvas.width;

    // Gentle swimming motion for ambient fish
    for (let i = 0; i < this.ambientFish.length; i++) {
      const f = this.ambientFish[i];
      f.x += f.speed * dt;
      f.phase += dt * 3.2;
      f.y = f.baseY + Math.sin(f.phase) * 5;
      if (f.x < w * 0.24) {
        f.x = w * 0.24;
        f.speed = Math.abs(f.speed);
      } else if (f.x > w * 0.94) {
        f.x = w * 0.94;
        f.speed = -Math.abs(f.speed);
      }
    }

    // --- Phase 1: Casting Line (0.0s ~ 0.6s) ---
    if (t < 0.6) {
      this.mode = 'casting';
      const p = t / 0.6;
      const easeOut = 1 - (1 - p) * (1 - p);

      // Angler throws rod forward
      this.rodTipX = 215 + easeOut * 45;
      this.rodTipY = (this.waterY - 120) + easeOut * 28;

      const targetBobX = w * 0.58;
      this.bobberX = 240 + (targetBobX - 240) * easeOut;
      this.bobberY = (this.waterY - 85) + Math.sin(p * Math.PI) * -55 + (87 * p);
      this.hookX = this.bobberX;
      this.hookY = this.bobberY + 25 * p;

      if (p > 0.88 && this.splashes.length === 0) {
        this.spawnSplash(this.bobberX, this.waterY, 12);
      }
    }
    // --- Phase 2: Fish Bite & Underwater Gathering (0.6s ~ 2.1s) ---
    else if (t < 2.1) {
      this.mode = 'biting';
      const subT = t - 0.6;

      // Bobber dips sharply on bite!
      const dip = Math.sin(subT * 14) > 0.2 ? 9 : 0;
      this.bobberX = w * 0.58 + Math.sin(subT * 7) * 8;
      this.bobberY = this.waterY + 4 + dip;
      this.hookX = this.bobberX;
      this.hookY = this.waterY + 105 + Math.sin(subT * 8) * 10;

      // Rod tip vibrates excitedly!
      this.rodTipX = 258 + Math.sin(subT * 18) * 3;
      this.rodTipY = (this.waterY - 90) + dip * 0.9;

      if (Math.random() < 0.35) {
        this.spawnBubble(this.hookX, this.hookY);
      }
    }
    // --- Phase 3: Reeling & Pulling Number Capsules UP Out of the Water (2.1s ~ 3.4s) ---
    else if (t < 3.4) {
      this.mode = 'reeling';
      const p = Math.min(1, (t - 2.1) / 1.3);
      // Smooth spring ease-out lift!
      const lift = 1 - Math.pow(1 - p, 3);

      // Angler leans back pulling rod high!
      this.rodTipX = 258 - lift * 42;
      this.rodTipY = (this.waterY - 90) - lift * 38;

      this.bobberX = w * 0.58;
      this.bobberY = this.waterY - lift * 95;
      this.hookX = this.bobberX;
      this.hookY = (this.waterY + 100) - lift * 155;

      // Move all caught winning number capsules up from underwater into sky!
      for (let i = 0; i < this.caughtCapsules.length; i++) {
        const c = this.caughtCapsules[i];
        c.x = c.startX + (c.finalX - c.startX) * lift;
        c.y = c.startY + (c.finalY - c.startY) * lift;

        // Big water splash right as the capsules break the water surface!
        if (!c.splashed && c.y <= this.waterY) {
          c.splashed = true;
          this.spawnSplash(c.x, this.waterY, i === 0 ? 14 : 4);
        }
      }
    }
    // --- Phase 4: Cheerful Sky Showcase (~1.5s) ---
    else if (this.mode !== 'finished') {
      this.mode = 'showcase';
      this.showcaseTimer += dt;

      // Gentle float in sky
      for (let i = 0; i < this.caughtCapsules.length; i++) {
        const c = this.caughtCapsules[i];
        c.x = c.finalX;
        c.y = c.finalY + Math.sin(this.showcaseTimer * 4 + i * 0.6) * 2.5;
      }

      if (this.showcaseTimer >= this.showcaseDuration) {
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
      b.alpha -= dt * 0.6;
      if (b.y < this.waterY + 4 || b.alpha <= 0) {
        this.bubbles.splice(i, 1);
      }
    }

    // Update water splash droplets
    for (let i = this.splashes.length - 1; i >= 0; i--) {
      const s = this.splashes[i];
      s.x += s.vx * dt;
      s.y += s.vy * dt;
      s.vy += 420 * dt;
      s.alpha -= dt * 1.4;
      if (s.alpha <= 0 || s.y > this.waterY + 12) {
        this.splashes.splice(i, 1);
      }
    }
  }

  render() {
    const ctx = this.ctx;
    const w = this.canvas.width;
    const h = this.canvas.height;
    const waterY = this.waterY;

    // 1. Bright Sunny Sky Background
    ctx.fillStyle = this.skyGrad || '#e0f4ff';
    ctx.fillRect(0, 0, w, waterY);

    // Cheerful Storybook Sun & Fluffy Clouds
    this.drawSkyDecor(ctx, w);

    // 2. Vibrant Spark Blue Water Pond
    ctx.fillStyle = this.waterGrad || '#1cb0f6';
    ctx.fillRect(0, waterY, w, h - waterY);

    // Water Surface Wave Crest
    ctx.fillStyle = '#bae6fd';
    ctx.beginPath();
    ctx.moveTo(0, waterY);
    const waveOffset = this.elapsed * 3.5;
    for (let x = 0; x <= w; x += 28) {
      const wy = waterY + Math.sin(x * 0.03 + waveOffset) * 3.5;
      ctx.lineTo(x, wy);
    }
    ctx.lineTo(w, waterY + 10);
    ctx.lineTo(0, waterY + 10);
    ctx.closePath();
    ctx.fill();

    // 3. Ambient Swimming Fish & Underwater Numbered Capsules
    for (let i = 0; i < this.ambientFish.length; i++) {
      this.drawAmbientFish(ctx, this.ambientFish[i]);
    }

    // 4. Underwater Bubbles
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

    // 5. Wooden Pier & Grassy Shore on Left
    this.drawPierAndShore(ctx, waterY, h);

    // 6. Cute Storybook Angler Mascot ("낚시하는 사람")
    this.drawAngler(ctx, waterY);

    // 7. Fishing Line, Bent Rod & Bobber
    this.drawFishingLineAndBobber(ctx, waterY);

    // 8. Caught Number Capsules Pulled Out From Inside Water!
    if (this.mode === 'reeling' || this.mode === 'showcase' || this.mode === 'finished') {
      this.drawCaughtCapsules(ctx);
    }

    // 9. Splash Droplets
    ctx.fillStyle = '#e0f4ff';
    for (let i = 0; i < this.splashes.length; i++) {
      const s = this.splashes[i];
      ctx.globalAlpha = Math.max(0, s.alpha);
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1.0;
  }

  drawSkyDecor(ctx, w) {
    // Sunny circle
    ctx.fillStyle = '#ffc800';
    ctx.beginPath();
    ctx.arc(w - 75, 52, 26, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#ffb100';
    ctx.lineWidth = 3;
    ctx.stroke();

    // Fluffy White Storybook Clouds
    const drawCloud = (cx, cy, s) => {
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(cx, cy, 18 * s, 0, Math.PI * 2);
      ctx.arc(cx + 16 * s, cy - 6 * s, 20 * s, 0, Math.PI * 2);
      ctx.arc(cx + 34 * s, cy, 16 * s, 0, Math.PI * 2);
      ctx.fill();
    };
    drawCloud(w * 0.36, 52, 1.0);
    drawCloud(w * 0.68, 42, 0.85);
  }

  drawPierAndShore(ctx, waterY, h) {
    // Grass bank
    ctx.fillStyle = '#58cc02';
    ctx.beginPath();
    ctx.moveTo(0, waterY - 12);
    ctx.quadraticCurveTo(95, waterY - 22, 130, waterY + 8);
    ctx.lineTo(130, h);
    ctx.lineTo(0, h);
    ctx.closePath();
    ctx.fill();

    // Wooden Pier Support Posts in water
    ctx.fillStyle = '#92400e';
    ctx.strokeStyle = '#451a03';
    ctx.lineWidth = 2;
    ctx.fillRect(108, waterY - 10, 14, h - waterY);
    ctx.strokeRect(108, waterY - 10, 14, h - waterY);
    ctx.fillRect(188, waterY - 10, 14, h - waterY);
    ctx.strokeRect(188, waterY - 10, 14, h - waterY);

    // Pier Wooden Deck
    ctx.fillStyle = '#f59e0b';
    ctx.beginPath();
    ctx.roundRect(10, waterY - 18, 212, 18, 6);
    ctx.fill();
    ctx.strokeStyle = '#78350f';
    ctx.lineWidth = 2.5;
    ctx.stroke();
  }

  drawAngler(ctx, waterY) {
    ctx.save();
    const ax = 152;
    const ay = waterY - 46;

    // Slight lean back when reeling!
    const lean = this.mode === 'reeling' ? -0.18 : this.mode === 'casting' ? 0.14 : 0;
    ctx.translate(ax, ay);
    ctx.rotate(lean);

    // Cute Sitting Legs
    ctx.fillStyle = '#1cb0f6';
    ctx.strokeStyle = '#2b2b2b';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.roundRect(8, 12, 24, 11, 5);
    ctx.fill();
    ctx.stroke();

    // Rounded Torso (Duolingo Eager Green Shirt)
    ctx.fillStyle = '#58cc02';
    ctx.beginPath();
    ctx.roundRect(-14, -14, 30, 32, 12);
    ctx.fill();
    ctx.stroke();

    // Cute Chubby Head
    ctx.fillStyle = '#fde68a';
    ctx.beginPath();
    ctx.arc(2, -28, 16, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Rosy Cheek & Happy Eyes
    ctx.fillStyle = '#fb7185';
    ctx.beginPath();
    ctx.arc(8, -24, 3.5, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#2b2b2b';
    ctx.beginPath();
    ctx.arc(8, -30, 2.3, 0, Math.PI * 2);
    ctx.fill();

    // Happy Smile
    ctx.beginPath();
    ctx.arc(10, -24, 4, 0.1, Math.PI * 0.75);
    ctx.stroke();

    // Cute Yellow Fisherman Bucket Hat!
    ctx.fillStyle = '#ffc800';
    ctx.beginPath();
    ctx.arc(1, -38, 15, Math.PI, 0);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(2, -37, 21, 5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Fishing Rod Grip & Curved Rod toward rodTip
    ctx.strokeStyle = '#78350f';
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(14, -2);
    const localTipX = this.rodTipX - ax;
    const localTipY = this.rodTipY - ay;
    ctx.quadraticCurveTo(localTipX * 0.55, localTipY - 12, localTipX, localTipY);
    ctx.stroke();

    ctx.restore();
  }

  drawFishingLineAndBobber(ctx, waterY) {
    // Crisp Fishing Line
    ctx.strokeStyle = '#4b4b4b';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(this.rodTipX, this.rodTipY);

    if (this.mode === 'reeling' || this.mode === 'showcase') {
      const targetY = this.caughtCapsules.length > 0 ? this.caughtCapsules[0].y : this.bobberY;
      const targetX = this.caughtCapsules.length > 0 ? this.caughtCapsules[0].x : this.bobberX;
      ctx.lineTo(targetX, targetY);
      ctx.stroke();
      return;
    }

    ctx.lineTo(this.bobberX, this.bobberY);
    ctx.stroke();

    // Underwater line to hook
    if (this.bobberY >= waterY - 8) {
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.75)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(this.bobberX, this.bobberY + 6);
      ctx.lineTo(this.hookX, this.hookY);
      ctx.stroke();

      // Cute Golden Hook
      ctx.strokeStyle = '#ffc800';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(this.hookX - 4, this.hookY, 5, 0, Math.PI);
      ctx.stroke();
    }

    // Classic Red & White Bobber (찌)
    ctx.fillStyle = '#ff4b4b';
    ctx.beginPath();
    ctx.arc(this.bobberX, this.bobberY - 3, 7, Math.PI, 0);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(this.bobberX, this.bobberY - 3, 7, 0, Math.PI);
    ctx.fill();
    ctx.strokeStyle = '#2b2b2b';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(this.bobberX, this.bobberY - 3, 7, 0, Math.PI * 2);
    ctx.stroke();

    // Ripple rings on water surface when biting
    if (this.mode === 'biting') {
      const rScale = ((this.elapsed * 2.5) % 1);
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.75)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(this.bobberX, waterY + 2, 12 + rScale * 26, 4 + rScale * 7, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
  }

  drawAmbientFish(ctx, f) {
    ctx.save();
    ctx.translate(f.x, f.y);
    if (f.speed < 0) ctx.scale(-1, 1);

    // Cute Rounded Fish Silhouette + Tail
    ctx.fillStyle = f.color;
    ctx.globalAlpha = 0.88;
    ctx.beginPath();
    ctx.ellipse(0, 0, 14, 9, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(-12, 0);
    ctx.lineTo(-20, -7);
    ctx.lineTo(-20, 7);
    ctx.closePath();
    ctx.fill();

    // Eye
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(7, -2, 2.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#2b2b2b';
    ctx.beginPath();
    ctx.arc(8, -2, 1.2, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }

  drawCaughtCapsules(ctx) {
    const count = this.caughtCapsules.length;
    ctx.save();

    // Connect line branches lightly when multiple numbers are pulled up together
    if (count > 1 && this.mode === 'reeling') {
      ctx.strokeStyle = 'rgba(75, 75, 75, 0.35)';
      ctx.lineWidth = 1.4;
      for (let i = 1; i < count; i++) {
        ctx.beginPath();
        ctx.moveTo(this.caughtCapsules[0].x, this.caughtCapsules[0].y);
        ctx.lineTo(this.caughtCapsules[i].x, this.caughtCapsules[i].y);
        ctx.stroke();
      }
    }

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const fontSize = count === 1 ? 26 : count <= 5 ? 17 : count <= 10 ? 14 : 12;
    ctx.font = `900 ${fontSize}px "Outfit", "Nunito", "Pretendard", sans-serif`;

    for (let i = 0; i < count; i++) {
      const c = this.caughtCapsules[i];

      // Crisp sticker capsule pulled out of water!
      ctx.fillStyle = c.pal.fill;
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(c.x, c.y, c.radius, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Inner crisp circle border
      ctx.strokeStyle = c.pal.dark;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(c.x, c.y, c.radius - 2, 0, Math.PI * 2);
      ctx.stroke();

      // Number Text
      ctx.fillStyle = c.pal.text;
      ctx.fillText(`${c.num}`, c.x, c.y + 1);
    }

    ctx.restore();
  }

  destroy() {
    this.stopLoop();
    this.ambientFish = [];
    this.bubbles = [];
    this.splashes = [];
    this.caughtCapsules = [];
    window.removeEventListener('resize', this.resize);
  }
}

window.BackgroundParticleSystem = BackgroundParticleSystem;
window.ConfettiCannon = ConfettiCannon;
window.FishingDrawStage = FishingDrawStage;
