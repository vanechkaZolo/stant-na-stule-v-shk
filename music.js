// ============================================================
//  РЕЖИМ "УРОК МУЗЫКИ" — пиление парты линейкой (A/D по очереди)
// ============================================================

const musicState = {
  linearX: 0.4,
  targetX: 0.4,
  expectedKey: 'a',
  progress: 0,
  active: false,
  lastPressAt: -10,
  marks: [],
  notes: []
};

function resetMusic() {
  musicState.linearX = 0.4;
  musicState.targetX = 0.4;
  musicState.expectedKey = 'a';
  musicState.progress = 0;
  musicState.active = false;
  musicState.lastPressAt = -10;
  musicState.marks = [];
  musicState.notes = [];
}

function musicScreenPos() {
  const deskX = W * 0.15;
  const deskY = H * 0.62;
  const deskW = W * 0.7;
  const deskH = H * 0.22;
  return { x: deskX + deskW * musicState.linearX, y: deskY + deskH * 0.5 };
}

function musicPress(key) {
  if (state.gameMode !== 'music' || !state.running || state.over) return;

  if (musicState.expectedKey === key) {
    // правильное чередование
    if (key === 'a') musicState.targetX = 0.10;
    else musicState.targetX = 0.90;

    musicState.expectedKey = (key === 'a') ? 'd' : 'a';
    musicState.progress += 0.14;
    musicState.lastPressAt = state.t;
    musicState.active = true;

    const p = musicScreenPos();
    musicState.notes.push({
      x: p.x + (Math.random() - 0.5) * 30,
      y: p.y,
      vx: (Math.random() - 0.5) * 120,
      vy: -40 - Math.random() * 80,
      life: 1,
      maxLife: 0.6 + Math.random() * 0.4,
      color: Math.random() < 0.5 ? '#ffd166' : '#ffffff',
      size: 2 + Math.random() * 3
    });

    if (musicState.progress >= 1) {
      musicState.progress = 0;
      state.combo++;
      state.comboTimer = 2.5;
      const mult = Math.min(state.combo, 5);
      state.score += 10 * mult;
      state.shake = 5;

      musicState.marks.push(musicState.linearX);
      if (musicState.marks.length > 30) musicState.marks.shift();

      beep(440 + mult * 60, 0.12, 'triangle', 0.07);
      burst(p.x, p.y, 12, '#ffd166');
    } else {
      beep(300, 0.05, 'square', 0.035);
    }
  } else {
    // неправильная клавиша (та же самая подряд)
    musicState.progress = Math.max(0, musicState.progress - 0.12);
    state.combo = 0;
    state.comboTimer = 0;
    beep(150, 0.12, 'square', 0.05);
  }
}

function updateMusic(dt) {
  updateParticles(dt);
  if (state.caughtFlash > 0) state.caughtFlash = Math.max(0, state.caughtFlash - dt * 2.2);
  if (state.caughtCooldown > 0) state.caughtCooldown = Math.max(0, state.caughtCooldown - dt);
  if (state.shake > 0.1) state.shake *= Math.pow(0.001, dt);
  else state.shake = 0;

  for (let i = musicState.notes.length - 1; i >= 0; i--) {
    const n = musicState.notes[i];
    n.life -= dt / n.maxLife;
    if (n.life <= 0) { musicState.notes.splice(i, 1); continue; }
    n.x += n.vx * dt;
    n.y += n.vy * dt;
    n.vy += 400 * dt;
  }

  if (state.over) return;
  if (!state.running) return;

  state.t += dt;
  updateTeacher(dt);

  // плавно двигаем линейку к targetX
  const k = Math.min(1, dt * 18);
  musicState.linearX += (musicState.targetX - musicState.linearX) * k;

  // если давно не нажимали — перестаём пилить
  if (state.t - musicState.lastPressAt > 0.35) {
    musicState.active = false;
  }

  if (musicState.active) {
    state.elapsed += dt;
  } else {
    musicState.progress = Math.max(0, musicState.progress - dt * 0.35);
  }

  if (state.comboTimer > 0) {
    state.comboTimer -= dt;
    if (state.comboTimer <= 0) state.combo = 0;
  }
}

function drawMusic() {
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

  const deskX = W * 0.15;
  const deskY = H * 0.62;
  const deskW = W * 0.7;
  const deskH = H * 0.22;

  ctx.fillStyle = 'rgba(0,0,0,0.25)';
  roundRect(deskX + 6, deskY + 8, deskW, deskH, 12);
  ctx.fill();

  const deskGrad = ctx.createLinearGradient(0, deskY, 0, deskY + deskH);
  deskGrad.addColorStop(0, '#c9945c');
  deskGrad.addColorStop(1, '#a07040');
  ctx.fillStyle = deskGrad;
  roundRect(deskX, deskY, deskW, deskH, 12);
  ctx.fill();
  ctx.strokeStyle = '#7a4a22';
  ctx.lineWidth = 3;
  ctx.stroke();

  for (const m of musicState.marks) {
    const mx = deskX + deskW * m;
    ctx.strokeStyle = 'rgba(60,30,10,0.5)';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(mx, deskY + deskH * 0.3);
    ctx.lineTo(mx, deskY + deskH * 0.7);
    ctx.stroke();
  }

  // подсказка
  ctx.fillStyle = 'rgba(255,255,255,0.8)';
  ctx.font = '16px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('Нажимай A и D по очереди, чтобы пилить парту', W / 2, deskY - 30);

  ctx.fillStyle = '#ffd166';
  ctx.font = 'bold 20px sans-serif';
  ctx.fillText('Следующая: ' + musicState.expectedKey.toUpperCase(), W / 2, deskY - 6);

  // ученик
  const skin = state.activeSkin && state.activeSkin !== 'default'
    ? SKINS.find(s => s.id === state.activeSkin) : null;
  let shirtColor = '#4a90d9';
  let hairColor = '#3a2a1a';
  if (skin) {
    if (skin.id === 'skin1') shirtColor = '#2fbf5a';
    if (skin.id === 'skin2') shirtColor = '#e03131';
    if (skin.id === 'skin3') shirtColor = '#1b1b1b';
    if (skin.id === 'skin4') shirtColor = '#f5f5f5';
    if (skin.id === 'skin5') shirtColor = '#1b1b1b';
    if (skin.id === 'skin6') shirtColor = '#1b1b1b';
  }

  const bodyX = deskX + deskW * 0.5;
  const bodyY = deskY - 10;

  const handY = deskY + deskH * 0.5;
  ctx.fillStyle = '#f2c49b';
  ctx.beginPath();
  ctx.ellipse(deskX + deskW * 0.35, handY, 26, 16, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(deskX + deskW * 0.65, handY, 26, 16, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = shirtColor;
  roundRect(bodyX - 50, bodyY - 60, 100, 70, 20);
  ctx.fill();

  ctx.fillStyle = '#f2c49b';
  ctx.beginPath();
  ctx.arc(bodyX, bodyY - 90, 36, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = hairColor;
  ctx.beginPath();
  ctx.arc(bodyX, bodyY - 90, 36, Math.PI * 1.05, Math.PI * 2.05);
  ctx.fill();

  ctx.fillStyle = '#1a1a1a';
  ctx.beginPath();
  ctx.arc(bodyX + 10, bodyY - 92, 4, 0, Math.PI * 2);
  ctx.fill();

  // линейка
  const lx = deskX + deskW * musicState.linearX;
  const ly = deskY + deskH * 0.5;

  ctx.fillStyle = 'rgba(0,0,0,0.25)';
  roundRect(lx - 10, ly - 6, 90, 20, 4);
  ctx.fill();

  const linGrad = ctx.createLinearGradient(lx, ly - 12, lx, ly + 10);
  linGrad.addColorStop(0, '#ffe27a');
  linGrad.addColorStop(1, '#e6b800');
  ctx.fillStyle = linGrad;
  roundRect(lx - 12, ly - 12, 90, 22, 4);
  ctx.fill();
  ctx.strokeStyle = '#8a6a10';
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.strokeStyle = 'rgba(80, 50, 0, 0.6)';
  ctx.lineWidth = 1.5;
  for (let i = 0; i < 9; i++) {
    const tx = lx - 8 + i * 10;
    ctx.beginPath();
    ctx.moveTo(tx, ly - 12);
    ctx.lineTo(tx, ly - 4);
    ctx.stroke();
  }

  // прогресс пиления
  const progW = 70;
  const progX = lx - 12;
  const progY = ly - 28;
  ctx.fillStyle = 'rgba(0,0,0,0.45)';
  roundRect(progX, progY, progW, 8, 4);
  ctx.fill();
  ctx.fillStyle = '#7cf7a0';
  roundRect(progX, progY, progW * musicState.progress, 8, 4);
  ctx.fill();

  for (const n of musicState.notes) {
    ctx.globalAlpha = Math.max(0, n.life);
    ctx.fillStyle = n.color;
    ctx.beginPath();
    ctx.arc(n.x, n.y, n.size, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  if (teacher.state === 'look' && state.running && !state.over) {
    const alpha = musicState.active ? 0.5 : 0;
    if (alpha > 0) {
      const g = ctx.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.25, W / 2, H / 2, Math.max(W, H) * 0.7);
      g.addColorStop(0, 'rgba(255,60,60,0)');
      g.addColorStop(1, `rgba(255,50,50,${alpha})`);
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, W, H);
    }
  }

  ctx.restore();

  drawParticles();
  drawCaughtFlash();
}

// --- Ввод для режима музыки ---
function isTypingTargetMusic(t) {
  if (!t) return false;
  const tag = t.tagName;
  return tag === 'INPUT' || tag === 'TEXTAREA' || t.isContentEditable;
}

window.addEventListener('keydown', (e) => {
  if (isTypingTargetMusic(e.target)) return;
  if (state.gameMode !== 'music' || !state.running || state.over) return;
  if (e.repeat) return; // игнорируем автоповтор при удержании

  const k = (e.key || '').toLowerCase();
  let key = null;
  if (e.code === 'ArrowLeft' || e.code === 'KeyA' || k === 'a' || k === 'ф') key = 'a';
  if (e.code === 'ArrowRight' || e.code === 'KeyD' || k === 'd' || k === 'в') key = 'd';
  if (!key) return;

  e.preventDefault();
  musicPress(key);
});

// Тач / мышь в режиме музыки
cvs.addEventListener('pointerdown', (e) => {
  if (state.gameMode !== 'music' || !state.running || state.over) return;
  const isLeft = e.clientX < W / 2;
  musicPress(isLeft ? 'a' : 'd');
});
