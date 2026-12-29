// ============================================================
//  КОНФИГУРАЦИЯ ИГРЫ
// ============================================================

// --- Supabase ---
const SUPABASE_URL = 'https://rgziboocdyujxjulajhj.supabase.co';
const SUPABASE_KEY = 'sb_publishable_16nZlcnY03HymPxbm7STIA_h62AIdiK';

// --- Физика и правила ---
const GAME_CFG = {
  PUSH: 10.5,           // сила откидывания назад
  PULL: 12.0,           // сила возврата на пол
  RETURN_K: 7.5,        // жёсткость возврата
  RETURN_D: 9.0,        // демпфирование
  MAX_TILT: 1.15,       // макс. наклон (рад) — дальше падение
  CATCH_TOL: 0.18,      // зона поимки училкой
  TOL: 0.09,            // допуск сбора монеты
  HOLD: 0.14,           // сколько держать в зоне
  TARGET_R: 265,        // радиус орбиты монет
  SPAWN_DELAY: 0.28,    // пауза между монетами
  ROCK_THRESHOLD: 0.12, // наклон, при котором идёт время
  COIN_RATE: 10         // 1 монета = 10 очков
};

// --- Скины и кейс ---
const SKINS = [
  { id: 'skin1', name: 'Зелёный костюм',      chance: 30, sell: 15, rarity: 'Обычный' },
  { id: 'skin2', name: 'Санта',               chance: 20, sell: 20, rarity: 'Необычный' },
  { id: 'skin3', name: 'Кофта Nike',          chance: 15, sell: 30, rarity: 'Редкий' },
  { id: 'skin4', name: 'Белая футболка',      chance: 10, sell: 40, rarity: 'Эпический' },
  { id: 'skin5', name: 'Кепка и серые штаны', chance: 15, sell: 30, rarity: 'Редкий' },
  { id: 'skin6', name: 'Наушники',            chance: 10, sell: 40, rarity: 'Эпический' }
];

const CASE_COST = 100; // стоимость открытия рюкзака

// --- Фон меню (если хочешь вставить base64-картинку) ---
const SCHOOL_BG = ''; // например: 'data:image/jpeg;base64,...'

// ============================================================
//  ГЛОБАЛЬНОЕ СОСТОЯНИЕ ИГРЫ
// ============================================================
window.state = {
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
// Защита от ReferenceError — функции всегда будут определены
if (typeof window.updateCoinUI !== 'function') {
  window.updateCoinUI = function() {
    const st = window.state || { coins: 0 };
    const el = document.getElementById('coinBalance');
    if (el) el.textContent = st.coins;
    const shopEl = document.getElementById('shopCoins');
    if (shopEl) shopEl.textContent = st.coins;
  };
}

if (typeof window.renderCoinIcons !== 'function') {
  window.renderCoinIcons = function() {
    if (typeof drawSausageCoin !== 'function') return;
    const icon = document.getElementById('coinIcon');
    if (icon) {
      const ictx = icon.getContext('2d');
      ictx.clearRect(0, 0, icon.width, icon.height);
      drawSausageCoin(ictx, icon.width);
    }
  };
}

if (typeof window.setupMenuBg !== 'function') {
  window.setupMenuBg = function() {};
}
