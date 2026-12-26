/* SmartCam Kids — Arcade 3D-Perspective AR Obstacle Runner (v2: Ready Lobby + 3-2-1 Countdown + Rich Arcade Visuals) */

window.SmartCamRunner = (() => {
  const POSE_CONNECTIONS = [
    [11, 12], [11, 13], [13, 15], [12, 14], [14, 16],
    [11, 23], [12, 24], [23, 24],
    [23, 25], [25, 27], [24, 26], [26, 28],
  ];

  const LEVEL_CFG = {
    tk:   { lives: 5, speed: 0.30, spawnMs: 2250, label: 'Santai (TK)' },
    sd1:  { lives: 4, speed: 0.40, spawnMs: 1750, label: 'Seru (SD 1)' },
    sd23: { lives: 3, speed: 0.50, spawnMs: 1380, label: 'Cepat (SD 2–3)' },
  };

  const LANE_NAMES = ['⬅️ Kiri', '⬆️ Tengah', '➡️ Kanan'];

  function createRunner(callbacks = {}) {
    const r = {
      level: 'tk',
      phase: 'ready', // 'ready' | 'countdown' | 'playing' | 'gameover'
      countdownStart: 0,
      lastCountdownNum: 4,
      startHoldStart: null,

      // Adaptive standing baseline (auto-sampled while standing in ready lobby)
      baseSamples: [],
      baseShoulderY: 0.44,
      baseNoseY: 0.28,
      smoothCenterX: 0.5,
      smoothLanePos: 1.0,
      lane: 1,

      // Stances
      isJumping: false,
      jumpHoldUntil: 0,
      wasJumping: false,
      isDucking: false,
      wasDucking: false,
      handsUp: false,
      runSamples: [],
      runEnergy: 0,

      // Power-ups
      magnetUntil: 0,
      shieldUntil: 0,
      doubleUntil: 0,

      // Game stats
      lives: 5,
      maxLives: 5,
      distance: 0,
      bestDistance: Number(localStorage.getItem('smartcam_best_m') || 0),
      jumps: 0,
      ducks: 0,
      coins: 0,
      combo: 0,
      invulnUntil: 0,
      restartHoldStart: null,

      // Visual juice & scenery
      scrollOffset: 0,
      propScroll: 0,
      shakeUntil: 0,
      flashColor: null,
      flashAlpha: 0,
      particles: [],
      floats: [],

      // Entities
      items: [],
      lastSpawn: 0,
      lastFrame: 0,
      lastVoiceAt: 0,
      lastCueText: 'Berdiri di garis panduan, lalu ANGKAT KEDUA TANGAN atau klik MULAI!',
      nextMilestone: 100,
    };

    function reset(level = r.level, autoStart = false) {
      r.level = level;
      const cfg = LEVEL_CFG[level] || LEVEL_CFG.tk;
      r.lives = cfg.lives;
      r.maxLives = cfg.lives;
      r.distance = 0;
      r.jumps = 0;
      r.ducks = 0;
      r.coins = 0;
      r.combo = 0;
      r.items = [];
      r.floats = [];
      r.particles = [];
      r.invulnUntil = 0;
      r.magnetUntil = 0;
      r.shieldUntil = 0;
      r.doubleUntil = 0;
      r.restartHoldStart = null;
      r.startHoldStart = null;
      r.lastSpawn = 0;
      r.lastFrame = 0;
      r.runSamples = [];
      r.runEnergy = 0;
      r.nextMilestone = 100;
      r.flashAlpha = 0;

      if (autoStart) {
        beginCountdown(performance.now());
      } else {
        r.phase = 'ready';
        r.baseSamples = [];
        r.lastCueText = '🙌 Angkat kedua tangan (atau klik MULAI) untuk memulai!';
      }
    }

    function beginCountdown(now = performance.now()) {
      // Lock in baseline height from standing samples collected in Ready lobby
      if (r.baseSamples.length >= 2) {
        r.baseShoulderY = r.baseSamples.reduce((s, m) => s + m.shoulderY, 0) / r.baseSamples.length;
        r.baseNoseY = r.baseSamples.reduce((s, m) => s + m.noseY, 0) / r.baseSamples.length;
      }
      r.phase = 'countdown';
      r.countdownStart = now;
      r.lastCountdownNum = 4;
      r.startHoldStart = null;
      r.restartHoldStart = null;
      r.lastCueText = 'Bersiap... 3, 2, 1!';
    }

    function startNow() {
      if (r.phase === 'ready' || r.phase === 'gameover') {
        const cfg = LEVEL_CFG[r.level] || LEVEL_CFG.tk;
        r.lives = cfg.lives;
        r.maxLives = cfg.lives;
        r.distance = 0;
        r.jumps = 0;
        r.ducks = 0;
        r.coins = 0;
        r.combo = 0;
        r.items = [];
        r.floats = [];
        r.particles = [];
        r.invulnUntil = 0;
        r.magnetUntil = 0;
        r.shieldUntil = 0;
        r.doubleUntil = 0;
        r.nextMilestone = 100;
        beginCountdown(performance.now());
      }
    }

    function speakThrottled(text, minGapMs = 1500, now = performance.now()) {
      if (!callbacks.speak) return;
      if (now - r.lastVoiceAt < minGapMs) return;
      r.lastVoiceAt = now;
      callbacks.speak(text);
    }

    function addFloat(text, xNorm, yNorm, color = '#facc15') {
      r.floats.push({ text, x: xNorm, y: yNorm, color, life: 1.0 });
    }

    function spawnSparks(xNorm, yNorm, color, count = 14) {
      for (let i = 0; i < count; i++) {
        const ang = (Math.PI * 2 * i) / count + Math.random() * 0.4;
        const spd = 0.08 + Math.random() * 0.25;
        r.particles.push({
          x: xNorm,
          y: yNorm,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd - 0.08,
          size: 4 + Math.random() * 5,
          color,
          life: 1.0,
        });
      }
    }

    function triggerFlash(color, alpha = 0.35) {
      r.flashColor = color;
      r.flashAlpha = alpha;
    }

    function analyzePose(pose, now) {
      if (!pose || !pose.landmarks || pose.landmarks.length < 25) return null;
      const lms = pose.landmarks;
      const nose = lms[0];
      const lSh = lms[11];
      const rSh = lms[12];
      const lWr = lms[15];
      const rWr = lms[16];

      const shoulderY = (lSh[1] + rSh[1]) / 2;
      const centerX = (lSh[0] + rSh[0]) / 2;
      const noseY = nose[1];

      r.smoothCenterX = r.smoothCenterX * 0.62 + centerX * 0.38;
      if (r.smoothCenterX < 0.37) r.lane = 0;
      else if (r.smoothCenterX > 0.63) r.lane = 2;
      else r.lane = 1;

      const leftUp = lWr && lWr[1] < shoulderY - 0.04;
      const rightUp = rWr && rWr[1] < shoulderY - 0.04;
      r.handsUp = Boolean(leftUp && rightUp);

      // Silently calibrate standing height while in Ready lobby (when arms aren't raised)
      if (r.phase === 'ready' && !r.handsUp) {
        r.baseSamples.push({ shoulderY, noseY });
        if (r.baseSamples.length > 25) r.baseSamples.shift();
      }

      // Running in place (shoulder vertical oscillation)
      r.runSamples.push({ y: shoulderY, t: now });
      while (r.runSamples.length > 0 && now - r.runSamples[0].t > 850) {
        r.runSamples.shift();
      }
      if (r.runSamples.length >= 4) {
        let totalDelta = 0;
        for (let i = 1; i < r.runSamples.length; i++) {
          totalDelta += Math.abs(r.runSamples[i].y - r.runSamples[i - 1].y);
        }
        const target = Math.min(100, Math.max(0, (totalDelta - 0.03) * 420));
        r.runEnergy = r.runEnergy * 0.8 + target * 0.2;
      } else {
        r.runEnergy *= 0.9;
      }

      const rawJump = shoulderY < r.baseShoulderY - 0.072 || noseY < r.baseNoseY - 0.082;
      if (rawJump) r.jumpHoldUntil = now + 400;
      r.isJumping = now < r.jumpHoldUntil;
      r.isDucking = !r.isJumping && (noseY > r.baseNoseY + 0.11 || shoulderY > r.baseShoulderY + 0.095);

      if (r.phase === 'playing') {
        if (r.isJumping && !r.wasJumping) {
          r.jumps += 1;
          spawnSparks(laneToX(r.smoothLanePos), 0.92, '#e2e8f0', 8); // jump dust puff
          if (callbacks.onJump) callbacks.onJump();
        }
        if (r.isDucking && !r.wasDucking) r.ducks += 1;
      }
      r.wasJumping = r.isJumping;
      r.wasDucking = r.isDucking;

      return { noseY, shoulderY, centerX };
    }

    function spawnWave(now) {
      const roll = Math.random();

      if (roll < 0.14) {
        const pKinds = ['magnet', 'shield', 'boost'];
        const kind = pKinds[Math.floor(Math.random() * pKinds.length)];
        const lane = Math.floor(Math.random() * 3);
        r.items.push({ id: now + Math.random(), kind, lane, z: 0.02, resolved: false, announced: false });
        return;
      }

      if (roll < 0.38) {
        const lane = Math.floor(Math.random() * 3);
        for (let k = 0; k < 3; k++) {
          r.items.push({
            id: now + Math.random() + k,
            kind: 'coin',
            lane,
            z: 0.02 - k * 0.09,
            resolved: false,
            announced: true,
          });
        }
        return;
      }

      const obsRoll = Math.random();
      let kind = 'barrier';
      if (obsRoll < 0.32) kind = 'barrier';
      else if (obsRoll < 0.62) kind = 'highgate';
      else if (obsRoll < 0.84) kind = 'train';
      else kind = 'highstar';

      let lane = Math.floor(Math.random() * 3);
      if (r.level === 'tk' && (kind === 'barrier' || kind === 'highgate') && Math.random() < 0.6) {
        lane = r.lane;
      }

      r.items.push({ id: now + Math.random(), kind, lane, z: 0.02, resolved: false, announced: false });

      if (kind === 'train') {
        const safeLane = (lane + 1 + Math.floor(Math.random() * 2)) % 3;
        r.items.push({ id: now + Math.random() + 9, kind: 'coin', lane: safeLane, z: 0.02, resolved: false, announced: true });
      }
    }

    function update(pose, now) {
      const dt = r.lastFrame ? Math.min(0.08, (now - r.lastFrame) / 1000) : 0.016;
      r.lastFrame = now;

      const metrics = analyzePose(pose, now);
      r.smoothLanePos += (r.lane - r.smoothLanePos) * Math.min(1, dt * 14);

      if (r.flashAlpha > 0) r.flashAlpha = Math.max(0, r.flashAlpha - dt * 1.8);
      for (let i = r.particles.length - 1; i >= 0; i--) {
        const p = r.particles[i];
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.vy += 0.45 * dt;
        p.life -= dt * 1.9;
        if (p.life <= 0) r.particles.splice(i, 1);
      }
      for (let i = r.floats.length - 1; i >= 0; i--) {
        r.floats[i].y -= dt * 0.16;
        r.floats[i].life -= dt * 1.15;
        if (r.floats[i].life <= 0) r.floats.splice(i, 1);
      }

      // 1. READY LOBBY (Wait for child to raise both hands 1s OR click Start!)
      if (r.phase === 'ready') {
        r.scrollOffset = (r.scrollOffset + dt * 0.45) % 1.0; // gentle idle animation
        r.propScroll = (r.propScroll + dt * 0.12) % 1.0;
        if (metrics && r.handsUp) {
          if (!r.startHoldStart) r.startHoldStart = now;
          const pct = Math.min(100, ((now - r.startHoldStart) / 950) * 100);
          r.lastCueText = `🙌 Tahan tangan di atas... ${Math.round(pct)}%`;
          if (now - r.startHoldStart >= 950) {
            beginCountdown(now);
          }
        } else {
          r.startHoldStart = null;
          r.lastCueText = metrics
            ? '🙌 Angkat KEDUA TANGAN ke atas (atau klik MULAI) untuk mulai!'
            : '🧍 Mundur 1,5 meter agar badan terlihat, lalu angkat kedua tangan!';
        }
        return getHudState(now);
      }

      // 2. COUNTDOWN (3... 2... 1... MULAI!)
      if (r.phase === 'countdown') {
        const elapsed = (now - r.countdownStart) / 1000;
        const remaining = Math.ceil(3 - elapsed);
        if (remaining !== r.lastCountdownNum && remaining >= 1) {
          r.lastCountdownNum = remaining;
          if (callbacks.onBeep) callbacks.onBeep(remaining);
        }
        if (elapsed >= 3.0) {
          r.phase = 'playing';
          r.lastSpawn = now - 500;
          r.lastCueText = '🚀 LARI! Hindari rintangan & ambil koin!';
          triggerFlash('#34d399', 0.25);
          if (callbacks.onGo) callbacks.onGo();
          speakThrottled('Mulai! Lari, lompat, dan menunduk!', 400, now);
        }
        return getHudState(now);
      }

      // 3. GAME OVER
      if (r.phase === 'gameover') {
        if (r.handsUp) {
          if (!r.restartHoldStart) r.restartHoldStart = now;
          if (now - r.restartHoldStart >= 1100) {
            startNow();
          }
        } else {
          r.restartHoldStart = null;
        }
        return getHudState(now);
      }

      // 4. PLAYING
      const cfg = LEVEL_CFG[r.level] || LEVEL_CFG.tk;
      const speedRamp = 1 + Math.min(0.45, r.distance / 500);
      const turbo = r.runEnergy > 38;
      const isDouble = now < r.doubleUntil || turbo;
      const isMagnet = now < r.magnetUntil;
      const isShield = now < r.shieldUntil;
      const moveSpeed = cfg.speed * speedRamp * (turbo ? 1.18 : 1.0);

      r.scrollOffset = (r.scrollOffset + dt * moveSpeed * 6.5) % 1.0;
      r.propScroll = (r.propScroll + dt * moveSpeed * 1.8) % 1.0;
      r.distance += dt * (turbo ? 12 : 7.5) * speedRamp;

      if (r.distance >= r.nextMilestone) {
        r.nextMilestone += 100;
        addFloat(`🚀 ${Math.round(r.distance)} METER!`, 0.5, 0.32, '#38bdf8');
        speakThrottled(`Hebat! Sudah ${Math.round(r.distance)} meter!`, 1200, now);
      }

      if (now - r.lastSpawn >= cfg.spawnMs / speedRamp) {
        r.lastSpawn = now;
        spawnWave(now);
      }

      for (let i = r.items.length - 1; i >= 0; i--) {
        const it = r.items[i];
        it.z += dt * moveSpeed;

        if (isMagnet && it.kind === 'coin' && it.z > 0.35 && !it.resolved) {
          it.lane = r.lane;
        }

        if (!it.announced && it.z > 0.36 && it.lane === r.lane) {
          it.announced = true;
          if (it.kind === 'barrier') {
            r.lastCueText = '🦘 LOMPAT! Ada palang rintangan!';
            speakThrottled('Lompat!', 1300, now);
          } else if (it.kind === 'highgate') {
            r.lastCueText = '🧎 MENUNDUK! Awas gerbang laser!';
            speakThrottled('Menunduk!', 1300, now);
          } else if (it.kind === 'train') {
            r.lastCueText = '⬅️➡️ GESER! Ada kereta datang!';
            speakThrottled('Geser samping!', 1300, now);
          } else if (it.kind === 'highstar') {
            r.lastCueText = '🙌 ANGKAT TANGAN! Ambil bintang terbang!';
            speakThrottled('Angkat tangan!', 1500, now);
          }
        }

        if (!it.resolved && it.z >= 0.80 && it.z <= 0.96 && it.lane === r.lane) {
          const px = laneToX(it.lane);
          if (it.kind === 'coin') {
            it.resolved = true;
            r.coins += 1;
            r.combo += 1;
            const pts = isDouble ? 20 : 10;
            addFloat(isDouble ? '🪙 +20 (2×)!' : '🪙 +10!', px, 0.68, '#facc15');
            spawnSparks(px, 0.72, '#facc15', 10);
            if (callbacks.onScore) callbacks.onScore(pts);
          } else if (it.kind === 'magnet') {
            it.resolved = true;
            r.magnetUntil = now + 7500;
            triggerFlash('#38bdf8', 0.25);
            addFloat('🧲 MAGNET KOIN!', px, 0.56, '#38bdf8');
            spawnSparks(px, 0.64, '#38bdf8', 18);
            speakThrottled('Keren! Magnet koin aktif!', 800, now);
            if (callbacks.onScore) callbacks.onScore(15);
          } else if (it.kind === 'shield') {
            it.resolved = true;
            r.shieldUntil = now + 8500;
            triggerFlash('#22d3ee', 0.25);
            addFloat('🛡️ HOVERBOARD PERISAI!', px, 0.56, '#22d3ee');
            spawnSparks(px, 0.64, '#22d3ee', 18);
            speakThrottled('Mantap! Perisai pelindung aktif!', 800, now);
            if (callbacks.onScore) callbacks.onScore(15);
          } else if (it.kind === 'boost') {
            it.resolved = true;
            r.doubleUntil = now + 7500;
            triggerFlash('#facc15', 0.25);
            addFloat('⚡ 2× BINTANG!', px, 0.56, '#facc15');
            spawnSparks(px, 0.64, '#facc15', 18);
            speakThrottled('Bonus dua kali lipat aktif!', 800, now);
            if (callbacks.onScore) callbacks.onScore(15);
          } else if (it.kind === 'highstar') {
            if (r.handsUp || r.isJumping) {
              it.resolved = true;
              r.coins += 2;
              const pts = isDouble ? 40 : 20;
              addFloat(`🌟 +${pts} KEREN!`, px, 0.42, '#34d399');
              spawnSparks(px, 0.48, '#34d399', 16);
              if (callbacks.onScore) callbacks.onScore(pts);
            }
          } else if (it.kind === 'barrier') {
            if (r.isJumping) {
              it.resolved = true;
              r.combo += 1;
              const pts = isDouble ? 20 : 10;
              addFloat(`🦘 LOMPAT HEBAT! +${pts}`, px, 0.58, '#34d399');
              spawnSparks(px, 0.68, '#34d399', 12);
              if (callbacks.onScore) callbacks.onScore(pts);
            } else if (now > r.invulnUntil) {
              it.resolved = true;
              handleObstacleCollision(now, isShield, 'Aduh kena palang! Coba lompat ya!', px);
            }
          } else if (it.kind === 'highgate') {
            if (r.isDucking) {
              it.resolved = true;
              r.combo += 1;
              const pts = isDouble ? 20 : 10;
              addFloat(`🧎 MENUNDUK KEREN! +${pts}`, px, 0.52, '#34d399');
              spawnSparks(px, 0.56, '#c084fc', 12);
              if (callbacks.onScore) callbacks.onScore(pts);
            } else if (now > r.invulnUntil) {
              it.resolved = true;
              handleObstacleCollision(now, isShield, 'Awas gerbang laser! Coba menunduk ya!', px);
            }
          } else if (it.kind === 'train') {
            if (now > r.invulnUntil) {
              it.resolved = true;
              handleObstacleCollision(now, isShield, 'Awas kereta! Geser ke jalur sebelah ya!', px);
            }
          }
        }

        if (it.z > 1.12 || (it.resolved && ['coin', 'magnet', 'shield', 'boost', 'highstar'].includes(it.kind))) {
          r.items.splice(i, 1);
        }
      }

      return getHudState(now);
    }

    function handleObstacleCollision(now, isShield, msg, px) {
      if (isShield) {
        r.shieldUntil = 0;
        r.invulnUntil = now + 900;
        triggerFlash('#22d3ee', 0.35);
        spawnSparks(px, 0.65, '#22d3ee', 24);
        addFloat('🛡️ PERISAI MENAHAN!', px, 0.52, '#22d3ee');
        speakThrottled('Untung ada perisai!', 1000, now);
        if (callbacks.onJump) callbacks.onJump();
        return;
      }

      r.lives = Math.max(0, r.lives - 1);
      r.combo = 0;
      r.invulnUntil = now + 1350;
      r.shakeUntil = now + 320;
      triggerFlash('#ef4444', 0.42);
      spawnSparks(px, 0.65, '#ef4444', 20);
      r.lastCueText = `💥 ${msg}`;
      addFloat('💥 -1 ❤️', px, 0.55, '#f87171');
      if (callbacks.onHit) callbacks.onHit();
      speakThrottled(msg, 1200, now);

      if (r.lives <= 0) {
        r.phase = 'gameover';
        const distM = Math.round(r.distance);
        if (distM > r.bestDistance) {
          r.bestDistance = distM;
          try { localStorage.setItem('smartcam_best_m', String(distM)); } catch (_) {}
        }
        r.lastCueText = '🏆 Permainan Selesai! Angkat kedua tangan atau klik MULAI!';
        speakThrottled(
          `Hebat sekali! Kamu berlari ${distM} meter dan mengumpulkan ${r.coins} koin! Angkat kedua tangan untuk main lagi.`,
          300,
          now
        );
      }
    }

    function laneToX(laneFloat) {
      return 0.22 + laneFloat * 0.28;
    }

    function getStanceLabel(now = performance.now()) {
      if (r.phase === 'ready') return '🙌 Siap Mulai!';
      if (r.phase === 'countdown') return '⏱️ Bersiap...';
      if (r.phase === 'gameover') return '🏁 Selesai!';
      if (r.isJumping) return '🦘 LOMPAT!';
      if (r.isDucking) return '🧎 MENUNDUK!';
      if (r.handsUp) return '🙌 ANGKAT TANGAN!';
      if (now < r.shieldUntil) return '🛡️ PERISAI!';
      if (now < r.magnetUntil) return '🧲 MAGNET!';
      if (r.runEnergy > 38) return '🔥 LARI TURBO!';
      return `🏃 ${LANE_NAMES[r.lane]}`;
    }

    function getHudState(now = performance.now()) {
      const startPct = r.startHoldStart ? Math.min(100, ((now - r.startHoldStart) / 950) * 100) : 0;
      const restartPct = r.restartHoldStart ? Math.min(100, ((now - r.restartHoldStart) / 1100) * 100) : 0;
      return {
        phase: r.phase,
        lives: r.lives,
        maxLives: r.maxLives,
        distance: Math.round(r.distance),
        bestDistance: r.bestDistance,
        jumps: r.jumps,
        ducks: r.ducks,
        coins: r.coins,
        combo: r.combo,
        runEnergy: Math.round(r.runEnergy),
        stance: getStanceLabel(now),
        cue: r.lastCueText,
        startPct,
        restartPct,
      };
    }

    // --- Rich Arcade Drawing Helpers ---
    function drawRoundRect(ctx, x, y, w, h, rad) {
      ctx.beginPath();
      ctx.moveTo(x + rad, y);
      ctx.lineTo(x + w - rad, y);
      ctx.quadraticCurveTo(x + w, y, x + w, y + rad);
      ctx.lineTo(x + w, y + h - rad);
      ctx.quadraticCurveTo(x + w, y + h, x + w - rad, y + h);
      ctx.lineTo(x + rad, y + h);
      ctx.quadraticCurveTo(x, y + h, x, y + h - rad);
      ctx.lineTo(x, y + rad);
      ctx.quadraticCurveTo(x, y, x + rad, y);
      ctx.closePath();
    }

    function drawSideScenery(ctx, W, H, horizonY, groundY, laneTopX, laneBotX) {
      // Racing red-white curbs on both edges of the track
      for (let i = 0; i < 10; i++) {
        const t0 = ((i / 10) + r.scrollOffset / 10) % 1;
        const t1 = Math.min(1, t0 + 0.085);
        const p0 = t0 * t0;
        const p1 = t1 * t1;
        const y0 = horizonY + (groundY - horizonY) * p0;
        const y1 = horizonY + (groundY - horizonY) * p1;
        const isRed = i % 2 === 0;
        ctx.fillStyle = isRed ? 'rgba(239, 68, 68, 0.85)' : 'rgba(255, 255, 255, 0.9)';

        // Left curb
        const lx0 = (laneTopX[0] + (laneBotX[0] - laneTopX[0]) * p0) * W;
        const lx1 = (laneTopX[0] + (laneBotX[0] - laneTopX[0]) * p1) * W;
        const cw0 = 5 + p0 * 14;
        const cw1 = 5 + p1 * 14;
        ctx.beginPath();
        ctx.moveTo(lx0 - cw0, y0); ctx.lineTo(lx0, y0);
        ctx.lineTo(lx1, y1); ctx.lineTo(lx1 - cw1, y1);
        ctx.closePath();
        ctx.fill();

        // Right curb
        const rx0 = (laneTopX[3] + (laneBotX[3] - laneTopX[3]) * p0) * W;
        const rx1 = (laneTopX[3] + (laneBotX[3] - laneTopX[3]) * p1) * W;
        ctx.beginPath();
        ctx.moveTo(rx0, y0); ctx.lineTo(rx0 + cw0, y0);
        ctx.lineTo(rx1 + cw1, y1); ctx.lineTo(rx1, y1);
        ctx.closePath();
        ctx.fill();
      }

      // Rushing colorful 3D roadside palm trees / neon lamps on far left & right!
      for (let i = 0; i < 4; i++) {
        const rawT = (i / 4 + r.propScroll) % 1;
        const p = rawT * rawT;
        const y = horizonY + (groundY - horizonY) * p;
        const scale = 0.25 + p * 1.1;
        const leftX = (laneTopX[0] + (laneBotX[0] - laneTopX[0]) * p) * W - 36 * scale;
        const rightX = (laneTopX[3] + (laneBotX[3] - laneTopX[3]) * p) * W + 36 * scale;

        for (const px of [leftX, rightX]) {
          // Pole / Trunk
          ctx.fillStyle = '#92400e';
          ctx.fillRect(px - 4 * scale, y - 56 * scale, 8 * scale, 56 * scale);
          // Lush bright canopy
          ctx.fillStyle = '#10b981';
          ctx.beginPath();
          ctx.arc(px, y - 62 * scale, 22 * scale, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#34d399';
          ctx.beginPath();
          ctx.arc(px - 6 * scale, y - 68 * scale, 13 * scale, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }

    function drawBarrier(ctx, cx, baseY, laneW, scale) {
      const bw = laneW * 0.84;
      const bh = Math.max(18, 46 * scale);
      const topY = baseY - bh;

      ctx.fillStyle = 'rgba(0,0,0,0.38)';
      ctx.beginPath();
      ctx.ellipse(cx, baseY + 4, bw * 0.52, bh * 0.18, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#475569';
      ctx.fillRect(cx - bw * 0.44, topY, bw * 0.10, bh);
      ctx.fillRect(cx + bw * 0.34, topY, bw * 0.10, bh);

      const boardH = bh * 0.58;
      ctx.save();
      drawRoundRect(ctx, cx - bw / 2, topY, bw, boardH, 6 * scale);
      ctx.clip();
      ctx.fillStyle = '#ef4444';
      ctx.fillRect(cx - bw / 2, topY, bw, boardH);
      ctx.fillStyle = '#ffffff';
      const stripeW = bw * 0.16;
      for (let sx = -bw; sx < bw; sx += stripeW * 2) {
        ctx.beginPath();
        ctx.moveTo(cx + sx, topY);
        ctx.lineTo(cx + sx + stripeW, topY);
        ctx.lineTo(cx + sx + stripeW - boardH * 0.5, topY + boardH);
        ctx.lineTo(cx + sx - boardH * 0.5, topY + boardH);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();

      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2.5;
      drawRoundRect(ctx, cx - bw / 2, topY, bw, boardH, 6 * scale);
      ctx.stroke();

      if (scale > 0.52) {
        ctx.font = `700 ${Math.round(14 * scale)}px Fredoka, sans-serif`;
        ctx.textAlign = 'center';
        ctx.strokeStyle = 'rgba(15,23,42,0.85)';
        ctx.lineWidth = 4;
        ctx.strokeText('🦘 LOMPAT!', cx, topY - 8);
        ctx.fillStyle = '#fde047';
        ctx.fillText('🦘 LOMPAT!', cx, topY - 8);
      }
    }

    function drawHighGate(ctx, cx, baseY, laneW, scale) {
      const gw = laneW * 0.88;
      const totalH = Math.max(46, 128 * scale);
      const topY = baseY - totalH;
      const beamH = totalH * 0.34;

      ctx.fillStyle = '#334155';
      ctx.fillRect(cx - gw / 2, topY, gw * 0.11, totalH);
      ctx.fillRect(cx + gw / 2 - gw * 0.11, topY, gw * 0.11, totalH);

      const grad = ctx.createLinearGradient(cx - gw / 2, topY, cx + gw / 2, topY + beamH);
      grad.addColorStop(0, '#9333ea');
      grad.addColorStop(0.5, '#ec4899');
      grad.addColorStop(1, '#9333ea');
      ctx.fillStyle = grad;
      drawRoundRect(ctx, cx - gw / 2, topY, gw, beamH, 8 * scale);
      ctx.fill();
      ctx.strokeStyle = '#fde047';
      ctx.lineWidth = 3;
      ctx.stroke();

      ctx.strokeStyle = '#f43f5e';
      ctx.lineWidth = Math.max(3, 5 * scale);
      ctx.beginPath();
      ctx.moveTo(cx - gw * 0.40, topY + beamH + 4);
      ctx.lineTo(cx + gw * 0.40, topY + beamH + 4);
      ctx.stroke();

      ctx.font = `700 ${Math.max(11, Math.round(14 * scale))}px Fredoka, sans-serif`;
      ctx.textAlign = 'center';
      ctx.fillStyle = '#ffffff';
      ctx.fillText('⬇️ MENUNDUK!', cx, topY + beamH * 0.62);
    }

    function drawTrain(ctx, cx, baseY, laneW, scale) {
      const tw = laneW * 0.84;
      const th = Math.max(44, 120 * scale);
      const topY = baseY - th;

      ctx.fillStyle = 'rgba(0,0,0,0.42)';
      ctx.fillRect(cx - tw * 0.52, baseY - 4, tw * 1.04, 10);

      const grad = ctx.createLinearGradient(cx, topY, cx, baseY);
      grad.addColorStop(0, '#2563eb');
      grad.addColorStop(0.65, '#1d4ed8');
      grad.addColorStop(1, '#1e3a8a');
      ctx.fillStyle = grad;
      drawRoundRect(ctx, cx - tw / 2, topY, tw, th, 12 * scale);
      ctx.fill();
      ctx.strokeStyle = '#93c5fd';
      ctx.lineWidth = 3;
      ctx.stroke();

      ctx.fillStyle = '#facc15';
      ctx.fillRect(cx - tw / 2 + 3, baseY - th * 0.24, tw - 6, th * 0.14);

      ctx.fillStyle = '#0f172a';
      drawRoundRect(ctx, cx - tw * 0.38, topY + th * 0.14, tw * 0.76, th * 0.34, 6 * scale);
      ctx.fill();
      ctx.fillStyle = 'rgba(186, 230, 253, 0.38)';
      ctx.fillRect(cx - tw * 0.34, topY + th * 0.17, tw * 0.22, th * 0.26);

      const hlR = Math.max(4, 9 * scale);
      ctx.fillStyle = '#fef08a';
      ctx.beginPath();
      ctx.arc(cx - tw * 0.28, baseY - th * 0.34, hlR, 0, Math.PI * 2);
      ctx.arc(cx + tw * 0.28, baseY - th * 0.34, hlR, 0, Math.PI * 2);
      ctx.fill();

      if (scale > 0.5) {
        ctx.font = `700 ${Math.round(14 * scale)}px Fredoka, sans-serif`;
        ctx.textAlign = 'center';
        ctx.strokeStyle = 'rgba(15,23,42,0.85)';
        ctx.lineWidth = 4;
        ctx.strokeText('⬅️➡️ GESER!', cx, topY - 8);
        ctx.fillStyle = '#f87171';
        ctx.fillText('⬅️➡️ GESER!', cx, topY - 8);
      }
    }

    function drawCoin(ctx, cx, baseY, scale, now) {
      const cy = baseY - 26 * scale + Math.sin(now / 180 + cx) * 4;
      const rad = Math.max(10, 22 * scale);
      const spin = Math.abs(Math.cos(now / 220 + cx * 0.02));
      const rx = Math.max(rad * 0.28, rad * spin);

      ctx.save();
      ctx.shadowColor = '#facc15';
      ctx.shadowBlur = 10;
      ctx.fillStyle = '#f59e0b';
      ctx.beginPath();
      ctx.ellipse(cx, cy, rx, rad, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.lineWidth = 2.5;
      ctx.strokeStyle = '#fef08a';
      ctx.stroke();

      ctx.fillStyle = '#fde047';
      ctx.beginPath();
      ctx.ellipse(cx, cy, rx * 0.65, rad * 0.65, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    function drawPowerUp(ctx, cx, baseY, kind, scale, now) {
      const floatY = baseY - (kind === 'highstar' ? 92 : 38) * scale + Math.sin(now / 160) * 6;
      const rad = Math.max(15, 28 * scale);
      const color =
        kind === 'magnet' ? '#0ea5e9' :
        kind === 'shield' ? '#06b6d4' :
        kind === 'boost' ? '#f59e0b' : '#10b981';
      const icon =
        kind === 'magnet' ? '🧲' :
        kind === 'shield' ? '🛡️' :
        kind === 'boost' ? '⚡' : '🌟';

      ctx.save();
      ctx.shadowColor = color;
      ctx.shadowBlur = 18;
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.arc(cx, floatY, rad, 0, Math.PI * 2);
      ctx.fill();
      ctx.lineWidth = 3.5;
      ctx.strokeStyle = '#ffffff';
      ctx.stroke();
      ctx.shadowBlur = 0;

      ctx.font = `${Math.round(rad * 1.1)}px sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(icon, cx, floatY + 2);

      if (kind === 'highstar' && scale > 0.5) {
        ctx.font = `700 ${Math.round(13 * scale)}px Fredoka, sans-serif`;
        ctx.fillStyle = '#fde047';
        ctx.fillText('🙌 ANGKAT TANGAN!', cx, floatY - rad - 10);
      }
      ctx.restore();
    }

    function drawRunnerCharacter(ctx, px, groundY, now) {
      const jumpLift = r.isJumping ? 72 : 0;
      const duckSquash = r.isDucking ? 0.58 : 1.0;
      const py = groundY - 32 - jumpLift;
      const runCycle = r.phase === 'playing' ? Math.sin(now / (r.runEnergy > 38 ? 65 : 105)) : 0;

      // Ground shadow
      ctx.fillStyle = 'rgba(0,0,0,0.42)';
      ctx.beginPath();
      ctx.ellipse(px, groundY - 6, r.isJumping ? 18 : 32, 8, 0, 0, Math.PI * 2);
      ctx.fill();

      // Hoverboard under feet when Shield is active!
      if (now < r.shieldUntil) {
        ctx.save();
        ctx.fillStyle = '#06b6d4';
        ctx.shadowColor = '#22d3ee';
        ctx.shadowBlur = 14;
        ctx.beginPath();
        ctx.ellipse(px, py + 28, 36, 9, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 2.5;
        ctx.stroke();

        // Shield energy bubble
        ctx.beginPath();
        ctx.arc(px, py - 10, 50, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(34, 211, 238, 0.20)';
        ctx.fill();
        ctx.strokeStyle = '#22d3ee';
        ctx.lineWidth = 3.5;
        ctx.stroke();
        ctx.restore();
      }

      if (now < r.magnetUntil) {
        ctx.save();
        ctx.strokeStyle = 'rgba(56, 189, 248, 0.7)';
        ctx.lineWidth = 3;
        ctx.setLineDash([6, 6]);
        ctx.beginPath();
        ctx.arc(px, py - 10, 56 + Math.sin(now / 120) * 6, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      ctx.save();
      ctx.translate(px, py);
      ctx.scale(1, duckSquash);

      // Fluttering Hero Cape!
      const capeWave = Math.sin(now / 90) * 8;
      ctx.fillStyle = '#f43f5e';
      ctx.beginPath();
      ctx.moveTo(-14, -18);
      ctx.lineTo(14, -18);
      ctx.lineTo(22 + capeWave, 14);
      ctx.lineTo(-22 + capeWave, 14);
      ctx.closePath();
      ctx.fill();

      // Legs + Bright Sneakers
      ctx.strokeStyle = '#1e293b';
      ctx.lineWidth = 8;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-8, 6);
      ctx.lineTo(-10 + runCycle * 10, 24);
      ctx.moveTo(8, 6);
      ctx.lineTo(10 - runCycle * 10, 24);
      ctx.stroke();

      ctx.fillStyle = '#facc15';
      ctx.beginPath();
      ctx.arc(-10 + runCycle * 10, 25, 6, 0, Math.PI * 2);
      ctx.arc(10 - runCycle * 10, 25, 6, 0, Math.PI * 2);
      ctx.fill();

      // Hoodie / Torso
      ctx.fillStyle = r.handsUp ? '#facc15' : r.isJumping ? '#10b981' : r.isDucking ? '#a855f7' : '#3b82f6';
      drawRoundRect(ctx, -18, -24, 36, 34, 12);
      ctx.fill();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 3;
      ctx.stroke();

      // Arms
      ctx.strokeStyle = '#facc15';
      ctx.lineWidth = 7;
      ctx.beginPath();
      if (r.handsUp) {
        ctx.moveTo(-16, -16);
        ctx.lineTo(-28, -46);
        ctx.moveTo(16, -16);
        ctx.lineTo(28, -46);
      } else {
        ctx.moveTo(-16, -14);
        ctx.lineTo(-26, 2 - runCycle * 8);
        ctx.moveTo(16, -14);
        ctx.lineTo(26, 2 + runCycle * 8);
      }
      ctx.stroke();

      // Head + Expressive Cap
      ctx.fillStyle = '#fde68a';
      ctx.beginPath();
      ctx.arc(0, -36, 15, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2.5;
      ctx.stroke();

      // Cute eyes & smile
      ctx.fillStyle = '#1e293b';
      ctx.beginPath();
      ctx.arc(-5, -36, 2.2, 0, Math.PI * 2);
      ctx.arc(5, -36, 2.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#1e293b';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(0, -33, 4.5, 0.15 * Math.PI, 0.85 * Math.PI);
      ctx.stroke();

      // Cool red cap
      ctx.fillStyle = '#ef4444';
      ctx.beginPath();
      ctx.arc(0, -40, 15.5, Math.PI, 0);
      ctx.fill();

      ctx.restore();
    }

    function render(ctx, W, H, pose, now) {
      ctx.save();

      if (now < r.shakeUntil) {
        ctx.translate((Math.random() - 0.5) * 14, (Math.random() - 0.5) * 10);
      }

      const horizonY = H * 0.34;
      const groundY = H * 0.95;
      const laneTopX = [0.34, 0.447, 0.553, 0.66];
      const laneBotX = [0.04, 0.347, 0.653, 0.96];

      // 1. 3D Road Surface
      const roadGrad = ctx.createLinearGradient(0, horizonY, 0, groundY);
      roadGrad.addColorStop(0, 'rgba(30, 41, 59, 0.30)');
      roadGrad.addColorStop(1, 'rgba(15, 23, 42, 0.58)');
      ctx.fillStyle = roadGrad;
      ctx.beginPath();
      ctx.moveTo(W * laneTopX[0], horizonY);
      ctx.lineTo(W * laneTopX[3], horizonY);
      ctx.lineTo(W * laneBotX[3], groundY);
      ctx.lineTo(W * laneBotX[0], groundY);
      ctx.closePath();
      ctx.fill();

      // Side racing curbs & rushing trees!
      drawSideScenery(ctx, W, H, horizonY, groundY, laneTopX, laneBotX);

      // Scrolling perspective road lines
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.16)';
      ctx.lineWidth = 2;
      for (let step = 0; step < 8; step++) {
        const rawT = (step / 8 + r.scrollOffset / 8) % 1;
        const t = rawT * rawT;
        const y = horizonY + (groundY - horizonY) * t;
        const lx = (laneTopX[0] + (laneBotX[0] - laneTopX[0]) * t) * W;
        const rx = (laneTopX[3] + (laneBotX[3] - laneTopX[3]) * t) * W;
        ctx.beginPath();
        ctx.moveTo(lx, y);
        ctx.lineTo(rx, y);
        ctx.stroke();
      }

      // Active lane glow
      ctx.fillStyle = now < r.doubleUntil || r.runEnergy > 38
        ? 'rgba(250, 204, 21, 0.24)'
        : 'rgba(56, 189, 248, 0.18)';
      ctx.beginPath();
      ctx.moveTo(W * laneTopX[r.lane], horizonY);
      ctx.lineTo(W * laneTopX[r.lane + 1], horizonY);
      ctx.lineTo(W * laneBotX[r.lane + 1], groundY);
      ctx.lineTo(W * laneBotX[r.lane], groundY);
      ctx.closePath();
      ctx.fill();

      // Lane dashed dividers
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.55)';
      ctx.lineWidth = 2.5;
      ctx.setLineDash([12, 12]);
      for (let l = 1; l <= 2; l++) {
        ctx.beginPath();
        ctx.moveTo(W * laneTopX[l], horizonY);
        ctx.lineTo(W * laneBotX[l], groundY);
        ctx.stroke();
      }
      ctx.setLineDash([]);

      // 2. Subtle Pose Skeleton
      if (pose && pose.landmarks && pose.landmarks.length >= 25) {
        const lms = pose.landmarks;
        ctx.strokeStyle = r.isJumping
          ? 'rgba(52, 211, 153, 0.85)'
          : r.isDucking
            ? 'rgba(192, 132, 252, 0.85)'
            : r.handsUp
              ? 'rgba(250, 204, 21, 0.92)'
              : 'rgba(56, 189, 248, 0.62)';
        ctx.lineWidth = 3.5;
        for (const [a, b] of POSE_CONNECTIONS) {
          if (!lms[a] || !lms[b]) continue;
          if ((lms[a][2] || 1) < 0.35 || (lms[b][2] || 1) < 0.35) continue;
          ctx.beginPath();
          ctx.moveTo(lms[a][0] * W, lms[a][1] * H);
          ctx.lineTo(lms[b][0] * W, lms[b][1] * H);
          ctx.stroke();
        }
      }

      // 3. Approaching 3D Obstacles, Coins & Power-Ups
      const sorted = [...r.items].filter((it) => it.z > 0).sort((a, b) => a.z - b.z);
      for (const it of sorted) {
        const t = Math.max(0, Math.min(1.1, it.z));
        const perspT = t * t * 0.6 + t * 0.4;
        const scale = 0.25 + perspT * 0.95;

        const topL = laneTopX[it.lane];
        const topR = laneTopX[it.lane + 1];
        const botL = laneBotX[it.lane];
        const botR = laneBotX[it.lane + 1];
        const curL = (topL + (botL - topL) * perspT) * W;
        const curR = (topR + (botR - topR) * perspT) * W;
        const cx = (curL + curR) / 2;
        const laneW = curR - curL;
        const baseY = horizonY + (groundY - horizonY) * perspT;

        if (it.kind === 'barrier') drawBarrier(ctx, cx, baseY, laneW, scale);
        else if (it.kind === 'highgate') drawHighGate(ctx, cx, baseY, laneW, scale);
        else if (it.kind === 'train') drawTrain(ctx, cx, baseY, laneW, scale);
        else if (it.kind === 'coin') drawCoin(ctx, cx, baseY, scale, now);
        else drawPowerUp(ctx, cx, baseY, it.kind, scale, now);
      }

      // 4. Runner Character
      const blink = now < r.invulnUntil && Math.floor(now / 110) % 2 === 0;
      if (!blink) {
        drawRunnerCharacter(ctx, laneToX(r.smoothLanePos) * W, groundY, now);
      }

      // 5. Speed lines during Turbo / 2x
      if (r.phase === 'playing' && (r.runEnergy > 38 || now < r.doubleUntil)) {
        ctx.strokeStyle = 'rgba(250, 204, 21, 0.35)';
        ctx.lineWidth = 3.5;
        for (let s = 0; s < 6; s++) {
          const sx = s < 3 ? W * (0.03 + s * 0.025) : W * (0.97 - (s - 3) * 0.025);
          const sy = (now * 0.55 + s * 140) % H;
          ctx.beginPath();
          ctx.moveTo(sx, sy);
          ctx.lineTo(sx, sy + 60);
          ctx.stroke();
        }
      }

      // 6. Sparks & Popups
      for (const p of r.particles) {
        ctx.save();
        ctx.globalAlpha = Math.max(0, p.life);
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x * W, p.y * H, p.size, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
      for (const fl of r.floats) {
        ctx.save();
        ctx.globalAlpha = Math.max(0, fl.life);
        ctx.font = '700 22px Fredoka, sans-serif';
        ctx.textAlign = 'center';
        ctx.strokeStyle = 'rgba(15, 23, 42, 0.85)';
        ctx.lineWidth = 4;
        ctx.strokeText(fl.text, fl.x * W, fl.y * H);
        ctx.fillStyle = fl.color;
        ctx.fillText(fl.text, fl.x * W, fl.y * H);
        ctx.restore();
      }

      // 7. Top Arcade HUD
      const hearts = '❤️'.repeat(r.lives) + '🤍'.repeat(Math.max(0, r.maxLives - r.lives));
      ctx.fillStyle = 'rgba(15, 23, 42, 0.78)';
      drawRoundRect(ctx, 14, 14, 305, 42, 14);
      ctx.fill();
      ctx.font = '700 17px Fredoka, sans-serif';
      ctx.fillStyle = '#ffffff';
      ctx.fillText(`${hearts}  ${Math.round(r.distance)}m  🪙${r.coins}`, 26, 41);

      let pyOff = 64;
      const activePows = [];
      if (r.combo >= 3) activePows.push(`🔥 Combo ×${r.combo}`);
      if (now < r.magnetUntil) activePows.push(`🧲 Magnet ${Math.ceil((r.magnetUntil - now) / 1000)}s`);
      if (now < r.shieldUntil) activePows.push(`🛡️ Perisai ${Math.ceil((r.shieldUntil - now) / 1000)}s`);
      if (now < r.doubleUntil) activePows.push(`⚡ 2× Skor ${Math.ceil((r.doubleUntil - now) / 1000)}s`);
      for (const badge of activePows) {
        ctx.fillStyle = badge.startsWith('🔥') ? 'rgba(234, 88, 12, 0.90)' : 'rgba(14, 165, 233, 0.88)';
        drawRoundRect(ctx, 14, pyOff, 155, 28, 10);
        ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.font = '700 13px Nunito, sans-serif';
        ctx.fillText(badge, 24, pyOff + 19);
        pyOff += 34;
      }

      const stanceTxt = getStanceLabel(now);
      ctx.font = '700 17px Fredoka, sans-serif';
      const sw = ctx.measureText(stanceTxt).width + 28;
      ctx.fillStyle = r.runEnergy > 38 ? 'rgba(245, 158, 11, 0.92)' : 'rgba(79, 70, 229, 0.90)';
      drawRoundRect(ctx, W - sw - 14, 14, sw, 42, 14);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.fillText(stanceTxt, W - sw, 41);

      // Screen flash vignette
      if (r.flashAlpha > 0 && r.flashColor) {
        ctx.fillStyle = r.flashColor;
        ctx.globalAlpha = r.flashAlpha;
        ctx.fillRect(0, 0, W, H);
        ctx.globalAlpha = 1;
      }

      // 8. READY LOBBY OVERLAY (Wait for child to raise both hands OR click MULAI!)
      if (r.phase === 'ready') {
        // Alignment silhouette
        ctx.strokeStyle = r.handsUp ? '#34d399' : 'rgba(56, 189, 248, 0.85)';
        ctx.lineWidth = 4;
        ctx.setLineDash([10, 8]);
        ctx.beginPath();
        ctx.arc(W * 0.5, H * 0.28, H * 0.075, 0, Math.PI * 2);
        ctx.stroke();
        drawRoundRect(ctx, W * 0.39, H * 0.37, W * 0.22, H * 0.40, 28);
        ctx.stroke();
        ctx.setLineDash([]);

        // Glowing START trigger ring at top-center
        const startProg = r.startHoldStart ? Math.min(1, (now - r.startHoldStart) / 950) : 0;
        ctx.fillStyle = 'rgba(15, 23, 42, 0.82)';
        drawRoundRect(ctx, W * 0.14, H * 0.64, W * 0.72, H * 0.24, 20);
        ctx.fill();
        ctx.strokeStyle = r.handsUp ? '#34d399' : '#facc15';
        ctx.lineWidth = 3.5;
        ctx.stroke();

        ctx.textAlign = 'center';
        ctx.fillStyle = '#facc15';
        ctx.font = '700 26px Fredoka, sans-serif';
        ctx.fillText('🙌 ANGKAT KEDUA TANGAN UNTUK MULAI!', W * 0.5, H * 0.73);
        ctx.fillStyle = '#e2e8f0';
        ctx.font = '700 15px Nunito, sans-serif';
        ctx.fillText('Atau klik tombol "▶️ Mulai Main" di bawah • Berdiri 1,5m dari kamera', W * 0.5, H * 0.79);

        // Progress bar inside Ready card when hands are raised
        const barW = W * 0.52;
        const barX = W * 0.24;
        const barY = H * 0.825;
        ctx.fillStyle = 'rgba(255,255,255,0.2)';
        drawRoundRect(ctx, barX, barY, barW, 12, 6);
        ctx.fill();
        if (startProg > 0) {
          ctx.fillStyle = '#34d399';
          drawRoundRect(ctx, barX, barY, Math.max(12, barW * startProg), 12, 6);
          ctx.fill();
        }
        ctx.textAlign = 'start';
      }

      // 9. COUNTDOWN OVERLAY (3... 2... 1!)
      if (r.phase === 'countdown') {
        const elapsed = (now - r.countdownStart) / 1000;
        const num = Math.max(1, Math.ceil(3 - elapsed));
        const frac = (elapsed % 1);
        const popScale = 1.35 - frac * 0.35;

        ctx.save();
        ctx.translate(W * 0.5, H * 0.48);
        ctx.scale(popScale, popScale);
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.font = '700 120px Fredoka, sans-serif';
        ctx.strokeStyle = 'rgba(15, 23, 42, 0.85)';
        ctx.lineWidth = 12;
        ctx.strokeText(String(num), 0, 0);
        ctx.fillStyle = num === 1 ? '#34d399' : '#facc15';
        ctx.fillText(String(num), 0, 0);
        ctx.restore();
      }

      // 10. GAME OVER OVERLAY
      if (r.phase === 'gameover') {
        ctx.fillStyle = 'rgba(15, 23, 42, 0.85)';
        drawRoundRect(ctx, W * 0.12, H * 0.24, W * 0.76, H * 0.48, 22);
        ctx.fill();
        ctx.strokeStyle = '#facc15';
        ctx.lineWidth = 4;
        ctx.stroke();
        ctx.textAlign = 'center';
        ctx.fillStyle = '#facc15';
        ctx.font = '700 30px Fredoka, sans-serif';
        ctx.fillText('🏆 Keren Banget!', W * 0.5, H * 0.35);
        ctx.fillStyle = '#ffffff';
        ctx.font = '700 20px Nunito, sans-serif';
        ctx.fillText(
          `🏃 ${Math.round(r.distance)}m (Rekor: ${r.bestDistance}m)  •  🪙 ${r.coins} Koin`,
          W * 0.5,
          H * 0.45
        );
        ctx.font = '700 17px Nunito, sans-serif';
        ctx.fillStyle = '#93c5fd';
        ctx.fillText(`🦘 ${r.jumps} Lompat  •  🧎 ${r.ducks} Menunduk`, W * 0.5, H * 0.53);
        ctx.fillStyle = '#34d399';
        ctx.font = '700 17px Nunito, sans-serif';
        ctx.fillText('🙌 Angkat Kedua Tangan (atau klik Mulai Main) untuk Main Lagi!', W * 0.5, H * 0.63);
        ctx.textAlign = 'start';
      }

      ctx.restore();
    }

    reset('tk', false);
    return { reset, startNow, update, render, getHudState };
  }

  return { createRunner };
})();
