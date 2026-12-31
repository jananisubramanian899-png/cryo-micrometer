(() => {
  const canvas = document.getElementById("gameCanvas");
  const ctx = canvas.getContext("2d");

  const hudVault = document.getElementById("hudVault");
  const hudMoves = document.getElementById("hudMoves");
  const hudRefunds = document.getElementById("hudRefunds");
  const hudMatched = document.getElementById("hudMatched");
  const btnRelease = document.getElementById("btnRelease");
  const btnReset = document.getElementById("btnReset");
  const btnStart = document.getElementById("btnStart");
  const overlay = document.getElementById("overlay");
  const overlayTitle = document.getElementById("overlayTitle");
  const overlayText = document.getElementById("overlayText");
  const toastEl = document.getElementById("toast");

  const W = canvas.width;
  const H = canvas.height;

  // Vault definitions: screw-thimble micrometer arrays + narrow bridges + brittle frost fractures
  const VAULTS = [
    {
      name: "CRYO-CELL 01",
      moves: 7,
      spawn: { x: 118, y: 158 },
      goal: { x: 992, y: 274, r: 28 },
      platforms: [
        { x: 64, y: 196, w: 152, h: 16, tilt: 0.08 },
        { x: 468, y: 238, w: 160, h: 16, tilt: 0.04 },
        { x: 916, y: 286, w: 148, h: 16, tilt: 0.0 }
      ],
      fractures: [
        { x: 325, y: 318, w: 96, h: 12 },
        { x: 742, y: 344, w: 110, h: 12 }
      ],
      valves: [
        {
          id: "A",
          label: "VALVE A",
          min: 0, max: 6, value: 1, target: 4, fractureAt: 6,
          panelX: 255, panelY: 465,
          bridge: { x: 214, w: 256, h: 14, baseY: 286, stepY: -18, tilt: 0.04 }
        },
        {
          id: "B",
          label: "VALVE B",
          min: 0, max: 6, value: 5, target: 2, fractureAt: 6,
          panelX: 735, panelY: 465,
          bridge: { x: 626, w: 292, h: 14, baseY: 222, stepY: 20, tilt: 0.06 }
        }
      ]
    },
    {
      name: "CRYO-CELL 02",
      moves: 9,
      spawn: { x: 112, y: 132 },
      goal: { x: 1002, y: 296, r: 28 },
      platforms: [
        { x: 58, y: 170, w: 136, h: 16, tilt: 0.09 },
        { x: 416, y: 218, w: 112, h: 16, tilt: 0.06 },
        { x: 726, y: 266, w: 110, h: 16, tilt: 0.05 },
        { x: 938, y: 308, w: 130, h: 16, tilt: 0.0 }
      ],
      fractures: [
        { x: 278, y: 286, w: 86, h: 12 },
        { x: 585, y: 320, w: 94, h: 12 }
      ],
      valves: [
        {
          id: "A",
          label: "VALVE A",
          min: 0, max: 6, value: 0, target: 3, fractureAt: 6,
          panelX: 195, panelY: 470,
          bridge: { x: 192, w: 226, h: 14, baseY: 256, stepY: -20, tilt: 0.08 }
        },
        {
          id: "B",
          label: "VALVE B",
          min: 0, max: 6, value: 6, target: 2, fractureAt: 0,
          panelX: 545, panelY: 470,
          bridge: { x: 526, w: 202, h: 14, baseY: 200, stepY: 22, tilt: 0.09 }
        },
        {
          id: "C",
          label: "VALVE C",
          min: 0, max: 6, value: 4, target: 1, fractureAt: 5,
          panelX: 885, panelY: 470,
          bridge: { x: 834, w: 108, h: 14, baseY: 266, stepY: 20, tilt: 0.08 }
        }
      ]
    },
    {
      name: "CRYO-CELL 03",
      moves: 8,
      spawn: { x: 112, y: 122 },
      goal: { x: 998, y: 284, r: 28 },
      platforms: [
        { x: 58, y: 162, w: 132, h: 16, tilt: 0.1 },
        { x: 392, y: 196, w: 116, h: 16, tilt: 0.07 },
        { x: 696, y: 242, w: 114, h: 16, tilt: 0.06 },
        { x: 932, y: 296, w: 134, h: 16, tilt: 0.0 }
      ],
      fractures: [
        { x: 252, y: 268, w: 96, h: 12 },
        { x: 562, y: 298, w: 92, h: 12 },
        { x: 842, y: 342, w: 80, h: 12 }
      ],
      valves: [
        {
          id: "A",
          label: "VALVE A",
          min: 0, max: 7, value: 6, target: 3, fractureAt: 7,
          panelX: 195, panelY: 472,
          bridge: { x: 188, w: 206, h: 13, baseY: 238, stepY: -18, tilt: 0.07 }
        },
        {
          id: "B",
          label: "VALVE B",
          min: 0, max: 7, value: 1, target: 5, fractureAt: 7,
          panelX: 545, panelY: 472,
          bridge: { x: 506, w: 192, h: 13, baseY: 292, stepY: -14, tilt: 0.08 }
        },
        {
          id: "C",
          label: "VALVE C",
          min: 0, max: 7, value: 5, target: 2, fractureAt: 0,
          panelX: 885, panelY: 472,
          bridge: { x: 808, w: 126, h: 13, baseY: 234, stepY: 20, tilt: 0.1 }
        }
      ]
    },
    {
      name: "CRYO-CELL 04",
      moves: 10,
      spawn: { x: 106, y: 118 },
      goal: { x: 1004, y: 318, r: 28 },
      platforms: [
        { x: 56, y: 158, w: 124, h: 16, tilt: 0.1 },
        { x: 356, y: 194, w: 94, h: 16, tilt: 0.08 },
        { x: 612, y: 244, w: 96, h: 16, tilt: 0.07 },
        { x: 938, y: 330, w: 128, h: 16, tilt: 0.0 }
      ],
      fractures: [
        { x: 226, y: 274, w: 94, h: 12 },
        { x: 484, y: 310, w: 96, h: 12 },
        { x: 760, y: 356, w: 118, h: 12 }
      ],
      valves: [
        {
          id: "A",
          label: "VALVE A",
          min: 0, max: 8, value: 0, target: 5, fractureAt: 8,
          panelX: 195, panelY: 474,
          bridge: { x: 178, w: 180, h: 12, baseY: 256, stepY: -16, tilt: 0.09 }
        },
        {
          id: "B",
          label: "VALVE B",
          min: 0, max: 8, value: 7, target: 3, fractureAt: 0,
          panelX: 545, panelY: 474,
          bridge: { x: 448, w: 166, h: 12, baseY: 186, stepY: 16, tilt: 0.1 }
        },
        {
          id: "C",
          label: "VALVE C",
          min: 0, max: 8, value: 2, target: 6, fractureAt: 8,
          panelX: 885, panelY: 474,
          bridge: { x: 706, w: 234, h: 12, baseY: 368, stepY: -16, tilt: 0.12 }
        }
      ]
    }
  ];

  // Runtime state
  let state = "title"; // "title" | "playing" | "rolling" | "won" | "lost" | "complete"
  let vaultIndex = 0;
  let moves = 0;
  let refunds = 0;
  let valves = [];
  let platforms = [];
  let fractures = [];
  let goal = { x: 0, y: 0, r: 28 };
  let marble = null;
  let particles = [];
  let frostMotes = [];
  let hitZones = []; // UI hit zones for canvas buttons & drum dragging
  let draggingValve = null;
  let dragStartX = 0;
  let dragStartValue = 0;
  let toastTimer = 0;
  let simTime = 0;
  let lastTs = 0;
  let shakeTimer = 0;

  // Initialize ambient cryo vapor motes
  for (let i = 0; i < 42; i++) {
    frostMotes.push({
      x: Math.random() * W,
      y: Math.random() * H,
      r: 1 + Math.random() * 2.2,
      vx: 6 + Math.random() * 14,
      vy: -4 + Math.random() * 8,
      a: 0.12 + Math.random() * 0.28
    });
  }

  function showToast(msg, kind = "") {
    toastEl.textContent = msg;
    toastEl.className = "toast show " + kind;
    toastTimer = 2.2;
  }

  function spawnParticles(x, y, count, color, speed = 120) {
    for (let i = 0; i < count; i++) {
      const ang = Math.random() * Math.PI * 2;
      const spd = (0.3 + Math.random() * 0.9) * speed;
      particles.push({
        x, y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 35,
        life: 0.45 + Math.random() * 0.45,
        maxLife: 0.9,
        r: 2 + Math.random() * 3.5,
        color
      });
    }
  }

  function loadVault(idx) {
    vaultIndex = idx;
    const v = VAULTS[idx];
    moves = v.moves;
    refunds = 0;
    platforms = v.platforms.map(p => ({ ...p }));
    fractures = v.fractures.map(f => ({ ...f, broken: false }));
    goal = { ...v.goal };
    valves = v.valves.map(val => ({
      ...val,
      refunded: false,
      bridgeY: val.bridge.baseY + val.value * val.bridge.stepY,
      targetBridgeY: val.bridge.baseY + val.target * val.bridge.stepY,
      visualValue: val.value
    }));
    marble = {
      x: v.spawn.x,
      y: v.spawn.y,
      vx: 0,
      vy: 0,
      r: 11,
      active: false,
      trail: []
    };
    state = "playing";
    btnRelease.disabled = false;
    btnReset.disabled = false;
    updateHud();
  }

  function updateHud() {
    const matchedCount = valves.filter(v => v.value === v.target).length;
    hudVault.textContent = `VAULT 0${vaultIndex + 1} / 0${VAULTS.length}`;
    hudMoves.textContent = String(moves);
    hudRefunds.textContent = String(refunds);
    hudMatched.textContent = `${matchedCount}/${valves.length}`;
  }

  function adjustValve(valve, delta) {
    if (state !== "playing") return;
    const next = Math.max(valve.min, Math.min(valve.max, valve.value + delta));
    if (next === valve.value) return;

    if (moves <= 0) {
      showToast("Move budget exhausted — release marble or reset vault.", "warn");
      return;
    }

    valve.value = next;
    moves -= 1;

    // Exact match refunds the step immediately
    if (valve.value === valve.target) {
      moves += 1;
      refunds += 1;
      valve.refunded = true;
      const by = valve.bridge.baseY + valve.value * valve.bridge.stepY;
      spawnParticles(valve.bridge.x + valve.bridge.w / 2, by, 18, "#5ef2b6", 110);
      showToast(`${valve.label} EXACT MATCH — +1 MOVE REFUNDED`, "ok");
    } else if (valve.value === valve.fractureAt) {
      shakeTimer = 0.22;
      spawnParticles(valve.panelX, valve.panelY - 12, 16, "#ff6b7a", 130);
      showToast(`${valve.label} ENTERED BRITTLE FRACTURE ZONE!`, "warn");
    }

    updateHud();
  }

  function releaseMarble() {
    if (state !== "playing") return;
    state = "rolling";
    marble.active = true;
    marble.vx = 105;
    marble.vy = 0;
    btnRelease.disabled = true;
    spawnParticles(marble.x, marble.y, 12, "#8be9fd", 70);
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
    state = "lost";
    marble.active = false;
    shakeTimer = 0.35;
    spawnParticles(marble.x, marble.y, 28, "#ff6b7a", 180);
    overlayTitle.textContent = "FRACTURE BREACH";
    overlayText.textContent = reason;
    btnStart.textContent = "RETRY VAULT";
    overlay.classList.add("visible");
  }

  function winVault() {
    state = "won";
    marble.active = false;
    spawnParticles(goal.x, goal.y, 34, "#5ef2b6", 190);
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
    if (shakeTimer > 0) shakeTimer = Math.max(0, shakeTimer - dt);

    if (toastTimer > 0) {
      toastTimer -= dt;
      if (toastTimer <= 0) toastEl.classList.remove("show");
    }

    // Ambient frost motes
    for (const m of frostMotes) {
      m.x += m.vx * dt;
      m.y += m.vy * dt;
      if (m.x > W + 10) m.x = -10;
      if (m.y < -10) m.y = H + 10;
      if (m.y > H + 10) m.y = -10;
    }

    // Smooth micrometer bridge animation
    for (const v of valves) {
      const targetY = v.bridge.baseY + v.value * v.bridge.stepY;
      v.bridgeY += (targetY - v.bridgeY) * Math.min(1, dt * 11);
      v.visualValue += (v.value - v.visualValue) * Math.min(1, dt * 14);
    }

    // Particles
    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.life -= dt;
      if (p.life <= 0) {
        particles.splice(i, 1);
        continue;
      }
      p.vy += 260 * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
    }

    // Marble rolling physics
    if (state === "rolling" && marble.active) {
      const gravity = 640;
      marble.vy += gravity * dt;
      marble.x += marble.vx * dt;
      marble.y += marble.vy * dt;

      marble.trail.push({ x: marble.x, y: marble.y });
      if (marble.trail.length > 18) marble.trail.shift();

      const surfaces = [
        ...platforms,
        ...valves.map(getBridgeRect)
      ];

      for (const s of surfaces) {
        if (marble.x >= s.x - 4 && marble.x <= s.x + s.w + 4) {
          const sy = getSurfaceY(s, marble.x);
          if (marble.y + marble.r >= sy && marble.y + marble.r <= sy + 24 && marble.vy >= 0) {
            marble.y = sy - marble.r;
            marble.vy = 0;
            marble.vx += Math.max(48, s.tilt * 460) * dt;
            marble.vx = Math.min(marble.vx, 250);
          }
        }
      }

      // Check brittle frost fracture collisions
      for (const f of fractures) {
        if (!f.broken &&
            marble.x + marble.r > f.x &&
            marble.x - marble.r < f.x + f.w &&
            marble.y + marble.r > f.y &&
            marble.y - marble.r < f.y + f.h) {
          f.broken = true;
          failVault("The marble struck a brittle frost fracture and shattered the ice shelf.");
          return;
        }
      }

      // Check goal cup
      const dx = marble.x - goal.x;
      const dy = marble.y - goal.y;
      if (Math.hypot(dx, dy) <= goal.r + marble.r * 0.45) {
        winVault();
        return;
      }

      // Out of bounds
      if (marble.y > H - 180 || marble.x > W + 30) {
        failVault("The marble dropped off the calibrated bridge path into the cryo trench.");
      }
    }
  }

  function drawBackground() {
    const grad = ctx.createLinearGradient(0, 0, 0, H);
    grad.addColorStop(0, "#081c29");
    grad.addColorStop(0.62, "#06141e");
    grad.addColorStop(1, "#091b27");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, W, H);

    // Subtle blueprint grid in vault chamber
    ctx.strokeStyle = "rgba(139, 233, 253, 0.055)";
    ctx.lineWidth = 1;
    for (let x = 0; x <= W; x += 40) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, 405);
      ctx.stroke();
    }
    for (let y = 0; y <= 405; y += 40) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(W, y);
      ctx.stroke();
    }

    // Cryo vapor motes
    for (const m of frostMotes) {
      ctx.fillStyle = `rgba(182, 245, 255, ${m.a})`;
      ctx.beginPath();
      ctx.arc(m.x, m.y, m.r, 0, Math.PI * 2);
      ctx.fill();
    }

    // Lower instrument console deck
    ctx.fillStyle = "rgba(8, 22, 33, 0.96)";
    ctx.fillRect(0, 400, W, H - 400);
    ctx.strokeStyle = "rgba(139, 233, 253, 0.28)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, 400);
    ctx.lineTo(W, 400);
    ctx.stroke();

    // Console header strip
    ctx.fillStyle = "rgba(139, 233, 253, 0.6)";
    ctx.font = "700 11px 'Segoe UI', sans-serif";
    ctx.textAlign = "left";
    ctx.fillText("FROST-VALVE MICROMETER ARRAY  //  EXACT MATCH REFUNDS +1 MOVE", 26, 422);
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

    // Frosted top highlight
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
      ctx.fillStyle = "rgba(255, 107, 122, 0.22)";
      ctx.strokeStyle = "#ff6b7a";
      ctx.lineWidth = 1.6;
      ctx.fillRect(f.x, f.y, f.w, f.h);
      ctx.strokeRect(f.x, f.y, f.w, f.h);

      // Jagged crack line
      ctx.beginPath();
      ctx.moveTo(f.x + 6, f.y + f.h * 0.5);
      ctx.lineTo(f.x + f.w * 0.28, f.y + 2);
      ctx.lineTo(f.x + f.w * 0.52, f.y + f.h - 2);
      ctx.lineTo(f.x + f.w * 0.78, f.y + 3);
      ctx.lineTo(f.x + f.w - 6, f.y + f.h * 0.55);
      ctx.stroke();

      ctx.fillStyle = "rgba(255, 148, 158, 0.85)";
      ctx.font = "700 10px 'Consolas', monospace";
      ctx.textAlign = "center";
      ctx.fillText("BRITTLE FRACTURE", f.x + f.w / 2, f.y + f.h + 13);
      ctx.restore();
    }
  }

  function drawGoal() {
    const pulse = 0.7 + 0.3 * Math.sin(simTime * 4);
    ctx.save();
    const g = ctx.createRadialGradient(goal.x, goal.y, 4, goal.x, goal.y, goal.r + 18);
    g.addColorStop(0, `rgba(94, 242, 182, ${0.42 * pulse})`);
    g.addColorStop(1, "rgba(94, 242, 182, 0)");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(goal.x, goal.y, goal.r + 18, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = "#5ef2b6";
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(goal.x, goal.y, goal.r, Math.PI * 0.12, Math.PI * 0.88);
    ctx.stroke();

    ctx.fillStyle = "#5ef2b6";
    ctx.font = "700 10px 'Consolas', monospace";
    ctx.textAlign = "center";
    ctx.fillText("CRYO CUP", goal.x, goal.y + goal.r + 18);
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
      ctx.setLineDash([7, 7]);
      ctx.strokeStyle = "rgba(94, 242, 182, 0.38)";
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
    const cy = v.panelY + 28;
    const drumW = 152;
    const drumH = 44;
    const matched = v.value === v.target;
    const inFracture = v.value === v.fractureAt;

    // Label + readout
    ctx.textAlign = "center";
    ctx.font = "700 12px 'Segoe UI', sans-serif";
    ctx.fillStyle = matched ? "#5ef2b6" : inFracture ? "#ff6b7a" : "#d8f8ff";
    ctx.fillText(`${v.label}  ${v.value.toFixed(2)} mm`, cx, cy - 38);

    ctx.font = "600 10px 'Consolas', monospace";
    ctx.fillStyle = matched ? "rgba(94,242,182,0.9)" : "rgba(139,233,253,0.7)";
    ctx.fillText(matched ? "EXACT MATCH (REFUNDED)" : `TARGET: ${v.target.toFixed(2)} mm`, cx, cy - 22);

    // Drum housing
    const x0 = cx - drumW / 2;
    const y0 = cy - drumH / 2;
    const drumGrad = ctx.createLinearGradient(x0, y0, x0, y0 + drumH);
    drumGrad.addColorStop(0, "#755320");
    drumGrad.addColorStop(0.32, "#e8c074");
    drumGrad.addColorStop(0.68, "#c29240");
    drumGrad.addColorStop(1, "#5c3f16");

    ctx.fillStyle = drumGrad;
    ctx.strokeStyle = matched ? "#5ef2b6" : inFracture ? "#ff6b7a" : "#f7dba0";
    ctx.lineWidth = matched ? 2.5 : 1.6;
    ctx.beginPath();
    ctx.roundRect(x0, y0, drumW, drumH, 8);
    ctx.fill();
    ctx.stroke();

    // Knurled micrometer ticks scrolling with visualValue
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(x0 + 2, y0 + 2, drumW - 4, drumH - 4, 6);
    ctx.clip();
    const tickSpacing = 14;
    const offset = (-v.visualValue * tickSpacing) % tickSpacing;
    ctx.strokeStyle = "rgba(32, 20, 4, 0.55)";
    ctx.lineWidth = 1.5;
    for (let tx = x0 - tickSpacing + offset; tx <= x0 + drumW + tickSpacing; tx += tickSpacing) {
      ctx.beginPath();
      ctx.moveTo(tx, y0 + 5);
      ctx.lineTo(tx, y0 + drumH - 5);
      ctx.stroke();
    }
    ctx.restore();

    // Center vernier needle
    ctx.strokeStyle = matched ? "#5ef2b6" : "#06131c";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(cx, y0 - 5);
    ctx.lineTo(cx, y0 + drumH + 5);
    ctx.stroke();

    // Step indicator bar below drum
    const barW = 140;
    const barY = cy + 36;
    const frac = (v.value - v.min) / (v.max - v.min);
    const tFrac = (v.target - v.min) / (v.max - v.min);
    ctx.fillStyle = "rgba(255,255,255,0.12)";
    ctx.fillRect(cx - barW / 2, barY, barW, 6);
    ctx.fillStyle = matched ? "#5ef2b6" : inFracture ? "#ff6b7a" : "#8be9fd";
    ctx.fillRect(cx - barW / 2, barY, barW * frac, 6);
    ctx.fillStyle = "#5ef2b6";
    ctx.fillRect(cx - barW / 2 + barW * tFrac - 2, barY - 3, 4, 12);

    // Minus / Plus tactile buttons
    const btnSize = 36;
    const minusRect = { x: x0 - btnSize - 10, y: cy - btnSize / 2, w: btnSize, h: btnSize };
    const plusRect = { x: x0 + drumW + 10, y: cy - btnSize / 2, w: btnSize, h: btnSize };

    for (const [rect, sym] of [[minusRect, "−"], [plusRect, "+"]]) {
      ctx.fillStyle = "#102a3c";
      ctx.strokeStyle = "rgba(139, 233, 253, 0.5)";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.roundRect(rect.x, rect.y, rect.w, rect.h, 8);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#e6f4fa";
      ctx.font = "700 20px 'Segoe UI', sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(sym, rect.x + rect.w / 2, rect.y + rect.h / 2 + 1);
    }
    ctx.textBaseline = "alphabetic";

    hitZones.push({ type: "minus", valve: v, rect: minusRect });
    hitZones.push({ type: "plus", valve: v, rect: plusRect });
    hitZones.push({ type: "drum", valve: v, rect: { x: x0, y: y0, w: drumW, h: drumH } });
  }

  function drawMarble() {
    if (!marble) return;
    // Trail
    for (let i = 0; i < marble.trail.length; i++) {
      const t = marble.trail[i];
      const a = (i / marble.trail.length) * 0.4;
      ctx.fillStyle = `rgba(139, 233, 253, ${a})`;
      ctx.beginPath();
      ctx.arc(t.x, t.y, marble.r * (0.4 + 0.5 * (i / marble.trail.length)), 0, Math.PI * 2);
      ctx.fill();
    }

    // Sphere
    const g = ctx.createRadialGradient(
      marble.x - 4, marble.y - 4, 2,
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
    if (shakeTimer > 0) {
      const mag = shakeTimer * 18;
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

  function getCanvasPoint(evt) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: (evt.clientX - rect.left) * (W / rect.width),
      y: (evt.clientY - rect.top) * (H / rect.height)
    };
  }

  function inRect(pt, r) {
    return pt.x >= r.x && pt.x <= r.x + r.w && pt.y >= r.y && pt.y <= r.y + r.h;
  }

  canvas.addEventListener("pointerdown", (evt) => {
    if (state !== "playing") return;
    const pt = getCanvasPoint(evt);
    for (const hz of hitZones) {
      if (!inRect(pt, hz.rect)) continue;
      if (hz.type === "minus") {
        adjustValve(hz.valve, -1);
        return;
      }
      if (hz.type === "plus") {
        adjustValve(hz.valve, 1);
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
    const pt = getCanvasPoint(evt);
    const stepPx = 22;
    const deltaSteps = Math.round((pt.x - dragStartX) / stepPx);
    const desired = Math.max(draggingValve.min, Math.min(draggingValve.max, dragStartValue + deltaSteps));
    if (desired !== draggingValve.value) {
      adjustValve(draggingValve, desired > draggingValve.value ? 1 : -1);
    }
  });

  canvas.addEventListener("pointerup", () => {
    draggingValve = null;
  });

  btnRelease.addEventListener("click", releaseMarble);
  btnReset.addEventListener("click", () => {
    loadVault(vaultIndex);
    showToast("Vault reset to initial pressure.", "");
  });

  btnStart.addEventListener("click", () => {
    overlay.classList.remove("visible");
    if (state === "won" && vaultIndex + 1 < VAULTS.length) {
      loadVault(vaultIndex + 1);
    } else if (state === "lost") {
      loadVault(vaultIndex);
    } else {
      loadVault(0);
    }
  });

  window.addEventListener("keydown", (evt) => {
    if (evt.code === "Space" && state === "playing") {
      evt.preventDefault();
      releaseMarble();
    }
  });

  // Boot initial preview behind overlay & start single requestAnimationFrame loop
  loadVault(0);
  state = "title";
  btnRelease.disabled = true;
  btnReset.disabled = true;
  requestAnimationFrame(frame);
})();
