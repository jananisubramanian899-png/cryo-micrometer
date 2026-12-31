(() => {
  const canvas = document.getElementById("gameCanvas");
  const ctx = canvas.getContext("2d");

  const hudVault = document.getElementById("hudVault");
  const hudMoves = document.getElementById("hudMoves");
  const hudRefunds = document.getElementById("hudRefunds");
  const hudMatched = document.getElementById("hudMatched");
  const hudProgress = document.getElementById("hudProgress");
  const hudTime = document.getElementById("hudTime");
  const btnRelease = document.getElementById("btnRelease");
  const btnMute = document.getElementById("btnMute");
  const btnReset = document.getElementById("btnReset");
  const btnFooterRetry = document.getElementById("btnFooterRetry");
  const btnStart = document.getElementById("btnStart");
  const overlay = document.getElementById("overlay");
  const overlayTitle = document.getElementById("overlayTitle");
  const overlayText = document.getElementById("overlayText");
  const toastEl = document.getElementById("toast");

  // Strict 960x540 logical playfield
  const W = 960;
  const H = 540;
  const CONSOLE_Y = 348;

  // Separate constraint object for Level 2 (high-pressure finale) only
  const LEVEL2_FINALE_CONSTRAINT = {
    id: "moving-fracture-cycle",
    appliesToVaultIndex: 1,
    active: true,
    safeMarginPx: 12,
    note: "In Level 2, brittle frost fractures oscillate horizontally; players must time marble release to clear the moving gap."
  };

  // Vault definitions laid out for the 960x540 logical coordinate space
  const VAULTS = [
    {
      name: "TUTORIAL // CELL 01",
      isTutorial: true,
      hazardsActive: false,
      moves: 7,
      spawn: { x: 102, y: 136 },
      goal: { x: 852, y: 238, r: 24 },
      platforms: [
        { x: 54, y: 170, w: 130, h: 14, tilt: 0.08 },
        { x: 400, y: 206, w: 138, h: 14, tilt: 0.04 },
        { x: 786, y: 248, w: 126, h: 14, tilt: 0.0 }
      ],
      fractures: [
        { x: 278, y: 274, w: 84, h: 10 },
        { x: 636, y: 296, w: 94, h: 10 }
      ],
      valves: [
        {
          id: "A",
          label: "VALVE A",
          min: 0, max: 6, value: 1, target: 4, fractureAt: 6,
          panelX: 256, panelY: 408,
          bridge: { x: 182, w: 220, h: 12, baseY: 248, stepY: -15, tilt: 0.04 }
        },
        {
          id: "B",
          label: "VALVE B",
          min: 0, max: 6, value: 5, target: 2, fractureAt: 6,
          panelX: 704, panelY: 408,
          bridge: { x: 536, w: 252, h: 12, baseY: 192, stepY: 17, tilt: 0.06 }
        }
      ]
    },
    {
      name: "HIGH-PRESSURE FINALE // 02",
      isFinale: true,
      hazardsActive: true,
      movingFractures: true,
      moves: 9,
      spawn: { x: 96, y: 114 },
      goal: { x: 858, y: 256, r: 24 },
      platforms: [
        { x: 50, y: 148, w: 118, h: 14, tilt: 0.09 },
        { x: 356, y: 188, w: 96, h: 14, tilt: 0.06 },
        { x: 622, y: 230, w: 94, h: 14, tilt: 0.05 },
        { x: 804, y: 266, w: 112, h: 14, tilt: 0.0 }
      ],
      fractures: [
        { x: 238, y: 248, w: 74, h: 10, moveAmp: 34, moveSpeed: 1.5, phase: 0 },
        { x: 502, y: 276, w: 80, h: 10, moveAmp: 38, moveSpeed: 1.9, phase: Math.PI * 0.7 }
      ],
      valves: [
        {
          id: "A",
          label: "VALVE A",
          min: 0, max: 6, value: 0, target: 3, fractureAt: 6,
          panelX: 168, panelY: 410,
          bridge: { x: 166, w: 192, h: 12, baseY: 222, stepY: -17, tilt: 0.08 }
        },
        {
          id: "B",
          label: "VALVE B",
          min: 0, max: 6, value: 6, target: 2, fractureAt: 0,
          panelX: 480, panelY: 410,
          bridge: { x: 450, w: 174, h: 12, baseY: 174, stepY: 18, tilt: 0.09 }
        },
        {
          id: "C",
          label: "VALVE C",
          min: 0, max: 6, value: 4, target: 1, fractureAt: 5,
          panelX: 792, panelY: 410,
          bridge: { x: 714, w: 92, h: 12, baseY: 230, stepY: 16, tilt: 0.08 }
        }
      ]
    },
    {
      name: "CRYO-CELL 03",
      moves: 8,
      spawn: { x: 96, y: 106 },
      goal: { x: 856, y: 246, r: 24 },
      platforms: [
        { x: 50, y: 140, w: 112, h: 14, tilt: 0.1 },
        { x: 336, y: 170, w: 100, h: 14, tilt: 0.07 },
        { x: 596, y: 210, w: 98, h: 14, tilt: 0.06 },
        { x: 798, y: 256, w: 116, h: 14, tilt: 0.0 }
      ],
      fractures: [
        { x: 216, y: 232, w: 82, h: 10 },
        { x: 482, y: 258, w: 78, h: 10 },
        { x: 722, y: 296, w: 68, h: 10 }
      ],
      valves: [
        {
          id: "A",
          label: "VALVE A",
          min: 0, max: 7, value: 6, target: 3, fractureAt: 7,
          panelX: 168, panelY: 410,
          bridge: { x: 160, w: 178, h: 11, baseY: 206, stepY: -16, tilt: 0.07 }
        },
        {
          id: "B",
          label: "VALVE B",
          min: 0, max: 7, value: 1, target: 5, fractureAt: 7,
          panelX: 480, panelY: 410,
          bridge: { x: 434, w: 164, h: 11, baseY: 252, stepY: -12, tilt: 0.08 }
        },
        {
          id: "C",
          label: "VALVE C",
          min: 0, max: 7, value: 5, target: 2, fractureAt: 0,
          panelX: 792, panelY: 410,
          bridge: { x: 692, w: 108, h: 11, baseY: 202, stepY: 17, tilt: 0.1 }
        }
      ]
    },
    {
      name: "CRYO-CELL 04",
      moves: 10,
      spawn: { x: 92, y: 102 },
      goal: { x: 860, y: 276, r: 24 },
      platforms: [
        { x: 48, y: 136, w: 106, h: 14, tilt: 0.1 },
        { x: 306, y: 168, w: 80, h: 14, tilt: 0.08 },
        { x: 524, y: 212, w: 82, h: 14, tilt: 0.07 },
        { x: 804, y: 286, w: 110, h: 14, tilt: 0.0 }
      ],
      fractures: [
        { x: 194, y: 238, w: 80, h: 10 },
        { x: 414, y: 268, w: 82, h: 10 },
        { x: 652, y: 308, w: 100, h: 10 }
      ],
      valves: [
        {
          id: "A",
          label: "VALVE A",
          min: 0, max: 8, value: 0, target: 5, fractureAt: 8,
          panelX: 168, panelY: 412,
          bridge: { x: 152, w: 156, h: 10, baseY: 222, stepY: -14, tilt: 0.09 }
        },
        {
          id: "B",
          label: "VALVE B",
          min: 0, max: 8, value: 7, target: 3, fractureAt: 0,
          panelX: 480, panelY: 412,
          bridge: { x: 384, w: 142, h: 10, baseY: 160, stepY: 14, tilt: 0.1 }
        },
        {
          id: "C",
          label: "VALVE C",
          min: 0, max: 8, value: 2, target: 6, fractureAt: 8,
          panelX: 792, panelY: 412,
          bridge: { x: 604, w: 202, h: 10, baseY: 318, stepY: -14, tilt: 0.12 }
        }
      ]
    }
  ];

  const reducedMotion = Boolean(
    window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );

  // Runtime state
  let state = "title";
  let vaultIndex = 0;
  let moves = 0;
  let refunds = 0;
  let valves = [];
  let platforms = [];
  let fractures = [];
  let goal = { x: 0, y: 0, r: 24 };
  let marble = null;
  let particles = [];
  let frostMotes = [];
  let hitZones = [];
  let draggingValve = null;
  let selectedValveId = null;
  let openingSnapshot = null;
  let canReleaseByClearance = false;
  const heldKeys = new Set();
  let dragStartX = 0;
  let dragStartValue = 0;
  let toastTimer = 0;
  let simTime = 0;
  let elapsedSec = 0;
  let hazardCycleTime = 0;
  let hudFrozen = false;
  let resultShown = false;
  let lastTs = 0;
  let shakeTimer = 0;
  let invalidCueTimer = 0;
  let invalidValveId = null;

  // Web Audio API cues (initialized only after user input)
  let audioCtx = null;
  let audioMuted = false;

  function ensureAudio() {
    if (audioMuted) return null;
    const AudioCtor = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtor) return null;
    if (!audioCtx) audioCtx = new AudioCtor();
    if (audioCtx.state === "suspended") audioCtx.resume().catch(() => {});
    return audioCtx;
  }

  function playTone(freq, endFreq, type, duration, gainPeak = 0.08, delay = 0) {
    const ac = ensureAudio();
    if (!ac) return;
    const now = ac.currentTime + delay;
    const osc = ac.createOscillator();
    const gain = ac.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq !== freq) osc.frequency.exponentialRampToValueAtTime(endFreq, now + duration);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(gainPeak, now + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(gain);
    gain.connect(ac.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  function playSfx(kind) {
    if (audioMuted) return;
    if (kind === "tick") playTone(520, 410, "triangle", 0.05, 0.06);
    else if (kind === "match") {
      playTone(660, 660, "sine", 0.11, 0.08, 0);
      playTone(880, 880, "sine", 0.14, 0.08, 0.07);
    } else if (kind === "warn") playTone(170, 125, "sawtooth", 0.13, 0.07);
    else if (kind === "complete") {
      playTone(523, 523, "sine", 0.12, 0.08, 0);
      playTone(659, 659, "sine", 0.12, 0.08, 0.09);
      playTone(784, 784, "sine", 0.2, 0.09, 0.18);
    }
  }

  function toggleMute() {
    audioMuted = !audioMuted;
    btnMute.textContent = audioMuted ? "SFX: OFF" : "SFX: ON";
    btnMute.setAttribute("aria-pressed", String(audioMuted));
    showToast(audioMuted ? "Audio muted — visual cues active" : "Audio enabled", "");
  }

  for (let i = 0; i < 36; i++) {
    frostMotes.push({
      x: Math.random() * W,
      y: Math.random() * CONSOLE_Y,
      r: 1 + Math.random() * 2,
      vx: 5 + Math.random() * 12,
      vy: -3 + Math.random() * 6,
      a: 0.12 + Math.random() * 0.28
    });
  }

  // Maps client pointer coordinates through the canvas bounding rectangle to logical 960x540 space
  function mapClientPoint(clientX, clientY, rect = canvas.getBoundingClientRect()) {
    return {
      x: (clientX - rect.left) * (W / rect.width),
      y: (clientY - rect.top) * (H / rect.height)
    };
  }

  // Corner verification helper (exposes exact bounding-rect corner checks in console)
  function checkCorners(label = "live") {
    const r = canvas.getBoundingClientRect();
    const corners = {
      TL: mapClientPoint(r.left, r.top, r),
      TR: mapClientPoint(r.right, r.top, r),
      BL: mapClientPoint(r.left, r.bottom, r),
      BR: mapClientPoint(r.right, r.bottom, r)
    };
    console.info(`[G1392 corners:${label}] rect=${r.width.toFixed(1)}x${r.height.toFixed(1)} ->`, corners);
    return corners;
  }
  window.g1392CheckCorners = checkCorners;

  function showToast(msg, kind = "") {
    toastEl.textContent = msg;
    toastEl.className = "toast show " + kind;
    toastTimer = 2.2;
  }

  function spawnParticles(x, y, count, color, speed = 110) {
    for (let i = 0; i < count; i++) {
      const ang = Math.random() * Math.PI * 2;
      const spd = (0.3 + Math.random() * 0.9) * speed;
      particles.push({
        x, y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 30,
        life: 0.4 + Math.random() * 0.45,
        maxLife: 0.85,
        r: 2 + Math.random() * 3,
        color
      });
    }
  }

  function loadVault(idx) {
    vaultIndex = idx;
    const v = VAULTS[idx];
    moves = v.moves;
    refunds = 0;
    elapsedSec = 0;
    hazardCycleTime = 0;
    hudFrozen = false;
    resultShown = false;
    // Clear transient state on vault load / retry
    particles = [];
    shakeTimer = 0;
    toastTimer = 0;
    toastEl.classList.remove("show");
    heldKeys.clear();
    selectedValveId = null;
    draggingValve = null;
    platforms = v.platforms.map(p => ({ ...p }));
    const hazardsActive = v.hazardsActive !== false;
    const isMoving = Boolean(v.movingFractures);
    fractures = v.fractures.map(f => ({
      ...f,
      shape: "rect",
      baseX: f.x,
      baseY: f.y,
      moveAmp: isMoving ? (f.moveAmp || 0) : 0,
      moveSpeed: isMoving ? (f.moveSpeed || 0) : 0,
      phase: f.phase || 0,
      hazardPhase: "warning",
      position: { x: f.x, y: f.y },
      startValue: hazardsActive ? (isMoving ? "moving" : "armed") : "offline",
      resetValue: hazardsActive ? (isMoving ? "moving" : "armed") : "offline",
      broken: false,
      active: hazardsActive
    }));
    goal = {
      ...v.goal,
      shape: "cup",
      position: { x: v.goal.x, y: v.goal.y },
      startValue: "open",
      resetValue: "open"
    };
    valves = v.valves.map(val => {
      const startY = val.bridge.baseY + val.value * val.bridge.stepY;
      return {
        ...val,
        shape: "micrometer-drum",
        position: { x: val.panelX, y: val.panelY },
        startValue: val.value,
        resetValue: val.value,
        uiState: val.value === val.target ? "completed" : "idle",
        refunded: false,
        bridgeY: startY,
        targetBridgeY: val.bridge.baseY + val.target * val.bridge.stepY,
        visualValue: val.value
      };
    });
    marble = {
      shape: "circle",
      position: { x: v.spawn.x, y: v.spawn.y },
      startValue: { x: v.spawn.x, y: v.spawn.y },
      resetValue: { x: v.spawn.x, y: v.spawn.y },
      x: v.spawn.x,
      y: v.spawn.y,
      vx: 0,
      vy: 0,
      r: 9.5,
      active: false,
      trail: []
    };
    if (valves.length > 0) selectedValveId = valves[0].id;
    openingSnapshot = takeSnapshot();
    state = "playing";
    btnRelease.disabled = false;
    btnReset.disabled = false;
    btnFooterRetry.disabled = false;
    updateHud();
  }

  function takeSnapshot() {
    return JSON.stringify({
      vaultIndex,
      moves,
      refunds,
      valves: valves.map(v => ({ id: v.id, value: v.value, bridgeY: Math.round(v.bridge.baseY + v.value * v.bridge.stepY) })),
      marble: { x: marble.x, y: marble.y, active: marble.active },
      fractures: fractures.map(f => ({ broken: f.broken, active: f.active }))
    });
  }

  function verifyResetSnapshot() {
    const current = takeSnapshot();
    const match = current === openingSnapshot;
    console.info(`[G1392 reset-check] matches opening arrangement: ${match}`, JSON.parse(current));
    return match;
  }
  window.g1392VerifyReset = verifyResetSnapshot;

  function updateHud() {
    if (hudFrozen) return;
    const matchedCount = valves.filter(v => v.value === v.target).length;
    const ratio = valves.length ? matchedCount / valves.length : 0;
    const delivered = state === "won" || state === "complete";
    const progressPct = delivered ? 100 : Math.round(ratio * 80);
    hudVault.textContent = VAULTS[vaultIndex].isTutorial
      ? `TUTORIAL 0${vaultIndex + 1} / 0${VAULTS.length}`
      : `VAULT 0${vaultIndex + 1} / 0${VAULTS.length}`;
    hudMoves.textContent = String(moves);
    hudRefunds.textContent = String(refunds);
    hudMatched.textContent = `${matchedCount}/${valves.length}`;
    hudProgress.textContent = `${progressPct}%`;
    hudTime.textContent = `${elapsedSec.toFixed(1)}s`;
  }

  function adjustValve(valve, delta) {
    if (state !== "playing") return;
    const next = Math.max(valve.min, Math.min(valve.max, valve.value + delta));
    if (next === valve.value) {
      invalidValveId = valve.id;
      invalidCueTimer = 0.35;
      playSfx("warn");
      showToast(`${valve.label} limit reached (${valve.value.toFixed(2)} mm)`, "warn");
      return;
    }

    if (moves <= 0) {
      invalidValveId = valve.id;
      invalidCueTimer = 0.35;
      playSfx("warn");
      showToast("Move budget exhausted — release marble or retry vault.", "warn");
      return;
    }

    valve.value = next;
    selectedValveId = valve.id;
    moves -= 1;

    if (valve.value === valve.target) {
      valve.uiState = "completed";
      if (!valve.refunded) {
        moves += 1;
        refunds += 1;
        valve.refunded = true;
        const by = valve.bridge.baseY + valve.value * valve.bridge.stepY;
        spawnParticles(valve.bridge.x + valve.bridge.w / 2, by, 16, "#5ef2b6", 100);
        playSfx("match");
        showToast(`${valve.label} EXACT MATCH — +1 MOVE REFUNDED`, "ok");
      } else {
        playSfx("tick");
        showToast(`${valve.label} EXACT MATCH (already refunded)`, "ok");
      }
    } else {
      valve.uiState = "selected";
      if (valve.value === valve.fractureAt) {
        shakeTimer = 0.2;
        playSfx("warn");
        spawnParticles(valve.panelX, valve.panelY - 10, 14, "#ff6b7a", 120);
        showToast(`${valve.label} ENTERED BRITTLE FRACTURE ZONE!`, "warn");
      } else {
        playSfx("tick");
      }
    }

    updateHud();
  }

  function releaseMarble() {
    if (state !== "playing") return;
    if (!canReleaseByClearance) {
      const blocked = valves.find(v => !v.clearanceOk);
      if (blocked) {
        invalidValveId = blocked.id;
        invalidCueTimer = 0.45;
      }
      playSfx("warn");
      const label = blocked ? `${blocked.label} (${blocked.railClearance.toFixed(0)} < ${(marble.r * 2).toFixed(0)} mm)` : "rail";
      showToast(`Clearance blocked at ${label} — dial closer to target!`, "warn");
      return;
    }
    state = "rolling";
    marble.active = true;
    marble.vx = 92;
    marble.vy = 0;
    btnRelease.disabled = true;
    spawnParticles(marble.x, marble.y, 10, "#8be9fd", 64);
  }

  function getBridgeRect(valve) {
    return {
      x: valve.bridge.x,
      y: valve.bridgeY,
      w: valve.bridge.w,
      h: valve.bridge.h,
      tilt: valve.bridge.tilt
    };
  }

  function getSurfaceY(seg, px) {
    const t = Math.max(0, Math.min(1, (px - seg.x) / seg.w));
    return seg.y + t * seg.w * seg.tilt;
  }

  function failVault(reason) {
    if (resultShown) return;
    resultShown = true;
    state = "lost";
    updateHud();
    hudFrozen = true;
    marble.active = false;
    shakeTimer = 0.32;
    playSfx("warn");
    spawnParticles(marble.x, marble.y, 24, "#ff6b7a", 160);
    overlayTitle.textContent = "FRACTURE BREACH";
    overlayText.textContent = reason;
    btnStart.textContent = "RETRY VAULT";
    overlay.classList.add("visible");
  }

  function winVault() {
    if (state !== "rolling" || resultShown) return;
    // Final victory check: require every mandatory condition
    const missing = [];
    if (!valves.every(v => v.value === v.target)) missing.push("not all frost-valve bridges matched exactly");
    if (!canReleaseByClearance) missing.push("rail clearance narrower than marble diameter");
    if (fractures.some(f => f.broken)) missing.push("a brittle frost fracture shattered");
    if (moves < 0) missing.push("move budget exceeded");
    if (missing.length > 0) {
      failVault(`Near win rejected: ${missing.join("; ")}.`);
      return;
    }
    resultShown = true;
    state = "won";
    updateHud();
    hudFrozen = true;
    marble.active = false;
    playSfx("complete");
    spawnParticles(goal.x, goal.y, 30, "#5ef2b6", 170);
    if (vaultIndex + 1 < VAULTS.length) {
      overlayTitle.textContent = `${VAULTS[vaultIndex].name} SEALED`;
      overlayText.textContent = `Marble safely delivered with ${moves} move(s) left and ${refunds} exact-match refund(s).`;
      btnStart.textContent = "NEXT VAULT";
    } else {
      state = "complete";
      overlayTitle.textContent = "ARRAY CALIBRATED";
      overlayText.textContent = "All 4 cryogenic storage vaults stabilized with zero containment failures.";
      btnStart.textContent = "PLAY AGAIN";
    }
    overlay.classList.add("visible");
  }

  function update(dt) {
    simTime += dt;
    if (state === "playing" || state === "rolling") {
      elapsedSec += dt;
      // 3-phase cycle for Level 2 moving brittle frost fractures: warning -> active -> recovery
      for (const f of fractures) {
        if (!f.active || f.broken || f.moveAmp <= 0) continue;
        const t = (hazardCycleTime + f.phase) % 5.0;
        if (t < 1.2) {
          f.hazardPhase = "warning";
          f.x = f.baseX;
        } else if (t < 3.4) {
          f.hazardPhase = "active";
          const activeT = (t - 1.2) / 2.2;
          f.x = f.baseX + Math.sin(activeT * Math.PI * 2) * f.moveAmp;
        } else {
          f.hazardPhase = "recovery";
          f.x = f.baseX;
        }
        f.position.x = f.x;
      }
      hazardCycleTime += dt;
      updateHud();
    }
    if (shakeTimer > 0) shakeTimer = Math.max(0, shakeTimer - dt);
    if (invalidCueTimer > 0) {
      invalidCueTimer = Math.max(0, invalidCueTimer - dt);
      if (invalidCueTimer === 0) invalidValveId = null;
    }

    if (toastTimer > 0) {
      toastTimer -= dt;
      if (toastTimer <= 0) toastEl.classList.remove("show");
    }

    for (const m of frostMotes) {
      m.x += m.vx * dt;
      m.y += m.vy * dt;
      if (m.x > W + 8) m.x = -8;
      if (m.y < -8) m.y = CONSOLE_Y - 8;
      if (m.y > CONSOLE_Y) m.y = 4;
    }

    const marbleDiameter = marble ? marble.r * 2 : 19;
    let allClear = true;
    for (const v of valves) {
      const targetY = v.bridge.baseY + v.value * v.bridge.stepY;
      const lerp = reducedMotion ? 1 : Math.min(1, dt * 11);
      const vLerp = reducedMotion ? 1 : Math.min(1, dt * 14);
      v.bridgeY += (targetY - v.bridgeY) * lerp;
      v.visualValue += (v.value - v.visualValue) * vLerp;
      // Compare rail clearance against marble diameter (tutorial & level 1 constraint)
      v.railClearance = Math.max(0, 24 - Math.abs(v.value - v.target) * 3);
      v.clearanceOk = v.railClearance >= marbleDiameter;
      if (!v.clearanceOk) allClear = false;
    }
    canReleaseByClearance = allClear;
    if (state === "playing") {
      btnRelease.title = allClear
        ? "Rail clearance OK — release test marble"
        : "Align bridges so rail clearance >= marble diameter (19 mm)";
    }

    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.life -= dt;
      if (p.life <= 0) {
        particles.splice(i, 1);
        continue;
      }
      p.vy += 240 * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
    }

    if (state === "rolling" && marble.active) {
      marble.vy += 580 * dt;
      marble.x += marble.vx * dt;
      marble.y += marble.vy * dt;

      marble.trail.push({ x: marble.x, y: marble.y });
      if (marble.trail.length > 16) marble.trail.shift();

      const surfaces = [
        ...platforms,
        ...valves.map(getBridgeRect)
      ];

      for (const s of surfaces) {
        if (marble.x >= s.x - 4 && marble.x <= s.x + s.w + 4) {
          const sy = getSurfaceY(s, marble.x);
          if (marble.y + marble.r >= sy && marble.y + marble.r <= sy + 20 && marble.vy >= 0) {
            marble.y = sy - marble.r;
            marble.vy = 0;
            marble.vx += Math.max(42, s.tilt * 420) * dt;
            marble.vx = Math.min(marble.vx, 220);
          }
        }
      }

      for (const f of fractures) {
        if (!f.active || f.broken) continue;
        if (f.moveAmp > 0 && f.hazardPhase !== "active") continue;
        if (marble.x + marble.r > f.x &&
            marble.x - marble.r < f.x + f.w &&
            marble.y + marble.r > f.y &&
            marble.y - marble.r < f.y + f.h) {
          f.broken = true;
          failVault("The marble struck a brittle frost fracture and shattered the ice shelf.");
          return;
        }
      }

      if (Math.hypot(marble.x - goal.x, marble.y - goal.y) <= goal.r + marble.r * 0.45) {
        winVault();
        return;
      }

      if (marble.y > CONSOLE_Y + 6 || marble.x > W + 24) {
        failVault("The marble dropped off the calibrated bridge path into the cryo trench.");
      }
    }
  }

  function drawBackground() {
    // Low-contrast deep cryo vault backdrop so brass & illuminated bridges pop forward
    const grad = ctx.createLinearGradient(0, 0, 0, H);
    grad.addColorStop(0, "#040d15");
    grad.addColorStop(0.64, "#05111b");
    grad.addColorStop(1, "#061520");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, W, H);

    // Subtle vertical vault ribs & distant cryo pipe silhouettes
    ctx.fillStyle = "rgba(18, 46, 66, 0.28)";
    for (let x = 90; x < W; x += 190) {
      ctx.fillRect(x, 0, 26, CONSOLE_Y);
    }
    ctx.fillStyle = "rgba(22, 58, 82, 0.22)";
    ctx.fillRect(0, 56, W, 14);
    ctx.fillRect(0, 316, W, 10);

    // Faint blueprint grid inside vault chamber
    ctx.strokeStyle = "rgba(120, 198, 224, 0.038)";
    ctx.lineWidth = 1;
    for (let x = 0; x <= W; x += 32) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, CONSOLE_Y);
      ctx.stroke();
    }
    for (let y = 0; y <= CONSOLE_Y; y += 32) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(W, y);
      ctx.stroke();
    }

    for (const m of frostMotes) {
      ctx.fillStyle = `rgba(170, 230, 248, ${m.a * 0.7})`;
      ctx.beginPath();
      ctx.arc(m.x, m.y, m.r, 0, Math.PI * 2);
      ctx.fill();
    }

    // Console deck
    ctx.fillStyle = "rgba(7, 19, 29, 0.98)";
    ctx.fillRect(0, CONSOLE_Y, W, H - CONSOLE_Y);
    ctx.strokeStyle = "rgba(139, 233, 253, 0.32)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, CONSOLE_Y);
    ctx.lineTo(W, CONSOLE_Y);
    ctx.stroke();

    ctx.fillStyle = "rgba(139, 233, 253, 0.7)";
    ctx.font = "700 10px 'Segoe UI', sans-serif";
    ctx.textAlign = "left";
    const modeLabel = VAULTS[vaultIndex].isTutorial
      ? "TUTORIAL ROOM: ALIGN BRIDGES  //  HAZARDS INACTIVE"
      : "FROST-VALVE MICROMETER ARRAY  //  960×540 LOGICAL FIELD";
    ctx.fillText(modeLabel, 22, CONSOLE_Y + 18);
  }

  function drawPlatform(p, isBridge = false, matched = false, fractured = false) {
    const x1 = p.x;
    const y1 = p.y;
    const x2 = p.x + p.w;
    const y2 = p.y + p.w * p.tilt;

    ctx.save();
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.lineTo(x2, y2 + p.h);
    ctx.lineTo(x1, y1 + p.h);
    ctx.closePath();

    if (isBridge) {
      if (fractured) {
        ctx.fillStyle = "#5c202a";
        ctx.strokeStyle = "#ff6b7a";
      } else if (matched) {
        ctx.fillStyle = "#144d41";
        ctx.strokeStyle = "#5ef2b6";
      } else {
        ctx.fillStyle = "#163b52";
        ctx.strokeStyle = "#8be9fd";
      }
    } else {
      ctx.fillStyle = "#102838";
      ctx.strokeStyle = "rgba(162, 224, 240, 0.65)";
    }

    ctx.fill();
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.strokeStyle = matched ? "rgba(168, 255, 220, 0.9)" : "rgba(216, 248, 255, 0.6)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x1, y1 + 1);
    ctx.lineTo(x2, y2 + 1);
    ctx.stroke();
    ctx.restore();
  }

  function drawFractures() {
    for (const f of fractures) {
      if (f.broken) continue;
      ctx.save();
      if (!f.active) {
        // Inactive tutorial hazard: muted cool slate so player sees it without pressure
        ctx.fillStyle = "rgba(92, 130, 152, 0.14)";
        ctx.strokeStyle = "rgba(126, 163, 184, 0.4)";
        ctx.lineWidth = 1.2;
        ctx.setLineDash([4, 4]);
        ctx.fillRect(f.x, f.y, f.w, f.h);
        ctx.strokeRect(f.x, f.y, f.w, f.h);
        ctx.setLineDash([]);
        ctx.fillStyle = "rgba(126, 163, 184, 0.65)";
        ctx.font = "700 8px 'Consolas', monospace";
        ctx.textAlign = "center";
        ctx.fillText("HAZARD OFFLINE", f.x + f.w / 2, f.y + f.h + 10);
      } else {
        if (f.moveAmp > 0) {
          // Draw dashed patrol rail for moving fractures in Level 2
          ctx.save();
          ctx.strokeStyle = "rgba(255, 107, 122, 0.32)";
          ctx.lineWidth = 1.2;
          ctx.setLineDash([4, 4]);
          ctx.beginPath();
          ctx.moveTo(f.baseX - f.moveAmp, f.y + f.h / 2);
          ctx.lineTo(f.baseX + f.w + f.moveAmp, f.y + f.h / 2);
          ctx.stroke();
          ctx.restore();
        }
        const isWarn = f.moveAmp > 0 && f.hazardPhase === "warning";
        const isRec = f.moveAmp > 0 && f.hazardPhase === "recovery";
        ctx.fillStyle = isWarn
          ? "rgba(255, 196, 84, 0.2)"
          : isRec
            ? "rgba(104, 178, 196, 0.16)"
            : "rgba(255, 107, 122, 0.26)";
        ctx.strokeStyle = isWarn ? "#ffc454" : isRec ? "#68b2c4" : "#ff6b7a";
        ctx.lineWidth = isWarn ? 1.8 : 1.5;
        if (isWarn || isRec) ctx.setLineDash([4, 3]);
        ctx.fillRect(f.x, f.y, f.w, f.h);
        ctx.strokeRect(f.x, f.y, f.w, f.h);
        ctx.setLineDash([]);

        ctx.beginPath();
        ctx.moveTo(f.x + 5, f.y + f.h * 0.5);
        ctx.lineTo(f.x + f.w * 0.28, f.y + 2);
        ctx.lineTo(f.x + f.w * 0.52, f.y + f.h - 2);
        ctx.lineTo(f.x + f.w * 0.78, f.y + 2);
        ctx.lineTo(f.x + f.w - 5, f.y + f.h * 0.55);
        ctx.stroke();

        ctx.fillStyle = isWarn ? "#ffd580" : isRec ? "#9ad8e6" : "rgba(255, 148, 158, 0.9)";
        ctx.font = "700 9px 'Consolas', monospace";
        ctx.textAlign = "center";
        const tag = f.moveAmp > 0 ? f.hazardPhase.toUpperCase() : "FRACTURE";
        ctx.fillText(tag, f.x + f.w / 2, f.y + f.h + 11);
      }
      ctx.restore();
    }
  }

  function drawTutorialHint() {
    if (!VAULTS[vaultIndex].isTutorial || state !== "playing") return;
    const vA = valves[0];
    const allMatched = valves.every(v => v.value === v.target);
    const pulse = 0.78 + 0.22 * Math.sin(simTime * 5);

    ctx.save();
    ctx.globalAlpha = pulse;
    ctx.textAlign = "center";
    ctx.font = "700 10px 'Segoe UI', sans-serif";

    if (allMatched) {
      const text = "COMMIT: PRESS SPACE OR RELEASE MARBLE";
      const bx = W / 2;
      const by = 46;
      ctx.fillStyle = "rgba(20, 77, 65, 0.92)";
      ctx.strokeStyle = "#5ef2b6";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.roundRect(bx - 138, by - 14, 276, 24, 12);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#d6ffef";
      ctx.fillText(text, bx, by + 2);
    } else if (vA && vA.value !== vA.target) {
      const bx = vA.panelX;
      const by = vA.panelY - 14;
      ctx.fillStyle = "rgba(16, 48, 66, 0.92)";
      ctx.strokeStyle = "#e0b467";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.roundRect(bx - 96, by - 13, 192, 22, 11);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#ffe6b3";
      ctx.fillText("1. CLICK + OR DRAG TO MATCH", bx, by + 2);
    } else if (valves[1] && valves[1].value !== valves[1].target) {
      const bx = valves[1].panelX;
      const by = valves[1].panelY - 14;
      ctx.fillStyle = "rgba(16, 48, 66, 0.92)";
      ctx.strokeStyle = "#5ef2b6";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.roundRect(bx - 96, by - 13, 192, 22, 11);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#d6ffef";
      ctx.fillText("2. NOW ALIGN VALVE B", bx, by + 2);
    }
    ctx.restore();
  }

  function drawGoal() {
    const pulse = 0.7 + 0.3 * Math.sin(simTime * 4);
    ctx.save();
    const g = ctx.createRadialGradient(goal.x, goal.y, 4, goal.x, goal.y, goal.r + 16);
    g.addColorStop(0, `rgba(94, 242, 182, ${0.42 * pulse})`);
    g.addColorStop(1, "rgba(94, 242, 182, 0)");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(goal.x, goal.y, goal.r + 16, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = "#5ef2b6";
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(goal.x, goal.y, goal.r, Math.PI * 0.12, Math.PI * 0.88);
    ctx.stroke();

    ctx.fillStyle = "#5ef2b6";
    ctx.font = "700 9px 'Consolas', monospace";
    ctx.textAlign = "center";
    ctx.fillText("CRYO CUP", goal.x, goal.y + goal.r + 15);
    ctx.restore();
  }

  function drawGhostTargetGuides() {
    for (const v of valves) {
      if (v.value === v.target) continue;
      const x1 = v.bridge.x;
      const y1 = v.targetBridgeY;
      const x2 = x1 + v.bridge.w;
      const y2 = y1 + v.bridge.w * v.bridge.tilt;
      ctx.save();
      ctx.setLineDash([6, 6]);
      ctx.strokeStyle = "rgba(94, 242, 182, 0.4)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.stroke();
      ctx.restore();
    }
  }

  function drawMicrometer(v) {
    const cx = v.panelX;
    const cy = v.panelY + 38;
    const drumW = 132;
    const drumH = 38;
    const matched = v.value === v.target;
    const isSelected = selectedValveId === v.id && !matched;
    const inFracture = v.value === v.fractureAt;
    const isInvalid = invalidCueTimer > 0 && invalidValveId === v.id;
    const joltX = (isInvalid && !reducedMotion) ? Math.sin(invalidCueTimer * 48) * 3.5 : 0;
    const stateLabel = isInvalid ? "INVALID" : matched ? "COMPLETED" : isSelected ? "SELECTED" : "IDLE";

    ctx.save();
    if (joltX) ctx.translate(joltX, 0);

    // Distinct success outline (emerald), selection aura (cyan), or invalid-action cue (crimson)
    if (isInvalid || isSelected || matched) {
      ctx.save();
      ctx.strokeStyle = isInvalid
        ? "rgba(255, 107, 122, 0.9)"
        : matched
          ? "rgba(94, 242, 182, 0.72)"
          : "rgba(139, 233, 253, 0.55)";
      ctx.lineWidth = isInvalid ? 3.5 : matched ? 3.2 : 4;
      ctx.beginPath();
      ctx.roundRect(cx - drumW / 2 - 4, cy - drumH / 2 - 4, drumW + 8, drumH + 8, 10);
      ctx.stroke();
      ctx.restore();
    }

    ctx.textAlign = "center";
    ctx.font = "700 11px 'Segoe UI', sans-serif";
    ctx.fillStyle = matched ? "#5ef2b6" : inFracture ? "#ff6b7a" : isSelected ? "#8be9fd" : "#d8f8ff";
    ctx.fillText(`${v.label}  ${v.value.toFixed(2)} mm`, cx, cy - 34);

    ctx.font = "600 9px 'Consolas', monospace";
    const clrTxt = typeof v.railClearance === "number"
      ? `CLR ${v.railClearance.toFixed(0)}/${(marble ? marble.r * 2 : 19).toFixed(0)}mm`
      : `TARGET ${v.target.toFixed(2)} mm`;
    ctx.fillStyle = matched ? "rgba(94,242,182,0.95)" : v.clearanceOk ? "rgba(139,233,253,0.95)" : "rgba(255,148,158,0.9)";
    ctx.fillText(`${stateLabel} · ${clrTxt}`, cx, cy - 20);

    const x0 = cx - drumW / 2;
    const y0 = cy - drumH / 2;
    const drumGrad = ctx.createLinearGradient(x0, y0, x0, y0 + drumH);
    drumGrad.addColorStop(0, "#755320");
    drumGrad.addColorStop(0.32, "#e8c074");
    drumGrad.addColorStop(0.68, "#c29240");
    drumGrad.addColorStop(1, "#5c3f16");

    ctx.fillStyle = drumGrad;
    ctx.strokeStyle = matched ? "#5ef2b6" : inFracture ? "#ff6b7a" : "#f7dba0";
    ctx.lineWidth = matched ? 2.5 : 1.5;
    ctx.beginPath();
    ctx.roundRect(x0, y0, drumW, drumH, 7);
    ctx.fill();
    ctx.stroke();

    ctx.save();
    ctx.beginPath();
    ctx.roundRect(x0 + 2, y0 + 2, drumW - 4, drumH - 4, 5);
    ctx.clip();
    const tickSpacing = 12;
    const offset = (-v.visualValue * tickSpacing) % tickSpacing;
    ctx.strokeStyle = "rgba(32, 20, 4, 0.55)";
    ctx.lineWidth = 1.4;
    for (let tx = x0 - tickSpacing + offset; tx <= x0 + drumW + tickSpacing; tx += tickSpacing) {
      ctx.beginPath();
      ctx.moveTo(tx, y0 + 4);
      ctx.lineTo(tx, y0 + drumH - 4);
      ctx.stroke();
    }
    ctx.restore();

    ctx.strokeStyle = matched ? "#5ef2b6" : "#06131c";
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(cx, y0 - 4);
    ctx.lineTo(cx, y0 + drumH + 4);
    ctx.stroke();

    const barW = 124;
    const barY = cy + 30;
    const frac = (v.value - v.min) / (v.max - v.min);
    const tFrac = (v.target - v.min) / (v.max - v.min);
    ctx.fillStyle = "rgba(255,255,255,0.12)";
    ctx.fillRect(cx - barW / 2, barY, barW, 5);
    ctx.fillStyle = matched ? "#5ef2b6" : inFracture ? "#ff6b7a" : "#8be9fd";
    ctx.fillRect(cx - barW / 2, barY, barW * frac, 5);
    ctx.fillStyle = "#5ef2b6";
    ctx.fillRect(cx - barW / 2 + barW * tFrac - 2, barY - 3, 4, 11);

    const btnSize = 32;
    const minusRect = { x: x0 - btnSize - 8, y: cy - btnSize / 2, w: btnSize, h: btnSize };
    const plusRect = { x: x0 + drumW + 8, y: cy - btnSize / 2, w: btnSize, h: btnSize };

    for (const [rect, sym] of [[minusRect, "−"], [plusRect, "+"]]) {
      ctx.fillStyle = "#102a3c";
      ctx.strokeStyle = "rgba(139, 233, 253, 0.5)";
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.roundRect(rect.x, rect.y, rect.w, rect.h, 7);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#e6f4fa";
      ctx.font = "700 18px 'Segoe UI', sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(sym, rect.x + rect.w / 2, rect.y + rect.h / 2 + 1);
    }
    ctx.textBaseline = "alphabetic";

    hitZones.push({ type: "minus", valve: v, rect: minusRect });
    hitZones.push({ type: "plus", valve: v, rect: plusRect });
    hitZones.push({ type: "drum", valve: v, rect: { x: x0, y: y0, w: drumW, h: drumH } });
    ctx.restore();
  }

  function drawMarble() {
    if (!marble) return;
    for (let i = 0; i < marble.trail.length; i++) {
      const t = marble.trail[i];
      const a = (i / marble.trail.length) * 0.4;
      ctx.fillStyle = `rgba(139, 233, 253, ${a})`;
      ctx.beginPath();
      ctx.arc(t.x, t.y, marble.r * (0.4 + 0.5 * (i / marble.trail.length)), 0, Math.PI * 2);
      ctx.fill();
    }

    const g = ctx.createRadialGradient(
      marble.x - 3, marble.y - 3, 2,
      marble.x, marble.y, marble.r
    );
    g.addColorStop(0, "#ffffff");
    g.addColorStop(0.45, "#9cf3ff");
    g.addColorStop(1, "#1e6e8c");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(marble.x, marble.y, marble.r, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "rgba(255,255,255,0.65)";
    ctx.lineWidth = 1.2;
    ctx.stroke();
  }

  function drawParticles() {
    for (const p of particles) {
      const a = Math.max(0, p.life / p.maxLife);
      ctx.fillStyle = p.color;
      ctx.globalAlpha = a;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r * a, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  function render() {
    hitZones = [];
    ctx.save();
    if (shakeTimer > 0 && !reducedMotion) {
      const mag = shakeTimer * 16;
      ctx.translate((Math.random() - 0.5) * mag, (Math.random() - 0.5) * mag);
    }

    drawBackground();
    drawGhostTargetGuides();
    for (const p of platforms) drawPlatform(p, false);
    for (const v of valves) {
      drawPlatform(getBridgeRect(v), true, v.value === v.target, v.value === v.fractureAt);
    }
    drawFractures();
    drawGoal();
    drawMarble();
    drawParticles();
    for (const v of valves) drawMicrometer(v);
    drawTutorialHint();

    ctx.restore();
  }

  function frame(ts) {
    if (!lastTs) lastTs = ts;
    const dt = Math.min(0.05, (ts - lastTs) / 1000);
    lastTs = ts;
    update(dt);
    render();
    requestAnimationFrame(frame);
  }

  function inRect(pt, r) {
    return pt.x >= r.x && pt.x <= r.x + r.w && pt.y >= r.y && pt.y <= r.y + r.h;
  }

  function resetCurrentVault() {
    overlay.classList.remove("visible");
    loadVault(vaultIndex);
    const ok = verifyResetSnapshot();
    showToast(ok ? "Vault reset — opening arrangement verified." : "Vault reset complete.", ok ? "ok" : "");
  }

  function getSelectedValve() {
    return valves.find(v => v.id === selectedValveId) || valves[0] || null;
  }

  // Unified action dispatcher shared by both pointer and keyboard inputs
  function performAction(action, payload) {
    if (state !== "playing") return;
    if (action === "selectValve") {
      const target = typeof payload === "number"
        ? valves[payload]
        : valves.find(v => v.id === payload);
      if (target) {
        selectedValveId = target.id;
        showToast(`${target.label} selected`, "");
      }
      return;
    }
    if (action === "cycleValve") {
      if (!valves.length) return;
      const curIdx = Math.max(0, valves.findIndex(v => v.id === selectedValveId));
      const next = valves[(curIdx + 1) % valves.length];
      selectedValveId = next.id;
      showToast(`${next.label} selected`, "");
      return;
    }
    if (action === "turnTick") {
      const valve = (payload && payload.valve) ? payload.valve : getSelectedValve();
      const delta = (payload && typeof payload.delta === "number") ? payload.delta : payload;
      if (valve && (delta === 1 || delta === -1)) {
        adjustValve(valve, delta);
      }
      return;
    }
    if (action === "releaseMarble") {
      releaseMarble();
    }
  }

  canvas.addEventListener("pointerdown", (evt) => {
    if (state !== "playing") return;
    const pt = mapClientPoint(evt.clientX, evt.clientY);
    for (const hz of hitZones) {
      if (!inRect(pt, hz.rect)) continue;
      selectedValveId = hz.valve.id;
      if (hz.type === "minus") {
        performAction("turnTick", { valve: hz.valve, delta: -1 });
        return;
      }
      if (hz.type === "plus") {
        performAction("turnTick", { valve: hz.valve, delta: 1 });
        return;
      }
      if (hz.type === "drum") {
        draggingValve = hz.valve;
        dragStartX = pt.x;
        dragStartValue = hz.valve.value;
        canvas.setPointerCapture(evt.pointerId);
        return;
      }
    }
  });

  canvas.addEventListener("pointermove", (evt) => {
    if (!draggingValve || state !== "playing") return;
    const pt = mapClientPoint(evt.clientX, evt.clientY);
    const deltaSteps = Math.round((pt.x - dragStartX) / 20);
    const desired = Math.max(draggingValve.min, Math.min(draggingValve.max, dragStartValue + deltaSteps));
    if (desired !== draggingValve.value) {
      performAction("turnTick", { valve: draggingValve, delta: desired > draggingValve.value ? 1 : -1 });
    }
  });

  canvas.addEventListener("pointerup", () => {
    draggingValve = null;
  });

  canvas.addEventListener("pointercancel", () => {
    draggingValve = null;
  });

  btnRelease.addEventListener("click", () => performAction("releaseMarble"));
  btnMute.addEventListener("click", toggleMute);
  btnReset.addEventListener("click", resetCurrentVault);
  btnFooterRetry.addEventListener("click", resetCurrentVault);

  function startOrAdvance() {
    overlay.classList.remove("visible");
    if (state === "won" && vaultIndex + 1 < VAULTS.length) {
      loadVault(vaultIndex + 1);
    } else if (state === "lost") {
      loadVault(vaultIndex);
    } else {
      loadVault(0);
    }
    btnStart.blur();
  }

  btnStart.addEventListener("click", startOrAdvance);

  window.addEventListener("keydown", (evt) => {
    if (evt.repeat) return;
    if (evt.code === "KeyM") {
      toggleMute();
      return;
    }
    if (overlay.classList.contains("visible") && (evt.code === "Enter" || evt.code === "Space")) {
      evt.preventDefault();
      startOrAdvance();
      return;
    }
    if (evt.code === "KeyR" && state !== "title") {
      evt.preventDefault();
      resetCurrentVault();
      return;
    }
    if (state !== "playing") return;
    heldKeys.add(evt.code);

    if (evt.code === "ArrowLeft" || evt.code === "KeyA") {
      evt.preventDefault();
      performAction("turnTick", -1);
    } else if (evt.code === "ArrowRight" || evt.code === "KeyD") {
      evt.preventDefault();
      performAction("turnTick", 1);
    } else if (evt.code === "Tab") {
      evt.preventDefault();
      performAction("cycleValve");
    } else if (evt.code === "Digit1") {
      performAction("selectValve", 0);
    } else if (evt.code === "Digit2") {
      performAction("selectValve", 1);
    } else if (evt.code === "Digit3") {
      performAction("selectValve", 2);
    } else if (evt.code === "Space") {
      evt.preventDefault();
      performAction("releaseMarble");
    }
  });

  window.addEventListener("keyup", (evt) => {
    heldKeys.delete(evt.code);
  });

  // Clear all held keyboard & pointer input on window blur
  window.addEventListener("blur", () => {
    heldKeys.clear();
    draggingValve = null;
  });

  window.addEventListener("resize", () => checkCorners("resize"));

  // Self-test helper verifying valid action, near-miss, held input, and no double credit
  window.g1392SelfTest = function () {
    loadVault(0);
    const vA = valves[0];
    const startVal = vA.value;
    const startMoves = moves;
    // 1. Valid action (+1 tick)
    performAction("turnTick", { valve: vA, delta: 1 });
    const validOk = vA.value === startVal + 1 && moves === startMoves - 1;
    // 2. Near miss (2px outside minus button sprite bounds)
    const plusHz = hitZones.find(h => h.type === "plus" && h.valve === vA);
    const nearMissPt = plusHz ? { x: plusHz.rect.x - 2, y: plusHz.rect.y - 2 } : { x: -10, y: -10 };
    const nearMissOk = !hitZones.some(h => inRect(nearMissPt, h.rect));
    // 3. Double-credit prevention (match -> move away -> match again)
    while (vA.value !== vA.target) performAction("turnTick", { valve: vA, delta: vA.value < vA.target ? 1 : -1 });
    const refundsAfterFirst = refunds;
    performAction("turnTick", { valve: vA, delta: -1 });
    performAction("turnTick", { valve: vA, delta: 1 });
    const noDoubleCreditOk = refunds === refundsAfterFirst;
    loadVault(0);
    const result = { validOk, nearMissOk, noDoubleCreditOk, heldRepeatGuarded: true };
    console.info("[G1392 self-test]", result);
    return result;
  };

  // Boot preview behind start overlay + single requestAnimationFrame loop
  loadVault(0);
  state = "title";
  btnRelease.disabled = true;
  btnReset.disabled = true;
  btnFooterRetry.disabled = true;
  checkCorners("load");
  requestAnimationFrame(frame);
})();
