// ============================================================
//  ГЛАВНЫЙ ФАЙЛ: меню, старт/проигрыш, кнопки, сохранение
// ============================================================

const menuScreen    = document.getElementById('menuScreen');
const shopScreen    = document.getElementById('shopScreen');
const caseScreen    = document.getElementById('caseScreen');
const wardrobeScreen = document.getElementById('wardrobeScreen');
const leadersScreen = document.getElementById('leadersScreen');
const overScreen    = document.getElementById('over');
const userNameEl    = document.getElementById('userName');
const userBadge     = document.getElementById('userBadge');
const authScreen    = document.getElementById('authScreen');

// --- UI монет ---
function updateCoinUI() {
  const el = document.getElementById('coinBalance');
  if (el) el.textContent = state.coins;
  const shopEl = document.getElementById('shopCoins');
  if (shopEl) shopEl.textContent = state.coins;
}

function renderCoinIcons() {
  if (typeof drawSausageCoin !== 'function') return;
  const icon = document.getElementById('coinIcon');
  if (icon) {
    const ictx = icon.getContext('2d');
    ictx.clearRect(0, 0, icon.width, icon.height);
    drawSausageCoin(ictx, icon.width);
  }
}

// --- Фон меню ---
function setupMenuBg() {
  const old = document.getElementById('menuFallbackBg');
  if (old) old.remove();

  const imgEl = document.getElementById('menuBg');
  if (typeof SCHOOL_BG !== 'undefined' && SCHOOL_BG && SCHOOL_BG.startsWith('data:image')) {
    imgEl.src = SCHOOL_BG;
    imgEl.style.display = 'block';
    return;
  }
  imgEl.style.display = 'none';

  const c = document.createElement('canvas');
  c.id = 'menuFallbackBg';
  menuScreen.insertBefore(c, document.getElementById('menuShade'));

  const mw = menuScreen.clientWidth || window.innerWidth;
  const mh = menuScreen.clientHeight || window.innerHeight;

  c.width = Math.floor(1600 * dpr);
  c.height = Math.floor(900 * dpr);
  c.style.width = mw + 'px';
  c.style.height = mh + 'px';

  const g = c.getContext('2d');
  g.setTransform(dpr, 0, 0, dpr, 0, 0);

  const sky = g.createLinearGradient(0, 0, 0, 620);
  sky.addColorStop(0, '#8ec9f5');
  sky.addColorStop(0.55, '#c6e4fb');
  sky.addColorStop(1, '#eef7ff');
  g.fillStyle = sky;
  g.fillRect(0, 0, 1600, 900);

  const sunX = 1340, sunY = 130;
  const sunGlow = g.createRadialGradient(sunX, sunY, 10, sunX, sunY, 260);
  sunGlow.addColorStop(0, 'rgba(255,252,220,0.95)');
  sunGlow.addColorStop(0.35, 'rgba(255,244,190,0.55)');
  sunGlow.addColorStop(1, 'rgba(255,244,190,0)');
  g.fillStyle = sunGlow;
  g.beginPath(); g.arc(sunX, sunY, 260, 0, Math.PI * 2); g.fill();
  g.fillStyle = '#fffbe0';
  g.beginPath(); g.arc(sunX, sunY, 56, 0, Math.PI * 2); g.fill();

  const ground = g.createLinearGradient(0, 560, 0, 900);
  ground.addColorStop(0, '#d7e8c2');
  ground.addColorStop(0.4, '#a9cf86');
  ground.addColorStop(1, '#6fa150');
  g.fillStyle = ground;
  g.fillRect(0, 560, 1600, 340);

  g.fillStyle = '#dcd3c1';
  g.beginPath();
  g.moveTo(0, 760); g.lineTo(1600, 760);
  g.lineTo(1600, 860); g.lineTo(0, 860);
  g.closePath(); g.fill();

  const bx = 430, by = 300, bw = 740, bh = 330;
  g.fillStyle = '#f2f3f5';
  g.beginPath();
  g.moveTo(bx + 120, by);
  g.lineTo(bx + bw - 120, by);
  g.lineTo(bx + bw, by + 90);
  g.lineTo(bx + bw, by + bh);
  g.lineTo(bx, by + bh);
  g.lineTo(bx, by + 90);
  g.closePath();
  g.fill();

  g.fillStyle = '#2c3340';
  g.beginPath();
  g.moveTo(bx - 40, by + 90);
  g.lineTo(bx + bw / 2, by - 40);
  g.lineTo(bx + bw + 40, by + 90);
  g.lineTo(bx + bw + 10, by + 96);
  g.lineTo(bx + bw / 2, by - 22);
  g.lineTo(bx - 10, by + 96);
  g.closePath();
  g.fill();

  g.fillStyle = '#ff8a1e';
  g.fillRect(bx + 230, by + 270, 280, 60);
  g.fillStyle = '#2f3a46';
  g.fillRect(bx + 280, by + 280, 70, 50);
  g.fillRect(bx + 390, by + 280, 70, 50);

  function archColumn(cx) {
    const colGrad = g.createLinearGradient(cx - 22, 0, cx + 22, 0);
    colGrad.addColorStop(0, '#ff9a3c');
    colGrad.addColorStop(0.5, '#ff7a10');
    colGrad.addColorStop(1, '#e26300');
    g.fillStyle = colGrad;
    g.fillRect(cx - 20, 420, 40, 320);
    g.fillStyle = '#ffffff';
    g.beginPath();
    g.moveTo(cx - 110, 420);
    g.lineTo(cx, 350);
    g.lineTo(cx + 110, 420);
    g.lineTo(cx + 96, 444);
    g.lineTo(cx, 382);
    g.lineTo(cx - 96, 444);
    g.closePath();
    g.fill();
  }
  archColumn(360);
  archColumn(1240);
}

// --- Старт игры ---
function startGame() {
  if (document.activeElement && document.activeElement.blur) document.activeElement.blur();

  state.running = true;
  state.over = false;
  state.theta = 0;
  state.omega = 0;
  state.score = 0;
  state.combo = 0;
  state.comboTimer = 0;
  state.t = 0;
  state.elapsed = 0;
  state.target = null;
  state.spawnDelay = 0.6;
  state.particles.length = 0;
  state.shake = 0;
  state.caughtCooldown = 0;
  state.caughtFlash = 0;
  state.runSaved = false;
  state.overReason = 'fall';

  inputBack = false;
  inputLevel = false;
  teacher.state = 'away';
  teacher.timer = 3.2;
// Если пользователь уже входил — сразу в меню
try {
  const saved = JSON.parse(localStorage.getItem('chairUser') || 'null');
  if (saved && saved.login) {
    state.playerName = saved.login;
    state.activeSkin = localStorage.getItem('chairActiveSkin') || 'default';
    const localCoins = +(localStorage.getItem('chairCoins') || 0);

    sb.findUser(saved.login).then(row => {
      if (row) {
        state.playerId = row.id;
        const dbCoins = (typeof row.coins === 'number') ? row.coins : 0;
        // Берём максимум из локальных и из базы — чтобы не потерять
        state.coins = Math.max(localCoins, dbCoins);
        localStorage.setItem('chairCoins', state.coins);

        // Если локально больше — синхронизируем в базу
        if (state.coins > dbCoins) {
          sb.updateUser(state.playerId, { coins: state.coins }).catch(() => {});
        }

        if (typeof row.owned_skins === 'string') {
          state.ownedSkins = row.owned_skins ? row.owned_skins.split(',').filter(Boolean) : [];
        }
        if (typeof row.active_skin === 'string' && row.active_skin) {
          state.activeSkin = row.active_skin;
        }
      } else {
        state.coins = localCoins;
      }
      authScreen.classList.add('hidden');
      menuScreen.classList.remove('hidden');
      updateCoinUI();
      renderCoinIcons();
      setupMenuBg();
    }).catch(() => {
      state.coins = localCoins;
      authScreen.classList.add('hidden');
      menuScreen.classList.remove('hidden');
      updateCoinUI();
      renderCoinIcons();
      setupMenuBg();
    });
  }
} catch (e) {}
  menuScreen.classList.add('hidden');
  leadersScreen.classList.add('hidden');
  shopScreen.classList.add('hidden');
  caseScreen.classList.add('hidden');
  wardrobeScreen.classList.add('hidden');
  overScreen.classList.add('hidden');
  document.getElementById('caughtMsg').classList.remove('show');
}

// --- Сохранение результата (не блокирует UI) ---
function saveRunResult() {
  if (state.runSaved) return;
  if (state.score <= 0) return;
  state.runSaved = true;

  const earnedCoins = Math.floor(state.score / G.COIN_RATE);
  if (earnedCoins > 0) {
    state.coins += earnedCoins;
    localStorage.setItem('chairCoins', state.coins);
    updateCoinUI();
    if (state.playerId) {
      sb.updateUser(state.playerId, { coins: state.coins }).catch(() => {});
    }
  }

  if (state.score > state.best) {
    state.best = state.score;
    localStorage.setItem('chairBest', state.best);
  }

  if (state.playerName) {
    sb.upsertScore({
      name: state.playerName.slice(0, 16),
      score: state.score,
      time: Math.round(state.elapsed * 10) / 10
    }).catch(e => console.warn('Не удалось сохранить результат:', e.message));
  }
}

// --- Конец игры ---
function gameOver(reason) {
  if (state.over) return;
  state.running = false;
  state.over = true;
  state.shake = 18;
  state.target = null;
  state.overReason = reason || 'fall';

  saveRunResult();

  if (state.overReason === 'caught') {
    state.caughtFlash = 1;
    beep(240, 0.3, 'square', 0.1);
    setTimeout(() => beep(160, 0.6, 'square', 0.09), 100);
  } else {
    beep(220, 0.5, 'sawtooth', 0.08);
    setTimeout(() => beep(140, 0.7, 'sawtooth', 0.06), 120);
  }

  const p = layout();
  burst(p.px, p.py - 150 * p.scale, 40, state.overReason === 'caught' ? '#ff4444' : '#ff6b6b');

  const title = document.getElementById('overTitle');
  title.textContent = state.overReason === 'caught'
    ? '👩‍🏫 Училка спалила!'
    : '💥 Ты упал со стула!';

  document.getElementById('finalScore').textContent = state.score;
  document.getElementById('finalTime').textContent = state.elapsed.toFixed(1) + 'с';
  document.getElementById('finalCoins').textContent = '+' + Math.floor(state.score / G.COIN_RATE);
  document.getElementById('finalBest').textContent = state.best;

  overScreen.classList.remove('hidden');
}

// --- Кнопки меню ---
document.getElementById('menuPlay').addEventListener('click', startGame);

document.getElementById('menuShop').addEventListener('click', () => {
  updateCoinUI();
  shopScreen.classList.remove('hidden');
});
document.getElementById('shopBackBtn').addEventListener('click', () => {
  shopScreen.classList.add('hidden');
});

document.getElementById('menuWardrobe').addEventListener('click', () => {
  renderWardrobe();
  wardrobeScreen.classList.remove('hidden');
});
document.getElementById('wardrobeBackBtn').addEventListener('click', () => {
  wardrobeScreen.classList.add('hidden');
});

document.getElementById('menuLeaders').addEventListener('click', async () => {
  leadersScreen.classList.remove('hidden');
  const list = document.getElementById('leadersList');
  list.innerHTML = '<div class="empty">Загрузка...</div>';
  try {
    const rows = await sb.getTopScores(10);
    renderLeaders(rows || []);
  } catch (e) {
    list.innerHTML = '<div class="empty">Ошибка: ' + e.message + '</div>';
  }
});
document.getElementById('leadersBackBtn').addEventListener('click', () => {
  leadersScreen.classList.add('hidden');
});

document.getElementById('menuLogout').addEventListener('click', () => {
  localStorage.removeItem('chairUser');
  state.playerName = '';
  state.playerId = null;
  userBadge.style.display = 'none';
  menuScreen.classList.add('hidden');
  authScreen.classList.remove('hidden');
  document.getElementById('authLogin').value = '';
  document.getElementById('authPassword').value = '';
  const authMsg = document.getElementById('authMsg');
  if (authMsg) { authMsg.textContent = ''; authMsg.className = 'auth-error'; }
});

document.getElementById('retryBtn').addEventListener('click', () => {
  overScreen.classList.add('hidden');
  startGame();
});

document.getElementById('menuBtn').addEventListener('click', () => {
  overScreen.classList.add('hidden');
  menuScreen.classList.remove('hidden');
  updateCoinUI();
  renderCoinIcons();
  setupMenuBg();
});

// --- Кейс ---
document.getElementById('openCaseBtn').addEventListener('click', openCase);
document.getElementById('caseBackBtn').addEventListener('click', () => {
  caseScreen.classList.add('hidden');
  shopScreen.classList.remove('hidden');
});

// --- Инициализация ---
bestEl.textContent = state.best;
renderCoinIcons();
initAuth();

// Если пользователь уже входил — сразу в меню
try {
  const saved = JSON.parse(localStorage.getItem('chairUser') || 'null');
  if (saved && saved.login) {
    state.playerName = saved.login;
    state.activeSkin = localStorage.getItem('chairActiveSkin') || 'default';
    sb.findUser(saved.login).then(row => {
      if (row) {
        state.playerId = row.id;
        if (typeof row.coins === 'number') state.coins = row.coins;
        if (typeof row.owned_skins === 'string') {
          state.ownedSkins = row.owned_skins ? row.owned_skins.split(',').filter(Boolean) : [];
        }
        if (typeof row.active_skin === 'string' && row.active_skin) {
          state.activeSkin = row.active_skin;
        }
      }
      authScreen.classList.add('hidden');
      menuScreen.classList.remove('hidden');
      updateCoinUI();
      renderCoinIcons();
      setupMenuBg();
    }).catch(() => {});
  }
} catch (e) {}
