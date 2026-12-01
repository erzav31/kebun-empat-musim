// state.js — bentuk state permainan dan cara membuatnya.
// Satu petak: { crop, stage, moisture, dryDays, pest, withered }
// stage: -1 kosong, 0 benih, 1 kecambah, 2 tumbuh, 3 matang (siap panen).

import { CROPS, PLOT_COUNT, START_COINS, seasonOf } from './config.js';

export function emptyPlot() {
  return { crop: null, stage: -1, moisture: 55, dryDays: 0, pest: false, withered: false };
}

export function newGame(seed = 20261201) {
  const state = {
    seed,
    day: 1,
    coins: START_COINS,
    coinsEarned: 0,
    seasonHarvest: 0,
    seasonCoins: 0,
    harvestedTotal: 0,
    plantedTotal: 0,
    wateredTotal: 0,
    soldTotal: 0,
    weather: 'cerah',
    forecast: ['berawan', 'hujan', 'cerah'],
    plots: Array.from({ length: PLOT_COUNT }, () => emptyPlot()),
    seeds: Object.fromEntries(CROPS.map((c) => [c.id, 0])),
    basket: Object.fromEntries(CROPS.map((c) => [c.id, 0])),
    selectedCrop: 'wortel',
    tool: 'plant',
    hover: null, // {bed, plot} petak di bawah kursor
    mouse: { x: 640, y: 400 },
    shopOpen: false,
    log: ['Selamat datang di Kebun Empat Musim!', 'Beli benih, tanam, siram tiap hari, panen lalu jual.'],
    goalDone: [false, false, false, false],
    goalBonusPaid: [false, false, false, false],
    over: false,
    message: '',
    messageT: 0,
  };
  state.seeds.wortel = 3;
  state.seeds.selada = 2;
  return state;
}

export function season(state) {
  return seasonOf(state.day);
}

export function basketCount(state) {
  return Object.values(state.basket).reduce((a, b) => a + b, 0);
}

export function basketValue(state) {
  const s = season(state);
  return Object.entries(state.basket).reduce((sum, [id, n]) => {
    const crop = CROPS.find((c) => c.id === id);
    return sum + n * (crop.fav === s.id ? crop.sell * 2 : crop.sell);
  }, 0);
}

export function seedCount(state) {
  return Object.values(state.seeds).reduce((a, b) => a + b, 0);
}

export function matureCount(state) {
  return state.plots.filter((p) => p.crop && p.stage === 3).length;
}

export function growingCount(state) {
  return state.plots.filter((p) => p.crop && p.stage >= 0 && p.stage < 3).length;
}

export function pushLog(state, text) {
  state.log.unshift(text);
  if (state.log.length > 4) state.log.length = 4;
}

export function flash(state, text) {
  state.message = text;
  state.messageT = 150; // frame
}
