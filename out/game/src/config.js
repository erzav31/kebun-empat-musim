// config.js — semua angka tuning Kebun Empat Musim di satu tempat.
// 6 tanaman, 24 petak (4 bedeng x 6), 4 musim x 7 hari = 28 hari setahun.

export const VIEW_W = 1280;
export const VIEW_H = 800;
export const BEDS = 4;
export const PLOTS_PER_BED = 6;
export const PLOT_COUNT = BEDS * PLOTS_PER_BED; // 24
export const DAYS_PER_SEASON = 7;
export const SEASON_COUNT = 4;
export const YEAR_DAYS = DAYS_PER_SEASON * SEASON_COUNT; // 28
export const START_COINS = 60;
export const WATER_PER_POUR = 45;
export const MOISTURE_GROW_MIN = 40;
export const MOISTURE_DRY = 20;
export const PEST_CHANCE_PER_DAY = 0.12;
export const SEASON_BONUS_GROWTH = 1.5;
export const SEASON_BONUS_PRICE = 2;

// Musim: nama, warna langit, warna daun, suhu, dan tanaman favoritnya.
export const SEASONS = [
  { id: 'semi', name: 'Semi', short: 'SEM', sky: '#bfe8ff', sky2: '#e8f7d8', leaf: '#7ec850', temp: '21°C', fav: 'stroberi', goal: { harvest: 8, coins: 120 } },
  { id: 'panas', name: 'Panas', short: 'PAN', sky: '#ffe9a8', sky2: '#fff6cf', leaf: '#5da83c', temp: '31°C', fav: 'jagung', goal: { harvest: 10, coins: 180 } },
  { id: 'gugur', name: 'Gugur', short: 'GUG', sky: '#ffd9a0', sky2: '#ffeecf', leaf: '#e08a2e', temp: '17°C', fav: 'labu', goal: { harvest: 10, coins: 220 } },
  { id: 'dingin', name: 'Dingin', short: 'DIN', sky: '#dfe9f5', sky2: '#f2f6fb', leaf: '#8fb8d8', temp: '4°C', fav: 'wortel', goal: { harvest: 6, coins: 150 } },
];

// Cuaca: peluang per musim, efek ke kelembapan dan pertumbuhan.
export const WEATHER = {
  cerah: { name: 'Cerah', icon: '☀', dry: 25, grow: 1.0, desc: 'Tanah cepat kering' },
  berawan: { name: 'Berawan', icon: '☁', dry: 12, grow: 1.0, desc: 'Sejuk, tanah awet' },
  hujan: { name: 'Hujan', icon: '🌧', dry: 0, grow: 1.2, desc: 'Hujan menyiram semua petak!' },
};
export const WEATHER_TABLE = {
  semi: [['cerah', 0.45], ['berawan', 0.35], ['hujan', 0.20]],
  panas: [['cerah', 0.65], ['berawan', 0.25], ['hujan', 0.10]],
  gugur: [['cerah', 0.35], ['berawan', 0.40], ['hujan', 0.25]],
  dingin: [['cerah', 0.30], ['berawan', 0.45], ['hujan', 0.25]],
};

// Tanaman: harga benih, hari tumbuh, harga jual, musim favorit, warna tiap tahap.
export const CROPS = [
  { id: 'selada', name: 'Selada', emoji: '🥬', seed: 4, days: 2, sell: 9, fav: 'semi', sprout: '#8fe388', mid: '#4da33a', ripe: '#a8e063', fruit: '#d9f99d' },
  { id: 'wortel', name: 'Wortel', emoji: '🥕', seed: 5, days: 3, sell: 13, fav: 'dingin', sprout: '#7ed957', mid: '#3f9e2f', ripe: '#ff8c2e', fruit: '#ff7b00' },
  { id: 'tomat', name: 'Tomat', emoji: '🍅', seed: 8, days: 4, sell: 22, fav: 'panas', sprout: '#7ed957', mid: '#2f7d24', ripe: '#e33e2b', fruit: '#ff3b30' },
  { id: 'jagung', name: 'Jagung', emoji: '🌽', seed: 10, days: 4, sell: 28, fav: 'panas', sprout: '#8fe388', mid: '#3f8f2a', ripe: '#f7c948', fruit: '#ffd60a' },
  { id: 'stroberi', name: 'Stroberi', emoji: '🍓', seed: 12, days: 5, sell: 34, fav: 'semi', sprout: '#7ed957', mid: '#2f7d24', ripe: '#ef2d5e', fruit: '#ff2d55' },
  { id: 'labu', name: 'Labu', emoji: '🎃', seed: 14, days: 6, sell: 46, fav: 'gugur', sprout: '#8fe388', mid: '#3f8f2a', ripe: '#ff8c1a', fruit: '#ff9500' },
];
export const CROP_BY_ID = Object.fromEntries(CROPS.map((c) => [c.id, c]));

// Alat: tanam, siram, panen, cangkul (bersihkan layu/hama).
export const TOOLS = [
  { id: 'plant', name: 'Tanam', key: 'T', hint: 'klik petak kosong' },
  { id: 'water', name: 'Siram', key: 'S', hint: 'gembor di tangan' },
  { id: 'harvest', name: 'Panen', key: 'P', hint: 'klik tanaman matang' },
  { id: 'clear', name: 'Cangkul', key: 'C', hint: 'bersihkan layu / hama' },
];

export function seasonOf(day) {
  return SEASONS[Math.floor(((day - 1) % YEAR_DAYS) / DAYS_PER_SEASON)];
}
export function dayInSeason(day) {
  return ((day - 1) % DAYS_PER_SEASON) + 1;
}
export function seasonIndexOf(day) {
  return Math.floor(((day - 1) % YEAR_DAYS) / DAYS_PER_SEASON);
}
export function isFavSeason(crop, season) {
  return crop.fav === season.id;
}
export function sellPrice(crop, season) {
  return isFavSeason(crop, season) ? crop.sell * SEASON_BONUS_PRICE : crop.sell;
}
