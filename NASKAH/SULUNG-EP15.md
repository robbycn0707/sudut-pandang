# SULUNG · Part 15 — "Bang, udah cukup sampai sini aja"

**Draf v3 · 10 Desember 2026: pola recut audit 10 Des** (±45–50 dtk, frame 1 teks besar + gerakan, kalimat pertama ≤8 kata, sudut anak sulung, loop ke frame 1, 2 versi hook). Versi 90 dtk (v2) dan 45 dtk (v1) ada di riwayat git.
Diolah dari `BAHAN-CERITA/03-SULUNG-BABAK-2-DIA.txt` + narasi buatan lu (`BAHAN-CERITA/SULUNG-BABAK2-DIA-narasi-v2-emosional.md`) + naskah v2.
Skill: short-form-video-script + hook-writer + storytelling-and-narrative.

| | |
|---|---|
| **Durasi** | ±42 detik (87 kata, hitungan ±2,3 kata/dtk + jeda). Final ngikut audio |
| **Versi narasi** | A |
| **Fungsi** | Usaha memperbaiki, putus-nyambung, perpisahan di hari wisuda. Bayar janji Part 11 |
| **Emosi** | Capek → terima → perpisahan tenang tapi nyesek |
| **Warna** | Hitam-putih, sesekali warna balik pas baikan; wisuda langit pucat |
| **Visual** | Dunia 2D vektor (`VIDEO/src/dua/`). "Dia" **nggak pernah kelihatan wajahnya**. Mantan cuma siluet. |
| **Penanda waktu** | *sampai hari wisuda* |
| **Sumber bahan** | D16, D17 |
| **Script suara** | `ELEVENLABS/EP15-ELEVENLABS.md` |

## 1. Dua versi hook

| | Hook A ← rekomendasi | Hook B |
|---|---|---|
| Kalimat pertama | "Bang, udah cukup sampai sini aja." (6 kata) | "Wisuda anak pertama. Harusnya hari paling bahagia." (7 kata) |
| Teks layar frame 1 | **"BANG, UDAH CUKUP SAMPAI SINI AJA."** | **WISUDA ANAK PERTAMA. HARUSNYA HARI PALING BAHAGIA.** |
| Gerakan frame 1 | Topi toga dilempar ke atas di kerumunan, satu topi jatuh pelan ke depan kamera, tulisan tangan muncul | Kerumunan wisuda gerak cepat, confetti, kamera muter ke gua yang diem di tengah |
| Mekanisme | Kalimat asli dia + celah ("siapa? kenapa?") | Identitas + kontras ("harusnya"?) |

**Rekomendasi: Hook A.** Kalimat asli dia, paling kuat di babak ini. Hook B (sudut anak sulung) disimpen buat tes kedua.

## 2. Tabel beat (versi Hook A)

| Detik | Visual | Teks layar | VO | Suara |
|---|---|---|---|---|
| 0.0–2.6 | **Frame 1:** topi toga dilempar, satu jatuh pelan ke depan kamera, tulisan tangan muncul | **"BANG, UDAH CUKUP SAMPAI SINI AJA."** | "Bang... udah cukup sampai sini aja." | Keramaian wisuda teredam |
| 2.8–5.9 | Gua pakai toga di tengah kerumunan siluet, dia (dari belakang) di depan gua | **DI HARI WISUDA GUA.** | [USULAN] "Itu kalimat dia. Di hari wisuda gua." | Keramaian |
| 6.1–9.1 | Kerumunan foto-foto, bunga, sorakan; cuma gua yang diem | **HARUSNYA HARI PALING BAHAGIA.** | [USULAN] "Wisuda anak pertama. Harusnya hari paling bahagia." | Sorakan jauh |
| 9.3–14.5 | Kilas: gua & dia duduk sebelahan di bangku, celah kecil di tengah nggak ketutup | **DIMAAFIN ≠ BALIK KAYAK DULU.** | "Dia udah maafin gua. Tapi dimaafin itu beda sama balik kayak dulu." | Piano pelan |
| 14.7–19.1 | Gelembung chat merah "inget lagi", warna balik sebentar lalu luntur | **LEBIH SENSITIF. LEBIH POSESIF.** | "Tiap dia keinget, dia marah lagi. Lebih sensitif. Lebih posesif." | Musik putus-putus |
| 19.3–23.2 | Gua nunduk, tangan di dada | **ITU LUKA YANG GUA BIKIN SENDIRI.** | [USULAN] "Dan gua terima. Itu luka yang gua bikin sendiri." | — |
| 23.4–26.0 | Montase cepat: BLOKIR, layar kosong, chat balik, gelembung retak | **PUTUS. DIBLOK. BAIKAN. PUTUS LAGI.** | "Putus. Diblok. Baikan. Keinget. Putus lagi." | Ting, hapus, ting, hapus |
| 26.2–27.5 | Kalender lewat cepat sampai muncul topi toga | — | "Sampai hari wisuda." | Kertas |
| 27.7–28.9 | Balik ke wisuda: dia berdiri di depan gua | — | (jeda) | Keramaian menjauh |
| 29.1–34.3 | Tulisan tangan pelan. Dia balik badan, jalan menjauh sampai hilang | **"BUAT MENUHIN JANJI AKU KE MAMA ABANG."** | "Aku nemenin abang sampai wisuda... buat menuhin janji aku ke Mama abang." | Satu nada piano |
| 34.5–36.2 | Gua sendirian, kerumunan gerak cepat di sekeliling, gua diem | — | "Abis itu dia pergi." | Keramaian teredam |
| 36.4–39.4 | Close gua, toga | **DIA NEPATIN JANJINYA. GUA YANG NGGAK.** | [USULAN] "Dia nepatin janjinya. Gua yang nggak." | Senyap |
| 39.6–41.7 | **Loop:** topi toga dilempar lagi kayak frame 1 | **...DAN GUA BELUM SELESAI CERITA.** | "...dan gua belum selesai cerita." | Keramaian masuk lagi |

**Tes tanpa suara:** baca kolom teks layar dari atas ke bawah, ceritanya harus tetap kebaca.
**Ajakan komen:** nggak diucapin (hemat ±5 dtk), pindah ke pin komen.

## 3. Musik & efek suara (versi Shorts)

Ikutin standar Part 10: rekaman asli dari folder `SOUND/` (nggak ada efek sintesis), musik ±−37 dB, efek suara −40 dB. Musik mati di jeda panjang sebelum kalimat paling berat. Versi TikTok/Reels tanpa musik.

## 4. Upload

**Judul YouTube ("Part" di akhir):**
1. `"Bang, Udah Cukup Sampai Sini Aja" | SULUNG Part 15` ← pasangan Hook A
2. `Wisuda Anak Pertama. Harusnya Hari Paling Bahagia. | SULUNG Part 15` ← pasangan Hook B

**Caption TikTok/Reels:**
> wisuda anak pertama. harusnya hari paling bahagia.
> terus dia dateng: "bang, udah cukup sampai sini aja."
> dia nemenin gua sampai wisuda buat nepatin janjinya ke mama gua.
> dia nepatin janjinya. gua yang nggak.
> (sulung, part 15)
>
> #anakpertama #anaksulung #wisuda #sulung #fyp

**Komen pertama, langsung di-pin:** `Menurut lu, dimaafin itu bisa balik kayak dulu nggak? 👇`

## 5. Yang perlu lu cek

**[USULAN] = kalimat tambahan gua** (perasaan/tafsiran atau sudut anak sulung, bukan kejadian baru). Coret yang bukan suara lu:
- "Itu kalimat dia. Di hari wisuda gua."
- "Wisuda anak pertama. Harusnya hari paling bahagia."
- "Dan gua terima. Itu luka yang gua bikin sendiri."
- "Dia nepatin janjinya. Gua yang nggak."

**[TANYA] (opsional):**
- Ayah & Mama dateng ke wisuda lu? Kalau iya, satu detik mereka di kerumunan (tanpa wajah jelas) bisa bikin baris "wisuda anak pertama" makin kena. Belum gua gambar karena nggak ada di bahan.

- Kalimat dia diambil persis dari D17, cuma dirapihin dikit buat diucapin ("nemanin" → "nemenin", "abg" → "abang").
- **Mama disebut** di kalimat dia. Mama lu mungkin nonton. Oke?
- Medali wisuda nggak digambar, biar tetap muncul pertama di Part 19.
