/* SmartCam Kids — Obstacle Runner Engine (Lari, Lompat, Menunduk, Geser & Angkat Tangan) */

window.SmartCamRunner = (() => {
  const POSE_CONNECTIONS = [
    [11, 12], [11, 13], [13, 15], [12, 14], [14, 16],
    [11, 23], [12, 24], [23, 24],
    [23, 25], [25, 27], [24, 26], [26, 28],
  ];

  const LEVEL_CFG = {
    tk:   { lives: 5, speed: 0.30, spawnMs: 2450, label: 'Santai (TK)' },
    sd1:  { lives: 4, speed: 0.40, spawnMs: 1900, label: 'Seru (SD 1)' },
    sd23: { lives: 3, speed: 0.50, spawnMs: 1450, label: 'Cepat (SD 2–3)' },
  };

  const LANE_NAMES = ['⬅️ Kiri', '⬆️ Tengah', '➡️ Kanan'];

  function createRunner(callbacks = {}) {
    const r = {
      level: 'tk',
      phase: 'calibrating', // 'calibrating' | 'playing' | 'gameover'
      calibSamples: [],
      calibStart: 0,
      baseShoulderY: 0.44,
      baseNoseY: 0.28,
      smoothCenterX: 0.5,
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

      // Game stats
      lives: 5,
      maxLives: 5,
      distance: 0,
      jumps: 0,
      ducks: 0,
      starsCollected: 0,
      invulnUntil: 0,
      restartHoldStart: null,

      // Entities
      items: [],
      lastSpawn: 0,
      lastFrame: 0,
      lastVoiceAt: 0,
      lastCueText: 'Berdiri tegak sebentar...',
      floats: [],
    };

    function reset(level = r.level, keepCalibration = false) {
      r.level = level;
      const cfg = LEVEL_CFG[level] || LEVEL_CFG.tk;
      r.lives = cfg.lives;
      r.maxLives = cfg.lives;
      r.distance = 0;
      r.jumps = 0;
      r.ducks = 0;
      r.starsCollected = 0;
      r.items = [];
      r.floats = [];
      r.invulnUntil = 0;
      r.restartHoldStart = null;
      r.lastSpawn = 0;
      r.lastFrame = 0;
      r.runSamples = [];
      r.runEnergy = 0;

      if (!keepCalibration) {
        r.phase = 'calibrating';
        r.calibSamples = [];
        r.calibStart = 0;
        r.lastCueText = 'Berdiri tegak sebentar untuk kalibrasi...';
      } else {
        r.phase = 'playing';
        r.lastCueText = 'Ayo lari, lompat, dan menunduk!';
      }
    }

    function speakThrottled(text, minGapMs = 1700, now = performance.now()) {
      if (!callbacks.speak) return;
      if (now - r.lastVoiceAt < minGapMs) return;
      r.lastVoiceAt = now;
      callbacks.speak(text);
    }

    function addFloat(text, xNorm, yNorm, color = '#facc15') {
      r.floats.push({ text, x: xNorm, y: yNorm, color, life: 1.0 });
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

      // Smooth horizontal position
      r.smoothCenterX = r.smoothCenterX * 0.65 + centerX * 0.35;
      if (r.smoothCenterX < 0.37) r.lane = 0;
      else if (r.smoothCenterX > 0.63) r.lane = 2;
      else r.lane = 1;

      // Hands up detection
      const leftUp = lWr && lWr[1] < shoulderY - 0.04;
      const rightUp = rWr && rWr[1] < shoulderY - 0.04;
      r.handsUp = Boolean(leftUp && rightUp);

      // Running in place (vertical oscillation of shoulders)
      r.runSamples.push({ y: shoulderY, t: now });
      while (r.runSamples.length > 0 && now - r.runSamples[0].t > 850) {
        r.runSamples.shift();
      }
      if (r.runSamples.length >= 4) {
        let totalDelta = 0;
        for (let i = 1; i < r.runSamples.length; i++) {
          totalDelta += Math.abs(r.runSamples[i].y - r.runSamples[i - 1].y);
        }
        const energyTarget = Math.min(100, Math.max(0, (totalDelta - 0.03) * 420));
        r.runEnergy = r.runEnergy * 0.8 + energyTarget * 0.2;
      } else {
        r.runEnergy *= 0.9;
      }

      // Jump & Duck relative to calibrated baseline
      const rawJump = shoulderY < r.baseShoulderY - 0.072 || noseY < r.baseNoseY - 0.082;
      if (rawJump) {
        r.jumpHoldUntil = now + 380; // forgiving grace window for kids
      }
      r.isJumping = now < r.jumpHoldUntil;
      r.isDucking = !r.isJumping && (noseY > r.baseNoseY + 0.11 || shoulderY > r.baseShoulderY + 0.095);

      if (r.phase === 'playing') {
        if (r.isJumping && !r.wasJumping) {
          r.jumps += 1;
          if (callbacks.onJump) callbacks.onJump();
        }
        if (r.isDucking && !r.wasDucking) {
          r.ducks += 1;
        }
      }
      r.wasJumping = r.isJumping;
      r.wasDucking = r.isDucking;

      return { noseY, shoulderY, centerX };
    }

    function spawnItem(now) {
      const types = ['rock', 'cloud', 'star', 'highstar'];
      // Bias slightly toward stars & rocks/clouds
      const roll = Math.random();
      let kind = 'star';
      if (roll < 0.34) kind = 'rock';
      else if (roll < 0.64) kind = 'cloud';
      else if (roll < 0.84) kind = 'star';
      else kind = 'highstar';

      // In TK level, keep more items in center or player's lane so they practice jump/duck!
      let lane = Math.floor(Math.random() * 3);
      if (r.level === 'tk' && (kind === 'rock' || kind === 'cloud') && Math.random() < 0.65) {
        lane = r.lane;
      }

      r.items.push({
        id: now + Math.random(),
        kind,
        lane,
        z: 0.02, // 0 = far horizon, 1 = player plane
        resolved: false,
        announced: false,
      });
    }

    function update(pose, now) {
      const dt = r.lastFrame ? Math.min(0.08, (now - r.lastFrame) / 1000) : 0.016;
      r.lastFrame = now;

      const metrics = analyzePose(pose, now);

      // Update floating texts
      for (let i = r.floats.length - 1; i >= 0; i--) {
        r.floats[i].y -= dt * 0.18;
        r.floats[i].life -= dt * 1.1;
        if (r.floats[i].life <= 0) r.floats.splice(i, 1);
      }

      if (r.phase === 'calibrating') {
        if (metrics) {
          if (!r.calibStart) r.calibStart = now;
          r.calibSamples.push(metrics);
          const pct = Math.min(100, ((now - r.calibStart) / 1300) * 100);
          r.lastCueText = `Berdiri tegak sebentar... ${Math.round(pct)}%`;
          if (now - r.calibStart >= 1300 && r.calibSamples.length >= 3) {
            const avgSh = r.calibSamples.reduce((s, m) => s + m.shoulderY, 0) / r.calibSamples.length;
            const avgNo = r.calibSamples.reduce((s, m) => s + m.noseY, 0) / r.calibSamples.length;
            r.baseShoulderY = avgSh;
            r.baseNoseY = avgNo;
            r.phase = 'playing';
            r.lastSpawn = now - 600;
            r.lastCueText = '🏃 Mulai! Lari, lompat & menunduk!';
            speakThrottled('Ayo mulai! Lari, lompat, dan menunduk!', 500, now);
          }
        } else {
          r.calibStart = 0;
          r.calibSamples = [];
          r.lastCueText = 'Mundur sedikit agar badan terlihat di kamera!';
        }
        return getHudState();
      }

      if (r.phase === 'gameover') {
        if (r.handsUp) {
          if (!r.restartHoldStart) r.restartHoldStart = now;
          if (now - r.restartHoldStart >= 1300) {
            reset(r.level, true);
            speakThrottled('Ayo main lagi!', 500, now);
          }
        } else {
          r.restartHoldStart = null;
        }
        return getHudState();
      }

      // Playing phase
      const cfg = LEVEL_CFG[r.level] || LEVEL_CFG.tk;
      const turbo = r.runEnergy > 38;
      const speedMult = turbo ? 1.25 : 1.0;
      r.distance += dt * (turbo ? 11 : 6.5);

      if (now - r.lastSpawn >= cfg.spawnMs) {
        r.lastSpawn = now;
        spawnItem(now);
      }

      // Move items & resolve collisions
      for (let i = r.items.length - 1; i >= 0; i--) {
        const it = r.items[i];
        it.z += dt * cfg.speed * speedMult;

        // Early voice cue when obstacle approaches player's lane
        if (!it.announced && it.z > 0.42 && it.lane === r.lane) {
          it.announced = true;
          if (it.kind === 'rock') {
            r.lastCueText = '🦘 LOMPAT! Ada batu di depan!';
            speakThrottled('Lompat!', 1400, now);
          } else if (it.kind === 'cloud') {
            r.lastCueText = '🧎 MENUNDUK! Awas awan petir!';
            speakThrottled('Menunduk!', 1400, now);
          } else if (it.kind === 'highstar') {
            r.lastCueText = '🙌 ANGKAT TANGAN! Ambil bintang tinggi!';
            speakThrottled('Angkat tangan!', 1600, now);
          }
        }

        // Collision / scoring zone
        if (!it.resolved && it.z >= 0.80 && it.z <= 0.96) {
          if (it.lane === r.lane) {
            if (it.kind === 'star') {
              it.resolved = true;
              const pts = turbo ? 20 : 10;
              r.starsCollected += 1;
              addFloat(turbo ? '⭐ +20 TURBO!' : '⭐ +10!', laneToX(it.lane), 0.68, '#facc15');
              if (callbacks.onScore) callbacks.onScore(pts);
            } else if (it.kind === 'highstar') {
              if (r.handsUp || r.isJumping) {
                it.resolved = true;
                r.starsCollected += 1;
                addFloat('🌟 +20 KEREN!', laneToX(it.lane), 0.42, '#34d399');
                if (callbacks.onScore) callbacks.onScore(20);
              }
            } else if (it.kind === 'rock') {
              if (r.isJumping) {
                it.resolved = true;
                addFloat('🦘 LOMPAT HEBAT! +10', laneToX(it.lane), 0.60, '#34d399');
                if (callbacks.onScore) callbacks.onScore(10);
              } else if (now > r.invulnUntil) {
                it.resolved = true;
                handleHit(now, 'Aduh kena batu! Coba lompat ya!');
              }
            } else if (it.kind === 'cloud') {
              if (r.isDucking) {
                it.resolved = true;
                addFloat('🧎 MENUNDUK KEREN! +10', laneToX(it.lane), 0.52, '#34d399');
                if (callbacks.onScore) callbacks.onScore(10);
              } else if (now > r.invulnUntil) {
                it.resolved = true;
                handleHit(now, 'Awas awan petir! Coba menunduk ya!');
              }
            }
          }
        }

        if (it.z > 1.12 || it.resolved) {
          if (it.resolved && (it.kind === 'star' || it.kind === 'highstar')) {
            r.items.splice(i, 1);
          } else if (it.z > 1.12) {
            r.items.splice(i, 1);
          }
        }
      }

      return getHudState();
    }

    function handleHit(now, msg) {
      r.lives = Math.max(0, r.lives - 1);
      r.invulnUntil = now + 1300;
      r.lastCueText = `💥 ${msg}`;
      addFloat('💥 -1 ❤️', laneToX(r.lane), 0.55, '#f87171');
      if (callbacks.onHit) callbacks.onHit();
      speakThrottled(msg, 1200, now);

      if (r.lives <= 0) {
        r.phase = 'gameover';
        r.lastCueText = '🏆 Permainan Selesai! Angkat kedua tangan untuk main lagi!';
        if (callbacks.onGameOver) callbacks.onGameOver(Math.round(r.distance));
        speakThrottled(`Hebat sekali! Kamu sudah berlari ${Math.round(r.distance)} meter! Angkat kedua tangan untuk main lagi.`, 300, now);
      }
    }

    function laneToX(lane) {
      return lane === 0 ? 0.22 : lane === 1 ? 0.50 : 0.78;
    }

    function getStanceLabel() {
      if (r.phase === 'calibrating') return '🧍 Kalibrasi...';
      if (r.phase === 'gameover') return '🏁 Selesai!';
      if (r.isJumping) return '🦘 LOMPAT!';
      if (r.isDucking) return '🧎 MENUNDUK!';
      if (r.handsUp) return '🙌 ANGKAT TANGAN!';
      if (r.runEnergy > 38) return '🔥 LARI TURBO!';
      return `🧍 ${LANE_NAMES[r.lane]}`;
    }

    function getHudState() {
      return {
        phase: r.phase,
        lives: r.lives,
        maxLives: r.maxLives,
        distance: Math.round(r.distance),
        jumps: r.jumps,
        ducks: r.ducks,
        starsCollected: r.starsCollected,
        runEnergy: Math.round(r.runEnergy),
        stance: getStanceLabel(),
        cue: r.lastCueText,
        restartPct: r.restartHoldStart ? Math.min(100, ((performance.now() - r.restartHoldStart) / 1300) * 100) : 0,
      };
    }

    function render(ctx, W, H, pose, now) {
      // 1. Draw AR 3-lane perspective track at bottom
      const horizonY = H * 0.34;
      const groundY = H * 0.94;
      ctx.save();
      ctx.fillStyle = 'rgba(15, 23, 42, 0.34)';
      ctx.beginPath();
      ctx.moveTo(W * 0.34, horizonY);
      ctx.lineTo(W * 0.66, horizonY);
      ctx.lineTo(W * 0.96, groundY);
      ctx.lineTo(W * 0.04, groundY);
      ctx.closePath();
      ctx.fill();

      // Highlight player's active lane
      const laneTopX = [0.34, 0.447, 0.553, 0.66];
      const laneBotX = [0.04, 0.347, 0.653, 0.96];
      ctx.fillStyle = r.runEnergy > 38 ? 'rgba(250, 204, 21, 0.24)' : 'rgba(56, 189, 248, 0.20)';
      ctx.beginPath();
      ctx.moveTo(W * laneTopX[r.lane], horizonY);
      ctx.lineTo(W * laneTopX[r.lane + 1], horizonY);
      ctx.lineTo(W * laneBotX[r.lane + 1], groundY);
      ctx.lineTo(W * laneBotX[r.lane], groundY);
      ctx.closePath();
      ctx.fill();

      // Lane divider lines
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.45)';
      ctx.lineWidth = 2;
      for (let l = 1; l <= 2; l++) {
        ctx.beginPath();
        ctx.moveTo(W * laneTopX[l], horizonY);
        ctx.lineTo(W * laneBotX[l], groundY);
        ctx.stroke();
      }
      ctx.restore();

      // 2. Draw subtle neon Pose Skeleton
      if (pose && pose.landmarks && pose.landmarks.length >= 25) {
        const lms = pose.landmarks;
        ctx.save();
        ctx.strokeStyle = r.isJumping
          ? '#34d399'
          : r.isDucking
            ? '#c084fc'
            : r.handsUp
              ? '#facc15'
              : 'rgba(56, 189, 248, 0.78)';
        ctx.lineWidth = 4;
        for (const [a, b] of POSE_CONNECTIONS) {
          if (!lms[a] || !lms[b]) continue;
          if ((lms[a][2] || 1) < 0.35 || (lms[b][2] || 1) < 0.35) continue;
          ctx.beginPath();
          ctx.moveTo(lms[a][0] * W, lms[a][1] * H);
          ctx.lineTo(lms[b][0] * W, lms[b][1] * H);
          ctx.stroke();
        }
        ctx.restore();
      }

      // 3. Draw approaching obstacles & stars (sorted far -> near)
      const sorted = [...r.items].sort((a, b) => a.z - b.z);
      for (const it of sorted) {
        const t = Math.max(0, Math.min(1.1, it.z));
        const scale = 0.25 + t * 0.95;
        const topCenter = (laneTopX[it.lane] + laneTopX[it.lane + 1]) / 2;
        const botCenter = (laneBotX[it.lane] + laneBotX[it.lane + 1]) / 2;
        const cx = (topCenter + (botCenter - topCenter) * t) * W;

        let baseY = horizonY + (groundY - horizonY) * t;
        if (it.kind === 'cloud') baseY -= H * 0.20 * scale;
        else if (it.kind === 'highstar') baseY -= H * 0.24 * scale;
        else if (it.kind === 'star') baseY -= H * 0.08 * scale;

        const rad = Math.max(14, W * 0.055 * scale);

        ctx.save();
        // Glow circle
        ctx.beginPath();
        ctx.arc(cx, baseY, rad, 0, Math.PI * 2);
        if (it.kind === 'rock') ctx.fillStyle = 'rgba(239, 68, 68, 0.85)';
        else if (it.kind === 'cloud') ctx.fillStyle = 'rgba(147, 51, 234, 0.85)';
        else if (it.kind === 'highstar') ctx.fillStyle = 'rgba(16, 185, 129, 0.88)';
        else ctx.fillStyle = 'rgba(245, 158, 11, 0.88)';
        ctx.fill();
        ctx.lineWidth = 3;
        ctx.strokeStyle = '#ffffff';
        ctx.stroke();

        // Emoji inside
        const em = it.kind === 'rock' ? '🪨' : it.kind === 'cloud' ? '⚡' : it.kind === 'highstar' ? '🌟' : '⭐';
        ctx.font = `${Math.round(rad * 1.1)}px sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(em, cx, baseY + 2);

        // Action label when close
        if (t > 0.35) {
          const lbl =
            it.kind === 'rock' ? 'LOMPAT!' :
            it.kind === 'cloud' ? 'MENUNDUK!' :
            it.kind === 'highstar' ? 'ANGKAT TANGAN!' : '';
          if (lbl) {
            ctx.font = `700 ${Math.max(12, Math.round(14 * scale))}px Fredoka, sans-serif`;
            ctx.fillStyle = '#ffffff';
            ctx.strokeStyle = 'rgba(15, 23, 42, 0.85)';
            ctx.lineWidth = 4;
            ctx.strokeText(lbl, cx, baseY - rad - 10);
            ctx.fillText(lbl, cx, baseY - rad - 10);
          }
        }
        ctx.restore();
      }

      // 4. Draw Player Runner Avatar Marker at bottom of active lane
      const px = laneToX(r.lane) * W;
      const py = groundY - (r.isJumping ? H * 0.14 : r.isDucking ? H * 0.01 : H * 0.05);
      const blink = now < r.invulnUntil && Math.floor(now / 110) % 2 === 0;
      if (!blink) {
        ctx.save();
        ctx.beginPath();
        ctx.arc(px, py, 28, 0, Math.PI * 2);
        ctx.fillStyle = r.handsUp ? '#facc15' : r.isJumping ? '#10b981' : r.isDucking ? '#a855f7' : '#3b82f6';
        ctx.fill();
        ctx.lineWidth = 4;
        ctx.strokeStyle = '#ffffff';
        ctx.stroke();
        ctx.font = '28px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        const avatar = r.isJumping ? '🦘' : r.isDucking ? '🧎' : r.handsUp ? '🙌' : '🏃';
        ctx.fillText(avatar, px, py + 2);
        ctx.restore();
      }

      // 5. Top HUD strip on Canvas (Lives + Distance + Stance)
      ctx.save();
      const hearts = '❤️'.repeat(r.lives) + '🤍'.repeat(Math.max(0, r.maxLives - r.lives));
      ctx.font = '700 18px Fredoka, sans-serif';
      ctx.fillStyle = 'rgba(15, 23, 42, 0.72)';
      ctx.fillRect(14, 14, 210, 38);
      ctx.fillStyle = '#ffffff';
      ctx.fillText(`${hearts}  ${Math.round(r.distance)}m`, 24, 39);

      // Stance pill top-right
      const stanceTxt = getStanceLabel();
      const sw = ctx.measureText(stanceTxt).width + 26;
      ctx.fillStyle = r.runEnergy > 38 ? 'rgba(245, 158, 11, 0.92)' : 'rgba(79, 70, 229, 0.88)';
      ctx.fillRect(W - sw - 14, 14, sw, 38);
      ctx.fillStyle = '#ffffff';
      ctx.fillText(stanceTxt, W - sw - 2, 39);
      ctx.restore();

      // 6. Floating Score/Action Popups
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

      // 7. Calibration or Game Over Center Overlay
      if (r.phase === 'calibrating') {
        ctx.save();
        ctx.fillStyle = 'rgba(15, 23, 42, 0.65)';
        ctx.fillRect(W * 0.14, H * 0.36, W * 0.72, H * 0.24);
        ctx.strokeStyle = '#38bdf8';
        ctx.lineWidth = 3;
        ctx.strokeRect(W * 0.14, H * 0.36, W * 0.72, H * 0.24);
        ctx.fillStyle = '#ffffff';
        ctx.font = '700 24px Fredoka, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('🧍 Berdiri Tegak Sebentar!', W * 0.5, H * 0.46);
        ctx.font = '600 16px Nunito, sans-serif';
        ctx.fillStyle = '#fde047';
        ctx.fillText(r.lastCueText, W * 0.5, H * 0.54);
        ctx.restore();
      } else if (r.phase === 'gameover') {
        ctx.save();
        ctx.fillStyle = 'rgba(15, 23, 42, 0.82)';
        ctx.fillRect(W * 0.12, H * 0.26, W * 0.76, H * 0.44);
        ctx.strokeStyle = '#facc15';
        ctx.lineWidth = 4;
        ctx.strokeRect(W * 0.12, H * 0.26, W * 0.76, H * 0.44);
        ctx.textAlign = 'center';
        ctx.fillStyle = '#facc15';
        ctx.font = '700 30px Fredoka, sans-serif';
        ctx.fillText('🏆 Keren Banget!', W * 0.5, H * 0.38);
        ctx.fillStyle = '#ffffff';
        ctx.font = '700 20px Nunito, sans-serif';
        ctx.fillText(
          `🏃 ${Math.round(r.distance)}m  •  🦘 ${r.jumps} Lompat  •  🧎 ${r.ducks} Menunduk`,
          W * 0.5,
          H * 0.49
        );
        ctx.fillStyle = '#34d399';
        ctx.font = '700 17px Nunito, sans-serif';
        ctx.fillText('🙌 Angkat Kedua Tangan (atau klik Mulai Ulang) untuk main lagi!', W * 0.5, H * 0.61);
        ctx.restore();
      }
    }

    reset('tk', false);
    return { reset, update, render, getHudState };
  }

  return { createRunner };
})();
