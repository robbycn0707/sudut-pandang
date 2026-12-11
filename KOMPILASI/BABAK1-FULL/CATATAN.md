# SULUNG – RUMAH (Full) · Catatan kompilasi

Dibuat 11 Des 2026 dari Part 1–7 (Babak 1 RUMAH, Part 7 = penutup babak).

- **File:** `SULUNG-BABAK1-RUMAH-FULL.mp4`
- **Durasi akhir:** **5:20** (320,4 dtk)
- **Spek:** 1920×1080, 30 fps (sama kayak render asli), H.264 High + AAC 192k 48 kHz, MP4 (faststart)
- **Loudness:** −14,1 LUFS terintegrasi, true peak −1,3 dBFS
- **Ending:** opsi **A** (dipilih user). Film berhenti di "Itu rumah gua. Tempat gua belajar ngalah duluan.", lanjut kartu penutup.

## Sumber
Semua Part **dirender ulang dari kode Remotion** (`VIDEO/src/scenes/Ep01v2.tsx`, `Ep02`–`Ep07.tsx`). Nggak ada sumber yang hilang, jadi cadangan "potong dari MP4 jadi" nggak dipakai. Nggak ada file lama yang diubah.

- Video: komposisi `…-TanpaMusik` (CRF 14) → `kerja/epNN-video.mp4`
- Audio: `…-Musik` dan `…-TanpaMusik` dirender ke WAV, terus dikurangin (musik − tanpa musik) buat dapet **stem musik murni** dengan volume dan fade persis kayak aslinya. Udah dicek: pas adegan beku di Part 2, sisa stem = nol, jadi narasi dan SFX nggak ikut kebawa ke stem musik.
- Level SFX dan narasi sama kayak aslinya. Satu film utuh dinormalisasi bareng ke −14 LUFS.

## Yang dibuang
1. **Kartu judul "SULUNG · PART N" + bunyi ding** di semua Part. Kartu ini layar penuh 1 dtk yang disisipin di tengah narasi, jadi tinggal dipotong dan narasinya nyambung sendiri. Posisi kartu dicek per frame langsung dari video sumber.
2. **Ekor tiap Part:** "...dan gua belum selesai cerita." + adegan loop (frame terakhir = frame pertama). Di Part 7 yang ikut dibuang juga "Terus gua kuliah di luar kota… gua ketemu dia." + portal ke dunia 2D + "BABAK 2 · Dia".
3. **Ajakan komen:** "Absen di komen." yang diucapin di Part 7, plus kotak "ABSEN DI KOMEN". Di Part 1–6 nggak ada ajakan komen, baik di audio maupun di layar.
4. **Teks "Part N":** cuma muncul di kartu judul, jadi otomatis ilang. Subtitle nggak pernah ada teks "Part", dan nggak ada yang ditutup kotak.

Yang dipertahanin: hook tiap Part (jadi pembuka adegan), seluruh narasi cerita, gaya subtitle, penanda waktu, musik.

## Potongan per Part
Detik sumber = waktu video asli tiap Part. Timestamp film = posisi di file final, mulai dari kalimat pertama Part itu. Sebelum tiap Part ada jeda napas 1 dtk (frame pertama hook ditahan), terus crossfade 0,5 dtk.

| Part | Diambil dari sumber (dtk) | Dibuang | Di film |
|---|---|---|---|
| 1 · Lima cowok, satu rumah | 0–4,95 · 5,95–41,72 | kartu judul 4,95–5,95 · ekor 41,72–45 | 0:03,5 – 0:44,2 |
| 2 · Ngecat rumah menjelang Lebaran | 0–5,75 · 6,75–44,65 | kartu 5,75–6,75 · ekor 44,65–48 | 0:44,7 – 1:28,4 |
| 3 · Kenalan sama empat adik gua | 0–2,07 · 3,07–46,75 | kartu 2,07–3,07 · ekor 46,75–50 | 1:28,9 – 2:14,7 |
| 4 · Ayah dan bengkel las | 0–4,9 · 5,9–55,25 (gambar beku dari 54,6) | kartu 4,9–5,9 · ekor 55,25–59 | 2:15,2 – 3:09,4 |
| 5 · Mama dan jam sepuluh malam | 0–6,0 · 7,0–56,7 (beku dari 56,25) | kartu 6,0–7,0 · ekor 56,7–60 | 3:09,9 – 4:05,6 |
| 6 · Ngalah duluan | 0–5,45 · 6,45–40,6 (beku dari 40,05) | kartu 5,45–6,45 · ekor 40,6–44,5 | 4:06,1 – 4:45,7 |
| 7 · Anak pertama juga anak | 0–4,05 · 5,05–17,2 · 19,3–33,3 (beku dari 33,05) | kartu 4,05–5,05 · "Absen di komen" + kotaknya 17,2–19,3 · ekor 33,3–45 | 4:46,2 – 5:16,4 |

- Kartu pembuka "SULUNG / RUMAH / sudut pandang seorang abang": 0:00–0:03
- Kartu penutup "Subscribe biar nggak ketinggalan babak berikutnya.": 5:15,9–5:20,4

"Beku" artinya: adegan loop di sumber udah mulai fade masuk pas kata terakhir belum selesai diucapin. Jadi gambarnya ditahan di frame sebelum loop muncul (0,4–0,65 dtk) sampai kalimatnya selesai.

## Musik di sambungan
- **Part 2 → 3** (dua-duanya *Homemade Apple Pie*, mood hangat): lagunya **nyambung, nggak mulai ulang**. Apple Pie terakhir Part 2 diterusin dari posisi detik ke-26,9 lagu, volumenya naik pelan ke level Part 3, terus berhenti di titik balik Part 3 ("Seru kan punya adik empat?") persis kayak aslinya.
- Sambungan lain lagunya beda mood (misalnya cello sedih Part 3 → musik bengkel Part 4), jadi musik Part sebelumnya diterusin 1,5 dtk sambil fade, nutupin crossfade ke lagu Part berikutnya.
- Musik hangat Part 7 diterusin pelan di bawah kartu penutup.
- Kartu pembuka cuma ada satu petikan gitar pelan (`pluck.wav`).

## Chapter buat deskripsi YouTube
```
0:00 Lima cowok, satu rumah
0:44 Ngecat rumah menjelang Lebaran
1:28 Kenalan sama empat adik gua
2:15 Ayah dan bengkel las
3:09 Mama dan jam sepuluh malam
4:06 Ngalah duluan
4:46 Anak pertama juga anak
```
(Chapter pertama harus 0:00, jadi kartu pembuka ikut masuk ke chapter pertama. Kartu penutup cuma 4,5 dtk, YouTube minta minimal 10 dtk per chapter, jadi nggak dibikin chapter sendiri.)

## Format horizontal
Video vertikal dipotong dikit di atas (100 px) dan di bawah (280 px, area kosong buat tombol Shorts), terus diskalain ke tinggi 1080 dan ditaruh di tengah (lebar ±758 px). Kiri-kanan diisi frame yang sama, diperbesar, diblur, dan digelapin dikit, plus garis bayangan tipis di tepi. Subtitle, penanda waktu, dan tulisan tangan kalimat Ayah/Mama tetap kelihatan.

## Yang nggak bisa / nggak dikerjain
- **Font kartu pembuka/penutup** pakai Segoe UI Black (font Windows), bukan Montserrat Black kayak di video. Montserrat cuma dimuat online pas render Remotion dan nggak ada di laptop, sementara bikin kartu di Remotion butuh daftarin komposisi baru di `Root.tsx`, padahal file lama nggak boleh diubah. Bentuknya mirip.
- **Adegan nggak digambar ulang buat layar lebar.** Set 3D-nya didesain vertikal, jadi kiri-kanan diisi blur, bukan adegan baru.
- **`CATATAN.md` dan `MEMORI-PROYEK.md` di root proyek nggak diupdate**, karena aturan tugas ini nggak boleh ngubah file yang udah ada. Catatan ini gantinya.
- Nggak ada kredit berbayar yang dipakai.

## Cara bikin ulang
```
bash script/01-render-sumber.sh     # render sumber Part 1–7 ke kerja/ (skip yang udah ada)
python script/02-gabung.py          # potong, atur audio, bikin horizontal, gabung
```
Klip antara (`kerja/epNN-h.mp4`, `kartu-*.mp4`) di-skip kalau udah ada. Hapus dulu kalau potongannya diubah. Timeline lengkap ada di `kerja/timeline.json`. Folder `kerja/` (±1,5 GB) boleh dihapus kalau film udah final.
