// ============================================================
//  SUPABASE-КЛИЕНТ + АВТОРИЗАЦИЯ + СИНХРОНИЗАЦИЯ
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
          method: 'PATCH', body: { score: row.score, time: row.time }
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
    for (const r of rows) if (!seen.has(r.name)) seen.set(r.name, r);
    return Array.from(seen.values()).slice(0, limit);
  }
};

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

// --- Локальное сохранение и синхронизация ---
function saveLocalProgress(markDirty = true) {
  localStorage.setItem('chairCoins', state.coins);
  localStorage.setItem('chairOwnedSkins', JSON.stringify(state.ownedSkins || []));
  localStorage.setItem('chairActiveSkin', state.activeSkin || 'default');
  if (markDirty) localStorage.setItem('chairDirty', '1');
}

let syncChain = Promise.resolve();

function syncUserData() {
  if (!state.playerId) return;
  const payload = {
    coins: state.coins,
    owned_skins: (state.ownedSkins || []).join(','),
    active_skin: state.activeSkin || 'default'
  };

  syncChain = syncChain
    .then(() => sb.updateUser(state.playerId, payload))
    .then(() => {
      const same =
        payload.coins === state.coins &&
        payload.owned_skins === (state.ownedSkins || []).join(',') &&
        payload.active_skin === (state.activeSkin || 'default');
      if (same) localStorage.setItem('chairDirty', '0');
    })
    .catch(e => console.warn('syncUserData error:', e.message));
}

function setCoins(val) {
  state.coins = Math.max(0, Math.floor(val));
  saveLocalProgress(true);
  updateCoinUI();
  syncUserData();
}

function addCoins(delta) {
  setCoins(state.coins + delta);
}

function applyServerUser(row, keepLocal) {
  if (!row) return;
  state.playerId = row.id;

  if (!keepLocal) {
    state.coins = typeof row.coins === 'number' ? row.coins : 0;
    if (typeof row.owned_skins === 'string') {
      state.ownedSkins = row.owned_skins ? row.owned_skins.split(',').filter(Boolean) : [];
    } else {
      state.ownedSkins = [];
    }
    state.activeSkin = row.active_skin || 'default';
    saveLocalProgress(false);
    localStorage.setItem('chairDirty', '0');
  } else {
    if (typeof row.owned_skins === 'string') {
      const serverSkins = row.owned_skins ? row.owned_skins.split(',').filter(Boolean) : [];
      state.ownedSkins = Array.from(new Set([...(state.ownedSkins || []), ...serverSkins]));
    }
    if ((!state.activeSkin || state.activeSkin === 'default') && row.active_skin) {
      state.activeSkin = row.active_skin;
    }
    saveLocalProgress(true);
    syncUserData();
  }

  updateCoinUI();
  renderCoinIcons();
}

// ============================================================
//  АВТОРИЗАЦИЯ UI
// ============================================================
let authMode = 'login';

function initAuth() {
  const authScreen   = document.getElementById('authScreen');
  const authLogin    = document.getElementById('authLogin');
  const authPassword = document.getElementById('authPassword');
  const authMsg      = document.getElementById('authMsg');
  const authSubmit   = document.getElementById('authSubmit');
  const tabLogin     = document.getElementById('tabLogin');
  const tabRegister  = document.getElementById('tabRegister');
  const menuScreen   = document.getElementById('menuScreen');
  const userNameEl   = document.getElementById('userName');
  const userBadge    = document.getElementById('userBadge');

  if (!authSubmit) return;

  function setMsg(text, ok = false) {
    authMsg.textContent = text;
    authMsg.className = ok ? 'auth-ok' : 'auth-error';
  }

  tabLogin.addEventListener('click', () => {
    authMode = 'login';
    tabLogin.classList.add('active');
    tabRegister.classList.remove('active');
    authSubmit.textContent = 'Войти';
    setMsg('');
  });

  tabRegister.addEventListener('click', () => {
    authMode = 'register';
    tabRegister.classList.add('active');
    tabLogin.classList.remove('active');
    authSubmit.textContent = 'Зарегистрироваться';
    setMsg('');
  });

  authSubmit.addEventListener('click', async () => {
    const login = authLogin.value.trim();
    const password = authPassword.value;

    if (login.length < 2) { setMsg('Введи логин (мин. 2 символа)'); return; }
    if (password.length < 6) { setMsg('Пароль слишком короткий (мин. 6)'); return; }

    authSubmit.disabled = true;
    setMsg('Подождите...', true);

    try {
      if (authMode === 'register') {
        const existing = await sb.findUser(login);
        if (existing) throw new Error('Такой логин уже занят');
        await sb.createUser(login, password);

        state.playerName = login.slice(0, 16);
        const row = await sb.findUser(login);
        state.playerId = row ? row.id : null;
        state.coins = 0;
        state.ownedSkins = [];
        state.activeSkin = 'default';

        localStorage.setItem('chairUser', JSON.stringify({ login: state.playerName }));
        saveLocalProgress(true);
        syncUserData();
      } else {
        const user = await sb.findUser(login);
        if (!user) throw new Error('Игрок с таким логином не найден');
        if (user.password !== password) throw new Error('Неверный пароль');

        state.playerName = login.slice(0, 16);

        const saved = JSON.parse(localStorage.getItem('chairUser') || 'null');
        const sameUser = saved && saved.login === login;
        const dirty = localStorage.getItem('chairDirty') === '1';
        const keepLocal = sameUser && dirty;

        applyServerUser(user, keepLocal);
        localStorage.setItem('chairUser', JSON.stringify({ login: state.playerName }));
      }

      userNameEl.textContent = state.playerName;
      userBadge.style.display = 'block';

      updateCoinUI();
      renderCoinIcons();
      if (typeof setupMenuBg === 'function') setupMenuBg();

      authScreen.classList.add('hidden');
      menuScreen.classList.remove('hidden');
    } catch (e) {
      setMsg(e.message || 'Ошибка');
    } finally {
      authSubmit.disabled = false;
    }
  });

  authPassword.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') authSubmit.click();
  });
}
