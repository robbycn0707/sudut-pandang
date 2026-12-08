# SULUNG · Part 15 — "Dimaafin itu beda sama balik kayak dulu"

**Draf v1 · 7 Desember 2026.** Diolah dari `BAHAN-CERITA/SULUNG-BABAK2-DIA-narasi-v2-emosional.md` (narasi buatan lu) + jawaban D2–D23 di `BAHAN-CERITA/03-SULUNG-BABAK-2-DIA.txt`. Pola Ep 7 v2: bisa ditonton berdiri sendiri, hook frame 1, tanpa kartu judul layar penuh (tag kecil pojok), ajakan komen di beat paling relate, "Part N" di ujung judul, loop ke frame 1.
Skill: short-form-video-script + storytelling-and-narrative.

| | |
|---|---|
| **Durasi** | ±45 detik |
| **Versi narasi** | A |
| **Fungsi** | Usaha memperbaiki, putus-nyambung, sampai perpisahan di hari wisuda. Bayar janji Ep 11 |
| **Emosi** | Berjuang → capek → terima → perpisahan yang tenang tapi nyesek |
| **Warna** | Hitam-putih, sesekali warna balik sebentar pas baikan lalu luntur lagi; wisuda: langit siang pucat, satu warna emas tipis (toga/medali) |
| **Visual** | Dunia 2D vektor (style 2, `VIDEO/src/dua/Dunia2D.tsx`). "Dia" **nggak pernah kelihatan wajahnya**: siluet, dari belakang, ketutup cahaya, atau dipotong frame. |
| **Penanda waktu** | *sampai hari wisuda* |
| **Sumber bahan** | D16, D17, D20 |
| **Script suara** | `ELEVENLABS/EP15-ELEVENLABS.md` |

## 1. Tiga versi hook

| # | Mekanisme | Teks layar (frame 1) | Narasi | Visual 0–2 dtk |
|---|---|---|---|---|
| **A (dipakai)** | Pengakuan | **DIA MAAFIN GUA. TAPI DIMAAFIN ITU BEDA SAMA BALIK KAYAK DULU.** | "Dia maafin gua. Tapi dimaafin itu beda sama balik kayak dulu." | Dua siluet duduk sebelahan, jarak kecil yang nggak ketutup |
| **B** | Momen | **HARI WISUDA GUA. DIA DATENG.** | "Sampai hari wisuda gua. Dia dateng." | Toga, langit pucat |
| **C** | Pertanyaan | **PERNAH NGEJALANIN HUBUNGAN PUTUS NYAMBUNG?** | "Pernah ngejalanin hubungan putus nyambung?" | Gelembung chat muncul-hilang |

## 2. Naskah

| Detik | Visual | Teks layar | Narasi | Suara |
|---|---|---|---|---|
| 0–3 | Hitam-putih. Gua & dia duduk sebelahan di bangku, celah kecil di antara kita nggak pernah ketutup | **DIMAAFIN ITU BEDA SAMA BALIK KAYAK DULU.** | "Dia maafin gua. Tapi dimaafin itu beda sama balik kayak dulu." | Piano pelan |
| 3–9 | Montase: gua ngetik panjang, nunggu di depan kos dia (dari jauh), kalender lewat. Akhirnya pintu kebuka dikit | **GUA JELASIN. GUA NUNGGU. GUA NGGAK NYERAH.** | "Gua jelasin. Gua nunggu. Gua nggak nyerah. Sampai dia ngasih kesempatan lagi." | Ketikan, hujan tipis |
| 9–15 | Momen baikan berwarna sebentar, lalu luntur lagi tiap dia keinget (gelembung chat merah "inget lagi") | **LEBIH SENSITIF. LEBIH POSESIF.** | "Tapi tiap dia keinget, dia marah lagi. Lebih sensitif. Lebih posesif." | Musik putus-putus |
| 15–20 | Gua nerima, nunduk pelan, tangan di dada | **DAN GUA TERIMA.** | "Dan gua terima." + [USULAN] "Itu luka yang gua bikin sendiri." | — |
| 20–24 | Montase cepat: tombol BLOKIR, layar kosong, chat balik, wajah gua senyum, gelembung retak, layar kosong lagi | **PUTUS. DIBLOK. BAIKAN. KEINGET. PUTUS LAGI.** | "Putus. Diblok. Baikan. Keinget. Putus lagi." | Ting, hapus, ting, hapus |
| 24–28 | Gua nengok ke kamera, capek. Pil komentar | **PERNAH NGEJALANIN HUBUNGAN PUTUS NYAMBUNG?** | "Pernah ngejalanin hubungan putus nyambung? Cerita di komen." | Musik turun |
| 28–32 | Hari wisuda. Gua pakai toga, kerumunan siluet. Dia dateng (dari belakang, bawa sesuatu kecil) | **HARI WISUDA GUA. DIA DATENG.** | "Sampai hari wisuda gua. Dia dateng." | Keramaian samar, musik berhenti |
| 32–37 | Dia berdiri di depan gua (gua kelihatan, dia dari belakang). Tulisan tangan muncul pelan | **"BANG, UDAH CUKUP SAMPAI SINI AJA."** | "'Bang, udah cukup sampai sini aja.'" | Senyap |
| 37–41 | Tulisan tangan lanjut. Dia balik badan, jalan menjauh pelan di kerumunan | **"AKU NEMENIN ABANG SAMPAI WISUDA... BUAT MENUHIN JANJI AKU KE MAMA ABANG."** | "'Aku nemenin abang sampai wisuda... buat menuhin janji aku ke Mama abang.'" | Satu nada piano |
| 41–43 | Gua sendirian di kerumunan, toga, warna emas tipis di medali | **DIA NEPATIN JANJINYA. GUA YANG NGGAK.** | [USULAN] (pelan) "Dia nepatin janjinya. Gua yang nggak." | Senyap |
| 43–45 | Balik ke frame pertama (loop) | **...DAN GUA BELUM SELESAI CERITA.** | "...dan gua belum selesai cerita." | Senyap, loop |

**Tes tanpa suara:** baca kolom teks layar dari atas ke bawah, ceritanya harus tetap kebaca.

## 3. Musik & efek suara (versi Shorts)

Piano pelan di awal, putus-putus di bagian putus-nyambung, **mati** begitu dia dateng di wisuda, satu nada piano di kalimat terakhirnya.
Musik ±−31 dB, efek suara standar −40 dB. Versi TikTok/Reels tanpa musik.

## 4. Upload

**Judul YouTube ("Part" di ujung):**
1. `"Bang, Udah Cukup Sampai Sini Aja" | SULUNG Part 15` (rekomendasi)
2. `Dia Nemenin Gua Sampai Wisuda, Buat Nepatin Janjinya | SULUNG Part 15`

**Caption TikTok/Reels:**
> dia maafin gua. tapi dimaafin itu beda sama balik kayak dulu.
> putus. diblok. baikan. keinget. putus lagi.
> di hari wisuda dia dateng: "bang, udah cukup sampai sini aja."
> dia nepatin janjinya. gua yang nggak.
> (sulung, part 15)
>
> #sulung #wisuda #putusnyambung #pov #fyp

**Komen pertama, langsung di-pin:** `Menurut lu, dimaafin itu bisa balik kayak dulu nggak? 👇`

## 5. Yang perlu lu cek

- Kalimat dia diambil persis dari D17, cuma dirapihin dikit buat diucapin ("nemanin" → "nemenin", "abg" → "abang").
- **Mama disebut** di kalimat dia ("janji aku ke Mama abang"). Mama lu mungkin nonton. Oke?
- Medali wisuda (benda simbol) muncul tipis di sini. Di kerangka v3, medali baru "muncul pertama" di Ep 19. Kalau mau dijaga, medalinya gua hapus dari adegan ini.
- **[USULAN]** "Itu luka yang gua bikin sendiri." dan "Dia nepatin janjinya. Gua yang nggak." (◆). Yang kedua bayar janji di Ep 11.
