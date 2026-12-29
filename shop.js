// ============================================================
//  МАГАЗИН, КЕЙС-РЮКЗАК, ГАРДЕРОБ, ЛИДЕРБОРД
// ============================================================

// --- Мини-отрисовка скинов (для карточек и рулетки) ---
function drawSkin(ctx, w, h, skinId) {
  ctx.clearRect(0, 0, w, h);
  const cx = w / 2;

  const pantsColor = (skinId === 'skin1') ? '#1d5e2a' :
                     (skinId === 'skin2') ? '#c92a2a' :
                     (skinId === 'skin5') ? '#9aa0a6' : '#1f2328';

  const shirtColor = (skinId === 'skin1') ? '#2fbf5a' :
                     (skinId === 'skin2') ? '#e03131' :
                     (skinId === 'skin3') ? '#1b1b1b' :
                     (skinId === 'skin4') ? '#f5f5f5' :
                     (skinId === 'skin5') ? '#1b1b1b' :
                     (skinId === 'skin6') ? '#1b1b1b' : '#3a7bd5';

  // Стул
  ctx.strokeStyle = '#7a8696';
  ctx.lineWidth = Math.max(2, w * 0.025);
  ctx.beginPath();
  ctx.moveTo(cx - w * 0.28, h * 0.9);
  ctx.lineTo(cx - w * 0.24, h * 0.55);
  ctx.moveTo(cx + w * 0.28, h * 0.9);
  ctx.lineTo(cx + w * 0.24, h * 0.55);
  ctx.stroke();

  ctx.fillStyle = '#d4a574';
  ctx.fillRect(cx - w * 0.3, h * 0.52, w * 0.6, h * 0.06);

  ctx.fillStyle = '#c9945c';
  ctx.fillRect(cx - w * 0.28, h * 0.12, w * 0.56, h * 0.36);

  // Ноги
  ctx.strokeStyle = pantsColor;
  ctx.lineWidth = w * 0.16;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(cx, h * 0.56);
  ctx.lineTo(cx + w * 0.22, h * 0.58);
  ctx.lineTo(cx + w * 0.24, h * 0.85);
  ctx.stroke();

  // Обувь
  ctx.fillStyle = '#111';
  ctx.beginPath();
  ctx.ellipse(cx + w * 0.28, h * 0.88, w * 0.1, h * 0.04, 0, 0, Math.PI * 2);
  ctx.fill();

  // Туловище
  ctx.strokeStyle = shirtColor;
  ctx.lineWidth = w * 0.22;
  ctx.beginPath();
  ctx.moveTo(cx, h * 0.54);
  ctx.lineTo(cx - w * 0.04, h * 0.32);
  ctx.stroke();

  // Полоски Nike (3)
  if (skinId === 'skin3') {
    ctx.strokeStyle = '#fff';
    ctx.lineWidth = w * 0.025;
    ctx.beginPath();
    ctx.moveTo(cx - w * 0.12, h * 0.46);
    ctx.lineTo(cx - w * 0.06, h * 0.30);
    ctx.moveTo(cx - w * 0.07, h * 0.46);
    ctx.lineTo(cx - w * 0.01, h * 0.30);
    ctx.stroke();
  }

  // Санта (2)
  if (skinId === 'skin2') {
    ctx.fillStyle = '#fff';
    ctx.fillRect(cx - w * 0.14, h * 0.5, w * 0.22, h * 0.035);
    ctx.fillRect(cx - w * 0.15, h * 0.24, w * 0.24, h * 0.035);
  }

  // Принт (4)
  if (skinId === 'skin4') {
    ctx.fillStyle = '#333';
    ctx.beginPath();
    ctx.arc(cx - w * 0.04, h * 0.40, w * 0.05, 0, Math.PI * 2);
    ctx.fill();
  }

  // Принт (5)
  if (skinId === 'skin5') {
    ctx.fillStyle = '#e03131';
    ctx.fillRect(cx - w * 0.08, h * 0.38, w * 0.08, h * 0.05);
  }

  // Принт (6)
  if (skinId === 'skin6') {
    ctx.fillStyle = '#2fbf5a';
    ctx.fillRect(cx - w * 0.08, h * 0.39, w * 0.08, h * 0.05);
  }

  // Рука
  ctx.strokeStyle = '#f2c49b';
  ctx.lineWidth = w * 0.08;
  ctx.beginPath();
  ctx.moveTo(cx - w * 0.06, h * 0.34);
  ctx.lineTo(cx + w * 0.12, h * 0.42);
  ctx.stroke();

  // Голова
  ctx.fillStyle = '#f2c49b';
  ctx.beginPath();
  ctx.arc(cx - w * 0.02, h * 0.22, w * 0.13, 0, Math.PI * 2);
  ctx.fill();

  // Волосы
  ctx.fillStyle = '#3a2a1a';
  ctx.beginPath();
  ctx.arc(cx - w * 0.02, h * 0.22, w * 0.13, Math.PI * 1.05, Math.PI * 2.05);
  ctx.fill();

  // Шапка Санты (2)
  if (skinId === 'skin2') {
    ctx.fillStyle = '#e03131';
    ctx.beginPath();
    ctx.moveTo(cx - w * 0.16, h * 0.14);
    ctx.quadraticCurveTo(cx, h * 0.0, cx + w * 0.14, h * 0.12);
    ctx.lineTo(cx + w * 0.10, h * 0.16);
    ctx.lineTo(cx - w * 0.12, h * 0.18);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.beginPath();
    ctx.arc(cx + w * 0.13, h * 0.08, w * 0.04, 0, Math.PI * 2);
    ctx.fill();
  }

  // Кепка (5)
  if (skinId === 'skin5') {
    ctx.fillStyle = '#8a1f1f';
    ctx.beginPath();
    ctx.arc(cx - w * 0.02, h * 0.19, w * 0.14, Math.PI, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(cx - w * 0.18, h * 0.19, w * 0.34, h * 0.03);
  }

  // Очки (4)
  if (skinId === 'skin4') {
    ctx.fillStyle = '#111';
    ctx.fillRect(cx - w * 0.12, h * 0.21, w * 0.16, h * 0.03);
  }

  // Наушники (6)
  if (skinId === 'skin6') {
    ctx.strokeStyle = '#111';
    ctx.lineWidth = w * 0.04;
    ctx.beginPath();
    ctx.arc(cx - w * 0.02, h * 0.22, w * 0.15, Math.PI, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = '#222';
    ctx.beginPath();
    ctx.arc(cx - w * 0.17, h * 0.22, w * 0.05, 0, Math.PI * 2);
    ctx.arc(cx + w * 0.13, h * 0.22, w * 0.05, 0, Math.PI * 2);
    ctx.fill();
  }

  // Глаз
  ctx.fillStyle = '#1a1a1a';
  ctx.beginPath();
  ctx.arc(cx + w * 0.02, h * 0.22, w * 0.018, 0, Math.PI * 2);
  ctx.fill();
}

function drawSkinMini(canvas, skinId) {
  const ctx = canvas.getContext('2d');
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const w = canvas.width / dpr;
  const h = canvas.height / dpr;
  canvas.width = Math.floor(w * dpr);
  canvas.height = Math.floor(h * dpr);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  drawSkin(ctx, w, h, skinId);
}

// ============================================================
//  КЕЙС / РУЛЕТКА
// ============================================================
function pickWeighted() {
  const total = SKINS.reduce((s, sk) => s + sk.chance, 0);
  let r = Math.random() * total;
  for (const sk of SKINS) {
    r -= sk.chance;
    if (r <= 0) return sk;
  }
  return SKINS[0];
}

let caseOpening = false;

function openCase() {
  if (caseOpening) return;
  if (state.coins < CASE_COST) {
    alert('Недостаточно монет! Нужно ' + CASE_COST + ' 🪙');
    return;
  }

  state.coins -= CASE_COST;
  updateCoinUI();
  if (state.playerId) {
    sb.updateUser(state.playerId, { coins: state.coins }).catch(() => {});
  }

  const won = pickWeighted();
  const alreadyOwned = state.ownedSkins.includes(won.id);

  caseOpening = true;
  caseScreen.classList.remove('hidden');
  shopScreen.classList.add('hidden');

  const strip = document.getElementById('rouletteStrip');
  const resultEl = document.getElementById('caseResult');
  resultEl.textContent = '';
  strip.innerHTML = '';

  const items = [];
  const totalItems = 44;
  const winIndex = 38;
  for (let i = 0; i < totalItems; i++) {
    const sk = (i === winIndex) ? won : SKINS[Math.floor(Math.random() * SKINS.length)];
    items.push(sk);
  }

  items.forEach(sk => {
    const div = document.createElement('div');
    div.className = 'roulette-item';
    const c = document.createElement('canvas');
    c.width = 60;
    c.height = 70;
    drawSkinMini(c, sk.id);
    const lbl = document.createElement('div');
    lbl.textContent = sk.name;
    div.appendChild(c);
    div.appendChild(lbl);
    strip.appendChild(div);
  });

  const itemW = 100;
  const wrap = document.querySelector('.roulette-wrap');
  const wrapW = wrap.clientWidth;
  const startOffset = -wrapW / 2;
  const targetCenter = winIndex * itemW + itemW / 2;
  const endOffset = startOffset - (targetCenter - wrapW / 2);

  strip.style.transform = `translateX(${startOffset}px)`;
  strip.style.transition = 'none';

  requestAnimationFrame(() => {
    strip.style.transition = 'transform 4.5s cubic-bezier(0.12, 0.85, 0.15, 1)';
    strip.style.transform = `translateX(${endOffset}px)`;
  });

  setTimeout(() => {
    caseOpening = false;
    if (alreadyOwned) {
      state.coins += won.sell;
      updateCoinUI();
      if (state.playerId) {
        sb.updateUser(state.playerId, { coins: state.coins }).catch(() => {});
      }
      resultEl.innerHTML = `🎉 Выпал повтор: <b>${won.name}</b><br>Продано за +${won.sell} 🪙`;
    } else {
      state.ownedSkins.push(won.id);
      updateCoinUI();
      if (state.playerId) {
        sb.updateUser(state.playerId, {
          owned_skins: state.ownedSkins.join(','),
          coins: state.coins
        }).catch(() => {});
      }
      resultEl.innerHTML = `🎉 Новый скин: <b>${won.name}</b><br>Добавлен в гардероб!`;
    }
    beep(660, 0.2, 'triangle', 0.1);
  }, 4700);
}

// ============================================================
//  ГАРДЕРОБ
// ============================================================
function renderWardrobe() {
  const grid = document.getElementById('wardrobeGrid');
  if (!grid) return;
  grid.innerHTML = '';

  // Кнопка «Стандартный»
  const def = document.createElement('div');
  def.className = 'skin-card' + (state.activeSkin === 'default' ? ' active' : '');
  const c0 = document.createElement('canvas');
  c0.width = 90;
  c0.height = 120;
  drawSkinMini(c0, 'default');
  def.appendChild(c0);
  const l0 = document.createElement('div');
  l0.className = 'skin-label';
  l0.textContent = 'Стандартный';
  def.appendChild(l0);
  def.addEventListener('click', () => {
    state.activeSkin = 'default';
    localStorage.setItem('chairActiveSkin', 'default');
    if (state.playerId) {
      sb.updateUser(state.playerId, { active_skin: 'default' }).catch(() => {});
    }
    renderWardrobe();
  });
  grid.appendChild(def);

  SKINS.forEach(sk => {
    const owned = state.ownedSkins.includes(sk.id);
    const card = document.createElement('div');
    card.className = 'skin-card' + (owned ? '' : ' locked') + (state.activeSkin === sk.id ? ' active' : '');
    const c = document.createElement('canvas');
    c.width = 90;
    c.height = 120;
    drawSkinMini(c, sk.id);
    card.appendChild(c);

    const lbl = document.createElement('div');
    lbl.className = 'skin-label';
    lbl.textContent = sk.name;
    card.appendChild(lbl);

    const rar = document.createElement('div');
    rar.className = 'skin-rarity';
    rar.textContent = owned ? sk.rarity : 'Не открыт';
    card.appendChild(rar);

    if (owned) {
      card.addEventListener('click', () => {
        state.activeSkin = sk.id;
        localStorage.setItem('chairActiveSkin', sk.id);
        if (state.playerId) {
          sb.updateUser(state.playerId, { active_skin: sk.id }).catch(() => {});
        }
        renderWardrobe();
      });
    }
    grid.appendChild(card);
  });
}

// ============================================================
//  ТАБЛИЦА ЛИДЕРОВ
// ============================================================
function renderLeaders(rows) {
  const box = document.getElementById('leadersList');
  if (!box) return;
  if (!rows.length) {
    box.innerHTML = '<div class="empty">Пока никто не играл.<br>Стань первым!</div>';
    return;
  }
  box.innerHTML = '';
  rows.forEach((r, i) => {
    const row = document.createElement('div');
    row.className = 'leader-row' + (r.name === state.playerName ? ' me' : '');
    const medal = i === 0 ? '🥇' : i === 1 ? '🥈' : i === 2 ? '🥉' : (i + 1);
    const d = r.created_at ? new Date(r.created_at) : null;
    const dateStr = d ? d.toLocaleDateString('ru-RU', { day: '2-digit', month: '2-digit' }) : '';
    row.innerHTML =
      `<span class="place">${medal}</span>` +
      `<span class="name">${escapeHtml(r.name || 'Игрок')}</span>` +
      `<span class="score">${r.score}</span>` +
      `<span class="meta">${(r.time ?? 0).toFixed(1)}с ${dateStr}</span>`;
    box.appendChild(row);
  });
}

function escapeHtml(s) {
  return String(s).replace(/[&<>"']/g, (c) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;'
  }[c]));
}
