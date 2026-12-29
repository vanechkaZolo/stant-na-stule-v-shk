// ============================================================
//  КОНФИГУРАЦИЯ ИГРЫ
// ============================================================

const SUPABASE_URL = 'https://rgziboocdyujxjulajhj.supabase.co';
const SUPABASE_KEY = 'sb_publishable_16nZlcnY03HymPxbm7STIA_h62AIdiK';

const GAME_CFG = {
  PUSH: 10.5,
  PULL: 12.0,
  RETURN_K: 7.5,
  RETURN_D: 9.0,
  MAX_TILT: 1.15,
  CATCH_TOL: 0.18,
  TOL: 0.09,
  HOLD: 0.14,
  TARGET_R: 265,
  SPAWN_DELAY: 0.28,
  ROCK_THRESHOLD: 0.12,
  COIN_RATE: 10
};

const SKINS = [
  { id: 'skin1', name: 'Зелёный костюм',      chance: 30, sell: 15, rarity: 'Обычный' },
  { id: 'skin2', name: 'Санта',               chance: 20, sell: 20, rarity: 'Необычный' },
  { id: 'skin3', name: 'Кофта Nike',          chance: 15, sell: 30, rarity: 'Редкий' },
  { id: 'skin4', name: 'Белая футболка',      chance: 10, sell: 40, rarity: 'Эпический' },
  { id: 'skin5', name: 'Кепка и серые штаны', chance: 15, sell: 30, rarity: 'Редкий' },
  { id: 'skin6', name: 'Наушники',            chance: 10, sell: 40, rarity: 'Эпический' }
];

const CASE_COST = 100;
const SCHOOL_BG = '';

function loadOwnedSkins() {
  try {
    const raw = localStorage.getItem('chairOwnedSkins');
    if (!raw) return [];
    const arr = JSON.parse(raw);
    return Array.isArray(arr) ? arr : [];
  } catch (e) {
    return [];
  }
}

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
  ownedSkins: loadOwnedSkins(),
  activeSkin: localStorage.getItem('chairActiveSkin') || 'default',
  runSaved: false,
  overReason: 'fall'
};
