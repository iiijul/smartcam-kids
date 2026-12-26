/* SmartCam Kids — Full 3D Subway City Arcade Runner (Three.js + 1P/2P Pose Tracking + Synth Arcade BGM) */
import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.169.0/build/three.module.js';

const LANE_X = [-2.6, 0, 2.6];
const LEVEL_CFG = {
  tk:   { lives: 5, speed: 15.5, spawnSec: 1.95, label: 'Santai (TK)' },
  sd1:  { lives: 4, speed: 20.5, spawnSec: 1.48, label: 'Seru (SD 1)' },
  sd23: { lives: 3, speed: 25.5, spawnSec: 1.15, label: 'Cepat (SD 2–3)' },
};

const BUILDING_COLORS = [0xf43f5e, 0xf59e0b, 0x10b981, 0x3b82f6, 0x8b5cf6, 0xec4899, 0x14b8a6, 0xfb923c];
const TRAIN_COLORS = [0x2563eb, 0xdc2626, 0x059669, 0x7c3aed];

// --- Synthesized Upbeat Arcade BGM (Zero external audio files!) ---
class ArcadeBGM {
  constructor() {
    this.ctx = null;
    this.timer = null;
    this.step = 0;
    this.playing = false;
    this.muted = false;
    this.turbo = false;
    // Cheerful major pentatonic arcade melody (Hz)
    this.melody = [
      523.25, 659.25, 783.99, 659.25, 880.00, 783.99, 659.25, 587.33,
      523.25, 659.25, 783.99, 1046.50, 880.00, 783.99, 659.25, 0,
      587.33, 698.46, 880.00, 698.46, 783.99, 659.25, 523.25, 587.33,
      659.25, 783.99, 880.00, 1046.50, 783.99, 659.25, 523.25, 0,
    ];
    this.bass = [
      130.81, 0, 196.00, 0, 174.61, 0, 196.00, 0,
      130.81, 0, 196.00, 0, 146.83, 0, 196.00, 0,
    ];
  }

  ensureCtx() {
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) this.ctx = new AC();
    }
    if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume();
  }

  setMuted(m) {
    this.muted = m;
    if (m) this.stop();
  }

  start() {
    if (this.muted || this.playing) return;
    this.ensureCtx();
    if (!this.ctx) return;
    this.playing = true;
    this.step = 0;
    this._tick();
  }

  stop() {
    this.playing = false;
    if (this.timer) {
      clearTimeout(this.timer);
      this.timer = null;
    }
  }

  _tick() {
    if (!this.playing || this.muted || !this.ctx) return;
    const now = this.ctx.currentTime;
    const tempoMs = this.turbo ? 132 : 158;

    const mFreq = this.melody[this.step % this.melody.length];
    if (mFreq > 0) {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(mFreq, now);
      gain.gain.setValueAtTime(0.055, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.13);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + 0.14);
    }

    const bFreq = this.bass[this.step % this.bass.length];
    if (bFreq > 0) {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(bFreq, now);
      gain.gain.setValueAtTime(0.075, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + 0.17);
    }

    // Soft arcade hi-hat pulse on off-beats
    if (this.step % 2 === 1) {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'square';
      osc.frequency.setValueAtTime(2400, now);
      gain.gain.setValueAtTime(0.012, now);
      gain.gain.exponentialRampToValueAtTime(0.0005, now + 0.03);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + 0.035);
    }

    this.step += 1;
    this.timer = setTimeout(() => this._tick(), tempoMs);
  }
}

// --- 3D Character Mesh Builder (P1 Blue/Red, P2 Pink/Yellow) ---
function create3DRunnerMesh(hoodieColor, capColor, capeColor) {
  const group = new THREE.Group();

  // Legs
  const legMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.6 });
  const shoeMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.4 });
  const leftLeg = new THREE.Group();
  leftLeg.position.set(-0.22, 0.55, 0);
  const legGeo = new THREE.BoxGeometry(0.24, 0.55, 0.24);
  const lLegMesh = new THREE.Mesh(legGeo, legMat);
  lLegMesh.position.y = -0.25;
  const lShoe = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.16, 0.38), shoeMat);
  lShoe.position.set(0, -0.52, -0.06);
  leftLeg.add(lLegMesh, lShoe);

  const rightLeg = new THREE.Group();
  rightLeg.position.set(0.22, 0.55, 0);
  const rLegMesh = new THREE.Mesh(legGeo, legMat);
  rLegMesh.position.y = -0.25;
  const rShoe = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.16, 0.38), shoeMat);
  rShoe.position.set(0, -0.52, -0.06);
  rightLeg.add(rLegMesh, rShoe);

  // Body (Hoodie)
  const torso = new THREE.Mesh(
    new THREE.BoxGeometry(0.76, 0.84, 0.46),
    new THREE.MeshStandardMaterial({ color: hoodieColor, roughness: 0.45 })
  );
  torso.position.y = 0.98;
  torso.castShadow = true;

  // Arms
  const armMat = new THREE.MeshStandardMaterial({ color: hoodieColor, roughness: 0.45 });
  const armGeo = new THREE.BoxGeometry(0.22, 0.62, 0.22);
  const leftArm = new THREE.Group();
  leftArm.position.set(-0.52, 1.32, 0);
  const lArmMesh = new THREE.Mesh(armGeo, armMat);
  lArmMesh.position.y = -0.25;
  leftArm.add(lArmMesh);

  const rightArm = new THREE.Group();
  rightArm.position.set(0.52, 1.32, 0);
  const rArmMesh = new THREE.Mesh(armGeo, armMat);
  rArmMesh.position.y = -0.25;
  rightArm.add(rArmMesh);

  // Head + Cap
  const head = new THREE.Mesh(
    new THREE.SphereGeometry(0.36, 16, 16),
    new THREE.MeshStandardMaterial({ color: 0xfde68a, roughness: 0.5 })
  );
  head.position.y = 1.72;
  const cap = new THREE.Mesh(
    new THREE.SphereGeometry(0.38, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.55),
    new THREE.MeshStandardMaterial({ color: capColor, roughness: 0.4 })
  );
  cap.position.y = 1.75;
  const brim = new THREE.Mesh(
    new THREE.BoxGeometry(0.46, 0.08, 0.32),
    new THREE.MeshStandardMaterial({ color: capColor, roughness: 0.4 })
  );
  brim.position.set(0, 1.76, -0.28);

  // Fluttering Hero Cape
  const cape = new THREE.Mesh(
    new THREE.BoxGeometry(0.68, 0.72, 0.06),
    new THREE.MeshStandardMaterial({ color: capeColor, roughness: 0.6 })
  );
  cape.position.set(0, 1.02, 0.28);
  cape.rotation.x = 0.22;

  // Shield Hoverboard + Bubble (hidden unless shield active)
  const shieldGroup = new THREE.Group();
  const board = new THREE.Mesh(
    new THREE.BoxGeometry(0.85, 0.12, 1.5),
    new THREE.MeshStandardMaterial({ color: 0x06b6d4, emissive: 0x0891b2, emissiveIntensity: 0.6 })
  );
  board.position.y = -0.02;
  const bubble = new THREE.Mesh(
    new THREE.SphereGeometry(1.35, 18, 18),
    new THREE.MeshStandardMaterial({
      color: 0x22d3ee,
      transparent: true,
      opacity: 0.22,
      roughness: 0.1,
    })
  );
  bubble.position.y = 1.05;
  shieldGroup.add(board, bubble);
  shieldGroup.visible = false;

  group.add(leftLeg, rightLeg, torso, leftArm, rightArm, head, cap, brim, cape, shieldGroup);
  group.userData = { leftLeg, rightLeg, leftArm, rightArm, cape, shieldGroup };
  return group;
}

// --- 3D Obstacle & Collectible Builders ---
function createTrainMesh() {
  const g = new THREE.Group();
  const color = TRAIN_COLORS[Math.floor(Math.random() * TRAIN_COLORS.length)];
  const body = new THREE.Mesh(
    new THREE.BoxGeometry(2.15, 2.75, 8.2),
    new THREE.MeshStandardMaterial({ color, roughness: 0.35, metalness: 0.15 })
  );
  body.position.y = 1.48;
  body.castShadow = true;

  // Yellow front stripe
  const stripe = new THREE.Mesh(
    new THREE.BoxGeometry(2.2, 0.38, 8.25),
    new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.4 })
  );
  stripe.position.y = 0.65;

  // Front windshield
  const glass = new THREE.Mesh(
    new THREE.BoxGeometry(1.75, 0.95, 0.12),
    new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.1, metalness: 0.5 })
  );
  glass.position.set(0, 1.85, 4.08);

  // Glowing headlights
  const hlMat = new THREE.MeshStandardMaterial({ color: 0xfef08a, emissive: 0xfde047, emissiveIntensity: 1.2 });
  const hlGeo = new THREE.CylinderGeometry(0.22, 0.22, 0.12, 12);
  hlGeo.rotateX(Math.PI / 2);
  const hl1 = new THREE.Mesh(hlGeo, hlMat);
  hl1.position.set(-0.65, 1.05, 4.10);
  const hl2 = new THREE.Mesh(hlGeo, hlMat);
  hl2.position.set(0.65, 1.05, 4.10);

  // Roof AC units
  const ac = new THREE.Mesh(
    new THREE.BoxGeometry(1.2, 0.28, 2.2),
    new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.6 })
  );
  ac.position.set(0, 2.98, 0);

  g.add(body, stripe, glass, hl1, hl2, ac);
  return g;
}

function createBarrierMesh() {
  const g = new THREE.Group();
  const postMat = new THREE.MeshStandardMaterial({ color: 0x475569, metalness: 0.4 });
  const p1 = new THREE.Mesh(new THREE.BoxGeometry(0.2, 1.15, 0.2), postMat);
  p1.position.set(-0.92, 0.58, 0);
  const p2 = new THREE.Mesh(new THREE.BoxGeometry(0.2, 1.15, 0.2), postMat);
  p2.position.set(0.92, 0.58, 0);

  // Bright red & white striped board
  const board = new THREE.Mesh(
    new THREE.BoxGeometry(2.15, 0.62, 0.22),
    new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.4 })
  );
  board.position.y = 0.85;
  const s1 = new THREE.Mesh(
    new THREE.BoxGeometry(0.36, 0.64, 0.25),
    new THREE.MeshStandardMaterial({ color: 0xffffff })
  );
  s1.position.set(-0.55, 0.85, 0);
  const s2 = s1.clone();
  s2.position.set(0.55, 0.85, 0);
  g.add(p1, p2, board, s1, s2);
  return g;
}

function createHighGateMesh() {
  const g = new THREE.Group();
  const postMat = new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.5 });
  const p1 = new THREE.Mesh(new THREE.BoxGeometry(0.22, 2.9, 0.22), postMat);
  p1.position.set(-1.05, 1.45, 0);
  const p2 = new THREE.Mesh(new THREE.BoxGeometry(0.22, 2.9, 0.22), postMat);
  p2.position.set(1.05, 1.45, 0);

  // Upper purple/pink arch sign (duck underneath!)
  const sign = new THREE.Mesh(
    new THREE.BoxGeometry(2.3, 0.92, 0.3),
    new THREE.MeshStandardMaterial({ color: 0x9333ea, emissive: 0x7e22ce, emissiveIntensity: 0.4 })
  );
  sign.position.y = 2.42;

  // Glowing neon laser bar
  const laser = new THREE.Mesh(
    new THREE.CylinderGeometry(0.08, 0.08, 2.1, 10),
    new THREE.MeshStandardMaterial({ color: 0xf43f5e, emissive: 0xf43f5e, emissiveIntensity: 1.5 })
  );
  laser.rotation.z = Math.PI / 2;
  laser.position.y = 1.82;

  g.add(p1, p2, sign, laser);
  return g;
}

function createCoinMesh() {
  const geo = new THREE.CylinderGeometry(0.45, 0.45, 0.14, 16);
  geo.rotateX(Math.PI / 2);
  const mat = new THREE.MeshStandardMaterial({
    color: 0xfacc15,
    emissive: 0xd97706,
    emissiveIntensity: 0.45,
    metalness: 0.7,
    roughness: 0.2,
  });
  const m = new THREE.Mesh(geo, mat);
  m.position.y = 1.0;
  return m;
}

function createPowerUpMesh(kind) {
  const color = kind === 'magnet' ? 0x0ea5e9 : kind === 'shield' ? 0x06b6d4 : 0xf59e0b;
  const g = new THREE.Group();
  const core = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.55, 0),
    new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: 0.8, roughness: 0.2 })
  );
  const ring = new THREE.Mesh(
    new THREE.TorusGeometry(0.72, 0.07, 8, 20),
    new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: color, emissiveIntensity: 0.5 })
  );
  g.add(core, ring);
  g.position.y = 1.25;
  return g;
}

// --- Per-Player Pose State ---
function createPlayerTracker(id, colorHex, label) {
  return {
    id,
    colorHex,
    label,
    lane: id === 0 ? 1 : 2,
    smoothX: LANE_X[1],
    jumpY: 0,
    baseSamples: [],
    baseShoulderY: 0.44,
    baseNoseY: 0.28,
    smoothCenterX: 0.5,
    isJumping: false,
    jumpHoldUntil: 0,
    wasJumping: false,
    isDucking: false,
    wasDucking: false,
    handsUp: false,
    runSamples: [],
    runEnergy: 0,
    coins: 0,
    jumps: 0,
    ducks: 0,
    invulnUntil: 0,
    mesh: null,
  };
}

export function createArcade3D(canvas3d, callbacks = {}) {
  const renderer = new THREE.WebGLRenderer({ canvas: canvas3d, antialias: true, alpha: false });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.shadowMap.enabled = false;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x7dd3fc);
  scene.fog = new THREE.Fog(0xbae6fd, 38, 108);

  const camera = new THREE.PerspectiveCamera(60, 16 / 10, 0.1, 140);
  camera.position.set(0, 4.6, 8.2);
  camera.lookAt(0, 1.4, -14);

  // Bright cartoon sunlight
  scene.add(new THREE.HemisphereLight(0xe0f2fe, 0x334155, 1.05));
  const sun = new THREE.DirectionalLight(0xfffbeb, 1.15);
  sun.position.set(10, 22, 12);
  scene.add(sun);

  // --- Static Ground + 3-Track Subway Rails ---
  const ground = new THREE.Mesh(
    new THREE.PlaneGeometry(18, 140),
    new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.9 })
  );
  ground.rotation.x = -Math.PI / 2;
  ground.position.set(0, 0, -52);
  scene.add(ground);

  // Sidewalks / Platforms
  const platMat = new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.8 });
  const leftPlat = new THREE.Mesh(new THREE.BoxGeometry(10, 0.6, 140), platMat);
  leftPlat.position.set(-9.2, 0.3, -52);
  const rightPlat = new THREE.Mesh(new THREE.BoxGeometry(10, 0.6, 140), platMat);
  rightPlat.position.set(9.2, 0.3, -52);
  scene.add(leftPlat, rightPlat);

  // Yellow safety edges
  const edgeMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.5 });
  const lEdge = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.62, 140), edgeMat);
  lEdge.position.set(-4.35, 0.31, -52);
  const rEdge = lEdge.clone();
  rEdge.position.set(4.35, 0.31, -52);
  scene.add(lEdge, rEdge);

  // 3 Pairs of Metallic Subway Rails
  const railMat = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, metalness: 0.75, roughness: 0.3 });
  for (const lx of LANE_X) {
    for (const dx of [-0.62, 0.62]) {
      const rail = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.10, 140), railMat);
      rail.position.set(lx + dx, 0.05, -52);
      scene.add(rail);
    }
  }

  // Scrolling Wooden Railway Ties
  const ties = [];
  const tieMat = new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.9 });
  const tieGeo = new THREE.BoxGeometry(8.0, 0.05, 0.35);
  for (let i = 0; i < 36; i++) {
    const t = new THREE.Mesh(tieGeo, tieMat);
    t.position.set(0, 0.02, 10 - i * 3.4);
    scene.add(t);
    ties.push(t);
  }

  // Scrolling Subway City Buildings & Lamps on Left & Right
  const cityChunks = [];
  const winMat = new THREE.MeshStandardMaterial({ color: 0xe0f2fe, emissive: 0xbae6fd, emissiveIntensity: 0.35 });
  for (let i = 0; i < 16; i++) {
    const chunk = new THREE.Group();
    const z = 8 - i * 8.5;
    chunk.position.z = z;

    for (const side of [-1, 1]) {
      const h = 6 + ((i * 7 + (side > 0 ? 3 : 0)) % 9);
      const w = 4.6;
      const d = 6.2;
      const col = BUILDING_COLORS[(i * 2 + (side > 0 ? 1 : 0)) % BUILDING_COLORS.length];
      const b = new THREE.Mesh(
        new THREE.BoxGeometry(w, h, d),
        new THREE.MeshStandardMaterial({ color: col, roughness: 0.65 })
      );
      b.position.set(side * 8.2, h / 2 + 0.5, 0);
      chunk.add(b);

      // Glowing windows strip
      for (let wy = 2.2; wy < h - 0.8; wy += 1.9) {
        const win = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.9, 4.4), winMat);
        win.position.set(side * 5.88, wy, 0);
        chunk.add(win);
      }

      // Street lamp every 2nd chunk
      if (i % 2 === 0) {
        const pole = new THREE.Mesh(
          new THREE.CylinderGeometry(0.08, 0.1, 4.4, 8),
          new THREE.MeshStandardMaterial({ color: 0x1e293b })
        );
        pole.position.set(side * 4.7, 2.5, 2.5);
        const bulb = new THREE.Mesh(
          new THREE.SphereGeometry(0.24, 10, 10),
          new THREE.MeshStandardMaterial({ color: 0xfef08a, emissive: 0xfde047, emissiveIntensity: 1.2 })
        );
        bulb.position.set(side * 4.4, 4.65, 2.5);
        chunk.add(pole, bulb);
      }
    }

    // Overhead Subway Arch every 4th chunk
    if (i % 4 === 0) {
      const arch = new THREE.Mesh(
        new THREE.BoxGeometry(11.5, 0.55, 0.65),
        new THREE.MeshStandardMaterial({ color: 0x475569, metalness: 0.4 })
      );
      arch.position.set(0, 6.2, 0);
      chunk.add(arch);
    }

    scene.add(chunk);
    cityChunks.push(chunk);
  }

  // Fluffy Clouds in Sky
  const cloudMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.9 });
  for (let c = 0; c < 7; c++) {
    const cg = new THREE.Group();
    const s1 = new THREE.Mesh(new THREE.SphereGeometry(2.2, 10, 10), cloudMat);
    const s2 = new THREE.Mesh(new THREE.SphereGeometry(1.6, 10, 10), cloudMat);
    s2.position.set(1.8, -0.3, 0);
    const s3 = s2.clone();
    s3.position.set(-1.8, -0.3, 0);
    cg.add(s1, s2, s3);
    cg.position.set(-22 + c * 7.5, 13 + (c % 3) * 2.5, -55 - (c % 2) * 18);
    scene.add(cg);
  }

  // --- Players (1P or 2P!) ---
  const players = [
    createPlayerTracker(0, '#3b82f6', 'P1'),
    createPlayerTracker(1, '#ec4899', 'P2'),
  ];
  players[0].mesh = create3DRunnerMesh(0x3b82f6, 0xef4444, 0xf43f5e);
  players[1].mesh = create3DRunnerMesh(0xec4899, 0xfacc15, 0xa855f7);
  players[0].mesh.position.set(0, 0, 1.5);
  players[1].mesh.position.set(LANE_X[2], 0, 1.5);
  players[1].mesh.visible = false;
  scene.add(players[0].mesh, players[1].mesh);

  const bgm = new ArcadeBGM();

  // --- Game State ---
  const g = {
    level: 'tk',
    playerCount: 1, // 1 or 2
    phase: 'ready', // 'ready' | 'countdown' | 'playing' | 'gameover'
    countdownStart: 0,
    lastCountdownNum: 4,
    startHoldStart: null,
    restartHoldStart: null,

    lives: 5,
    maxLives: 5,
    distance: 0,
    bestDistance: Number(localStorage.getItem('smartcam_3d_best') || 0),
    totalCoins: 0,
    combo: 0,
    magnetUntil: 0,
    shieldUntil: 0,
    doubleUntil: 0,
    shakeUntil: 0,

    entities: [], // { kind, lane, mesh, resolved, announced, z }
    lastSpawn: 0,
    lastFrame: 0,
    lastVoiceAt: 0,
    lastCueText: '🙌 Angkat kedua tangan (atau klik MULAI) untuk mulai!',
    nextMilestone: 100,
    floats: [],
  };

  function clearEntities() {
    for (const e of g.entities) scene.remove(e.mesh);
    g.entities = [];
  }

  function setPlayerCount(count) {
    g.playerCount = count === 2 ? 2 : 1;
    players[1].mesh.visible = g.playerCount === 2;
    if (g.playerCount === 2) {
      players[0].lane = 0;
      players[0].smoothX = LANE_X[0];
      players[1].lane = 2;
      players[1].smoothX = LANE_X[2];
    } else {
      players[0].lane = 1;
      players[0].smoothX = LANE_X[1];
    }
    reset(g.level, false);
  }

  function setMuted(muted) {
    bgm.setMuted(muted);
  }

  function reset(level = g.level, autoStart = false) {
    g.level = level;
    const cfg = LEVEL_CFG[level] || LEVEL_CFG.tk;
    g.lives = cfg.lives;
    g.maxLives = cfg.lives;
    g.distance = 0;
    g.totalCoins = 0;
    g.combo = 0;
    g.magnetUntil = 0;
    g.shieldUntil = 0;
    g.doubleUntil = 0;
    g.startHoldStart = null;
    g.restartHoldStart = null;
    g.nextMilestone = 100;
    g.floats = [];
    clearEntities();
    bgm.stop();

    for (const p of players) {
      p.coins = 0;
      p.jumps = 0;
      p.ducks = 0;
      p.invulnUntil = 0;
      p.runSamples = [];
      p.runEnergy = 0;
      if (!autoStart) p.baseSamples = [];
    }

    if (autoStart) {
      beginCountdown(performance.now());
    } else {
      g.phase = 'ready';
      g.lastCueText = g.playerCount === 2
        ? '👥 Mode 2 Pemain! Berdiri berdampingan, lalu ANGKAT TANGAN atau klik MULAI!'
        : '🙌 Angkat kedua tangan (atau klik MULAI) untuk memulai Subway 3D!';
    }
  }

  function beginCountdown(now = performance.now()) {
    for (const p of players) {
      if (p.baseSamples.length >= 2) {
        p.baseShoulderY = p.baseSamples.reduce((s, m) => s + m.shoulderY, 0) / p.baseSamples.length;
        p.baseNoseY = p.baseSamples.reduce((s, m) => s + m.noseY, 0) / p.baseSamples.length;
      }
    }
    g.phase = 'countdown';
    g.countdownStart = now;
    g.lastCountdownNum = 4;
    g.startHoldStart = null;
    g.restartHoldStart = null;
    g.lastCueText = 'Bersiap... 3, 2, 1!';
  }

  function startNow() {
    if (g.phase === 'ready' || g.phase === 'gameover') {
      reset(g.level, true);
    }
  }

  function stopBGM() {
    bgm.stop();
  }

  function speakThrottled(text, minGapMs = 1500, now = performance.now()) {
    if (!callbacks.speak) return;
    if (now - g.lastVoiceAt < minGapMs) return;
    g.lastVoiceAt = now;
    callbacks.speak(text);
  }

  function addFloat(text, xNorm, yNorm, color = '#facc15') {
    g.floats.push({ text, x: xNorm, y: yNorm, color, life: 1.0 });
  }

  function updatePlayerFromPose(p, pose, now, isTwoPlayer) {
    if (!pose || !pose.landmarks || pose.landmarks.length < 25) {
      p.handsUp = false;
      p.runEnergy *= 0.92;
      return false;
    }
    const lms = pose.landmarks;
    const nose = lms[0];
    const lSh = lms[11];
    const rSh = lms[12];
    const lWr = lms[15];
    const rWr = lms[16];

    const shoulderY = (lSh[1] + rSh[1]) / 2;
    const centerX = (lSh[0] + rSh[0]) / 2;
    const noseY = nose[1];

    p.smoothCenterX = p.smoothCenterX * 0.60 + centerX * 0.40;

    // Map horizontal position to 3 lanes (full frame for 1P, half-frame zone for 2P!)
    let relX = p.smoothCenterX;
    if (isTwoPlayer) {
      relX = p.id === 0
        ? Math.max(0, Math.min(1, p.smoothCenterX / 0.52))
        : Math.max(0, Math.min(1, (p.smoothCenterX - 0.48) / 0.52));
    }
    if (relX < 0.36) p.lane = 0;
    else if (relX > 0.64) p.lane = 2;
    else p.lane = 1;

    const leftUp = lWr && lWr[1] < shoulderY - 0.04;
    const rightUp = rWr && rWr[1] < shoulderY - 0.04;
    p.handsUp = Boolean(leftUp && rightUp);

    if (g.phase === 'ready' && !p.handsUp) {
      p.baseSamples.push({ shoulderY, noseY });
      if (p.baseSamples.length > 25) p.baseSamples.shift();
    }

    p.runSamples.push({ y: shoulderY, t: now });
    while (p.runSamples.length > 0 && now - p.runSamples[0].t > 850) p.runSamples.shift();
    if (p.runSamples.length >= 4) {
      let td = 0;
      for (let i = 1; i < p.runSamples.length; i++) td += Math.abs(p.runSamples[i].y - p.runSamples[i - 1].y);
      p.runEnergy = p.runEnergy * 0.8 + Math.min(100, Math.max(0, (td - 0.03) * 420)) * 0.2;
    }

    const rawJump = shoulderY < p.baseShoulderY - 0.070 || noseY < p.baseNoseY - 0.080;
    if (rawJump) p.jumpHoldUntil = now + 420;
    p.isJumping = now < p.jumpHoldUntil;
    p.isDucking = !p.isJumping && (noseY > p.baseNoseY + 0.11 || shoulderY > p.baseShoulderY + 0.095);

    if (g.phase === 'playing') {
      if (p.isJumping && !p.wasJumping) {
        p.jumps += 1;
        if (callbacks.onJump) callbacks.onJump();
      }
      if (p.isDucking && !p.wasDucking) p.ducks += 1;
    }
    p.wasJumping = p.isJumping;
    p.wasDucking = p.isDucking;
    return true;
  }

  function spawnWave(now) {
    const zStart = -88;
    const roll = Math.random();

    if (roll < 0.14) {
      const pKinds = ['magnet', 'shield', 'boost'];
      const kind = pKinds[Math.floor(Math.random() * pKinds.length)];
      const lane = Math.floor(Math.random() * 3);
      const mesh = createPowerUpMesh(kind);
      mesh.position.set(LANE_X[lane], 1.25, zStart);
      scene.add(mesh);
      g.entities.push({ kind, lane, mesh, z: zStart, resolved: false, announced: false });
      return;
    }

    if (roll < 0.38) {
      const lane = Math.floor(Math.random() * 3);
      for (let k = 0; k < 4; k++) {
        const mesh = createCoinMesh();
        const cz = zStart - k * 3.4;
        mesh.position.set(LANE_X[lane], 1.0, cz);
        scene.add(mesh);
        g.entities.push({ kind: 'coin', lane, mesh, z: cz, resolved: false, announced: true });
      }
      return;
    }

    const obsRoll = Math.random();
    const kind = obsRoll < 0.35 ? 'barrier' : obsRoll < 0.67 ? 'highgate' : 'train';
    const lane = Math.floor(Math.random() * 3);
    const mesh = kind === 'train' ? createTrainMesh() : kind === 'barrier' ? createBarrierMesh() : createHighGateMesh();
    mesh.position.set(LANE_X[lane], 0, zStart);
    scene.add(mesh);
    g.entities.push({ kind, lane, mesh, z: zStart, resolved: false, announced: false });

    // Add bonus coin trail in an adjacent safe lane
    const safeLane = (lane + 1 + Math.floor(Math.random() * 2)) % 3;
    for (let k = 0; k < 2; k++) {
      const cMesh = createCoinMesh();
      const cz = zStart - k * 3.4;
      cMesh.position.set(LANE_X[safeLane], 1.0, cz);
      scene.add(cMesh);
      g.entities.push({ kind: 'coin', lane: safeLane, mesh: cMesh, z: cz, resolved: false, announced: true });
    }
  }

  function handleHit(p, now, msg) {
    if (now < g.shieldUntil) {
      g.shieldUntil = 0;
      p.invulnUntil = now + 900;
      addFloat('🛡️ PERISAI MENAHAN!', 0.5, 0.45, '#22d3ee');
      speakThrottled('Untung ada perisai!', 1000, now);
      if (callbacks.onJump) callbacks.onJump();
      return;
    }
    g.lives = Math.max(0, g.lives - 1);
    g.combo = 0;
    p.invulnUntil = now + 1400;
    g.shakeUntil = now + 300;
    g.lastCueText = `💥 ${msg}`;
    addFloat(`💥 ${p.label} -1 ❤️`, 0.5, 0.45, '#f87171');
    if (callbacks.onHit) callbacks.onHit();
    speakThrottled(msg, 1200, now);

    if (g.lives <= 0) {
      g.phase = 'gameover';
      bgm.stop();
      const dm = Math.round(g.distance);
      if (dm > g.bestDistance) {
        g.bestDistance = dm;
        try { localStorage.setItem('smartcam_3d_best', String(dm)); } catch (_) {}
      }
      g.lastCueText = '🏆 Permainan Selesai! Angkat tangan atau klik MULAI!';
      speakThrottled(`Hebat sekali! Kalian berlari ${dm} meter dan mendapat ${g.totalCoins} koin!`, 300, now);
    }
  }

  function update(posesList, now) {
    const dt = g.lastFrame ? Math.min(0.06, (now - g.lastFrame) / 1000) : 0.016;
    g.lastFrame = now;

    const poses = Array.isArray(posesList) ? posesList : [];
    const activePlayers = g.playerCount === 2 ? players : [players[0]];
    const is2P = g.playerCount === 2;

    let anyPose = false;
    let anyHandsUp = false;
    if (is2P) {
      const p0ok = updatePlayerFromPose(players[0], poses[0] || null, now, true);
      const p1ok = updatePlayerFromPose(players[1], poses[1] || null, now, true);
      anyPose = p0ok || p1ok;
      anyHandsUp = players[0].handsUp || players[1].handsUp;
    } else {
      anyPose = updatePlayerFromPose(players[0], poses[0] || null, now, false);
      anyHandsUp = players[0].handsUp;
    }

    // Animate 3D player meshes
    const running = g.phase === 'playing';
    for (const p of activePlayers) {
      const targetX = LANE_X[p.lane] + (is2P && players[0].lane === players[1].lane ? (p.id === 0 ? -0.45 : 0.45) : 0);
      p.smoothX += (targetX - p.smoothX) * Math.min(1, dt * 13);
      const targetY = p.isJumping ? 2.05 : 0;
      p.jumpY += (targetY - p.jumpY) * Math.min(1, dt * 16);

      p.mesh.position.x = p.smoothX;
      p.mesh.position.y = p.jumpY;
      p.mesh.scale.y += ((p.isDucking ? 0.52 : 1.0) - p.mesh.scale.y) * Math.min(1, dt * 16);

      const { leftLeg, rightLeg, leftArm, rightArm, cape, shieldGroup } = p.mesh.userData;
      const swing = running ? Math.sin(now / (p.runEnergy > 38 ? 60 : 95) + p.id) * 0.75 : 0;
      leftLeg.rotation.x = swing;
      rightLeg.rotation.x = -swing;
      if (p.handsUp) {
        leftArm.rotation.x = Math.PI;
        rightArm.rotation.x = Math.PI;
      } else {
        leftArm.rotation.x = -swing * 0.85;
        rightArm.rotation.x = swing * 0.85;
      }
      cape.rotation.x = 0.25 + Math.sin(now / 90) * 0.14;
      shieldGroup.visible = now < g.shieldUntil;
      p.mesh.visible = !(now < p.invulnUntil && Math.floor(now / 100) % 2 === 0);
    }

    for (let i = g.floats.length - 1; i >= 0; i--) {
      g.floats[i].y -= dt * 0.16;
      g.floats[i].life -= dt * 1.15;
      if (g.floats[i].life <= 0) g.floats.splice(i, 1);
    }

    // Scroll world scenery
    const cfg = LEVEL_CFG[g.level] || LEVEL_CFG.tk;
    const speedRamp = 1 + Math.min(0.45, g.distance / 500);
    const maxRunEnergy = Math.max(...activePlayers.map((p) => p.runEnergy));
    const turbo = maxRunEnergy > 38;
    const isDouble = now < g.doubleUntil || turbo;
    const worldSpeed = running ? cfg.speed * speedRamp * (turbo ? 1.2 : 1.0) : 4.0;
    bgm.turbo = turbo || now < g.doubleUntil;

    for (const t of ties) {
      t.position.z += worldSpeed * dt;
      if (t.position.z > 12) t.position.z -= 36 * 3.4;
    }
    for (const ch of cityChunks) {
      ch.position.z += worldSpeed * dt;
      if (ch.position.z > 14) ch.position.z -= 16 * 8.5;
    }

    // Camera gentle shake
    if (now < g.shakeUntil) {
      camera.position.x = (Math.random() - 0.5) * 0.45;
      camera.position.y = 4.6 + (Math.random() - 0.5) * 0.35;
    } else {
      camera.position.x += (0 - camera.position.x) * Math.min(1, dt * 8);
      camera.position.y += (4.6 - camera.position.y) * Math.min(1, dt * 8);
    }

    // Phase logic
    if (g.phase === 'ready') {
      if (anyPose && anyHandsUp) {
        if (!g.startHoldStart) g.startHoldStart = now;
        if (now - g.startHoldStart >= 900) beginCountdown(now);
      } else {
        g.startHoldStart = null;
      }
    } else if (g.phase === 'countdown') {
      const elapsed = (now - g.countdownStart) / 1000;
      const rem = Math.ceil(3 - elapsed);
      if (rem !== g.lastCountdownNum && rem >= 1) {
        g.lastCountdownNum = rem;
        if (callbacks.onBeep) callbacks.onBeep(rem);
      }
      if (elapsed >= 3.0) {
        g.phase = 'playing';
        g.lastSpawn = now - 400;
        bgm.start();
        if (callbacks.onGo) callbacks.onGo();
        speakThrottled('Mulai! Selamat berlari di kota subway!', 400, now);
      }
    } else if (g.phase === 'gameover') {
      if (anyPose && anyHandsUp) {
        if (!g.restartHoldStart) g.restartHoldStart = now;
        if (now - g.restartHoldStart >= 1000) startNow();
      } else {
        g.restartHoldStart = null;
      }
    } else if (g.phase === 'playing') {
      g.distance += dt * (turbo ? 12 : 7.5) * speedRamp;
      if (g.distance >= g.nextMilestone) {
        g.nextMilestone += 100;
        addFloat(`🚀 ${Math.round(g.distance)} METER!`, 0.5, 0.32, '#38bdf8');
        speakThrottled(`Hebat! Sudah ${Math.round(g.distance)} meter!`, 1200, now);
      }

      if ((now - g.lastSpawn) / 1000 >= cfg.spawnSec / speedRamp) {
        g.lastSpawn = now;
        spawnWave(now);
      }

      // Move & check collisions for all 3D entities
      for (let i = g.entities.length - 1; i >= 0; i--) {
        const e = g.entities[i];
        const entSpeed = e.kind === 'train' ? worldSpeed * 1.25 : worldSpeed;
        e.z += entSpeed * dt;
        e.mesh.position.z = e.z;

        if (e.kind === 'coin' || e.kind === 'magnet' || e.kind === 'shield' || e.kind === 'boost') {
          e.mesh.rotation.y += dt * 3.5;
        }

        // Magnet pull
        if (now < g.magnetUntil && e.kind === 'coin' && e.z > -22 && !e.resolved) {
          e.lane = players[0].lane;
          e.mesh.position.x += (LANE_X[e.lane] - e.mesh.position.x) * Math.min(1, dt * 10);
        }

        // Early voice cues
        if (!e.announced && e.z > -32 && activePlayers.some((p) => p.lane === e.lane)) {
          e.announced = true;
          if (e.kind === 'barrier') { g.lastCueText = '🦘 LOMPAT! Ada palang!'; speakThrottled('Lompat!', 1250, now); }
          else if (e.kind === 'highgate') { g.lastCueText = '🧎 MENUNDUK! Awas gerbang!'; speakThrottled('Menunduk!', 1250, now); }
          else if (e.kind === 'train') { g.lastCueText = '⬅️➡️ GESER! Ada kereta subway!'; speakThrottled('Geser samping!', 1250, now); }
        }

        // Collision check at player Z = 1.5
        const zMin = e.kind === 'train' ? -2.6 : 0.2;
        const zMax = e.kind === 'train' ? 5.2 : 2.8;
        if (!e.resolved && e.z >= zMin && e.z <= zMax) {
          for (const p of activePlayers) {
            if (p.lane !== e.lane) continue;
            if (e.kind === 'coin') {
              e.resolved = true;
              p.coins += 1;
              g.totalCoins += 1;
              g.combo += 1;
              const pts = isDouble ? 20 : 10;
              addFloat(isDouble ? `🪙 ${p.label} +20!` : `🪙 +10`, 0.5, 0.55, '#facc15');
              if (callbacks.onScore) callbacks.onScore(pts);
              break;
            } else if (e.kind === 'magnet') {
              e.resolved = true;
              g.magnetUntil = now + 7500;
              addFloat('🧲 MAGNET KOIN!', 0.5, 0.45, '#38bdf8');
              speakThrottled('Magnet koin aktif!', 800, now);
              if (callbacks.onScore) callbacks.onScore(15);
              break;
            } else if (e.kind === 'shield') {
              e.resolved = true;
              g.shieldUntil = now + 8500;
              addFloat('🛡️ HOVERBOARD PERISAI!', 0.5, 0.45, '#22d3ee');
              speakThrottled('Hoverboard perisai aktif!', 800, now);
              if (callbacks.onScore) callbacks.onScore(15);
              break;
            } else if (e.kind === 'boost') {
              e.resolved = true;
              g.doubleUntil = now + 7500;
              addFloat('⚡ 2× BINTANG!', 0.5, 0.45, '#facc15');
              speakThrottled('Bonus dua kali lipat aktif!', 800, now);
              if (callbacks.onScore) callbacks.onScore(15);
              break;
            } else if (e.kind === 'barrier') {
              if (p.isJumping) {
                e.resolved = true;
                g.combo += 1;
                addFloat(`🦘 ${p.label} LOMPAT! +10`, 0.5, 0.48, '#34d399');
                if (callbacks.onScore) callbacks.onScore(10);
              } else if (now > p.invulnUntil) {
                e.resolved = true;
                handleHit(p, now, 'Aduh kena palang! Coba lompat ya!');
              }
              break;
            } else if (e.kind === 'highgate') {
              if (p.isDucking) {
                e.resolved = true;
                g.combo += 1;
                addFloat(`🧎 ${p.label} MENUNDUK! +10`, 0.5, 0.48, '#34d399');
                if (callbacks.onScore) callbacks.onScore(10);
              } else if (now > p.invulnUntil) {
                e.resolved = true;
                handleHit(p, now, 'Awas gerbang laser! Coba menunduk ya!');
              }
              break;
            } else if (e.kind === 'train') {
              if (now > p.invulnUntil) {
                e.resolved = true;
                handleHit(p, now, 'Awas kereta subway! Geser jalur ya!');
              }
              break;
            }
          }
        }

        if (e.z > 12 || (e.resolved && ['coin', 'magnet', 'shield', 'boost'].includes(e.kind))) {
          scene.remove(e.mesh);
          g.entities.splice(i, 1);
        }
      }
    }

    return getHudState(now);
  }

  function render(hudCtx, W, H, now) {
    // Resize 3D WebGL renderer to match stage
    if (canvas3d.width !== W || canvas3d.height !== H) {
      renderer.setSize(W, H, false);
      camera.aspect = W / Math.max(H, 1);
      camera.updateProjectionMatrix();
    }
    renderer.render(scene, camera);

    // Draw crisp 2D Arcade HUD on top of 3D world
    if (!hudCtx) return;
    hudCtx.clearRect(0, 0, W, H);

    // Top-left Arcade Scoreboard
    const hearts = '❤️'.repeat(g.lives) + '🤍'.repeat(Math.max(0, g.maxLives - g.lives));
    hudCtx.fillStyle = 'rgba(15, 23, 42, 0.78)';
    roundRect(hudCtx, 14, 14, g.playerCount === 2 ? 360 : 300, 42, 14);
    hudCtx.fill();
    hudCtx.font = '700 17px Fredoka, sans-serif';
    hudCtx.fillStyle = '#ffffff';
    const scoreLine = g.playerCount === 2
      ? `${hearts}  ${Math.round(g.distance)}m  🔵${players[0].coins} 🟣${players[1].coins}`
      : `${hearts}  ${Math.round(g.distance)}m  🪙${g.totalCoins}`;
    hudCtx.fillText(scoreLine, 26, 41);

    // Active Power-up badges
    let py = 64;
    const pows = [];
    if (g.combo >= 3) pows.push(`🔥 Combo ×${g.combo}`);
    if (now < g.magnetUntil) pows.push(`🧲 Magnet ${Math.ceil((g.magnetUntil - now) / 1000)}s`);
    if (now < g.shieldUntil) pows.push(`🛡️ Perisai ${Math.ceil((g.shieldUntil - now) / 1000)}s`);
    if (now < g.doubleUntil) pows.push(`⚡ 2× Skor ${Math.ceil((g.doubleUntil - now) / 1000)}s`);
    for (const b of pows) {
      hudCtx.fillStyle = b.startsWith('🔥') ? 'rgba(234,88,12,0.9)' : 'rgba(14,165,233,0.9)';
      roundRect(hudCtx, 14, py, 155, 28, 10);
      hudCtx.fill();
      hudCtx.fillStyle = '#ffffff';
      hudCtx.font = '700 13px Nunito, sans-serif';
      hudCtx.fillText(b, 24, py + 19);
      py += 34;
    }

    // Top-right Mode & Stance Badge
    const stanceTxt = g.playerCount === 2 ? `👥 2P • ${getStance(players[0])}` : getStance(players[0]);
    hudCtx.font = '700 16px Fredoka, sans-serif';
    const sw = hudCtx.measureText(stanceTxt).width + 26;
    hudCtx.fillStyle = 'rgba(79, 70, 229, 0.90)';
    roundRect(hudCtx, W - sw - 14, 14, sw, 42, 14);
    hudCtx.fill();
    hudCtx.fillStyle = '#ffffff';
    hudCtx.fillText(stanceTxt, W - sw - 1, 41);

    // Floating Popups
    for (const fl of g.floats) {
      hudCtx.save();
      hudCtx.globalAlpha = Math.max(0, fl.life);
      hudCtx.font = '700 24px Fredoka, sans-serif';
      hudCtx.textAlign = 'center';
      hudCtx.strokeStyle = 'rgba(15, 23, 42, 0.85)';
      hudCtx.lineWidth = 4;
      hudCtx.strokeText(fl.text, fl.x * W, fl.y * H);
      hudCtx.fillStyle = fl.color;
      hudCtx.fillText(fl.text, fl.x * W, fl.y * H);
      hudCtx.restore();
    }

    // READY Lobby Banner
    if (g.phase === 'ready') {
      const prog = g.startHoldStart ? Math.min(1, (now - g.startHoldStart) / 900) : 0;
      hudCtx.fillStyle = 'rgba(15, 23, 42, 0.82)';
      roundRect(hudCtx, W * 0.16, H * 0.28, W * 0.68, H * 0.36, 22);
      hudCtx.fill();
      hudCtx.strokeStyle = prog > 0 ? '#34d399' : '#facc15';
      hudCtx.lineWidth = 4;
      hudCtx.stroke();

      hudCtx.textAlign = 'center';
      hudCtx.fillStyle = '#facc15';
      hudCtx.font = '700 30px Fredoka, sans-serif';
      hudCtx.fillText(g.playerCount === 2 ? '🏙️ SUBWAY 3D — 2 PEMAIN!' : '🏙️ SUBWAY 3D ARCADE!', W * 0.5, H * 0.38);
      hudCtx.fillStyle = '#ffffff';
      hudCtx.font = '700 20px Fredoka, sans-serif';
      hudCtx.fillText('🙌 ANGKAT KEDUA TANGAN UNTUK MULAI!', W * 0.5, H * 0.47);
      hudCtx.fillStyle = '#cbd5e1';
      hudCtx.font = '600 14px Nunito, sans-serif';
      hudCtx.fillText('Atau klik tombol "▶️ Mulai Main" • Kamera kamu tampil di pojok kiri bawah', W * 0.5, H * 0.54);

      const bw = W * 0.46;
      hudCtx.fillStyle = 'rgba(255,255,255,0.2)';
      roundRect(hudCtx, W * 0.27, H * 0.58, bw, 12, 6);
      hudCtx.fill();
      if (prog > 0) {
        hudCtx.fillStyle = '#34d399';
        roundRect(hudCtx, W * 0.27, H * 0.58, Math.max(12, bw * prog), 12, 6);
        hudCtx.fill();
      }
      hudCtx.textAlign = 'start';
    }

    // 3-2-1 Countdown
    if (g.phase === 'countdown') {
      const elapsed = (now - g.countdownStart) / 1000;
      const num = Math.max(1, Math.ceil(3 - elapsed));
      const pop = 1.35 - (elapsed % 1) * 0.35;
      hudCtx.save();
      hudCtx.translate(W * 0.5, H * 0.48);
      hudCtx.scale(pop, pop);
      hudCtx.textAlign = 'center';
      hudCtx.textBaseline = 'middle';
      hudCtx.font = '700 120px Fredoka, sans-serif';
      hudCtx.strokeStyle = 'rgba(15,23,42,0.85)';
      hudCtx.lineWidth = 12;
      hudCtx.strokeText(String(num), 0, 0);
      hudCtx.fillStyle = num === 1 ? '#34d399' : '#facc15';
      hudCtx.fillText(String(num), 0, 0);
      hudCtx.restore();
    }

    // Game Over
    if (g.phase === 'gameover') {
      hudCtx.fillStyle = 'rgba(15, 23, 42, 0.86)';
      roundRect(hudCtx, W * 0.14, H * 0.24, W * 0.72, H * 0.46, 22);
      hudCtx.fill();
      hudCtx.strokeStyle = '#facc15';
      hudCtx.lineWidth = 4;
      hudCtx.stroke();
      hudCtx.textAlign = 'center';
      hudCtx.fillStyle = '#facc15';
      hudCtx.font = '700 32px Fredoka, sans-serif';
      hudCtx.fillText('🏆 Keren Banget!', W * 0.5, H * 0.35);
      hudCtx.fillStyle = '#ffffff';
      hudCtx.font = '700 20px Nunito, sans-serif';
      hudCtx.fillText(`🏃 ${Math.round(g.distance)}m (Rekor: ${g.bestDistance}m)  •  🪙 ${g.totalCoins} Koin`, W * 0.5, H * 0.46);
      if (g.playerCount === 2) {
        hudCtx.fillStyle = '#93c5fd';
        hudCtx.font = '700 18px Nunito, sans-serif';
        hudCtx.fillText(`🔵 P1: ${players[0].coins} Koin  •  🟣 P2: ${players[1].coins} Koin`, W * 0.5, H * 0.54);
      }
      hudCtx.fillStyle = '#34d399';
      hudCtx.font = '700 17px Nunito, sans-serif';
      hudCtx.fillText('🙌 Angkat Tangan (atau klik Mulai Main) untuk Main Lagi!', W * 0.5, H * 0.63);
      hudCtx.textAlign = 'start';
    }
  }

  function getStance(p) {
    if (g.phase === 'ready') return '🙌 Siap Mulai!';
    if (g.phase === 'countdown') return '⏱️ Bersiap...';
    if (g.phase === 'gameover') return '🏁 Selesai!';
    if (p.isJumping) return '🦘 LOMPAT!';
    if (p.isDucking) return '🧎 MENUNDUK!';
    if (p.handsUp) return '🙌 ANGKAT TANGAN!';
    return p.lane === 0 ? '⬅️ Kiri' : p.lane === 2 ? '➡️ Kanan' : '🏃 Tengah';
  }

  function getHudState(now = performance.now()) {
    return {
      phase: g.phase,
      distance: Math.round(g.distance),
      coins: g.totalCoins,
      jumps: players[0].jumps + (g.playerCount === 2 ? players[1].jumps : 0),
      runEnergy: Math.round(Math.max(players[0].runEnergy, g.playerCount === 2 ? players[1].runEnergy : 0)),
      stance: getStance(players[0]),
      cue: g.lastCueText,
      startPct: g.startHoldStart ? Math.min(100, ((now - g.startHoldStart) / 900) * 100) : 0,
      restartPct: g.restartHoldStart ? Math.min(100, ((now - g.restartHoldStart) / 1000) * 100) : 0,
      playerCount: g.playerCount,
    };
  }

  function roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r);
    ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();
  }

  reset('tk', false);
  return { reset, startNow, setPlayerCount, setMuted, stopBGM, update, render, getHudState };
}
