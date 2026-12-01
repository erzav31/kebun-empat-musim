// main.js — bootstrap: baca ?shot= untuk screenshot, pasang input, jalankan loop gambar.

import { newGame } from './state.js';
import { drawGame } from './render.js';
import { attachInput } from './input.js';
import { demoState } from './shots.js';
import { mulberry32, rollWeather } from './random.js';
import { seasonOf } from './config.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const params = new URLSearchParams(location.search);
const shot = params.get('shot');
const seedParam = Number(params.get('seed') || '20261201');

const state = shot ? demoState(shot) : newGame(seedParam);
if (!shot) {
  // cuaca hari pertama digulir dari seed supaya tiap permainan beda
  state.weather = rollWeather(mulberry32(seedParam), seasonOf(1).id);
}

attachInput(canvas, state);

// uji otomatis: state game diekspos supaya harness bisa memeriksa angka.
window.__garden = { state };

function loop() {
  if (state.messageT > 0) state.messageT -= 1;
  drawGame(ctx, state);
  requestAnimationFrame(loop);
}
requestAnimationFrame(loop);
