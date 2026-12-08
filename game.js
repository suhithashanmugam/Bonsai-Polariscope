/**
 * Bonsai Polariscope (G0648) — Initial Foundation
 * Genre: Adventure | Difficulty: Hard
 *
 * Modular 2D HTML5 Canvas foundation featuring a miniature Japanese bonsai
 * garden across stepped terraces, transparent crystal bridges, a player
 * placeholder, a basic rotating polariscope visual, and a synced HUD.
 */

(() => {
  "use strict";

  const LOGICAL_WIDTH = 1280;
  const LOGICAL_HEIGHT = 720;

  const PALETTE = Object.freeze({
    skyTop: "#13221b",
    skyMid: "#1e372b",
    skyHorizon: "#2f5241",
    sunGlow: "rgba(232, 201, 145, 0.22)",
    hillFar: "#1a3026",
    hillMid: "#223d30",
    waterTop: "#18332c",
    waterDeep: "#0e1f1a",
    waterShimmer: "rgba(143, 206, 184, 0.16)",

    stoneBase: "#535d58",
    stoneLight: "#76827b",
    stoneDark: "#343b37",
    mossTop: "#6f9960",
    mossHighlight: "#99bd7d",
    mossShadow: "#4a6c40",

    trunkDark: "#4b3629",
    trunkLight: "#725542",
    potCeramic: "#2f4a48",
    potRim: "#8c694a",

    foliagePine: ["#33593f", "#4b7952", "#729f6c"],
    foliageSakura: ["#b5676c", "#de8d90", "#f4c3be"],
    foliageMaple: ["#8e382e", "#bd563d", "#e38c52"],
    foliageJade: ["#2c5a4f", "#45826f", "#6fb399"],

    bamboo: "#6c9866",
    bambooNode: "#456842",
    fern: "#5b8955",
    lotusPad: "#4f8362",
    lotusFlower: "#f0b4ae",

    bridgeGlass: "rgba(176, 232, 224, 0.24)",
    bridgeEdge: "rgba(218, 248, 242, 0.55)",
    bridgeMount: "#7a5e44",

    playerCloak: "#3f634f",
    playerAccent: "#d99f5e",
    playerHat: "#c7a36b",
    playerHatShadow: "#8d6e43",

    lensRim: "#d4a664",
    lensRimDark: "#7d5b2f",
    lensTint: "rgba(116, 214, 194, 0.12)",
    stressColors: ["#6be4d2", "#a5e67a", "#f2c66d", "#e87ea1"],
  });

  // All 5 adventure levels for the Level Selection grid & gameplay launch
  const LEVELS = Object.freeze([
    {
      id: 1,
      name: "Dawn Moss Terrace",
      spans: "3 Crystal Spans",
      swatch: "#7fa872",
      skyTop: "#13221b",
      skyMid: "#1e372b",
      skyHorizon: "#2f5241",
      sunGlow: "rgba(232, 201, 145, 0.22)",
      initialAngle: 0.42,
    },
    {
      id: 2,
      name: "Sakura Breeze Arch",
      spans: "3 Crystal Spans",
      swatch: "#e9a39b",
      skyTop: "#1a1f28",
      skyMid: "#29333c",
      skyHorizon: "#464952",
      sunGlow: "rgba(238, 179, 173, 0.25)",
      initialAngle: 1.05,
    },
    {
      id: 3,
      name: "Maple Cascade Basin",
      spans: "4 Crystal Spans",
      swatch: "#e38c52",
      skyTop: "#1e1a18",
      skyMid: "#362b24",
      skyHorizon: "#594333",
      sunGlow: "rgba(232, 165, 98, 0.26)",
      initialAngle: 1.82,
    },
    {
      id: 4,
      name: "Jade Lantern Cliff",
      spans: "4 Crystal Spans",
      swatch: "#6bc4a6",
      skyTop: "#0e2220",
      skyMid: "#183934",
      skyHorizon: "#28584e",
      sunGlow: "rgba(126, 224, 197, 0.24)",
      initialAngle: 2.48,
    },
    {
      id: 5,
      name: "Moonlit Sanctuary",
      spans: "5 Crystal Spans",
      swatch: "#dfb06d",
      skyTop: "#0c141d",
      skyMid: "#142433",
      skyHorizon: "#223b4a",
      sunGlow: "rgba(220, 228, 248, 0.22)",
      initialAngle: 3.14,
    },
  ]);

  // Stepped miniature garden terraces (left -> right progression)
  const TERRACES = [
    { id: "t1", x: 70, y: 470, width: 250, height: 185, mossArch: 10 },
    { id: "t2", x: 385, y: 420, width: 235, height: 235, mossArch: 9 },
    { id: "t3", x: 690, y: 365, width: 245, height: 290, mossArch: 10 },
    { id: "t4", x: 995, y: 315, width: 225, height: 340, mossArch: 9 },
  ];

  // Transparent crystal bridges spanning terrace gaps
  const BRIDGES = [
    {
      id: "b1",
      x1: 312,
      y1: 474,
      x2: 394,
      y2: 426,
      thickness: 14,
      stressPattern: [0.22, 0.48, 0.74],
    },
    {
      id: "b2",
      x1: 612,
      y1: 424,
      x2: 698,
      y2: 372,
      thickness: 14,
      stressPattern: [0.18, 0.39, 0.61, 0.84],
    },
    {
      id: "b3",
      x1: 926,
      y1: 369,
      x2: 1004,
      y2: 322,
      thickness: 14,
      stressPattern: [0.28, 0.56, 0.8],
    },
  ];

  // Multiple bonsai trees across terraces
  const BONSAI_TREES = [
    {
      x: 155,
      y: 470,
      scale: 1.0,
      palette: PALETTE.foliagePine,
      potColor: PALETTE.potCeramic,
      trunkPoints: [0, 0, -14, -44, 18, -76, -6, -112],
      pads: [
        { x: -34, y: -64, rx: 38, ry: 16 },
        { x: 24, y: -84, rx: 34, ry: 15 },
        { x: -4, y: -116, rx: 44, ry: 19 },
      ],
    },
    {
      x: 508,
      y: 420,
      scale: 0.94,
      palette: PALETTE.foliageSakura,
      potColor: "#46393b",
      trunkPoints: [0, 0, 22, -36, -16, -72, 16, -104],
      pads: [
        { x: -30, y: -68, rx: 35, ry: 16 },
        { x: 30, y: -88, rx: 38, ry: 17 },
        { x: 6, y: -112, rx: 42, ry: 18 },
      ],
    },
    {
      x: 816,
      y: 365,
      scale: 0.98,
      palette: PALETTE.foliageMaple,
      potColor: "#33544e",
      trunkPoints: [0, 0, -18, -40, 14, -74, 24, -108],
      pads: [
        { x: -24, y: -74, rx: 34, ry: 15 },
        { x: 34, y: -92, rx: 36, ry: 16 },
        { x: 10, y: -118, rx: 45, ry: 19 },
      ],
    },
    {
      x: 1120,
      y: 315,
      scale: 1.06,
      palette: PALETTE.foliageJade,
      potColor: null, // Rooted directly into terrace rock
      trunkPoints: [0, 0, -24, -38, -8, -78, 22, -104],
      pads: [
        { x: -36, y: -58, rx: 34, ry: 15 },
        { x: -8, y: -86, rx: 36, ry: 16 },
        { x: 22, y: -110, rx: 46, ry: 20 },
      ],
    },
  ];

  // Stones & zen rock formations
  const STONES = [
    { x: 102, y: 472, rx: 24, ry: 13, stacked: false, mossy: true },
    { x: 268, y: 472, rx: 20, ry: 11, stacked: true, mossy: true },
    { x: 432, y: 422, rx: 22, ry: 12, stacked: false, mossy: true },
    { x: 582, y: 422, rx: 16, ry: 9, stacked: false, mossy: false },
    { x: 742, y: 367, rx: 24, ry: 13, stacked: true, mossy: true },
    { x: 1038, y: 317, rx: 26, ry: 14, stacked: false, mossy: true },
    { x: 345, y: 615, rx: 38, ry: 15, stacked: false, mossy: true },
    { x: 895, y: 625, rx: 44, ry: 16, stacked: true, mossy: true },
  ];

  // Decorative plants
  const DECORATIVE_PLANTS = [
    { kind: "bamboo", x: 92, y: 470, height: 118, stalks: 3 },
    { kind: "fern", x: 292, y: 472, scale: 1.0 },
    { kind: "fern", x: 410, y: 422, scale: 0.9 },
    { kind: "bamboo", x: 904, y: 365, height: 102, stalks: 2 },
    { kind: "fern", x: 1018, y: 317, scale: 0.95 },
    { kind: "lotus", x: 220, y: 632, scale: 1.0, hasFlower: true },
    { kind: "lotus", x: 540, y: 646, scale: 0.92, hasFlower: false },
    { kind: "lotus", x: 748, y: 636, scale: 1.08, hasFlower: true },
  ];

  /** Syncs the top HUD bar without duplicating DOM updates. */
  class HUDController {
    constructor() {
      this.levelEl = document.getElementById("hud-level");
      this.scoreEl = document.getElementById("hud-score");
      this.progressTextEl = document.getElementById("hud-progress-text");
      this.progressFillEl = document.getElementById("hud-progress-fill");
    }

    render({ level, score, progress }) {
      const clampedProgress = Math.max(0, Math.min(100, Math.round(progress)));
      this.levelEl.textContent = String(level).padStart(2, "0");
      this.scoreEl.textContent = String(score).padStart(4, "0");
      this.progressTextEl.textContent = `${clampedProgress}%`;
      this.progressFillEl.style.width = `${clampedProgress}%`;
    }
  }

  /** Ambient drifting sakura petals & sunlit garden motes. */
  class AmbientParticles {
    constructor(count = 26) {
      this.particles = Array.from({ length: count }, (_, i) => ({
        x: Math.random() * LOGICAL_WIDTH,
        y: Math.random() * LOGICAL_HEIGHT,
        size: 2.2 + (i % 4) * 0.9,
        vx: 10 + (i % 5) * 4,
        vy: 8 + (i % 3) * 4,
        phase: i * 0.7,
        isPetal: i % 3 === 0,
      }));
    }

    update(dt) {
      for (const p of this.particles) {
        p.phase += dt * 1.4;
        p.x += (p.vx + Math.sin(p.phase) * 8) * dt;
        p.y += p.vy * dt;

        if (p.x > LOGICAL_WIDTH + 20) p.x = -20;
        if (p.y > LOGICAL_HEIGHT + 20) {
          p.y = -15;
          p.x = Math.random() * LOGICAL_WIDTH;
        }
      }
    }

    draw(ctx) {
      for (const p of this.particles) {
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(Math.sin(p.phase) * 0.6);
        if (p.isPetal) {
          ctx.fillStyle = "rgba(244, 195, 190, 0.72)";
          ctx.beginPath();
          ctx.ellipse(0, 0, p.size * 1.35, p.size * 0.72, 0, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.fillStyle = "rgba(232, 212, 162, 0.45)";
          ctx.beginPath();
          ctx.arc(0, 0, p.size * 0.55, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }
    }
  }

  /** Main Bonsai Polariscope foundation renderer & menu controller. */
  class BonsaiPolariscopeGame {
    constructor(canvas) {
      this.canvas = canvas;
      this.ctx = canvas.getContext("2d");
      this.hud = new HUDController();
      this.particles = new AmbientParticles(30);

      // DOM containers for Main Menu & How to Play modal
      this.shellEl = document.getElementById("game-shell");
      this.menuEl = document.getElementById("main-menu");
      this.levelGridEl = document.getElementById("level-grid");
      this.modalEl = document.getElementById("how-to-play-modal");

      // Initial foundation state (no full gameplay mechanics yet)
      this.state = {
        screen: "menu",
        level: 1,
        score: 0,
        progress: 0,
        time: 0,
      };

      // Player placeholder positioned on Terrace 1
      this.player = {
        x: 222,
        y: 470,
      };

      // Basic polariscope visual element centered over the middle bridge
      this.polariscope = {
        x: 655,
        y: 398,
        targetX: 655,
        targetY: 398,
        radius: 74,
        angle: LEVELS[0].initialAngle,
        pointerActive: false,
      };

      this.viewport = {
        width: LOGICAL_WIDTH,
        height: LOGICAL_HEIGHT,
        scale: 1,
        offsetX: 0,
        offsetY: 0,
        dpr: 1,
      };

      this.lastTimestamp = 0;
      this.buildLevelCards();
      this.bindEvents();
      this.resize();
      this.hud.render(this.state);
      requestAnimationFrame((ts) => this.loop(ts));
    }

    getActiveLevelConfig() {
      return LEVELS.find((lvl) => lvl.id === this.state.level) || LEVELS[0];
    }

    buildLevelCards() {
      if (!this.levelGridEl) return;
      this.levelGridEl.replaceChildren();

      for (const level of LEVELS) {
        const card = document.createElement("button");
        card.type = "button";
        card.className = "level-card";
        card.setAttribute("role", "listitem");
        card.setAttribute("aria-label", `Start Level ${level.id}: ${level.name}`);
        card.innerHTML = `
          <div class="level-card-top">
            <span class="level-num">LVL ${String(level.id).padStart(2, "0")}</span>
            <span class="level-swatch" style="background:${level.swatch}" aria-hidden="true"></span>
          </div>
          <span class="level-name">${level.name}</span>
          <span class="level-meta">${level.spans}</span>
        `;
        card.addEventListener("click", () => this.startLevel(level.id));
        this.levelGridEl.appendChild(card);
      }
    }

    startLevel(levelNumber) {
      const targetLevel = LEVELS.find((lvl) => lvl.id === levelNumber) || LEVELS[0];
      this.state.screen = "playing";
      this.state.level = targetLevel.id;
      this.state.score = 0;
      this.state.progress = 0;
      this.polariscope.angle = targetLevel.initialAngle;
      this.polariscope.pointerActive = false;

      this.closeHowToPlay();
      if (this.menuEl) this.menuEl.hidden = true;
      if (this.shellEl) this.shellEl.classList.remove("is-menu-open");

      this.hud.render(this.state);
      this.resize();
    }

    openMenu() {
      this.state.screen = "menu";
      this.closeHowToPlay();
      if (this.menuEl) this.menuEl.hidden = false;
      if (this.shellEl) this.shellEl.classList.add("is-menu-open");
      this.resize();
    }

    openHowToPlay() {
      if (this.modalEl) this.modalEl.hidden = false;
    }

    closeHowToPlay() {
      if (this.modalEl) this.modalEl.hidden = true;
    }

    bindEvents() {
      window.addEventListener("resize", () => this.resize());

      const startBtn = document.getElementById("btn-start-game");
      const howToBtn = document.getElementById("btn-how-to-play");
      const backMenuBtn = document.getElementById("btn-back-menu");
      const closeModalBtn = document.getElementById("btn-close-modal");
      const confirmModalBtn = document.getElementById("btn-modal-confirm");

      if (startBtn) startBtn.addEventListener("click", () => this.startLevel(1));
      if (howToBtn) howToBtn.addEventListener("click", () => this.openHowToPlay());
      if (backMenuBtn) backMenuBtn.addEventListener("click", () => this.openMenu());
      if (closeModalBtn) closeModalBtn.addEventListener("click", () => this.closeHowToPlay());
      if (confirmModalBtn) confirmModalBtn.addEventListener("click", () => this.closeHowToPlay());

      if (this.modalEl) {
        this.modalEl.addEventListener("click", (e) => {
          if (e.target === this.modalEl) this.closeHowToPlay();
        });
      }

      window.addEventListener("keydown", (e) => {
        if (e.key === "Escape" && this.modalEl && !this.modalEl.hidden) {
          this.closeHowToPlay();
        }
      });

      // Passive pointer preview so the polariscope visual responds gently to hover/touch
      const updatePointer = (clientX, clientY) => {
        if (this.state.screen !== "playing") return;
        const rect = this.canvas.getBoundingClientRect();
        const lx = ((clientX - rect.left) - this.viewport.offsetX) / this.viewport.scale;
        const ly = ((clientY - rect.top) - this.viewport.offsetY) / this.viewport.scale;
        this.polariscope.targetX = Math.max(90, Math.min(LOGICAL_WIDTH - 90, lx));
        this.polariscope.targetY = Math.max(90, Math.min(LOGICAL_HEIGHT - 90, ly));
        this.polariscope.pointerActive = true;
      };

      this.canvas.addEventListener("pointermove", (e) => updatePointer(e.clientX, e.clientY));
      this.canvas.addEventListener("pointerdown", (e) => updatePointer(e.clientX, e.clientY));
      this.canvas.addEventListener("pointerleave", () => {
        this.polariscope.pointerActive = false;
      });
    }

    resize() {
      const rect = this.canvas.parentElement.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const width = Math.max(1, Math.floor(rect.width));
      const height = Math.max(1, Math.floor(rect.height));

      this.canvas.width = Math.floor(width * dpr);
      this.canvas.height = Math.floor(height * dpr);

      const scale = Math.min(width / LOGICAL_WIDTH, height / LOGICAL_HEIGHT);
      this.viewport = {
        width,
        height,
        scale,
        offsetX: (width - LOGICAL_WIDTH * scale) * 0.5,
        offsetY: (height - LOGICAL_HEIGHT * scale) * 0.5,
        dpr,
      };
    }

    loop(timestamp) {
      const dt = this.lastTimestamp
        ? Math.min(0.05, (timestamp - this.lastTimestamp) / 1000)
        : 0.016;
      this.lastTimestamp = timestamp;

      this.update(dt);
      this.render();
      requestAnimationFrame((ts) => this.loop(ts));
    }

    update(dt) {
      this.state.time += dt;
      this.particles.update(dt);

      // Gentle polariscope ring rotation and smooth visual drift
      this.polariscope.angle = (this.polariscope.angle + dt * 0.45) % (Math.PI * 2);

      if (!this.polariscope.pointerActive) {
        this.polariscope.targetX = 655 + Math.sin(this.state.time * 0.55) * 42;
        this.polariscope.targetY = 398 + Math.cos(this.state.time * 0.7) * 14;
      }

      const ease = 1 - Math.exp(-dt * 6);
      this.polariscope.x += (this.polariscope.targetX - this.polariscope.x) * ease;
      this.polariscope.y += (this.polariscope.targetY - this.polariscope.y) * ease;
    }

    render() {
      const { ctx } = this;
      const { width, height, scale, offsetX, offsetY, dpr } = this.viewport;

      ctx.save();
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      // Full-viewport sky & water backdrop so mobile/ultrawide screens have zero black bars
      this.drawBackdrop(ctx, width, height);

      // Centered logical garden stage
      ctx.save();
      ctx.translate(offsetX, offsetY);
      ctx.scale(scale, scale);

      this.drawWaterRipples(ctx);
      this.drawMistLayer(ctx);
      this.drawDistantGardenLantern(ctx, 1082, 286);

      // Bridges behind/between terraces
      for (const bridge of BRIDGES) {
        this.drawCrystalBridge(ctx, bridge, false);
      }

      // Stepped stone & moss terraces
      for (const terrace of TERRACES) {
        this.drawTerrace(ctx, terrace);
      }

      // Stones & decorative foliage
      for (const stone of STONES) {
        this.drawStoneCluster(ctx, stone);
      }
      for (const plant of DECORATIVE_PLANTS) {
        this.drawDecorativePlant(ctx, plant);
      }

      // Multiple bonsai trees
      for (const tree of BONSAI_TREES) {
        this.drawBonsaiTree(ctx, tree);
      }

      // Player placeholder & drifting petals
      this.drawPlayerPlaceholder(ctx, this.player.x, this.player.y);
      this.particles.draw(ctx);

      // Basic polariscope optical lens visual revealing hidden bridge stress lines
      this.drawPolariscopeVisual(ctx, this.polariscope);

      ctx.restore();
      ctx.restore();
    }

    drawBackdrop(ctx, width, height) {
      const horizonY = height * 0.62;
      const levelTheme = this.getActiveLevelConfig();

      const skyGrad = ctx.createLinearGradient(0, 0, 0, horizonY);
      skyGrad.addColorStop(0, levelTheme.skyTop);
      skyGrad.addColorStop(0.58, levelTheme.skyMid);
      skyGrad.addColorStop(1, levelTheme.skyHorizon);
      ctx.fillStyle = skyGrad;
      ctx.fillRect(0, 0, width, horizonY + 4);

      // Soft morning sun / moon halo
      const sunX = width * 0.74;
      const sunY = height * 0.24;
      const sunRadius = Math.max(width, height) * 0.24;
      const sunGrad = ctx.createRadialGradient(sunX, sunY, 10, sunX, sunY, sunRadius);
      sunGrad.addColorStop(0, levelTheme.sunGlow);
      sunGrad.addColorStop(1, "rgba(232, 201, 145, 0)");
      ctx.fillStyle = sunGrad;
      ctx.fillRect(0, 0, width, horizonY);

      // Layered misty mountain silhouettes
      this.drawMountainLayer(ctx, width, horizonY, 0.2, PALETTE.hillFar, 0.0);
      this.drawMountainLayer(ctx, width, horizonY, 0.13, PALETTE.hillMid, 1.8);

      // Water basin fill
      const waterGrad = ctx.createLinearGradient(0, horizonY, 0, height);
      waterGrad.addColorStop(0, PALETTE.waterTop);
      waterGrad.addColorStop(1, PALETTE.waterDeep);
      ctx.fillStyle = waterGrad;
      ctx.fillRect(0, horizonY, width, height - horizonY);
    }

    drawMountainLayer(ctx, width, baseY, ampRatio, color, phase) {
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.moveTo(0, baseY + 12);
      const steps = 8;
      for (let i = 0; i <= steps; i++) {
        const x = (width / steps) * i;
        const h =
          Math.sin(i * 0.95 + phase) * (baseY * ampRatio * 0.55) +
          Math.cos(i * 0.5 + phase) * (baseY * ampRatio * 0.35);
        ctx.lineTo(x, baseY - Math.abs(h) - 18);
      }
      ctx.lineTo(width, baseY + 12);
      ctx.closePath();
      ctx.fill();
    }

    drawWaterRipples(ctx) {
      ctx.save();
      ctx.strokeStyle = PALETTE.waterShimmer;
      ctx.lineWidth = 1.5;
      const t = this.state.time;
      for (let i = 0; i < 9; i++) {
        const y = 555 + i * 17;
        const x = 140 + ((i * 137 + t * 14) % 980);
        const w = 54 + (i % 3) * 28;
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x + w, y);
        ctx.stroke();
      }
      ctx.restore();
    }

    drawMistLayer(ctx) {
      ctx.save();
      const t = this.state.time;
      for (let i = 0; i < 3; i++) {
        const cx = ((t * (12 + i * 4) + i * 420) % (LOGICAL_WIDTH + 360)) - 180;
        const cy = 440 + i * 52;
        const mistGrad = ctx.createRadialGradient(cx, cy, 12, cx, cy, 220);
        mistGrad.addColorStop(0, "rgba(182, 222, 206, 0.1)");
        mistGrad.addColorStop(1, "rgba(182, 222, 206, 0)");
        ctx.fillStyle = mistGrad;
        ctx.beginPath();
        ctx.ellipse(cx, cy, 220, 48, 0, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    drawTerrace(ctx, { x, y, width, height, mossArch }) {
      ctx.save();

      // Subtle water reflection below terrace
      ctx.fillStyle = "rgba(8, 17, 14, 0.34)";
      ctx.beginPath();
      ctx.roundRect(x + 8, y + height - 22, width - 16, 30, 10);
      ctx.fill();

      // Stone wall body
      const wallGrad = ctx.createLinearGradient(x, y, x, y + height);
      wallGrad.addColorStop(0, PALETTE.stoneLight);
      wallGrad.addColorStop(0.28, PALETTE.stoneBase);
      wallGrad.addColorStop(1, PALETTE.stoneDark);
      ctx.fillStyle = wallGrad;
      ctx.beginPath();
      ctx.roundRect(x, y + 6, width, height - 6, [12, 12, 4, 4]);
      ctx.fill();

      // Stone masonry courses
      ctx.strokeStyle = "rgba(23, 29, 26, 0.35)";
      ctx.lineWidth = 1.5;
      for (let rowY = y + 36; rowY < y + height - 18; rowY += 34) {
        ctx.beginPath();
        ctx.moveTo(x + 6, rowY);
        ctx.lineTo(x + width - 6, rowY);
        ctx.stroke();
      }

      // Thick mossy terrace cap
      const mossGrad = ctx.createLinearGradient(x, y - mossArch, x, y + 22);
      mossGrad.addColorStop(0, PALETTE.mossHighlight);
      mossGrad.addColorStop(0.55, PALETTE.mossTop);
      mossGrad.addColorStop(1, PALETTE.mossShadow);
      ctx.fillStyle = mossGrad;

      ctx.beginPath();
      ctx.moveTo(x - 4, y + 10);
      ctx.quadraticCurveTo(x + width * 0.5, y - mossArch, x + width + 4, y + 10);
      ctx.lineTo(x + width + 2, y + 22);
      ctx.quadraticCurveTo(x + width * 0.72, y + 28, x + width * 0.5, y + 20);
      ctx.quadraticCurveTo(x + width * 0.25, y + 28, x - 2, y + 21);
      ctx.closePath();
      ctx.fill();

      ctx.restore();
    }

    drawCrystalBridge(ctx, bridge, revealStress) {
      const { x1, y1, x2, y2, thickness, stressPattern } = bridge;
      const dx = x2 - x1;
      const dy = y2 - y1;
      const len = Math.hypot(dx, dy);
      const angle = Math.atan2(dy, dx);

      ctx.save();
      ctx.translate(x1, y1);
      ctx.rotate(angle);

      // Transparent crystal bridge body
      ctx.fillStyle = revealStress ? "rgba(176, 240, 232, 0.36)" : PALETTE.bridgeGlass;
      ctx.strokeStyle = revealStress ? "rgba(218, 255, 248, 0.85)" : PALETTE.bridgeEdge;
      ctx.lineWidth = 1.5;

      ctx.beginPath();
      ctx.roundRect(0, -thickness * 0.5, len, thickness, 4);
      ctx.fill();
      ctx.stroke();

      // Subtle anchor brackets on both terrace ends
      ctx.fillStyle = PALETTE.bridgeMount;
      ctx.fillRect(-3, -thickness * 0.65, 8, thickness * 1.3);
      ctx.fillRect(len - 5, -thickness * 0.65, 8, thickness * 1.3);

      // Stress lines: barely hinted normally, vivid photoelastic fringes inside polariscope
      stressPattern.forEach((ratio, idx) => {
        const sx = len * ratio;
        if (!revealStress) {
          ctx.strokeStyle = "rgba(215, 245, 240, 0.14)";
          ctx.lineWidth = 1;
        } else {
          const colorIdx = (idx + Math.floor(this.polariscope.angle * 2)) % PALETTE.stressColors.length;
          ctx.strokeStyle = PALETTE.stressColors[colorIdx];
          ctx.lineWidth = 2.4;
        }

        ctx.beginPath();
        ctx.moveTo(sx - 6, -thickness * 0.45);
        ctx.quadraticCurveTo(sx + 3, 0, sx - 4, thickness * 0.45);
        ctx.stroke();
      });

      ctx.restore();
    }

    drawBonsaiTree(ctx, { x, y, scale, palette, potColor, trunkPoints, pads }) {
      ctx.save();
      ctx.translate(x, y);
      ctx.scale(scale, scale);

      // Optional ceramic bonsai pot
      if (potColor) {
        ctx.fillStyle = potColor;
        ctx.beginPath();
        ctx.moveTo(-34, -22);
        ctx.lineTo(34, -22);
        ctx.lineTo(26, 2);
        ctx.lineTo(-26, 2);
        ctx.closePath();
        ctx.fill();

        ctx.fillStyle = PALETTE.potRim;
        ctx.fillRect(-36, -26, 72, 5);
      }

      // Gnarled bonsai trunk
      const [x0, y0, cx1, cy1, cx2, cy2, x1, y1] = trunkPoints;
      const baseY = potColor ? -24 : 2;
      ctx.lineCap = "round";
      ctx.strokeStyle = PALETTE.trunkDark;
      ctx.lineWidth = 15;
      ctx.beginPath();
      ctx.moveTo(x0, baseY + y0);
      ctx.bezierCurveTo(cx1, baseY + cy1, cx2, baseY + cy2, x1, baseY + y1);
      ctx.stroke();

      ctx.strokeStyle = PALETTE.trunkLight;
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(x0 - 2, baseY + y0);
      ctx.bezierCurveTo(cx1 - 2, baseY + cy1, cx2 - 2, baseY + cy2, x1 - 2, baseY + y1);
      ctx.stroke();

      // Secondary branches to foliage pads
      ctx.strokeStyle = PALETTE.trunkDark;
      ctx.lineWidth = 5;
      for (const pad of pads) {
        ctx.beginPath();
        ctx.moveTo(cx2 * 0.55, baseY + cy2 * 0.88);
        ctx.quadraticCurveTo(pad.x * 0.6, baseY + pad.y + 16, pad.x, baseY + pad.y);
        ctx.stroke();
      }

      // Layered organic foliage pads
      const sway = Math.sin(this.state.time * 1.1 + x * 0.02) * 1.6;
      for (const pad of pads) {
        this.drawFoliagePad(ctx, pad.x + sway, baseY + pad.y, pad.rx, pad.ry, palette);
      }

      ctx.restore();
    }

    drawFoliagePad(ctx, x, y, rx, ry, palette) {
      const [dark, mid, light] = palette;
      const layers = [
        { dx: 0, dy: 4, scale: 1.0, color: dark },
        { dx: -rx * 0.14, dy: 0, scale: 0.88, color: mid },
        { dx: rx * 0.16, dy: -3, scale: 0.72, color: light },
      ];

      for (const layer of layers) {
        ctx.fillStyle = layer.color;
        ctx.beginPath();
        ctx.ellipse(x + layer.dx, y + layer.dy, rx * layer.scale, ry * layer.scale, 0, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    drawStoneCluster(ctx, { x, y, rx, ry, stacked, mossy }) {
      ctx.save();
      ctx.translate(x, y);

      const drawRock = (ox, oy, rrx, rry, tint) => {
        ctx.fillStyle = tint;
        ctx.beginPath();
        ctx.ellipse(ox, oy, rrx, rry, 0, Math.PI, 0);
        ctx.lineTo(ox + rrx, oy + 4);
        ctx.lineTo(ox - rrx, oy + 4);
        ctx.closePath();
        ctx.fill();
      };

      drawRock(0, 0, rx, ry, PALETTE.stoneBase);
      drawRock(-rx * 0.18, -1, rx * 0.65, ry * 0.72, PALETTE.stoneLight);

      if (mossy) {
        ctx.fillStyle = PALETTE.mossTop;
        ctx.beginPath();
        ctx.ellipse(-rx * 0.15, -ry * 0.65, rx * 0.56, ry * 0.28, -0.1, 0, Math.PI * 2);
        ctx.fill();
      }

      if (stacked) {
        drawRock(2, -ry - 2, rx * 0.58, ry * 0.65, PALETTE.stoneLight);
        drawRock(0, -ry * 1.85, rx * 0.34, ry * 0.44, PALETTE.stoneBase);
      }

      ctx.restore();
    }

    drawDecorativePlant(ctx, plant) {
      ctx.save();
      ctx.translate(plant.x, plant.y);

      if (plant.kind === "bamboo") {
        const sway = Math.sin(this.state.time * 1.3 + plant.x * 0.03) * 3;
        for (let i = 0; i < plant.stalks; i++) {
          const sx = i * 9;
          const h = plant.height - i * 16;
          ctx.strokeStyle = PALETTE.bamboo;
          ctx.lineWidth = 4.2 - i * 0.5;
          ctx.beginPath();
          ctx.moveTo(sx, 0);
          ctx.quadraticCurveTo(sx + sway * 0.5, -h * 0.5, sx + sway, -h);
          ctx.stroke();

          ctx.strokeStyle = PALETTE.bambooNode;
          ctx.lineWidth = 1.5;
          for (let seg = 24; seg < h; seg += 24) {
            const t = seg / h;
            const nx = sx + sway * t * t;
            ctx.beginPath();
            ctx.moveTo(nx - 3, -seg);
            ctx.lineTo(nx + 3, -seg);
            ctx.stroke();
          }
        }
      } else if (plant.kind === "fern") {
        ctx.scale(plant.scale, plant.scale);
        ctx.strokeStyle = PALETTE.fern;
        ctx.lineWidth = 2.4;
        for (let i = -2; i <= 2; i++) {
          ctx.beginPath();
          ctx.moveTo(0, 0);
          ctx.quadraticCurveTo(i * 8, -18, i * 15, -14 - Math.abs(i) * 2);
          ctx.stroke();
        }
      } else if (plant.kind === "lotus") {
        ctx.scale(plant.scale, plant.scale);
        ctx.fillStyle = PALETTE.lotusPad;
        ctx.beginPath();
        ctx.ellipse(0, 0, 26, 9, 0, 0.2, Math.PI * 1.9);
        ctx.lineTo(0, 0);
        ctx.closePath();
        ctx.fill();

        if (plant.hasFlower) {
          ctx.fillStyle = PALETTE.lotusFlower;
          for (let a = -1; a <= 1; a++) {
            ctx.beginPath();
            ctx.ellipse(a * 5, -6, 5, 9, a * 0.35, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      }

      ctx.restore();
    }

    drawDistantGardenLantern(ctx, x, y) {
      ctx.save();
      ctx.translate(x, y);
      ctx.fillStyle = PALETTE.stoneDark;
      ctx.fillRect(-5, 0, 10, 28);
      ctx.fillStyle = PALETTE.stoneLight;
      ctx.fillRect(-10, -14, 20, 14);

      const pulse = 0.72 + Math.sin(this.state.time * 2.4) * 0.16;
      ctx.fillStyle = `rgba(245, 202, 120, ${pulse})`;
      ctx.fillRect(-4, -10, 8, 8);

      ctx.fillStyle = PALETTE.stoneBase;
      ctx.beginPath();
      ctx.moveTo(-15, -14);
      ctx.lineTo(0, -26);
      ctx.lineTo(15, -14);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }

    drawPlayerPlaceholder(ctx, x, y) {
      const bob = Math.sin(this.state.time * 2.2) * 2.2;
      ctx.save();
      ctx.translate(x, y + bob);

      // Ground shadow
      ctx.fillStyle = "rgba(10, 20, 14, 0.35)";
      ctx.beginPath();
      ctx.ellipse(0, 2 - bob, 14, 4.5, 0, 0, Math.PI * 2);
      ctx.fill();

      // Cloak silhouette
      ctx.fillStyle = PALETTE.playerCloak;
      ctx.beginPath();
      ctx.moveTo(-11, 0);
      ctx.quadraticCurveTo(-9, -24, 0, -30);
      ctx.quadraticCurveTo(9, -24, 11, 0);
      ctx.closePath();
      ctx.fill();

      // Warm sash / lantern accent
      ctx.fillStyle = PALETTE.playerAccent;
      ctx.fillRect(-7, -14, 14, 4);

      // Head & woven kasa hat
      ctx.fillStyle = "#e8dcc8";
      ctx.beginPath();
      ctx.arc(0, -34, 6.5, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = PALETTE.playerHatShadow;
      ctx.beginPath();
      ctx.ellipse(0, -37, 17, 4.5, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = PALETTE.playerHat;
      ctx.beginPath();
      ctx.moveTo(-17, -37);
      ctx.lineTo(0, -47);
      ctx.lineTo(17, -37);
      ctx.closePath();
      ctx.fill();

      ctx.restore();
    }

    drawPolariscopeVisual(ctx, lens) {
      const { x, y, radius, angle } = lens;

      // Clipped interior view revealing photoelastic stress lines on any bridge inside the lens
      ctx.save();
      ctx.beginPath();
      ctx.arc(x, y, radius - 4, 0, Math.PI * 2);
      ctx.clip();

      ctx.fillStyle = PALETTE.lensTint;
      ctx.fillRect(x - radius, y - radius, radius * 2, radius * 2);

      for (const bridge of BRIDGES) {
        this.drawCrystalBridge(ctx, bridge, true);
      }

      // Polarization grid lines rotating inside the lens
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(angle);
      ctx.strokeStyle = "rgba(180, 245, 232, 0.22)";
      ctx.lineWidth = 1;
      for (let offset = -radius; offset <= radius; offset += 16) {
        ctx.beginPath();
        ctx.moveTo(offset, -radius);
        ctx.lineTo(offset, radius);
        ctx.stroke();
      }
      ctx.restore();
      ctx.restore();

      // Brass polariscope outer ring, degree ticks & optical handle
      ctx.save();
      ctx.translate(x, y);

      ctx.strokeStyle = PALETTE.lensRimDark;
      ctx.lineWidth = 8;
      ctx.beginPath();
      ctx.arc(0, 0, radius, 0, Math.PI * 2);
      ctx.stroke();

      ctx.strokeStyle = PALETTE.lensRim;
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.arc(0, 0, radius, 0, Math.PI * 2);
      ctx.stroke();

      // Rotating dial notches
      ctx.save();
      ctx.rotate(angle);
      ctx.strokeStyle = "#f4efe4";
      ctx.lineWidth = 2;
      for (let i = 0; i < 8; i++) {
        const a = (Math.PI / 4) * i;
        const inner = i % 2 === 0 ? radius - 9 : radius - 5;
        ctx.beginPath();
        ctx.moveTo(Math.cos(a) * inner, Math.sin(a) * inner);
        ctx.lineTo(Math.cos(a) * (radius + 2), Math.sin(a) * (radius + 2));
        ctx.stroke();
      }
      ctx.restore();

      // Angle badge below the polariscope ring
      const degrees = Math.round(((angle * 180) / Math.PI) % 360);
      ctx.fillStyle = "rgba(19, 32, 25, 0.85)";
      ctx.strokeStyle = "rgba(212, 166, 100, 0.55)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.roundRect(-30, radius + 8, 60, 20, 6);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = "#f4efe4";
      ctx.font = "600 11px 'Segoe UI', sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(`θ ${String(degrees).padStart(3, "0")}°`, 0, radius + 18.5);

      ctx.restore();
    }
  }

  window.addEventListener("DOMContentLoaded", () => {
    const canvas = document.getElementById("game-canvas");
    if (canvas) {
      new BonsaiPolariscopeGame(canvas);
    }
  });
})();
