// ============================================================
//  ИГРА: физика, отрисовка, учитель, ввод
// ============================================================

const cvs = document.getElementById('c');
const ctx = cvs.getContext('2d');
let W = 0, H = 0, dpr = 1;

function resize() {
  dpr = Math.min(window.devicePixelRatio || 1, 2);
  W = window.innerWidth;
  H = window.innerHeight;
  cvs.width = Math.floor(W * dpr);
  cvs.height = Math.floor(H * dpr);
  cvs.style.width = W + 'px';
  cvs.style.height = H + 'px';
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

  const bg = document.getElementById('menuFallbackBg');
  if (bg && typeof setupMenuBg === 'function' && !document.getElementById('menuScreen').classList.contains('hidden')) {
    setupMenuBg();
  }
}
window.addEventListener('resize', resize);
resize();

const G = GAME_CFG;
const teacher = { state: 'away', timer: 3, lookDuration: 1.7, turnTime: 0.75 };
let inputBack = false, inputLevel = false;
let lastTeacherState = '';

function roundRect(x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

let audioCtx = null;
function beep(freq, dur, type = 'sine', vol = 0.06) {
  try {
    if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    const o = audioCtx.createOscillator();
    const g = audioCtx.createGain();
    o.type = type;
    o.frequency.value = freq;
    g.gain.setValueAtTime(vol, audioCtx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + dur);
    o.connect(g);
    g.connect(audioCtx.destination);
    o.start();
    o.stop(audioCtx.currentTime + dur);
  } catch (e) {}
}

function layout() {
  const px = W / 2, py = H * 0.88;
  const scale = Math.min(W * 0.55, H * 0.55) / 300;
  return { px, py, scale };
}

function targetScreenPos(angle) {
  const { px, py, scale } = layout();
  const R = G.TARGET_R * scale;
  return { x: px + Math.sin(angle) * R, y: py - Math.cos(angle) * R };
}

function burst(x, y, n, color) {
  for (let i = 0; i < n; i++) {
    const a = Math.random() * Math.PI * 2;
    const sp = 90 + Math.random() * 260;
    state.particles.push({
      x, y,
      vx: Math.cos(a) * sp,
      vy: Math.sin(a) * sp - 80,
      life: 1,
      maxLife: 0.5 + Math.random() * 0.5,
      size: 2 + Math.random() * 4,
      color
    });
  }
}

function updateParticles(dt) {
  for (let i = state.particles.length - 1; i >= 0; i--) {
    const p = state.particles[i];
    p.life -= dt / p.maxLife;
    if (p.life <= 0) { state.particles.splice(i, 1); continue; }
    p.vy += 900 * dt;
    p.x += p.vx * dt;
    p.y += p.vy * dt;
  }
}

function drawParticles() {
  for (const p of state.particles) {
    ctx.globalAlpha = Math.max(0, p.life);
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.size * p.life, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

function drawSausageCoin(targetCtx, size) {
  const r = size / 2;
  targetCtx.save();

  const g = targetCtx.createRadialGradient(r * 0.6, r * 0.5, size * 0.05, r, r, r);
  g.addColorStop(0, '#fff3a8');
  g.addColorStop(0.55, '#ffd166');
  g.addColorStop(1, '#c98a1a');
  targetCtx.fillStyle = g;
  targetCtx.beginPath();
  targetCtx.arc(r, r, r - 1, 0, Math.PI * 2);
  targetCtx.fill();

  targetCtx.strokeStyle = '#8a5a10';
  targetCtx.lineWidth = Math.max(1, size * 0.045);
  targetCtx.stroke();

  targetCtx.strokeStyle = 'rgba(138,90,16,0.55)';
  targetCtx.lineWidth = Math.max(1, size * 0.025);
  targetCtx.beginPath();
  targetCtx.arc(r, r, r * 0.78, 0, Math.PI * 2);
  targetCtx.stroke();

  targetCtx.save();
  targetCtx.translate(r, r);
  targetCtx.rotate(-Math.PI / 4);

  targetCtx.fillStyle = '#e8b06a';
  targetCtx.beginPath();
  targetCtx.ellipse(0, 0, size * 0.30, size * 0.13, 0, 0, Math.PI * 2);
  targetCtx.fill();

  targetCtx.fillStyle = '#c94a3a';
  targetCtx.beginPath();
  targetCtx.ellipse(0, 0, size * 0.23, size * 0.075, 0, 0, Math.PI * 2);
  targetCtx.fill();

  targetCtx.strokeStyle = '#ffe27a';
  targetCtx.lineWidth = Math.max(1, size * 0.028);
  targetCtx.beginPath();
  for (let i = -2; i <= 2; i++) {
    const x = i * size * 0.075;
    const y = (i % 2 === 0 ? 1 : -1) * size * 0.022;
    if (i === -2) targetCtx.moveTo(x, y);
    else targetCtx.lineTo(x, y);
  }
  targetCtx.stroke();

  targetCtx.restore();
  targetCtx.restore();
}

function renderCoinIcons() {
  const icon = document.getElementById('coinIcon');
  if (icon) {
    const ictx = icon.getContext('2d');
    ictx.clearRect(0, 0, icon.width, icon.height);
    drawSausageCoin(ictx, icon.width);
  }
}

function spawnTarget() {
  const maxA = G.MAX_TILT - 0.15;
  const angle = -(0.15 + Math.random() * (maxA - 0.15));
  state.target = { angle, appear: 0, hold: 0 };
}

function collect() {
  const t = state.target;
  state.combo++;
  state.comboTimer = 2.5;
  const mult = Math.min(state.combo, 5);
  state.score += 10 * mult;

  const pos = targetScreenPos(t.angle);
  burst(pos.x, pos.y, 22, '#ffd166');
  burst(pos.x, pos.y, 10, '#ffffff');
  state.shake = 7;

  beep(520 + mult * 90, 0.16, 'triangle', 0.08);
  if (mult >= 3) beep(880, 0.1, 'sine', 0.05);

  state.target = null;
  state.spawnDelay = G.SPAWN_DELAY;
}

function caught() {
  if (state.caughtCooldown > 0) return;
  state.caughtCooldown = 2.0;
  if (typeof gameOver === 'function') gameOver('caught');
}

function updateTeacher(dt) {
  teacher.timer -= dt;
  if (teacher.timer <= 0) {
    if (teacher.state === 'away') {
      teacher.state = 'turning';
      teacher.timer = teacher.turnTime;
      beep(440, 0.12, 'square', 0.05);
      state.target = null;
      state.spawnDelay = 0.6;
    } else if (teacher.state === 'turning') {
      teacher.state = 'look';
      teacher.timer = teacher.lookDuration;
      beep(330, 0.22, 'square', 0.07);
    } else if (teacher.state === 'look') {
      teacher.state = 'away';
      const awayMin = Math.max(2.4, 4.2 - state.score / 500);
      const awayMax = Math.max(3.4, 6.4 - state.score / 500);
      teacher.timer = awayMin + Math.random() * (awayMax - awayMin);
    }
  }
  if (teacher.state === 'look' && state.running && !state.over) {
    if (state.gameMode === 'music') {
      if (typeof musicState !== 'undefined' &&
          musicState.linearX > musicState.zoneStart &&
          musicState.linearX < musicState.zoneEnd) {
        caught();
      }
    } else {
      if (Math.abs(state.theta) > G.CATCH_TOL) caught();
    }
  }
}

function update(dt) {
  if (state.gameMode === 'music') {
    updateMusic(dt);
    return;
  }

  updateParticles(dt);
  if (state.caughtFlash > 0) state.caughtFlash = Math.max(0, state.caughtFlash - dt * 2.2);
  if (state.caughtCooldown > 0) state.caughtCooldown = Math.max(0, state.caughtCooldown - dt);
  if (state.shake > 0.1) state.shake *= Math.pow(0.001, dt);
  else state.shake = 0;

  if (state.over) {
    state.omega -= 14 * dt;
    state.theta += state.omega * dt;
    if (state.theta < -Math.PI / 2) {
      state.theta = -Math.PI / 2;
      state.omega = 0;
    }
    return;
  }

  if (!state.running) return;

  state.t += dt;
  updateTeacher(dt);

  if (inputBack && !inputLevel) state.omega -= G.PUSH * dt;
  else if (inputLevel && !inputBack) state.omega += G.PULL * dt;
  else if (!inputBack && !inputLevel) state.omega += (-G.RETURN_K * state.theta - G.RETURN_D * state.omega) * dt;
  else state.omega += -G.RETURN_D * state.omega * dt;

  state.omega *= Math.pow(0.6, dt);
  state.theta += state.omega * dt;

  if (state.theta > 0) {
    state.theta = 0;
    if (state.omega > 0) state.omega = 0;
  }

  if (state.theta < -G.MAX_TILT) {
    state.theta = -G.MAX_TILT;
    if (typeof gameOver === 'function') gameOver('fall');
    return;
  }

  if (Math.abs(state.theta) > G.ROCK_THRESHOLD) {
    state.elapsed += dt;
  }

  if (state.comboTimer > 0) {
    state.comboTimer -= dt;
    if (state.comboTimer <= 0) state.combo = 0;
  }

  if (!state.target && teacher.state === 'away') {
    state.spawnDelay -= dt;
    if (state.spawnDelay <= 0) spawnTarget();
  } else if (state.target) {
    const t = state.target;
    t.appear = Math.min(1, t.appear + dt * 5);
    const tol = Math.max(0.065, G.TOL - state.score / 60000);
    if (Math.abs(state.theta - t.angle) < tol) {
      t.hold += dt;
      if (t.hold >= G.HOLD) collect();
    } else {
      t.hold = Math.max(0, t.hold - dt * 3);
    }
  }
}

function drawClassroom() {
  const wallGrad = ctx.createLinearGradient(0, 0, 0, H * 0.72);
  wallGrad.addColorStop(0, '#e8dcc0');
  wallGrad.addColorStop(1, '#c8b898');
  ctx.fillStyle = wallGrad;
  ctx.fillRect(0, 0, W, H * 0.72);

  const floorY = H * 0.72;
  const floorGrad = ctx.createLinearGradient(0, floorY, 0, H);
  floorGrad.addColorStop(0, '#a47a4a');
  floorGrad.addColorStop(1, '#6a4a30');
  ctx.fillStyle = floorGrad;
  ctx.fillRect(0, floorY, W, H - floorY);

  ctx.strokeStyle = 'rgba(0,0,0,0.15)';
  ctx.lineWidth = 1;
  for (let y = floorY + 20; y < H; y += 28) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(W, y);
    ctx.stroke();
  }

  const bbW = Math.min(W * 0.72, 820);
  const bbX = (W - bbW) / 2;
  const bbY = H * 0.05;
  const bbH = H * 0.28;

  ctx.fillStyle = '#6b4a2a';
  ctx.fillRect(bbX - 12, bbY - 12, bbW + 24, bbH + 24);
  ctx.fillStyle = '#8a6a3a';
  ctx.fillRect(bbX - 6, bbY - 6, bbW + 12, bbH + 12);

  const bbGrad = ctx.createLinearGradient(0, bbY, 0, bbY + bbH);
  bbGrad.addColorStop(0, '#2a4a35');
  bbGrad.addColorStop(1, '#1a3a25');
  ctx.fillStyle = bbGrad;
  ctx.fillRect(bbX, bbY, bbW, bbH);

  ctx.save();
  ctx.textAlign = 'center';
  ctx.fillStyle = 'rgba(240, 240, 220, 0.78)';
  ctx.font = `bold ${Math.min(46, bbH * 0.24)}px serif`;
  ctx.fillText(state.gameMode === 'music' ? 'Урок музыки' : 'Не качайся на стуле!', W / 2, bbY + bbH * 0.34);

  ctx.font = `${Math.min(22, bbH * 0.11)}px serif`;
  ctx.fillStyle = 'rgba(240, 240, 220, 0.5)';
  ctx.fillText(state.gameMode === 'music' ? 'Выучить гаммы' : 'Домашнее задание: §12, упр. 3', W / 2, bbY + bbH * 0.62);

  ctx.strokeStyle = 'rgba(240, 240, 220, 0.4)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  for (let i = 0; i <= 60; i++) {
    const x = bbX + bbW * 0.2 + i * (bbW * 0.6 / 60);
    const y = bbY + bbH * 0.82 + Math.sin(i / 5) * bbH * 0.06;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.stroke();
  ctx.restore();

  const winX = bbX + bbW + 30;
  const winW = Math.min(W - winX - 20, 180);
  if (winW > 70) {
    const winY = bbY, winH = bbH * 0.85;
    const skyGrad = ctx.createLinearGradient(0, winY, 0, winY + winH);
    skyGrad.addColorStop(0, '#87ceeb');
    skyGrad.addColorStop(1, '#4a8ac4');
    ctx.fillStyle = skyGrad;
    ctx.fillRect(winX, winY, winW, winH);

    ctx.strokeStyle = '#6b4a2a';
    ctx.lineWidth = 6;
    ctx.strokeRect(winX, winY, winW, winH);
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(winX + winW / 2, winY);
    ctx.lineTo(winX + winW / 2, winY + winH);
    ctx.moveTo(winX, winY + winH / 2);
    ctx.lineTo(winX + winW, winY + winH / 2);
    ctx.stroke();

    ctx.fillStyle = 'rgba(200, 60, 60, 0.45)';
    ctx.beginPath();
    ctx.moveTo(winX, winY);
    ctx.quadraticCurveTo(winX - 8, winY + winH / 2, winX, winY + winH);
    ctx.lineTo(winX - 26, winY + winH);
    ctx.quadraticCurveTo(winX - 34, winY + winH / 2, winX - 26, winY);
    ctx.closePath();
    ctx.fill();
  }

  drawDeskRow(floorY, 0.55, 0.45);
  drawDeskRow(floorY + (H - floorY) * 0.3, 0.75, 0.65);
}

function drawDeskRow(baseY, sc, alpha) {
  const numDesks = Math.max(2, Math.floor(W / 320));
  const spacing = W / numDesks;
  const deskW = 180 * sc;
  const deskH = 70 * sc;
  ctx.globalAlpha = alpha;
  for (let i = 0; i < numDesks; i++) {
    const x = spacing * i + spacing / 2 - deskW / 2;
    const y = baseY;
    ctx.fillStyle = '#4a3520';
    roundRect(x, y - deskH * 0.6, deskW, deskH * 0.22, 4);
    ctx.fill();
    ctx.fillStyle = '#3a2815';
    ctx.fillRect(x + deskW * 0.08, y - deskH * 0.42, deskW * 0.1, deskH * 0.42);
    ctx.fillRect(x + deskW * 0.82, y - deskH * 0.42, deskW * 0.1, deskH * 0.42);
  }
  ctx.globalAlpha = 1;
}

function drawTeacher() {
  const x = W / 2, y = H * 0.20;
  const sc = Math.min(W, H) / 700;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(sc, sc);

  const lookingAtClass = teacher.state === 'look';
  const turning = teacher.state === 'turning';

  if (lookingAtClass) {
    const pulse = 0.55 + Math.sin(state.t * 10) * 0.25;
    const glow = ctx.createRadialGradient(0, 0, 20, 0, 0, 180);
    glow.addColorStop(0, `rgba(255, 80, 80, ${pulse * 0.5})`);
    glow.addColorStop(1, 'rgba(255, 80, 80, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(0, 0, 180, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.fillStyle = '#6a4a7a';
  ctx.beginPath();
  ctx.moveTo(-95, 130);
  ctx.quadraticCurveTo(-85, 40, 0, 35);
  ctx.quadraticCurveTo(85, 40, 95, 130);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#fff';
  ctx.beginPath();
  ctx.moveTo(-18, 45);
  ctx.lineTo(0, 62);
  ctx.lineTo(18, 45);
  ctx.lineTo(10, 40);
  ctx.lineTo(0, 52);
  ctx.lineTo(-10, 40);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#f2c49b';
  ctx.fillRect(-14, 20, 28, 30);

  if (lookingAtClass) {
    ctx.fillStyle = '#f2c49b';
    ctx.beginPath();
    ctx.arc(0, 0, 58, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#4a3520';
    ctx.beginPath(); ctx.arc(0, 0, 58, Math.PI * 1.02, Math.PI * 2.02); ctx.fill();
    ctx.beginPath(); ctx.arc(0, 0, 58, Math.PI * 0.95, Math.PI * 1.05); ctx.fill();
    ctx.beginPath(); ctx.arc(0, 0, 58, Math.PI * 1.95, Math.PI * 2.05); ctx.fill();

    ctx.strokeStyle = '#222';
    ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(-20, -6, 16, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.arc(20, -6, 16, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-4, -6); ctx.lineTo(4, -6); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-36, -6); ctx.lineTo(-52, -10); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(36, -6); ctx.lineTo(52, -10); ctx.stroke();

    ctx.fillStyle = '#1a1a1a';
    ctx.beginPath(); ctx.arc(-20, -6, 6, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(20, -6, 6, 0, Math.PI * 2); ctx.fill();

    ctx.strokeStyle = '#4a3520';
    ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(-36, -26); ctx.lineTo(-10, -18); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(36, -26); ctx.lineTo(10, -18); ctx.stroke();

    ctx.strokeStyle = '#a04030';
    ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(-16, 26); ctx.lineTo(16, 26); ctx.stroke();

    ctx.strokeStyle = '#5a4020';
    ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(70, 80); ctx.lineTo(140, -10); ctx.stroke();
  } else {
    ctx.fillStyle = '#4a3520';
    ctx.beginPath(); ctx.arc(0, 0, 58, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(0, -52, 22, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#3a2815';
    ctx.beginPath(); ctx.arc(0, -52, 14, 0, Math.PI * 2); ctx.fill();

    ctx.strokeStyle = 'rgba(0,0,0,0.25)';
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(-30, -30); ctx.quadraticCurveTo(0, -8, 30, -30); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-32, 10); ctx.quadraticCurveTo(0, 26, 32, 10); ctx.stroke();

    ctx.strokeStyle = '#5a4020';
    ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(70, 80); ctx.lineTo(110, -50); ctx.stroke();
  }

  if (turning) {
    ctx.save();
    ctx.translate(0, -100);
    const bounce = Math.sin(state.t * 20) * 6;
    ctx.translate(0, bounce);
    ctx.fillStyle = '#ffd166';
    ctx.strokeStyle = '#000';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(0, 0, 30, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#000';
    ctx.font = 'bold 44px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('!', 0, 2);
    ctx.restore();
  }
  ctx.restore();
}

function drawArc(L) {
  const R = G.TARGET_R * L.scale;
  ctx.save();
  ctx.strokeStyle = 'rgba(120, 90, 50, 0.25)';
  ctx.lineWidth = 2;
  ctx.setLineDash([8, 10]);
  ctx.beginPath();
  ctx.arc(L.px, L.py, R, -Math.PI / 2 - G.MAX_TILT, -Math.PI / 2);
  ctx.stroke();

  if (teacher.state === 'look') {
    ctx.strokeStyle = 'rgba(80, 220, 120, 0.55)';
    ctx.lineWidth = 3;
    ctx.setLineDash([]);
    ctx.beginPath();
    ctx.arc(L.px, L.py, R, -Math.PI / 2 - G.CATCH_TOL, -Math.PI / 2);
    ctx.stroke();
  }
  ctx.restore();
}

function drawTarget(L) {
  const t = state.target;
  if (!t || t.appear <= 0) return;

  const R = G.TARGET_R * L.scale;
  const x = L.px + Math.sin(t.angle) * R;
  const y = L.py - Math.cos(t.angle) * R;
  const pulse = 1 + Math.sin(state.t * 6) * 0.07;
  const r = 26 * L.scale * t.appear * pulse;

  ctx.save();
  ctx.globalAlpha = 0.35 * t.appear;
  ctx.fillStyle = '#ffd166';
  ctx.beginPath();
  ctx.arc(x, y, r * 2.3, 0, Math.PI * 2);
  ctx.fill();

  ctx.globalAlpha = t.appear;
  const size = Math.max(24, r * 1.65);
  ctx.save();
  ctx.translate(x - size / 2, y - size / 2);
  drawSausageCoin(ctx, size);
  ctx.restore();

  if (t.hold > 0.005) {
    const prog = Math.min(1, t.hold / G.HOLD);
    ctx.strokeStyle = '#7cf7a0';
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(x, y, r * 1.55, -Math.PI / 2, -Math.PI / 2 + prog * Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();
}

function drawChair(L) {
  ctx.save();
  ctx.translate(L.px, L.py);
  ctx.rotate(state.theta);
  ctx.scale(L.scale, L.scale);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  ctx.strokeStyle = '#7a8696';
  ctx.lineWidth = 8;
  ctx.beginPath(); ctx.moveTo(-44, 0); ctx.lineTo(-40, -100); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(44, 0); ctx.lineTo(40, -100); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-42, -20); ctx.lineTo(42, -20); ctx.stroke();

  ctx.fillStyle = '#d4a574';
  roundRect(-56, -114, 112, 16, 4);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(-46, -230);
  ctx.quadraticCurveTo(0, -252, 46, -230);
  ctx.lineTo(48, -170);
  ctx.lineTo(-48, -170);
  ctx.closePath();
  ctx.fill();

  const active = state.activeSkin && state.activeSkin !== 'default' ? state.activeSkin : null;
  const skin = active && typeof SKINS !== 'undefined' ? SKINS.find(s => s.id === active) : null;

  let pantsColor = '#2d3e5e';
  let shirtColor = '#4a90d9';
  let armColor = '#3f7fc4';

  if (skin) {
    if (skin.id === 'skin1') { shirtColor = '#2fbf5a'; pantsColor = '#1d5e2a'; armColor = '#2fbf5a'; }
    if (skin.id === 'skin2') { shirtColor = '#e03131'; pantsColor = '#c92a2a'; armColor = '#e03131'; }
    if (skin.id === 'skin3') { shirtColor = '#1b1b1b'; pantsColor = '#1f2328'; armColor = '#1b1b1b'; }
    if (skin.id === 'skin4') { shirtColor = '#f5f5f5'; pantsColor = '#1f2328'; armColor = '#f5f5f5'; }
    if (skin.id === 'skin5') { shirtColor = '#1b1b1b'; pantsColor = '#9aa0a6'; armColor = '#1b1b1b'; }
    if (skin.id === 'skin6') { shirtColor = '#1b1b1b'; pantsColor = '#1f2328'; armColor = '#1b1b1b'; }
  }

  ctx.strokeStyle = pantsColor;
  ctx.lineWidth = 22;
  ctx.beginPath(); ctx.moveTo(0, -118); ctx.lineTo(55, -112); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(55, -112); ctx.lineTo(60, -50); ctx.stroke();

  ctx.fillStyle = '#1a1a1a';
  ctx.beginPath();
  ctx.ellipse(62, -48, 15, 9, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.fillRect(50, -52, 24, 3);

  ctx.strokeStyle = shirtColor;
  ctx.lineWidth = 30;
  ctx.beginPath(); ctx.moveTo(-2, -120); ctx.lineTo(-8, -200); ctx.stroke();

  ctx.strokeStyle = armColor;
  ctx.lineWidth = 16;
  ctx.beginPath(); ctx.moveTo(-5, -195); ctx.lineTo(25, -155); ctx.stroke();
  ctx.fillStyle = '#f2c49b';
  ctx.beginPath(); ctx.arc(28, -152, 9, 0, Math.PI * 2); ctx.fill();

  ctx.fillStyle = '#f2c49b';
  ctx.beginPath(); ctx.arc(-10, -232, 28, 0, Math.PI * 2); ctx.fill();

  ctx.fillStyle = '#3a2a1a';
  ctx.beginPath(); ctx.arc(-10, -232, 28, Math.PI * 1.05, Math.PI * 2.05); ctx.fill();

  const worried = Math.abs(state.theta) > G.MAX_TILT * 0.6;
  ctx.fillStyle = '#1a1a1a';
  ctx.beginPath(); ctx.arc(2, -234, worried ? 4 : 3.2, 0, Math.PI * 2); ctx.fill();

  if (worried) {
    ctx.fillStyle = '#4a2a1a';
    ctx.beginPath();
    ctx.ellipse(8, -222, 4, 6, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
}

function drawDanger() {
  const fallRatio = Math.abs(state.theta) / G.MAX_TILT;
  let fallAlpha = 0;
  if (fallRatio > 0.72) fallAlpha = (fallRatio - 0.72) / 0.28 * 0.5;

  let catchAlpha = 0;
  if (teacher.state === 'look' && state.running && !state.over) {
    const catchRatio = Math.abs(state.theta) / G.CATCH_TOL;
    if (catchRatio > 0.45) catchAlpha = Math.min(1, (catchRatio - 0.45) / 0.55) * 0.4;
  }
  const alpha = Math.max(fallAlpha, catchAlpha);
  if (alpha <= 0.01) return;

  const g = ctx.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.25, W / 2, H / 2, Math.max(W, H) * 0.7);
  g.addColorStop(0, 'rgba(255,60,60,0)');
  g.addColorStop(1, `rgba(255,50,50,${alpha})`);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);
}

function drawCaughtFlash() {
  if (state.caughtFlash <= 0) return;
  const g = ctx.createRadialGradient(W / 2, H / 2, 0, W / 2, H / 2, Math.max(W, H) * 0.75);
  g.addColorStop(0, 'rgba(255,80,80,0)');
  g.addColorStop(1, `rgba(255,40,40,${state.caughtFlash * 0.75})`);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);
}

function draw() {
  if (state.gameMode === 'music') {
    drawMusic();
    return;
  }

  const L = layout();
  let sx = 0, sy = 0;
  if (state.shake > 0.2) {
    sx = (Math.random() - 0.5) * state.shake;
    sy = (Math.random() - 0.5) * state.shake;
  }
  ctx.clearRect(0, 0, W, H);
  ctx.save();
  ctx.translate(sx, sy);
  drawClassroom();
  drawTeacher();
  drawArc(L);
  drawTarget(L);
  drawChair(L);
  ctx.restore();
  drawParticles();
  drawDanger();
  drawCaughtFlash();
}

const scoreEl = document.getElementById('score');
const bestEl  = document.getElementById('best');
const timerEl = document.getElementById('timer');
const comboEl = document.getElementById('combo');
const teacherStatusEl = document.getElementById('teacherStatus');

let lastScore = -1, lastBest = -1, lastCombo = -1, lastTime = -1;

function syncHud() {
  if (state.score !== lastScore) { scoreEl.textContent = state.score; lastScore = state.score; }
  if (state.best  !== lastBest)  { bestEl.textContent  = state.best;  lastBest  = state.best;  }

  const tShown = Math.round(state.elapsed * 10) / 10;
  if (tShown !== lastTime) { timerEl.textContent = tShown.toFixed(1) + 'с'; lastTime = tShown; }

  if (state.combo !== lastCombo) {
    lastCombo = state.combo;
    if (state.combo > 1) {
      comboEl.textContent = '×' + Math.min(state.combo, 5) + ' КОМБО';
      comboEl.classList.add('show');
    } else {
      comboEl.classList.remove('show');
    }
  }

  if (teacher.state !== lastTeacherState) {
    lastTeacherState = teacher.state;
    teacherStatusEl.className = teacher.state;
    if (state.gameMode === 'music') {
      teacherStatusEl.textContent =
        teacher.state === 'away' ? '✓ Учительница пишет ноты' :
        teacher.state === 'turning' ? '⚠ Учительница оборачивается...' :
        '🔴 УЧИТЕЛЬНИЦА СМОТРИТ!';
    } else {
      teacherStatusEl.textContent =
        teacher.state === 'away' ? '✓ Учитель пишет на доске' :
        teacher.state === 'turning' ? '⚠ Учитель оборачивается...' :
        '🔴 УЧИТЕЛЬ СМОТРИТ!';
    }
  }
}

let lastFrame = performance.now();
function loop(now) {
  let dt = (now - lastFrame) / 1000;
  lastFrame = now;
  if (dt > 0.05) dt = 0.05;
  update(dt);
  draw();
  syncHud();
  requestAnimationFrame(loop);
}
requestAnimationFrame(loop);

function isTypingTarget(t) {
  if (!t) return false;
  const tag = t.tagName;
  return tag === 'INPUT' || tag === 'TEXTAREA' || t.isContentEditable;
}

window.addEventListener('keydown', (e) => {
  if (isTypingTarget(e.target)) return;
  const k = (e.key || '').toLowerCase();
  if (e.code === 'ArrowLeft' || e.code === 'KeyA' || k === 'a' || k === 'ф') { inputBack = true; e.preventDefault(); }
  if (e.code === 'ArrowRight' || e.code === 'KeyD' || k === 'd' || k === 'в') { inputLevel = true; e.preventDefault(); }
  if (e.code === 'Space' || e.code === 'Enter') {
    if (!state.running && !document.getElementById('menuScreen').classList.contains('hidden')) {
      if (typeof startGame === 'function') startGame(state.gameMode);
    }
  }
});

window.addEventListener('keyup', (e) => {
  const k = (e.key || '').toLowerCase();
  if (e.code === 'ArrowLeft' || e.code === 'KeyA' || k === 'a' || k === 'ф') inputBack = false;
  if (e.code === 'ArrowRight' || e.code === 'KeyD' || k === 'd' || k === 'в') inputLevel = false;
});

const pointers = new Map();
cvs.addEventListener('pointerdown', (e) => {
  if (!state.running) return;
  const isLeft = e.clientX < W / 2;
  pointers.set(e.pointerId, isLeft);
  if (isLeft) inputBack = true; else inputLevel = true;
  try { cvs.setPointerCapture(e.pointerId); } catch (err) {}
});

function releasePointer(e) {
  pointers.delete(e.pointerId);
  let b = false, l = false;
  for (const isLeft of pointers.values()) {
    if (isLeft) b = true; else l = true;
  }
  inputBack = b;
  inputLevel = l;
}
cvs.addEventListener('pointerup', releasePointer);
cvs.addEventListener('pointercancel', releasePointer);
