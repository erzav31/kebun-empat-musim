// simulation.js — semua aturan main: tanam, siram, panen, cuaca, musim, hama, ekonomi.
// Pertumbuhan hanya jalan kalau petak cukup lembap; musim favorit tumbuh 1,5x dan jual 2x.

import {
  CROPS, CROP_BY_ID, WEATHER, WATER_PER_POUR, MOISTURE_GROW_MIN, MOISTURE_DRY,
  PEST_CHANCE_PER_DAY, SEASON_BONUS_GROWTH, seasonIndexOf, dayInSeason,
} from './config.js';
import { season, pushLog, flash, basketValue } from './state.js';
import { mulberry32, rollWeather } from './random.js';

export function plotIndex(bed, plot) {
  return bed * 6 + plot;
}

// --- aksi pemain -----------------------------------------------------------

export function plantAt(state, bed, plot) {
  const p = state.plots[plotIndex(bed, plot)];
  if (p.crop) { flash(state, 'Petak sudah ada tanaman!'); return false; }
  if (p.withered) { flash(state, 'Cangkul dulu tanaman layu itu!'); return false; }
  const crop = CROP_BY_ID[state.selectedCrop];
  if (state.seeds[crop.id] <= 0) { flash(state, `Benih ${crop.name} habis — beli di toko!`); return false; }
  state.seeds[crop.id] -= 1;
  p.crop = crop.id; p.stage = 0; p.dryDays = 0; p.pest = false;
  state.plantedTotal += 1;
  pushLog(state, `Menanam ${crop.name} di bedeng ${bed + 1}.`);
  return true;
}

export function waterAt(state, bed, plot) {
  const p = state.plots[plotIndex(bed, plot)];
  if (!p.crop) { flash(state, 'Tidak ada tanaman untuk disiram.'); return false; }
  if (p.withered) { flash(state, 'Tanaman sudah layu — cangkul saja.'); return false; }
  p.moisture = Math.min(100, p.moisture + WATER_PER_POUR);
  p.dryDays = 0;
  state.wateredTotal += 1;
  return true;
}

export function harvestAt(state, bed, plot) {
  const p = state.plots[plotIndex(bed, plot)];
  if (!p.crop || p.stage !== 3) { flash(state, 'Belum matang — tunggu sampai berbuah!'); return false; }
  const crop = CROP_BY_ID[p.crop];
  state.basket[crop.id] += 1;
  state.harvestedTotal += 1;
  state.seasonHarvest += 1;
  state.plots[plotIndex(bed, plot)] = { crop: null, stage: -1, moisture: 45, dryDays: 0, pest: false, withered: false };
  pushLog(state, `Panen ${crop.name}! Keranjang: ${state.basket[crop.id]} ${crop.name}.`);
  return true;
}

export function clearAt(state, bed, plot) {
  const p = state.plots[plotIndex(bed, plot)];
  if (p.pest) {
    p.pest = false;
    pushLog(state, 'Hama diusir! Tanaman bisa tumbuh lagi.');
    return true;
  }
  if (p.withered || p.crop) {
    state.plots[plotIndex(bed, plot)] = { crop: null, stage: -1, moisture: 50, dryDays: 0, pest: false, withered: false };
    pushLog(state, 'Petak dicangkul bersih.');
    return true;
  }
  return false;
}

export function buySeed(state, cropId) {
  const crop = CROP_BY_ID[cropId];
  if (state.coins < crop.seed) { flash(state, `Koin kurang! Benih ${crop.name} butuh ${crop.seed} koin.`); return false; }
  state.coins -= crop.seed;
  state.seeds[cropId] += 1;
  pushLog(state, `Beli benih ${crop.name} (${crop.seed} koin).`);
  return true;
}

export function sellBasket(state) {
  const value = basketValue(state);
  if (value <= 0) { flash(state, 'Keranjang kosong — panen dulu!'); return false; }
  const count = Object.values(state.basket).reduce((a, b) => a + b, 0);
  state.coins += value;
  state.coinsEarned += value;
  state.seasonCoins += value;
  state.soldTotal += count;
  state.basket = Object.fromEntries(CROPS.map((c) => [c.id, 0]));
  const s = season(state);
  pushLog(state, `Jual ${count} panen = +${value} koin (musim ${s.name}).`);
  checkGoal(state);
  return true;
}

// --- target musim ----------------------------------------------------------

export function checkGoal(state) {
  const s = season(state);
  const si = seasonIndexOf(state.day);
  if (!state.goalDone[si] && state.seasonHarvest >= s.goal.harvest && state.seasonCoins >= s.goal.coins) {
    state.goalDone[si] = true;
    if (!state.goalBonusPaid[si]) {
      state.goalBonusPaid[si] = true;
      state.coins += 50;
      state.coinsEarned += 50;
      pushLog(state, `TARGET MUSIM ${s.name.toUpperCase()} TERCAPAI! Bonus +50 koin.`);
      flash(state, 'Target musim tercapai! +50 koin');
    }
  }
}

// --- pergantian hari --------------------------------------------------------

export function endDay(state) {
  const rng = mulberry32(state.seed * 1000 + state.day);
  const s = season(state);
  const w = WEATHER[state.weather];
  let grew = 0, withered = 0, rained = 0;
  for (const p of state.plots) {
    if (!p.crop || p.withered) continue;
    if (state.weather === 'hujan') { p.moisture = Math.max(p.moisture, 80); rained += 1; }
    else p.moisture = Math.max(0, p.moisture - w.dry);
    if (p.pest) continue; // hama menghentikan tumbuh
    if (p.moisture >= MOISTURE_GROW_MIN && p.stage < 3) {
      const fav = CROP_BY_ID[p.crop].fav === s.id;
      const steps = fav ? SEASON_BONUS_GROWTH : 1;
      p.growth = (p.growth ?? 0) + steps * w.grow;
      while (p.growth >= 1 && p.stage < 3) { p.growth -= 1; p.stage += 1; grew += 1; }
    } else if (p.moisture < MOISTURE_DRY) {
      p.dryDays += 1;
      if (p.dryDays >= 2) { p.withered = true; withered += 1; }
    } else {
      p.dryDays = 0;
    }
  }
  // Hama baru di satu petak acak yang sedang tumbuh.
  if (rng() < PEST_CHANCE_PER_DAY) {
    const growing = state.plots.map((p, i) => ({ p, i })).filter(({ p }) => p.crop && !p.withered && !p.pest && p.stage < 3);
    if (growing.length) {
      const pick = growing[Math.floor(rng() * growing.length)];
      pick.p.pest = true;
      pushLog(state, `Hama muncul di bedeng ${Math.floor(pick.i / 6) + 1}! Cangkul untuk mengusir.`);
    }
  }
  state.day += 1;
  const nextSeason = season(state);
  const rolled = rollWeather(mulberry32(state.seed * 77 + state.day), nextSeason.id);
  state.weather = rolled;
  state.forecast = [rollWeather(mulberry32(state.seed * 91 + state.day + 1), nextSeason.id),
    rollWeather(mulberry32(state.seed * 91 + state.day + 2), nextSeason.id),
    rollWeather(mulberry32(state.seed * 91 + state.day + 3), nextSeason.id)];
  if (seasonIndexOf(state.day) !== seasonIndexOf(state.day - 1)) {
    state.seasonHarvest = 0;
    state.seasonCoins = 0;
    pushLog(state, `Musim berganti: ${nextSeason.name}! Favorit: ${CROP_BY_ID[nextSeason.fav].name} (tumbuh 1,5x, jual 2x).`);
    flash(state, `Musim ${nextSeason.name} — ${CROP_BY_ID[nextSeason.fav].name} panen 2x!`);
  } else {
    pushLog(state, `Hari ${state.day}: ${grew} tanaman tumbuh, ${withered} layu, cuaca ${WEATHER[rolled].name}.`);
  }
  if (state.day > 28) { state.over = true; pushLog(state, 'Setahun selesai! Skor akhir dihitung.'); }
  checkGoal(state);
  return { grew, withered, rained };
}
