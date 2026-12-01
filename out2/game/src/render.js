// render.js — semua gambar game di satu canvas 1280x800.
// Bedeng + tanaman 4 tahap, gembor di tangan kursor, inventory benih/panen,
// kalender musim, toko benih, dan HUD penuh angka.

import {
  VIEW_W, VIEW_H, BEDS, PLOTS_PER_BED, CROPS, CROP_BY_ID, SEASONS, TOOLS,
  WEATHER, seasonOf, dayInSeason, seasonIndexOf, sellPrice,
} from './config.js';
import { basketCount, basketValue, seedCount, matureCount, growingCount } from './state.js';

// --- geometri (dipakai input.js juga) --------------------------------------
export function layout() {
  const plots = [];
  const bedX = 24, bedW = 856, plotW = 128, plotH = 118, gapX = 12, gapY = 14;
  for (let b = 0; b < BEDS; b++) {
    for (let p = 0; p < PLOTS_PER_BED; p++) {
      plots.push({
        bed: b, plot: p,
        x: bedX + 46 + p * (plotW + gapX),
        y: 96 + b * (plotH + gapY),
        w: plotW, h: plotH,
      });
    }
  }
  const seeds = CROPS.map((c, i) => ({ id: c.id, x: 912, y: 306 + i * 30, w: 332, h: 27 }));
  const tools = TOOLS.map((t, i) => ({ id: t.id, x: 912 + i * 84, y: 606, w: 78, h: 56 }));
  return {
    plots,
    seeds,
    tools,
    shopBtn: { x: 912, y: 258, w: 160, h: 26 },
    sellBtn: { x: 1084, y: 262, w: 160, h: 26 },
    endDayBtn: { x: 1064, y: 752, w: 192, h: 36 },
    sellBasketBtn: { x: 912, y: 516, w: 332, h: 30 },
    shopClose: { x: 836, y: 150, w: 90, h: 30 },
    shopRows: CROPS.map((c, i) => ({ id: c.id, x: 360, y: 226 + i * 62, w: 560, h: 52 })),
  };
}

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function text(ctx, s, x, y, size = 14, color = '#222', align = 'left', bold = false) {
  ctx.fillStyle = color;
  ctx.font = `${bold ? '700' : '400'} ${size}px sans-serif`;
  ctx.textAlign = align;
  ctx.textBaseline = 'alphabetic';
  ctx.fillText(s, x, y);
}

// --- gambar tanaman per tahap (vektor, tanpa emoji) -------------------------
function drawCrop(ctx, crop, stage, cx, cy, s) {
  // s = skala (~1 untuk petak 128x118)
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(s, s);
  if (stage === 0) {
    ctx.fillStyle = '#5b3a1e';
    for (const [dx, dy] of [[-14, 4], [0, -2], [14, 6]]) {
      ctx.beginPath(); ctx.arc(dx, dy, 4, 0, Math.PI * 2); ctx.fill();
    }
  } else if (stage === 1) {
    ctx.strokeStyle = '#2f7d24'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(0, 10); ctx.quadraticCurveTo(0, -6, -12, -14); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, 10); ctx.quadraticCurveTo(0, -6, 12, -14); ctx.stroke();
    ctx.fillStyle = crop.sprout;
    ctx.beginPath(); ctx.ellipse(-13, -15, 8, 5, -0.6, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(13, -15, 8, 5, 0.6, 0, Math.PI * 2); ctx.fill();
  } else if (stage === 2) {
    ctx.fillStyle = crop.mid;
    for (const [dx, dy, r] of [[-14, 2, 12], [12, 0, 12], [0, -10, 13], [-4, 8, 11], [8, 8, 10]]) {
      ctx.beginPath(); ctx.arc(dx, dy, r, 0, Math.PI * 2); ctx.fill();
    }
    ctx.fillStyle = crop.ripe;
    ctx.beginPath(); ctx.arc(0, -4, 5, 0, Math.PI * 2); ctx.fill();
  } else {
    // matang: buah besar khas tiap tanaman + kilau panen
    ctx.fillStyle = crop.mid;
    for (const [dx, dy, r] of [[-16, 6, 11], [15, 4, 11], [0, -12, 12]]) {
      ctx.beginPath(); ctx.arc(dx, dy, r, 0, Math.PI * 2); ctx.fill();
    }
    if (crop.id === 'wortel') {
      ctx.fillStyle = crop.fruit;
      ctx.beginPath(); ctx.moveTo(-12, 2); ctx.lineTo(12, 2); ctx.lineTo(0, 26); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#2f7d24';
      ctx.fillRect(-8, -12, 4, 14); ctx.fillRect(2, -14, 4, 16);
    } else if (crop.id === 'labu') {
      ctx.fillStyle = crop.fruit;
      ctx.beginPath(); ctx.ellipse(0, 8, 24, 18, 0, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#d35400'; ctx.lineWidth = 2;
      for (const dx of [-10, 0, 10]) { ctx.beginPath(); ctx.ellipse(dx, 8, 5, 18, 0, -1.2, 1.2); ctx.stroke(); }
      ctx.fillStyle = '#2f7d24'; ctx.fillRect(-2, -14, 5, 12);
    } else if (crop.id === 'jagung') {
      ctx.fillStyle = crop.fruit;
      ctx.beginPath(); ctx.ellipse(0, 4, 12, 20, 0, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#c9a227'; ctx.lineWidth = 1.5;
      for (let yy = -10; yy <= 16; yy += 6) { ctx.beginPath(); ctx.moveTo(-10, yy); ctx.lineTo(10, yy); ctx.stroke(); }
      ctx.fillStyle = '#2f7d24';
      ctx.beginPath(); ctx.moveTo(-12, 22); ctx.lineTo(0, 2); ctx.lineTo(12, 22); ctx.closePath(); ctx.fill();
    } else {
      ctx.fillStyle = crop.fruit;
      for (const [dx, dy, r] of [[-12, 4, 9], [10, 8, 9], [0, -6, 10], [2, 12, 8]]) {
        ctx.beginPath(); ctx.arc(dx, dy, r, 0, Math.PI * 2); ctx.fill();
      }
      ctx.fillStyle = 'rgba(255,255,255,0.55)';
      ctx.beginPath(); ctx.arc(-14, 0, 3, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(8, -10, 3, 0, Math.PI * 2); ctx.fill();
    }
    // kilau "siap panen"
    ctx.fillStyle = '#ffd60a';
    ctx.font = '700 13px sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('* SIAP PANEN *', 0, -26);
  }
  ctx.restore();
}

function drawWeatherIcon(ctx, kind, x, y, s = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  if (kind === 'cerah') {
    ctx.fillStyle = '#ffb703';
    ctx.beginPath(); ctx.arc(0, 0, 10, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#ffb703'; ctx.lineWidth = 3;
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4;
      ctx.beginPath(); ctx.moveTo(Math.cos(a) * 14, Math.sin(a) * 14); ctx.lineTo(Math.cos(a) * 19, Math.sin(a) * 19); ctx.stroke();
    }
  } else if (kind === 'berawan') {
    ctx.fillStyle = '#e8edf2';
    for (const [dx, dy, r] of [[-10, 2, 8], [0, -3, 10], [10, 2, 8]]) { ctx.beginPath(); ctx.arc(dx, dy, r, 0, Math.PI * 2); ctx.fill(); }
    ctx.fillStyle = '#b8c4d0';
    ctx.fillRect(-16, 4, 32, 4);
  } else {
    ctx.fillStyle = '#9db8d2';
    for (const [dx, dy, r] of [[-10, -2, 8], [0, -6, 10], [10, -2, 8]]) { ctx.beginPath(); ctx.arc(dx, dy, r, 0, Math.PI * 2); ctx.fill(); }
    ctx.strokeStyle = '#3a86ff'; ctx.lineWidth = 2.5;
    for (const dx of [-12, -2, 8]) { ctx.beginPath(); ctx.moveTo(dx, 8); ctx.lineTo(dx - 3, 16); ctx.stroke(); }
  }
  ctx.restore();
}

function drawWateringCan(ctx, x, y, s = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.fillStyle = '#2f80ed';
  rr(ctx, -26, -14, 44, 26, 6); ctx.fill(); // badan gembor
  ctx.fillStyle = '#1d5fb8';
  ctx.fillRect(-24, -20, 14, 7); // pegangan atas
  ctx.strokeStyle = '#1d5fb8'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(16, -6); ctx.lineTo(34, -16); ctx.stroke(); // moncong
  ctx.fillStyle = '#56ccf2';
  ctx.beginPath(); ctx.arc(36, -17, 5, 0, Math.PI * 2); ctx.fill(); // kepala siram
  ctx.fillStyle = '#7fd4ff';
  for (const [dx, dy] of [[40, -4], [46, 2], [34, 4]]) { ctx.beginPath(); ctx.arc(dx, dy, 2.5, 0, Math.PI * 2); ctx.fill(); } // tetesan
  ctx.fillStyle = '#fff'; ctx.font = '700 11px sans-serif'; ctx.textAlign = 'center';
  ctx.fillText('AIR', -4, 4);
  ctx.restore();
}

// --- gambar utama -----------------------------------------------------------
export function drawGame(ctx, state) {
  const L = layout();
  const s = seasonOf(state.day);
  const w = WEATHER[state.weather];

  // langit + tanah latar
  const grad = ctx.createLinearGradient(0, 0, 0, VIEW_H);
  grad.addColorStop(0, s.sky); grad.addColorStop(1, s.sky2);
  ctx.fillStyle = grad; ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  ctx.fillStyle = '#8a6b46'; ctx.fillRect(0, 84, 896, 664); // area kebun
  ctx.fillStyle = '#6f9e4f'; ctx.fillRect(0, 84, 896, 10);
  ctx.fillStyle = '#567b3a'; ctx.fillRect(0, 738, 896, 10);

  // ---- HUD atas ----
  ctx.fillStyle = '#20351c'; ctx.fillRect(0, 0, VIEW_W, 64);
  ctx.fillStyle = '#ffd60a'; ctx.font = '700 26px sans-serif'; ctx.textAlign = 'left';
  ctx.fillText('KEBUN EMPAT MUSIM', 20, 30);
  text(ctx, '6 tanaman · 24 petak · 4 musim · 28 hari', 20, 52, 12, '#b8e986');
  // koin
  ctx.fillStyle = '#ffd60a'; ctx.beginPath(); ctx.arc(430, 32, 16, 0, Math.PI * 2); ctx.fill();
  text(ctx, 'K', 430, 37, 15, '#7a5200', 'center', true);
  text(ctx, `${state.coins} koin`, 452, 30, 20, '#fff', 'left', true);
  text(ctx, `+${state.coinsEarned} total`, 452, 50, 11, '#b8e986');
  // hari + musim
  text(ctx, `HARI ${state.day}/28`, 600, 30, 20, '#fff', 'left', true);
  text(ctx, `${s.name} · hari ke-${dayInSeason(state.day)}/7 · ${s.temp}`, 600, 50, 12, '#ffd60a');
  // cuaca
  drawWeatherIcon(ctx, state.weather, 830, 28, 1.1);
  text(ctx, `${w.name} — ${w.desc}`, 852, 30, 15, '#fff', 'left', true);
  text(ctx, `Besok: ${WEATHER[state.forecast[0]].name} · lusa: ${WEATHER[state.forecast[1]].name}`, 852, 50, 11, '#cfe8ff');
  // panen
  text(ctx, `PANEN ${state.harvestedTotal} · MATANG ${matureCount(state)}`, 1060, 30, 13, '#fff', 'left', true);
  text(ctx, `TUMBUH ${growingCount(state)} · Target: ${state.seasonHarvest}/${s.goal.harvest} · ${state.seasonCoins}/${s.goal.coins} koin`, 1060, 50, 11, state.goalDone[seasonIndexOf(state.day)] ? '#7CFC00' : '#ffd60a');

  // ---- bedeng + petak ----
  for (const r of L.plots) {
    const p = state.plots[r.bed * PLOTS_PER_BED + r.plot];
    const hovered = state.hover && state.hover.bed === r.bed && state.hover.plot === r.plot;
    // tanah: makin gelap = makin lembap
    const moist = p.moisture / 100;
    ctx.fillStyle = p.withered ? '#8a7a5a' : `rgb(${Math.round(122 - moist * 40)}, ${Math.round(84 - moist * 22)}, ${Math.round(50 - moist * 12)})`;
    rr(ctx, r.x, r.y, r.w, r.h, 10); ctx.fill();
    ctx.strokeStyle = hovered ? '#ffd60a' : '#5b3a1e'; ctx.lineWidth = hovered ? 4 : 2;
    rr(ctx, r.x, r.y, r.w, r.h, 10); ctx.stroke();
    // label bedeng
    if (r.plot === 0) text(ctx, `BEDENG ${r.bed + 1}`, 24, r.y + 20, 11, '#fff', 'left', true);
    if (p.crop) {
      drawCrop(ctx, CROP_BY_ID[p.crop], p.stage, r.x + r.w / 2, r.y + r.h / 2 + 8, 1);
      text(ctx, CROP_BY_ID[p.crop].name, r.x + r.w / 2, r.y + 18, 11, '#fff', 'center', true);
      if (p.withered) {
        text(ctx, 'LAYU!', r.x + r.w / 2, r.y + r.h / 2 - 6, 17, '#ffb703', 'center', true);
        text(ctx, 'cangkul!', r.x + r.w / 2, r.y + r.h / 2 + 12, 10, '#ffb703', 'center', true);
      } else if (p.stage < 3) {
        text(ctx, ['benih', 'kecambah', 'tumbuh'][p.stage], r.x + r.w / 2, r.y + r.h - 22, 10, '#ffe9a8', 'center');
      }
      if (p.pest) {
        ctx.fillStyle = '#ff3b30'; ctx.beginPath(); ctx.arc(r.x + r.w - 16, r.y + 16, 11, 0, Math.PI * 2); ctx.fill();
        text(ctx, '!', r.x + r.w - 16, r.y + 20, 13, '#fff', 'center', true);
        text(ctx, 'HAMA!', r.x + r.w - 16, r.y + 34, 9, '#ff3b30', 'center', true);
      }
    } else if (p.withered) {
      text(ctx, 'LAYU', r.x + r.w / 2, r.y + r.h / 2, 14, '#ffb703', 'center', true);
    } else {
      text(ctx, 'kosong', r.x + r.w / 2, r.y + r.h / 2, 12, 'rgba(255,255,255,0.55)', 'center');
    }
    // bar kelembapan
    ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.fillRect(r.x + 8, r.y + r.h - 10, r.w - 16, 5);
    ctx.fillStyle = p.moisture >= 40 ? '#3a86ff' : '#ff9f1c';
    ctx.fillRect(r.x + 8, r.y + r.h - 10, (r.w - 16) * (p.moisture / 100), 5);
    text(ctx, `air ${Math.round(p.moisture)}%`, r.x + 10, r.y + r.h - 14, 9, '#fff');
  }

  // ---- panel kanan ----
  ctx.fillStyle = '#f7f3e8'; ctx.fillRect(896, 84, 360, 664);
  ctx.fillStyle = '#20351c'; ctx.fillRect(896, 84, 360, 4);

  // kalender musim
  text(ctx, 'KALENDER MUSIM — 28 HARI', 912, 108, 14, '#20351c', 'left', true);
  for (let si = 0; si < 4; si++) {
    const sy = 116 + si * 30;
    const seas = SEASONS[si];
    text(ctx, seas.short, 912, sy + 17, 12, '#20351c', 'left', true);
    text(ctx, `${CROP_BY_ID[seas.fav].name} 2x`, 948, sy + 17, 10, '#b3541e', 'left', true);
    for (let d = 0; d < 7; d++) {
      const dayNo = si * 7 + d + 1;
      const cx = 1072 + d * 25;
      const isToday = dayNo === state.day;
      const isPast = dayNo < state.day;
      ctx.fillStyle = isToday ? '#ffd60a' : isPast ? '#d8d2c0' : '#fff';
      ctx.strokeStyle = '#20351c'; ctx.lineWidth = isToday ? 2.5 : 1;
      rr(ctx, cx, sy, 22, 22, 4); ctx.fill(); ctx.stroke();
      text(ctx, `${d + 1}`, cx + 11, sy + 16, 11, isToday ? '#20351c' : '#555', 'center', isToday);
    }
  }
  text(ctx, `Sekarang: ${s.name}, hari ke-${dayInSeason(state.day)} — favorit ${CROP_BY_ID[s.fav].name}`, 912, 248, 11, '#555');

  // tombol toko + jual
  ctx.fillStyle = '#2f80ed'; rr(ctx, L.shopBtn.x, L.shopBtn.y, L.shopBtn.w, L.shopBtn.h, 6); ctx.fill();
  text(ctx, 'TOKO BENIH (B)', L.shopBtn.x + 80, L.shopBtn.y + 18, 13, '#fff', 'center', true);
  ctx.fillStyle = '#27ae60'; rr(ctx, L.sellBtn.x, L.sellBtn.y, L.sellBtn.w, L.sellBtn.h, 6); ctx.fill();
  text(ctx, `JUAL (${basketValue(state)} koin)`, L.sellBtn.x + 80, L.sellBtn.y + 18, 13, '#fff', 'center', true);

  // inventory benih
  text(ctx, `INVENTORY BENIH — ${seedCount(state)} benih (klik = pilih)`, 912, 300, 12, '#20351c', 'left', true);
  for (const row of L.seeds) {
    const c = CROP_BY_ID[row.id];
    const sel = state.selectedCrop === row.id;
    ctx.fillStyle = sel ? '#ffe9a8' : '#fff';
    ctx.strokeStyle = sel ? '#ff8c1a' : '#cbbf9f'; ctx.lineWidth = sel ? 2.5 : 1;
    rr(ctx, row.x, row.y, row.w, row.h, 5); ctx.fill(); ctx.stroke();
    ctx.fillStyle = c.ripe; ctx.beginPath(); ctx.arc(row.x + 14, row.y + 13, 7, 0, Math.PI * 2); ctx.fill();
    text(ctx, `${c.name}`, row.x + 28, row.y + 17, 12, '#222', 'left', true);
    text(ctx, `${c.days} hari · ${c.seed} koin`, row.x + 110, row.y + 17, 11, '#777');
    text(ctx, `x${state.seeds[row.id]}`, row.x + 240, row.y + 17, 13, '#222', 'left', true);
    text(ctx, `jual ${sellPrice(c, s)}`, row.x + 290, row.y + 17, 11, '#b3541e');
  }

  // keranjang panen
  text(ctx, `KERANJANG PANEN — ${basketCount(state)} buah = ${basketValue(state)} koin`, 912, 500, 12, '#20351c', 'left', true);
  const basketLine = CROPS.map((c) => `${c.name} x${state.basket[c.id]}`).join(' · ');
  text(ctx, basketLine, 912, 522, 11, '#444');
  ctx.fillStyle = '#27ae60'; rr(ctx, L.sellBasketBtn.x, L.sellBasketBtn.y, L.sellBasketBtn.w, L.sellBasketBtn.h, 6); ctx.fill();
  text(ctx, `JUAL SEMUA PANEN → +${basketValue(state)} koin (J)`, 1078, L.sellBasketBtn.y + 20, 13, '#fff', 'center', true);

  // toolbelt — gembor di tangan
  text(ctx, 'ALAT — klik / T-S-P-C', 912, 592, 12, '#20351c', 'left', true);
  for (const t of L.tools) {
    const tool = TOOLS.find((x) => x.id === t.id);
    const active = state.tool === t.id;
    ctx.fillStyle = active ? '#20351c' : '#fff';
    ctx.strokeStyle = active ? '#ffd60a' : '#cbbf9f'; ctx.lineWidth = active ? 3 : 1;
    rr(ctx, t.x, t.y, t.w, t.h, 8); ctx.fill(); ctx.stroke();
    text(ctx, `[${tool.key}]`, t.x + 39, t.y + 16, 10, active ? '#ffd60a' : '#888', 'center', true);
    text(ctx, tool.name, t.x + 39, t.y + 34, 13, active ? '#fff' : '#222', 'center', true);
    if (active) text(ctx, 'DI TANGAN', t.x + 39, t.y + 49, 9, '#ffd60a', 'center', true);
  }

  // log
  text(ctx, 'CATATAN KEBUN', 912, 686, 12, '#20351c', 'left', true);
  state.log.slice(0, 3).forEach((line, i) => text(ctx, `• ${line}`, 912, 704 + i * 16, 11, '#555'));

  // ---- bar bawah ----
  ctx.fillStyle = '#20351c'; ctx.fillRect(0, 748, VIEW_W, 52);
  text(ctx, '1-6 pilih benih · T tanam · S siram · P panen · C cangkul · B toko · J jual · Spasi akhiri hari', 20, 772, 13, '#e8f5d8');
  text(ctx, 'Siram tiap hari — tanaman layu kalau 2 hari kering. Hujan menyiram gratis!', 20, 790, 11, '#b8e986');
  ctx.fillStyle = '#ffd60a'; rr(ctx, L.endDayBtn.x, L.endDayBtn.y, L.endDayBtn.w, L.endDayBtn.h, 8); ctx.fill();
  text(ctx, 'AKHIRI HARI >>>', L.endDayBtn.x + 96, L.endDayBtn.y + 24, 16, '#20351c', 'center', true);

  // ---- gembor di tangan kursor ----
  if (state.tool === 'water' && state.mouse) {
    drawWateringCan(ctx, state.mouse.x + 8, state.mouse.y - 6, 0.9);
    const label = 'GEMBOR DI TANGAN — klik petak untuk siram';
    ctx.font = '700 11px sans-serif';
    const lw = ctx.measureText(label).width + 18;
    let lx = state.mouse.x + 52;
    if (lx + lw > 890) lx = state.mouse.x - 52 - lw;
    if (lx < 8) lx = 8;
    ctx.fillStyle = 'rgba(32,53,28,0.92)';
    rr(ctx, lx, state.mouse.y - 30, lw, 22, 6); ctx.fill();
    text(ctx, label, lx + 9, state.mouse.y - 14, 11, '#ffd60a', 'left', true);
  }
  if (state.tool === 'plant' && state.mouse) {
    text(ctx, `Tanam ${CROP_BY_ID[state.selectedCrop].name} — klik petak kosong`, state.mouse.x + 14, state.mouse.y - 12, 11, '#fff', 'left', true);
  }

  // ---- pesan kilat ----
  if (state.messageT > 0) {
    ctx.fillStyle = 'rgba(32,53,28,0.92)';
    const mw = ctx.measureText(state.message).width + 40;
    rr(ctx, VIEW_W / 2 - mw / 2, 74, mw, 30, 8); ctx.fill();
    text(ctx, state.message, VIEW_W / 2, 95, 14, '#ffd60a', 'center', true);
  }

  // ---- toko benih (overlay) ----
  if (state.shopOpen) {
    ctx.fillStyle = 'rgba(0,0,0,0.55)'; ctx.fillRect(0, 0, VIEW_W, VIEW_H);
    ctx.fillStyle = '#f7f3e8'; rr(ctx, 340, 140, 600, 480, 14); ctx.fill();
    ctx.strokeStyle = '#20351c'; ctx.lineWidth = 3; rr(ctx, 340, 140, 600, 480, 14); ctx.stroke();
    text(ctx, 'TOKO BENIH — 6 JENIS TANAMAN', 640, 178, 20, '#20351c', 'center', true);
    text(ctx, `Koin kamu: ${state.coins} — klik BELI untuk tambah benih`, 640, 200, 13, '#555', 'center');
    for (const row of L.shopRows) {
      const c = CROP_BY_ID[row.id];
      const fav = c.fav === s.id;
      ctx.fillStyle = '#fff'; ctx.strokeStyle = '#cbbf9f'; ctx.lineWidth = 1;
      rr(ctx, row.x, row.y, row.w, row.h, 8); ctx.fill(); ctx.stroke();
      ctx.fillStyle = c.ripe; ctx.beginPath(); ctx.arc(row.x + 24, row.y + 26, 12, 0, Math.PI * 2); ctx.fill();
      text(ctx, c.name, row.x + 46, row.y + 22, 15, '#222', 'left', true);
      text(ctx, `${c.days} hari · jual ${sellPrice(c, s)} koin${fav ? ' · ★ FAVORIT MUSIM ' + s.name + ' (2x)' : ''}`, row.x + 46, row.y + 42, 11, fav ? '#b3541e' : '#777');
      text(ctx, `punya x${state.seeds[row.id]}`, row.x + 400, row.y + 32, 12, '#555');
      ctx.fillStyle = state.coins >= c.seed ? '#2f80ed' : '#999';
      rr(ctx, row.x + 470, row.y + 10, 76, 32, 6); ctx.fill();
      text(ctx, `BELI ${c.seed}`, row.x + 508, row.y + 31, 13, '#fff', 'center', true);
    }
    ctx.fillStyle = '#c0392b'; rr(ctx, L.shopClose.x, L.shopClose.y, L.shopClose.w, L.shopClose.h, 6); ctx.fill();
    text(ctx, 'TUTUP (X)', L.shopClose.x + 45, L.shopClose.y + 20, 13, '#fff', 'center', true);
  }

  // ---- layar akhir tahun ----
  if (state.over) {
    ctx.fillStyle = 'rgba(0,0,0,0.6)'; ctx.fillRect(0, 0, VIEW_W, VIEW_H);
    ctx.fillStyle = '#f7f3e8'; rr(ctx, 390, 240, 500, 300, 14); ctx.fill();
    text(ctx, 'SETAHUN BERKEBUN SELESAI!', 640, 290, 24, '#20351c', 'center', true);
    text(ctx, `28 hari · ${state.plantedTotal} ditanam · ${state.harvestedTotal} dipanen`, 640, 330, 15, '#444', 'center');
    text(ctx, `Total koin dihasilkan: ${state.coinsEarned} · Koin akhir: ${state.coins}`, 640, 360, 15, '#444', 'center');
    text(ctx, `Target musim tercapai: ${state.goalDone.filter(Boolean).length}/4`, 640, 390, 15, '#444', 'center');
    text(ctx, 'Muat ulang halaman untuk main lagi.', 640, 430, 13, '#888', 'center');
  }
}
