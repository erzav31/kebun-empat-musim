// shots.js — state demo untuk screenshot: kondisi permainan nyata yang padat,
// dibangun lewat konstruktor state yang sama (bukan gambar tempel).
// ?shot=cover | shop | harvest | winter  (&seed=angka untuk variasi)

import { newGame } from './state.js';
import { layout } from './render.js';

function setPlot(state, bed, plot, crop, stage, moisture, pest = false, withered = false) {
  const p = state.plots[bed * 6 + plot];
  p.crop = crop; p.stage = stage; p.moisture = moisture; p.pest = pest; p.withered = withered;
  p.dryDays = withered ? 2 : 0; p.growth = 0;
}

export function demoState(shot) {
  const L = layout();
  if (shot === 'cover') {
    const s = newGame(11);
    s.day = 11; s.coins = 342; s.coinsEarned = 282; s.weather = 'cerah';
    s.forecast = ['hujan', 'berawan', 'cerah'];
    s.harvestedTotal = 14; s.plantedTotal = 22; s.wateredTotal = 31;
    s.seasonHarvest = 7; s.seasonCoins = 96;
    s.seeds = { selada: 3, wortel: 4, tomat: 2, jagung: 2, stroberi: 1, labu: 0 };
    s.basket = { selada: 2, wortel: 3, tomat: 1, jagung: 0, stroberi: 2, labu: 1 };
    s.tool = 'water'; s.selectedCrop = 'tomat';
    // bedeng 1: selada semua tahap
    setPlot(s, 0, 0, 'selada', 0, 80); setPlot(s, 0, 1, 'selada', 1, 65);
    setPlot(s, 0, 2, 'selada', 2, 70); setPlot(s, 0, 3, 'selada', 3, 55);
    setPlot(s, 0, 4, 'selada', 2, 45); setPlot(s, 0, 5, 'selada', 3, 60);
    // bedeng 2: wortel + tomat
    setPlot(s, 1, 0, 'wortel', 1, 75); setPlot(s, 1, 1, 'wortel', 2, 40);
    setPlot(s, 1, 2, 'wortel', 3, 50); setPlot(s, 1, 3, 'tomat', 0, 85);
    setPlot(s, 1, 4, 'tomat', 2, 60); setPlot(s, 1, 5, 'tomat', 3, 55);
    // bedeng 3: jagung + stroberi, satu kena hama
    setPlot(s, 2, 0, 'jagung', 2, 65); setPlot(s, 2, 1, 'jagung', 3, 48);
    setPlot(s, 2, 2, 'stroberi', 1, 70); setPlot(s, 2, 3, 'stroberi', 2, 35, true);
    setPlot(s, 2, 4, 'stroberi', 3, 58); setPlot(s, 2, 5, 'jagung', 1, 80);
    // bedeng 4: campuran + satu kosong
    setPlot(s, 3, 0, 'wortel', 3, 52); setPlot(s, 3, 1, 'tomat', 1, 72);
    setPlot(s, 3, 2, 'selada', 2, 44); setPlot(s, 3, 4, 'jagung', 2, 66);
    setPlot(s, 3, 5, 'wortel', 0, 88);
    s.log = ['Panen 14 buah sejauh ini — Stroberi favorit musim Panas!', 'Hama di bedeng 3! Cangkul untuk mengusir.', 'Hujan besok: hemat air, jangan siram hari ini.'];
    // gembor di tangan di atas petak tomat matang (bedeng 2, petak 6)
    const r = L.plots[1 * 6 + 5];
    s.mouse = { x: r.x + 40, y: r.y + 30 };
    s.hover = { bed: 1, plot: 5 };
    return s;
  }
  if (shot === 'shop') {
    const s = newGame(21);
    s.day = 6; s.coins = 210; s.coinsEarned = 150; s.weather = 'berawan';
    s.forecast = ['cerah', 'cerah', 'hujan'];
    s.harvestedTotal = 6; s.plantedTotal = 12; s.wateredTotal = 18;
    s.seasonHarvest = 6; s.seasonCoins = 64;
    s.seeds = { selada: 2, wortel: 1, tomat: 0, jagung: 0, stroberi: 0, labu: 0 };
    s.basket = { selada: 1, wortel: 2, tomat: 0, jagung: 0, stroberi: 0, labu: 0 };
    s.shopOpen = true; s.tool = 'plant'; s.selectedCrop = 'labu';
    setPlot(s, 0, 0, 'selada', 2, 70); setPlot(s, 0, 1, 'selada', 3, 55);
    setPlot(s, 0, 2, 'wortel', 1, 65); setPlot(s, 0, 3, 'wortel', 2, 50);
    setPlot(s, 1, 0, 'tomat', 0, 80); setPlot(s, 1, 1, 'tomat', 1, 60);
    s.log = ['Toko benih buka: Labu favorit musim Gugur (jual 2x).', 'Beli benih sekarang, tanam sebelum musim berganti.'];
    s.mouse = { x: 700, y: 300 };
    return s;
  }
  if (shot === 'harvest') {
    const s = newGame(33);
    s.day = 18; s.coins = 587; s.coinsEarned = 527; s.weather = 'cerah';
    s.forecast = ['berawan', 'hujan', 'cerah'];
    s.harvestedTotal = 26; s.plantedTotal = 34; s.wateredTotal = 52;
    s.seasonHarvest = 9; s.seasonCoins = 188;
    s.seeds = { selada: 1, wortel: 2, tomat: 1, jagung: 0, stroberi: 0, labu: 3 };
    s.basket = { selada: 3, wortel: 4, tomat: 2, jagung: 2, stroberi: 3, labu: 2 };
    s.tool = 'harvest'; s.selectedCrop = 'labu';
    // musim gugur: labu matang di mana-mana
    setPlot(s, 0, 0, 'labu', 3, 55); setPlot(s, 0, 1, 'labu', 3, 50);
    setPlot(s, 0, 2, 'labu', 2, 65); setPlot(s, 0, 3, 'labu', 3, 48);
    setPlot(s, 0, 4, 'labu', 1, 75); setPlot(s, 0, 5, 'labu', 3, 52);
    setPlot(s, 1, 0, 'tomat', 3, 45); setPlot(s, 1, 1, 'jagung', 3, 50);
    setPlot(s, 1, 2, 'stroberi', 3, 58); setPlot(s, 1, 3, 'wortel', 2, 60);
    setPlot(s, 1, 4, 'wortel', 3, 55); setPlot(s, 1, 5, 'selada', 3, 62);
    setPlot(s, 2, 0, 'labu', 2, 70); setPlot(s, 2, 1, 'labu', 3, 46);
    setPlot(s, 2, 2, 'tomat', 2, 66); setPlot(s, 2, 4, 'jagung', 2, 64);
    setPlot(s, 3, 0, 'wortel', 1, 78); setPlot(s, 3, 1, 'selada', 2, 68);
    setPlot(s, 3, 3, 'labu', 0, 85); setPlot(s, 3, 4, 'labu', 1, 72);
    s.log = ['Musim Gugur: Labu jual 2x — panen sekarang!', 'Keranjang penuh 16 buah, nilai jual tinggi.', 'Target musim: 9/10 panen, 188/220 koin.'];
    const r = L.plots[0 * 6 + 0];
    s.mouse = { x: r.x + 60, y: r.y + 40 };
    s.hover = { bed: 0, plot: 0 };
    return s;
  }
  // winter: musim dingin, salju, wortel favorit
  const s = newGame(44);
  s.day = 24; s.coins = 764; s.coinsEarned = 704; s.weather = 'berawan';
  s.forecast = ['hujan', 'cerah', 'berawan'];
  s.harvestedTotal = 31; s.plantedTotal = 41; s.wateredTotal = 63;
  s.seasonHarvest = 5; s.seasonCoins = 122;
  s.seeds = { selada: 0, wortel: 5, tomat: 0, jagung: 1, stroberi: 0, labu: 2 };
  s.basket = { selada: 0, wortel: 5, tomat: 1, jagung: 0, stroberi: 1, labu: 2 };
  s.tool = 'water'; s.selectedCrop = 'wortel';
  setPlot(s, 0, 0, 'wortel', 3, 60); setPlot(s, 0, 1, 'wortel', 2, 55);
  setPlot(s, 0, 2, 'wortel', 1, 70); setPlot(s, 0, 3, 'wortel', 3, 50);
  setPlot(s, 0, 4, 'wortel', 0, 85); setPlot(s, 0, 5, 'wortel', 2, 48);
  setPlot(s, 1, 0, 'labu', 2, 62); setPlot(s, 1, 1, 'labu', 3, 54);
  setPlot(s, 1, 2, 'selada', 1, 66); setPlot(s, 1, 4, 'jagung', 2, 58);
  setPlot(s, 2, 1, 'wortel', 1, 72); setPlot(s, 2, 2, 'wortel', 3, 52);
  setPlot(s, 3, 0, 'wortel', 2, 64, false, true); // layu
  setPlot(s, 3, 1, 'wortel', 1, 74);
  s.log = ['Musim Dingin: Wortel favorit (jual 2x) — tahan dingin.', 'Satu wortel layu di bedeng 4, cangkul dan tanam lagi.', 'Target musim: 5/6 panen, 122/150 koin.'];
  const r = L.plots[0 * 6 + 0];
  s.mouse = { x: r.x + 50, y: r.y + 35 };
  s.hover = { bed: 0, plot: 0 };
  return s;
}
