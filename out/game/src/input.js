// input.js — mouse + keyboard: pilih alat/benih, klik petak, tombol toko/jual/akhiri hari.

import { CROPS } from './config.js';
import { plantAt, waterAt, harvestAt, clearAt, buySeed, sellBasket, endDay } from './simulation.js';
import { layout } from './render.js';

function inRect(x, y, r) {
  return x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h;
}

export function attachInput(canvas, state) {
  const L = layout();
  function toGame(e) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: (e.clientX - rect.left) * (canvas.width / rect.width),
      y: (e.clientY - rect.top) * (canvas.height / rect.height),
    };
  }

  canvas.addEventListener('pointermove', (e) => {
    const p = toGame(e);
    state.mouse = p;
    const hit = L.plots.find((r) => inRect(p.x, p.y, r));
    state.hover = hit ? { bed: hit.bed, plot: hit.plot } : null;
  });

  canvas.addEventListener('pointerdown', (e) => {
    const p = toGame(e);
    state.mouse = p;
    if (state.over) return;
    // toko benih terbuka: hanya tombol beli / tutup yang aktif
    if (state.shopOpen) {
      if (inRect(p.x, p.y, L.shopClose)) { state.shopOpen = false; return; }
      for (const row of L.shopRows) {
        if (inRect(p.x, p.y, row)) { buySeed(state, row.id); return; }
      }
      return;
    }
    if (inRect(p.x, p.y, L.shopBtn)) { state.shopOpen = true; return; }
    if (inRect(p.x, p.y, L.sellBtn) || inRect(p.x, p.y, L.sellBasketBtn)) { sellBasket(state); return; }
    if (inRect(p.x, p.y, L.endDayBtn)) { endDay(state); return; }
    for (const row of L.seeds) {
      if (inRect(p.x, p.y, row)) { state.selectedCrop = row.id; state.tool = 'plant'; return; }
    }
    for (const t of L.tools) {
      if (inRect(p.x, p.y, t)) { state.tool = t.id; return; }
    }
    const hit = L.plots.find((r) => inRect(p.x, p.y, r));
    if (hit) {
      if (state.tool === 'plant') plantAt(state, hit.bed, hit.plot);
      else if (state.tool === 'water') waterAt(state, hit.bed, hit.plot);
      else if (state.tool === 'harvest') harvestAt(state, hit.bed, hit.plot);
      else if (state.tool === 'clear') clearAt(state, hit.bed, hit.plot);
    }
  });

  window.addEventListener('keydown', (e) => {
    if (state.over) return;
    const k = e.key.toLowerCase();
    if (k === ' ') { e.preventDefault(); endDay(state); return; }
    if (k === 'escape') { state.shopOpen = false; return; }
    if (k === 'b') { state.shopOpen = !state.shopOpen; return; }
    if (k === 'j') { sellBasket(state); return; }
    if (k === 't') { state.tool = 'plant'; return; }
    if (k === 's') { state.tool = 'water'; return; }
    if (k === 'p') { state.tool = 'harvest'; return; }
    if (k === 'c') { state.tool = 'clear'; return; }
    const seedIdx = ['1', '2', '3', '4', '5', '6'].indexOf(k);
    if (seedIdx >= 0) {
      state.selectedCrop = CROPS[seedIdx].id;
      state.tool = 'plant';
    }
  });
}
