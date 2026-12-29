// ============================================================
//  SUPABASE-КЛИЕНТ + ОБЩЕЕ СОСТОЯНИЕ
// ============================================================

const sb = {
  headers() {
    return { 'apikey': SUPABASE_KEY, 'Content-Type': 'application/json' };
  },
  async request(path, opts = {}) {
    const res = await fetch(SUPABASE_URL + path, {
      method: opts.method || 'GET',
      headers: Object.assign(this.headers(), opts.headers || {}),
      body: opts.body ? JSON.stringify(opts.body) : undefined
    });
    const text = await res.text();
    let data = null;
    try { data = text ? JSON.parse(text) : null; } catch (e) { data = text; }
    if (!res.ok) {
      const msg = (data && (data.error_description || data.msg || data.message)) || ('HTTP ' + res.status);
      throw new Error(msg);
    }
    return data;
  },
  async findUser(login) {
    const rows = await this.request('/rest/v1/users?login=eq.' + encodeURIComponent(login) + '&select=*');
    return rows && rows.length ? rows[0] : null;
  },
  async createUser(login, password) {
    return this.request('/rest/v1/users', { method: 'POST', body: { login, password } });
  },
  async updateUser(id, patch) {
    return this.request('/rest/v1/users?id=eq.' + id, { method: 'PATCH', body: patch });
  },
  async upsertScore(row) {
    const existing = await this.request(
      '/rest/v1/scores?name=eq.' + encodeURIComponent(row.name) + '&select=id,score'
    );
    if (existing && existing.length) {
      const cur = existing[0];
      if (row.score > cur.score) {
        return this.request('/rest/v1/scores?id=eq.' + cur.id, {
          method: 'PATCH',
          body: { score: row.score, time: row.time }
        });
      }
      return null;
    }
    return this.request('/rest/v1/scores', { method: 'POST', body: row });
  },
  async getTopScores(limit = 10) {
    const rows = await this.request(
      '/rest/v1/scores?select=name,score,time,created_at&order=score.desc&limit=200'
    );
    const seen = new Map();
    for (const r of rows) {
      if (!seen.has(r.name)) seen.set(r.name, r);
    }
    return Array.from(seen.values()).slice(0, limit);
  }
};

// ============================================================
//  ОБЩЕЕ СОСТОЯНИЕ ИГРЫ
// ============================================================
const state = {
  running: false,
  over: false,
  theta: 0,
  omega: 0,
  score: 0,
  combo: 0,
  comboTimer: 0,
  best: +(localStorage.getItem('chairBest') || 0),
  target: null,
  spawnDelay: 0.5,
  t: 0,
  shake: 0,
  particles: [],
  caughtCooldown: 0,
  caughtFlash: 0,
  elapsed: 0,
  playerName: '',
  playerId: null,
  coins: +(localStorage.getItem('chairCoins') || 0),
  ownedSkins: [],
  activeSkin: 'default',
  runSaved: false,
  overReason: 'fall'
};

// --- Вспомогательные утилиты для UI ---
function updateCoinUI() {
  const el = document.getElementById('coinBalance');
  if (el) el.textContent = state.coins;
  const shopEl = document.getElementById('shopCoins');
  if (shopEl) shopEl.textContent = state.coins;
}

function setAuthMsg(text, ok = false) {
  const authMsg = document.getElementById('authMsg');
  if (!authMsg) return;
  authMsg.textContent = text;
  authMsg.className = ok ? 'auth-ok' : 'auth-error';
}

// --- Авторизация UI ---
const authScreen    = document.getElementById('authScreen');
const authLogin     = document.getElementById('authLogin');
const authPassword  = document.getElementById('authPassword');
const authMsg       = document.getElementById('authMsg');
const authSubmit    = document.getElementById('authSubmit');
const tabLogin      = document.getElementById('tabLogin');
const tabRegister   = document.getElementById('tabRegister');
const menuScreen    = document.getElementById('menuScreen');
const shopScreen    = document.getElementById('shopScreen');
const caseScreen    = document.getElementById('caseScreen');
const wardrobeScreen = document.getElementById('wardrobeScreen');
const leadersScreen = document.getElementById('leadersScreen');
const overScreen    = document.getElementById('over');
const userNameEl    = document.getElementById('userName');
const userBadge     = document.getElementById('userBadge');

let authMode = 'login';

tabLogin.addEventListener('click', () => {
  authMode = 'login';
  tabLogin.classList.add('active');
  tabRegister.classList.remove('active');
  authSubmit.textContent = 'Войти';
  setAuthMsg('');
});

tabRegister.addEventListener('click', () => {
  authMode = 'register';
  tabRegister.classList.add('active');
  tabLogin.classList.remove('active');
  authSubmit.textContent = 'Зарегистрироваться';
  setAuthMsg('');
});

authSubmit.addEventListener('click', async () => {
  const login = authLogin.value.trim();
  const password = authPassword.value;

  if (login.length < 2) { setAuthMsg('Введи логин (мин. 2 символа)'); return; }
  if (password.length < 6) { setAuthMsg('Пароль слишком короткий (мин. 6)'); return; }

  authSubmit.disabled = true;
  setAuthMsg('Подождите...', true);

  try {
    if (authMode === 'register') {
      const existing = await sb.findUser(login);
      if (existing) throw new Error('Такой логин уже занят');
      await sb.createUser(login, password);
    } else {
      const user = await sb.findUser(login);
      if (!user) throw new Error('Игрок с таким логином не найден');
      if (user.password !== password) throw new Error('Неверный пароль');
    }

    state.playerName = login.slice(0, 16);
    const userRow = await sb.findUser(login);
    state.playerId = userRow ? userRow.id : null;

    if (userRow) {
      if (typeof userRow.coins === 'number') state.coins = userRow.coins;
      if (typeof userRow.owned_skins === 'string') {
        state.ownedSkins = userRow.owned_skins ? userRow.owned_skins.split(',').filter(Boolean) : [];
      }
      if (typeof userRow.active_skin === 'string') {
        state.activeSkin = userRow.active_skin || 'default';
      }
    }

    localStorage.setItem('chairUser', JSON.stringify({ login: state.playerName }));
    onAuthSuccess();
  } catch (e) {
    setAuthMsg(e.message || 'Ошибка');
  } finally {
    authSubmit.disabled = false;
  }
});

authPassword.addEventListener('keydown', (e) => {
  if (e.key === 'Enter') authSubmit.click();
});

function onAuthSuccess() {
  userNameEl.textContent = state.playerName;
  userBadge.style.display = 'block';
  updateCoinUI();

  if (typeof renderCoinIcons === 'function') renderCoinIcons();
  if (typeof setupMenuBg === 'function') setupMenuBg();

  authScreen.classList.add('hidden');
  menuScreen.classList.remove('hidden');
}
