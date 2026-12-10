# CATATAN — Project @sudutpandang (seri animasi SULUNG)

> Ringkasan riwayat kerja buat dibuka lagi dari Claude web / laptop lain. Detail keputusan lengkap ada di `MEMORI-PROYEK.md`.
> Repo: `robbycn0707/Akun-Muriz` (private). Auto-push aktif lewat file `.autopush` + hook Stop di `%USERPROFILE%\.claude\settings.json`.

## Tujuan
Akun faceless **@sudutpandang** (TikTok, Reels, Shorts): seri animasi emosional **SULUNG** soal anak pertama dari 5 cowok, kisah cinta, dan merantau ke Jakarta, dengan persona "abang". Video vertikal 1080×1920, 30 fps, 45–90 detik, dua versi (pakai musik buat Shorts, tanpa musik buat TikTok/Reels).

## Teknologi
- **Remotion 4** (React) di folder `VIDEO/`, render di laptop (Acer Nitro, i5-12500H, RTX 3050).
- **Babak 1 (Rumah, Ep 1–7):** 3D kartun mainan pakai `@remotion/three` + three.js (toon shading + garis tepi). Kode: `VIDEO/src/tiga/` (`kit.tsx`, `Anak3D.tsx`, `Ruangan.tsx`, `Bengkel.tsx`, `efek.tsx`). **Render wajib `--gl=angle`.**
- **Babak 2 (Dia, Ep 8–16):** ilustrasi vektor 2D (SVG). Kode: `VIDEO/src/dua/` (`Dunia2D.tsx`, `Properti2D.tsx`, `Layar2D.tsx`). Transisi 3D→2D ("pindah dunia") ada di Ep 7.
- **Narasi:** ElevenLabs, suara "Den" (Eleven v4). Timing kalimat dari `silencedetect` ffmpeg. Fungsi `V(a)` ngubah waktu audio ke waktu video (buat kartu judul/jeda).
- **Audio:** efek suara dari folder `SOUND/` user + sintesis numpy (`VIDEO/scripts/synth_ep0X.py`). Narasi diratain volumenya per bagian; hasil akhir dinormalisasi −14 LUFS (ffmpeg loudnorm 2 pass).

## Yang udah jadi
- Karakter, foto profil, banner & watermark YouTube (`KARAKTER/`).
- Naskah SULUNG Ep 1–16 + script ElevenLabs (Part 9–16 versi v2 ±90 dtk gaya curhat, 9 Des 2026) (`NASKAH/`, `NASKAH/ELEVENLABS/`). Babak 2 punya ringkasan `NASKAH/SULUNG-BABAK2-00-RINGKASAN.md`.
- Video Ep 1–10 (Part 10 = versi ±95 dtk pertama, 9 Des 2026; komposisi `SULUNG-EpXX-Musik` / `-TanpaMusik` di `VIDEO/src/Root.tsx`, adegan di `VIDEO/src/scenes/`). Hasil render di `VIDEO/out/` (nggak ikut ke GitHub).

## Masalah + solusi
- Render 3D gagal/blank → pakai `--gl=angle`.
- Efek suara kegedean (komplain user) → standar −40 dB, ±15 dB di bawah narasi.
- Senyap total kelamaan nggak disukai → jeda maksimal ±1,3 dtk, pakai jeda alami audio.
- Efek suara sintesis dianggap "suara AI generik" (Part 10) → pakai rekaman asli dari `SOUND/`.
- Transkrip narasi: faster-whisper lokal (`large-v3-turbo`, CPU; GPU gagal karena cublas64_12.dll nggak ada).
- Narasi bagian pelan kekecilan (Ep 7) → naikin per bagian pakai filter `volume` ffmpeg sebelum dipakai.
- Connector ElevenLabs nggak bisa download file → download lewat Chrome user (Claude in Chrome).
- Framing karakter kepotong → selalu cek frame (`scripts/cek-frame.mjs`) + contact sheet sebelum render full.

## Langkah berikutnya
- Audit 10 Des: durasi balik ke ±45–50 dtk. Part 10 recut (`NASKAH/SULUNG-EP10-recut.md`) + Part 11–16 v3 udah ditulis, nunggu dicek user.
- User cek naskah v2 Part 9–16 (coret [USULAN] yang nggak cocok, jawab [TANYA]).
- Generate ulang audio Part 9 (v2), lalu video Part 9 dibikin ulang ±95 dtk. Lanjut Part 10 dst. **Kredit ElevenLabs tinggal ±849 karakter** (per 7 Des 2026).
- Keputusan terbuka Babak 2: adik-adik bisa nonton (Part 12+), cara nanganin komen negatif, medali wisuda di Part 15.
- Babak 3 (Berangkat) nunggu `BAHAN-CERITA/04-SULUNG-BABAK-3-BERANGKAT.txt`.

## Cara install & jalankan dari nol
1. Pasang **Node.js** (v20+), **ffmpeg**, **Python 3** (buat script sintesis suara), dan **Git**.
2. Clone: `git clone https://github.com/robbycn0707/Akun-Muriz.git` lalu masuk ke folder `VIDEO`.
3. `npm install` (cache npm boleh diarahkan ke drive lain: env `npm_config_cache`).
4. File audio (narasi `public/epXX/narasi.mp3`, efek suara `public/epXX/sfx/*`) **nggak ikut di GitHub** (aturan: tanpa file audio/video). Salin manual dari laptop utama, atau generate ulang narasi dari `NASKAH/ELEVENLABS/`.
5. Preview: `npx remotion studio`. Cek frame: `GL=angle node scripts/cek-frame.mjs SULUNG-Ep08-Musik 100,200 out/cek`.
6. Render: `npx remotion render SULUNG-Ep08-Musik out/SULUNG-Ep08-musik.mp4 --gl=angle`, lalu normalisasi loudness ke −14 LUFS.

## Yang sengaja nggak di-push
Foto asli user (`KARAKTER/*.jpeg`), folder `SOUND/`, `REFERENSI/`, `BAHAN AUDIO/`, semua file video/audio, `VIDEO/node_modules/`, `VIDEO/out/`, dan file rahasia (.env, kunci, token).
