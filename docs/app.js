/* SmartCam Kids — Pure Web Version (100% Client-Side MediaPipe HandLandmarker + ObjectDetector) */
import {
  FilesetResolver,
  HandLandmarker,
  ObjectDetector,
  PoseLandmarker,
} from 'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/vision_bundle.mjs';
import { createArcade3D } from './arcade3d.js';

const HAND_CONNECTIONS = [
  [0, 1], [1, 2], [2, 3], [3, 4],
  [0, 5], [5, 6], [6, 7], [7, 8],
  [5, 9], [9, 10], [10, 11], [11, 12],
  [9, 13], [13, 14], [14, 15], [15, 16],
  [13, 17], [17, 18], [18, 19], [19, 20],
  [0, 17],
];

const BALLOON_COLORS = ['#ef4444', '#3b82f6', '#10b981', '#f59e0b', '#a855f7', '#ec4899'];

const SUBJECT_MODES = {
  math: [
    { id: 'fingers', emoji: '🖐️', label: 'Jawab Jari' },
    { id: 'objects', emoji: '📦', label: 'Hitung Benda' },
    { id: 'airtouch', emoji: '🎈', label: 'Balon Air-Touch' },
    { id: 'explore', emoji: '🔍', label: 'Eksplorasi AI' },
  ],
  id: [
    { id: 'id_balloons', emoji: '🎈', label: 'Balon Huruf & Kata' },
    { id: 'id_fingers', emoji: '🖐️', label: 'Hitung Suku Kata' },
    { id: 'id_objects', emoji: '📦', label: 'Benda & Huruf' },
    { id: 'id_trace', emoji: '✍️', label: 'Tulis di Udara' },
  ],
  move: [
    { id: 'move_runner', emoji: '🏙️', label: 'Subway 3D Arcade' },
  ],
};

// Indonesian COCO object translations (same as backend/objects_id.py)
const COCO_ID_MAP = {
  bottle: ['Botol', '🍼'],
  cup: ['Gelas', '☕'],
  'wine glass': ['Gelas', '🥛'],
  book: ['Buku', '📘'],
  apple: ['Apel', '🍎'],
  banana: ['Pisang', '🍌'],
  orange: ['Jeruk', '🍊'],
  'cell phone': ['HP', '📱'],
  scissors: ['Gunting', '✂️'],
  spoon: ['Sendok', '🥄'],
  fork: ['Garpu', '🍴'],
  knife: ['Pisau', '🔪'],
  bowl: ['Mangkuk', '🥣'],
  'teddy bear': ['Boneka', '🧸'],
  'sports ball': ['Bola', '⚽'],
  backpack: ['Tas', '🎒'],
  handbag: ['Tas', '👜'],
  remote: ['Remot', '📺'],
  mouse: ['Mouse', '🖱️'],
  keyboard: ['Keyboard', '⌨️'],
  laptop: ['Laptop', '💻'],
  clock: ['Jam', '⏰'],
  toothbrush: ['Sikat Gigi', '🪥'],
  'potted plant': ['Tanaman', '🪴'],
  vase: ['Vas', '🏺'],
  umbrella: ['Payung', '☂️'],
  chair: ['Kursi', '🪑'],
  donut: ['Donat', '🍩'],
  cake: ['Kue', '🍰'],
  carrot: ['Wortel', '🥕'],
  broccoli: ['Brokoli', '🥦'],
  pizza: ['Pizza', '🍕'],
  sandwich: ['Roti', '🥪'],
  'hot dog': ['Hot Dog', '🌭'],
  cat: ['Kucing', '🐱'],
  dog: ['Anjing', '🐶'],
  bird: ['Burung', '🐦'],
  bicycle: ['Sepeda', '🚲'],
  car: ['Mobil', '🚗'],
  suitcase: ['Koper', '🧳'],
  tie: ['Dasi', '👔'],
};

const IGNORED_CLASSES = new Set([
  'person', 'bed', 'dining table', 'couch', 'tv',
  'toilet', 'sink', 'refrigerator', 'oven', 'microwave',
]);

function translateObject(classEn) {
  const key = (classEn || '').toLowerCase().trim();
  if (COCO_ID_MAP[key]) return COCO_ID_MAP[key];
  return [key ? key.charAt(0).toUpperCase() + key.slice(1) : 'Benda', '📦'];
}

// --- Question Banks (loaded from ./questions.js, >= 50 questions per section) ---
const Q = window.SMARTCAM_QUESTIONS;
const deckBags = {};

function drawFromDeck(deckKey, items) {
  let bag = deckBags[deckKey];
  if (!bag || bag.queue.length === 0) {
    bag = {
      queue: [...items].sort(() => Math.random() - 0.5),
      total: items.length,
      seen: 0,
    };
    deckBags[deckKey] = bag;
  }
  const item = bag.queue.pop();
  bag.seen += 1;
  return { item, index: bag.seen, total: bag.total };
}

// --- Client-Side MediaPipe Models ---
let handLandmarker = null;
let objectDetector = null;
let poseLandmarker = null;
let modelsLoading = false;
let lastVideoTime = -1;
let lastInferTime = 0;

async function ensureModelsLoaded() {
  if (handLandmarker && objectDetector && poseLandmarker) return;
  if (modelsLoading) return;
  modelsLoading = true;
  statusBadge.textContent = '🟡 Memuat AI Browser...';
  statusBadge.className = 'status-badge';

  const vision = await FilesetResolver.forVisionTasks(
    'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/wasm'
  );

  const [hl, od, pl] = await Promise.all([
    HandLandmarker.createFromOptions(vision, {
      baseOptions: {
        modelAssetPath:
          'https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task',
        delegate: 'GPU',
      },
      runningMode: 'VIDEO',
      numHands: 2,
      minHandDetectionConfidence: 0.5,
      minHandPresenceConfidence: 0.5,
      minTrackingConfidence: 0.5,
    }),
    ObjectDetector.createFromOptions(vision, {
      baseOptions: {
        modelAssetPath:
          'https://storage.googleapis.com/mediapipe-models/object_detector/efficientdet_lite0/float16/1/efficientdet_lite0.tflite',
        delegate: 'GPU',
      },
      runningMode: 'VIDEO',
      scoreThreshold: 0.36,
      maxResults: 8,
    }),
    PoseLandmarker.createFromOptions(vision, {
      baseOptions: {
        modelAssetPath:
          'https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_lite/float16/1/pose_landmarker_lite.task',
        delegate: 'GPU',
      },
      runningMode: 'VIDEO',
      numPoses: 2,
      minPoseDetectionConfidence: 0.45,
      minPosePresenceConfidence: 0.45,
      minTrackingConfidence: 0.45,
    }),
  ]);

  handLandmarker = hl;
  objectDetector = od;
  poseLandmarker = pl;
  modelsLoading = false;
  statusBadge.textContent = '🟢 AI Browser Siap';
  statusBadge.className = 'status-badge status-live';
}

// --- Geometry Helpers for Accurate Finger Counting ---
function dist(a, b) {
  return Math.hypot(a[0] - b[0], a[1] - b[1]);
}

function angleDeg(a, b, c) {
  const ba = [a[0] - b[0], a[1] - b[1]];
  const bc = [c[0] - b[0], c[1] - b[1]];
  const nba = Math.hypot(ba[0], ba[1]);
  const nbc = Math.hypot(bc[0], bc[1]);
  if (nba < 1e-6 || nbc < 1e-6) return 0;
  const cosVal = Math.max(-1, Math.min(1, (ba[0] * bc[0] + ba[1] * bc[1]) / (nba * nbc)));
  return (Math.acos(cosVal) * 180) / Math.PI;
}

function analyzeHand(landmarks, label) {
  // Mirror x so coordinates match CSS-mirrored video
  const pts = landmarks.map((lm) => [1.0 - lm.x, lm.y]);
  const wrist = pts[0];
  const handSize = Math.max(dist(wrist, pts[9]), 1e-4);

  const thumbUp =
    dist(pts[4], pts[17]) > dist(pts[3], pts[17]) * 1.07 &&
    dist(pts[4], pts[5]) > handSize * 0.36 &&
    angleDeg(pts[2], pts[3], pts[4]) > 135;

  const triples = [
    [8, 6, 5],
    [12, 10, 9],
    [16, 14, 13],
    [20, 18, 17],
  ];

  const fingerStates = [Boolean(thumbUp)];
  for (const [tipI, pipI, mcpI] of triples) {
    const tipDist = dist(pts[tipI], wrist);
    const pipDist = dist(pts[pipI], wrist);
    const mcpDist = dist(pts[mcpI], wrist);
    const straight = angleDeg(pts[mcpI], pts[pipI], pts[tipI]);
    fingerStates.push(tipDist > pipDist * 1.09 && tipDist > mcpDist * 1.18 && straight > 130);
  }

  const pinching = dist(pts[4], pts[8]) / handSize < 0.30;

  return {
    label,
    fingers: fingerStates.filter(Boolean).length,
    finger_states: fingerStates,
    index_tip: pts[8],
    thumb_tip: pts[4],
    pinching,
    landmarks: pts,
  };
}

function runClientVision(nowMs) {
  if (!state.running || !handLandmarker || video.readyState < 2) return;
  // Throttle to ~20 fps for smooth battery-friendly performance
  if (nowMs - lastInferTime < 48) return;
  if (video.currentTime === lastVideoTime) return;

  lastVideoTime = video.currentTime;
  lastInferTime = nowMs;

  const t0 = performance.now();
  const handsOut = [];
  let totalFingers = 0;
  let poseOut = null;
  let posesOut = [];

  const isPoseMode = state.mode === 'move_runner';

  if (isPoseMode && poseLandmarker) {
    try {
      const poseRes = poseLandmarker.detectForVideo(video, nowMs);
      if (poseRes && poseRes.landmarks && poseRes.landmarks.length > 0) {
        posesOut = poseRes.landmarks.map((lmList) => {
          const lms = lmList.map((lm) => [1.0 - lm.x, lm.y, lm.visibility ?? 1.0]);
          const cx = lms.length > 12 ? (lms[11][0] + lms[12][0]) / 2 : 0.5;
          return { landmarks: lms, center_x: cx };
        });
        posesOut.sort((a, b) => a.center_x - b.center_x);
        poseOut = posesOut[0] || null;
      }
    } catch (_) {}
  }

  if (!isPoseMode) {
    try {
      const handRes = handLandmarker.detectForVideo(video, nowMs);
      if (handRes && handRes.landmarks) {
        handRes.landmarks.forEach((lmList, idx) => {
          const label =
            handRes.handedness && handRes.handedness[idx] && handRes.handedness[idx][0]
              ? handRes.handedness[idx][0].categoryName
              : 'Hand';
          const analyzed = analyzeHand(lmList, label);
          handsOut.push(analyzed);
          totalFingers += analyzed.fingers;
        });
      }
    } catch (_) {}
  }

  const objectsOut = [];
  const objectCounts = {};
  const needObjects =
    state.mode === 'objects' || state.mode === 'explore' || state.mode === 'id_objects';

  if (needObjects && objectDetector) {
    try {
      const objRes = objectDetector.detectForVideo(video, nowMs);
      const vw = video.videoWidth || 640;
      const vh = video.videoHeight || 480;
      if (objRes && objRes.detections) {
        for (const det of objRes.detections) {
          const cat = det.categories && det.categories[0];
          if (!cat) continue;
          const classEn = (cat.categoryName || '').toLowerCase();
          if (IGNORED_CLASSES.has(classEn)) continue;

          const bb = det.boundingBox;
          // Mirror x1, x2 to match mirrored video
          const x1 = Math.max(0, 1.0 - (bb.originX + bb.width) / vw);
          const x2 = Math.min(1, 1.0 - bb.originX / vw);
          const y1 = Math.max(0, bb.originY / vh);
          const y2 = Math.min(1, (bb.originY + bb.height) / vh);

          const [labelId, emoji] = translateObject(classEn);
          objectsOut.push({
            class_en: classEn,
            class_id: labelId,
            emoji,
            conf: Math.round((cat.score || 0) * 100) / 100,
            bbox: [x1, y1, x2, y2],
          });
          objectCounts[labelId] = (objectCounts[labelId] || 0) + 1;
        }
      }
    } catch (_) {}
  }

  const latency = Math.round(performance.now() - t0);
  state.lastVision = {
    hands: handsOut,
    total_fingers: totalFingers,
    objects: objectsOut,
    object_counts: objectCounts,
    total_objects: objectsOut.length,
    pose: poseOut,
    poses: posesOut,
    latency_ms: latency,
  };
  statusBadge.textContent = `🟢 AI Browser • ${latency}ms`;
  updateTelemetryUI();
}

// --- App State ---
const state = {
  subject: 'math',
  mode: 'fingers',
  level: 'tk',
  score: 0,
  streak: 0,
  soundOn: true,
  running: false,
  stream: null,
  lastVision: {
    hands: [],
    total_fingers: 0,
    objects: [],
    object_counts: {},
    total_objects: 0,
    latency_ms: 0,
  },
  question: null,
  holdStart: null,
  holdDurationMs: 1150,
  celebratingUntil: 0,
  balloons: [],
  hoveredBalloonId: null,
  balloonHoverStart: null,
  traceCheckpoints: [],
  traceTrail: [],
  confetti: [],
};

// DOM refs
const video = document.getElementById('webcam');
const overlay = document.getElementById('overlay');
const ctx = overlay.getContext('2d');

const brandIcon = document.getElementById('brandIcon');
const modeTabsEl = document.getElementById('modeTabs');
const startOverlay = document.getElementById('startOverlay');
const startCamBtn = document.getElementById('startCamBtn');
const cameraWrap = document.getElementById('cameraWrap');
const arcade3dCanvas = document.getElementById('arcade3dCanvas');
const arcadeHudCanvas = document.getElementById('arcadeHudCanvas');
const arcadeHudCtx = arcadeHudCanvas ? arcadeHudCanvas.getContext('2d') : null;
const stopCamBtn = document.getElementById('stopCamBtn');
const clearTraceBtn = document.getElementById('clearTraceBtn');
const recalibBtn = document.getElementById('recalibBtn');
const runnerStartBtn = document.getElementById('runnerStartBtn');
const playerToggleBtn = document.getElementById('playerToggleBtn');
const fullscreenBtn = document.getElementById('fullscreenBtn');
const fsQuestion = document.getElementById('fsQuestion');
const fsActionBtn = document.getElementById('fsActionBtn');
const fsExitBtn = document.getElementById('fsExitBtn');
const camError = document.getElementById('camError');
const statusBadge = document.getElementById('statusBadge');
const feedbackBanner = document.getElementById('feedbackBanner');

const scoreVal = document.getElementById('scoreVal');
const streakVal = document.getElementById('streakVal');
const soundToggle = document.getElementById('soundToggle');

const modeLabel = document.getElementById('modeLabel');
const questionVisual = document.getElementById('questionVisual');
const questionText = document.getElementById('questionText');
const questionHint = document.getElementById('questionHint');
const holdWrap = document.getElementById('holdWrap');
const holdStatus = document.getElementById('holdStatus');
const holdPct = document.getElementById('holdPct');
const holdBar = document.getElementById('holdBar');
const tipText = document.getElementById('tipText');

const fingerCountEl = document.getElementById('fingerCount');
const objectCountEl = document.getElementById('objectCount');
const detectedChips = document.getElementById('detectedChips');
const hybridBar = document.getElementById('hybridBar');
const hybObj = document.getElementById('hybObj');
const hybFin = document.getElementById('hybFin');
const hybTotal = document.getElementById('hybTotal');

const speakBtn = document.getElementById('speakBtn');
const nextBtn = document.getElementById('nextBtn');

// --- Audio & Indonesian Speech ---
let audioCtx = null;
let speakTimer = null;

function ensureAudio() {
  if (!audioCtx) {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (AudioContextClass) audioCtx = new AudioContextClass();
  }
  if (audioCtx && audioCtx.state === 'suspended') audioCtx.resume();
}

function playTone(freq, duration = 0.14, type = 'sine', gainVal = 0.14, delay = 0) {
  if (!state.soundOn) return;
  ensureAudio();
  if (!audioCtx) return;
  const now = audioCtx.currentTime + delay;
  const osc = audioCtx.createOscillator();
  const gain = audioCtx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, now);
  gain.gain.setValueAtTime(gainVal, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
  osc.connect(gain);
  gain.connect(audioCtx.destination);
  osc.start(now);
  osc.stop(now + duration);
}

function playSuccessSound() {
  playTone(523.25, 0.12, 'triangle', 0.18, 0.0);
  playTone(659.25, 0.12, 'triangle', 0.18, 0.10);
  playTone(783.99, 0.14, 'triangle', 0.18, 0.20);
  playTone(1046.5, 0.28, 'triangle', 0.20, 0.30);
}

function playWrongSound() {
  playTone(260, 0.15, 'sawtooth', 0.10, 0.0);
  playTone(200, 0.22, 'sawtooth', 0.10, 0.13);
}

function playPopSound() {
  playTone(680, 0.08, 'sine', 0.16, 0.0);
}

function playCheckpointDing() {
  playTone(880, 0.07, 'sine', 0.10, 0.0);
}

function speakID(text) {
  if (!state.soundOn || !text || !('speechSynthesis' in window)) return;
  try {
    if (speakTimer) clearTimeout(speakTimer);
    window.speechSynthesis.cancel();
    speakTimer = setTimeout(() => {
      try {
        const utter = new SpeechSynthesisUtterance(text);
        utter.lang = 'id-ID';
        utter.rate = 0.96;
        utter.pitch = 1.12;
        const voices = window.speechSynthesis.getVoices() || [];
        const idVoice = voices.find((v) => v.lang && v.lang.toLowerCase().startsWith('id'));
        if (idVoice) utter.voice = idVoice;
        window.speechSynthesis.speak(utter);
      } catch (_) {}
    }, 80);
  } catch (_) {}
}

// --- Confetti ---
function spawnConfetti() {
  const colors = ['#f43f5e', '#f59e0b', '#10b981', '#3b82f6', '#a855f7', '#facc15'];
  for (let i = 0; i < 65; i++) {
    state.confetti.push({
      x: overlay.width * (0.2 + Math.random() * 0.6),
      y: overlay.height * 0.25,
      vx: (Math.random() - 0.5) * 11,
      vy: -Math.random() * 9 - 2,
      size: 6 + Math.random() * 7,
      color: colors[i % colors.length],
      rot: Math.random() * Math.PI * 2,
      vrot: (Math.random() - 0.5) * 0.25,
      life: 1.0,
    });
  }
}

// --- Helpers ---
function randInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}
function pickRandom(arr) {
  return arr[randInt(0, arr.length - 1)];
}
function shuffle(arr) {
  return [...arr].sort(() => Math.random() - 0.5);
}

function buildBalloons(options) {
  const shuffled = shuffle(options);
  const slots = [0.16, 0.39, 0.61, 0.84];
  return shuffled.map((val, idx) => ({
    id: idx,
    value: val,
    nx: slots[idx],
    ny: 0.28 + (idx % 2 === 0 ? 0.0 : 0.11),
    baseY: 0.28 + (idx % 2 === 0 ? 0.0 : 0.11),
    phase: idx * 1.4,
    color: BALLOON_COLORS[idx % BALLOON_COLORS.length],
    radiusNorm: 0.088,
    popped: false,
  }));
}

function renderModeTabs() {
  const modes = SUBJECT_MODES[state.subject];
  modeTabsEl.innerHTML = modes
    .map(
      (m) => `
      <button class="mode-tab ${state.mode === m.id ? 'active' : ''}" data-mode="${m.id}">
        <span class="tab-emoji">${m.emoji}</span>
        <span>${m.label}</span>
      </button>`
    )
    .join('');

  modeTabsEl.querySelectorAll('.mode-tab').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.mode = btn.dataset.mode;
      renderModeTabs();
      generateQuestion();
      if (state.question && state.question.spoken) speakID(state.question.spoken);
    });
  });
}

// --- Question Generator ---
function generateQuestion() {
  state.holdStart = null;
  state.hoveredBalloonId = null;
  state.balloonHoverStart = null;
  state.balloons = [];
  state.traceCheckpoints = [];
  state.traceTrail = [];
  clearTraceBtn.classList.add('hidden');
  recalibBtn.classList.add('hidden');
  if (runnerStartBtn) runnerStartBtn.classList.add('hidden');
  if (playerToggleBtn) playerToggleBtn.classList.add('hidden');
  if (arcade3dCanvas) arcade3dCanvas.classList.add('hidden');
  if (arcadeHudCanvas) arcadeHudCanvas.classList.add('hidden');
  cameraWrap.classList.remove('pip-mode');
  if (arcade3d) arcade3d.stopBGM();
  updateHoldUI(0, 'Menunggu jawaban...');

  if (state.mode === 'move_runner') {
    hybridBar.classList.add('hidden');
    holdWrap.classList.remove('hidden');
    recalibBtn.classList.remove('hidden');
    if (runnerStartBtn) runnerStartBtn.classList.remove('hidden');
    if (playerToggleBtn) playerToggleBtn.classList.remove('hidden');
    if (arcade3d && arcade3dCanvas && arcadeHudCanvas) {
      arcade3dCanvas.classList.remove('hidden');
      arcadeHudCanvas.classList.remove('hidden');
      cameraWrap.classList.add('pip-mode');
      arcade3d.reset(state.level, false);
    } else {
      runner.reset(state.level, false);
    }
    modeLabel.textContent = '🏙️ Subway 3D Arcade';
    questionVisual.textContent = '🚧 Lompat  •  ⬇️ Menunduk  •  🚂 Geser';
    questionText.textContent = '🙌 Siap Mulai!';
    questionHint.textContent = 'Berdiri 1,5m di depan kamera, lalu ANGKAT KEDUA TANGAN atau klik ▶️ Mulai Main!';
    tipText.textContent = '💡 Bisa 1 atau 2 pemain bersama! Klik 👤 1 Pemain untuk pindah ke 👥 2 Pemain.';
    state.question = {
      type: 'move_runner',
      spoken: 'Ayo main Subway 3D Arcade! Berdiri di depan kamera, lalu angkat kedua tangan untuk mulai!',
    };
    return;
  }

  if (state.mode === 'explore') {
    state.question = { type: 'explore' };
    modeLabel.textContent = '🔍 Eksplorasi AI Bebas';
    questionVisual.textContent = '🖐️ + 📦';
    questionText.textContent = 'Tunjukkan Tangan & Benda!';
    questionHint.textContent = 'AI akan menghitung jari dan mengenali benda di depan kamera secara langsung.';
    holdWrap.classList.add('hidden');
    hybridBar.classList.remove('hidden');
    tipText.textContent = '💡 Coba pegang botol, buku, gelas, HP, atau apel sambil mengacungkan jarimu!';
    return;
  }

  holdWrap.classList.remove('hidden');

  if (state.mode === 'fingers') {
    hybridBar.classList.add('hidden');
    tipText.textContent = '💡 Acungkan 1 atau 2 tangan (0–10 jari) lalu tahan sebentar!';
    const { item, index, total } = drawFromDeck(`math_fingers_${state.level}`, Q.MATH_FINGERS[state.level]);
    modeLabel.textContent = `🖐️ Jawab Jari • ${index}/${total}`;
    state.question = { type: 'fingers', answer: item.answer, spoken: item.spoken };
    questionVisual.textContent = item.visual;
    questionText.textContent = item.text;
    questionHint.textContent = 'Acungkan jumlah jari yang benar (1 atau 2 tangan)!';
    return;
  }

  if (state.mode === 'objects') {
    hybridBar.classList.remove('hidden');
    tipText.textContent = '💡 Tunjukkan benda nyata (botol, gelas, buku, HP, buah) ke kamera!';
    const { item, index, total } = drawFromDeck(`math_objects_${state.level}`, Q.MATH_OBJECTS[state.level]);
    modeLabel.textContent = `📦 Hitung Benda • ${index}/${total}`;
    state.question = { type: item.type, answer: item.answer, spoken: item.spoken };
    questionVisual.textContent = item.visual;
    questionText.textContent = item.text;
    questionHint.textContent = item.hint;
    return;
  }

  if (state.mode === 'airtouch') {
    hybridBar.classList.add('hidden');
    tipText.textContent = '💡 Arahkan ujung jari telunjuk ke balon jawaban yang benar (tahan atau cubit/pinch)!';
    const { item, index, total } = drawFromDeck(`math_airtouch_${state.level}`, Q.MATH_AIRTOUCH[state.level]);
    modeLabel.textContent = `🎈 Balon Angka • ${index}/${total}`;

    const opts = new Set([item.answer]);
    while (opts.size < 4) {
      const delta = randInt(-4, 5);
      const cand = Math.max(1, item.answer + (delta === 0 ? 2 : delta));
      opts.add(cand);
    }
    state.balloons = buildBalloons(Array.from(opts));
    state.question = { type: 'airtouch', answer: item.answer, spoken: item.spoken };
    questionVisual.textContent = item.visual;
    questionText.textContent = item.text;
    questionHint.textContent = 'Arahkan telunjukmu ke balon angka yang benar!';
    return;
  }

  if (state.mode === 'id_balloons') {
    hybridBar.classList.add('hidden');
    tipText.textContent = '💡 Arahkan jari telunjuk ke balon huruf/kata yang benar (tahan atau cubit/pinch)!';

    if (state.level === 'tk') {
      const { item, index, total } = drawFromDeck('id_tk_balloons', Q.ID_TK_WORDS);
      modeLabel.textContent = `🎈 Balon Huruf • ${index}/${total}`;
      const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');
      const opts = new Set([item.first]);
      while (opts.size < 4) opts.add(pickRandom(alphabet));
      state.balloons = buildBalloons(Array.from(opts));

      const isDirect = index % 3 === 0;
      const text = isDirect ? `Cari huruf "${item.first}"!` : `Huruf awal ${item.word}?`;
      const spoken = isDirect
        ? `Ayo sentuh balon huruf ${item.first}!`
        : `Apa huruf awal dari kata ${item.word.toLowerCase()}?`;
      state.question = { type: 'airtouch', answer: item.first, spoken };
      questionVisual.textContent = `${item.emoji}  ${item.word}`;
      questionText.textContent = text;
      questionHint.textContent = 'Sentuh balon huruf yang tepat dengan jari telunjukmu!';
    } else if (state.level === 'sd1') {
      const { item, index, total } = drawFromDeck('id_sd1_balloons', Q.ID_SD1_BALLOONS);
      modeLabel.textContent = `🎈 Balon Kata • ${index}/${total}`;
      state.balloons = buildBalloons(item.options);
      state.question = { type: 'airtouch', answer: item.answer, spoken: item.spoken };
      questionVisual.textContent = item.visual;
      questionText.textContent = item.prompt;
      questionHint.textContent = 'Sentuh balon huruf atau suku kata yang tepat!';
    } else {
      const { item, index, total } = drawFromDeck('id_sd23_balloons', Q.ID_SD23_BALLOONS);
      modeLabel.textContent = `🎈 Balon Bahasa • ${index}/${total}`;
      state.balloons = buildBalloons(item.options);
      state.question = { type: 'airtouch', answer: item.answer, spoken: item.spoken };
      questionVisual.textContent = item.visual;
      questionText.textContent = item.prompt;
      questionHint.textContent = 'Sentuh balon jawaban Bahasa Indonesia yang paling tepat!';
    }
    return;
  }

  if (state.mode === 'id_fingers') {
    hybridBar.classList.add('hidden');
    tipText.textContent = '💡 Jawab dengan mengacungkan 1 atau 2 tangan (1–10 jari)!';

    if (state.level === 'tk') {
      const { item, index, total } = drawFromDeck('id_tk_fingers', Q.ID_TK_WORDS);
      modeLabel.textContent = `🖐️ Hitung Huruf • ${index}/${total}`;
      if (index % 2 === 1) {
        const answer = item.word.length;
        const spaced = item.word.split('').join(' - ');
        const spoken = `Ada berapa huruf pada kata ${item.word.toLowerCase()}? Tunjukkan dengan jarimu!`;
        state.question = { type: 'fingers', answer, spoken };
        questionVisual.textContent = `${item.emoji}  ${spaced}`;
        questionText.textContent = `Berapa huruf "${item.word}"?`;
        questionHint.textContent = 'Hitung hurufnya satu per satu, lalu acungkan jarimu!';
      } else {
        const answer = item.syllables.length;
        const split = item.syllables.join(' - ');
        const spoken = `Berapa suku kata dari ${item.word.toLowerCase()}?`;
        state.question = { type: 'fingers', answer, spoken };
        questionVisual.textContent = `${item.emoji}  ${split}`;
        questionText.textContent = `Suku kata "${item.word}"?`;
        questionHint.textContent = 'Tepuk dan hitung suku katanya, lalu tunjukkan jarimu!';
      }
    } else if (state.level === 'sd1') {
      const { item, index, total } = drawFromDeck('id_sd1_fingers', Q.ID_SD1_FINGERS);
      modeLabel.textContent = `🖐️ Suku Kata • ${index}/${total}`;
      state.question = { type: 'fingers', answer: item.answer, spoken: item.spoken };
      questionVisual.textContent = item.visual;
      questionText.textContent = item.text;
      questionHint.textContent = item.hint;
    } else {
      const { item, index, total } = drawFromDeck('id_sd23_fingers', Q.ID_SD23_FINGERS);
      modeLabel.textContent = `🖐️ Bahasa Jari • ${index}/${total}`;
      state.question = { type: 'fingers', answer: item.answer, spoken: item.spoken };
      questionVisual.textContent = item.visual;
      questionText.textContent = item.text;
      questionHint.textContent = item.hint;
    }
    return;
  }

  if (state.mode === 'id_objects') {
    hybridBar.classList.add('hidden');
    tipText.textContent = '💡 Tunjukkan benda nyata di sekitarmu ke depan kamera!';
    const { item, index, total } = drawFromDeck(`id_objects_${state.level}`, Q.ID_OBJECTS_DECK);
    modeLabel.textContent = `📦 Benda & Huruf • ${index}/${total}`;

    if (item.kind === 'id_obj_letter') {
      state.question = { type: 'id_obj_letter', answer: item.letter, examples: item.examples, spoken: item.spoken };
      questionVisual.textContent = `🔤 Huruf "${item.letter}"`;
      questionText.textContent = item.prompt;
      questionHint.textContent = `Contoh benda: ${item.examples}`;
    } else {
      state.question = { type: 'id_obj_spell', lockedWord: null, lockedEmoji: '📦', answer: null, spoken: item.spoken };
      questionVisual.textContent = '📦 ➔ 🔤 ➔ 🖐️';
      questionText.textContent = item.prompt;
      questionHint.textContent = 'Pegang 1 benda (misal Botol, Buku, Gelas, HP) di depan kamera!';
    }
    return;
  }

  if (state.mode === 'id_trace') {
    hybridBar.classList.add('hidden');
    clearTraceBtn.classList.remove('hidden');
    tipText.textContent = '💡 Gerakkan ujung jari telunjuk mengikuti titik-titik huruf di layar!';
    const { item, index, total } = drawFromDeck(`id_trace_${state.level}`, Q.LETTER_TRACES);
    modeLabel.textContent = `✍️ Tulis Huruf • ${index}/${total}`;

    const checkpoints = [];
    for (const stroke of item.strokes) {
      for (const [x, y] of stroke) checkpoints.push({ x, y, hit: false });
    }
    state.traceCheckpoints = checkpoints;
    state.traceTrail = [];

    const spoken = `Ayo tulis huruf ${item.letter} di udara dengan jari telunjukmu! ${item.letter} untuk ${item.word.toLowerCase()}!`;
    state.question = { type: 'id_trace', answer: item.letter, traceItem: item, spoken };
    questionVisual.textContent = `${item.emoji}  ${item.letter} = ${item.word}`;
    questionText.textContent = `Tulis Huruf "${item.letter}"`;
    questionHint.textContent = 'Sentuh semua titik panduan huruf dengan jari telunjukmu!';
  }
}

function updateHoldUI(pct, label) {
  const clamped = Math.max(0, Math.min(100, Math.round(pct)));
  holdBar.style.width = `${clamped}%`;
  holdPct.textContent = `${clamped}%`;
  holdStatus.textContent = label;
}

function showBanner(msg, isWrong = false) {
  feedbackBanner.textContent = msg;
  feedbackBanner.classList.remove('hidden', 'wrong');
  if (isWrong) feedbackBanner.classList.add('wrong');
  setTimeout(() => feedbackBanner.classList.add('hidden'), 1500);
}

function handleCorrectAnswer(answerDisplay, customSpeech = null) {
  state.score += 10;
  state.streak += 1;
  scoreVal.textContent = state.score;
  streakVal.textContent = state.streak;
  state.celebratingUntil = performance.now() + 2100;
  state.holdStart = null;
  state.balloonHoverStart = null;

  updateHoldUI(100, '🎉 Benar sekali!');
  playSuccessSound();
  spawnConfetti();

  const praises = [
    `🎉 Hebat! Benar: ${answerDisplay}!`,
    `🌟 Keren banget! ${answerDisplay}!`,
    `🏆 Pintar! ${answerDisplay} tepat sekali!`,
  ];
  showBanner(pickRandom(praises), false);
  speakID(customSpeech || `Hebat! Jawabannya ${answerDisplay}!`);

  setTimeout(() => {
    generateQuestion();
    if (state.question && state.question.spoken) speakID(state.question.spoken);
  }, 2150);
}

// --- Game Evaluation Loop ---
function evaluateGameLogic(now) {
  if (!state.question || now < state.celebratingUntil) return;
  const v = state.lastVision;

  if (state.question.type === 'fingers') {
    const match = v.hands.length > 0 && v.total_fingers === state.question.answer;
    if (match) {
      if (!state.holdStart) state.holdStart = now;
      const elapsed = now - state.holdStart;
      updateHoldUI((elapsed / state.holdDurationMs) * 100, `Cocok (${v.total_fingers} jari)! Tahan sebentar...`);
      if (elapsed >= state.holdDurationMs) handleCorrectAnswer(state.question.answer);
    } else {
      state.holdStart = null;
      updateHoldUI(0, v.hands.length === 0 ? 'Tunjukkan tanganmu ke kamera...' : `Terdeteksi ${v.total_fingers} jari — coba lagi!`);
    }
    return;
  }

  if (state.question.type === 'objects_only') {
    if (v.total_objects === state.question.answer) {
      if (!state.holdStart) state.holdStart = now;
      const elapsed = now - state.holdStart;
      updateHoldUI((elapsed / state.holdDurationMs) * 100, `Keren! ${v.total_objects} benda terdeteksi, tahan...`);
      if (elapsed >= state.holdDurationMs) handleCorrectAnswer(state.question.answer);
    } else {
      state.holdStart = null;
      updateHoldUI(0, `Terdeteksi ${v.total_objects} benda (target: ${state.question.answer})`);
    }
    return;
  }

  if (state.question.type === 'hybrid_sum') {
    const sum = v.total_objects + v.total_fingers;
    if (v.total_objects >= 1 && sum === state.question.answer) {
      if (!state.holdStart) state.holdStart = now;
      const elapsed = now - state.holdStart;
      updateHoldUI((elapsed / state.holdDurationMs) * 100, `${v.total_objects} benda + ${v.total_fingers} jari = ${sum}! Tahan...`);
      if (elapsed >= state.holdDurationMs) handleCorrectAnswer(state.question.answer);
    } else {
      state.holdStart = null;
      updateHoldUI(
        0,
        v.total_objects === 0
          ? 'Pegang minimal 1 benda nyata dulu ya!'
          : `Sekarang: ${v.total_objects} benda + ${v.total_fingers} jari = ${sum}`
      );
    }
    return;
  }

  if (state.question.type === 'id_obj_letter') {
    const target = state.question.answer;
    const matchedObj = (v.objects || []).find(
      (o) => o.class_id && o.class_id.trim().toUpperCase().startsWith(target)
    );
    if (matchedObj) {
      if (!state.holdStart) state.holdStart = now;
      const elapsed = now - state.holdStart;
      updateHoldUI((elapsed / state.holdDurationMs) * 100, `Keren! ${matchedObj.emoji} ${matchedObj.class_id} diawali huruf ${target}!`);
      if (elapsed >= state.holdDurationMs) {
        handleCorrectAnswer(
          `${matchedObj.emoji} ${matchedObj.class_id}`,
          `Hebat! ${matchedObj.class_id} diawali huruf ${target}!`
        );
      }
    } else {
      state.holdStart = null;
      updateHoldUI(0, `Cari benda berawalan huruf "${target}"...`);
    }
    return;
  }

  if (state.question.type === 'id_obj_spell') {
    if (!state.question.lockedWord) {
      const firstObj = (v.objects || [])[0];
      if (firstObj && firstObj.class_id) {
        const cleanWord = firstObj.class_id.replace(/[^a-zA-Z]/g, '').toUpperCase();
        if (cleanWord.length >= 2 && cleanWord.length <= 10) {
          state.question.lockedWord = cleanWord;
          state.question.lockedEmoji = firstObj.emoji;
          state.question.answer = cleanWord.length;
          questionVisual.textContent = `${firstObj.emoji}  ${cleanWord.split('').join(' - ')}`;
          questionText.textContent = `Berapa huruf "${cleanWord}"?`;
          questionHint.textContent = `Hitung jumlah huruf pada kata ${cleanWord}, lalu acungkan jarimu!`;
          speakID(`Kamu menunjukkan ${cleanWord.toLowerCase()}. Ada berapa huruf pada kata ${cleanWord.toLowerCase()}?`);
        }
      } else {
        updateHoldUI(0, 'Tunjukkan 1 benda nyata ke depan kamera...');
      }
      return;
    }

    if (v.hands.length > 0 && v.total_fingers === state.question.answer) {
      if (!state.holdStart) state.holdStart = now;
      const elapsed = now - state.holdStart;
      updateHoldUI((elapsed / state.holdDurationMs) * 100, `Cocok (${v.total_fingers} huruf)! Tahan sebentar...`);
      if (elapsed >= state.holdDurationMs) {
        handleCorrectAnswer(
          `${state.question.lockedWord} (${state.question.answer} huruf)`,
          `Hebat! Kata ${state.question.lockedWord.toLowerCase()} punya ${state.question.answer} huruf!`
        );
      }
    } else {
      state.holdStart = null;
      updateHoldUI(0, `Terdeteksi ${v.total_fingers} jari untuk kata ${state.question.lockedWord}`);
    }
    return;
  }

  if (state.question.type === 'id_trace') {
    const pointerHand = v.hands[0];
    if (pointerHand && pointerHand.finger_states && pointerHand.finger_states[1]) {
      const [ix, iy] = pointerHand.index_tip;
      state.traceTrail.push({ x: ix, y: iy, t: now });
      if (state.traceTrail.length > 160) state.traceTrail.shift();
      for (const cp of state.traceCheckpoints) {
        if (!cp.hit && Math.hypot(ix - cp.x, iy - cp.y) < 0.068) {
          cp.hit = true;
          playCheckpointDing();
        }
      }
    }
    const total = state.traceCheckpoints.length || 1;
    const hitCount = state.traceCheckpoints.filter((c) => c.hit).length;
    updateHoldUI((hitCount / total) * 100, `Menulis huruf ${state.question.answer}: ${hitCount}/${total} titik`);
    if (hitCount >= Math.ceil(total * 0.85)) {
      const item = state.question.traceItem;
      handleCorrectAnswer(
        `Huruf ${item.letter}`,
        `Hebat! Kamu berhasil menulis huruf ${item.letter}, untuk ${item.word.toLowerCase()}!`
      );
    }
    return;
  }

  if (state.question.type === 'airtouch') {
    const pointerHand = v.hands[0];
    if (!pointerHand) {
      state.hoveredBalloonId = null;
      state.balloonHoverStart = null;
      updateHoldUI(0, 'Angkat jari telunjukmu untuk memilih balon!');
      return;
    }

    const [ix, iy] = pointerHand.index_tip;
    let hit = null;
    for (const b of state.balloons) {
      if (b.popped) continue;
      const dx = ix - b.nx;
      const dy = (iy - b.ny) * (overlay.height / Math.max(overlay.width, 1));
      if (Math.hypot(dx, dy) < b.radiusNorm * 1.08) {
        hit = b;
        break;
      }
    }

    if (hit) {
      if (state.hoveredBalloonId !== hit.id) {
        state.hoveredBalloonId = hit.id;
        state.balloonHoverStart = now;
      }
      const hoverMs = 850;
      const elapsed = now - state.balloonHoverStart;
      updateHoldUI(pointerHand.pinching ? 100 : (elapsed / hoverMs) * 100, `Memilih balon "${hit.value}"...`);

      if (pointerHand.pinching || elapsed >= hoverMs) {
        playPopSound();
        if (hit.value === state.question.answer) {
          hit.popped = true;
          handleCorrectAnswer(state.question.answer);
        } else {
          hit.popped = true;
          state.streak = 0;
          streakVal.textContent = '0';
          state.hoveredBalloonId = null;
          state.balloonHoverStart = null;
          playWrongSound();
          showBanner(`Ups! "${hit.value}" belum tepat, coba balon lain!`, true);
          speakID('Belum tepat, coba balon yang lain ya!');
        }
      }
    } else {
      state.hoveredBalloonId = null;
      state.balloonHoverStart = null;
      updateHoldUI(0, 'Arahkan ujung jari telunjuk ke balon jawaban!');
    }
  }
}

function updateTelemetryUI() {
  const v = state.lastVision;
  fingerCountEl.textContent = v.total_fingers;
  objectCountEl.textContent = v.total_objects;
  hybObj.textContent = v.total_objects;
  hybFin.textContent = v.total_fingers;
  hybTotal.textContent = v.total_objects + v.total_fingers;

  const entries = Object.entries(v.object_counts || {});
  if (entries.length === 0) {
    detectedChips.innerHTML = '<span class="chip chip-empty">Belum ada benda terdeteksi</span>';
  } else {
    detectedChips.innerHTML = entries
      .map(([name, count]) => {
        const sample = (v.objects || []).find((o) => o.class_id === name);
        const em = sample ? sample.emoji : '📦';
        return `<span class="chip">${em} ${name} ×${count}</span>`;
      })
      .join('');
  }
}

// --- Canvas Rendering (60 FPS) ---
function drawRoundedRect(x, y, w, h, r) {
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

function renderLoop(now) {
  requestAnimationFrame(renderLoop);

  const rect = overlay.getBoundingClientRect();
  if (overlay.width !== Math.round(rect.width) || overlay.height !== Math.round(rect.height)) {
    overlay.width = Math.round(rect.width);
    overlay.height = Math.round(rect.height);
  }
  const W = overlay.width;
  const H = overlay.height;
  ctx.clearRect(0, 0, W, H);

  if (!state.running) return;

  // Run browser AI inference directly on <video>
  runClientVision(now);

  const v = state.lastVision;

  // Obstacle Runner Full-Body Mode (Full 3D Subway Arcade + PiP Skeleton!)
  if (state.mode === 'move_runner') {
    const posesList = v.poses && v.poses.length ? v.poses : (v.pose ? [v.pose] : []);
    if (arcade3d && arcade3dCanvas && arcadeHudCanvas) {
      const stageRect = cameraWrap.getBoundingClientRect();
      const sw = Math.max(320, Math.round(stageRect.width));
      const sh = Math.max(200, Math.round(stageRect.height));
      if (arcadeHudCanvas.width !== sw || arcadeHudCanvas.height !== sh) {
        arcadeHudCanvas.width = sw;
        arcadeHudCanvas.height = sh;
      }
      const hud = arcade3d.update(posesList, now);
      arcade3d.render(arcadeHudCtx, sw, sh, now);
      // Draw mini pose skeletons in the PiP camera overlay
      const pipColors = ['#38bdf8', '#f472b6'];
      const pipConns = [[11,12],[11,13],[13,15],[12,14],[14,16],[11,23],[12,24],[23,24]];
      posesList.forEach((p, idx) => {
        const lms = p.landmarks;
        if (!lms || lms.length < 25) return;
        ctx.strokeStyle = pipColors[idx % 2];
        ctx.lineWidth = 3;
        for (const [a, b] of pipConns) {
          ctx.beginPath();
          ctx.moveTo(lms[a][0] * W, lms[a][1] * H);
          ctx.lineTo(lms[b][0] * W, lms[b][1] * H);
          ctx.stroke();
        }
      });
      questionText.textContent = hud.stance;
      questionHint.textContent = hud.cue;
      if (fsActionBtn) {
        fsActionBtn.textContent = (hud.phase === 'ready' || hud.phase === 'gameover') ? '▶️ Mulai Main' : '🔄 Reset';
      }
      const barVal = hud.phase === 'ready' ? hud.startPct : hud.phase === 'gameover' ? hud.restartPct : hud.runEnergy;
      const barLbl =
        hud.phase === 'ready'
          ? '🙌 Angkat kedua tangan (atau klik Mulai Main)...'
          : hud.phase === 'gameover'
            ? '🙌 Angkat kedua tangan untuk main lagi...'
            : `🔥 Turbo: ${hud.runEnergy}%  •  🪙 ${hud.coins}  •  🦘 ${hud.jumps}`;
      updateHoldUI(barVal, barLbl);
      return;
    }

    const hud = runner.update(v.pose, now);
    runner.render(ctx, W, H, v.pose, now);
    questionText.textContent = hud.stance;
    questionHint.textContent = hud.cue;
    if (fsActionBtn) {
      fsActionBtn.textContent = (hud.phase === 'ready' || hud.phase === 'gameover') ? '▶️ Mulai Main' : '🔄 Reset';
    }
    const barVal = hud.phase === 'ready' ? hud.startPct : hud.phase === 'gameover' ? hud.restartPct : hud.runEnergy;
    const barLbl =
      hud.phase === 'ready'
        ? '🙌 Angkat kedua tangan (atau klik Mulai Main)...'
        : hud.phase === 'gameover'
          ? '🙌 Angkat kedua tangan untuk main lagi...'
          : `🔥 Energi Lari Turbo: ${hud.runEnergy}%  •  🪙 ${hud.coins}  •  🦘 ${hud.jumps}`;
    updateHoldUI(barVal, barLbl);
    return;
  }
  syncFullscreenHud();

  // 1. Object Bounding Boxes
  if (v.objects && v.objects.length > 0) {
    for (const obj of v.objects) {
      const [x1, y1, x2, y2] = obj.bbox;
      const bx = x1 * W;
      const by = y1 * H;
      const bw = (x2 - x1) * W;
      const bh = (y2 - y1) * H;

      ctx.strokeStyle = '#f472b6';
      ctx.lineWidth = 3.5;
      drawRoundedRect(bx, by, bw, bh, 12);
      ctx.stroke();

      const label = `${obj.emoji} ${obj.class_id} ${Math.round(obj.conf * 100)}%`;
      ctx.font = 'bold 15px Nunito, sans-serif';
      const tw = ctx.measureText(label).width;
      const tagH = 28;
      const tagY = Math.max(4, by - tagH - 4);

      ctx.fillStyle = 'rgba(236, 72, 153, 0.92)';
      drawRoundedRect(bx, tagY, tw + 16, tagH, 8);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.fillText(label, bx + 8, tagY + 19);
    }
  }

  // 2. Air-Tracing Guide & Trail
  if (state.mode === 'id_trace' && state.question && state.question.traceItem) {
    const item = state.question.traceItem;
    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.45)';
    ctx.lineWidth = 22;
    for (const stroke of item.strokes) {
      ctx.beginPath();
      stroke.forEach(([x, y], idx) => {
        if (idx === 0) ctx.moveTo(x * W, y * H);
        else ctx.lineTo(x * W, y * H);
      });
      ctx.stroke();
    }
    ctx.restore();

    if (state.traceTrail.length > 1) {
      for (let i = 1; i < state.traceTrail.length; i++) {
        const p0 = state.traceTrail[i - 1];
        const p1 = state.traceTrail[i];
        if (Math.hypot(p1.x - p0.x, p1.y - p0.y) > 0.14) continue;
        ctx.beginPath();
        ctx.moveTo(p0.x * W, p0.y * H);
        ctx.lineTo(p1.x * W, p1.y * H);
        ctx.strokeStyle = `hsl(${(i * 6) % 360}, 95%, 60%)`;
        ctx.lineWidth = 10;
        ctx.lineCap = 'round';
        ctx.stroke();
      }
    }

    for (const cp of state.traceCheckpoints) {
      ctx.beginPath();
      ctx.arc(cp.x * W, cp.y * H, cp.hit ? 14 : 11, 0, Math.PI * 2);
      ctx.fillStyle = cp.hit ? '#10b981' : 'rgba(250, 204, 21, 0.9)';
      ctx.fill();
      ctx.lineWidth = 3;
      ctx.strokeStyle = '#ffffff';
      ctx.stroke();
    }
  }

  // 3. Air-Touch Balloons
  if ((state.mode === 'airtouch' || state.mode === 'id_balloons') && state.balloons.length > 0) {
    const t = now / 1000;
    for (const b of state.balloons) {
      if (b.popped) continue;
      b.ny = b.baseY + Math.sin(t * 2.2 + b.phase) * 0.022;
      const cx = b.nx * W;
      const cy = b.ny * H;
      const r = b.radiusNorm * W;

      ctx.beginPath();
      ctx.moveTo(cx, cy + r);
      ctx.quadraticCurveTo(cx + 8, cy + r + 24, cx - 4, cy + r + 48);
      ctx.strokeStyle = 'rgba(255,255,255,0.8)';
      ctx.lineWidth = 2.5;
      ctx.stroke();

      ctx.save();
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.fillStyle = b.color;
      ctx.shadowColor = 'rgba(0,0,0,0.28)';
      ctx.shadowBlur = 14;
      ctx.fill();
      ctx.lineWidth = 4;
      ctx.strokeStyle = '#ffffff';
      ctx.stroke();
      ctx.restore();

      ctx.beginPath();
      ctx.arc(cx - r * 0.32, cy - r * 0.32, r * 0.16, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(255,255,255,0.45)';
      ctx.fill();

      const textStr = String(b.value);
      const scaleFactor = textStr.length <= 2 ? 0.90 : textStr.length <= 4 ? 0.56 : 0.40;
      ctx.fillStyle = '#ffffff';
      ctx.font = `700 ${Math.max(15, Math.round(r * scaleFactor))}px Fredoka, sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(textStr, cx, cy + 2);
      ctx.textAlign = 'start';
      ctx.textBaseline = 'alphabetic';

      if (state.hoveredBalloonId === b.id && state.balloonHoverStart) {
        const prog = Math.min(1, (now - state.balloonHoverStart) / 850);
        ctx.beginPath();
        ctx.arc(cx, cy, r + 9, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * prog);
        ctx.strokeStyle = '#fde047';
        ctx.lineWidth = 6;
        ctx.stroke();
      }
    }
  }

  // 4. Hand Landmarks
  if (v.hands && v.hands.length > 0) {
    for (const hand of v.hands) {
      const lms = hand.landmarks;
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.9)';
      ctx.lineWidth = 3;
      for (const [a, b] of HAND_CONNECTIONS) {
        ctx.beginPath();
        ctx.moveTo(lms[a][0] * W, lms[a][1] * H);
        ctx.lineTo(lms[b][0] * W, lms[b][1] * H);
        ctx.stroke();
      }

      const tipIndices = [4, 8, 12, 16, 20];
      for (let i = 0; i < lms.length; i++) {
        const px = lms[i][0] * W;
        const py = lms[i][1] * H;
        const tipPos = tipIndices.indexOf(i);
        const isRaised = tipPos !== -1 && hand.finger_states[tipPos];
        ctx.beginPath();
        ctx.arc(px, py, isRaised ? 8 : 4, 0, Math.PI * 2);
        ctx.fillStyle = isRaised ? '#facc15' : '#ffffff';
        ctx.fill();
        ctx.strokeStyle = '#0284c7';
        ctx.lineWidth = 2;
        ctx.stroke();
      }

      const wx = lms[0][0] * W;
      const wy = Math.min(H - 20, lms[0][1] * H + 26);
      const badgeText = `🖐️ ${hand.fingers}`;
      ctx.font = '700 16px Fredoka, sans-serif';
      const bw = ctx.measureText(badgeText).width + 20;
      ctx.fillStyle = 'rgba(79, 70, 229, 0.92)';
      drawRoundedRect(wx - bw / 2, wy - 14, bw, 28, 14);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.fillText(badgeText, wx - bw / 2 + 10, wy + 5);

      if (state.mode === 'airtouch' || state.mode === 'id_balloons' || state.mode === 'id_trace') {
        const ix = hand.index_tip[0] * W;
        const iy = hand.index_tip[1] * H;
        ctx.beginPath();
        ctx.arc(ix, iy, hand.pinching ? 18 : 13, 0, Math.PI * 2);
        ctx.fillStyle = hand.pinching ? 'rgba(250, 204, 21, 0.95)' : 'rgba(255, 255, 255, 0.88)';
        ctx.fill();
        ctx.lineWidth = 3;
        ctx.strokeStyle = '#ec4899';
        ctx.stroke();
      }
    }
  }

  // 5. Confetti
  if (state.confetti.length > 0) {
    for (let i = state.confetti.length - 1; i >= 0; i--) {
      const p = state.confetti[i];
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.28;
      p.rot += p.vrot;
      p.life -= 0.015;
      if (p.life <= 0) {
        state.confetti.splice(i, 1);
        continue;
      }
      ctx.save();
      ctx.globalAlpha = p.life;
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.fillStyle = p.color;
      ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.6);
      ctx.restore();
    }
  }

  evaluateGameLogic(now);
}

// --- Camera Lifecycle ---
async function startCamera() {
  camError.classList.add('hidden');
  startCamBtn.disabled = true;
  startCamBtn.textContent = '⏳ Menyiapkan Kamera & AI...';
  ensureAudio();

  try {
    const [stream] = await Promise.all([
      navigator.mediaDevices.getUserMedia({
        video: { width: { ideal: 960 }, height: { ideal: 600 }, facingMode: 'user' },
        audio: false,
      }),
      ensureModelsLoaded(),
    ]);

    state.stream = stream;
    video.srcObject = stream;
    await video.play();

    state.running = true;
    startOverlay.classList.add('hidden');
    stopCamBtn.classList.remove('hidden');

    if (state.question && state.question.spoken) speakID(state.question.spoken);
  } catch (err) {
    camError.textContent = `Gagal memulai kamera/AI: ${err.message}. Pastikan izin kamera aktif & koneksi internet tersedia untuk memuat model AI pertama kali.`;
    camError.classList.remove('hidden');
  } finally {
    startCamBtn.disabled = false;
    startCamBtn.textContent = '🎥 Nyalakan Kamera';
  }
}

function stopCamera() {
  state.running = false;
  if (state.stream) {
    state.stream.getTracks().forEach((t) => t.stop());
    state.stream = null;
  }
  video.srcObject = null;
  startOverlay.classList.remove('hidden');
  stopCamBtn.classList.add('hidden');
  statusBadge.textContent = '⚪ Siap';
  statusBadge.className = 'status-badge';
}

// --- Event Listeners ---
startCamBtn.addEventListener('click', startCamera);
stopCamBtn.addEventListener('click', stopCamera);

clearTraceBtn.addEventListener('click', () => {
  state.traceTrail = [];
  state.traceCheckpoints.forEach((c) => { c.hit = false; });
});

recalibBtn.addEventListener('click', () => {
  if (state.mode === 'move_runner') {
    if (arcade3d) arcade3d.reset(state.level, false);
    else runner.reset(state.level, false);
    speakID('Kembali ke posisi siap! Angkat kedua tangan untuk mulai!');
  }
});

if (runnerStartBtn) {
  runnerStartBtn.addEventListener('click', () => {
    if (state.mode === 'move_runner') {
      ensureAudio();
      if (arcade3d) arcade3d.startNow();
      else runner.startNow();
    }
  });
}

if (playerToggleBtn) {
  playerToggleBtn.addEventListener('click', () => {
    if (!arcade3d) return;
    const nextCount = arcade3d.getHudState().playerCount === 1 ? 2 : 1;
    arcade3d.setPlayerCount(nextCount);
    playerToggleBtn.textContent = nextCount === 2 ? '👥 2 Pemain' : '👤 1 Pemain';
    speakID(nextCount === 2 ? 'Mode dua pemain aktif! Berdiri berdampingan di depan kamera ya!' : 'Mode satu pemain aktif!');
  });
}

soundToggle.addEventListener('click', () => {
  state.soundOn = !state.soundOn;
  soundToggle.textContent = state.soundOn ? '🔊' : '🔇';
  if (arcade3d) arcade3d.setMuted(!state.soundOn);
});

speakBtn.addEventListener('click', () => {
  if (state.question && state.question.spoken) speakID(state.question.spoken);
});

nextBtn.addEventListener('click', () => {
  generateQuestion();
  if (state.question && state.question.spoken) speakID(state.question.spoken);
});

document.querySelectorAll('.subject-btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.subject-btn').forEach((b) => b.classList.remove('active'));
    btn.classList.add('active');
    state.subject = btn.dataset.subject;
    brandIcon.textContent = state.subject === 'math' ? '🧮' : state.subject === 'id' ? '🔤' : '🏃‍♂️';
    state.mode = SUBJECT_MODES[state.subject][0].id;
    renderModeTabs();
    generateQuestion();
    if (state.question && state.question.spoken) speakID(state.question.spoken);
  });
});

document.querySelectorAll('.level-btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.level-btn').forEach((b) => b.classList.remove('active'));
    btn.classList.add('active');
    state.level = btn.dataset.level;
    generateQuestion();
    if (state.question && state.question.spoken) speakID(state.question.spoken);
  });
});

const arcadeCallbacks = {
  speak: (txt) => speakID(txt),
  onBeep: () => playTone(520, 0.12, 'triangle', 0.16, 0),
  onGo: () => {
    playTone(784, 0.12, 'triangle', 0.18, 0);
    playTone(1046, 0.22, 'triangle', 0.20, 0.1);
  },
  onJump: () => playPopSound(),
  onScore: (pts) => {
    state.score += pts;
    state.streak += 1;
    scoreVal.textContent = state.score;
    streakVal.textContent = state.streak;
    playSuccessSound();
    spawnConfetti();
  },
  onHit: () => {
    state.streak = 0;
    streakVal.textContent = '0';
    playWrongSound();
  },
};

const runner = window.SmartCamRunner.createRunner(arcadeCallbacks);
let arcade3d = null;
try {
  if (arcade3dCanvas) arcade3d = createArcade3D(arcade3dCanvas, arcadeCallbacks);
} catch (_) {
  arcade3d = null;
}

function syncFullscreenHud() {
  if (!fsQuestion || !fsActionBtn) return;
  if (state.mode === 'move_runner') {
    fsQuestion.classList.add('hidden');
    fsActionBtn.textContent = '🔄 Kalibrasi / Ulang';
  } else {
    fsQuestion.classList.remove('hidden');
    const vis = (questionVisual.textContent || '').trim();
    const txt = (questionText.textContent || '').trim();
    fsQuestion.textContent = vis && vis.length <= 16 ? `${vis}  •  ${txt}` : txt;
    fsActionBtn.textContent = '⏭️ Soal Baru';
  }
}

function isFullscreen() {
  return Boolean(document.fullscreenElement || document.webkitFullscreenElement);
}

function toggleFullscreen() {
  if (!isFullscreen()) {
    if (cameraWrap.requestFullscreen) cameraWrap.requestFullscreen();
    else if (cameraWrap.webkitRequestFullscreen) cameraWrap.webkitRequestFullscreen();
  } else {
    if (document.exitFullscreen) document.exitFullscreen();
    else if (document.webkitExitFullscreen) document.webkitExitFullscreen();
  }
}

function updateFullscreenBtn() {
  if (fullscreenBtn) {
    fullscreenBtn.textContent = isFullscreen() ? '✕ Keluar Penuh' : '⛶ Layar Penuh';
  }
  syncFullscreenHud();
}

document.addEventListener('fullscreenchange', updateFullscreenBtn);
document.addEventListener('webkitfullscreenchange', updateFullscreenBtn);

if (fullscreenBtn) fullscreenBtn.addEventListener('click', toggleFullscreen);
if (fsExitBtn) fsExitBtn.addEventListener('click', toggleFullscreen);
if (fsActionBtn) {
  fsActionBtn.addEventListener('click', () => {
    if (state.mode === 'move_runner') {
      ensureAudio();
      const active = arcade3d || runner;
      const hud = active.getHudState();
      if (hud.phase === 'ready' || hud.phase === 'gameover') {
        active.startNow();
      } else {
        active.reset(state.level, false);
      }
    } else {
      generateQuestion();
      if (state.question && state.question.spoken) speakID(state.question.spoken);
    }
  });
}

// Init
renderModeTabs();
generateQuestion();
requestAnimationFrame(renderLoop);
