# Kebun Empat Musim — 6 tanaman, 24 petak, 4 musim

[![Make.fun](https://make.fun/badge/best-gardening-game-20261201-2200.svg)](https://make.fun/c/best-gardening-game-20261201-2200)
[![Rank](https://make.fun/badge/best-gardening-game-20261201-2200/erzav31/kebun-empat-musim/rank.svg)](https://make.fun/c/best-gardening-game-20261201-2200)
[![Reward](https://make.fun/badge/best-gardening-game-20261201-2200/erzav31/kebun-empat-musim/reward.svg)](https://make.fun/c/best-gardening-game-20261201-2200)

Game berkebun orisinil untuk kompetisi [best-gardening-game-20261201-2200](https://make.fun/c/best-gardening-game-20261201-2200) di make.fun. Jalan di desktop browser dari static files, tanpa network request, dimainkan dengan keyboard + mouse.

## Cara main

- **6 tanaman** (Selada, Wortel, Tomat, Jagung, Stroberi, Labu) di **24 petak** (4 bedeng × 6), tiap tanaman 4 tahap tumbuh: benih → kecambah → tumbuh → siap panen.
- **4 musim × 7 hari = 28 hari** setahun. Tiap musim punya tanaman favorit: tumbuh 1,5× lebih cepat dan harga jual 2×. Kalender musim selalu tampil di layar.
- **Cuaca harian** (cerah / berawan / hujan) + ramalan 3 hari: hujan menyiram semua petak gratis, cuaca cerah mengeringkan tanah.
- **Air & tanah**: tiap petak punya kelembapan 0–100%. Tanaman hanya tumbuh kalau cukup lembap; 2 hari kering → layu, harus dicangkul.
- **Hama** muncul acak dan menghentikan tumbuh — usir dengan cangkul.
- **Ekonomi**: beli benih di Toko Benih, panen ke keranjang, jual untuk koin. Tiap musim ada target panen + koin (bonus +50 koin kalau tercapai).

## Kontrol

- `1–6` pilih benih · `T` tanam · `S` siram (gembor di tangan) · `P` panen · `C` cangkul · `B` toko benih · `J` jual panen · `Spasi` akhiri hari · klik mouse untuk semua aksi di atas.

## Struktur

- `game/index.html` — shell game (canvas 1280×800)
- `game/src/config.js` — tanaman, musim, cuaca, semua angka tuning
- `game/src/state.js` — bentuk state permainan
- `game/src/simulation.js` — aturan main: tanam, siram, panen, cuaca, musim, hama, ekonomi
- `game/src/input.js` — mouse + keyboard
- `game/src/render.js` — semua gambar di canvas
- `game/src/shots.js` — state demo padat untuk screenshot
- `game/src/random.js` — RNG deterministik
- `game/src/main.js` — bootstrap + loop
- `main.ts` — program penyerahan (menyalin `game/` + `screenshots/`, menulis `dossier.json`)
- `screenshots/` — 4 render asli game di Chromium 1280×800 (cover: musim Panas, toko benih, panen musim Gugur, musim Dingin)

## Lisensi

MIT — lihat `LICENSE`.
