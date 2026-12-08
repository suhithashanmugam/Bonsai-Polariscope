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
    hillFar: "#172b22",
    hillMid: "#1f382c",
    hillNear: "#264436",
    waterTop: "#18332c",
    waterDeep: "#0d1d18",
    waterShimmer: "rgba(156, 214, 194, 0.2)",

    stoneBase: "#535d58",
    stoneLight: "#79857e",
    stoneDark: "#313834",
    pathStone: "#69736d",
    pathStoneEdge: "#444c47",
    mossTop: "#6f9960",
    mossHighlight: "#99bd7d",
    mossShadow: "#4a6c40",

    trunkDark: "#463125",
    trunkMid: "#5d4334",
    trunkLight: "#7c5d49",
    potCeramic: "#2f4a48",
    potRim: "#8c694a",

    foliagePine: ["#2c4f37", "#46754e", "#6f9d69"],
    foliageSakura: ["#ad5f66", "#dc898e", "#f6c8c3"],
    foliageMaple: ["#863329", "#b95038", "#e58d50"],
    foliageJade: ["#285348", "#3f7d6b", "#6cb096"],

    bamboo: "#6c9866",
    bambooNode: "#456842",
    bambooLeaf: "#85b278",
    fern: "#5b8955",
    fernLight: "#7ca86e",
    lotusPad: "#4f8362",
    lotusPadHighlight: "#6fa37f",
    lotusFlower: "#f2b8b2",
    flowerBlossom: ["#e9a39b", "#f3d285", "#9ec9b8"],

    koiWarm: "#d97548",
    koiIvory: "#efe3ce",

    bridgeGlass: "rgba(176, 232, 224, 0.24)",
    bridgeEdge: "rgba(218, 248, 242, 0.58)",
    bridgeMount: "#7a5e44",

    playerCloak: "#3f634f",
    playerCloakLight: "#59896e",
    playerTunic: "#e9e0cd",
    playerAccent: "#d99f5e",
    playerRibbon: "#cf685e",
    playerSatchel: "#6b4730",
    playerBoots: "#392920",
    playerHat: "#d6b072",
    playerHatShadow: "#967342",
    playerSkin: "#f0d8be",
    playerLens: "#6bc4a6",
    playerOutline: "rgba(17, 30, 23, 0.78)",

    lensRim: "#d4a664",
    lensRimDark: "#7d5b2f",
    lensBronze: "#59432b",
    lensCedar: "#7a5136",
    lensTint: "rgba(116, 214, 194, 0.12)",
    lensCyan: "#4be8e0",
    lensBlue: "#5ca2ff",
    lensViolet: "#a978ff",
    stressColors: ["#6be4d2", "#a5e67a", "#f2c66d", "#e87ea1"],
  });

  // Three cycling color-coded barrier phases (Red -> Amber -> Cyan)
  const BARRIER_PHASES = Object.freeze([
    { id: "red", label: "Red", glyph: "◆", rgb: [235, 92, 92], hex: "#eb5c5c", softHex: "#ffb8b8" },
    { id: "amber", label: "Amber", glyph: "◈", rgb: [240, 182, 82], hex: "#f0b652", softHex: "#ffe2a8" },
    { id: "cyan", label: "Cyan", glyph: "◇", rgb: [75, 232, 224], hex: "#4be8e0", softHex: "#b8f9f5" },
  ]);

  function getBarrierPhaseSpec(phaseId) {
    return BARRIER_PHASES.find((p) => p.id === phaseId) || BARRIER_PHASES[0];
  }

  // Interactive one-step-at-a-time beginner tutorial for Level 1 (Zen Garden)
  const LEVEL1_TUTORIAL_STEPS = Object.freeze([
    {
      title: "Welcome to Zen Garden!",
      text: "Explore this peaceful bonsai terrace. Reveal hidden stress lines inside the transparent bridge, unlock its barrier, and reach the Zen Sanctuary.",
      cta: "Continue →",
    },
    {
      title: "Movement with WASD & Arrow Keys",
      text: "Move using W / S or ↑ / ↓ keys (or click/tap a terrace). Press Tab or the Mode button to let A / D and ← / → walk horizontally too.",
      cta: "Continue →",
    },
    {
      title: "Rotating the Polariscope",
      text: "Rotate the optical filters using A / D or ← / → (in Filter mode), Q / E, your Mouse Wheel, or by dragging the polariscope lens.",
      cta: "Continue →",
    },
    {
      title: "Identify & Activate Stress Lines",
      text: "Aim the lens over the glass bridge and rotate toward 045° until all 3 hidden stress lines glow bright jade. When Barrier matches Cyan, press Space or tap the bridge to unlock it.",
      cta: "Continue →",
    },
    {
      title: "Cross the Activated Bridge",
      text: "Once the transparent bridge glows emerald, cross it using WASD, Arrow keys, or click/tap to reach the Zen Sanctuary on Terrace 2!",
      cta: "Got It",
    },
  ]);

  // All 5 adventure levels with tailored tolerances, barrier phase speeds & stress puzzles
  const LEVELS = Object.freeze([
    {
      id: 1,
      name: "Zen Garden",
      spans: "1 Crystal Bridge · 3 Stress Lines",
      swatch: "#7fa872",
      skyTop: "#13221b",
      skyMid: "#1e372b",
      skyHorizon: "#2f5241",
      sunGlow: "rgba(232, 201, 145, 0.24)",
      terraceCount: 2,
      initialAngle: 0.14,
      toleranceDeg: 18,
      phaseDuration: 5.2,
      goal: { x: 432, y: 424, radius: 22, label: "Zen Sanctuary" },
      bridgeConfigs: [
        { bridgeIndex: 0, shape: "straight", optimalDeg: 45, requiredPhase: "cyan", stressRatios: [0.24, 0.5, 0.76] },
      ],
    },
    {
      id: 2,
      name: "Colorful Canopy",
      spans: "3 Spans · 3 Nodes · Hazards",
      swatch: "#e58bb6",
      skyTop: "#1b1429",
      skyMid: "#342246",
      skyHorizon: "#5d3b54",
      sunGlow: "rgba(255, 198, 138, 0.28)",
      waterTop: "#20223d",
      waterDeep: "#101424",
      terraceCount: 4,
      initialAngle: 0.35,
      toleranceDeg: 13,
      phaseDuration: 3.4,
      goal: { x: 1175, y: 318, radius: 22, label: "Canopy Sanctuary" },
      treePalettes: [
        ["#8c621c", "#c99632", "#f6d365"],
        ["#8f3858", "#d4658c", "#f9b4cb"],
        ["#483675", "#7a5eb3", "#b89df2"],
        ["#7d2922", "#be4535", "#f2815e"],
      ],
      bridgeConfigs: [
        { bridgeIndex: 0, shape: "arched", optimalDeg: 58, requiredPhase: "red", stressRatios: [0.2, 0.5, 0.8] },
        { bridgeIndex: 1, shape: "scurve", optimalDeg: 118, requiredPhase: "amber", stressRatios: [0.18, 0.4, 0.62, 0.84] },
        { bridgeIndex: 2, shape: "faceted", optimalDeg: 164, requiredPhase: "cyan", stressRatios: [0.22, 0.52, 0.78] },
      ],
      nodeConfigs: [
        { bridgeIndex: 0, x: 266, y: 472, initialDeg: 18, optimalDeg: 120, label: "Canopy Node 1" },
        { bridgeIndex: 1, x: 426, y: 423, initialDeg: 148, optimalDeg: 64, label: "Canopy Node 2" },
        { bridgeIndex: 2, x: 874, y: 367, initialDeg: 35, optimalDeg: 142, label: "Canopy Node 3" },
      ],
      hazards: [
        {
          kind: "knot",
          pattern: "horizontal",
          terraceIndex: 1,
          baseX: 510,
          baseY: 424,
          rangeX: 58,
          rangeY: 0,
          speed: 0.95,
          phase: 0.2,
          radius: 10.5,
          safeSpot: { x: 408, y: 424 },
          label: "Horizontal Briar Knot",
        },
        {
          kind: "knot",
          pattern: "vertical",
          terraceIndex: 2,
          baseX: 796,
          baseY: 369,
          rangeX: 0,
          rangeY: 13,
          speed: 1.35,
          phase: 1.1,
          radius: 10.5,
          safeSpot: { x: 712, y: 370 },
          label: "Vertical Vine Knot",
        },
        {
          kind: "knot",
          pattern: "orbit",
          terraceIndex: 3,
          baseX: 1106,
          baseY: 319,
          rangeX: 34,
          rangeY: 9,
          speed: 1.3,
          phase: 2.6,
          radius: 10,
          pulseRange: 3.5,
          safeSpot: { x: 1018, y: 326 },
          label: "Orbiting Thorn Knot",
        },
      ],
    },
    {
      id: 3,
      name: "Crystal Terrace",
      spans: "3 Crystal Spans · 4 Connected Nodes",
      swatch: "#5cc8e6",
      skyTop: "#0e1d28",
      skyMid: "#193547",
      skyHorizon: "#2a5468",
      sunGlow: "rgba(138, 228, 248, 0.25)",
      waterTop: "#132938",
      waterDeep: "#09151e",
      terraceCount: 4,
      initialAngle: 0.95,
      toleranceDeg: 10,
      phaseDuration: 3.1,
      goal: { x: 1175, y: 318, radius: 22, label: "Crystal Sanctuary" },
      treePalettes: [
        ["#1c4f57", "#32838c", "#74d4d4"],
        ["#234b6b", "#407da6", "#87c4eb"],
        ["#2a5c54", "#469484", "#8ce0c8"],
        ["#214263", "#4979ad", "#9ccbf5"],
      ],
      bridgeConfigs: [
        { bridgeIndex: 0, shape: "faceted", optimalDeg: 142, requiredPhase: "amber", stressRatios: [0.16, 0.39, 0.62, 0.85] },
        { bridgeIndex: 1, shape: "arched", optimalDeg: 32, requiredPhase: "cyan", stressRatios: [0.16, 0.39, 0.62, 0.85] },
        { bridgeIndex: 2, shape: "scurve", optimalDeg: 108, requiredPhase: "red", stressRatios: [0.14, 0.32, 0.5, 0.68, 0.86] },
      ],
      nodeConfigs: [
        { bridgeIndex: 0, x: 264, y: 472, initialDeg: 38, optimalDeg: 142, label: "Crystal Node 1" },
        { bridgeIndex: 1, x: 422, y: 423, initialDeg: 120, optimalDeg: 78, label: "Relay Node 2A" },
        { bridgeIndex: 1, requiresNodeIndex: 1, x: 548, y: 428, initialDeg: 150, optimalDeg: 26, label: "Relay Node 2B" },
        { bridgeIndex: 2, x: 876, y: 367, initialDeg: 25, optimalDeg: 116, label: "Crystal Node 3" },
      ],
    },
    {
      id: 4,
      name: "Overgrowth Valley",
      spans: "3 Spans · 5 Briar Hazards · Fast Phases",
      swatch: "#6bc4a6",
      skyTop: "#0c1d13",
      skyMid: "#173422",
      skyHorizon: "#275035",
      sunGlow: "rgba(154, 232, 146, 0.24)",
      waterTop: "#122b1d",
      waterDeep: "#08140d",
      terraceCount: 4,
      initialAngle: 1.48,
      toleranceDeg: 10,
      phaseDuration: 2.25,
      goal: { x: 1175, y: 318, radius: 22, label: "Overgrowth Sanctuary" },
      treePalettes: [
        ["#1e4522", "#357438", "#6ec264"],
        ["#274d2b", "#458246", "#8ad177"],
        ["#24421d", "#4c7834", "#9ec95b"],
        ["#184231", "#2c7353", "#64c493"],
      ],
      bridgeConfigs: [
        { bridgeIndex: 0, shape: "arched", optimalDeg: 46, requiredPhase: "cyan", stressRatios: [0.18, 0.4, 0.62, 0.84] },
        { bridgeIndex: 1, shape: "scurve", optimalDeg: 106, requiredPhase: "red", stressRatios: [0.18, 0.4, 0.62, 0.84] },
        { bridgeIndex: 2, shape: "faceted", optimalDeg: 158, requiredPhase: "amber", stressRatios: [0.15, 0.33, 0.51, 0.69, 0.86] },
      ],
      nodeConfigs: [
        { bridgeIndex: 1, x: 426, y: 423, initialDeg: 15, optimalDeg: 92, label: "Vine Node 1" },
        { bridgeIndex: 2, x: 874, y: 367, initialDeg: 140, optimalDeg: 48, label: "Briar Node 2" },
      ],
      hazards: [
        {
          kind: "knot",
          pattern: "vertical",
          terraceIndex: 0,
          baseX: 256,
          baseY: 474,
          rangeX: 0,
          rangeY: 11,
          speed: 1.55,
          phase: 0.3,
          radius: 10,
          safeSpot: { x: 214, y: 479 },
          label: "Root Vine Knot",
        },
        {
          kind: "knot",
          pattern: "horizontal",
          terraceIndex: 1,
          baseX: 520,
          baseY: 429,
          rangeX: 46,
          rangeY: 0,
          speed: 1.25,
          phase: 0.9,
          radius: 10.5,
          safeSpot: { x: 422, y: 422 },
          label: "Thorn Creeper Knot",
        },
        {
          kind: "knot",
          pattern: "orbit",
          terraceIndex: 2,
          baseX: 742,
          baseY: 369,
          rangeX: 26,
          rangeY: 9,
          speed: 1.45,
          phase: 1.7,
          radius: 10,
          pulseRange: 2.5,
          safeSpot: { x: 706, y: 374 },
          label: "Canopy Weaver Knot",
        },
        {
          kind: "knot",
          pattern: "vertical",
          terraceIndex: 2,
          baseX: 856,
          baseY: 370,
          rangeX: 0,
          rangeY: 12,
          speed: 1.65,
          phase: 2.4,
          radius: 10.5,
          safeSpot: { x: 896, y: 376 },
          label: "Overgrowth Whip Knot",
        },
        {
          kind: "knot",
          pattern: "horizontal",
          terraceIndex: 3,
          baseX: 1108,
          baseY: 325,
          rangeX: 40,
          rangeY: 0,
          speed: 1.35,
          phase: 1.2,
          radius: 10,
          safeSpot: { x: 1020, y: 324 },
          label: "Valley Sentinel Knot",
        },
      ],
    },
    {
      id: 5,
      name: "Polariscope Master",
      spans: "All Mechanics · 4 Nodes · 5 Hazards · Master Puzzle",
      swatch: "#dfb06d",
      skyTop: "#0a101d",
      skyMid: "#17253d",
      skyHorizon: "#2c3f5f",
      sunGlow: "rgba(232, 224, 255, 0.28)",
      waterTop: "#101b2e",
      waterDeep: "#070c17",
      terraceCount: 4,
      initialAngle: 2.02,
      toleranceDeg: 8,
      phaseDuration: 2.05,
      goal: { x: 1175, y: 318, radius: 22, label: "Master Sanctuary" },
      treePalettes: [
        ["#52356b", "#8b5ba8", "#dcb6f5"],
        ["#1e5257", "#368a88", "#88e6d4"],
        ["#8a4752", "#c96f82", "#fac2cc"],
        ["#695022", "#b38939", "#f2d680"],
      ],
      bridgeConfigs: [
        { bridgeIndex: 0, shape: "scurve", optimalDeg: 22, requiredPhase: "red", stressRatios: [0.15, 0.33, 0.5, 0.67, 0.85] },
        { bridgeIndex: 1, shape: "faceted", optimalDeg: 88, requiredPhase: "cyan", stressRatios: [0.15, 0.33, 0.5, 0.67, 0.85] },
        { bridgeIndex: 2, shape: "arched", optimalDeg: 146, requiredPhase: "amber", stressRatios: [0.15, 0.33, 0.5, 0.67, 0.85] },
      ],
      nodeConfigs: [
        { bridgeIndex: 0, x: 266, y: 472, initialDeg: 112, optimalDeg: 28, label: "Master Node 1" },
        { bridgeIndex: 1, x: 424, y: 423, initialDeg: 15, optimalDeg: 136, label: "Master Node 2" },
        { bridgeIndex: 2, x: 734, y: 368, initialDeg: 148, optimalDeg: 62, label: "Apex Node 3A" },
        { bridgeIndex: 2, requiresNodeIndex: 2, x: 876, y: 367, initialDeg: 40, optimalDeg: 164, label: "Apex Node 3B" },
      ],
      hazards: [
        {
          kind: "knot",
          pattern: "horizontal",
          terraceIndex: 0,
          baseX: 228,
          baseY: 482,
          rangeX: 34,
          rangeY: 0,
          speed: 1.45,
          phase: 0.4,
          radius: 10,
          safeSpot: { x: 184, y: 480 },
          label: "Twilight Briar Knot",
        },
        {
          kind: "knot",
          pattern: "orbit",
          terraceIndex: 1,
          baseX: 504,
          baseY: 429,
          rangeX: 36,
          rangeY: 8,
          speed: 1.5,
          phase: 1.2,
          radius: 10,
          pulseRange: 2.5,
          safeSpot: { x: 416, y: 424 },
          label: "Prism Orbit Knot",
        },
        {
          kind: "knot",
          pattern: "vertical",
          terraceIndex: 2,
          baseX: 794,
          baseY: 370,
          rangeX: 0,
          rangeY: 13,
          speed: 1.7,
          phase: 2.0,
          radius: 10.5,
          safeSpot: { x: 716, y: 370 },
          label: "Sanctuary Gale Knot",
        },
        {
          kind: "knot",
          pattern: "pulse",
          terraceIndex: 3,
          baseX: 1044,
          baseY: 325,
          rangeX: 16,
          rangeY: 8,
          speed: 1.65,
          phase: 0.6,
          radius: 10,
          pulseRange: 3.0,
          safeSpot: { x: 1012, y: 322 },
          label: "Pulse Thorn Knot",
        },
        {
          kind: "knot",
          pattern: "horizontal",
          terraceIndex: 3,
          baseX: 1126,
          baseY: 328,
          rangeX: 32,
          rangeY: 0,
          speed: 1.55,
          phase: 2.8,
          radius: 10,
          safeSpot: { x: 1188, y: 324 },
          label: "Moonlit Guardian Knot",
        },
      ],
    },
  ]);

  // Stepped miniature garden terraces (left -> right progression)
  const TERRACES = [
    { id: "t1", x: 70, y: 470, width: 250, height: 185, mossArch: 10 },
    { id: "t2", x: 385, y: 420, width: 235, height: 235, mossArch: 9 },
    { id: "t3", x: 690, y: 365, width: 245, height: 290, mossArch: 10 },
    { id: "t4", x: 995, y: 315, width: 225, height: 340, mossArch: 9 },
  ];

  // Transparent glass bridges with distinct shapes & layouts across terraces
  const BRIDGES = [
    {
      id: "b1",
      shape: "arched",
      x1: 312,
      y1: 474,
      x2: 394,
      y2: 426,
      thickness: 16,
      archOffset: -12,
    },
    {
      id: "b2",
      shape: "scurve",
      x1: 612,
      y1: 424,
      x2: 698,
      y2: 372,
      thickness: 17,
      curveOffset: 8,
    },
    {
      id: "b3",
      shape: "faceted",
      x1: 926,
      y1: 369,
      x2: 1004,
      y2: 322,
      thickness: 16,
      archOffset: -9,
    },
  ];

  /**
   * Shared bridge geometry sampler used by rendering, stress-line placement,
   * click hit-testing, and collision detection (zero duplicate bridge math).
   */
  function sampleBridgeCenterline(bridge, t) {
    const clampedT = Math.max(0, Math.min(1, t));
    const baseX = bridge.x1 + (bridge.x2 - bridge.x1) * clampedT;
    const baseY = bridge.y1 + (bridge.y2 - bridge.y1) * clampedT;
    let offsetY = 0;
    let halfWidth = bridge.thickness * 0.5;

    if (bridge.shape === "arched") {
      offsetY = Math.sin(Math.PI * clampedT) * (bridge.archOffset || -12);
    } else if (bridge.shape === "scurve") {
      offsetY = Math.sin(Math.PI * 2 * clampedT) * (bridge.curveOffset || 8);
      // Graceful flared ends with slender central waist
      halfWidth += Math.cos(Math.PI * 2 * clampedT) * 1.8;
    } else if (bridge.shape === "faceted") {
      offsetY = Math.min(1, Math.sin(Math.PI * clampedT) * 1.4) * (bridge.archOffset || -9);
      // Subtle diamond prism widening at mid-span
      halfWidth += Math.sin(Math.PI * clampedT) * 2.2;
    }

    return { x: baseX, y: baseY + offsetY, halfWidth };
  }

  function findNearestPointOnBridge(bridge, px, py) {
    let best = { t: 0, x: bridge.x1, y: bridge.y1, dist: Infinity, halfWidth: bridge.thickness * 0.5 };
    const steps = 18;
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const pt = sampleBridgeCenterline(bridge, t);
      const d = Math.hypot(px - pt.x, py - pt.y);
      if (d < best.dist) {
        best = { t, x: pt.x, y: pt.y, dist: d, halfWidth: pt.halfWidth };
      }
    }
    return best;
  }

  // Multiple bonsai trees with natural asymmetric silhouettes across terraces
  const BONSAI_TREES = [
    {
      x: 156,
      y: 470,
      scale: 1.0,
      palette: PALETTE.foliagePine,
      potColor: PALETTE.potCeramic,
      trunkPoints: [0, 0, -18, -42, 20, -78, -6, -116],
      blossomSpecks: false,
      pads: [
        { x: -38, y: -64, rx: 38, ry: 16 },
        { x: 28, y: -84, rx: 34, ry: 15 },
        { x: -4, y: -118, rx: 46, ry: 19 },
        { x: 18, y: -102, rx: 24, ry: 12 },
      ],
    },
    {
      x: 508,
      y: 420,
      scale: 0.94,
      palette: PALETTE.foliageSakura,
      potColor: "#46393b",
      trunkPoints: [0, 0, 24, -36, -18, -74, 18, -108],
      blossomSpecks: true,
      pads: [
        { x: -32, y: -68, rx: 36, ry: 16 },
        { x: 32, y: -88, rx: 38, ry: 17 },
        { x: 6, y: -114, rx: 44, ry: 18 },
      ],
    },
    {
      x: 816,
      y: 365,
      scale: 0.98,
      palette: PALETTE.foliageMaple,
      potColor: "#33544e",
      trunkPoints: [0, 0, -20, -42, 16, -76, 24, -110],
      blossomSpecks: true,
      pads: [
        { x: -26, y: -74, rx: 35, ry: 15 },
        { x: 36, y: -92, rx: 37, ry: 16 },
        { x: 10, y: -120, rx: 46, ry: 19 },
      ],
    },
    {
      x: 1122,
      y: 315,
      scale: 1.06,
      palette: PALETTE.foliageJade,
      potColor: null, // Rooted directly into terrace rock
      trunkPoints: [0, 0, -26, -38, -8, -80, 22, -106],
      blossomSpecks: false,
      pads: [
        { x: -38, y: -58, rx: 35, ry: 15 },
        { x: -8, y: -88, rx: 36, ry: 16 },
        { x: 24, y: -112, rx: 48, ry: 20 },
      ],
    },
  ];

  // Small stone pathways winding across terraces & along the shallow pond edge
  const STONE_PATHWAYS = [
    { stones: [{ x: 215, y: 472, w: 22, h: 6 }, { x: 246, y: 472, w: 18, h: 5 }, { x: 278, y: 473, w: 20, h: 6 }] },
    { stones: [{ x: 406, y: 422, w: 18, h: 5 }, { x: 438, y: 422, w: 21, h: 6 }, { x: 562, y: 422, w: 20, h: 5 }, { x: 590, y: 423, w: 16, h: 5 }] },
    { stones: [{ x: 712, y: 367, w: 18, h: 5 }, { x: 744, y: 367, w: 22, h: 6 }, { x: 874, y: 367, w: 19, h: 5 }, { x: 904, y: 368, w: 17, h: 5 }] },
    { stones: [{ x: 1016, y: 317, w: 18, h: 5 }, { x: 1048, y: 317, w: 22, h: 6 }, { x: 1082, y: 318, w: 18, h: 5 }] },
    // Pond-edge stepping stones
    { stones: [{ x: 428, y: 635, w: 28, h: 9 }, { x: 468, y: 642, w: 24, h: 8 }, { x: 504, y: 637, w: 22, h: 8 }] },
  ];

  // Stones & zen rock formations
  const STONES = [
    { x: 102, y: 472, rx: 24, ry: 13, stacked: false, mossy: true },
    { x: 294, y: 472, rx: 18, ry: 10, stacked: true, mossy: true },
    { x: 462, y: 422, rx: 20, ry: 11, stacked: false, mossy: true },
    { x: 582, y: 422, rx: 15, ry: 8, stacked: false, mossy: false },
    { x: 766, y: 367, rx: 22, ry: 12, stacked: true, mossy: true },
    { x: 1064, y: 317, rx: 24, ry: 13, stacked: false, mossy: true },
    { x: 345, y: 615, rx: 38, ry: 15, stacked: false, mossy: true },
    { x: 642, y: 632, rx: 30, ry: 13, stacked: false, mossy: true },
    { x: 895, y: 625, rx: 44, ry: 16, stacked: true, mossy: true },
  ];

  // Decorative plants: bamboo, ferns, lotus, flowering clumps & moss tufts
  const DECORATIVE_PLANTS = [
    { kind: "bamboo", x: 88, y: 470, height: 122, stalks: 3 },
    { kind: "fern", x: 284, y: 472, scale: 1.0 },
    { kind: "flowers", x: 128, y: 471, scale: 0.95, colorIdx: 0 },
    { kind: "mossTuft", x: 202, y: 471, scale: 1.0 },
    { kind: "fern", x: 404, y: 422, scale: 0.9 },
    { kind: "flowers", x: 554, y: 421, scale: 0.9, colorIdx: 1 },
    { kind: "mossTuft", x: 478, y: 421, scale: 0.9 },
    { kind: "bamboo", x: 904, y: 365, height: 106, stalks: 2 },
    { kind: "flowers", x: 730, y: 366, scale: 0.95, colorIdx: 2 },
    { kind: "fern", x: 1018, y: 317, scale: 0.95 },
    { kind: "flowers", x: 1172, y: 316, scale: 1.0, colorIdx: 0 },
    { kind: "lotus", x: 220, y: 632, scale: 1.0, hasFlower: true },
    { kind: "lotus", x: 548, y: 646, scale: 0.92, hasFlower: false },
    { kind: "lotus", x: 752, y: 634, scale: 1.1, hasFlower: true },
    { kind: "lotus", x: 1020, y: 644, scale: 0.95, hasFlower: true },
  ];

  // Peaceful koi fish silhouettes gliding slowly in the pond
  const KOI_FISH = [
    { baseX: 290, baseY: 604, radiusX: 78, radiusY: 14, speed: 0.24, phase: 0.4, color: PALETTE.koiWarm },
    { baseX: 680, baseY: 612, radiusX: 92, radiusY: 16, speed: -0.2, phase: 2.3, color: PALETTE.koiIvory },
  ];

  /** Syncs the top HUD bar without duplicating DOM updates. */
  class HUDController {
    constructor() {
      this.levelEl = document.getElementById("hud-level");
      this.levelNameEl = document.getElementById("hud-level-name");
      this.scoreEl = document.getElementById("hud-score");
      this.livesEl = document.getElementById("hud-lives");
      this.livesCardEl = document.getElementById("hud-lives-card");
      this.angleEl = document.getElementById("hud-angle");
      this.angleCardEl = document.getElementById("hud-angle-card");
      this.stressEl = document.getElementById("hud-stress");
      this.stressCardEl = document.getElementById("hud-stress-card");
      this.bridgesEl = document.getElementById("hud-bridges");
      this.bridgesCardEl = document.getElementById("hud-bridges-card");
      this.bridgesFillEl = document.getElementById("hud-bridges-fill");
      this.nodesEl = document.getElementById("hud-nodes");
      this.nodesCardEl = document.getElementById("hud-nodes-card");
      this.nodesFillEl = document.getElementById("hud-nodes-fill");
      this.barrierEl = document.getElementById("hud-barrier");
      this.barrierCardEl = document.getElementById("hud-barrier-card");
      this.barrierFillEl = document.getElementById("hud-barrier-fill");
      this.progressTextEl = document.getElementById("hud-progress-text");
      this.progressFillEl = document.getElementById("hud-progress-fill");
    }

    render({
      level,
      levelName = "",
      score,
      attempts = 4,
      maxAttempts = 4,
      progress,
      angleDegrees = 0,
      isRotating = false,
      highlightedLines = 0,
      totalLines = 9,
      activatedBridges = 0,
      totalBridges = 3,
      activatedNodes = 0,
      totalNodes = 0,
      barrierPhaseId = "red",
      barrierPhaseLabel = "Red",
      barrierPhaseRatio = 1,
      barrierPhaseShift = false,
      alignmentState = "idle",
    }) {
      const clampedProgress = Math.max(0, Math.min(100, Math.round(progress)));
      this.levelEl.textContent = String(level).padStart(2, "0");
      if (this.levelNameEl) {
        this.levelNameEl.textContent = levelName;
      }
      this.scoreEl.textContent = String(score).padStart(4, "0");
      if (this.livesEl) {
        const clampedAttempts = Math.max(0, Math.min(maxAttempts, attempts));
        this.livesEl.textContent =
          "♥".repeat(clampedAttempts) + "♡".repeat(Math.max(0, maxAttempts - clampedAttempts));
      }
      if (this.livesCardEl) {
        this.livesCardEl.classList.toggle("is-low", attempts <= 1);
      }
      if (this.angleEl) {
        this.angleEl.textContent = `${String(angleDegrees).padStart(3, "0")}°`;
      }
      if (this.angleCardEl) {
        this.angleCardEl.classList.toggle("is-rotating", Boolean(isRotating));
        this.angleCardEl.classList.toggle("is-aligned", alignmentState === "aligned");
        this.angleCardEl.classList.toggle("is-misaligned", alignmentState === "misaligned");
      }
      if (this.stressEl) {
        this.stressEl.textContent = `${highlightedLines} / ${totalLines}`;
      }
      if (this.stressCardEl) {
        this.stressCardEl.classList.toggle("is-aligned", alignmentState === "aligned");
      }
      if (this.bridgesEl) {
        this.bridgesEl.textContent = `${activatedBridges} / ${totalBridges}`;
      }
      if (this.bridgesCardEl) {
        this.bridgesCardEl.classList.toggle(
          "is-aligned",
          totalBridges > 0 && activatedBridges === totalBridges
        );
      }
      if (this.bridgesFillEl) {
        const bridgePct = totalBridges > 0 ? Math.round((activatedBridges / totalBridges) * 100) : 0;
        this.bridgesFillEl.style.width = `${bridgePct}%`;
      }
      if (this.nodesCardEl) {
        this.nodesCardEl.hidden = totalNodes === 0;
        this.nodesCardEl.classList.toggle(
          "is-aligned",
          totalNodes > 0 && activatedNodes === totalNodes
        );
      }
      if (this.nodesEl) {
        this.nodesEl.textContent = `${activatedNodes} / ${totalNodes}`;
      }
      if (this.nodesFillEl) {
        const nodePct = totalNodes > 0 ? Math.round((activatedNodes / totalNodes) * 100) : 0;
        this.nodesFillEl.style.width = `${nodePct}%`;
      }
      if (this.barrierEl) {
        this.barrierEl.textContent = barrierPhaseLabel;
      }
      if (this.barrierCardEl) {
        this.barrierCardEl.dataset.phase = barrierPhaseId;
        this.barrierCardEl.classList.toggle("is-phase-shift", Boolean(barrierPhaseShift));
      }
      if (this.barrierFillEl) {
        const fillPct = Math.max(0, Math.min(100, Math.round(barrierPhaseRatio * 100)));
        this.barrierFillEl.style.width = `${fillPct}%`;
      }
      this.progressTextEl.textContent = `${clampedProgress}%`;
      this.progressFillEl.style.width = `${clampedProgress}%`;
    }
  }

  /**
   * Garden navigation & solid obstacle collision helper derived from scene geometry
   * (zero duplicate layout definitions). Bridges unlock only once activated.
   */
  class GardenCollision {
    constructor(terraces, bridgeStates, trees, stones, plants) {
      this.walkZones = terraces.map((t) => ({
        minX: t.x + 12,
        maxX: t.x + t.width - 10,
        minY: t.y - 12,
        maxY: t.y + 20,
      }));

      this.activeTerraceCount = this.walkZones.length;
      this.bridgeStates = bridgeStates;

      // Solid footprints for trees, terrace rocks, bamboo clumps, and terrace lantern
      this.obstacles = [];

      for (const tree of trees) {
        this.obstacles.push({
          x: tree.x,
          y: tree.y - 1,
          rx: tree.potColor ? 31 * tree.scale : 16 * tree.scale,
          ry: 6.5 * tree.scale,
          label: "Bonsai Tree",
        });
      }

      for (const stone of stones) {
        if (stone.y < 520) {
          this.obstacles.push({
            x: stone.x,
            y: stone.y - 2,
            rx: stone.rx * 0.82,
            ry: Math.max(4.5, stone.ry * 0.42),
            label: "Garden Rock",
          });
        }
      }

      for (const plant of plants) {
        if (plant.kind === "bamboo") {
          this.obstacles.push({
            x: plant.x + 7,
            y: plant.y - 1,
            rx: 12,
            ry: 5,
            label: "Bamboo Clump",
          });
        }
      }

      // Terrace 4 stone lantern base
      this.obstacles.push({ x: 1082, y: 313, rx: 10, ry: 5, label: "Stone Lantern" });
    }

    setBridgeStates(bridgeStates) {
      this.bridgeStates = bridgeStates;
    }

    setTerraceLimit(count) {
      this.activeTerraceCount = Math.max(1, Math.min(this.walkZones.length, count || this.walkZones.length));
    }

    isPointWalkable(x, y) {
      for (let i = 0; i < this.activeTerraceCount; i++) {
        const z = this.walkZones[i];
        if (x >= z.minX && x <= z.maxX && y >= z.minY && y <= z.maxY) {
          return true;
        }
      }
      for (const b of this.bridgeStates) {
        if (!b.activated) continue;
        const hit = findNearestPointOnBridge(b, x, y);
        if (hit.dist <= hit.halfWidth + 5) {
          return true;
        }
      }
      return false;
    }

    projectToNearestWalkable(x, y) {
      let bestX = x;
      let bestY = y;
      let bestDist = Infinity;

      for (let i = 0; i < this.activeTerraceCount; i++) {
        const z = this.walkZones[i];
        const cx = Math.max(z.minX, Math.min(z.maxX, x));
        const cy = Math.max(z.minY, Math.min(z.maxY, y));
        const d = Math.hypot(x - cx, y - cy);
        if (d < bestDist) {
          bestDist = d;
          bestX = cx;
          bestY = cy;
        }
      }

      for (const b of this.bridgeStates) {
        if (!b.activated) continue;
        const hit = findNearestPointOnBridge(b, x, y);
        if (hit.dist < bestDist) {
          bestDist = hit.dist;
          bestX = hit.x;
          bestY = hit.y;
        }
      }

      return { x: bestX, y: bestY, distance: bestDist };
    }

    isPointInsideObstacle(x, y, playerRx = 9, playerRy = 4.2) {
      for (const obs of this.obstacles) {
        const nx = (x - obs.x) / (obs.rx + playerRx);
        const ny = (y - obs.y) / (obs.ry + playerRy);
        if (Math.hypot(nx, ny) < 0.995) {
          return obs;
        }
      }
      return null;
    }

    resolveMovement(prevX, prevY, nextX, nextY) {
      // Clamp to overall logical garden frame first
      let rx = Math.max(40, Math.min(LOGICAL_WIDTH - 40, nextX));
      let ry = Math.max(260, Math.min(LOGICAL_HEIGHT - 40, nextY));
      let blockedWalkable = rx !== nextX || ry !== nextY;
      let hitObstacle = null;

      // Keep explorer inside walkable terraces & activated crystal bridges (inactive spans stay blocked)
      if (!this.isPointWalkable(rx, ry)) {
        blockedWalkable = true;
        const slideX = this.isPointWalkable(rx, prevY);
        const slideY = this.isPointWalkable(prevX, ry);

        if (slideX) {
          ry = prevY;
        } else if (slideY) {
          rx = prevX;
        } else {
          // Smoothly guide along diagonal bridge slopes when stepping sideways onto/along activated spans
          const projected = this.projectToNearestWalkable(rx, ry);
          if (projected.distance <= 14) {
            rx = projected.x;
            ry = projected.y;
          } else {
            rx = prevX;
            ry = prevY;
          }
        }
      }

      // Resolve solid obstacle collisions (trees, rocks, bamboo, lantern) with smooth axis-slide fallback
      const playerRx = 9;
      const playerRy = 4.2;
      for (const obs of this.obstacles) {
        const sumRx = obs.rx + playerRx;
        const sumRy = obs.ry + playerRy;
        const dx = rx - obs.x;
        const dy = ry - obs.y;
        const nx = dx / sumRx;
        const ny = dy / sumRy;
        const normDist = Math.hypot(nx, ny);

        if (normDist < 1) {
          hitObstacle = obs;
          const pushX = normDist > 0.0001 ? (nx / normDist) * sumRx : 0;
          const pushY = normDist > 0.0001 ? (ny / normDist) * sumRy : sumRy;
          const candidateX = obs.x + pushX;
          const candidateY = obs.y + pushY;

          if (this.isPointWalkable(candidateX, candidateY) && !this.isPointInsideObstacle(candidateX, candidateY, playerRx, playerRy)) {
            rx = candidateX;
            ry = candidateY;
          } else if (this.isPointWalkable(rx, prevY) && !this.isPointInsideObstacle(rx, prevY, playerRx, playerRy)) {
            ry = prevY;
          } else if (this.isPointWalkable(prevX, ry) && !this.isPointInsideObstacle(prevX, ry, playerRx, playerRy)) {
            rx = prevX;
          } else {
            rx = prevX;
            ry = prevY;
          }
        }
      }

      return { x: rx, y: ry, hitObstacle, blockedWalkable };
    }
  }

  /**
   * Miniature Garden Explorer character with smooth 4-directional walking,
   * idle breathing/blinking, swaying accessories, and soft ground shadow.
   */
  class PlayerCharacter {
    constructor(x, y, collider) {
      this.x = x;
      this.y = y;
      this.vx = 0;
      this.vy = 0;
      this.speed = 132;
      this.collider = collider;
      this.facing = "right";
      this.walkBlend = 0;
      this.walkPhase = 0;
      this.idleTime = 0;
      this.targetPoint = null;
      this.lastHitObstacle = null;
      this.lastBlockedWalkable = false;
    }

    setTarget(x, y) {
      const projected = this.collider.projectToNearestWalkable(x, y);
      if (projected.distance <= 28) {
        this.targetPoint = { x: projected.x, y: projected.y };
      }
    }

    update(dt, inputAxes) {
      this.idleTime += dt;

      let dirX = inputAxes.x;
      let dirY = inputAxes.y;

      // Keyboard input cancels click/tap-to-walk target
      if (dirX !== 0 || dirY !== 0) {
        this.targetPoint = null;
      } else if (this.targetPoint) {
        const dx = this.targetPoint.x - this.x;
        const dy = this.targetPoint.y - this.y;
        const dist = Math.hypot(dx, dy);
        if (dist > 4.5) {
          dirX = dx / dist;
          dirY = dy / dist;
        } else {
          this.targetPoint = null;
        }
      }

      const mag = Math.hypot(dirX, dirY);
      const normX = mag > 1 ? dirX / mag : dirX;
      const normY = mag > 1 ? dirY / mag : dirY;

      const targetVx = normX * this.speed;
      const targetVy = normY * (this.speed * 0.62); // Isometric terrace depth ratio

      // Responsive acceleration & smooth stop easing
      const accel = 1 - Math.exp(-dt * 15);
      this.vx += (targetVx - this.vx) * accel;
      this.vy += (targetVy - this.vy) * accel;

      const prevX = this.x;
      const prevY = this.y;
      const resolved = this.collider.resolveMovement(
        prevX,
        prevY,
        prevX + this.vx * dt,
        prevY + this.vy * dt
      );

      this.x = resolved.x;
      this.y = resolved.y;
      this.lastHitObstacle = resolved.hitObstacle || null;
      this.lastBlockedWalkable = Boolean(resolved.blockedWalkable);

      // Measure actual displacement so pressing into an obstacle settles smoothly to idle
      const actualSpeed = dt > 0 ? Math.hypot(this.x - prevX, this.y - prevY) / dt : 0;
      const desiredSpeed = Math.hypot(this.vx, this.vy);

      if (desiredSpeed > 8) {
        if (Math.abs(this.vx) >= Math.abs(this.vy) * 1.15) {
          this.facing = this.vx >= 0 ? "right" : "left";
        } else {
          this.facing = this.vy >= 0 ? "down" : "up";
        }
      }

      // Cancel tap target if blocked against an obstacle/edge
      if (this.targetPoint && actualSpeed < 4 && desiredSpeed > 25) {
        this.targetPoint = null;
      }

      const isMoving = actualSpeed > 8;
      const blendTarget = isMoving ? Math.min(1, actualSpeed / this.speed) : 0;
      this.walkBlend += (blendTarget - this.walkBlend) * (1 - Math.exp(-dt * 13));

      if (this.walkBlend > 0.02) {
        this.walkPhase += dt * (5 + (actualSpeed / this.speed) * 7);
      }
    }

    drawTargetMarker(ctx) {
      if (!this.targetPoint) return;
      const pulse = 0.6 + Math.sin(this.idleTime * 6) * 0.25;
      ctx.save();
      ctx.strokeStyle = `rgba(107, 196, 166, ${pulse})`;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.ellipse(this.targetPoint.x, this.targetPoint.y + 1, 10, 4.2, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    draw(ctx) {
      const stride = Math.sin(this.walkPhase) * this.walkBlend;
      const stepBounce = Math.abs(Math.sin(this.walkPhase)) * 3.2 * this.walkBlend;
      const idleBob = Math.sin(this.idleTime * 2.4) * 1.6 * (1 - this.walkBlend * 0.7);
      const bodyY = -stepBounce + idleBob;
      const bodyTilt =
        this.facing === "right"
          ? 0.06 * this.walkBlend
          : this.facing === "left"
            ? -0.06 * this.walkBlend
            : Math.sin(this.walkPhase) * 0.03 * this.walkBlend;

      ctx.save();
      ctx.translate(this.x, this.y);

      // Subtle soft ground shadow (scales slightly with bounce height)
      const shadowScale = 1 - stepBounce * 0.035;
      ctx.fillStyle = "rgba(8, 18, 12, 0.36)";
      ctx.beginPath();
      ctx.ellipse(0, 2, 16 * shadowScale, 5.2 * shadowScale, 0, 0, Math.PI * 2);
      ctx.fill();

      // Subtle lantern rim glow around feet for figure-ground clarity
      const lanternPulse = 0.22 + Math.sin(this.idleTime * 3.1) * 0.05;
      const footGlow = ctx.createRadialGradient(0, -14, 4, 0, -14, 34);
      footGlow.addColorStop(0, `rgba(244, 206, 134, ${lanternPulse})`);
      footGlow.addColorStop(1, "rgba(244, 206, 134, 0)");
      ctx.fillStyle = footGlow;
      ctx.beginPath();
      ctx.arc(0, -14, 34, 0, Math.PI * 2);
      ctx.fill();

      ctx.save();
      ctx.translate(0, bodyY);
      ctx.rotate(bodyTilt);

      if (this.facing === "left" || this.facing === "right") {
        this.drawSideView(ctx, this.facing === "right" ? 1 : -1, stride);
      } else {
        this.drawFrontBackView(ctx, this.facing === "up", stride);
      }

      ctx.restore();
      ctx.restore();
    }

    drawFrontBackView(ctx, isBack, stride) {
      const leftLegY = Math.max(0, stride) * -4.2;
      const rightLegY = Math.max(0, -stride) * -4.2;

      // Boots
      ctx.fillStyle = PALETTE.playerBoots;
      ctx.beginPath();
      ctx.ellipse(-4.5, -1 + leftLegY, 3.6, 2.8, 0, 0, Math.PI * 2);
      ctx.ellipse(4.5, -1 + rightLegY, 3.6, 2.8, 0, 0, Math.PI * 2);
      ctx.fill();

      // Back view shows backpack & scroll above/behind cloak; front shows arms & satchel strap
      if (!isBack) {
        this.drawArmAndLantern(ctx, 11.5, -18 + stride * 2.2, stride);
      }

      // Explorer haori cloak + inner tunic
      ctx.fillStyle = PALETTE.playerCloak;
      ctx.strokeStyle = PALETTE.playerOutline;
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(-12.5, -4);
      ctx.quadraticCurveTo(-11, -24, 0, -29);
      ctx.quadraticCurveTo(11, -24, 12.5, -4);
      ctx.quadraticCurveTo(0, -1.5, -12.5, -4);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Shoulder cape highlight
      ctx.fillStyle = PALETTE.playerCloakLight;
      ctx.beginPath();
      ctx.ellipse(0, -22, 9.5, 4.5, 0, Math.PI, 0);
      ctx.fill();

      if (isBack) {
        // Explorer backpack with rolled garden map scroll
        this.drawBackpack(ctx, 0, -17);
      } else {
        // Inner cream tunic collar + diagonal satchel strap + brass belt compass
        ctx.fillStyle = PALETTE.playerTunic;
        ctx.beginPath();
        ctx.moveTo(-3.5, -26);
        ctx.lineTo(0, -19);
        ctx.lineTo(3.5, -26);
        ctx.closePath();
        ctx.fill();

        ctx.strokeStyle = PALETTE.playerSatchel;
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.moveTo(-7, -25);
        ctx.lineTo(7.5, -12);
        ctx.stroke();

        ctx.fillStyle = PALETTE.playerAccent;
        ctx.fillRect(-9.5, -13, 19, 3.6);
        ctx.fillStyle = PALETTE.lensRim;
        ctx.beginPath();
        ctx.arc(0, -11.2, 2.6, 0, Math.PI * 2);
        ctx.fill();

        // Free left arm swinging opposite to lantern arm
        ctx.strokeStyle = PALETTE.playerCloak;
        ctx.lineWidth = 3.8;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(-9, -22);
        ctx.lineTo(-12.5, -12 - stride * 2.5);
        ctx.stroke();
      }

      // Head, hair/face & woven explorer kasa hat
      this.drawHeadAndHat(ctx, isBack ? "up" : "down", stride);
    }

    drawSideView(ctx, dir, stride) {
      ctx.save();
      ctx.scale(dir, 1);

      const frontFootX = stride * 6.5;
      const backFootX = -stride * 6.5;
      const frontLift = Math.max(0, stride) * -3.5;
      const backLift = Math.max(0, -stride) * -3.5;

      // Back leg & boot
      ctx.fillStyle = "#261b15";
      ctx.beginPath();
      ctx.ellipse(backFootX, -1 + backLift, 4, 2.6, 0, 0, Math.PI * 2);
      ctx.fill();

      // Backpack resting on explorer's back
      this.drawBackpack(ctx, -9.5, -18);

      // Front leg & boot
      ctx.fillStyle = PALETTE.playerBoots;
      ctx.beginPath();
      ctx.ellipse(frontFootX, -1 + frontLift, 4.2, 2.8, 0, 0, Math.PI * 2);
      ctx.fill();

      // Flowing side cloak
      ctx.fillStyle = PALETTE.playerCloak;
      ctx.strokeStyle = PALETTE.playerOutline;
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(-10 - stride * 1.5, -4);
      ctx.quadraticCurveTo(-9, -24, 1, -29);
      ctx.quadraticCurveTo(10, -23, 9.5 + stride * 1.2, -4);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Cedar belt & pocket polariscope clip
      ctx.fillStyle = PALETTE.playerAccent;
      ctx.fillRect(-7.5, -13, 15.5, 3.5);
      ctx.fillStyle = PALETTE.playerLens;
      ctx.beginPath();
      ctx.arc(4, -11.2, 2.5, 0, Math.PI * 2);
      ctx.fill();

      // Forward arm carrying swaying botanist's lantern
      this.drawArmAndLantern(ctx, 9 + stride * 1.8, -17.5, stride);

      // Head & side-profile kasa hat
      this.drawHeadAndHat(ctx, "side", stride);

      ctx.restore();
    }

    drawBackpack(ctx, x, y) {
      ctx.save();
      ctx.translate(x, y);

      // Rolled botanical scroll on top of satchel
      ctx.fillStyle = PALETTE.playerTunic;
      ctx.strokeStyle = PALETTE.playerOutline;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.roundRect(-7.5, -9, 15, 4.5, 2);
      ctx.fill();
      ctx.stroke();

      // Stitched leather satchel body
      ctx.fillStyle = PALETTE.playerSatchel;
      ctx.beginPath();
      ctx.roundRect(-6.5, -5, 13, 13, 3.5);
      ctx.fill();
      ctx.stroke();

      // Brass buckle
      ctx.fillStyle = PALETTE.lensRim;
      ctx.fillRect(-2, -1, 4, 3);
      ctx.restore();
    }

    drawArmAndLantern(ctx, handX, handY, stride) {
      ctx.save();
      // Sleeve / arm
      ctx.strokeStyle = PALETTE.playerCloakLight;
      ctx.lineWidth = 3.8;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(handX - 5, -22);
      ctx.lineTo(handX, handY);
      ctx.stroke();

      // Tiny hanging amber lantern
      const swing = Math.sin(this.idleTime * 2.8) * 0.14 - stride * 0.22;
      ctx.translate(handX, handY);
      ctx.rotate(swing);

      ctx.strokeStyle = PALETTE.lensRimDark;
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(0, 4);
      ctx.stroke();

      ctx.fillStyle = "#f6cb78";
      ctx.strokeStyle = PALETTE.playerOutline;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.roundRect(-3, 4, 6, 7.5, 2);
      ctx.fill();
      ctx.stroke();

      ctx.restore();
    }

    drawHeadAndHat(ctx, view, stride) {
      // Head
      ctx.fillStyle = view === "up" ? "#3b2f2a" : PALETTE.playerSkin;
      ctx.strokeStyle = PALETTE.playerOutline;
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.arc(0, -34, 6.8, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Subtle hair tuft & expressive eyes (with natural blink)
      if (view !== "up") {
        const isBlinking = Math.sin(this.idleTime * 1.7) > 0.985;
        ctx.fillStyle = "#2b2420";
        if (view === "down") {
          for (const ex of [-2.4, 2.4]) {
            ctx.beginPath();
            if (isBlinking) {
              ctx.fillRect(ex - 1.2, -33.5, 2.4, 0.9);
            } else {
              ctx.arc(ex, -33.5, 1.15, 0, Math.PI * 2);
              ctx.fill();
            }
          }
        } else {
          // Side profile eye
          ctx.beginPath();
          if (isBlinking) {
            ctx.fillRect(2.2, -33.5, 2.2, 0.9);
          } else {
            ctx.arc(3.3, -33.5, 1.15, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      }

      // Woven bamboo kasa hat with subtle idle/walk bob
      const hatBob = stride * 0.45;
      ctx.save();
      ctx.translate(0, hatBob);

      // Hat underside rim
      ctx.fillStyle = PALETTE.playerHatShadow;
      ctx.beginPath();
      ctx.ellipse(0, -37.2, 18.5, 4.8, 0, 0, Math.PI * 2);
      ctx.fill();

      // Conical woven straw dome
      ctx.fillStyle = PALETTE.playerHat;
      ctx.strokeStyle = PALETTE.playerOutline;
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(-18.5, -37.2);
      ctx.quadraticCurveTo(-7, -45, 0, -48.5);
      ctx.quadraticCurveTo(7, -45, 18.5, -37.2);
      ctx.quadraticCurveTo(0, -34.5, -18.5, -37.2);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Crimson-coral explorer ribbon band & tiny bonsai leaf sprig
      ctx.strokeStyle = PALETTE.playerRibbon;
      ctx.lineWidth = 2.1;
      ctx.beginPath();
      ctx.moveTo(-9.5, -40.8);
      ctx.quadraticCurveTo(0, -39, 9.5, -40.8);
      ctx.stroke();

      ctx.fillStyle = PALETTE.mossHighlight;
      ctx.beginPath();
      ctx.ellipse(7.5, -43.2, 4.2, 2, -0.45, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();
    }
  }

  /** Ambient drifting sakura petals, sunlit dust, and soft garden fireflies. */
  class AmbientParticles {
    constructor(count = 34) {
      this.particles = Array.from({ length: count }, (_, i) => ({
        x: Math.random() * LOGICAL_WIDTH,
        y: Math.random() * LOGICAL_HEIGHT,
        size: 2.2 + (i % 4) * 0.85,
        vx: 9 + (i % 5) * 3.5,
        vy: i % 4 === 1 ? -3 + (i % 3) * 2 : 7 + (i % 3) * 3.5,
        phase: i * 0.7,
        kind: i % 4 === 0 ? "petal" : i % 4 === 1 ? "firefly" : "mote",
      }));
    }

    update(dt) {
      for (const p of this.particles) {
        p.phase += dt * 1.4;
        p.x += (p.vx + Math.sin(p.phase) * 8) * dt;
        p.y += (p.vy + (p.kind === "firefly" ? Math.cos(p.phase * 1.3) * 6 : 0)) * dt;

        if (p.x > LOGICAL_WIDTH + 20) p.x = -20;
        if (p.y > LOGICAL_HEIGHT + 20 || p.y < -20) {
          p.y = p.vy < 0 ? LOGICAL_HEIGHT + 12 : -15;
          p.x = Math.random() * LOGICAL_WIDTH;
        }
      }
    }

    draw(ctx) {
      for (const p of this.particles) {
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(Math.sin(p.phase) * 0.6);
        if (p.kind === "petal") {
          ctx.fillStyle = "rgba(244, 195, 190, 0.72)";
          ctx.beginPath();
          ctx.ellipse(0, 0, p.size * 1.35, p.size * 0.72, 0, 0, Math.PI * 2);
          ctx.fill();
        } else if (p.kind === "firefly") {
          const glow = 0.35 + (Math.sin(p.phase * 2.2) + 1) * 0.25;
          ctx.fillStyle = `rgba(240, 214, 138, ${glow})`;
          ctx.beginPath();
          ctx.arc(0, 0, p.size * 1.4, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.fillStyle = "rgba(232, 212, 162, 0.42)";
          ctx.beginPath();
          ctx.arc(0, 0, p.size * 0.55, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }
    }
  }

  /**
   * Lightweight Web Audio API sound effects & tranquil Japanese garden ambience.
   * Uses DynamicsCompressorNode + per-effect cooldowns to avoid loud overlap,
   * and degrades gracefully if AudioContext is unavailable or sound is muted.
   */
  class GardenAudioEngine {
    constructor() {
      this.enabled = true;
      this.paused = false;
      this.ctx = null;
      this.masterGain = null;
      this.compressor = null;
      this.ambienceNodes = null;
      this.chimeTimer = null;
      this.lastPlayedAt = new Map();
      this.pointScaleIndex = 0;
    }

    ensureContext() {
      if (!this.enabled) return null;
      if (!this.ctx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtx) return null;
        try {
          this.ctx = new AudioCtx();
          this.compressor = this.ctx.createDynamicsCompressor();
          this.compressor.threshold.setValueAtTime(-18, this.ctx.currentTime);
          this.compressor.knee.setValueAtTime(18, this.ctx.currentTime);
          this.compressor.ratio.setValueAtTime(6, this.ctx.currentTime);
          this.compressor.attack.setValueAtTime(0.01, this.ctx.currentTime);
          this.compressor.release.setValueAtTime(0.18, this.ctx.currentTime);

          this.masterGain = this.ctx.createGain();
          this.masterGain.gain.setValueAtTime(this.enabled && !this.paused ? 0.42 : 0, this.ctx.currentTime);
          this.masterGain.connect(this.compressor);
          this.compressor.connect(this.ctx.destination);
        } catch {
          this.ctx = null;
          return null;
        }
      }
      if (this.ctx.state === "suspended" && typeof this.ctx.resume === "function") {
        this.ctx.resume().catch(() => {});
      }
      return this.ctx;
    }

    unlock() {
      if (!this.enabled) return;
      const ctx = this.ensureContext();
      if (ctx) {
        this.startAmbience();
      }
    }

    setEnabled(nextEnabled) {
      this.enabled = Boolean(nextEnabled);
      if (!this.enabled) {
        this.stopAmbience();
        if (this.ctx && this.masterGain) {
          const now = this.ctx.currentTime;
          this.masterGain.gain.cancelScheduledValues(now);
          this.masterGain.gain.setTargetAtTime(0, now, 0.04);
        }
        return;
      }

      const ctx = this.ensureContext();
      if (ctx && this.masterGain) {
        const now = ctx.currentTime;
        this.masterGain.gain.cancelScheduledValues(now);
        this.masterGain.gain.setTargetAtTime(this.paused ? 0 : 0.42, now, 0.05);
        if (!this.paused) {
          this.startAmbience();
        }
      }
    }

    setPaused(paused) {
      this.paused = Boolean(paused);
      if (this.ctx && this.masterGain) {
        const now = this.ctx.currentTime;
        this.masterGain.gain.cancelScheduledValues(now);
        this.masterGain.gain.setTargetAtTime(this.enabled && !this.paused ? 0.42 : 0, now, 0.04);
      }
      if (this.paused) {
        this.stopAmbience();
      } else if (this.enabled && this.ctx) {
        this.startAmbience();
      }
    }

    toggle() {
      this.setEnabled(!this.enabled);
      return this.enabled;
    }

    canTrigger(key, cooldownMs) {
      if (!this.enabled) return false;
      const nowMs = Date.now();
      const prev = this.lastPlayedAt.get(key) || 0;
      if (nowMs - prev < cooldownMs) return false;
      this.lastPlayedAt.set(key, nowMs);
      return true;
    }

    scheduleTone({
      freq,
      endFreq = null,
      type = "sine",
      gain = 0.08,
      attack = 0.015,
      decay = 0.24,
      delay = 0,
      filterFreq = 0,
    }) {
      const ctx = this.ensureContext();
      if (!ctx || !this.masterGain) return;

      const start = ctx.currentTime + delay;
      const end = start + attack + decay;
      const osc = ctx.createOscillator();
      const env = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, start);
      if (endFreq && endFreq > 0) {
        osc.frequency.exponentialRampToValueAtTime(endFreq, end);
      }

      env.gain.setValueAtTime(0.0001, start);
      env.gain.linearRampToValueAtTime(Math.max(0.0002, gain), start + attack);
      env.gain.exponentialRampToValueAtTime(0.0001, end);

      if (filterFreq > 0) {
        const filter = ctx.createBiquadFilter();
        filter.type = "lowpass";
        filter.frequency.setValueAtTime(filterFreq, start);
        osc.connect(filter);
        filter.connect(env);
      } else {
        osc.connect(env);
      }

      env.connect(this.masterGain);
      osc.start(start);
      osc.stop(end + 0.02);
    }

    startAmbience() {
      if (!this.enabled || this.ambienceNodes) return;
      const ctx = this.ensureContext();
      if (!ctx || !this.masterGain) return;

      const now = ctx.currentTime;
      const ambGain = ctx.createGain();
      ambGain.gain.setValueAtTime(0.0001, now);
      ambGain.gain.linearRampToValueAtTime(0.032, now + 1.2);

      const filter = ctx.createBiquadFilter();
      filter.type = "lowpass";
      filter.frequency.setValueAtTime(460, now);

      const padA = ctx.createOscillator();
      padA.type = "sine";
      padA.frequency.setValueAtTime(196.0, now); // G3 warm drone

      const padB = ctx.createOscillator();
      padB.type = "sine";
      padB.frequency.setValueAtTime(293.66, now); // D4 fifth

      const padBGain = ctx.createGain();
      padBGain.gain.setValueAtTime(0.55, now);

      const lfo = ctx.createOscillator();
      lfo.type = "sine";
      lfo.frequency.setValueAtTime(0.11, now);
      const lfoGain = ctx.createGain();
      lfoGain.gain.setValueAtTime(0.01, now);
      lfo.connect(lfoGain);
      lfoGain.connect(ambGain.gain);

      padA.connect(filter);
      padB.connect(padBGain);
      padBGain.connect(filter);
      filter.connect(ambGain);
      ambGain.connect(this.masterGain);

      padA.start(now);
      padB.start(now);
      lfo.start(now);

      this.ambienceNodes = { ambGain, padA, padB, lfo };

      if (!this.chimeTimer) {
        const chimeNotes = [587.33, 659.25, 783.99, 987.77, 1174.66];
        let chimeIdx = 0;
        this.chimeTimer = setInterval(() => {
          if (!this.enabled || !this.ctx || this.ctx.state !== "running") return;
          const note = chimeNotes[chimeIdx % chimeNotes.length];
          chimeIdx += 1;
          this.scheduleTone({ freq: note, type: "sine", gain: 0.022, attack: 0.02, decay: 0.65, filterFreq: 1800 });
        }, 4600);
      }
    }

    stopAmbience() {
      if (this.chimeTimer) {
        clearInterval(this.chimeTimer);
        this.chimeTimer = null;
      }
      if (this.ambienceNodes && this.ctx) {
        const { ambGain, padA, padB, lfo } = this.ambienceNodes;
        const stopAt = this.ctx.currentTime + 0.18;
        try {
          ambGain.gain.setTargetAtTime(0.0001, this.ctx.currentTime, 0.04);
          padA.stop(stopAt);
          padB.stop(stopAt);
          lfo.stop(stopAt);
        } catch {
          // Ignore stop errors if already halted
        }
        this.ambienceNodes = null;
      }
    }

    playPolariscopeActivate() {
      if (!this.canTrigger("polariscope", 120)) return;
      this.scheduleTone({ freq: 523.25, type: "triangle", gain: 0.09, attack: 0.01, decay: 0.24, filterFreq: 2400 });
      this.scheduleTone({ freq: 783.99, type: "sine", gain: 0.085, attack: 0.015, decay: 0.34, delay: 0.05 });
    }

    playBridgeActivate() {
      if (!this.canTrigger("bridge", 120)) return;
      this.scheduleTone({ freq: 392.0, type: "triangle", gain: 0.09, attack: 0.02, decay: 0.38, filterFreq: 2000 });
      this.scheduleTone({ freq: 587.33, type: "sine", gain: 0.08, attack: 0.02, decay: 0.42, delay: 0.06 });
      this.scheduleTone({ freq: 783.99, type: "sine", gain: 0.075, attack: 0.02, decay: 0.48, delay: 0.12 });
    }

    playPoints() {
      if (!this.canTrigger("points", 95)) return;
      const scale = [783.99, 880.0, 987.77, 1174.66];
      const freq = scale[this.pointScaleIndex % scale.length];
      this.pointScaleIndex += 1;
      this.scheduleTone({ freq, type: "sine", gain: 0.055, attack: 0.008, decay: 0.16, filterFreq: 2600 });
    }

    playHazardWarning() {
      if (!this.canTrigger("hazard", 260)) return;
      this.scheduleTone({ freq: 220.0, endFreq: 146.83, type: "sawtooth", gain: 0.095, attack: 0.008, decay: 0.22, filterFreq: 680 });
      this.scheduleTone({ freq: 164.81, endFreq: 110.0, type: "triangle", gain: 0.075, attack: 0.01, decay: 0.2, delay: 0.07, filterFreq: 620 });
    }

    playLevelComplete() {
      if (!this.canTrigger("levelComplete", 400)) return;
      const notes = [587.33, 739.99, 880.0, 1174.66];
      notes.forEach((freq, i) => {
        this.scheduleTone({
          freq,
          type: "triangle",
          gain: 0.085,
          attack: 0.015,
          decay: 0.36,
          delay: i * 0.09,
          filterFreq: 2800,
        });
      });
    }

    playGameVictory() {
      if (!this.canTrigger("victory", 500)) return;
      const notes = [392.0, 493.88, 587.33, 783.99, 987.77, 1174.66];
      notes.forEach((freq, i) => {
        this.scheduleTone({
          freq,
          type: i >= 3 ? "sine" : "triangle",
          gain: 0.09,
          attack: 0.02,
          decay: i === notes.length - 1 ? 0.72 : 0.36,
          delay: i * 0.09,
          filterFreq: 3200,
        });
      });
    }

    playGameOver() {
      if (!this.canTrigger("gameOver", 500)) return;
      const notes = [440.0, 392.0, 329.63, 261.63];
      notes.forEach((freq, i) => {
        this.scheduleTone({
          freq,
          type: "triangle",
          gain: 0.085,
          attack: 0.02,
          decay: i === notes.length - 1 ? 0.6 : 0.3,
          delay: i * 0.12,
          filterFreq: 1400,
        });
      });
    }
  }

  /** Main Bonsai Polariscope foundation renderer & menu controller. */
  class BonsaiPolariscopeGame {
    constructor(canvas) {
      this.canvas = canvas;
      this.ctx = canvas.getContext("2d");
      this.hud = new HUDController();
      this.audio = new GardenAudioEngine();
      this.particles = new AmbientParticles(30);

      // DOM containers for Main Menu, Objective Bar, How to Play & Level Complete
      this.shellEl = document.getElementById("game-shell");
      this.menuEl = document.getElementById("main-menu");
      this.levelGridEl = document.getElementById("level-grid");
      this.modalEl = document.getElementById("how-to-play-modal");
      this.objectiveBannerEl = document.getElementById("level-objective-banner");
      this.objLevelBadgeEl = document.getElementById("obj-level-badge");
      this.objStepPillEl = document.getElementById("obj-step-pill");
      this.objTitleEl = document.getElementById("obj-title");
      this.objTextEl = document.getElementById("obj-text");
      this.hudObjectiveBarEl = document.getElementById("hud-objective-bar");
      this.hudObjStageEl = document.getElementById("hud-obj-stage");
      this.hudObjTextEl = document.getElementById("hud-obj-text");
      this.tutorialControlsEl = document.getElementById("tutorial-controls");
      this.tutorialDotsEl = document.getElementById("tutorial-dots");
      this.tutorialNextBtnEl = document.getElementById("btn-tutorial-next");
      this.tutorialSkipBtnEl = document.getElementById("btn-tutorial-skip");
      this.completeOverlayEl = document.getElementById("level-complete-overlay");
      this.completeKickerEl = document.getElementById("complete-kicker");
      this.completeHeadingEl = document.getElementById("level-complete-heading");
      this.completeSummaryEl = document.getElementById("complete-summary");
      this.completeScoreEl = document.getElementById("complete-score");
      this.completeProgressEl = document.getElementById("complete-progress");
      this.completeLinesEl = document.getElementById("complete-lines");
      this.completeBridgesEl = document.getElementById("complete-bridges");
      this.completeNodesStatEl = document.getElementById("complete-nodes-stat");
      this.completeNodesEl = document.getElementById("complete-nodes");
      this.nextLevelBtnEl = document.getElementById("btn-next-level");
      this.nextLevelLabelEl = document.getElementById("next-level-label");
      this.pauseOverlayEl = document.getElementById("pause-menu-overlay");
      this.pauseLevelKickerEl = document.getElementById("pause-level-kicker");
      this.pauseScoreEl = document.getElementById("pause-score");
      this.pauseProgressEl = document.getElementById("pause-progress");
      this.pauseBridgesEl = document.getElementById("pause-bridges");
      this.restartOverlayEl = document.getElementById("restart-confirm-overlay");
      this.restartLevelKickerEl = document.getElementById("restart-level-kicker");
      this.restartConfirmMessageEl = document.getElementById("restart-confirm-message");
      this.gameOverOverlayEl = document.getElementById("game-over-overlay");
      this.gameOverSummaryEl = document.getElementById("gameover-summary");
      this.gameOverScoreEl = document.getElementById("gameover-score");
      this.gameOverLevelEl = document.getElementById("gameover-level");
      this.gameOverProgressEl = document.getElementById("gameover-progress");
      this.victoryOverlayEl = document.getElementById("victory-overlay");
      this.victoryMessageEl = document.getElementById("victory-message");
      this.victoryScoreEl = document.getElementById("victory-score");
      this.victoryLevelsEl = document.getElementById("victory-levels");

      this.completedLevels = new Set();
      this.levelScores = new Map();

      // Initial foundation & stress-line state across all 5 levels
      const initialBridgeCount = LEVELS[0].bridgeConfigs.length;
      const initialLineCount = LEVELS[0].bridgeConfigs.reduce((sum, cfg) => sum + cfg.stressRatios.length, 0);
      this.state = {
        screen: "menu",
        controlMode: "filter", // "filter": A/D & Left/Right rotate filters; "walk": 4-way movement
        level: 1,
        levelName: LEVELS[0].name,
        score: 0,
        attempts: 4,
        maxAttempts: 4,
        progress: 0,
        angleDegrees: Math.round((LEVELS[0].initialAngle * 180) / Math.PI),
        isRotating: false,
        highlightedLines: 0,
        totalLines: initialLineCount,
        activatedBridges: 0,
        totalBridges: initialBridgeCount,
        activatedNodes: 0,
        totalNodes: (LEVELS[0].nodeConfigs || []).length,
        barrierPhaseId: BARRIER_PHASES[0].id,
        barrierPhaseLabel: BARRIER_PHASES[0].label,
        barrierPhaseRatio: 1,
        barrierPhaseShift: false,
        alignmentState: "idle",
        levelCompleted: false,
        completionShown: false,
        gameOver: false,
        gameOverShown: false,
        gameVictory: false,
        paused: false,
        restartPromptOpen: false,
        restartFromPause: false,
        tutorialStep: 0,
        tutorialCompleted: false,
        hasMoved: false,
        hasRotated: false,
        time: 0,
      };

      this.barrierCycle = {
        phaseIndex: 0,
        elapsed: 0,
        flash: 0,
        redIntensity: 1,
        redEnterFlash: 0,
        amberIntensity: 0,
        amberEnterFlash: 0,
        cyanIntensity: 0,
        cyanEnterFlash: 0,
        displayRgb: [...BARRIER_PHASES[0].rgb],
      };

      this.levelElapsed = 0;

      this.bridgeStates = this.createBridgeStates(LEVELS[0]);
      this.nodeStates = this.createNodeStates(LEVELS[0]);
      this.hazardStates = this.createHazardStates(LEVELS[0]);
      this.hazardCooldown = 0;
      this.hazardFeedback = { timer: 0, maxTimer: 0.65, x: 0, y: 0 };
      this.obstacleCooldown = 0;
      this.obstacleFlash = { timer: 0, maxTimer: 0.38, x: 0, y: 0, rx: 14, ry: 6 };
      this.statusBanner = { text: "", tone: "info", timer: 0 };
      this.lockNoticeCooldown = 0;

      // Shared garden collider & miniature garden explorer starting on Terrace 1
      this.gardenCollider = new GardenCollision(
        TERRACES,
        this.bridgeStates,
        BONSAI_TREES,
        STONES,
        DECORATIVE_PLANTS
      );
      this.gardenCollider.setTerraceLimit(LEVELS[0].terraceCount || TERRACES.length);
      this.player = new PlayerCharacter(222, 479, this.gardenCollider);
      this.keysDown = new Set();
      this.modeBtnEl = document.getElementById("btn-control-mode");
      this.soundBtnEl = document.getElementById("btn-sound-toggle");
      this.pauseBtnEl = document.getElementById("btn-pause-game");
      this.restartBtnEl = document.getElementById("btn-restart-game");

      // Canopy-pruning dual-filter polariscope visual & smooth rotation state
      this.polariscope = {
        x: 300,
        y: 425,
        targetX: 300,
        targetY: 425,
        radius: 56,
        filterOffset: 24,
        angle: LEVELS[0].initialAngle,
        targetAngle: LEVELS[0].initialAngle,
        holdDuration: 0,
        isDraggingRotation: false,
        dragMoved: false,
        dragBridge: null,
        dragLastAngle: 0,
        rotationFeedback: 0,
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
      this.updateModeUI();
      this.updateSoundUI();
      this.hud.render(this.state);
      requestAnimationFrame((ts) => this.loop(ts));
    }

    createBridgeStates(levelConfig) {
      const nodeConfigs = levelConfig.nodeConfigs || [];
      return levelConfig.bridgeConfigs.map((cfg, index) => {
        const baseBridge = BRIDGES[cfg.bridgeIndex ?? index] || BRIDGES[0];
        const bridge = {
          ...baseBridge,
          shape: cfg.shape || baseBridge.shape,
        };
        const phaseSpec = getBarrierPhaseSpec(cfg.requiredPhase);
        const linkedNodeIndices = [];
        nodeConfigs.forEach((n, nodeIdx) => {
          if ((n.bridgeIndex ?? -1) === index) {
            linkedNodeIndices.push(nodeIdx);
          }
        });
        const linkedNodeIndex = linkedNodeIndices.length > 0 ? linkedNodeIndices[0] : -1;

        return {
          ...bridge,
          index,
          linkedNodeIndex,
          linkedNodeIndices,
          optimalDeg: cfg.optimalDeg,
          optimalAngle: (cfg.optimalDeg * Math.PI) / 180,
          requiredPhase: phaseSpec.id,
          requiredPhaseLabel: phaseSpec.label,
          requiredPhaseSpec: phaseSpec,
          stressLines: cfg.stressRatios.map((ratio, lineIdx) => {
            const pt = sampleBridgeCenterline(bridge, ratio);
            return {
              ratio,
              wx: pt.x,
              wy: pt.y,
              revealed: false,
              highlighted: false,
              glow: 0,
              pulsePhase: lineIdx * 1.15,
            };
          }),
          isInspected: false,
          isAngleAligned: false,
          isAligned: false,
          angularErrorDeg: 90,
          rotateHint: "↻",
          allHighlighted: false,
          activated: false,
          activateAnim: 0,
          activeBlend: 0,
          rejectFeedback: 0,
          redDeflectFlash: 0,
          amberPulseFlash: 0,
          cyanRippleFlash: 0,
        };
      });
    }

    createNodeStates(levelConfig) {
      return (levelConfig.nodeConfigs || []).map((cfg, index) => {
        const initDeg = cfg.initialDeg ?? 20;
        const initRad = (initDeg * Math.PI) / 180;
        return {
          index,
          bridgeIndex: cfg.bridgeIndex ?? index,
          requiresNodeIndex: cfg.requiresNodeIndex ?? -1,
          x: cfg.x,
          y: cfg.y,
          radius: 22,
          initialDeg: initDeg,
          angle: initRad,
          targetAngle: initRad,
          optimalDeg: cfg.optimalDeg,
          label: cfg.label || `Node ${index + 1}`,
          isPlayerNear: false,
          isHovered: false,
          isAngleAligned: false,
          angularErrorDeg: 90,
          rotateHint: "↻",
          alignedGlow: 0,
          rotationFeedback: 0,
          activated: false,
          activateAnim: 0,
          rejectFeedback: 0,
        };
      });
    }

    createHazardStates(levelConfig) {
      return (levelConfig.hazards || []).map((cfg, index) => {
        const state = {
          ...cfg,
          pattern: cfg.pattern || "horizontal",
          terraceIndex: cfg.terraceIndex ?? -1,
          baseRadius: cfg.radius || 10.5,
          activeRadius: cfg.radius || 10.5,
          pulseRange: cfg.pulseRange || 0,
          index,
          x: cfg.baseX,
          y: cfg.baseY,
          prevX: cfg.baseX,
          prevY: cfg.baseY,
          vx: 0,
          vy: 0,
          trail: [],
          spin: index * 1.4,
          hitFlash: 0,
          nearWarning: 0,
        };
        const initialPos = this.sampleHazardPosition(state, 0);
        state.x = initialPos.x;
        state.y = initialPos.y;
        state.prevX = initialPos.x;
        state.prevY = initialPos.y;
        return state;
      });
    }

    /** Shared clamped trajectory sampler used by both hazard motion and patrol-track rendering. */
    sampleHazardPosition(hazard, timeSec) {
      const phaseAngle = hazard.phase + timeSec * hazard.speed;
      let x = hazard.baseX;
      let y = hazard.baseY;

      if (hazard.pattern === "horizontal") {
        // Predictable smooth horizontal shuttle
        x += Math.sin(phaseAngle) * hazard.rangeX;
      } else if (hazard.pattern === "vertical") {
        // Predictable vertical rise-and-fall shuttle across terrace depth
        y += Math.sin(phaseAngle) * hazard.rangeY;
      } else if (hazard.pattern === "orbit") {
        // Smooth figure-8 / orbital weave
        x += Math.sin(phaseAngle) * hazard.rangeX;
        y += Math.sin(phaseAngle * 2) * hazard.rangeY;
      } else if (hazard.pattern === "pulse") {
        x += Math.sin(phaseAngle * 0.85) * hazard.rangeX;
        y += Math.cos(phaseAngle * 1.6) * hazard.rangeY;
      } else {
        x += Math.sin(phaseAngle) * hazard.rangeX;
        y += Math.cos(phaseAngle * 1.35) * hazard.rangeY;
      }

      // Guarantee hazards remain strictly inside their terrace playable area
      const terrace = hazard.terraceIndex >= 0 ? TERRACES[hazard.terraceIndex] : null;
      if (terrace) {
        const marginX = (hazard.baseRadius || 10.5) + 8;
        x = Math.max(terrace.x + marginX, Math.min(terrace.x + terrace.width - marginX, x));
        y = Math.max(terrace.y - 11, Math.min(terrace.y + 18, y));
      }

      return { x, y };
    }

    /** Shared modular 180-degree polarization alignment helper for bridges & nodes. */
    computePolarAlignment(angleRad, optimalDeg, toleranceDeg) {
      const raw = Math.round(((angleRad * 180) / Math.PI) % 360);
      const norm360 = ((raw % 360) + 360) % 360;
      const polarDeg = norm360 % 180;
      let diff = ((polarDeg - optimalDeg) % 180 + 180) % 180;
      if (diff > 90) diff -= 180;
      const errorDeg = Math.round(Math.abs(diff));
      return {
        angleDegrees: norm360,
        errorDeg,
        rotateHint: diff > 0 ? "↺" : "↻",
        isAligned: errorDeg <= toleranceDeg,
      };
    }

    getCurrentBarrierPhase() {
      return BARRIER_PHASES[this.barrierCycle.phaseIndex] || BARRIER_PHASES[0];
    }

    getPolariscopeFilterSpecs(lens) {
      const { filterOffset, angle } = lens;
      const scissorShift = Math.sin(angle) * 2.5;
      return [
        {
          cx: -filterOffset - scissorShift,
          cy: -3,
          gridAngle: angle,
          glowColor: PALETTE.lensCyan,
          glassStart: "rgba(75, 232, 224, 0.18)",
          glassEnd: "rgba(92, 162, 255, 0.1)",
        },
        {
          cx: filterOffset + scissorShift,
          cy: 3,
          gridAngle: -angle * 0.65,
          glowColor: PALETTE.lensViolet,
          glassStart: "rgba(169, 120, 255, 0.18)",
          glassEnd: "rgba(92, 162, 255, 0.1)",
        },
      ];
    }

    isPointInsidePolariscope(wx, wy) {
      const { x, y, radius } = this.polariscope;
      const filters = this.getPolariscopeFilterSpecs(this.polariscope);
      const r = radius - 2;
      return filters.some((f) => Math.hypot(wx - (x + f.cx), wy - (y + f.cy)) <= r);
    }

    findBridgeAtPoint(lx, ly) {
      for (const b of this.bridgeStates) {
        const hit = findNearestPointOnBridge(b, lx, ly);
        if (hit.dist <= hit.halfWidth + 14) {
          return b;
        }
      }
      return null;
    }

    findNodeAtPoint(lx, ly) {
      for (const node of this.nodeStates) {
        if (Math.hypot(lx - node.x, ly - node.y) <= node.radius + 14) {
          return node;
        }
      }
      return null;
    }

    getActiveRotationTarget(preferPointer = false) {
      if (this.polariscope.dragNode && !this.polariscope.dragNode.activated) {
        return { kind: "node", node: this.polariscope.dragNode };
      }
      const hovered = this.nodeStates.find((n) => !n.activated && n.isHovered);
      if (hovered) return { kind: "node", node: hovered };
      if (preferPointer && this.polariscope.pointerActive) {
        return { kind: "polariscope", node: null };
      }
      const nearby = this.nodeStates.find((n) => !n.activated && n.isPlayerNear);
      if (nearby) return { kind: "node", node: nearby };
      return { kind: "polariscope", node: null };
    }

    tryActivateNode(node) {
      if (!node || node.activated) return;
      if (node.requiresNodeIndex >= 0) {
        const upstream = this.nodeStates[node.requiresNodeIndex];
        if (upstream && !upstream.activated) {
          node.rejectFeedback = 1;
          upstream.rejectFeedback = 1;
          this.showStatusBanner(
            `${node.label} Locked: Energize connected ${upstream.label} (${String(upstream.optimalDeg).padStart(3, "0")}°) first!`,
            "misaligned"
          );
          return;
        }
      }
      if (!node.isAngleAligned) {
        node.rejectFeedback = 1;
        this.showStatusBanner(
          `${node.label} Misaligned (Δ${node.angularErrorDeg}° ${node.rotateHint}) — rotate toward ${String(node.optimalDeg).padStart(3, "0")}°!`,
          "misaligned"
        );
        return;
      }

      node.activated = true;
      node.activateAnim = 0.02;
      this.state.score += 100;
      this.audio.playPolariscopeActivate();
      const doneNodes = this.nodeStates.filter((n) => n.activated).length;
      const spanNum = node.bridgeIndex + 1;
      const pendingRelay = this.nodeStates.find((n) => !n.activated && n.requiresNodeIndex === node.index);
      this.showStatusBanner(
        pendingRelay
          ? `${node.label} Energized (${doneNodes}/${this.nodeStates.length})! Relay beam passed to ${pendingRelay.label} (+100)`
          : `${node.label} Activated (${doneNodes}/${this.nodeStates.length})! Optical beam linked to Span ${spanNum} (+100)`,
        "aligned",
        3.2
      );
      this.syncProgressAndHUD();
    }

    showStatusBanner(text, tone = "info", duration = 2.6) {
      this.statusBanner.text = text;
      this.statusBanner.tone = tone;
      this.statusBanner.timer = duration;
    }

    tryActivateBridge(preferredBridge = null) {
      let target = preferredBridge;

      if (!target) {
        // Prefer currently inspected unactivated bridge, else closest unactivated bridge to player
        target = this.bridgeStates.find((b) => !b.activated && b.isInspected) || null;
        if (!target) {
          let bestDist = Infinity;
          for (const b of this.bridgeStates) {
            if (b.activated) continue;
            const mx = (b.x1 + b.x2) * 0.5;
            const my = (b.y1 + b.y2) * 0.5;
            const dist = Math.hypot(this.player.x - mx, this.player.y - my);
            if (dist < bestDist && dist <= 185) {
              bestDist = dist;
              target = b;
            }
          }
        }
      }

      if (!target || target.activated) return;

      const requiredNodeIndices =
        target.linkedNodeIndices && target.linkedNodeIndices.length
          ? target.linkedNodeIndices
          : target.linkedNodeIndex >= 0
            ? [target.linkedNodeIndex]
            : [];
      for (const nodeIdx of requiredNodeIndices) {
        const linkedNode = this.nodeStates[nodeIdx];
        if (linkedNode && !linkedNode.activated) {
          target.rejectFeedback = 1;
          linkedNode.rejectFeedback = 1;
          this.showStatusBanner(
            `Span ${target.index + 1} Locked: Align & activate ${linkedNode.label} (${String(linkedNode.optimalDeg).padStart(3, "0")}°) first!`,
            "misaligned"
          );
          return;
        }
      }

      const currentPhase = this.getCurrentBarrierPhase();
      const isRedPhase = currentPhase.id === "red";
      const isAmberPhase = currentPhase.id === "amber";
      const isCyanPhase = currentPhase.id === "cyan";

      const applyPhaseFeedback = () => {
        target.rejectFeedback = 1;
        if (isRedPhase) target.redDeflectFlash = 1;
        if (isAmberPhase) target.amberPulseFlash = 1;
        if (isCyanPhase) target.cyanRippleFlash = 1;
      };

      const failPrefix = isRedPhase
        ? "Red Barrier Deflected"
        : isAmberPhase
          ? "Amber Barrier Resisted"
          : isCyanPhase
            ? "Cyan Barrier Veiled"
            : "Activation Failed";

      if (!target.allHighlighted) {
        applyPhaseFeedback();
        const done = target.stressLines.filter((l) => l.highlighted).length;
        const total = target.stressLines.length;
        this.showStatusBanner(
          `${failPrefix}: Highlight all stress lines on Span ${target.index + 1} first (${done} / ${total})!`,
          "misaligned"
        );
        return;
      }

      if (!target.isAngleAligned) {
        applyPhaseFeedback();
        this.showStatusBanner(
          `${failPrefix}: Filter misaligned (Δ${target.angularErrorDeg}° ${target.rotateHint}) — align filters with Span ${target.index + 1}!`,
          "misaligned"
        );
        return;
      }

      if (currentPhase.id !== target.requiredPhase) {
        applyPhaseFeedback();
        this.showStatusBanner(
          isRedPhase
            ? `Red Barrier Active: Span ${target.index + 1} requires ${target.requiredPhaseLabel} phase — wait for Red phase to pass!`
            : isAmberPhase
              ? `Amber Barrier Active: Span ${target.index + 1} requires ${target.requiredPhaseLabel} phase — wait for Amber phase to shift!`
              : isCyanPhase
                ? `Cyan Barrier Active: Span ${target.index + 1} requires ${target.requiredPhaseLabel} phase — wait for Cyan mist to clear!`
                : `Activation Failed: Barrier is ${currentPhase.label} — wait for ${target.requiredPhaseLabel} phase for Span ${target.index + 1}!`,
          "misaligned"
        );
        return;
      }

      target.activated = true;
      target.activateAnim = 0.02;
      this.state.score += 150;
      this.audio.playBridgeActivate();
      const activeCount = this.bridgeStates.filter((b) => b.activated).length;
      const allActive = activeCount === this.bridgeStates.length;
      this.showStatusBanner(
        allActive
          ? `All ${this.bridgeStates.length} Crystal Spans Activated! Cross to the Sanctuary (+150)`
          : isRedPhase
            ? `Red Barrier Unlocked! Span ${target.index + 1} Activated (${activeCount}/${this.bridgeStates.length}) (+150)`
            : isAmberPhase
              ? `Amber Barrier Harmonized! Span ${target.index + 1} Activated (${activeCount}/${this.bridgeStates.length}) (+150)`
              : isCyanPhase
                ? `Cyan Barrier Resonated! Span ${target.index + 1} Activated (${activeCount}/${this.bridgeStates.length}) (+150)`
                : `Span ${target.index + 1} (${target.requiredPhaseLabel}) Activated (${activeCount}/${this.bridgeStates.length})! (+150)`,
        "aligned",
        3.2
      );
      this.syncProgressAndHUD();
    }

    syncProgressAndHUD() {
      let highlighted = 0;
      let total = 0;
      let activatedCount = 0;

      for (const b of this.bridgeStates) {
        total += b.stressLines.length;
        highlighted += b.stressLines.filter((l) => l.highlighted).length;
        if (b.activated) activatedCount += 1;
      }

      const totalNodes = this.nodeStates.length;
      const activatedNodes = this.nodeStates.filter((n) => n.activated).length;
      const denom = total + this.bridgeStates.length * 2 + totalNodes * 2 + 1;
      const goalDone = this.state.levelCompleted ? 1 : 0;
      const progress = this.state.levelCompleted
        ? 100
        : denom > 0
          ? ((highlighted + activatedCount * 2 + activatedNodes * 2 + goalDone) / denom) * 100
          : 0;

      const activeRot = this.getActiveRotationTarget();
      let alignmentState = "idle";
      if (activeRot.kind === "node") {
        alignmentState = activeRot.node.isAngleAligned ? "aligned" : "misaligned";
      } else {
        const inspectedUnactivated = this.bridgeStates.find((b) => b.isInspected && !b.activated);
        if (inspectedUnactivated) {
          alignmentState = inspectedUnactivated.isAligned ? "aligned" : "misaligned";
        } else if (this.bridgeStates.some((b) => b.isInspected && b.isAligned)) {
          alignmentState = "aligned";
        }
      }

      const levelCfg = this.getActiveLevelConfig();
      const currentPhase = this.getCurrentBarrierPhase();
      const remainingRatio = Math.max(
        0,
        1 - this.barrierCycle.elapsed / (levelCfg.phaseDuration || 4)
      );

      this.state.levelName = levelCfg.name;
      this.state.highlightedLines = highlighted;
      this.state.totalLines = total;
      this.state.activatedBridges = activatedCount;
      this.state.totalBridges = this.bridgeStates.length;
      this.state.activatedNodes = activatedNodes;
      this.state.totalNodes = totalNodes;
      this.state.barrierPhaseId = currentPhase.id;
      this.state.barrierPhaseLabel = currentPhase.label;
      this.state.barrierPhaseRatio = remainingRatio;
      this.state.barrierPhaseShift = this.barrierCycle.flash > 0.35;
      this.state.progress = progress;
      this.state.alignmentState = alignmentState;
      this.hud.render(this.state);
      this.updateObjectiveUI(levelCfg);
    }

    getGameplayObjectiveInfo(levelCfg) {
      const currentPhase = this.getCurrentBarrierPhase();
      const nextBridge = this.bridgeStates.find((b) => !b.activated);
      const hasHazards = this.hazardStates.length > 0;
      const hasNodes = this.nodeStates.length > 0;

      if (this.state.levelCompleted) {
        return {
          isTutorial: false,
          stepLabel: "Complete",
          tone: "complete",
          title: "",
          text: `${levelCfg.name} cleared! Advance to the next garden terrace.`,
        };
      }

      if (!nextBridge) {
        const pendingNode = this.nodeStates.find((n) => !n.activated);
        if (pendingNode) {
          return {
            isTutorial: false,
            stepLabel: `Node ${pendingNode.index + 1} / ${this.nodeStates.length}`,
            tone: pendingNode.isAngleAligned ? "ready" : "guide",
            title: "",
            text: `Activate remaining ${pendingNode.label} (${String(pendingNode.optimalDeg).padStart(3, "0")}°) before entering the Sanctuary.`,
          };
        }
        const goalLabel = (levelCfg.goal && levelCfg.goal.label) || "Sanctuary";
        const finalTerraceNum = levelCfg.terraceCount || 4;
        return {
          isTutorial: false,
          stepLabel: levelCfg.id === 1 ? "Step 4 / 4" : "Final Step",
          tone: "ready",
          title: "",
          text:
            levelCfg.id === 1
              ? `Bridge unlocked! Cross the glowing crystal bridge to the ${goalLabel} on Terrace 2.`
              : hasHazards || hasNodes
                ? `All ${hasNodes ? "nodes & " : ""}crystal bridges unlocked! ${hasHazards ? "Dodge moving branch-knot hazards and enter" : "Cross to"} the ${goalLabel} on Terrace ${finalTerraceNum}.`
                : `All bridges activated! Cross to the ${goalLabel} on Terrace ${finalTerraceNum} to complete Level ${levelCfg.id}.`,
        };
      }

      const optAngle = String(nextBridge.optimalDeg).padStart(3, "0");
      const spanNum = nextBridge.index + 1;
      const bridgeNodeIndices =
        nextBridge.linkedNodeIndices && nextBridge.linkedNodeIndices.length
          ? nextBridge.linkedNodeIndices
          : nextBridge.linkedNodeIndex >= 0
            ? [nextBridge.linkedNodeIndex]
            : [];
      const linkedNode = bridgeNodeIndices
        .map((idx) => this.nodeStates[idx])
        .find((n) => n && !n.activated) || null;
      if (linkedNode) {
        const nodeTarget = String(linkedNode.optimalDeg).padStart(3, "0");
        const hazardTip = hasHazards ? " and avoid branch-knot hazards" : "";
        return {
          isTutorial: false,
          stepLabel: `Node ${linkedNode.index + 1} / ${this.nodeStates.length}`,
          tone: linkedNode.isAngleAligned ? "ready" : "guide",
          title: "",
          text: linkedNode.isAngleAligned
            ? `${linkedNode.label} aligned (${nodeTarget}°)! Press Space or Tap the Node to energize Span ${spanNum}.`
            : `Rotate ${linkedNode.label} toward ${nodeTarget}° (drag Node or stand near & use A/D / Wheel)${hazardTip}.`,
        };
      }
      if (levelCfg.id === 1 && !this.state.hasMoved && !nextBridge.isInspected) {
        return {
          isTutorial: false,
          stepLabel: "Step 1 / 4",
          tone: "guide",
          title: "",
          text: "Move near the crystal bridge (W/S, Arrows, Click terrace, or Tab+WASD) to inspect it.",
        };
      }
      if (!nextBridge.allHighlighted) {
        return {
          isTutorial: false,
          stepLabel: levelCfg.id === 1 ? "Step 2 / 4" : `Span ${spanNum} / ${this.bridgeStates.length}`,
          tone: "guide",
          title: "",
          text:
            levelCfg.id === 1
              ? `Rotate the polariscope toward ${optAngle}° (A/D, ←/→, Wheel, or Drag Lens) to illuminate all stress lines.`
              : `Inspect Span ${spanNum} and rotate filters toward ${optAngle}° to highlight all stress lines${hasHazards ? " (dodge branch-knots!)" : ""}.`,
        };
      }
      if (currentPhase.id !== nextBridge.requiredPhase) {
        return {
          isTutorial: false,
          stepLabel: levelCfg.id === 1 ? "Step 3 / 4" : `Span ${spanNum} / ${this.bridgeStates.length}`,
          tone: "guide",
          title: "",
          text:
            levelCfg.id === 1
              ? `Stress lines aligned! Wait for the ${nextBridge.requiredPhaseLabel} barrier phase (currently ${currentPhase.label}).`
              : `Span ${spanNum} aligned — wait for the ${nextBridge.requiredPhaseLabel} barrier phase (currently ${currentPhase.label}).`,
        };
      }
      return {
        isTutorial: false,
        stepLabel: levelCfg.id === 1 ? "Step 3 / 4" : `Span ${spanNum} / ${this.bridgeStates.length}`,
        tone: "ready",
        title: "",
        text: `${nextBridge.requiredPhaseLabel} phase ready! Press Space or Tap Span ${spanNum} to unlock it.`,
      };
    }

    getObjectiveInfo(levelCfg) {
      if (levelCfg.id === 1 && !this.state.tutorialCompleted && !this.state.levelCompleted) {
        const idx = Math.max(0, Math.min(LEVEL1_TUTORIAL_STEPS.length - 1, this.state.tutorialStep));
        const step = LEVEL1_TUTORIAL_STEPS[idx];
        return {
          isTutorial: true,
          stepIndex: idx,
          totalSteps: LEVEL1_TUTORIAL_STEPS.length,
          stepLabel: `Step ${idx + 1} / ${LEVEL1_TUTORIAL_STEPS.length}`,
          tone: "tutorial",
          title: step.title,
          text: step.text,
          cta: step.cta,
        };
      }
      return this.getGameplayObjectiveInfo(levelCfg);
    }

    advanceTutorial() {
      if (
        this.state.level !== 1 ||
        this.state.tutorialCompleted ||
        this.state.paused ||
        this.state.restartPromptOpen ||
        this.state.gameOver ||
        this.state.levelCompleted ||
        this.state.gameVictory
      ) return;
      if (this.state.tutorialStep + 1 < LEVEL1_TUTORIAL_STEPS.length) {
        this.state.tutorialStep += 1;
      } else {
        this.state.tutorialCompleted = true;
      }
      this.syncProgressAndHUD();
    }

    skipTutorial() {
      if (
        this.state.level !== 1 ||
        this.state.tutorialCompleted ||
        this.state.paused ||
        this.state.restartPromptOpen ||
        this.state.gameOver ||
        this.state.levelCompleted ||
        this.state.gameVictory
      ) return;
      this.state.tutorialCompleted = true;
      this.syncProgressAndHUD();
    }

    updateObjectiveUI(levelCfg) {
      const isPlaying = this.state.screen === "playing";
      const liveObjective = this.getGameplayObjectiveInfo(levelCfg);

      // Persistent non-overlapping HUD objective strip inside header across all levels
      if (this.hudObjectiveBarEl) {
        this.hudObjectiveBarEl.hidden = !isPlaying;
        if (isPlaying) {
          this.hudObjectiveBarEl.dataset.tone = liveObjective.tone;
          if (this.hudObjStageEl) {
            this.hudObjStageEl.textContent = liveObjective.stepLabel;
          }
          if (this.hudObjTextEl) {
            this.hudObjTextEl.textContent = liveObjective.text;
          }
        }
      }

      // Floating canvas card reserved strictly for the dismissible Level 1 interactive tutorial
      if (!this.objectiveBannerEl) return;
      const showTutorialCard =
        isPlaying &&
        levelCfg.id === 1 &&
        !this.state.tutorialCompleted &&
        !this.state.levelCompleted &&
        !this.state.gameOver &&
        !this.state.gameVictory &&
        !this.state.paused &&
        !this.state.restartPromptOpen;
      this.objectiveBannerEl.hidden = !showTutorialCard;
      if (!showTutorialCard) return;

      const info = this.getObjectiveInfo(levelCfg);
      this.objectiveBannerEl.dataset.tone = info.tone;
      if (this.objLevelBadgeEl) {
        this.objLevelBadgeEl.textContent = `Level ${levelCfg.id} · ${levelCfg.name}`;
      }
      if (this.objStepPillEl) {
        this.objStepPillEl.textContent = info.stepLabel;
      }
      if (this.objTitleEl) {
        this.objTitleEl.hidden = !info.title;
        this.objTitleEl.textContent = info.title || "";
      }
      if (this.objTextEl) {
        this.objTextEl.textContent = info.text;
      }
      if (this.tutorialControlsEl) {
        this.tutorialControlsEl.hidden = !info.isTutorial;
      }
      if (info.isTutorial) {
        if (this.tutorialNextBtnEl) {
          this.tutorialNextBtnEl.textContent = info.cta || "Continue →";
        }
        if (this.tutorialDotsEl) {
          this.tutorialDotsEl.replaceChildren();
          for (let i = 0; i < info.totalSteps; i++) {
            const dot = document.createElement("span");
            dot.className =
              i < info.stepIndex
                ? "tutorial-dot is-done"
                : i === info.stepIndex
                  ? "tutorial-dot is-current"
                  : "tutorial-dot";
            this.tutorialDotsEl.appendChild(dot);
          }
        }
      }
    }

    getNormalizedAngleDegrees() {
      const raw = Math.round(((this.polariscope.angle * 180) / Math.PI) % 360);
      return ((raw % 360) + 360) % 360;
    }

    isPointOnPolariscope(lx, ly) {
      const { x, y, radius, filterOffset } = this.polariscope;
      return Math.hypot(lx - x, ly - y) <= radius + filterOffset + 12;
    }

    toggleControlMode() {
      if (
        this.state.screen !== "playing" ||
        this.state.levelCompleted ||
        this.state.paused ||
        this.state.restartPromptOpen ||
        this.state.gameOver ||
        this.state.gameVictory
      ) return;
      this.state.controlMode = this.state.controlMode === "filter" ? "walk" : "filter";
      this.keysDown.clear();
      this.updateModeUI();
      this.syncProgressAndHUD();
    }

    updatePauseUI() {
      const canUseInGameControls =
        this.state.screen === "playing" &&
        !this.state.levelCompleted &&
        !this.state.gameOver &&
        !this.state.gameVictory;
      if (this.pauseBtnEl) {
        this.pauseBtnEl.hidden = !canUseInGameControls;
        this.pauseBtnEl.classList.toggle("is-paused", Boolean(this.state.paused));
        this.pauseBtnEl.setAttribute("aria-pressed", String(Boolean(this.state.paused)));
      }
      if (this.restartBtnEl) {
        this.restartBtnEl.hidden = !canUseInGameControls;
      }
      if (this.pauseOverlayEl) {
        this.pauseOverlayEl.hidden =
          !this.state.paused ||
          this.state.restartPromptOpen ||
          this.state.gameOver ||
          this.state.gameVictory;
      }
      if (this.restartOverlayEl) {
        this.restartOverlayEl.hidden =
          !this.state.restartPromptOpen || this.state.gameOver || this.state.gameVictory;
      }
      if (this.gameOverOverlayEl) {
        this.gameOverOverlayEl.hidden = !this.state.gameOver || this.state.gameVictory;
      }
      if (this.victoryOverlayEl) {
        this.victoryOverlayEl.hidden = !this.state.gameVictory;
      }
    }

    requestRestart(fromPause = false) {
      if (
        this.state.screen !== "playing" ||
        this.state.levelCompleted ||
        this.state.gameOver ||
        this.state.gameVictory ||
        this.state.restartPromptOpen
      ) {
        return;
      }
      this.state.restartFromPause = Boolean(fromPause || this.state.paused);
      this.state.restartPromptOpen = true;
      this.keysDown.clear();
      this.polariscope.isDraggingRotation = false;
      this.polariscope.dragNode = null;
      this.polariscope.dragBridge = null;
      this.polariscope.dragStartLogical = null;

      const levelCfg = this.getActiveLevelConfig();
      if (this.restartLevelKickerEl) {
        this.restartLevelKickerEl.textContent = `Level ${String(levelCfg.id).padStart(2, "0")} · ${levelCfg.name}`;
      }
      if (this.restartConfirmMessageEl) {
        this.restartConfirmMessageEl.textContent =
          `Restart Level ${levelCfg.id} (${levelCfg.name})? Your current score, player position, nodes, bridges, and hazards will reset to the beginning of this level.`;
      }

      this.audio.setPaused(true);
      this.updatePauseUI();
    }

    cancelRestart() {
      if (!this.state.restartPromptOpen) return;
      const returnPaused = Boolean(this.state.restartFromPause);
      this.state.restartPromptOpen = false;
      this.state.restartFromPause = false;
      this.keysDown.clear();
      this.state.paused = returnPaused;
      this.audio.setPaused(returnPaused);
      this.updatePauseUI();
    }

    restartCurrentLevel() {
      const activeCfg = this.getActiveLevelConfig();
      this.startLevel(activeCfg.id);
    }

    confirmRestart() {
      if (!this.state.restartPromptOpen) return;
      this.restartCurrentLevel();
    }

    pauseGame() {
      if (
        this.state.screen !== "playing" ||
        this.state.levelCompleted ||
        this.state.gameOver ||
        this.state.gameVictory ||
        this.state.paused
      ) return;
      this.state.paused = true;
      this.keysDown.clear();
      this.polariscope.isDraggingRotation = false;
      this.polariscope.dragNode = null;
      this.polariscope.dragBridge = null;
      this.polariscope.dragStartLogical = null;

      const levelCfg = this.getActiveLevelConfig();
      if (this.pauseLevelKickerEl) {
        this.pauseLevelKickerEl.textContent = `Level ${String(levelCfg.id).padStart(2, "0")} · ${levelCfg.name}`;
      }
      if (this.pauseScoreEl) {
        this.pauseScoreEl.textContent = String(this.state.score).padStart(4, "0");
      }
      if (this.pauseProgressEl) {
        this.pauseProgressEl.textContent = `${Math.round(this.state.progress)}%`;
      }
      if (this.pauseBridgesEl) {
        this.pauseBridgesEl.textContent = `${this.state.activatedBridges} / ${this.state.totalBridges}`;
      }

      this.audio.setPaused(true);
      this.updatePauseUI();
    }

    resumeGame() {
      if (!this.state.paused) return;
      this.state.paused = false;
      this.keysDown.clear();
      this.audio.setPaused(false);
      this.updatePauseUI();
    }

    togglePause() {
      if (this.state.paused) {
        this.resumeGame();
      } else {
        this.pauseGame();
      }
    }

    updateModeUI() {
      if (!this.modeBtnEl) return;
      const isWalk = this.state.controlMode === "walk";
      this.modeBtnEl.textContent = isWalk ? "Mode: Walk" : "Mode: Filter";
      this.modeBtnEl.classList.toggle("is-walk-mode", isWalk);
    }

    toggleSound() {
      const next = this.audio.toggle();
      this.updateSoundUI();
      return next;
    }

    updateSoundUI() {
      if (!this.soundBtnEl) return;
      const isOn = this.audio.enabled;
      this.soundBtnEl.textContent = isOn ? "Sound: ON" : "Sound: OFF";
      this.soundBtnEl.setAttribute("aria-pressed", String(isOn));
      this.soundBtnEl.classList.toggle("is-sound-on", isOn);
      this.soundBtnEl.classList.toggle("is-sound-off", !isOn);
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
        card.addEventListener("click", () => {
          this.audio.unlock();
          this.startLevel(level.id);
        });
        this.levelGridEl.appendChild(card);
      }
    }

    startLevel(levelNumber) {
      const targetLevel = LEVELS.find((lvl) => lvl.id === levelNumber) || LEVELS[0];
      this.bridgeStates = this.createBridgeStates(targetLevel);
      this.nodeStates = this.createNodeStates(targetLevel);
      this.hazardStates = this.createHazardStates(targetLevel);
      this.hazardCooldown = 0;
      this.hazardFeedback = { timer: 0, maxTimer: 0.65, x: 0, y: 0 };
      this.obstacleCooldown = 0;
      this.obstacleFlash = { timer: 0, maxTimer: 0.38, x: 0, y: 0, rx: 14, ry: 6 };
      this.gardenCollider.setBridgeStates(this.bridgeStates);
      this.gardenCollider.setTerraceLimit(targetLevel.terraceCount || TERRACES.length);
      this.statusBanner = { text: "", tone: "info", timer: 0 };
      this.lockNoticeCooldown = 0;
      this.barrierCycle = {
        phaseIndex: 0,
        elapsed: 0,
        flash: 0,
        redIntensity: 1,
        redEnterFlash: 0,
        amberIntensity: 0,
        amberEnterFlash: 0,
        cyanIntensity: 0,
        cyanEnterFlash: 0,
        displayRgb: [...BARRIER_PHASES[0].rgb],
      };

      this.levelElapsed = 0;

      this.state.screen = "playing";
      this.state.level = targetLevel.id;
      this.state.levelName = targetLevel.name;
      this.state.levelCompleted = false;
      this.state.completionShown = false;
      this.state.gameOver = false;
      this.state.gameOverShown = false;
      this.state.gameVictory = false;
      this.state.paused = false;
      this.state.restartPromptOpen = false;
      this.state.restartFromPause = false;
      this.audio.setPaused(false);
      this.state.tutorialStep = 0;
      this.state.tutorialCompleted = targetLevel.id !== 1;
      this.state.hasMoved = false;
      this.state.hasRotated = false;
      this.state.score = 0;
      this.state.attempts = this.state.maxAttempts;
      this.state.progress = 0;
      this.polariscope.angle = targetLevel.initialAngle;
      this.polariscope.targetAngle = targetLevel.initialAngle;
      this.polariscope.holdDuration = 0;
      this.polariscope.isDraggingRotation = false;
      this.polariscope.dragMoved = false;
      this.polariscope.dragBridge = null;
      this.polariscope.dragNode = null;
      this.polariscope.dragStartLogical = null;
      this.polariscope.dragButton = 0;
      this.polariscope.rotationFeedback = 0;
      this.polariscope.pointerActive = false;
      this.state.angleDegrees = this.getNormalizedAngleDegrees();
      this.state.isRotating = false;
      this.player.x = 222;
      this.player.y = 479;
      this.polariscope.x = this.player.x + 60;
      this.polariscope.y = this.player.y - 38;
      this.polariscope.targetX = this.polariscope.x;
      this.polariscope.targetY = this.polariscope.y;
      this.player.vx = 0;
      this.player.vy = 0;
      this.player.facing = "right";
      this.player.walkBlend = 0;
      this.player.walkPhase = 0;
      this.player.idleTime = 0;
      this.player.targetPoint = null;
      this.player.lastHitObstacle = null;
      this.player.lastBlockedWalkable = false;
      this.keysDown.clear();

      this.closeHowToPlay();
      if (this.completeOverlayEl) this.completeOverlayEl.hidden = true;
      if (this.victoryOverlayEl) this.victoryOverlayEl.hidden = true;
      if (this.menuEl) this.menuEl.hidden = true;
      if (this.shellEl) this.shellEl.classList.remove("is-menu-open");

      if (targetLevel.id === 1) {
        this.showStatusBanner(
          "Welcome to Level 1: Zen Garden! Follow the step-by-step guide or explore freely.",
          "info",
          4.2
        );
      } else if (targetLevel.id === 2) {
        this.showStatusBanner(
          "Level 2: Colorful Canopy — Align & activate Nodes 1–3, unlock Red/Amber/Cyan bridges & dodge branch-knot hazards!",
          "info",
          4.5
        );
      } else if (targetLevel.id === 3) {
        this.showStatusBanner(
          "Level 3: Crystal Terrace — Harmonize 4 connected optical nodes across faceted crystal spans!",
          "info",
          4.5
        );
      } else if (targetLevel.id === 4) {
        this.showStatusBanner(
          "Level 4: Overgrowth Valley — Time faster barrier phases while weaving past 5 moving branch-knot hazards!",
          "info",
          4.5
        );
      } else if (targetLevel.id === 5) {
        this.showStatusBanner(
          "Level 5: Polariscope Master — Master every crystal span, connected node relay, fast barrier & moving hazard!",
          "info",
          4.8
        );
      }

      this.updateModeUI();
      this.updatePauseUI();
      this.syncProgressAndHUD();
      this.resize();
    }

    resetCampaignProgress() {
      this.completedLevels.clear();
      this.levelScores.clear();
    }

    getTotalCampaignScore() {
      let total = 0;
      for (const score of this.levelScores.values()) {
        total += score;
      }
      return total;
    }

    getNextUncompletedLevel(currentLevelId) {
      const sequential = LEVELS.find(
        (lvl) => lvl.id > currentLevelId && !this.completedLevels.has(lvl.id)
      );
      if (sequential) return sequential;
      return LEVELS.find((lvl) => !this.completedLevels.has(lvl.id)) || null;
    }

    hasReachedLevelGoal(levelCfg) {
      if (
        !levelCfg ||
        !levelCfg.goal ||
        this.state.levelCompleted ||
        this.state.completionShown ||
        this.state.gameOver ||
        this.state.gameVictory
      ) {
        return false;
      }
      const allNodesActivated = this.nodeStates.every((n) => n.activated);
      const allActivated =
        this.bridgeStates.length > 0 && this.bridgeStates.every((b) => b.activated);
      if (!allNodesActivated || !allActivated) return false;

      const distToGoal = Math.hypot(
        this.player.x - levelCfg.goal.x,
        this.player.y - levelCfg.goal.y
      );
      return distToGoal <= levelCfg.goal.radius + 8;
    }

    clearActiveInputsAndMotion() {
      this.player.vx = 0;
      this.player.vy = 0;
      this.player.walkBlend = 0;
      this.player.targetPoint = null;
      this.player.lastHitObstacle = null;
      this.player.lastBlockedWalkable = false;
      this.keysDown.clear();
      this.polariscope.isDraggingRotation = false;
      this.polariscope.dragNode = null;
      this.polariscope.dragBridge = null;
      this.polariscope.dragStartLogical = null;
      this.polariscope.holdDuration = 0;
      this.polariscope.targetAngle = this.polariscope.angle;
    }

    showVictoryScreen(levelCfg) {
      if (this.state.gameVictory) return;
      this.state.levelCompleted = true;
      this.state.completionShown = true;
      this.state.gameVictory = true;
      this.state.paused = false;
      this.state.restartPromptOpen = false;
      this.state.restartFromPause = false;
      this.audio.setPaused(false);
      this.clearActiveInputsAndMotion();
      this.audio.playGameVictory();

      const totalScore = this.getTotalCampaignScore();
      this.showStatusBanner(
        `Grand Victory! All ${LEVELS.length} terraces harmonized with ${totalScore} points!`,
        "aligned",
        5.0
      );
      this.syncProgressAndHUD();
      if (this.completeOverlayEl) this.completeOverlayEl.hidden = true;
      if (this.victoryScoreEl) {
        this.victoryScoreEl.textContent = String(totalScore).padStart(4, "0");
      }
      if (this.victoryLevelsEl) {
        this.victoryLevelsEl.textContent = `${this.completedLevels.size} / ${LEVELS.length}`;
      }
      if (this.victoryMessageEl) {
        this.victoryMessageEl.textContent =
          `Congratulations, Explorer! Clearing ${levelCfg.name} completes all five bonsai terraces. Every hidden stress line and crystal bridge shines in harmony!`;
      }
      this.updatePauseUI();
    }

    completeCurrentLevel(levelCfg) {
      if (
        this.state.levelCompleted ||
        this.state.completionShown ||
        this.state.gameOver ||
        this.state.gameVictory
      ) return;
      if (this.completeOverlayEl && !this.completeOverlayEl.hidden) return;
      if (this.victoryOverlayEl && !this.victoryOverlayEl.hidden) return;

      this.state.levelCompleted = true;
      this.state.completionShown = true;
      this.state.paused = false;
      this.state.restartPromptOpen = false;
      this.state.restartFromPause = false;
      this.audio.setPaused(false);
      this.state.score += 250;
      this.completedLevels.add(levelCfg.id);
      const bestForLevel = Math.max(this.levelScores.get(levelCfg.id) || 0, this.state.score);
      this.levelScores.set(levelCfg.id, bestForLevel);

      const allFiveCompleted = LEVELS.every((lvl) => this.completedLevels.has(lvl.id));
      if (allFiveCompleted) {
        this.showVictoryScreen(levelCfg);
        return;
      }

      this.updatePauseUI();
      this.audio.playLevelComplete();
      this.clearActiveInputsAndMotion();

      this.showStatusBanner(
        `Level ${levelCfg.id}: ${levelCfg.name} Complete! (+250 Sanctuary Bonus)`,
        "aligned",
        4.0
      );
      this.syncProgressAndHUD();

      const nextSequential = LEVELS.find((lvl) => lvl.id === levelCfg.id + 1);
      const nextRemaining = this.getNextUncompletedLevel(levelCfg.id);
      const nextLevel = nextSequential || nextRemaining;
      const remainingCount = Math.max(0, LEVELS.length - this.completedLevels.size);
      if (this.completeKickerEl) {
        this.completeKickerEl.textContent = `Level ${levelCfg.id} Complete`;
      }
      if (this.completeHeadingEl) {
        this.completeHeadingEl.textContent = `${levelCfg.name} Cleared`;
      }
      if (this.completeSummaryEl) {
        if (levelCfg.id === 1 && nextLevel) {
          this.completeSummaryEl.textContent =
            `Congratulations, Explorer! You completed the Zen Garden by uncovering all hidden stress lines, unlocking the Cyan barrier, and reaching the Zen Sanctuary. Continue to Level ${nextLevel.id}: ${nextLevel.name}.`;
        } else if (!nextSequential && nextRemaining) {
          this.completeSummaryEl.textContent =
            `You cleared ${levelCfg.name}! Complete ${remainingCount} remaining terrace${remainingCount === 1 ? "" : "s"} (next: Level ${nextRemaining.id}: ${nextRemaining.name}) to earn the Grand Sanctuary Victory.`;
        } else if (nextLevel) {
          this.completeSummaryEl.textContent =
            `You illuminated all stress lines, passed the color-coded barrier, and reached the ${(levelCfg.goal && levelCfg.goal.label) || "Sanctuary"}. Ready for Level ${nextLevel.id}?`;
        }
      }
      if (this.completeScoreEl) {
        this.completeScoreEl.textContent = String(this.state.score).padStart(4, "0");
      }
      if (this.completeProgressEl) {
        this.completeProgressEl.textContent = `${Math.round(this.state.progress)}%`;
      }
      if (this.completeLinesEl) {
        this.completeLinesEl.textContent = `${this.state.highlightedLines} / ${this.state.totalLines}`;
      }
      if (this.completeBridgesEl) {
        this.completeBridgesEl.textContent = `${this.state.activatedBridges} / ${this.state.totalBridges}`;
      }
      if (this.completeNodesStatEl) {
        this.completeNodesStatEl.hidden = this.state.totalNodes === 0;
      }
      if (this.completeNodesEl) {
        this.completeNodesEl.textContent = `${this.state.activatedNodes} / ${this.state.totalNodes}`;
      }
      if (this.nextLevelBtnEl && this.nextLevelLabelEl) {
        this.nextLevelLabelEl.textContent = nextSequential
          ? `Next Level: ${nextSequential.name} →`
          : nextRemaining
            ? `Next Remaining: ${nextRemaining.name} →`
            : "Play Again (Level 1)";
      }
      if (this.completeOverlayEl) {
        this.completeOverlayEl.hidden = false;
      }
    }

    triggerGameOver(levelCfg) {
      if (
        this.state.gameOver ||
        this.state.gameOverShown ||
        this.state.levelCompleted ||
        this.state.gameVictory
      ) return;
      if (this.gameOverOverlayEl && !this.gameOverOverlayEl.hidden) return;

      this.state.gameOver = true;
      this.state.gameOverShown = true;
      this.state.paused = false;
      this.state.restartPromptOpen = false;
      this.state.restartFromPause = false;
      this.player.vx = 0;
      this.player.vy = 0;
      this.player.walkBlend = 0;
      this.player.targetPoint = null;
      this.player.lastHitObstacle = null;
      this.player.lastBlockedWalkable = false;
      this.keysDown.clear();
      this.polariscope.isDraggingRotation = false;
      this.polariscope.dragNode = null;
      this.polariscope.dragBridge = null;
      this.polariscope.dragStartLogical = null;
      this.polariscope.holdDuration = 0;
      this.polariscope.targetAngle = this.polariscope.angle;

      this.audio.playGameOver();
      this.showStatusBanner(
        `Game Over on Level ${levelCfg.id}: ${levelCfg.name} — Vitality depleted.`,
        "misaligned",
        4.0
      );
      this.syncProgressAndHUD();
      this.updatePauseUI();

      if (this.gameOverScoreEl) {
        this.gameOverScoreEl.textContent = String(this.state.score).padStart(4, "0");
      }
      if (this.gameOverLevelEl) {
        this.gameOverLevelEl.textContent = `${String(levelCfg.id).padStart(2, "0")} · ${levelCfg.name}`;
      }
      if (this.gameOverProgressEl) {
        this.gameOverProgressEl.textContent = `${Math.round(this.state.progress)}%`;
      }
      if (this.gameOverSummaryEl) {
        this.gameOverSummaryEl.textContent =
          `Out of vitality on Level ${levelCfg.id} (${levelCfg.name}). Watch the moving branch-knot patrol tracks and try the terrace again!`;
      }
    }

    openMenu() {
      const returningFromVictory = Boolean(this.state.gameVictory);
      if (returningFromVictory) {
        this.resetCampaignProgress();
      }
      this.state.screen = "menu";
      this.state.levelCompleted = false;
      this.state.completionShown = false;
      this.state.gameOver = false;
      this.state.gameOverShown = false;
      this.state.gameVictory = false;
      this.state.paused = false;
      this.state.restartPromptOpen = false;
      this.state.restartFromPause = false;
      this.audio.setPaused(false);
      this.polariscope.isDraggingRotation = false;
      this.keysDown.clear();
      this.closeHowToPlay();
      this.updatePauseUI();
      if (this.completeOverlayEl) this.completeOverlayEl.hidden = true;
      if (this.victoryOverlayEl) this.victoryOverlayEl.hidden = true;
      if (this.objectiveBannerEl) this.objectiveBannerEl.hidden = true;
      if (this.hudObjectiveBarEl) this.hudObjectiveBarEl.hidden = true;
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
      const replayLevelBtn = document.getElementById("btn-replay-level");
      const completeMenuBtn = document.getElementById("btn-complete-menu");
      const pauseResumeBtn = document.getElementById("btn-pause-resume");
      const pauseRestartBtn = document.getElementById("btn-pause-restart");
      const pauseMenuBtn = document.getElementById("btn-pause-menu");
      const confirmRestartBtn = document.getElementById("btn-confirm-restart");
      const cancelRestartBtn = document.getElementById("btn-cancel-restart");
      const gameOverRetryBtn = document.getElementById("btn-gameover-retry");
      const gameOverMenuBtn = document.getElementById("btn-gameover-menu");
      const victoryPlayAgainBtn = document.getElementById("btn-victory-play-again");
      const victoryMenuBtn = document.getElementById("btn-victory-menu");

      if (startBtn) startBtn.addEventListener("click", () => { this.audio.unlock(); this.startLevel(1); });
      if (howToBtn) howToBtn.addEventListener("click", () => { this.audio.unlock(); this.openHowToPlay(); });
      if (this.modeBtnEl) this.modeBtnEl.addEventListener("click", () => { this.audio.unlock(); this.toggleControlMode(); });
      if (this.soundBtnEl) {
        this.soundBtnEl.addEventListener("click", () => {
          this.toggleSound();
          if (this.soundBtnEl.blur) this.soundBtnEl.blur();
        });
      }
      if (this.pauseBtnEl) {
        this.pauseBtnEl.addEventListener("click", () => {
          if (this.state.restartPromptOpen) return;
          this.togglePause();
          if (this.pauseBtnEl.blur) this.pauseBtnEl.blur();
        });
      }
      if (this.restartBtnEl) {
        this.restartBtnEl.addEventListener("click", () => {
          this.requestRestart(false);
          if (this.restartBtnEl.blur) this.restartBtnEl.blur();
        });
      }
      if (pauseResumeBtn) {
        pauseResumeBtn.addEventListener("click", () => {
          this.resumeGame();
          if (pauseResumeBtn.blur) pauseResumeBtn.blur();
        });
      }
      if (pauseRestartBtn) {
        pauseRestartBtn.addEventListener("click", () => {
          this.requestRestart(true);
          if (pauseRestartBtn.blur) pauseRestartBtn.blur();
        });
      }
      if (confirmRestartBtn) {
        confirmRestartBtn.addEventListener("click", () => {
          this.confirmRestart();
          if (confirmRestartBtn.blur) confirmRestartBtn.blur();
        });
      }
      if (cancelRestartBtn) {
        cancelRestartBtn.addEventListener("click", () => {
          this.cancelRestart();
          if (cancelRestartBtn.blur) cancelRestartBtn.blur();
        });
      }
      if (this.restartOverlayEl) {
        this.restartOverlayEl.addEventListener("click", (e) => {
          if (e.target === this.restartOverlayEl) this.cancelRestart();
        });
      }
      if (pauseMenuBtn) pauseMenuBtn.addEventListener("click", () => this.openMenu());
      if (backMenuBtn) backMenuBtn.addEventListener("click", () => this.openMenu());
      if (closeModalBtn) closeModalBtn.addEventListener("click", () => this.closeHowToPlay());
      if (confirmModalBtn) confirmModalBtn.addEventListener("click", () => this.closeHowToPlay());
      if (this.nextLevelBtnEl) {
        this.nextLevelBtnEl.addEventListener("click", () => {
          const nextSequential = LEVELS.find((lvl) => lvl.id === this.state.level + 1);
          const nextLevel = nextSequential || this.getNextUncompletedLevel(this.state.level);
          this.startLevel(nextLevel ? nextLevel.id : 1);
        });
      }
      if (replayLevelBtn) replayLevelBtn.addEventListener("click", () => this.startLevel(this.state.level));
      if (completeMenuBtn) completeMenuBtn.addEventListener("click", () => this.openMenu());
      if (gameOverRetryBtn) {
        gameOverRetryBtn.addEventListener("click", () => {
          this.restartCurrentLevel();
          if (gameOverRetryBtn.blur) gameOverRetryBtn.blur();
        });
      }
      if (gameOverMenuBtn) {
        gameOverMenuBtn.addEventListener("click", () => {
          this.openMenu();
          if (gameOverMenuBtn.blur) gameOverMenuBtn.blur();
        });
      }
      if (victoryPlayAgainBtn) {
        victoryPlayAgainBtn.addEventListener("click", () => {
          this.resetCampaignProgress();
          this.startLevel(1);
          if (victoryPlayAgainBtn.blur) victoryPlayAgainBtn.blur();
        });
      }
      if (victoryMenuBtn) {
        victoryMenuBtn.addEventListener("click", () => {
          this.openMenu();
          if (victoryMenuBtn.blur) victoryMenuBtn.blur();
        });
      }
      if (this.tutorialNextBtnEl) {
        this.tutorialNextBtnEl.addEventListener("click", () => {
          this.advanceTutorial();
          if (this.tutorialNextBtnEl.blur) this.tutorialNextBtnEl.blur();
        });
      }
      if (this.tutorialSkipBtnEl) {
        this.tutorialSkipBtnEl.addEventListener("click", () => {
          this.skipTutorial();
          if (this.tutorialSkipBtnEl.blur) this.tutorialSkipBtnEl.blur();
        });
      }

      if (this.modalEl) {
        this.modalEl.addEventListener("click", (e) => {
          if (e.target === this.modalEl) this.closeHowToPlay();
        });
      }

      window.addEventListener("keydown", (e) => {
        this.audio.unlock();
        if (e.key === "Escape" && this.modalEl && !this.modalEl.hidden) {
          this.closeHowToPlay();
          return;
        }
        if (this.state.screen === "playing") {
          const key = e.key.toLowerCase();
          if (this.state.levelCompleted || this.state.gameOver || this.state.gameVictory) {
            if (["arrowup", "arrowdown", "arrowleft", "arrowright", " "].includes(key)) {
              e.preventDefault();
            }
            return;
          }
          if (this.state.restartPromptOpen) {
            if (key === "escape" && !e.repeat) {
              e.preventDefault();
              this.cancelRestart();
            } else if (key === "enter" && !e.repeat) {
              e.preventDefault();
              this.confirmRestart();
            } else if (["arrowup", "arrowdown", "arrowleft", "arrowright", " ", "tab"].includes(key)) {
              e.preventDefault();
            }
            return;
          }
          if (key === "r" && !e.repeat) {
            e.preventDefault();
            this.requestRestart(this.state.paused);
            return;
          }
          if ((key === "p" || key === "escape") && !e.repeat) {
            e.preventDefault();
            this.togglePause();
            return;
          }
          if (this.state.paused) {
            if (["arrowup", "arrowdown", "arrowleft", "arrowright", " ", "tab"].includes(key)) {
              e.preventDefault();
            }
            return;
          }
          if (key === "tab") {
            e.preventDefault();
            if (!e.repeat) this.toggleControlMode();
            return;
          }
          if (["arrowup", "arrowdown", "arrowleft", "arrowright", " "].includes(key)) {
            e.preventDefault();
          }
          if ((key === " " || key === "enter") && !e.repeat) {
            const hoveredAlignedNode = this.nodeStates.find((n) => !n.activated && n.isHovered);
            const nearbyNode = this.nodeStates.find((n) => !n.activated && n.isPlayerNear);
            const targetNode = hoveredAlignedNode || nearbyNode;
            if (targetNode) {
              this.tryActivateNode(targetNode);
            } else {
              this.tryActivateBridge();
            }
          }
          this.keysDown.add(key);
        }
      });

      window.addEventListener("keyup", (e) => {
        this.keysDown.delete(e.key.toLowerCase());
      });

      window.addEventListener("blur", () => {
        this.keysDown.clear();
        this.polariscope.isDraggingRotation = false;
      });

      // Mouse/pointer interaction: drag lens/right-drag or wheel to rotate; click terrace to walk
      const toLogicalPoint = (clientX, clientY) => {
        const rect = this.canvas.getBoundingClientRect();
        return {
          x: ((clientX - rect.left) - this.viewport.offsetX) / this.viewport.scale,
          y: ((clientY - rect.top) - this.viewport.offsetY) / this.viewport.scale,
        };
      };

      const updatePointerPosition = (lx, ly) => {
        this.polariscope.targetX = Math.max(90, Math.min(LOGICAL_WIDTH - 90, lx));
        this.polariscope.targetY = Math.max(90, Math.min(LOGICAL_HEIGHT - 90, ly));
        this.polariscope.pointerActive = true;
      };

      this.canvas.addEventListener("contextmenu", (e) => {
        if (this.state.screen === "playing") e.preventDefault();
      });

      this.canvas.addEventListener("pointermove", (e) => {
        if (
          this.state.screen !== "playing" ||
          this.state.levelCompleted ||
          this.state.gameOver ||
          this.state.gameVictory ||
          this.state.paused ||
          this.state.restartPromptOpen
        ) return;
        const { x: lx, y: ly } = toLogicalPoint(e.clientX, e.clientY);

        for (const node of this.nodeStates) {
          node.isHovered = Math.hypot(lx - node.x, ly - node.y) <= node.radius + 14;
        }

        if (this.polariscope.isDraggingRotation) {
          const dragNode = this.polariscope.dragNode;
          const pivotX = dragNode ? dragNode.x : this.polariscope.x;
          const pivotY = dragNode ? dragNode.y : this.polariscope.y;
          const curAngle = Math.atan2(ly - pivotY, lx - pivotX);
          const delta = Math.atan2(
            Math.sin(curAngle - this.polariscope.dragLastAngle),
            Math.cos(curAngle - this.polariscope.dragLastAngle)
          );
          if (Math.abs(delta) > 0.012) {
            this.polariscope.dragMoved = true;
          }
          if (dragNode) {
            dragNode.targetAngle += delta;
            dragNode.rotationFeedback = 1;
          } else {
            this.polariscope.targetAngle += delta;
            this.polariscope.rotationFeedback = 1;
          }
          this.polariscope.dragLastAngle = curAngle;
          return;
        }

        updatePointerPosition(lx, ly);
      });

      this.canvas.addEventListener("pointerdown", (e) => {
        this.audio.unlock();
        if (
          this.state.screen !== "playing" ||
          this.state.levelCompleted ||
          this.state.gameOver ||
          this.state.gameVictory ||
          this.state.paused ||
          this.state.restartPromptOpen
        ) return;
        const { x: lx, y: ly } = toLogicalPoint(e.clientX, e.clientY);
        const clickedNode = this.findNodeAtPoint(lx, ly);
        const clickedBridge = this.findBridgeAtPoint(lx, ly);

        // Interacting directly with an unactivated polariscope node rotates/activates it independently
        if (clickedNode && !clickedNode.activated) {
          this.polariscope.isDraggingRotation = true;
          this.polariscope.dragMoved = false;
          this.polariscope.dragNode = clickedNode;
          this.polariscope.dragBridge = null;
          this.polariscope.dragStartLogical = { x: lx, y: ly };
          this.polariscope.dragButton = e.button;
          this.polariscope.dragLastAngle = Math.atan2(ly - clickedNode.y, lx - clickedNode.x);
          return;
        }

        // Dragging on the polariscope instrument (or right-click drag) rotates filters without moving player
        if (e.button === 2 || this.isPointOnPolariscope(lx, ly)) {
          this.polariscope.isDraggingRotation = true;
          this.polariscope.dragMoved = false;
          this.polariscope.dragNode = null;
          this.polariscope.dragBridge = clickedBridge;
          this.polariscope.dragStartLogical = { x: lx, y: ly };
          this.polariscope.dragButton = e.button;
          this.polariscope.dragLastAngle = Math.atan2(ly - this.polariscope.y, lx - this.polariscope.x);
          this.polariscope.pointerActive = true;
          this.polariscope.targetX = this.polariscope.x;
          this.polariscope.targetY = this.polariscope.y;
          return;
        }

        // Clicking an unactivated bridge activates it if aligned, or shows locked feedback
        if (clickedBridge && !clickedBridge.activated) {
          updatePointerPosition(lx, ly);
          this.tryActivateBridge(clickedBridge);
          return;
        }

        updatePointerPosition(lx, ly);
        this.player.setTarget(lx, ly);
      });

      const endRotationDrag = (e) => {
        if (
          this.state.levelCompleted ||
          this.state.gameOver ||
          this.state.gameVictory ||
          this.state.paused ||
          this.state.restartPromptOpen
        ) {
          this.polariscope.isDraggingRotation = false;
          this.polariscope.dragNode = null;
          this.polariscope.dragBridge = null;
          this.polariscope.dragStartLogical = null;
          return;
        }
        if (this.polariscope.isDraggingRotation && !this.polariscope.dragMoved) {
          if (this.polariscope.dragNode && !this.polariscope.dragNode.activated) {
            if (this.polariscope.dragNode.isAngleAligned || this.polariscope.dragNode.isPlayerNear) {
              this.tryActivateNode(this.polariscope.dragNode);
            } else {
              this.player.setTarget(this.polariscope.dragNode.x, this.polariscope.dragNode.y);
            }
          } else if (this.polariscope.dragBridge && !this.polariscope.dragBridge.activated) {
            this.tryActivateBridge(this.polariscope.dragBridge);
          } else if (
            this.polariscope.dragStartLogical &&
            this.polariscope.dragButton !== 2 &&
            (!e || e.button === 0 || e.button === undefined)
          ) {
            this.player.setTarget(
              this.polariscope.dragStartLogical.x,
              this.polariscope.dragStartLogical.y
            );
          }
        }
        this.polariscope.isDraggingRotation = false;
        this.polariscope.dragNode = null;
        this.polariscope.dragBridge = null;
        this.polariscope.dragStartLogical = null;
      };
      window.addEventListener("pointerup", endRotationDrag);
      window.addEventListener("pointercancel", endRotationDrag);

      this.canvas.addEventListener(
        "wheel",
        (e) => {
          if (
            this.state.screen !== "playing" ||
            this.state.levelCompleted ||
            this.state.gameOver ||
            this.state.gameVictory ||
            this.state.paused ||
            this.state.restartPromptOpen
          ) return;
          e.preventDefault();
          const rotTarget = this.getActiveRotationTarget(true);
          if (rotTarget.kind === "node") {
            rotTarget.node.targetAngle += Math.sign(e.deltaY) * 0.14;
            rotTarget.node.rotationFeedback = 1;
          } else {
            this.polariscope.targetAngle += Math.sign(e.deltaY) * 0.14;
            this.polariscope.rotationFeedback = 1;
          }
        },
        { passive: false }
      );
      this.canvas.addEventListener("pointerleave", () => {
        if (!this.polariscope.isDraggingRotation) {
          this.polariscope.pointerActive = false;
        }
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

    getFilterRotationInput() {
      if (
        this.state.screen !== "playing" ||
        this.state.levelCompleted ||
        this.state.gameOver ||
        this.state.gameVictory ||
        this.state.paused ||
        this.state.restartPromptOpen
      ) return 0;

      // Q / E always rotate filters; A / D & Left / Right rotate in "filter" mode (default)
      let ccw = this.keysDown.has("q");
      let cw = this.keysDown.has("e");

      if (this.state.controlMode === "filter") {
        ccw = ccw || this.keysDown.has("a") || this.keysDown.has("arrowleft");
        cw = cw || this.keysDown.has("d") || this.keysDown.has("arrowright");
      }

      return (cw ? 1 : 0) - (ccw ? 1 : 0);
    }

    getPlayerInputAxes() {
      if (
        this.state.screen !== "playing" ||
        this.state.levelCompleted ||
        this.state.gameOver ||
        this.state.gameVictory ||
        this.state.paused ||
        this.state.restartPromptOpen
      ) {
        return { x: 0, y: 0 };
      }
      // Prevent rotation keys (A/D & Left/Right) from moving player while in Filter mode
      const canMoveHorizontal = this.state.controlMode === "walk";
      const left = canMoveHorizontal && (this.keysDown.has("a") || this.keysDown.has("arrowleft")) ? 1 : 0;
      const right = canMoveHorizontal && (this.keysDown.has("d") || this.keysDown.has("arrowright")) ? 1 : 0;
      const up = this.keysDown.has("w") || this.keysDown.has("arrowup") ? 1 : 0;
      const down = this.keysDown.has("s") || this.keysDown.has("arrowdown") ? 1 : 0;
      return { x: right - left, y: down - up };
    }

    update(dt) {
      if (
        this.state.screen === "playing" &&
        (this.state.paused || this.state.restartPromptOpen || this.state.gameOver || this.state.gameVictory)
      ) {
        return;
      }
      this.state.time += dt;
      this.particles.update(dt);

      const prevPlayerX = this.player.x;
      const prevPlayerY = this.player.y;
      const isActivePlay =
        this.state.screen === "playing" &&
        !this.state.levelCompleted &&
        !this.state.gameOver &&
        !this.state.gameVictory;
      if (isActivePlay) {
        this.levelElapsed += dt;
      }
      const inputAxes = isActivePlay ? this.getPlayerInputAxes() : { x: 0, y: 0 };
      if (!this.state.levelCompleted) {
        this.player.update(dt, inputAxes);
      }

      if (isActivePlay) {
        if (!this.state.hasMoved && Math.hypot(this.player.x - 222, this.player.y - 479) > 10) {
          this.state.hasMoved = true;
        }
      }

      if (this.lockNoticeCooldown > 0) {
        this.lockNoticeCooldown = Math.max(0, this.lockNoticeCooldown - dt);
      }
      if (this.obstacleCooldown > 0) {
        this.obstacleCooldown = Math.max(0, this.obstacleCooldown - dt);
      }
      if (this.obstacleFlash.timer > 0) {
        this.obstacleFlash.timer = Math.max(0, this.obstacleFlash.timer - dt);
      }

      if (isActivePlay && this.player.lastHitObstacle && this.obstacleCooldown <= 0) {
        const obs = this.player.lastHitObstacle;
        this.obstacleCooldown = 0.55;
        this.obstacleFlash = {
          timer: 0.38,
          maxTimer: 0.38,
          x: obs.x,
          y: obs.y,
          rx: obs.rx,
          ry: obs.ry,
        };
      }

      // Detect if player is pushing against an inactive barrier/bridge and show clear failure feedback
      if (isActivePlay && this.lockNoticeCooldown <= 0) {
        const moved = Math.hypot(this.player.x - prevPlayerX, this.player.y - prevPlayerY);
        const tryingToMove = Math.hypot(inputAxes.x, inputAxes.y) > 0 || Boolean(this.player.targetPoint);
        if (tryingToMove && (this.player.lastBlockedWalkable || moved < 0.35)) {
          const curPhase = this.getCurrentBarrierPhase();
          for (const b of this.bridgeStates) {
            if (b.activated) continue;
            const dStart = Math.hypot(this.player.x - b.x1, this.player.y - b.y1);
            const dEnd = Math.hypot(this.player.x - b.x2, this.player.y - b.y2);
            if (Math.min(dStart, dEnd) <= 28) {
              b.rejectFeedback = 1;
              if (curPhase.id === "red") b.redDeflectFlash = 1;
              if (curPhase.id === "amber") b.amberPulseFlash = 1;
              if (curPhase.id === "cyan") b.cyanRippleFlash = 1;
              this.lockNoticeCooldown = 1.8;
              const msg =
                curPhase.id === "red"
                  ? b.requiredPhase === "red"
                    ? `Red Phase Active — align polariscope & press Space / Tap Span ${b.index + 1} to unlock!`
                    : `Red Barrier Blocked Span ${b.index + 1} — wait for ${b.requiredPhaseLabel} phase!`
                  : curPhase.id === "amber"
                    ? b.requiredPhase === "amber"
                      ? `Amber Phase Active — align polariscope & press Space / Tap Span ${b.index + 1} to harmonize!`
                      : `Amber Barrier Blocked Span ${b.index + 1} — wait for ${b.requiredPhaseLabel} phase!`
                    : curPhase.id === "cyan"
                      ? b.requiredPhase === "cyan"
                        ? `Cyan Phase Active — align polariscope & press Space / Tap Span ${b.index + 1} to resonate!`
                        : `Cyan Barrier Blocked Span ${b.index + 1} — wait for ${b.requiredPhaseLabel} phase!`
                      : `Barrier Closed (${curPhase.label} phase) — align & activate Span ${b.index + 1} during ${b.requiredPhaseLabel} phase!`;
              this.showStatusBanner(msg, "misaligned");
              break;
            }
          }
        }
      }

      // Cycle barrier phases (Red -> Amber -> Cyan) with smooth color interpolation & transition flash
      const levelCfg = this.getActiveLevelConfig();
      const phaseDuration = levelCfg.phaseDuration || 4;
      if (isActivePlay) {
        this.barrierCycle.elapsed += dt;
        if (this.barrierCycle.elapsed >= phaseDuration) {
          this.barrierCycle.elapsed -= phaseDuration;
          this.barrierCycle.phaseIndex =
            (this.barrierCycle.phaseIndex + 1) % BARRIER_PHASES.length;
          this.barrierCycle.flash = 1;

          const newPhase = this.getCurrentBarrierPhase();
          if (newPhase.id === "red") this.barrierCycle.redEnterFlash = 1;
          if (newPhase.id === "amber") this.barrierCycle.amberEnterFlash = 1;
          if (newPhase.id === "cyan") this.barrierCycle.cyanEnterFlash = 1;
          const matchingReady = this.bridgeStates.find(
            (b) => !b.activated && b.allHighlighted && b.requiredPhase === newPhase.id
          );
          if (matchingReady) {
            this.showStatusBanner(
              `Barrier Phase: ${newPhase.label} — Span ${matchingReady.index + 1} Matches! Press Space or Tap Span`,
              "aligned",
              2.4
            );
          }
        }
      } else if (this.state.screen !== "playing") {
        // Gentle preview cycle on main menu backdrop
        this.barrierCycle.elapsed += dt * 0.6;
        if (this.barrierCycle.elapsed >= phaseDuration) {
          this.barrierCycle.elapsed -= phaseDuration;
          this.barrierCycle.phaseIndex =
            (this.barrierCycle.phaseIndex + 1) % BARRIER_PHASES.length;
          this.barrierCycle.flash = 0.65;
          const previewPhase = this.getCurrentBarrierPhase();
          if (previewPhase.id === "red") this.barrierCycle.redEnterFlash = 0.85;
          if (previewPhase.id === "amber") this.barrierCycle.amberEnterFlash = 0.85;
          if (previewPhase.id === "cyan") this.barrierCycle.cyanEnterFlash = 0.85;
        }
      }

      const activePhase = this.getCurrentBarrierPhase();
      const targetRgb = activePhase.rgb;
      const colorEase = 1 - Math.exp(-dt * 8);
      for (let i = 0; i < 3; i++) {
        this.barrierCycle.displayRgb[i] +=
          (targetRgb[i] - this.barrierCycle.displayRgb[i]) * colorEase;
      }
      const targetRed = activePhase.id === "red" ? 1 : 0;
      const targetAmber = activePhase.id === "amber" ? 1 : 0;
      const targetCyan = activePhase.id === "cyan" ? 1 : 0;
      this.barrierCycle.redIntensity +=
        (targetRed - this.barrierCycle.redIntensity) * (1 - Math.exp(-dt * 7));
      this.barrierCycle.amberIntensity +=
        (targetAmber - this.barrierCycle.amberIntensity) * (1 - Math.exp(-dt * 7));
      this.barrierCycle.cyanIntensity +=
        (targetCyan - this.barrierCycle.cyanIntensity) * (1 - Math.exp(-dt * 7));
      if (this.barrierCycle.redEnterFlash > 0) {
        this.barrierCycle.redEnterFlash = Math.max(0, this.barrierCycle.redEnterFlash - dt * 1.5);
      }
      if (this.barrierCycle.amberEnterFlash > 0) {
        this.barrierCycle.amberEnterFlash = Math.max(0, this.barrierCycle.amberEnterFlash - dt * 1.5);
      }
      if (this.barrierCycle.cyanEnterFlash > 0) {
        this.barrierCycle.cyanEnterFlash = Math.max(0, this.barrierCycle.cyanEnterFlash - dt * 1.5);
      }
      if (this.barrierCycle.flash > 0) {
        this.barrierCycle.flash = Math.max(0, this.barrierCycle.flash - dt * 2.2);
      }

      // Smooth & precise rotation for active Polariscope Node OR handheld Polariscope lens
      const rotateDir = this.getFilterRotationInput();
      const rotTarget = this.getActiveRotationTarget();
      if (isActivePlay) {
        if (rotateDir !== 0) {
          this.polariscope.holdDuration = Math.min(0.28, this.polariscope.holdDuration + dt);
          const ramp = this.polariscope.holdDuration / 0.28;
          const angularSpeed = 0.95 + ramp * 1.45; // Fine precision on tap, swift sweep when held
          if (rotTarget.kind === "node") {
            rotTarget.node.targetAngle += rotateDir * angularSpeed * dt;
            rotTarget.node.rotationFeedback = Math.min(1, rotTarget.node.rotationFeedback + dt * 6);
          } else {
            this.polariscope.targetAngle += rotateDir * angularSpeed * dt;
            this.polariscope.rotationFeedback = Math.min(1, this.polariscope.rotationFeedback + dt * 6);
          }
        } else {
          this.polariscope.holdDuration = 0;
        }
      } else if (this.state.screen !== "playing") {
        // Gentle showcase rotation on main menu background
        this.polariscope.targetAngle += dt * 0.35;
      }

      const angleDiff = this.polariscope.targetAngle - this.polariscope.angle;
      if (!this.state.levelCompleted) {
        this.polariscope.angle += angleDiff * (1 - Math.exp(-dt * 18));
      }

      const isActivelyRotating =
        isActivePlay &&
        (rotateDir !== 0 ||
          (this.polariscope.isDraggingRotation && !this.polariscope.dragNode) ||
          Math.abs(angleDiff) > 0.008);

      if (isActivelyRotating) {
        this.polariscope.rotationFeedback = Math.min(1, this.polariscope.rotationFeedback + dt * 5);
      } else {
        this.polariscope.rotationFeedback = Math.max(0, this.polariscope.rotationFeedback - dt * 2.8);
      }

      // Evaluate hidden stress lines, independent polariscope nodes, hazards & Sanctuary goal
      if (isActivePlay) {
        if (!this.state.hasRotated && Math.abs(this.polariscope.angle - levelCfg.initialAngle) > 0.12) {
          this.state.hasRotated = true;
        }
        this.updateNodes(dt);
        this.updateStressLines(dt);
        this.updateHazards(dt, prevPlayerX, prevPlayerY);

        // Detect crossing activated bridges to reach the level Sanctuary goal
        if (this.hasReachedLevelGoal(levelCfg)) {
          this.completeCurrentLevel(levelCfg);
        }
      }

      if (this.statusBanner.timer > 0) {
        this.statusBanner.timer = Math.max(0, this.statusBanner.timer - dt);
      }

      // Sync HUD Filter Angle, barrier countdown bar & stress tracking
      const activeNode = rotTarget.kind === "node" ? rotTarget.node : null;
      const newDegrees = activeNode
        ? this.computePolarAlignment(activeNode.angle, activeNode.optimalDeg, levelCfg.toleranceDeg).angleDegrees
        : this.getNormalizedAngleDegrees();
      const newRotatingFlag = activeNode
        ? activeNode.rotationFeedback > 0.06
        : this.polariscope.rotationFeedback > 0.06;
      if (this.state.screen === "playing") {
        this.state.angleDegrees = newDegrees;
        this.state.isRotating = newRotatingFlag;
        this.syncProgressAndHUD();
      }

      // Position polariscope clearly near the player when idle, or over middle bridge on Menu
      if (!this.polariscope.pointerActive) {
        if (this.state.screen === "playing") {
          const facingOffset =
            this.player.facing === "left"
              ? { x: -60, y: -38 }
              : this.player.facing === "up"
                ? { x: 0, y: -74 }
                : this.player.facing === "down"
                  ? { x: 42, y: -38 }
                  : { x: 60, y: -38 };

          const hoverBob = Math.sin(this.state.time * 1.6) * 4;
          this.polariscope.targetX = Math.max(
            110,
            Math.min(LOGICAL_WIDTH - 110, this.player.x + facingOffset.x)
          );
          this.polariscope.targetY = Math.max(
            95,
            Math.min(LOGICAL_HEIGHT - 115, this.player.y + facingOffset.y + hoverBob)
          );
        } else {
          this.polariscope.targetX = 655 + Math.sin(this.state.time * 0.55) * 42;
          this.polariscope.targetY = 398 + Math.cos(this.state.time * 0.7) * 14;
        }
      }

      const ease = 1 - Math.exp(-dt * 7);
      this.polariscope.x += (this.polariscope.targetX - this.polariscope.x) * ease;
      this.polariscope.y += (this.polariscope.targetY - this.polariscope.y) * ease;
    }

    updateNodes(dt) {
      if (!this.nodeStates.length) return;
      const levelCfg = this.getActiveLevelConfig();
      const nodeTolerance = (levelCfg.toleranceDeg || 13) + 2;

      for (const node of this.nodeStates) {
        const diff = node.targetAngle - node.angle;
        node.angle += diff * (1 - Math.exp(-dt * 16));
        node.isPlayerNear = Math.hypot(this.player.x - node.x, this.player.y - node.y) <= 46;

        const align = this.computePolarAlignment(node.angle, node.optimalDeg, nodeTolerance);
        node.angularErrorDeg = align.errorDeg;
        node.rotateHint = align.rotateHint;
        node.isAngleAligned = align.isAligned;

        const targetGlow = node.activated || node.isAngleAligned ? 1 : 0;
        node.alignedGlow += (targetGlow - node.alignedGlow) * (1 - Math.exp(-dt * 10));

        if (Math.abs(diff) > 0.008) {
          node.rotationFeedback = Math.min(1, node.rotationFeedback + dt * 5);
        } else {
          node.rotationFeedback = Math.max(0, node.rotationFeedback - dt * 3);
        }
        if (node.activated && node.activateAnim < 1) {
          node.activateAnim = Math.min(1, node.activateAnim + dt * 1.8);
        }
        if (node.rejectFeedback > 0) {
          node.rejectFeedback = Math.max(0, node.rejectFeedback - dt * 2.4);
        }
      }
    }

    updateHazards(dt, prevPlayerX = this.player.x, prevPlayerY = this.player.y) {
      if (this.hazardCooldown > 0) {
        this.hazardCooldown = Math.max(0, this.hazardCooldown - dt);
      }
      if (this.hazardFeedback.timer > 0) {
        this.hazardFeedback.timer = Math.max(0, this.hazardFeedback.timer - dt);
      }
      if (!this.hazardStates.length) return;

      for (const h of this.hazardStates) {
        h.prevX = h.x;
        h.prevY = h.y;
        const pos = this.sampleHazardPosition(h, this.levelElapsed);
        h.x = pos.x;
        h.y = pos.y;
        h.vx = dt > 0 ? (h.x - h.prevX) / dt : 0;
        h.vy = dt > 0 ? (h.y - h.prevY) / dt : 0;

        // Subtle motion trail recording recent world positions
        if (!h.trail.length || Math.hypot(h.x - h.trail[0].x, h.y - h.trail[0].y) >= 4.5) {
          h.trail.unshift({ x: h.x, y: h.y });
          if (h.trail.length > 5) h.trail.pop();
        }

        h.spin += dt * (h.pattern === "orbit" ? 2.6 : 2.1 + h.speed * 0.8);

        if (h.pulseRange > 0) {
          const swell = Math.max(0, Math.sin(this.levelElapsed * 2.5 + h.phase));
          h.activeRadius = h.baseRadius + swell * h.pulseRange;
        } else {
          h.activeRadius = h.baseRadius;
        }

        if (h.hitFlash > 0) {
          h.hitFlash = Math.max(0, h.hitFlash - dt * 2.5);
        }

        // Relative swept-segment check (prev -> current for BOTH player and moving hazard)
        const rel0X = prevPlayerX - h.prevX;
        const rel0Y = prevPlayerY - h.prevY;
        const rel1X = this.player.x - h.x;
        const rel1Y = this.player.y - h.y;
        const dRelX = rel1X - rel0X;
        const dRelY = rel1Y - rel0Y;
        const dRelLenSq = dRelX * dRelX + dRelY * dRelY;
        let tHit = 1;
        if (dRelLenSq > 0.0001) {
          tHit = Math.max(0, Math.min(1, -(rel0X * dRelX + rel0Y * dRelY) / dRelLenSq));
        }
        const dx = rel0X + dRelX * tHit;
        const dy = rel0Y + dRelY * tHit;
        const hitX = h.prevX + (h.x - h.prevX) * tHit;
        const hitY = h.prevY + (h.y - h.prevY) * tHit;
        const dist = Math.hypot(dx, dy);
        const targetWarn = dist <= h.activeRadius + 38 ? 1 : 0;
        h.nearWarning += (targetWarn - h.nearWarning) * (1 - Math.exp(-dt * 10));

        if (this.hazardCooldown <= 0 && dist <= h.activeRadius + 8.5) {
          this.hazardCooldown = 1.35;
          h.hitFlash = 1;
          this.hazardFeedback = { timer: 0.65, maxTimer: 0.65, x: hitX, y: hitY };

          // Safe collider-resolved push away from the knot (biased toward terrace safe footing)
          let nx = dist > 0.01 ? dx / dist : -1;
          let ny = dist > 0.01 ? dy / dist : 0;
          if (h.safeSpot) {
            const sx = h.safeSpot.x - h.x;
            const sy = h.safeSpot.y - h.y;
            const sLen = Math.hypot(sx, sy);
            if (sLen > 1 && dist < 8) {
              nx = sx / sLen;
              ny = sy / sLen;
            }
          }
          const pushed = this.gardenCollider.resolveMovement(
            this.player.x,
            this.player.y,
            this.player.x + nx * 28,
            this.player.y + ny * 14
          );
          this.player.x = pushed.x;
          this.player.y = pushed.y;
          this.player.vx = 0;
          this.player.vy = 0;
          this.player.targetPoint = null;
          this.state.score = Math.max(0, this.state.score - 35);
          this.state.attempts = Math.max(0, this.state.attempts - 1);
          this.audio.playHazardWarning();

          if (this.state.attempts <= 0) {
            this.triggerGameOver(this.getActiveLevelConfig());
            return;
          }

          this.showStatusBanner(
            `${h.label} Hit! -1 Vitality (${this.state.attempts}/${this.state.maxAttempts} left, -35 Score)`,
            "misaligned",
            2.6
          );
          this.syncProgressAndHUD();
        }
      }
    }

    updateStressLines(dt) {
      const levelCfg = this.getActiveLevelConfig();
      let stateChanged = false;

      for (const b of this.bridgeStates) {
        const midX = (b.x1 + b.x2) * 0.5;
        const midY = (b.y1 + b.y2) * 0.5;

        const align = this.computePolarAlignment(
          this.polariscope.angle,
          b.optimalDeg,
          levelCfg.toleranceDeg
        );
        b.angularErrorDeg = align.errorDeg;
        b.rotateHint = align.rotateHint;

        let anyLineInside = false;
        for (const line of b.stressLines) {
          if (this.isPointInsidePolariscope(line.wx, line.wy)) {
            anyLineInside = true;
            if (!line.revealed) {
              line.revealed = true;
            }
          }
        }

        b.isInspected = anyLineInside || this.isPointInsidePolariscope(midX, midY);
        b.isAngleAligned = align.isAligned;
        const wasAligned = b.isAligned;
        b.isAligned = b.isInspected && b.isAngleAligned;
        if (b.isAligned !== wasAligned) {
          stateChanged = true;
        }

        for (const line of b.stressLines) {
          const inside = this.isPointInsidePolariscope(line.wx, line.wy);
          if (inside && b.isAligned && !line.highlighted) {
            line.highlighted = true;
            this.state.score += 25;
            this.audio.playPoints();
            stateChanged = true;
          }

          const targetGlow = line.highlighted ? 1 : inside ? 0.5 : line.revealed ? 0.22 : 0;
          line.glow += (targetGlow - line.glow) * (1 - Math.exp(-dt * 10));
        }

        const nowAll = b.stressLines.every((l) => l.highlighted);
        if (nowAll && !b.allHighlighted) {
          b.allHighlighted = true;
          stateChanged = true;
          this.audio.playPolariscopeActivate();
          this.showStatusBanner(
            `Span ${b.index + 1} Ready! Keep Aligned & Press Space or Tap Span to Activate`,
            "aligned",
            3.0
          );
        } else {
          b.allHighlighted = nowAll;
        }

        if (b.activated) {
          if (b.activateAnim < 1) {
            b.activateAnim = Math.min(1, b.activateAnim + dt * 1.5);
          }
          b.activeBlend += (1 - b.activeBlend) * (1 - Math.exp(-dt * 6));
        }
        if (b.rejectFeedback > 0) {
          b.rejectFeedback = Math.max(0, b.rejectFeedback - dt * 2.4);
        }
        if (b.redDeflectFlash > 0) {
          b.redDeflectFlash = Math.max(0, b.redDeflectFlash - dt * 2.1);
        }
        if (b.amberPulseFlash > 0) {
          b.amberPulseFlash = Math.max(0, b.amberPulseFlash - dt * 2.1);
        }
        if (b.cyanRippleFlash > 0) {
          b.cyanRippleFlash = Math.max(0, b.cyanRippleFlash - dt * 2.1);
        }
      }

      if (stateChanged) {
        this.syncProgressAndHUD();
      }
    }

    render() {
      const { ctx } = this;
      const { width, height, scale, offsetX, offsetY, dpr } = this.viewport;

      ctx.save();
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      // Full-viewport sky & water backdrop so mobile/ultrawide screens have zero black bars
      this.drawBackdrop(ctx, width, height);

      // Centered logical garden stage (ordered far-to-near for natural depth)
      ctx.save();
      ctx.translate(offsetX, offsetY);
      ctx.scale(scale, scale);

      this.drawDistantShrineSilhouettes(ctx);
      this.drawLightRays(ctx);
      this.drawPondLifeAndReflections(ctx);
      this.drawWaterRipples(ctx);
      this.drawMistLayer(ctx);
      this.drawDistantGardenLantern(ctx, 646, 596, 0.85);

      // Bridges behind/between terraces (using live bridgeStates)
      for (const bridge of this.bridgeStates) {
        this.drawCrystalBridge(ctx, bridge, false);
      }

      // Stepped stone & moss terraces
      for (const terrace of TERRACES) {
        this.drawTerrace(ctx, terrace);
      }

      // Zen Garden, Canopy, Crystal, Overgrowth & Master level atmosphere accents
      const activeLevel = this.getActiveLevelConfig();
      if (activeLevel.id === 1) {
        this.drawZenGardenDetails(ctx);
      } else if (activeLevel.id === 2) {
        this.drawColorfulCanopyAccents(ctx);
      } else if (activeLevel.id === 3) {
        this.drawCrystalTerraceAccents(ctx);
      } else if (activeLevel.id === 4) {
        this.drawOvergrowthValleyAccents(ctx);
      } else if (activeLevel.id === 5) {
        this.drawMasterSanctuaryAccents(ctx);
      }
      if (this.state.screen === "playing") {
        for (const hazard of this.hazardStates) {
          this.drawHazardPatrolTrack(ctx, hazard);
        }
        for (const node of this.nodeStates) {
          if (node.requiresNodeIndex >= 0) {
            const upstream = this.nodeStates[node.requiresNodeIndex];
            if (upstream) this.drawNodeRelayLink(ctx, upstream, node);
          }
          const bridge = this.bridgeStates[node.bridgeIndex];
          if (bridge) this.drawNodeConduit(ctx, node, bridge);
        }
      }
      if (this.state.screen === "playing" && activeLevel.goal) {
        this.drawSanctuaryGoal(ctx, activeLevel.goal);
      }

      // Small stone pathways winding across terraces & pond edge
      for (const path of STONE_PATHWAYS) {
        this.drawStonePathway(ctx, path);
      }

      // Pond stones & lotus pads
      for (const stone of STONES) {
        if (stone.y >= 520) this.drawStoneCluster(ctx, stone);
      }
      for (const plant of DECORATIVE_PLANTS) {
        if (plant.kind === "lotus") this.drawDecorativePlant(ctx, plant);
      }

      // Click/tap destination marker beneath terrace props
      if (this.state.screen === "playing") {
        this.player.drawTargetMarker(ctx);
      }

      // Depth-sorted terrace objects, polariscope nodes, branch-knot hazards & explorer
      const depthItems = [
        { y: 313, draw: () => this.drawDistantGardenLantern(ctx, 1082, 286, 1.0) },
        {
          y: this.player.y,
          draw: () => {
            if (this.hazardCooldown > 0) {
              ctx.save();
              ctx.globalAlpha = 0.55 + Math.sin(this.state.time * 28) * 0.35;
              this.player.draw(ctx);
              ctx.restore();
            } else {
              this.player.draw(ctx);
            }
          },
        },
      ];
      if (this.state.screen === "playing") {
        for (const node of this.nodeStates) {
          depthItems.push({ y: node.y, draw: () => this.drawPolariscopeNode(ctx, node) });
        }
        for (const hazard of this.hazardStates) {
          depthItems.push({ y: hazard.y, draw: () => this.drawBranchKnotHazard(ctx, hazard) });
        }
      }
      for (const stone of STONES) {
        if (stone.y < 520) depthItems.push({ y: stone.y, draw: () => this.drawStoneCluster(ctx, stone) });
      }
      for (const plant of DECORATIVE_PLANTS) {
        if (plant.kind !== "lotus") depthItems.push({ y: plant.y, draw: () => this.drawDecorativePlant(ctx, plant) });
      }
      for (let i = 0; i < BONSAI_TREES.length; i++) {
        const tree = BONSAI_TREES[i];
        const themedTree =
          activeLevel.treePalettes && activeLevel.treePalettes.length
            ? {
                ...tree,
                palette: activeLevel.treePalettes[i % activeLevel.treePalettes.length],
                blossomSpecks: true,
              }
            : tree;
        depthItems.push({ y: tree.y, draw: () => this.drawBonsaiTree(ctx, themedTree) });
      }
      depthItems.sort((a, b) => a.y - b.y);
      for (const item of depthItems) {
        item.draw();
      }

      // Drifting petals / fireflies
      this.particles.draw(ctx);

      // Polariscope optical lens visual revealing hidden bridge stress lines
      this.drawPolariscopeVisual(ctx, this.polariscope);

      // Subtle foreground corner framing (kept away from gameplay terraces & bridges)
      this.drawForegroundScenery(ctx);

      // Non-intrusive alignment / bridge activation status pill & hazard encounter flash
      if (this.state.screen === "playing") {
        this.drawHazardEncounterFlash(ctx);
        this.drawStatusBanner(ctx);
      }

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

      // Soft celestial sun / moon disc & atmospheric halo
      const sunX = width * 0.74;
      const sunY = height * 0.24;
      const sunRadius = Math.max(width, height) * 0.24;
      const sunGrad = ctx.createRadialGradient(sunX, sunY, 10, sunX, sunY, sunRadius);
      sunGrad.addColorStop(0, levelTheme.sunGlow);
      sunGrad.addColorStop(1, "rgba(232, 201, 145, 0)");
      ctx.fillStyle = sunGrad;
      ctx.fillRect(0, 0, width, horizonY);

      ctx.fillStyle = "rgba(247, 236, 208, 0.28)";
      ctx.beginPath();
      ctx.arc(sunX, sunY, Math.min(width, height) * 0.036, 0, Math.PI * 2);
      ctx.fill();

      // Three layered misty mountain silhouettes for depth
      this.drawMountainLayer(ctx, width, horizonY, 0.22, PALETTE.hillFar, 0.0);
      this.drawMountainLayer(ctx, width, horizonY, 0.15, PALETTE.hillMid, 1.8);
      this.drawMountainLayer(ctx, width, horizonY, 0.09, PALETTE.hillNear, 3.4);

      // Water basin fill with soft horizon reflection
      const waterGrad = ctx.createLinearGradient(0, horizonY, 0, height);
      waterGrad.addColorStop(0, levelTheme.waterTop || PALETTE.waterTop);
      waterGrad.addColorStop(0.35, levelTheme.waterTop || "#132923");
      waterGrad.addColorStop(1, levelTheme.waterDeep || PALETTE.waterDeep);
      ctx.fillStyle = waterGrad;
      ctx.fillRect(0, horizonY, width, height - horizonY);
    }

    drawMountainLayer(ctx, width, baseY, ampRatio, color, phase) {
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.moveTo(0, baseY + 12);
      const steps = 9;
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

    drawDistantShrineSilhouettes(ctx) {
      ctx.save();
      // Subtle distant curved garden bridge / pagoda roof & misty pine silhouettes
      ctx.fillStyle = "rgba(20, 38, 30, 0.55)";

      // Left-rear pagoda silhouette on distant ridge
      ctx.save();
      ctx.translate(290, 355);
      ctx.fillRect(-10, -24, 20, 24);
      for (let tier = 0; tier < 2; tier++) {
        const y = -22 - tier * 15;
        const w = 24 - tier * 5;
        ctx.beginPath();
        ctx.moveTo(-w, y);
        ctx.quadraticCurveTo(0, y - 10, w, y);
        ctx.lineTo(w - 5, y + 4);
        ctx.lineTo(-w + 5, y + 4);
        ctx.closePath();
        ctx.fill();
      }
      ctx.fillRect(-1.5, -48, 3, 12);
      ctx.restore();

      // Distant soft bamboo & pine silhouettes along horizon
      ctx.fillStyle = "rgba(24, 45, 36, 0.42)";
      for (let i = 0; i < 6; i++) {
        const px = 420 + i * 115;
        const py = 368 + (i % 2) * 14;
        ctx.beginPath();
        ctx.ellipse(px, py, 36, 18, 0, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    drawLightRays(ctx) {
      ctx.save();
      const pulse = 0.045 + Math.sin(this.state.time * 0.6) * 0.012;
      const rayGrad = ctx.createLinearGradient(960, 40, 560, 520);
      rayGrad.addColorStop(0, `rgba(244, 226, 184, ${pulse * 1.4})`);
      rayGrad.addColorStop(1, "rgba(244, 226, 184, 0)");
      ctx.fillStyle = rayGrad;

      const rays = [
        [920, 20, 1020, 20, 680, 520, 540, 520],
        [1080, 40, 1170, 40, 910, 500, 790, 500],
      ];
      for (const [x1, y1, x2, y2, x3, y3, x4, y4] of rays) {
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
        ctx.lineTo(x3, y3);
        ctx.lineTo(x4, y4);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();
    }

    drawPondLifeAndReflections(ctx) {
      ctx.save();
      const t = this.state.time;

      // Soft warm lantern & sun reflection shimmer column on pond water
      const reflectGrad = ctx.createLinearGradient(0, 520, 0, 700);
      reflectGrad.addColorStop(0, "rgba(240, 202, 130, 0.12)");
      reflectGrad.addColorStop(1, "rgba(240, 202, 130, 0)");
      ctx.fillStyle = reflectGrad;
      ctx.beginPath();
      ctx.ellipse(945 + Math.sin(t * 1.4) * 5, 610, 52, 85, 0, 0, Math.PI * 2);
      ctx.fill();

      // Shallow submerged river pebbles near pond borders
      ctx.fillStyle = "rgba(44, 72, 62, 0.45)";
      const pebbles = [
        [165, 668, 12, 5], [190, 676, 8, 4], [410, 668, 11, 5],
        [820, 672, 14, 5], [1085, 664, 12, 5],
      ];
      for (const [px, py, rx, ry] of pebbles) {
        ctx.beginPath();
        ctx.ellipse(px, py, rx, ry, 0, 0, Math.PI * 2);
        ctx.fill();
      }

      // Gentle koi fish silhouettes gliding under the pond surface
      for (const koi of KOI_FISH) {
        const theta = t * koi.speed + koi.phase;
        const kx = koi.baseX + Math.cos(theta) * koi.radiusX;
        const ky = koi.baseY + Math.sin(theta * 2) * koi.radiusY;
        const dx = -Math.sin(theta) * koi.radiusX * koi.speed;
        const dy = Math.cos(theta * 2) * koi.radiusY * 2 * koi.speed;
        const heading = Math.atan2(dy, dx);
        const tailWag = Math.sin(t * 5.2 + koi.phase) * 0.25;

        ctx.save();
        ctx.translate(kx, ky);
        ctx.rotate(heading);
        ctx.globalAlpha = 0.56;
        ctx.fillStyle = koi.color;

        // Body
        ctx.beginPath();
        ctx.ellipse(0, 0, 13, 4.2, 0, 0, Math.PI * 2);
        ctx.fill();

        // Tail fin
        ctx.beginPath();
        ctx.moveTo(-11, 0);
        ctx.lineTo(-20, -4 + tailWag * 8);
        ctx.lineTo(-18, 0);
        ctx.lineTo(-20, 4 + tailWag * 8);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }

      ctx.restore();
    }

    drawWaterRipples(ctx) {
      ctx.save();
      const t = this.state.time;
      ctx.strokeStyle = PALETTE.waterShimmer;
      ctx.lineWidth = 1.4;

      // Drifting horizontal water shimmer lines
      for (let i = 0; i < 10; i++) {
        const y = 552 + i * 16;
        const x = 110 + ((i * 137 + t * 14) % 1020);
        const w = 52 + (i % 3) * 28;
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x + w, y);
        ctx.stroke();
      }

      // Expanding concentric pond ripples around lotus clusters & pond lantern
      const rippleCenters = [
        [220, 634, 0],
        [646, 616, 1.5],
        [752, 636, 2.8],
      ];
      for (const [cx, cy, offset] of rippleCenters) {
        const cycle = (t * 0.45 + offset) % 1;
        const r = 14 + cycle * 32;
        ctx.strokeStyle = `rgba(176, 232, 224, ${(1 - cycle) * 0.24})`;
        ctx.beginPath();
        ctx.ellipse(cx, cy, r, r * 0.34, 0, 0, Math.PI * 2);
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

      // Thick mossy terrace cap with overhanging tufts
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

      // Subtle hanging moss drapes along stone rim
      ctx.fillStyle = PALETTE.mossShadow;
      for (let mx = x + 28; mx < x + width - 24; mx += 48) {
        ctx.beginPath();
        ctx.ellipse(mx, y + 23, 8, 4.5, 0, 0, Math.PI);
        ctx.fill();
      }

      ctx.restore();
    }

    drawStonePathway(ctx, { stones }) {
      ctx.save();
      for (const s of stones) {
        // Subtle shadow bed
        ctx.fillStyle = "rgba(18, 30, 23, 0.35)";
        ctx.beginPath();
        ctx.ellipse(s.x, s.y + 2, s.w * 0.52, s.h * 0.55, 0, 0, Math.PI * 2);
        ctx.fill();

        // Flat stepping stone
        ctx.fillStyle = PALETTE.pathStone;
        ctx.strokeStyle = PALETTE.pathStoneEdge;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.ellipse(s.x, s.y, s.w * 0.5, s.h * 0.5, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        // Sunlit top bevel
        ctx.fillStyle = "rgba(218, 226, 214, 0.22)";
        ctx.beginPath();
        ctx.ellipse(s.x - 1, s.y - 1, s.w * 0.34, s.h * 0.26, 0, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    traceBridgePath(ctx, bridge, shiftY = 0) {
      const steps = 16;
      const topPts = [];
      const botPts = [];

      for (let i = 0; i <= steps; i++) {
        const t = i / steps;
        const pt = sampleBridgeCenterline(bridge, t);
        const nextPt = sampleBridgeCenterline(bridge, Math.min(1, t + 0.04));
        const prevPt = sampleBridgeCenterline(bridge, Math.max(0, t - 0.04));
        const tx = nextPt.x - prevPt.x;
        const ty = nextPt.y - prevPt.y;
        const tLen = Math.hypot(tx, ty) || 1;
        const nx = -ty / tLen;
        const ny = tx / tLen;

        topPts.push({ x: pt.x + nx * pt.halfWidth, y: pt.y + ny * pt.halfWidth + shiftY });
        botPts.push({ x: pt.x - nx * pt.halfWidth, y: pt.y - ny * pt.halfWidth + shiftY });
      }

      ctx.beginPath();
      ctx.moveTo(topPts[0].x, topPts[0].y);
      for (let i = 1; i < topPts.length; i++) {
        ctx.lineTo(topPts[i].x, topPts[i].y);
      }
      for (let i = botPts.length - 1; i >= 0; i--) {
        ctx.lineTo(botPts[i].x, botPts[i].y);
      }
      ctx.closePath();
    }

    drawCrystalBridge(ctx, bridge, insideLens) {
      const {
        x1,
        y1,
        x2,
        y2,
        shape,
        thickness,
        stressLines,
        isAligned,
        allHighlighted,
        activated,
        activateAnim,
        activeBlend,
        rejectFeedback,
      } = bridge;
      const t = this.state.time;
      const midPt = sampleBridgeCenterline(bridge, 0.5);

      ctx.save();

      // 1. Soft cast reflection shimmer floating on the pond surface beneath the glass span
      if (!insideLens) {
        const reflectGrad = ctx.createRadialGradient(midPt.x, midPt.y + 34, 4, midPt.x, midPt.y + 34, 62);
        const reflectAlpha = activated ? 0.24 : allHighlighted ? 0.18 : 0.1;
        reflectGrad.addColorStop(0, `rgba(130, 232, 220, ${reflectAlpha})`);
        reflectGrad.addColorStop(1, "rgba(130, 232, 220, 0)");
        ctx.fillStyle = reflectGrad;
        ctx.beginPath();
        ctx.ellipse(midPt.x + Math.sin(t * 1.4) * 3, midPt.y + 34, 58, 12, -0.35, 0, Math.PI * 2);
        ctx.fill();
      }

      // 2. 3D glass slab side thickness bevel (clearly distinct from flat terrace stone paths)
      this.traceBridgePath(ctx, bridge, 4.5);
      ctx.fillStyle = activated
        ? "rgba(68, 178, 152, 0.42)"
        : rejectFeedback > 0.05
          ? `rgba(196, 86, 82, ${0.32 + rejectFeedback * 0.25})`
          : "rgba(56, 128, 146, 0.34)";
      ctx.fill();

      // 3. Main translucent glass bridge deck with multi-stop refractive gradient
      this.traceBridgePath(ctx, bridge, 0);
      const glassGrad = ctx.createLinearGradient(x1, y1 - 12, x2, y2 + 12);
      if (rejectFeedback > 0.05) {
        glassGrad.addColorStop(0, `rgba(242, 126, 120, ${0.34 + rejectFeedback * 0.22})`);
        glassGrad.addColorStop(1, `rgba(218, 92, 88, ${0.24 + rejectFeedback * 0.2})`);
      } else if (activated) {
        glassGrad.addColorStop(0, "rgba(168, 250, 224, 0.42)");
        glassGrad.addColorStop(0.5, "rgba(107, 228, 188, 0.24)");
        glassGrad.addColorStop(1, "rgba(232, 245, 198, 0.42)");
      } else if (allHighlighted) {
        const pulse = 0.55 + Math.sin(t * 4.5) * 0.25;
        glassGrad.addColorStop(0, `rgba(155, 248, 212, ${0.28 + pulse * 0.12})`);
        glassGrad.addColorStop(0.5, "rgba(104, 212, 194, 0.16)");
        glassGrad.addColorStop(1, `rgba(198, 250, 220, ${0.28 + pulse * 0.12})`);
      } else {
        const baseA = insideLens ? 0.34 : 0.25;
        glassGrad.addColorStop(0, `rgba(208, 248, 255, ${baseA})`);
        glassGrad.addColorStop(0.5, `rgba(124, 206, 224, ${baseA * 0.52})`);
        glassGrad.addColorStop(1, `rgba(222, 246, 255, ${baseA})`);
      }
      ctx.fillStyle = glassGrad;
      ctx.fill();

      // 4. Clipped interior: shape-specific facet lines, specular glass reflections & stress lines
      ctx.save();
      this.traceBridgePath(ctx, bridge, 0);
      ctx.clip();

      // Shape-specific subtle crystal ribs / prism facets
      ctx.strokeStyle = activated ? "rgba(232, 255, 236, 0.35)" : "rgba(216, 248, 255, 0.22)";
      ctx.lineWidth = 1;
      if (shape === "faceted") {
        for (const r of [0.22, 0.5, 0.78]) {
          const p = sampleBridgeCenterline(bridge, r);
          ctx.beginPath();
          ctx.moveTo(p.x - 10, p.y - p.halfWidth - 2);
          ctx.lineTo(p.x + 10, p.y + p.halfWidth + 2);
          ctx.stroke();
        }
      } else if (shape === "scurve") {
        ctx.beginPath();
        for (let i = 0; i <= 14; i++) {
          const p = sampleBridgeCenterline(bridge, i / 14);
          if (i === 0) ctx.moveTo(p.x, p.y);
          else ctx.lineTo(p.x, p.y);
        }
        ctx.stroke();
      }

      // Diagonal glass specular reflection bands + gentle traveling light glint
      const glintCycle = ((t * 0.26 + bridge.index * 0.33) % 1.4) - 0.2;
      for (const bandT of [0.28, glintCycle]) {
        const gp = sampleBridgeCenterline(bridge, Math.max(0, Math.min(1, bandT)));
        const isGlint = bandT === glintCycle;
        ctx.fillStyle = isGlint ? "rgba(255, 255, 255, 0.28)" : "rgba(255, 255, 255, 0.14)";
        ctx.beginPath();
        ctx.ellipse(gp.x, gp.y, isGlint ? 14 : 18, thickness * 0.9, -0.55, 0, Math.PI * 2);
        ctx.fill();
      }

      // Activation wave sweep + illuminated crossing chevrons along active span
      if (activated && activateAnim < 1) {
        const wp = sampleBridgeCenterline(bridge, activateAnim);
        const waveGrad = ctx.createRadialGradient(wp.x, wp.y, 2, wp.x, wp.y, 30);
        waveGrad.addColorStop(0, "rgba(255, 248, 198, 0.92)");
        waveGrad.addColorStop(1, "rgba(255, 248, 198, 0)");
        ctx.fillStyle = waveGrad;
        ctx.beginPath();
        ctx.arc(wp.x, wp.y, 30, 0, Math.PI * 2);
        ctx.fill();
      }

      if (activated && activeBlend > 0.05) {
        ctx.strokeStyle = `rgba(244, 248, 210, ${0.42 * activeBlend})`;
        ctx.lineWidth = 1.6;
        for (const r of [0.25, 0.5, 0.75]) {
          const cp = sampleBridgeCenterline(bridge, r);
          const nextCp = sampleBridgeCenterline(bridge, Math.min(1, r + 0.03));
          const ca = Math.atan2(nextCp.y - cp.y, nextCp.x - cp.x);
          ctx.save();
          ctx.translate(cp.x, cp.y);
          ctx.rotate(ca);
          ctx.beginPath();
          ctx.moveTo(-3, -3.5);
          ctx.lineTo(2, 0);
          ctx.lineTo(-3, 3.5);
          ctx.stroke();
          ctx.restore();
        }
      }

      // Hidden / revealed / highlighted stress lines embedded inside the glass deck
      stressLines.forEach((line, idx) => {
        const lp = sampleBridgeCenterline(bridge, line.ratio);
        const nextLp = sampleBridgeCenterline(bridge, Math.min(1, line.ratio + 0.03));
        const prevLp = sampleBridgeCenterline(bridge, Math.max(0, line.ratio - 0.03));
        const localAngle = Math.atan2(nextLp.y - prevLp.y, nextLp.x - prevLp.x);
        const glow = line.glow;
        const isLineAligned = line.highlighted || (insideLens && isAligned);

        ctx.save();
        ctx.translate(lp.x, lp.y);
        ctx.rotate(localAngle);

        if (!insideLens && !line.highlighted && glow < 0.05) {
          ctx.strokeStyle = "rgba(215, 245, 240, 0.08)";
          ctx.lineWidth = 0.9;
          ctx.beginPath();
          ctx.moveTo(-5, -lp.halfWidth * 0.82);
          ctx.quadraticCurveTo(3, 0, -3, lp.halfWidth * 0.82);
          ctx.stroke();
        } else if (isLineAligned) {
          const pulse = 0.75 + Math.sin(t * 4.2 + line.pulsePhase) * 0.25;
          const intensity = Math.max(glow, insideLens ? 0.85 : 0.7) * pulse;
          const colorIdx = idx % PALETTE.stressColors.length;

          ctx.strokeStyle = `rgba(107, 238, 198, ${0.42 * intensity})`;
          ctx.lineWidth = 6.2;
          ctx.beginPath();
          ctx.moveTo(-6, -lp.halfWidth * 0.9);
          ctx.quadraticCurveTo(3.5, 0, -4, lp.halfWidth * 0.9);
          ctx.stroke();

          ctx.strokeStyle = line.highlighted ? "#b8ffe3" : PALETTE.stressColors[colorIdx];
          ctx.lineWidth = 2.4;
          ctx.stroke();

          ctx.fillStyle = "#f4f7d8";
          ctx.beginPath();
          ctx.arc(-6, -lp.halfWidth * 0.85, 1.8, 0, Math.PI * 2);
          ctx.arc(-4, lp.halfWidth * 0.85, 1.8, 0, Math.PI * 2);
          ctx.fill();
        } else if (insideLens || glow > 0.05) {
          const jitter = insideLens ? Math.sin(t * 19 + idx * 2) * 1.1 : 0;
          const alpha = insideLens ? 0.84 : glow * 0.65;
          ctx.strokeStyle = `rgba(236, 124, 114, ${alpha})`;
          ctx.lineWidth = insideLens ? 2.2 : 1.5;
          ctx.beginPath();
          ctx.moveTo(-6 + jitter, -lp.halfWidth * 0.85);
          ctx.quadraticCurveTo(3 - jitter, 0, -4 + jitter, lp.halfWidth * 0.85);
          ctx.stroke();
        }
        ctx.restore();
      });

      ctx.restore();

      // 5. Dual-pass glowing glass edges along bridge perimeter
      this.traceBridgePath(ctx, bridge, 0);
      if (rejectFeedback > 0.05) {
        ctx.strokeStyle = `rgba(245, 130, 122, ${0.55 * rejectFeedback})`;
        ctx.lineWidth = 5.5;
        ctx.stroke();
        ctx.strokeStyle = "#ffc2bc";
      } else if (activated) {
        ctx.strokeStyle = "rgba(116, 245, 196, 0.45)";
        ctx.lineWidth = 6;
        ctx.stroke();
        ctx.strokeStyle = "#e8fce2";
      } else if (allHighlighted) {
        const readyGlow = 0.32 + Math.sin(t * 4.5) * 0.16;
        ctx.strokeStyle = `rgba(107, 238, 198, ${readyGlow})`;
        ctx.lineWidth = 5.5;
        ctx.stroke();
        ctx.strokeStyle = "#b8fbd8";
      } else {
        const redEdge = !insideLens ? this.barrierCycle.redIntensity : 0;
        const amberEdge = !insideLens ? this.barrierCycle.amberIntensity : 0;
        const cyanEdge = !insideLens ? this.barrierCycle.cyanIntensity : 0;
        if (redEdge > 0.08) {
          const redPulse = 0.22 + Math.sin(t * 5) * 0.1;
          ctx.strokeStyle = `rgba(255, 82, 82, ${redPulse * redEdge})`;
          ctx.lineWidth = 5;
          ctx.stroke();
          ctx.strokeStyle = "rgba(255, 168, 168, 0.82)";
        } else if (amberEdge > 0.08) {
          const amberPulse = 0.22 + Math.sin(t * 4.2) * 0.1;
          ctx.strokeStyle = `rgba(255, 190, 77, ${amberPulse * amberEdge})`;
          ctx.lineWidth = 5;
          ctx.stroke();
          ctx.strokeStyle = "rgba(255, 224, 152, 0.84)";
        } else if (cyanEdge > 0.08) {
          const cyanPulse = 0.24 + Math.sin(t * 3.8) * 0.1;
          ctx.strokeStyle = `rgba(75, 232, 224, ${cyanPulse * cyanEdge})`;
          ctx.lineWidth = 5;
          ctx.stroke();
          ctx.strokeStyle = "rgba(176, 250, 246, 0.88)";
        } else {
          ctx.strokeStyle = insideLens ? "rgba(130, 238, 245, 0.44)" : "rgba(142, 224, 238, 0.24)";
          ctx.lineWidth = 4.5;
          ctx.stroke();
          ctx.strokeStyle = insideLens ? "rgba(226, 254, 255, 0.92)" : "rgba(208, 246, 252, 0.68)";
        }
      }
      ctx.lineWidth = activated || allHighlighted ? 1.9 : 1.4;
      ctx.stroke();

      // 6. Ornate bronze & glowing crystal end stanchions anchoring bridge to terraces
      for (const [sx, sy] of [[x1, y1], [x2, y2]]) {
        ctx.fillStyle = PALETTE.bridgeMount;
        ctx.fillRect(sx - 4, sy - 8, 8, 16);
        ctx.fillStyle = activated ? "#f5dc82" : allHighlighted ? "#6be4a8" : "#6ea8b0";
        ctx.beginPath();
        ctx.arc(sx, sy - 8, 2.8, 0, Math.PI * 2);
        ctx.arc(sx, sy + 8, 2.4, 0, Math.PI * 2);
        ctx.fill();

        // Expanding activation ripple ring at stanchions when span activates
        if (activated && activateAnim < 1) {
          ctx.strokeStyle = `rgba(245, 220, 130, ${(1 - activateAnim) * 0.75})`;
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          ctx.arc(sx, sy - 8, 4 + activateAnim * 16, 0, Math.PI * 2);
          ctx.stroke();
        }
      }

      ctx.restore();

      // 7. Color-coded barrier arch (Red / Amber / Cyan) & floating phase/activation prompt
      if (!insideLens) {
        this.drawBridgeBarrier(ctx, bridge, midPt);
      }

      if (!insideLens && this.state.screen === "playing" && allHighlighted && !activated) {
        const curPhase = this.getCurrentBarrierPhase();
        const phaseMatches = curPhase.id === bridge.requiredPhase;
        const label = phaseMatches
          ? "SPACE · ACTIVATE"
          : `WAIT · ${bridge.requiredPhaseLabel.toUpperCase()} ${bridge.requiredPhaseSpec.glyph}`;
        const pillW = phaseMatches ? 108 : 104;
        const my = midPt.y - 38;

        ctx.save();
        ctx.fillStyle = "rgba(17, 32, 24, 0.92)";
        ctx.strokeStyle = phaseMatches ? "#6be4a8" : bridge.requiredPhaseSpec.hex;
        ctx.lineWidth = 1.3;
        ctx.beginPath();
        ctx.roundRect(midPt.x - pillW * 0.5, my - 10, pillW, 20, 6);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = phaseMatches ? "#b8fbd8" : bridge.requiredPhaseSpec.softHex;
        ctx.font = "600 10px 'Segoe UI', sans-serif";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(label, midPt.x, my);
        ctx.restore();
      }
    }

    drawBridgeBarrier(ctx, bridge, midPt) {
      const curPhase = this.getCurrentBarrierPhase();
      const [r, g, b] = this.barrierCycle.displayRgb.map((v) => Math.round(v));
      const flash = this.barrierCycle.flash;
      const redIntensity = this.barrierCycle.redIntensity;
      const redEnterFlash = this.barrierCycle.redEnterFlash;
      const redDeflect = bridge.redDeflectFlash || 0;
      const amberIntensity = this.barrierCycle.amberIntensity;
      const amberEnterFlash = this.barrierCycle.amberEnterFlash;
      const amberPulse = bridge.amberPulseFlash || 0;
      const cyanIntensity = this.barrierCycle.cyanIntensity;
      const cyanEnterFlash = this.barrierCycle.cyanEnterFlash;
      const cyanRipple = bridge.cyanRippleFlash || 0;
      const t = this.state.time;
      const req = bridge.requiredPhaseSpec;
      const phaseMatches = curPhase.id === bridge.requiredPhase;
      const gateOpacity = bridge.activated ? Math.max(0, 1 - bridge.activeBlend) : 1;

      // Subtle lateral shudder on Red deflect, gentle vertical hum on Amber, serene mist sway on Cyan
      const deflectJitter = redDeflect > 0.02 ? Math.sin(t * 48) * 2.2 * redDeflect : 0;
      const amberFloat = amberPulse > 0.02 ? Math.sin(t * 30) * 1.6 * amberPulse : 0;
      const cyanFloat = cyanRipple > 0.02 ? Math.sin(t * 22) * 1.4 * cyanRipple : 0;

      ctx.save();
      ctx.translate(midPt.x + deflectJitter, midPt.y + amberFloat + cyanFloat);

      // Smooth crimson warning aura around unactivated barriers during Red phase
      if (!bridge.activated && redIntensity > 0.04) {
        const redAura = ctx.createRadialGradient(0, -6, 4, 0, -6, 30);
        redAura.addColorStop(0, `rgba(255, 72, 72, ${(0.28 + redDeflect * 0.28) * redIntensity})`);
        redAura.addColorStop(1, "rgba(255, 72, 72, 0)");
        ctx.fillStyle = redAura;
        ctx.beginPath();
        ctx.arc(0, -6, 30, 0, Math.PI * 2);
        ctx.fill();
      }

      // Smooth warm golden-amber aura around unactivated barriers during Amber phase
      if (!bridge.activated && amberIntensity > 0.04) {
        const amberAura = ctx.createRadialGradient(0, -6, 4, 0, -6, 30);
        amberAura.addColorStop(0, `rgba(255, 190, 77, ${(0.28 + amberPulse * 0.28) * amberIntensity})`);
        amberAura.addColorStop(1, "rgba(255, 190, 77, 0)");
        ctx.fillStyle = amberAura;
        ctx.beginPath();
        ctx.arc(0, -6, 30, 0, Math.PI * 2);
        ctx.fill();
      }

      // Smooth cool cyan-aqua aura around unactivated barriers during Cyan phase
      if (!bridge.activated && cyanIntensity > 0.04) {
        const cyanAura = ctx.createRadialGradient(0, -6, 4, 0, -6, 32);
        cyanAura.addColorStop(0, `rgba(75, 232, 224, ${(0.28 + cyanRipple * 0.28) * cyanIntensity})`);
        cyanAura.addColorStop(1, "rgba(75, 232, 224, 0)");
        ctx.fillStyle = cyanAura;
        ctx.beginPath();
        ctx.arc(0, -6, 32, 0, Math.PI * 2);
        ctx.fill();
      }

      // Torii-inspired miniature barrier arch pillars flanking the span
      ctx.strokeStyle = bridge.activated ? PALETTE.lensRim : PALETTE.bridgeMount;
      ctx.lineWidth = 3;
      ctx.lineCap = "round";
      for (const px of [-13, 13]) {
        ctx.beginPath();
        ctx.moveTo(px, 6);
        ctx.lineTo(px * 0.92, -18);
        ctx.stroke();
      }

      // Curved keystone lintel connecting the two pillars
      ctx.beginPath();
      ctx.moveTo(-16, -18);
      ctx.quadraticCurveTo(0, -23, 16, -18);
      ctx.stroke();

      // Barrier field visual (fades open smoothly once the bridge is activated)
      if (gateOpacity > 0.02) {
        ctx.save();
        ctx.globalAlpha = gateOpacity;

        // Soft glowing curtain tinted by smoothly interpolated RGB phase color
        const fieldGrad = ctx.createLinearGradient(0, -18, 0, 6);
        const phaseBoost = redIntensity * 0.14 + amberIntensity * 0.14 + cyanIntensity * 0.14;
        fieldGrad.addColorStop(0, `rgba(${r}, ${g}, ${b}, ${0.32 + flash * 0.28 + phaseBoost})`);
        fieldGrad.addColorStop(1, `rgba(${r}, ${g}, ${b}, ${0.08 + phaseBoost * 0.55})`);
        ctx.fillStyle = fieldGrad;
        ctx.beginPath();
        ctx.roundRect(-12, -18, 24, 24, 4);
        ctx.fill();

        // Distinct visual motifs for Red, Amber, and Cyan phases
        ctx.strokeStyle = `rgba(${r}, ${g}, ${b}, ${0.84 + flash * 0.16})`;
        if (curPhase.id === "red") {
          // Red: vivid crimson lattice bars + crossed ward seal + glowing diamond core
          ctx.lineWidth = 1.8;
          for (const bx of [-7.5, 0, 7.5]) {
            ctx.beginPath();
            ctx.moveTo(bx, -17);
            ctx.lineTo(bx, 5);
            ctx.stroke();
          }

          ctx.strokeStyle = `rgba(255, 198, 198, ${0.72 + Math.sin(t * 6) * 0.2})`;
          ctx.lineWidth = 1.4;
          ctx.beginPath();
          ctx.moveTo(-9, -15);
          ctx.lineTo(9, 3);
          ctx.moveTo(9, -15);
          ctx.lineTo(-9, 3);
          ctx.stroke();

          // Central crimson diamond seal
          ctx.fillStyle = "#ff7878";
          ctx.beginPath();
          ctx.moveTo(0, -10.5);
          ctx.lineTo(4.2, -6);
          ctx.lineTo(0, -1.5);
          ctx.lineTo(-4.2, -6);
          ctx.closePath();
          ctx.fill();
        } else if (curPhase.id === "amber") {
          // Amber: twin golden energy arcs + pulsing hexagonal harmonic seal + warm core
          ctx.lineWidth = 1.8;
          for (const ay of [-13, -4]) {
            ctx.beginPath();
            ctx.moveTo(-11, ay);
            ctx.quadraticCurveTo(0, ay - 4.5, 11, ay);
            ctx.stroke();
          }

          const hexR = 6.2 + Math.sin(t * 4.5) * 0.8;
          ctx.strokeStyle = `rgba(255, 228, 158, ${0.78 + Math.sin(t * 5) * 0.18})`;
          ctx.lineWidth = 1.4;
          ctx.beginPath();
          for (let i = 0; i < 6; i++) {
            const ha = (Math.PI / 3) * i + Math.PI / 6;
            const hx = Math.cos(ha) * hexR;
            const hy = -6 + Math.sin(ha) * hexR;
            if (i === 0) ctx.moveTo(hx, hy);
            else ctx.lineTo(hx, hy);
          }
          ctx.closePath();
          ctx.stroke();

          ctx.fillStyle = "#ffd36b";
          ctx.beginPath();
          ctx.arc(0, -6, 2.5, 0, Math.PI * 2);
          ctx.fill();
        } else {
          // Cyan: flowing mist ripples + 4-point optical prism star + aqua core bead
          ctx.lineWidth = 1.6;
          const rippleR = 5.2 + Math.sin(t * 4) * 1.4;
          ctx.beginPath();
          ctx.arc(0, -6, rippleR, 0, Math.PI * 2);
          ctx.stroke();
          ctx.beginPath();
          ctx.arc(0, -6, rippleR + 3.8, 0, Math.PI * 2);
          ctx.stroke();

          ctx.strokeStyle = `rgba(184, 252, 248, ${0.78 + Math.sin(t * 4.6) * 0.18})`;
          ctx.lineWidth = 1.3;
          ctx.beginPath();
          ctx.moveTo(0, -14);
          ctx.lineTo(0, 2);
          ctx.moveTo(-8, -6);
          ctx.lineTo(8, -6);
          ctx.stroke();

          ctx.fillStyle = "#8cfcf4";
          ctx.beginPath();
          ctx.arc(0, -6, 2.6, 0, Math.PI * 2);
          ctx.fill();
        }

        // Smooth Red phase entry diamond shockwave
        if (redEnterFlash > 0.03) {
          const size = 9 + (1 - redEnterFlash) * 16;
          ctx.strokeStyle = `rgba(255, 96, 96, ${redEnterFlash * 0.9})`;
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(0, -6 - size);
          ctx.lineTo(size, -6);
          ctx.lineTo(0, -6 + size);
          ctx.lineTo(-size, -6);
          ctx.closePath();
          ctx.stroke();
        }

        // Smooth Amber phase entry hexagonal harmonic wave
        if (amberEnterFlash > 0.03) {
          const hexSize = 8 + (1 - amberEnterFlash) * 16;
          ctx.strokeStyle = `rgba(255, 200, 88, ${amberEnterFlash * 0.9})`;
          ctx.lineWidth = 2;
          ctx.beginPath();
          for (let i = 0; i < 6; i++) {
            const ha = (Math.PI / 3) * i + Math.PI / 6;
            const hx = Math.cos(ha) * hexSize;
            const hy = -6 + Math.sin(ha) * hexSize;
            if (i === 0) ctx.moveTo(hx, hy);
            else ctx.lineTo(hx, hy);
          }
          ctx.closePath();
          ctx.stroke();
        }

        // Smooth Cyan phase entry double aqua ripple wave
        if (cyanEnterFlash > 0.03) {
          const cyanR = 7 + (1 - cyanEnterFlash) * 18;
          ctx.strokeStyle = `rgba(92, 242, 234, ${cyanEnterFlash * 0.9})`;
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(0, -6, cyanR, 0, Math.PI * 2);
          ctx.stroke();
        }

        // Red interaction deflection burst when player taps/pushes bridge during Red phase
        if (redDeflect > 0.03) {
          ctx.strokeStyle = `rgba(255, 190, 190, ${redDeflect * 0.95})`;
          ctx.lineWidth = 2.4;
          ctx.beginPath();
          ctx.arc(0, -6, 8 + (1 - redDeflect) * 20, 0, Math.PI * 2);
          ctx.stroke();
        }

        // Amber interaction harmonic pulse when player taps/pushes bridge during Amber phase
        if (amberPulse > 0.03) {
          ctx.strokeStyle = `rgba(255, 224, 148, ${amberPulse * 0.95})`;
          ctx.lineWidth = 2.4;
          ctx.beginPath();
          ctx.arc(0, -6, 8 + (1 - amberPulse) * 20, 0, Math.PI * 2);
          ctx.stroke();
        }

        // Cyan interaction aqua ripple burst when player taps/pushes bridge during Cyan phase
        if (cyanRipple > 0.03) {
          const cr = 8 + (1 - cyanRipple) * 20;
          ctx.strokeStyle = `rgba(140, 252, 246, ${cyanRipple * 0.95})`;
          ctx.lineWidth = 2.2;
          ctx.beginPath();
          ctx.arc(0, -6, cr, 0, Math.PI * 2);
          ctx.stroke();
          ctx.strokeStyle = `rgba(92, 242, 234, ${cyanRipple * 0.65})`;
          ctx.lineWidth = 1.4;
          ctx.beginPath();
          ctx.arc(0, -6, cr * 0.65, 0, Math.PI * 2);
          ctx.stroke();
        }

        // Phase-transition ripple feedback when global barrier shifts
        if (flash > 0.04) {
          ctx.strokeStyle = `rgba(${r}, ${g}, ${b}, ${flash * 0.85})`;
          ctx.lineWidth = 1.8;
          ctx.beginPath();
          ctx.arc(0, -7, 10 + (1 - flash) * 18, 0, Math.PI * 2);
          ctx.stroke();
        }

        ctx.restore();
      }

      // Required Phase Medallion at top of arch (always shows Red ◆ / Amber ◈ / Cyan ◇ requirement)
      ctx.fillStyle = "rgba(16, 28, 22, 0.92)";
      ctx.strokeStyle = bridge.activated ? "#6be4a8" : req.hex;
      ctx.lineWidth = phaseMatches && !bridge.activated ? 2 : 1.3;
      ctx.beginPath();
      ctx.arc(0, -21, 7.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      if (phaseMatches && !bridge.activated) {
        const matchPulse = 0.45 + Math.sin(t * 6) * 0.35;
        ctx.strokeStyle = `rgba(${req.rgb[0]}, ${req.rgb[1]}, ${req.rgb[2]}, ${matchPulse})`;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(0, -21, 10.5, 0, Math.PI * 2);
        ctx.stroke();
      }

      ctx.fillStyle = bridge.activated ? "#b8fbd8" : req.softHex;
      ctx.font = "700 9.5px 'Segoe UI', sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(bridge.activated ? "✓" : req.glyph, 0, -20.5);

      ctx.restore();
    }

    drawBonsaiTree(ctx, { x, y, scale, palette, potColor, trunkPoints, pads, blossomSpecks }) {
      ctx.save();
      ctx.translate(x, y);
      ctx.scale(scale, scale);

      // Optional glazed ceramic bonsai pot with corner feet & mossy soil
      if (potColor) {
        ctx.fillStyle = PALETTE.stoneDark;
        ctx.fillRect(-26, 0, 8, 4);
        ctx.fillRect(18, 0, 8, 4);

        ctx.fillStyle = potColor;
        ctx.beginPath();
        ctx.moveTo(-36, -22);
        ctx.lineTo(36, -22);
        ctx.lineTo(27, 1);
        ctx.lineTo(-27, 1);
        ctx.closePath();
        ctx.fill();

        ctx.fillStyle = PALETTE.potRim;
        ctx.fillRect(-38, -26, 76, 5);

        // Moss soil mound inside pot
        ctx.fillStyle = PALETTE.mossTop;
        ctx.beginPath();
        ctx.ellipse(0, -25, 29, 5, 0, Math.PI, 0);
        ctx.fill();
      }

      // Gnarled bonsai trunk with flared nebari roots
      const [x0, y0, cx1, cy1, cx2, cy2, x1, y1] = trunkPoints;
      const baseY = potColor ? -24 : 2;
      ctx.lineCap = "round";

      // Exposed surface roots
      ctx.strokeStyle = PALETTE.trunkDark;
      ctx.lineWidth = 6;
      for (const rootDir of [-1, 1]) {
        ctx.beginPath();
        ctx.moveTo(x0, baseY - 4);
        ctx.quadraticCurveTo(rootDir * 10, baseY + 1, rootDir * 18, baseY + 3);
        ctx.stroke();
      }

      // Main tapered trunk silhouette
      ctx.strokeStyle = PALETTE.trunkDark;
      ctx.lineWidth = 17;
      ctx.beginPath();
      ctx.moveTo(x0, baseY + y0);
      ctx.bezierCurveTo(cx1, baseY + cy1, cx2, baseY + cy2, x1, baseY + y1);
      ctx.stroke();

      ctx.strokeStyle = PALETTE.trunkMid;
      ctx.lineWidth = 10;
      ctx.beginPath();
      ctx.moveTo(x0 - 1, baseY + y0);
      ctx.bezierCurveTo(cx1 - 1, baseY + cy1, cx2 - 1, baseY + cy2, x1 - 1, baseY + y1);
      ctx.stroke();

      ctx.strokeStyle = PALETTE.trunkLight;
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.moveTo(x0 - 3, baseY + y0 - 2);
      ctx.bezierCurveTo(cx1 - 3, baseY + cy1, cx2 - 2, baseY + cy2, x1 - 2, baseY + y1);
      ctx.stroke();

      // Secondary branches & fine twigs into foliage clouds
      ctx.strokeStyle = PALETTE.trunkDark;
      for (const pad of pads) {
        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.moveTo(cx2 * 0.55, baseY + cy2 * 0.85);
        ctx.quadraticCurveTo(pad.x * 0.6, baseY + pad.y + 18, pad.x, baseY + pad.y + 2);
        ctx.stroke();

        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.moveTo(pad.x * 0.65, baseY + pad.y + 9);
        ctx.lineTo(pad.x - pad.rx * 0.35, baseY + pad.y);
        ctx.stroke();
      }

      // Organic multi-lobe foliage clouds
      const sway = Math.sin(this.state.time * 1.1 + x * 0.02) * 1.6;
      for (const pad of pads) {
        this.drawFoliagePad(ctx, pad.x + sway, baseY + pad.y, pad.rx, pad.ry, palette, blossomSpecks);
      }

      ctx.restore();
    }

    drawFoliagePad(ctx, x, y, rx, ry, palette, blossomSpecks) {
      const [dark, mid, light] = palette;
      const puffs = [
        { dx: -rx * 0.42, dy: 2, scale: 0.62 },
        { dx: rx * 0.42, dy: 2, scale: 0.62 },
        { dx: 0, dy: 3, scale: 0.92 },
        { dx: -rx * 0.18, dy: -2, scale: 0.7 },
        { dx: rx * 0.2, dy: -2, scale: 0.68 },
      ];

      // Shadow underside
      ctx.fillStyle = dark;
      for (const p of puffs) {
        ctx.beginPath();
        ctx.ellipse(x + p.dx, y + p.dy + 3, rx * p.scale, ry * p.scale, 0, 0, Math.PI * 2);
        ctx.fill();
      }

      // Midtone body
      ctx.fillStyle = mid;
      for (const p of puffs) {
        ctx.beginPath();
        ctx.ellipse(x + p.dx, y + p.dy - 1, rx * p.scale * 0.92, ry * p.scale * 0.9, 0, 0, Math.PI * 2);
        ctx.fill();
      }

      // Sunlit crown highlights
      ctx.fillStyle = light;
      ctx.beginPath();
      ctx.ellipse(x + rx * 0.08, y - ry * 0.25, rx * 0.56, ry * 0.52, 0, 0, Math.PI * 2);
      ctx.fill();

      if (blossomSpecks) {
        ctx.fillStyle = "rgba(255, 240, 234, 0.58)";
        for (let i = -2; i <= 2; i++) {
          ctx.beginPath();
          ctx.arc(x + i * (rx * 0.28), y - ry * 0.1 + (i % 2) * 4, 1.8, 0, Math.PI * 2);
          ctx.fill();
        }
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
      drawRock(rx * 0.25, 1, rx * 0.45, ry * 0.45, PALETTE.stoneDark);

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

      // Tiny grass blades tucked next to the rock
      ctx.strokeStyle = PALETTE.mossHighlight;
      ctx.lineWidth = 1.4;
      for (const gx of [-rx * 0.85, rx * 0.82]) {
        ctx.beginPath();
        ctx.moveTo(gx, 2);
        ctx.quadraticCurveTo(gx - 2, -6, gx + (gx < 0 ? -4 : 4), -9);
        ctx.stroke();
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

            // Delicate bamboo leaf tufts on upper nodes
            if (seg > h * 0.45) {
              ctx.fillStyle = PALETTE.bambooLeaf;
              const dir = i % 2 === 0 ? 1 : -1;
              ctx.beginPath();
              ctx.ellipse(nx + dir * 9, -seg - 3, 8, 2.2, dir * 0.45, 0, Math.PI * 2);
              ctx.fill();
            }
          }
        }
      } else if (plant.kind === "fern") {
        ctx.scale(plant.scale, plant.scale);
        for (let i = -2; i <= 2; i++) {
          ctx.strokeStyle = i % 2 === 0 ? PALETTE.fern : PALETTE.fernLight;
          ctx.lineWidth = 2.4;
          ctx.beginPath();
          ctx.moveTo(0, 0);
          ctx.quadraticCurveTo(i * 8, -18, i * 15, -14 - Math.abs(i) * 2);
          ctx.stroke();
        }
      } else if (plant.kind === "flowers") {
        ctx.scale(plant.scale, plant.scale);
        const blossomColor = PALETTE.flowerBlossom[plant.colorIdx % PALETTE.flowerBlossom.length];
        ctx.strokeStyle = PALETTE.mossTop;
        ctx.lineWidth = 1.6;
        for (let i = -1; i <= 1; i++) {
          const fx = i * 7;
          const fy = -11 - (i === 0 ? 4 : 0);
          ctx.beginPath();
          ctx.moveTo(0, 2);
          ctx.quadraticCurveTo(fx * 0.4, -6, fx, fy);
          ctx.stroke();

          ctx.fillStyle = blossomColor;
          ctx.beginPath();
          ctx.arc(fx, fy, 3.6, 0, Math.PI * 2);
          ctx.fill();

          ctx.fillStyle = "#f7e7a6";
          ctx.beginPath();
          ctx.arc(fx, fy, 1.3, 0, Math.PI * 2);
          ctx.fill();
        }
      } else if (plant.kind === "mossTuft") {
        ctx.scale(plant.scale, plant.scale);
        ctx.fillStyle = PALETTE.mossHighlight;
        for (const [ox, rx, ry] of [[-6, 7, 3.5], [0, 9, 4.5], [7, 6, 3]]) {
          ctx.beginPath();
          ctx.ellipse(ox, 1, rx, ry, 0, Math.PI, 0);
          ctx.fill();
        }
      } else if (plant.kind === "lotus") {
        ctx.scale(plant.scale, plant.scale);
        ctx.fillStyle = PALETTE.lotusPad;
        ctx.beginPath();
        ctx.ellipse(0, 0, 26, 9, 0, 0.2, Math.PI * 1.9);
        ctx.lineTo(0, 0);
        ctx.closePath();
        ctx.fill();

        ctx.strokeStyle = PALETTE.lotusPadHighlight;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.ellipse(0, -1, 18, 5, 0, 0.4, Math.PI * 1.7);
        ctx.stroke();

        if (plant.hasFlower) {
          ctx.fillStyle = PALETTE.lotusFlower;
          for (let a = -1; a <= 1; a++) {
            ctx.beginPath();
            ctx.ellipse(a * 5, -6, 5, 9, a * 0.35, 0, Math.PI * 2);
            ctx.fill();
          }
          ctx.fillStyle = "#f5d77f";
          ctx.beginPath();
          ctx.arc(0, -6, 2.5, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      ctx.restore();
    }

    drawDistantGardenLantern(ctx, x, y, scale = 1.0) {
      ctx.save();
      ctx.translate(x, y);
      ctx.scale(scale, scale);

      const pulse = 0.72 + Math.sin(this.state.time * 2.4 + x) * 0.16;

      // Soft radial lantern glow on surrounding air & moss
      const glowGrad = ctx.createRadialGradient(0, -6, 2, 0, -6, 42);
      glowGrad.addColorStop(0, `rgba(245, 202, 120, ${pulse * 0.36})`);
      glowGrad.addColorStop(1, "rgba(245, 202, 120, 0)");
      ctx.fillStyle = glowGrad;
      ctx.beginPath();
      ctx.arc(0, -6, 42, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = PALETTE.stoneDark;
      ctx.fillRect(-5, 0, 10, 28);
      ctx.fillStyle = PALETTE.stoneLight;
      ctx.fillRect(-10, -14, 20, 14);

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

    drawForegroundScenery(ctx) {
      ctx.save();
      const sway = Math.sin(this.state.time * 1.2) * 2.5;

      // Bottom-left foreground mossy stone & reed blades (kept at extreme corner)
      ctx.fillStyle = "#16261f";
      ctx.beginPath();
      ctx.ellipse(42, 712, 85, 26, 0, Math.PI, 0);
      ctx.fill();

      ctx.strokeStyle = "#2b4a3a";
      ctx.lineWidth = 3;
      for (const [rx, h] of [[18, 62], [32, 76], [48, 52]]) {
        ctx.beginPath();
        ctx.moveTo(rx, 720);
        ctx.quadraticCurveTo(rx + sway * 0.4, 720 - h * 0.6, rx + sway + 8, 720 - h);
        ctx.stroke();
      }

      // Bottom-right foreground mossy stone & overhanging fern silhouette
      ctx.fillStyle = "#16261f";
      ctx.beginPath();
      ctx.ellipse(1235, 714, 92, 24, 0, Math.PI, 0);
      ctx.fill();

      ctx.strokeStyle = "#2b4a3a";
      ctx.lineWidth = 2.8;
      for (const [rx, h] of [[1215, 56], [1238, 72], [1256, 60]]) {
        ctx.beginPath();
        ctx.moveTo(rx, 720);
        ctx.quadraticCurveTo(rx - 6 + sway * 0.4, 720 - h * 0.55, rx - 12 + sway, 720 - h);
        ctx.stroke();
      }

      ctx.restore();
    }

    drawPolariscopeVisual(ctx, lens) {
      const { x, y, radius, angle, rotationFeedback } = lens;
      const scissorShift = Math.sin(angle) * 2.5;
      const filters = this.getPolariscopeFilterSpecs(lens);
      const feedbackBoost = rotationFeedback * 0.18;

      // 1. Subtle cyan, blue & violet optical aura around the dual filters
      ctx.save();
      ctx.translate(x, y);
      for (const f of filters) {
        const aura = ctx.createRadialGradient(f.cx, f.cy, radius * 0.3, f.cx, f.cy, radius * 1.42);
        aura.addColorStop(0, f.glowColor);
        aura.addColorStop(0.55, PALETTE.lensBlue);
        aura.addColorStop(1, "rgba(19, 32, 25, 0)");
        ctx.globalAlpha = 0.14 + feedbackBoost * 0.65;
        ctx.fillStyle = aura;
        ctx.beginPath();
        ctx.arc(f.cx, f.cy, radius * 1.42, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();

      // 2. Clipped optical union revealing bridge stress lines, dual-tint glass & light rays
      ctx.save();
      ctx.beginPath();
      for (const f of filters) {
        ctx.moveTo(x + f.cx + (radius - 4), y + f.cy);
        ctx.arc(x + f.cx, y + f.cy, radius - 4, 0, Math.PI * 2);
      }
      ctx.clip();

      // Subtle translucent cyan / blue / violet filter wash
      ctx.save();
      ctx.translate(x, y);
      for (const f of filters) {
        const glassGrad = ctx.createRadialGradient(
          f.cx - radius * 0.25,
          f.cy - radius * 0.25,
          6,
          f.cx,
          f.cy,
          radius
        );
        glassGrad.addColorStop(0, f.glassStart);
        glassGrad.addColorStop(1, f.glassEnd);
        ctx.fillStyle = glassGrad;
        ctx.beginPath();
        ctx.arc(f.cx, f.cy, radius - 2, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();

      // Photoelastic bridge stress lines revealed inside either optical filter
      for (const bridge of this.bridgeStates) {
        this.drawCrystalBridge(ctx, bridge, true);
      }

      // Subtle light rays streaming diagonally through the filters + rotating grating lines
      ctx.save();
      ctx.translate(x, y);
      this.drawFilterLightRays(ctx, radius, angle, feedbackBoost);
      for (const f of filters) {
        this.drawFilterGratingAndSheen(ctx, f, radius);
      }
      ctx.restore();
      ctx.restore();

      // 3. Canopy-pruning caliper frame, dual bezels, central rotation gear & readout
      ctx.save();
      ctx.translate(x, y);

      this.drawPruningCaliperHandles(ctx, radius, scissorShift);

      for (const f of filters) {
        this.drawFilterBezel(ctx, f, radius, angle, rotationFeedback);
      }

      this.drawPolariscopeHub(ctx, angle, rotationFeedback);

      // Compact angle badge tucked cleanly beneath the pruning handles
      const degrees = this.getNormalizedAngleDegrees();
      ctx.fillStyle = "rgba(17, 30, 23, 0.88)";
      ctx.strokeStyle =
        rotationFeedback > 0.05 ? PALETTE.lensCyan : "rgba(212, 166, 100, 0.6)";
      ctx.lineWidth = rotationFeedback > 0.05 ? 1.6 : 1;
      ctx.beginPath();
      ctx.roundRect(-30, radius + 16, 60, 19, 6);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = rotationFeedback > 0.05 ? "#b8f7ef" : "#f4efe4";
      ctx.font = "600 11px 'Segoe UI', sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(`θ ${String(degrees).padStart(3, "0")}°`, 0, radius + 26);

      // Clear alignment feedback pill above the polariscope when inspecting an unactivated bridge
      if (this.state.screen === "playing") {
        const inspected = this.bridgeStates.find((b) => b.isInspected && !b.activated);
        if (inspected) {
          const isOk = inspected.isAligned;
          const label = isOk
            ? "ALIGNED ✓"
            : `MISALIGNED · Δ${inspected.angularErrorDeg}° ${inspected.rotateHint}`;
          const pillW = isOk ? 82 : 124;

          ctx.fillStyle = "rgba(16, 28, 22, 0.9)";
          ctx.strokeStyle = isOk ? "#6be4a8" : "#e87e7a";
          ctx.lineWidth = 1.4;
          ctx.beginPath();
          ctx.roundRect(-pillW * 0.5, -radius - 26, pillW, 20, 6);
          ctx.fill();
          ctx.stroke();

          ctx.fillStyle = isOk ? "#b8fbd8" : "#f7bdb8";
          ctx.font = "600 10.5px 'Segoe UI', sans-serif";
          ctx.fillText(label, 0, -radius - 15.5);
        }
      }

      ctx.restore();
    }

    drawStatusBanner(ctx) {
      if (this.statusBanner.timer <= 0 || !this.statusBanner.text) return;
      const alpha = Math.min(1, this.statusBanner.timer / 0.45);
      const isOk = this.statusBanner.tone === "aligned";
      const isWarn = this.statusBanner.tone === "misaligned";

      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.font = "600 12px 'Segoe UI', sans-serif";
      const textWidth = ctx.measureText(this.statusBanner.text).width;
      const boxW = Math.min(LOGICAL_WIDTH - 80, textWidth + 30);
      const x = LOGICAL_WIDTH * 0.5;
      const y = 30;

      ctx.fillStyle = "rgba(16, 28, 22, 0.9)";
      ctx.strokeStyle = isOk ? "#6be4a8" : isWarn ? "#e87e7a" : PALETTE.lensRim;
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.roundRect(x - boxW * 0.5, y - 14, boxW, 28, 999);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = isOk ? "#b8fbd8" : isWarn ? "#f7bdb8" : "#f4efe4";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(this.statusBanner.text, x, y + 0.5);
      ctx.restore();
    }

    drawZenGardenDetails(ctx) {
      ctx.save();
      // Subtle karesansui raked zen-sand ripples along Terrace 1 & 2 moss tops
      ctx.strokeStyle = "rgba(222, 234, 212, 0.18)";
      ctx.lineWidth = 1.2;
      for (let i = 0; i < 3; i++) {
        ctx.beginPath();
        ctx.ellipse(196, 472, 68 + i * 13, 6 + i * 2.2, 0, Math.PI * 0.08, Math.PI * 0.92);
        ctx.stroke();
      }
      for (let i = 0; i < 2; i++) {
        ctx.beginPath();
        ctx.ellipse(455, 422, 46 + i * 11, 5 + i * 2, 0, Math.PI * 0.1, Math.PI * 0.9);
        ctx.stroke();
      }
      ctx.restore();
    }

    drawColorfulCanopyAccents(ctx) {
      const t = this.state.time;
      const canopyBoughs = [
        { x: 540, y: 38, rx: 118, ry: 28, colors: ["rgba(143, 56, 88, 0.34)", "rgba(249, 180, 203, 0.24)"] },
        { x: 760, y: 28, rx: 136, ry: 32, colors: ["rgba(140, 98, 28, 0.34)", "rgba(246, 211, 101, 0.24)"] },
        { x: 1015, y: 42, rx: 145, ry: 34, colors: ["rgba(72, 54, 117, 0.36)", "rgba(184, 157, 242, 0.24)"] },
        { x: 1190, y: 58, rx: 104, ry: 28, colors: ["rgba(125, 41, 34, 0.38)", "rgba(242, 129, 94, 0.26)"] },
      ];

      ctx.save();
      for (let i = 0; i < canopyBoughs.length; i++) {
        const b = canopyBoughs[i];
        const sway = Math.sin(t * 0.9 + i * 1.3) * 4;
        ctx.fillStyle = b.colors[0];
        ctx.beginPath();
        ctx.ellipse(b.x + sway, b.y, b.rx, b.ry, -0.08, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = b.colors[1];
        ctx.beginPath();
        ctx.ellipse(b.x + sway + 14, b.y + 8, b.rx * 0.68, b.ry * 0.65, 0.06, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    drawCrystalTerraceAccents(ctx) {
      const t = this.state.time;
      ctx.save();
      // Faceted quartz monolith spires rising along distant water terrace edges
      const spires = [
        { x: 245, y: 540, w: 18, h: 52 },
        { x: 642, y: 510, w: 22, h: 66 },
        { x: 960, y: 472, w: 20, h: 58 },
        { x: 1185, y: 455, w: 16, h: 48 },
      ];
      for (let i = 0; i < spires.length; i++) {
        const s = spires[i];
        const glint = 0.22 + Math.sin(t * 2.1 + i * 1.4) * 0.1;
        const grad = ctx.createLinearGradient(s.x, s.y - s.h, s.x, s.y);
        grad.addColorStop(0, `rgba(164, 244, 255, ${glint + 0.12})`);
        grad.addColorStop(1, "rgba(48, 118, 146, 0.08)");
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.moveTo(s.x, s.y - s.h);
        ctx.lineTo(s.x + s.w * 0.6, s.y - s.h * 0.35);
        ctx.lineTo(s.x + s.w * 0.35, s.y);
        ctx.lineTo(s.x - s.w * 0.35, s.y);
        ctx.lineTo(s.x - s.w * 0.6, s.y - s.h * 0.35);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();
    }

    drawOvergrowthValleyAccents(ctx) {
      const t = this.state.time;
      ctx.save();
      // Hanging creeping canopy vines & wild emerald foliage tendrils along top borders
      const anchors = [160, 310, 480, 640, 820, 995, 1140];
      for (let i = 0; i < anchors.length; i++) {
        const vx = anchors[i];
        const len = 72 + (i % 3) * 34;
        const sway = Math.sin(t * 1.35 + i * 0.9) * 8;
        ctx.strokeStyle = i % 2 === 0 ? "rgba(56, 122, 68, 0.56)" : "rgba(86, 152, 82, 0.48)";
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.moveTo(vx, -4);
        ctx.quadraticCurveTo(vx + sway * 0.45, len * 0.52, vx + sway, len);
        ctx.stroke();

        ctx.fillStyle = "rgba(120, 204, 112, 0.52)";
        for (let ly = 20; ly < len; ly += 18) {
          const frac = ly / len;
          const lx = vx + sway * frac * frac;
          ctx.beginPath();
          ctx.ellipse(lx + (ly % 36 === 20 ? 5 : -5), ly, 4.5, 2.1, ly * 0.04, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.restore();
    }

    drawMasterSanctuaryAccents(ctx) {
      const t = this.state.time;
      ctx.save();
      // Twilight aurora prism beams + radiant halo framing the final Polariscope Master sanctuary
      const auraGrad = ctx.createLinearGradient(140, 20, 1120, 340);
      auraGrad.addColorStop(0, "rgba(148, 112, 232, 0.09)");
      auraGrad.addColorStop(0.5, "rgba(92, 234, 224, 0.11)");
      auraGrad.addColorStop(1, "rgba(242, 196, 118, 0.12)");
      ctx.fillStyle = auraGrad;
      ctx.beginPath();
      ctx.ellipse(650 + Math.sin(t * 0.5) * 20, 120, 480, 92, -0.06, 0, Math.PI * 2);
      ctx.fill();

      // Delicate celestial twinkle stars high in the night sky
      for (let i = 0; i < 14; i++) {
        const sx = 95 + (i * 89) % 1080;
        const sy = 34 + (i * 47) % 145;
        const alpha = 0.25 + (Math.sin(t * 2.4 + i) + 1) * 0.28;
        ctx.fillStyle = `rgba(244, 236, 206, ${alpha})`;
        ctx.beginPath();
        ctx.arc(sx, sy, i % 3 === 0 ? 1.8 : 1.1, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    drawNodeRelayLink(ctx, upstream, downstream) {
      const t = this.state.time;
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(upstream.x, upstream.y - 12);
      ctx.quadraticCurveTo(
        (upstream.x + downstream.x) * 0.5,
        Math.min(upstream.y, downstream.y) - 34,
        downstream.x,
        downstream.y - 12
      );
      if (upstream.activated) {
        ctx.strokeStyle = "rgba(107, 238, 198, 0.55)";
        ctx.lineWidth = 4;
        ctx.stroke();
        ctx.strokeStyle = "#d8fff0";
        ctx.lineWidth = 1.6;
        ctx.stroke();
      } else {
        ctx.setLineDash([4, 5]);
        ctx.lineDashOffset = -t * 18;
        ctx.strokeStyle = "rgba(223, 176, 109, 0.52)";
        ctx.lineWidth = 1.5;
        ctx.stroke();
      }
      ctx.restore();
    }

    drawNodeConduit(ctx, node, bridge) {
      const t = this.state.time;
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(node.x, node.y - 6);
      ctx.quadraticCurveTo(
        (node.x + bridge.x1) * 0.5,
        Math.min(node.y, bridge.y1) - 18,
        bridge.x1,
        bridge.y1
      );

      if (node.activated) {
        const pulse = 0.55 + Math.sin(t * 4.5 + node.index) * 0.25;
        ctx.strokeStyle = `rgba(107, 238, 198, ${0.42 * pulse})`;
        ctx.lineWidth = 5;
        ctx.stroke();

        ctx.strokeStyle = "#b8ffe3";
        ctx.lineWidth = 1.8;
        ctx.stroke();
      } else {
        ctx.setLineDash([4, 5]);
        ctx.lineDashOffset = -t * 18;
        ctx.strokeStyle = node.isAngleAligned
          ? "rgba(116, 245, 196, 0.68)"
          : "rgba(223, 176, 109, 0.42)";
        ctx.lineWidth = 1.6;
        ctx.stroke();
      }
      ctx.restore();
    }

    drawPolariscopeNode(ctx, node) {
      const t = this.state.time;
      const deg = Math.round((((node.angle * 180) / Math.PI) % 360 + 360) % 360);
      const activeGlow = node.activated ? 1 : node.alignedGlow;

      ctx.save();
      ctx.translate(node.x, node.y);

      // Ground halo showing alignment or activation state
      const haloR = node.activated ? 28 : node.isAngleAligned ? 26 : 20;
      const halo = ctx.createRadialGradient(0, -6, 3, 0, -6, haloR);
      if (node.rejectFeedback > 0.05) {
        halo.addColorStop(0, `rgba(245, 118, 112, ${0.55 * node.rejectFeedback})`);
        halo.addColorStop(1, "rgba(245, 118, 112, 0)");
      } else if (node.activated || node.isAngleAligned) {
        halo.addColorStop(0, `rgba(107, 238, 198, ${0.35 + activeGlow * 0.28})`);
        halo.addColorStop(1, "rgba(107, 238, 198, 0)");
      } else {
        halo.addColorStop(0, node.isPlayerNear || node.isHovered ? "rgba(75, 232, 224, 0.28)" : "rgba(223, 176, 109, 0.16)");
        halo.addColorStop(1, "rgba(75, 232, 224, 0)");
      }
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(0, -10, haloR, 0, Math.PI * 2);
      ctx.fill();

      // Stone pedestal base
      ctx.fillStyle = PALETTE.stoneDark;
      ctx.beginPath();
      ctx.ellipse(0, 1, 14, 5.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = PALETTE.lensBronze;
      ctx.fillRect(-5, -12, 10, 12);

      // Rotating optical node dial
      ctx.save();
      ctx.translate(0, -18);

      // Target alignment notch on outer brass bezel
      const optRad = (node.optimalDeg * Math.PI) / 180;
      ctx.fillStyle = node.activated || node.isAngleAligned ? "#9bfae0" : "#dfb06d";
      ctx.beginPath();
      ctx.arc(Math.cos(optRad) * 16.5, Math.sin(optRad) * 16.5, 2.5, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = node.activated
        ? "#b8ffe3"
        : node.isAngleAligned
          ? "#6be4d2"
          : node.isPlayerNear || node.isHovered
            ? PALETTE.lensCyan
            : PALETTE.lensRim;
      ctx.lineWidth = node.activated || node.isAngleAligned ? 2.4 : 1.7;
      ctx.beginPath();
      ctx.arc(0, 0, 13.5, 0, Math.PI * 2);
      ctx.stroke();

      // Inner crystal lens + rotating polarization needle
      ctx.fillStyle = node.activated
        ? "rgba(107, 238, 198, 0.34)"
        : node.isAngleAligned
          ? "rgba(75, 232, 224, 0.28)"
          : "rgba(92, 162, 255, 0.18)";
      ctx.beginPath();
      ctx.arc(0, 0, 11.5, 0, Math.PI * 2);
      ctx.fill();

      ctx.rotate(node.angle);
      ctx.strokeStyle = node.activated || node.isAngleAligned ? "#e8fff5" : PALETTE.lensCyan;
      ctx.lineWidth = 2.1;
      ctx.beginPath();
      ctx.moveTo(-10, 0);
      ctx.lineTo(10, 0);
      ctx.stroke();

      ctx.fillStyle = node.activated ? "#74f5c4" : PALETTE.lensViolet;
      ctx.beginPath();
      ctx.arc(10, 0, 2.3, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // Compact node status / angle badge
      if (!node.activated && (node.isPlayerNear || node.isHovered || node.rotationFeedback > 0.05 || node.isAngleAligned)) {
        const badgeText = node.isAngleAligned
          ? `${String(deg).padStart(3, "0")}° ✓ Ready`
          : `${String(deg).padStart(3, "0")}° ${node.rotateHint}`;
        ctx.font = "700 9.5px 'Segoe UI', sans-serif";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        const bw = ctx.measureText(badgeText).width + 12;
        ctx.fillStyle = "rgba(15, 28, 22, 0.9)";
        ctx.strokeStyle = node.isAngleAligned ? "#6be4a8" : PALETTE.lensRim;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.roundRect(-bw * 0.5, -45, bw, 15, 999);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = node.isAngleAligned ? "#b8fbd8" : "#f4efe4";
        ctx.fillText(badgeText, 0, -37.2);
      } else if (node.activated && Math.sin(t * 2 + node.index) > -1) {
        ctx.font = "700 9px 'Segoe UI', sans-serif";
        ctx.textAlign = "center";
        ctx.fillStyle = "#b8fbd8";
        ctx.fillText(`N${node.index + 1} ✓`, 0, -35);
      }

      ctx.restore();
    }

    drawHazardPatrolTrack(ctx, hazard) {
      const steps = 28;
      ctx.save();
      ctx.setLineDash([3, 5]);
      ctx.lineWidth = 1.35;
      ctx.strokeStyle =
        hazard.nearWarning > 0.25
          ? `rgba(255, 118, 92, ${0.34 + hazard.nearWarning * 0.28})`
          : "rgba(255, 112, 92, 0.26)";

      const pts = [];
      for (let i = 0; i <= steps; i++) {
        const sampleT = (i / steps) * ((Math.PI * 2) / Math.max(0.4, hazard.speed));
        pts.push(this.sampleHazardPosition(hazard, sampleT));
      }

      ctx.beginPath();
      for (let i = 0; i < pts.length; i++) {
        if (i === 0) ctx.moveTo(pts[i].x, pts[i].y + 1);
        else ctx.lineTo(pts[i].x, pts[i].y + 1);
      }
      ctx.stroke();

      // Subtle turn-around anchor markers on linear horizontal / vertical patrol lanes
      if (hazard.pattern === "horizontal" || hazard.pattern === "vertical") {
        let minPt = pts[0];
        let maxPt = pts[0];
        for (const pt of pts) {
          const val = hazard.pattern === "horizontal" ? pt.x : pt.y;
          const minVal = hazard.pattern === "horizontal" ? minPt.x : minPt.y;
          const maxVal = hazard.pattern === "horizontal" ? maxPt.x : maxPt.y;
          if (val < minVal) minPt = pt;
          if (val > maxVal) maxPt = pt;
        }
        ctx.setLineDash([]);
        ctx.fillStyle = "rgba(255, 128, 98, 0.48)";
        for (const endPt of [minPt, maxPt]) {
          ctx.beginPath();
          ctx.arc(endPt.x, endPt.y + 1, 2.5, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.restore();
    }

    drawBranchKnotHazard(ctx, hazard) {
      const t = this.state.time;
      const pulse = 0.65 + Math.sin(t * 5.2 + hazard.index) * 0.35;
      const r = hazard.activeRadius || hazard.radius;
      const warnBoost = hazard.nearWarning || 0;

      // Subtle fading motion embers behind moving hazard
      if (hazard.trail && hazard.trail.length > 1) {
        ctx.save();
        for (let i = 1; i < hazard.trail.length; i++) {
          const tr = hazard.trail[i];
          const fade = (1 - i / hazard.trail.length) * 0.32;
          const trRadius = Math.max(2, r * 0.46 * (1 - i / (hazard.trail.length + 1)));
          ctx.fillStyle = `rgba(255, 126, 86, ${fade})`;
          ctx.beginPath();
          ctx.arc(tr.x, tr.y - 7, trRadius, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }

      ctx.save();
      ctx.translate(hazard.x, hazard.y);

      // Soft ground shadow & clearly distinct crimson-amber danger aura
      ctx.fillStyle = "rgba(10, 14, 12, 0.42)";
      ctx.beginPath();
      ctx.ellipse(0, 3, r * 1.02, 4.8, 0, 0, Math.PI * 2);
      ctx.fill();

      const auraR = r + 10 + warnBoost * 4;
      const aura = ctx.createRadialGradient(0, -7, 2, 0, -7, auraR);
      aura.addColorStop(
        0,
        `rgba(255, 82, 76, ${0.42 * pulse + warnBoost * 0.2 + hazard.hitFlash * 0.35})`
      );
      aura.addColorStop(0.65, `rgba(255, 152, 72, ${0.18 * pulse})`);
      aura.addColorStop(1, "rgba(255, 82, 76, 0)");
      ctx.fillStyle = aura;
      ctx.beginPath();
      ctx.arc(0, -7, auraR, 0, Math.PI * 2);
      ctx.fill();

      // Rotating dashed danger reticle ring on ground (clearly non-decorative)
      ctx.save();
      ctx.translate(0, 1);
      ctx.rotate(-t * 1.4);
      ctx.setLineDash([4, 4]);
      ctx.strokeStyle =
        warnBoost > 0.2 || hazard.hitFlash > 0.1
          ? "rgba(255, 165, 130, 0.85)"
          : "rgba(255, 104, 88, 0.56)";
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.ellipse(0, 0, r + 4, (r + 4) * 0.42, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();

      // Overgrowing briar branch-knot body, barbed thorns & crimson bud tips
      ctx.save();
      ctx.translate(0, -8);
      ctx.rotate(hazard.spin);
      const arms = hazard.pattern === "orbit" ? 6 : 5;
      for (let i = 0; i < arms; i++) {
        const a = (Math.PI * 2 * i) / arms;
        const armLen = r + 3.2;
        const ctrlAngle = a + 0.32;
        const tipX = Math.cos(a) * armLen;
        const tipY = Math.sin(a) * armLen;

        ctx.strokeStyle = "#361c15";
        ctx.lineWidth = 3.4;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.quadraticCurveTo(
          Math.cos(ctrlAngle) * (armLen * 0.55),
          Math.sin(ctrlAngle) * (armLen * 0.55),
          tipX,
          tipY
        );
        ctx.stroke();

        // Crimson-coral overgrowth bud on each thorn tip
        ctx.fillStyle = hazard.hitFlash > 0.2 ? "#fff0d6" : "#ff6374";
        ctx.beginPath();
        ctx.arc(tipX, tipY, 2.1, 0, Math.PI * 2);
        ctx.fill();
      }

      // Dark knotted wood burl core + glowing amber-crimson sap eye
      ctx.fillStyle = "#4d271c";
      ctx.strokeStyle = "#ff7d5e";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.68, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = hazard.hitFlash > 0.2 ? "#ffffff" : "#ffb057";
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.3, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      if (warnBoost > 0.35) {
        ctx.font = "700 9px 'Segoe UI', sans-serif";
        ctx.textAlign = "center";
        ctx.fillStyle = "#ffd0c4";
        ctx.fillText("⚠ Knot", 0, -r - 17);
      }

      ctx.restore();
    }

    drawHazardEncounterFlash(ctx) {
      if (this.obstacleFlash && this.obstacleFlash.timer > 0) {
        const obsRatio = this.obstacleFlash.timer / this.obstacleFlash.maxTimer;
        const obsProg = 1 - obsRatio;
        ctx.save();
        ctx.strokeStyle = `rgba(240, 212, 152, ${obsRatio * 0.72})`;
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.ellipse(
          this.obstacleFlash.x,
          this.obstacleFlash.y,
          this.obstacleFlash.rx + 7 + obsProg * 8,
          this.obstacleFlash.ry + 3.5 + obsProg * 4,
          0,
          0,
          Math.PI * 2
        );
        ctx.stroke();
        ctx.restore();
      }

      if (this.hazardCooldown > 0 && this.state.screen === "playing") {
        ctx.save();
        ctx.setLineDash([3, 3]);
        ctx.strokeStyle = "rgba(184, 251, 216, 0.62)";
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.ellipse(this.player.x, this.player.y + 1, 14, 6, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      if (!this.hazardFeedback || this.hazardFeedback.timer <= 0) return;
      const ratio = this.hazardFeedback.timer / this.hazardFeedback.maxTimer;
      const progress = 1 - ratio;

      ctx.save();
      // Expanding thorn shockwave ring at the hazard encounter spot
      const ringR = 14 + progress * 34;
      ctx.strokeStyle = `rgba(255, 110, 92, ${ratio * 0.9})`;
      ctx.lineWidth = 2.6 * ratio + 0.8;
      ctx.beginPath();
      ctx.ellipse(this.hazardFeedback.x, this.hazardFeedback.y - 4, ringR, ringR * 0.52, 0, 0, Math.PI * 2);
      ctx.stroke();

      // Subtle crimson alert frame along canvas edges
      ctx.strokeStyle = `rgba(255, 86, 78, ${ratio * 0.48})`;
      ctx.lineWidth = 8;
      ctx.strokeRect(4, 4, LOGICAL_WIDTH - 8, LOGICAL_HEIGHT - 8);
      ctx.restore();
    }

    drawSanctuaryGoal(ctx, goal) {
      const allActivated =
        this.bridgeStates.length > 0 && this.bridgeStates.every((b) => b.activated);
      const t = this.state.time;
      const pulse = 0.72 + Math.sin(t * 3.4) * 0.28;

      ctx.save();
      ctx.translate(goal.x, goal.y);

      // Soft ground halo (brighter & pulsing once bridges are unlocked)
      const auraR = allActivated ? 34 : 24;
      const aura = ctx.createRadialGradient(0, 0, 3, 0, 0, auraR);
      aura.addColorStop(
        0,
        allActivated ? `rgba(124, 246, 200, ${0.42 * pulse})` : "rgba(223, 176, 109, 0.18)"
      );
      aura.addColorStop(1, "rgba(124, 246, 200, 0)");
      ctx.fillStyle = aura;
      ctx.beginPath();
      ctx.ellipse(0, 0, auraR, auraR * 0.44, 0, 0, Math.PI * 2);
      ctx.fill();

      // Engraved stone sanctuary ring
      ctx.strokeStyle = allActivated ? "#9bfae0" : "rgba(223, 176, 109, 0.55)";
      ctx.lineWidth = allActivated ? 2 : 1.3;
      ctx.beginPath();
      ctx.ellipse(0, 0, 17, 7.5, 0, 0, Math.PI * 2);
      ctx.stroke();

      // Miniature glowing Zen lotus beacon pillar
      const floatY = -12 + Math.sin(t * 2.6) * 2.5;
      ctx.fillStyle = allActivated ? "#74f5c4" : "rgba(232, 198, 134, 0.65)";
      ctx.beginPath();
      ctx.moveTo(0, floatY - 9);
      ctx.lineTo(6.5, floatY);
      ctx.lineTo(0, floatY + 7);
      ctx.lineTo(-6.5, floatY);
      ctx.closePath();
      ctx.fill();

      ctx.strokeStyle = "#f7f3e8";
      ctx.lineWidth = 1;
      ctx.stroke();

      // Clear Sanctuary label when bridges are unlocked
      if (allActivated && !this.state.levelCompleted) {
        ctx.font = "700 10px 'Segoe UI', sans-serif";
        ctx.textAlign = "center";
        ctx.textBaseline = "bottom";
        ctx.fillStyle = "#dcffef";
        ctx.fillText(goal.label, 0, floatY - 12);
      }

      ctx.restore();
    }

    drawFilterLightRays(ctx, radius, angle, feedbackBoost) {
      ctx.save();
      const rayAlpha = 0.08 + feedbackBoost * 0.45;
      const rayShift = Math.sin(angle * 2) * 8;
      const rayGrad = ctx.createLinearGradient(-radius, -radius, radius, radius);
      rayGrad.addColorStop(0, `rgba(75, 232, 224, ${rayAlpha})`);
      rayGrad.addColorStop(0.5, `rgba(92, 162, 255, ${rayAlpha * 1.15})`);
      rayGrad.addColorStop(1, `rgba(169, 120, 255, ${rayAlpha})`);
      ctx.fillStyle = rayGrad;

      for (const offset of [-32, -8, 16, 38]) {
        ctx.beginPath();
        ctx.moveTo(offset - 18 + rayShift, -radius * 1.1);
        ctx.lineTo(offset - 6 + rayShift, -radius * 1.1);
        ctx.lineTo(offset + 28 + rayShift, radius * 1.1);
        ctx.lineTo(offset + 14 + rayShift, radius * 1.1);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();
    }

    drawFilterGratingAndSheen(ctx, filter, radius) {
      ctx.save();
      ctx.translate(filter.cx, filter.cy);

      // Rotating polarization grid lines
      ctx.save();
      ctx.rotate(filter.gridAngle);
      ctx.strokeStyle = "rgba(210, 245, 255, 0.16)";
      ctx.lineWidth = 1;
      for (let offset = -radius + 10; offset <= radius - 10; offset += 14) {
        ctx.beginPath();
        ctx.moveTo(offset, -radius + 8);
        ctx.lineTo(offset, radius - 8);
        ctx.stroke();
      }
      ctx.restore();

      // Delicate optical glass rim sheen
      ctx.strokeStyle = "rgba(255, 255, 255, 0.24)";
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(0, 0, radius - 8, -Math.PI * 0.85, -Math.PI * 0.35);
      ctx.stroke();

      ctx.restore();
    }

    drawPruningCaliperHandles(ctx, radius, scissorShift) {
      ctx.save();
      // Left & right cedar-and-bronze bonsai pruning handles meeting at central pivot
      for (const dir of [-1, 1]) {
        ctx.save();
        ctx.scale(dir, 1);

        // Bronze structural arm supporting the filter ring
        ctx.strokeStyle = PALETTE.lensBronze;
        ctx.lineWidth = 6;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.quadraticCurveTo(16 + scissorShift * 0.5, radius * 0.52, 26 + scissorShift, radius + 10);
        ctx.stroke();

        // Warm cedar-wood pruning grip
        ctx.strokeStyle = PALETTE.lensCedar;
        ctx.lineWidth = 7.5;
        ctx.beginPath();
        ctx.moveTo(19 + scissorShift * 0.6, radius * 0.72);
        ctx.quadraticCurveTo(24 + scissorShift, radius * 0.94, 30 + scissorShift, radius + 12);
        ctx.stroke();

        // Brass end ferrule & tiny botanical leaf inlay
        ctx.fillStyle = PALETTE.lensRim;
        ctx.beginPath();
        ctx.arc(30 + scissorShift, radius + 12, 3.2, 0, Math.PI * 2);
        ctx.fill();

        ctx.restore();
      }
      ctx.restore();
    }

    drawFilterBezel(ctx, filter, radius, angle, rotationFeedback) {
      ctx.save();
      ctx.translate(filter.cx, filter.cy);

      // Dark bronze base ring + brushed brass outer bezel
      ctx.strokeStyle = PALETTE.lensRimDark;
      ctx.lineWidth = 6.5;
      ctx.beginPath();
      ctx.arc(0, 0, radius, 0, Math.PI * 2);
      ctx.stroke();

      ctx.strokeStyle = PALETTE.lensRim;
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.arc(0, 0, radius, 0, Math.PI * 2);
      ctx.stroke();

      // Rotating dial notches
      ctx.save();
      ctx.rotate(filter.gridAngle);
      ctx.strokeStyle = "#f4efe4";
      ctx.lineWidth = 1.6;
      for (let i = 0; i < 8; i++) {
        const a = (Math.PI / 4) * i;
        const inner = i % 2 === 0 ? radius - 7 : radius - 4;
        ctx.beginPath();
        ctx.moveTo(Math.cos(a) * inner, Math.sin(a) * inner);
        ctx.lineTo(Math.cos(a) * (radius + 1.5), Math.sin(a) * (radius + 1.5));
        ctx.stroke();
      }
      ctx.restore();

      // Visual feedback pulse ring when rotating filters
      if (rotationFeedback > 0.02) {
        ctx.strokeStyle = filter.glowColor;
        ctx.globalAlpha = rotationFeedback * 0.72;
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.arc(0, 0, radius + 4.5, angle, angle + Math.PI * 0.85);
        ctx.stroke();
      }

      ctx.restore();
    }

    drawPolariscopeHub(ctx, angle, rotationFeedback) {
      ctx.save();

      // Soft central intersection glow
      const hubGlow = ctx.createRadialGradient(0, 0, 2, 0, 0, 22);
      hubGlow.addColorStop(0, `rgba(120, 215, 255, ${0.35 + rotationFeedback * 0.35})`);
      hubGlow.addColorStop(1, "rgba(169, 120, 255, 0)");
      ctx.fillStyle = hubGlow;
      ctx.beginPath();
      ctx.arc(0, 0, 22, 0, Math.PI * 2);
      ctx.fill();

      // Visible rotating 12-tooth brass gear mechanism
      ctx.save();
      ctx.rotate(angle);
      ctx.fillStyle = PALETTE.lensRimDark;
      ctx.strokeStyle = PALETTE.lensRim;
      ctx.lineWidth = 1.2;

      const teeth = 12;
      ctx.beginPath();
      for (let i = 0; i < teeth * 2; i++) {
        const r = i % 2 === 0 ? 12.5 : 9.5;
        const a = (Math.PI / teeth) * i;
        const px = Math.cos(a) * r;
        const py = Math.sin(a) * r;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Twin phase-indicator needles (cyan & violet)
      ctx.strokeStyle = PALETTE.lensCyan;
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(14, 0);
      ctx.stroke();

      ctx.strokeStyle = PALETTE.lensViolet;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(Math.cos(-angle * 1.65) * 14, Math.sin(-angle * 1.65) * 14);
      ctx.stroke();
      ctx.restore();

      // Central faceted jade-crystal pivot jewel
      ctx.fillStyle = PALETTE.playerLens;
      ctx.strokeStyle = "#f4efe4";
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.arc(0, 0, 4.6, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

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
