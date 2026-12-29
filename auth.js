// Supabase-клиент и авторизация
const sb = {
  headers() { return { 'apikey': SUPABASE_KEY, 'Content-Type': 'application/json' }; },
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
  findUser(login) {
    return this.request('/rest/v1/users?login=eq.' + encodeURIComponent(login) + '&select=*')
      .then(rows => rows && rows.length ? rows[0] : null);
  },
  createUser(login, password) {
    return this.request('/rest/v1/users', { method: 'POST', body: { login, password } });
  },
  updateUser(id, patch) {
    return this.request('/rest/v1/users?id=eq.' + id, { method: 'PATCH', body: patch });
  },
  upsertScore(row) {
    return this.request('/rest/v1/scores?name=eq.' + encodeURIComponent(row.name) + '&select=id,score')
      .then(existing => {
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
      });
  },
  getTopScores(limit = 10) {
    return this.request('/rest/v1/scores?select=name,score,time,created_at&order=score.desc&limit=200')
      .then(rows => {
        const seen = new Map();
        for (const r of rows) if (!seen.has(r.name)) seen.set(r.name, r);
        return Array.from(seen.values()).slice(0, limit);
      });
  }
};

// Общее состояние
const state = {
  running: false, over: false, theta: 0, omega: 0,
  score: 0, combo: 0, comboTimer: 0,
  best: +(localStorage.getItem('chairBest') || 0),
  target: null, spawnDelay: 0.5, t: 0, shake: 0,
  particles: [], caughtCooldown: 0, caughtFlash: 0,
  elapsed: 0,
  playerName: '', playerId: null,
  coins: +(localStorage.getItem('chairCoins') || 0),
  ownedSkins: [], activeSkin: 'default',
  runSaved: false, overReason: 'fall'
};