// ============================================================
//  РЕЖИМ "УРОК МУЗЫКИ" — пиление парты линейкой
// ============================================================

const musicState = {
  linearX: 0.15,
  linearVel: 0,
  zoneStart: 0.35,
  zoneEnd: 0.65,
  progress: 0,
  marks: [],
  notes: []
};

function resetMusic() {
  musicState.linearX = 0.15;
  musicState.linearVel = 0;
  musicState.progress = 0;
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

function updateMusic(dt) {
  updateParticles(dt);
  if (state.caughtFlash > 0) state.caughtFlash = Math.max(0, state.caughtFlash - dt * 2.2);
  if (state.caughtCooldown > 0) state.caughtCooldown = Math.max(0, state.caughtCooldown - dt);
  if (state.shake > 0.1) state.shake *= Math.pow(0.001, dt); else state.shake = 0;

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

  const ACC = 4.0, MAX_V = 1.8;
  if (inputBack && !inputLevel) musicState.linearVel -= ACC * dt;
  else if (inputLevel && !inputBack) musicState.linearVel += ACC * dt;
  else musicState.linearVel *= Math.pow(0.01, dt);

  musicState.linearVel = Math.max(-MAX_V, Math.min(MAX_V, musicState.linearVel));
  musicState.linearX += musicState.linearVel * dt;

  if (musicState.linearX < 0.05) { musicState.linearX = 0.05; musicState.linearVel = 0; }
  if (musicState.linearX > 0.95) { musicState.linearX = 0.95; musicState.linearVel = 0; }

  const inZone = musicState.linearX > musicState.zoneStart && musicState.linearX < musicState.zoneEnd;

  if (inZone) {
    musicState.progress += dt * 1.2;
    state.elapsed += dt;

    if (Math.random() < dt * 30) {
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
    }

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
      const p = musicScreenPos();
      burst(p.x, p.y, 12, '#ffd166');
    }
  } else {
    musicState.progress = Math.max(0, musicState.progress - dt * 0.5);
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

  const zs = deskX + deskW * musicState.zoneStart;
  const ze = deskX + deskW * musicState.zoneEnd;
  ctx.save();
  ctx.setLineDash([8, 8]);
  ctx.strokeStyle = 'rgba(255, 80, 80, 0.6)';
  ctx.lineWidth = 3;
  ctx.strokeRect(zs, deskY + deskH * 0.2, ze - zs, deskH * 0.6);
  ctx.restore();

  ctx.fillStyle = 'rgba(255, 80, 80, 0.75)';
  ctx.font = '14px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('зона пиления', (zs + ze) / 2, deskY + deskH * 0.15);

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
    const inZone = musicState.linearX > musicState.zoneStart && musicState.linearX < musicState.zoneEnd;
    const nearZone = musicState.linearX > musicState.zoneStart - 0.1 && musicState.linearX < musicState.zoneEnd + 0.1;
    const alpha = inZone ? 0.5 : (nearZone ? 0.2 : 0);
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
