# Memori Proyek: Seri Animasi POV Doodle (Akun Faceless)

> Rangkuman semua keputusan dari sesi Claude Code tanggal 27 November 2026.
> Dibaca otomatis oleh Claude Code lewat `CLAUDE.md` di folder yang sama.

---

## 1. Ringkasan proyek

Seri video animasi **POV doodle** yang emosional. Isinya cara pandang, motivasi, refleksi, dan cerita hidup user:
- **Anak pertama dari 5 bersaudara, laki-laki semua**
- **Pertama kali merantau ke Jakarta**
- **Kisah cinta yang kompleks**: manis semanis-manisnya, pahit sepahit-pahitnya

Terinspirasi nuansa channel "Hypothetically" (narasi POV, doodle, lucu tapi menyentuh), tapi **karakter dan tampilannya original milik user, bukan jiplakan**.

Dipublikasikan di **akun baru @sudutpandang**. Selain cerita hidup (seri SULUNG), akun ini juga berisi motivasi, refleksi, renungan, dan cara pandang, disampaikan lewat persona "abang". Detail di bagian 6.

Tujuan utama: penonton **merasa terikat secara emosional** ("ini gua banget") dan terus nungguin episode berikutnya.

---

## 2. Keputusan yang sudah dikunci

| Hal | Keputusan |
|---|---|
| Platform | TikTok, Instagram Reels, YouTube Shorts |
| Format | Vertikal **9:16, 1080×1920, 30fps, MP4 (H.264)** |
| Durasi | **Mulai 10 Des 2026: ±45–50 detik (maks 60)** per episode, setelah audit 10 Des nunjukin Part 10 (1:35) paling jeblok (YT 36,6% tetap nonton, TikTok full-watch 1,5%). Keputusan ±90 dtk (9 Des) dibatalin. Gaya tetap curhat. Tetap dibikin seri |
| Biaya | **100% gratis.** Tanpa Creative Claw dan Higgsfield (keduanya pakai kredit) |
| Gaya | **Doodle yang "naik kelas"**, bukan anime. User sempat tanya soal anime, tapi doodle dipertahankan (alasannya di bagian 9) |
| Visual | Digambar pakai **kode SVG**, dianimasikan dengan **Remotion**, di-render di laptop user |
| Bahasa | Indonesia santai (gua/lu) |
| Musik | Render 2 versi: **dengan musik** (buat Shorts) dan **tanpa musik**, cuma narasi + efek suara (buat TikTok/Reels, biar user pasang lagu trending dari aplikasi) |

---

## 3. Toolchain gratis

| Kebutuhan | Alat |
|---|---|
| Karakter dan scene | SVG yang ditulis pakai kode (opsional: rough.js buat garis coretan tangan) |
| Animasi dan render | Remotion (skill `remotion` tersedia di Claude Code) |
| Narasi | **Disarankan: user rekam suara sendiri** (ruangan sepi, ngomong pelan kayak cerita ke satu orang, rekam per paragraf). Cadangan: **Edge TTS** suara `id-ID-ArdiNeural` |
| Subtitle | Whisper lokal lewat Remotion (`remotion-captions`) |
| Musik | YouTube Audio Library, Pixabay Music (bebas royalti) |
| Efek suara | Pixabay SFX, Freesound (pilih yang lisensi CC0) |

**Perangkat user:**

| | Perangkat 1 (laptop lama) | Perangkat 2 (Acer Nitro AN515-58), **perangkat kerja utama** |
|---|---|---|
| CPU | — | Intel Core i5-12500H (12 core, 16 thread) |
| GPU | Intel UHD Graphics 620 (tanpa GPU khusus) | NVIDIA GeForce RTX 3050 Laptop **4 GB VRAM** + Intel Iris Xe |
| RAM | 8 GB | 16 GB |
| Penyimpanan | — | SSD NVMe Samsung 512 GB. **C: sisa ±5 GB dari 175 GB**, D: sisa ±156 GB dari 300 GB |
| OS | Windows 11 | Windows 11 Home (build 22631) |
| Tools | Belum dicek | **Node.js v26.13.1, npm 11.20.0, Python 3.12.10, ffmpeg 9.1** (dicek 27 Nov 2026) |

Catatan perangkat 2:
- Kuat buat render Remotion (CPU 16 thread). Proyek Remotion dan hasil render taruh di **drive D**, karena C hampir penuh. Kalau perlu, pindahin cache npm ke D (`npm config set cache D:\npm-cache`).
- Whisper lokal buat subtitle bisa jalan pakai GPU RTX 3050.
- Stable Diffusion lokal secara teknis bisa jalan (model SD 1.5, pelan, VRAM 4 GB pas-pasan), tapi **keputusan gaya tetap doodle SVG** (alasannya di bagian 9). Perangkat 1 nggak bisa jalanin SD sama sekali.

---

## 4. Panduan emosi (berlaku di semua episode)

### Naskah
- **Detail spesifik ngalahin kalimat umum.** Contoh: jangan cuma "gua kangen rumah", tapi "gua kangen suara ribut 4 adik gua rebutan remote jam 7 malam".
- Kalimat pendek, monolog batin, gua/lu. Kayak curhat, bukan ngasih motivasi.
- **Lucu dulu, baru dihantam.** Penonton ketawa kecil, terus satu kalimat bikin diam.
- Tanpa ceramah. Refleksi berupa kesadaran pribadi ("ternyata..."), bukan nasihat ("kalian harus...").
- Setiap episode ditutup satu kalimat yang nempel (bikin orang screenshot atau komen "ini gua banget").
- Hook di 1–2 detik pertama, tanpa intro.

### Warna sebagai alat cerita
Dasar: **kertas krem hangat `#F4ECDD`** (bukan putih bersih), garis tinta arang `#2B2622`.

| Babak | Palet | Rasanya |
|---|---|---|
| Rumah / anak pertama | Kuning dan oranye hangat | Nostalgia, ramai |
| Jakarta | Abu-abu, biru dingin, pudar | Asing, sepi |
| Cinta yang manis | Peach, pink, efek bersinar | Hangat, ringan |
| Cinta yang pahit | **Warna luntur pelan-pelan jadi hitam-putih**, tinggal satu aksen merah | Hampa |
| Refleksi | Keemasan, seperti cahaya sore | Damai, ikhlas |

### Efek visual
- Garis yang sedikit bergetar ("line boil", 8–12 kali per detik) biar terasa buatan tangan, **cuma buat latar/benda. Karakter "Gua" statis** (lihat bagian 5)
- Tekstur butiran kertas, vignette tipis pas momen emosional
- Zoom pelan ke wajah di kalimat paling berat
- Gambar berhenti total 1–2 detik sebelum kalimat yang paling menghantam
- Motif: kenangan terhapus seperti bekas penghapus, hati retak digambar garis demi garis, gelembung chat "sedang mengetik..." yang hilang tanpa balasan, hujan doodle, lampu kota Jakarta yang buram
- Nuansa ala anime boleh dipinjam tanpa ganti gaya: cahaya senja dramatis, kilau air mata, angin di rambut, daun beterbangan, langit sore yang megah di scene refleksi

### Efek suara
- Suara pensil menggores tiap gambar muncul (jadi ciri khas channel)
- Suasana sekitar: keramaian rumah, motor dan klakson Jakarta, pengumuman KRL, kipas angin kos
- Notifikasi chat, detak jantung, napas
- **Senyap mendadak** tepat sebelum kalimat inti (senjata paling kuat)

### Musik latar
Piano, gitar akustik, atau lo-fi lembut. Musik ikut alur: pelan di awal, naik di momen manis, hilang di momen pahit, kembali pelan di refleksi.

### Biar penonton nempel ke seri
- Satu **benda simbol** yang muncul berulang dari episode ke episode (misalnya jaket dari bapak, kunci kos pertama, atau gantungan kunci dari dia). Belum dipilih, tunggu cerita dari user.
- Kalimat pembuka yang selalu sama di tiap episode
- Penutup berupa pertanyaan yang bikin orang curhat di kolom komentar

### Aturan teknis layar vertikal
- Tulisan dan wajah karakter jauh dari **20% bagian bawah** (caption dan tombol) dan **sisi kanan** (tombol like dan comment)
- Subtitle besar di tengah agak ke atas
- Akhir video nyambung ke part berikutnya, atau melingkar balik ke awal biar ditonton ulang

---

## 5. Karakter final ("Gua")

**File:** `KARAKTER/lembar-karakter.html` (buka di browser). Semua kode SVG karakter ada di situ dan dipakai ulang di semua scene.
**Foto referensi user:** `KARAKTER/*.jpeg` (3 foto). Foto cuma dipakai sebagai referensi lokal, nggak pernah diunggah ke layanan mana pun.

### Tampilan
- **Wajah tegas dan berwibawa:** rahang kotak, dagu jelas, tulang pipi diberi bayangan, alis tebal dan lurus, kumis tipis, senyum tipis yang miring sedikit (percaya diri)
- **Kulit:** putih (gradasi `#FDEDE0` → `#F6DAC6` → `#E7BFA4`, bayangan `#C9937A`). Sebelum 27 Nov 2026 sawo matang terang (`#F3CDAA` → `#CC976F`), diganti atas permintaan user
- **Rambut:** side taper, samping dan belakang tipis (fade), atas rapi disisir ke samping, belahan di kiri
- **Topi baseball krem** (`#E4D3B6` → `#BFA783`), dengan jahitan, kilau, dan bayangan di dahi. Ada tombol buat dilepas.
- **Kacamata hitam** model wayfarer dengan pantulan di lensa. Ada tombol ganti ke kacamata bening (mata kelihatan).
- **Kaos hitam boxy:** bahu turun, potongan lebar
- **Kalung:** rantai perak dengan liontin plat kecil
- **Jeans biru longgar:** jahitan oranye, efek pudar di paha, tumpukan lipatan di ujung bawah
- **Sneakers putih**, jam tangan di tangan kiri, gelang perak di tangan kanan
- Pose default: berdiri tegak, kedua tangan masuk saku jeans
- Warna identitas: **hitam, biru jeans, perak, dan krem (topi)**

### Teknik gambar
- Sumber cahaya dari **kiri atas**: bayangan hangat (`#A86F4B`) plus arsiran tipis di sisi kanan wajah, leher, dan sisi baju
- Gradasi di semua isian (kulit, rambut, kaos, jeans, topi, sepatu)
- Highlight: kilau rambut/topi, pantulan lensa, kilau hidung dan pipi
- Tekstur krayon halus (filter SVG yang cuma menggelapkan, biar kain gelap nggak kelihatan kotor)
- Line boil: 3 filter `feDisplacementMap` dengan seed berbeda, gantian tiap 110 ms
- **Keputusan user (27 Nov 2026): karakter dibikin statis.** Nggak ada line boil (garis bergetar) dan nggak ada gerakan napas/goyang kecil di karakter. Garisnya tetap coretan tangan tapi diam (filter tetap `b0`, sama kayak mode "Coretan tangan (diam)" di lembar karakter). Di kode Remotion pakai `GUA_FILTER`, jangan `boilFilter`. Latar boleh tetap bergetar.
  - "Statis" cuma berarti nggak ada getaran/goyang otomatis. **Animasi yang disengaja tetap dimau user**: kedip, gerak mulut (lip-sync ke narasi), ganti ekspresi, dan gerak tubuh (kepala, tangan, jalan). Belum dibikin. Butuh karakter dipecah jadi bagian-bagian yang bisa digerakkan (rig).
- viewBox: seluruh badan `0 0 240 470`, setengah badan (ekspresi) `0 0 200 220`

### Ekspresi yang udah ada
| Ekspresi | Cara emosinya kebaca waktu pakai kacamata hitam |
|---|---|
| Senyum tipis (default) | Kilau bintang di lensa |
| Ketawa | Mulut terbuka lebar, kacamata sedikit naik, tulisan "ha ha" |
| Sedih | Alis turun ke dalam, air mata keluar dari bawah lensa |
| Bengong | Kacamata melorot, mata kecil kelihatan di atas lensa, titik-titik "..." |
| Jatuh cinta | Hati merah di dalam lensa, pipi merah, hati melayang |
| Patah hati | Warna luntur jadi hitam-putih, hujan, cuma hati retak yang tetap merah |

### Riwayat revisi (biar nggak balik ke yang udah ditolak)
1. v1: kacamata bening tebal, rambut berantakan, outfit serba hitam, tas selempang cokelat
2. v2: outfit santai (kaos putih), kulit dicerahin, rambut taper. Gambar kaos Slam Dunk diganti doodle bola basket karena masalah hak cipta.
3. v3: user minta lebih detail. Ditambah gradasi, bayangan, highlight, tekstur.
4. v4: wajah tegas, side taper rapi, kacamata hitam, kaos hitam boxy, jeans, kalung. Tas selempang dihapus.
5. **Final:** v4 + topi krem
6. **27 Nov 2026:** kulit dicerahin jadi putih, ditambah versi remaja dan opsi tanpa kacamata

### Karakter tambahan (belum dibikin)
4 adik laki-laki. Data dari `BAHAN-CERITA/01-BAHAN-DASAR.txt` (nama asli **[JANGAN DIPOSTING]**, nama samaran belum ada):
| Adik | Umur/fase (per Nov 2026) | Fisik | Sifat |
|---|---|---|---|
| Ke-2 | Baru lulus SMK, udah kerja | Setinggi "gua", lebih atletis, kulit putih | Temperamen, nakal, petarung, jago bela diri, hormat dan kagum sama abang |
| Ke-3 | Tahun depan lulus SMP | Sebahu "gua", kulit putih | Lagi masa pemberontakan, pelawan, maunya senang doang, suka bergaya, susah ngerti hidup susah |
| Ke-4 | Baru masuk SMP, **kembar** (kakaknya) | Hampir setinggi adik ke-3 | Hormat dan kagum sama abang, penyabar, haus belajar hal baru |
| Ke-5 (bungsu) | Baru masuk SMP, **kembar** (adiknya) | Hampir setinggi adik ke-3 | Hormat dan kagum sama abang, nggak sabaran, haus belajar hal baru |

---

## 6. Kerangka seri

User memutuskan bikin **akun baru** (27 Nov 2026). Kerangka lengkap ada di **`SERI/KERANGKA-SERI.md`** (**draf v3, real-time**, disetujui arahnya 27 Nov 2026). Poin "Seri SULUNG" di bawah ini sebagian udah diganti v3, jadi kalau beda, ikutin v3.

**Ringkasan v3:**
- Urutan: **Rumah (Ep 1–7) → Dia (Ep 8–16, sebelum merantau) → Berangkat (Ep 17–23: bangkit, skripsi, wisuda + medali, keputusan, malam terakhir, berangkat Agustus 2026) → Jakarta (Ep 24–∞, real-time)**. Tiga babak pertama kilas balik, Jakarta jalan terus tanpa tanggal tamat.
- Jakarta dibagi dua: Bagian A ngejar ketinggalan Agustus 2026 sampai "hari ini", Bagian B jalan bareng hidup user lewat jurnal mingguan. Ada episode "Surat" (buat gua yang dulu, adik-adik, Ayah, Mama, dia) yang waktunya ditentuin user.
- Tiga tampilan karakter: **gua kecil/remaja** (tanpa topi, tanpa kacamata) di Rumah, **gua yang dulu** (kacamata bening mulai pas skripsi) di Dia dan Berangkat, **gua yang sekarang** (topi + kacamata hitam) sebagai narator dan di Jakarta. Perlu ditambah opsi tanpa kacamata dan versi lebih muda di lembar karakter.
- Medali wisuda muncul pertama di Ep 19, lalu ada di tiap episode Jakarta. Di Jakarta yang warnanya dingin, medali emas jadi satu-satunya aksen hangat, dan warnanya pelan-pelan nyebar.
- Penanda waktu di pojok tiap adegan ("dulu, di rumah", "masa kuliah", "Agustus 2026", "Jakarta, minggu ini").
- Trailer Ep 0 dan bio udah ditulis ulang di v3. Bio: "Sudut pandang seorang abang. Anak pertama dari 5 cowok, baru merantau, pernah kalah sama cinta. Ceritanya masih jalan."
- Template SULUNG di `BAHAN-CERITA/` udah diganti: `02-...RUMAH`, `03-...DIA`, `04-...BERANGKAT`, `05-...JAKARTA` (bagian A + jurnal mingguan + surat). PDF panduan udah dicetak ulang (versi 2).

**Keputusan final soal akun:**
- **Nama akun: @sudutpandang**, sama di TikTok, Instagram, dan YouTube. Ketersediaannya belum dicek. Cadangan berurutan: @sudutpandang.id → @sudutpandang_ → @sudutpandangabang. Pilihan sebelumnya (@catatansulung, @sudutpandangabang, @sudutpandangsulung) nggak dipakai sebagai nama utama.
- **Isi akun lebih luas dari cerita hidup:** cerita, motivasi, refleksi, renungan, dan cara pandang soal berbagai hal
- **Persona: "abang"**: hangat, jujur, nggak menggurui. Motivasi selalu berangkat dari pengalaman user sendiri, bukan kutipan umum.
- **Seri di dalam akun:** SULUNG (cerita hidup, berurutan), Kata Abang (motivasi), Sudut Pandang (cara pandang per topik), Renungan (refleksi malam), POV (situasi relatable). Sesekali: jawab komentar dan di balik layar.
- **Bio (draf):** "Sudut pandang seorang abang. Anak pertama dari 5 cowok, perantau, pernah kalah sama cinta. Cerita dan renungan dari yang gua alamin sendiri."
- **Ritme:** 3 episode SULUNG + 2–3 video seri lain per minggu

**Seri SULUNG (cerita hidup):**
- **4 babak, ±34 episode + trailer (Ep 0):** Rumah (Ep 1–8) → Jakarta (Ep 9–16) → Dia (Ep 17–26) → Gua yang Sekarang (Ep 27–34, finale loop ke Ep 1)
- **Dua versi karakter:** "gua yang dulu" (tanpa topi, kacamata bening) di adegan masa lalu, "gua yang sekarang" (topi + kacamata hitam) sebagai narator. Arti topi dan kacamata hitam belum dikonfirmasi user, jadi jangan dikarang.
- Ciri tetap: kartu judul "SULUNG · Part N" + suara pensil setelah hook, kalimat penutup tetap dari narator
- Naskah Trailer Ep 0 dan 5 pilihan hook Ep 1 udah ada (rekomendasi hook #1: "POV: lu anak pertama dari lima bersaudara. Cowok semua.")
- Semua kejadian di episode harus dari cerita asli user. Bagian `[...]` di kerangka jangan pernah diisi karangan.

---

## 7. Status dan langkah berikutnya

**Selesai:** arah proyek, gaya, toolchain, panduan emosi, karakter final.

**Belum dikerjakan:** naskah, storyboard, suara, video episode.

**Eksperimen 2.5D (27 Nov 2026, nunggu penilaian user):** user nanya soal 3D. Claude nyaranin 2.5D (doodle SVG ditaruh di ruang 3D sebagai diorama kertas pop-up), bukan full 3D, biar karakter final tetap kepakai. Gaya resmi **belum diganti**, masih nunggu keputusan user setelah lihat contohnya.
- Proyek Remotion: `VIDEO/` (Remotion 4.0.547). Kode karakter di-port ke `VIDEO/src/karakter/gua.ts` (opsi `GUA_DULU` / `GUA_SEKARANG`) + `GuaDefs.tsx`. Pakai ini buat scene berikutnya, jangan port ulang.
- Scene contoh: `VIDEO/src/scenes/Jakarta25D.tsx`. Isinya 8 detik Jakarta malam: 9 lapisan kertas yang berdiri ala buku pop-up, KRL lewat, lampu jalan, "gua yang dulu" bengong, tulisan "Pertama kali merantau." / "Ke Jakarta.", kamera muter (paralaks), diam ±1 detik, lalu dorong ke wajah. Belum ada suara.
- Hasil: `VIDEO/out/jakarta-25d.mp4`. Render 8 detik makan **±8,5 menit** di perangkat 2, karena filter SVG (line boil + tekstur) berat. Video 60 detik bisa ±1 jam, jadi nanti perlu dioptimasi.
- Cache npm diarahkan ke `D:\npm-cache` (pakai env `npm_config_cache`).

**Panduan bahan cerita (27 Nov 2026, nunggu dicek user):** `SERI/PANDUAN-BAHAN-CERITA.pdf` (10 halaman, sumbernya `SERI/panduan-bahan-cerita.html`, dicetak ke PDF pakai Edge headless karena PyPI nggak bisa diakses). Isinya: cara ngirim cerita, bahan dasar (profil, keluarga, batasan persona, keputusan yang masih kebuka), lalu per seri: struktur video, daftar cek yang perlu diceritain, pancingan ide, dan templat kirim. SULUNG pakai "5 pertanyaan per kejadian" + daftar per babak. Urutan kirim yang disaranin: bahan dasar → SULUNG Babak 1 → 3 Kata Abang + 3 POV → 2 Sudut Pandang + 2 Renungan → Babak 2 → Babak 3–4. Kalau direvisi, edit HTML-nya lalu cetak ulang.

**Template isian (27 Nov 2026):** `BAHAN-CERITA/` berisi file .txt yang diisi user langsung di Notepad: `00-BACA-DULU`, `01-BAHAN-DASAR`, `02`–`05` SULUNG Babak 1–4, `06-KATA-ABANG`, `07-SUDUT-PANDANG`, `08-RENUNGAN`, `09-POV`. Tiap file punya baris `STATUS: belum / sebagian / selesai` dan jawaban ditulis di bawah `Jawab:`. Alur: user ngisi → bilang di chat → Claude baca file sendiri → tanya balik → naskah + storyboard disimpan di `NASKAH/` → user setujui. PDF panduan tetap jadi bacaan pendamping.

**Naskah SULUNG Ep 1–4 draf v1 (27 Nov 2026, nunggu dicek user):** `NASKAH/SULUNG-EP01.md` s/d `EP04.md` + `00-CARA-BACA-NASKAH.md`. Dari bahan dasar + R1–R10. Format beat: detik / visual / teks layar / narasi / suara, plus 3 pilihan hook, caption, pertanyaan komentar, dan daftar [USULAN]/[TANYA]. Hook terpilih: Ep1 "POV: anak pertama dari 5 bersaudara", Ep2 "5 cowok disuruh ngecat rumah bareng. Harusnya.", Ep3 "Kenalin, 4 adik gua" (pengakuan "nggak deket sama satu pun" disimpen buat akhir), Ep4 "Gua baru tau umur 24... gua lahir di bengkel las Ayah". Kalimat Ayah (R10) dipasang di akhir Ep4 sebagai kalimat yang bakal balik lagi. Belum ada Ep 5–7 (R11–R15 belum diisi).

**Jawaban user 28 Nov 2026 (udah masuk naskah + script ElevenLabs):**
- User **beneran lahir di bengkel las Ayah**. Hook Ep 4 tetap.
- **Ep 3 aman tayang**, termasuk pengakuan "nggak deket sama satu pun".
- **Ngecat rumah menjelang Idul Fitri 2026.** Adegan cat di Ep 2 pakai versi dewasa + penanda waktu "menjelang Lebaran 2026". Ada [USULAN] "Itu Lebaran terakhir sebelum gua merantau." Lebaran cuma penanda waktu, bukan bahas agama.
- **Semenjak user ke Jakarta, si kembar tidur di kamar user.** Ini jadi beat baru Ep 1 (label nama di pintu dihapus, diganti nama si kembar).
- **Mama nggak punya kalimat persis.** Omelan tetap digambar sebagai coretan kusut.
- **Pas ngecat, Babang dan Dedek lempar-lemparan cat.** Jadi beat sendiri di Ep 2 (detik 38–42).
- **Jajan dari Ayah: pisang crispy.** Masuk Ep 4 ("Biasanya pisang crispy.").

**Foto profil (28 Nov 2026):** `KARAKTER/foto-profil/foto-profil.png` (1080×1080), sumbernya `foto-profil.svg`. Isinya "gua yang sekarang" setengah badan, **topi krem + kacamata bening** (ngikutin keputusan kacamata bening), senyum tipis, kulit putih, kaos hitam + kalung. Latar kertas krem, cahaya sore keemasan di belakang kepala, lingkaran coretan tipis, dua kilau kecil, butiran kertas. Udah dicek kebaca di potongan lingkaran 360px, 96px, 48px, dan mode gelap. Dipakai sama di TikTok, Instagram, YouTube. Kalau karakter berubah, render ulang pakai Edge headless: `msedge --headless=new --window-size=1080,1080 --screenshot=foto-profil.png foto-profil.svg`.

**Naskah SULUNG Ep 5–7 draf v1 (6 Des 2026, nunggu dicek user):** Babak Rumah selesai diisi user (`02-SULUNG-BABAK-1-RUMAH.txt`, STATUS selesai, R11–R15). File: `NASKAH/SULUNG-EP05.md` (Mama), `EP06.md` (Pertama kali gua harus dewasa), `EP07.md` (Hal yang nggak pernah gua bilang, penutup babak + cliffhanger ke Babak 2) + `NASKAH/ELEVENLABS/EP05`–`EP07-ELEVENLABS.md`.
- Ep 5: hook "Jam sepuluh malam. Itu batas main di rumah gua." Kalimat Mama (R12) dirapihin dikit buat diucapin: "Mama nggak mau kalian ngerasain kejamnya dunia... kayak Mama dan Ayah kalian dulu." [USULAN] Jakarta "gua malah kangen dilarang".
- Ep 6: hook "Ayah pulang bawa jajan. Pas gua dateng... tinggal bungkusnya." (callback pisang crispy Ep 4). Kata khas "udahhh... gapapa kok" dipakai. Penutup "jadi anak pertama itu bukan soal lahir duluan. Tapi soal ngalah duluan." [USULAN] "maaf ya". Kejadian "adik salah, gua yang ditegur" masih digambar umum (nunggu kejadian spesifik).
- Ep 7: hook "Ada satu hal yang nggak pernah gua bilang ke siapa-siapa." Pengakuan R14 + [USULAN] "Anak pertama itu... juga anak." Penutup: kuliah di luar kota, freelance videografer, ketemu dia (temennya klien) di lokasi syuting. **Kota kuliah: Padang** (dari R15), di naskah ditulis "luar kota" sambil nunggu user oke nyebut nama kota. "Dia" cuma siluet sampai bahan Babak 2 ada.

**Naskah SULUNG Ep 7 v2 (6 Des 2026, nunggu dicek user):** `NASKAH/SULUNG-EP07-v2.md` + `NASKAH/ELEVENLABS/EP07-v2-ELEVENLABS.md` (v1 nggak diubah). Nerapin audit 6 Des: tiap episode bisa ditonton berdiri sendiri (rekap v1 dibuang), hook frame 1 tanpa intro, **kartu judul layar penuh dihapus dari depan** (diganti tag kecil pojok "SULUNG · Part 7", nunggu oke user), "Part N" di ujung judul/caption, ±45 dtk, caption TikTok gaya curhatan, pin komentar pertanyaan, ajakan komen diucapin di beat paling relate, loop ke frame 1. Hook terpilih A: "Anak pertama itu paling jago bilang... gapapa kok." (cadangan C buat recut: "Gua anak pertama. Dan gua juga pengin dimanja."). Penutup babak "Itu rumah gua. Tempat gua belajar ngalah duluan." [USULAN] lalu "gua ketemu dia". **Pola ini dipakai buat Babak 2.**

**Video SULUNG Ep 7 draf v1 (6 Des 2026, nunggu dinilai user):**
- Narasi dari user (`BAHAN AUDIO/SULUNG - EPS 7.mp3`, 41,2 dtk, ElevenLabs **Den** dengan Eleven v4, **suara Den udah kekonfirmasi** dari halaman TTS user). Teksnya versi revisi user (hook "Anak pertama itu paling jago bilang... gapapa kok.", ada CTA "Absen di komen", ditutup "Di satu lokasi syuting... gua ketemu dia."). Naskah `SULUNG-EP07.md` udah dikasih catatan versi final.
- **Catatan user: narasi mulai ±detik 18 kekecilan** → `public/ep07/narasi.mp3` dinaikin +6 dB (16,9–26,1), +3,5 dB (26,1–32,4), +3 dB (sisanya), jadi rata ±−23 dB. Ke depan, cek kerataan volume narasi per bagian.
- **Catatan user: pas "Di satu lokasi syuting... gua ketemu dia" gua PINDAH DUNIA dari gaya style 1 (3D mainan) ke style 2** (`REFERENSI/REFERENSI style 2.mp4`: ilustrasi vektor 2D datar, langit gradasi senja/malam, gunung & hutan pinus berlapis, kabut, karakter ramping garis tipis). Implementasi: modul baru **`VIDEO/src/dua/Dunia2D.tsx`** (`Orang2D`, `Tripod2D`, `LatarSenja2D`, `Kilau2D`). Transisi = **portal cahaya bergelombang** yang melebar dari badan gua (clip-path polygon), dalamnya dunia 2D, luarnya 3D; posisi gua 3D di frame terakhir disamain sama gua 2D (x 430, kaki y 1475). **Babak 2 (Dia) lanjut di dunia 2D ini.**
- Kode: `VIDEO/src/scenes/Ep07.tsx`, `SULUNG-Ep07-Musik` / `-TanpaMusik`, **45 dtk (1350 frame)**. `V(a)`: +1 dtk judul (audio 4,05), +0,8 dtk jeda pas portal (audio 37,5). Portal 38,2→39,55 dtk video.
- Adegan: gua remaja + kertas tempel "gapapa kok" → montase (bungkus kosong, ditegur, ikut dimarahin) tiap kata khas jadi post-it → "ABSEN DI KOMEN" (gaya kolom komentar) → "Tapi sebenernya..." post-it jatuh, lampu redup → pengakuan di ruang gelap satu lampu sorot + debu + air mata → narator di kos ("juga anak") → rumah sore + keluarga, kamera mundur (dulu, di rumah) → bus (masa kuliah) → lokasi syuting 3D sore, jendela bidik REC + shutter → kamera mundur, lensa bersinar → portal → dunia 2D senja: gua (kacamata, pegang tripod) dan **dia digambar siluet cewek di depan matahari** (belum ada desain; karakter klien dihapus atas permintaan user) → gua malu, zoom pelan, warna peach, tulisan "BABAK 2 · Dia".
- Musik Shorts: Apple Pie (montase) → mati di "Tapi sebenernya" → Lifes Journey Begins (dari "Itu rumah gua") → hilang di portal → `Romantic music sound effect.mp3` di dunia 2D (−37 dB, diturunin atas permintaan user karena kegedean). SFX portal: riser metalik, magic-fairy, heavenly.
- Hasil: `VIDEO/out/SULUNG-Ep07-musik-FINAL.mp4` dan `SULUNG-Ep07-tanpa-musik-FINAL.mp4`.

**Video SULUNG Ep 6 draf v1 (6 Des 2026, nunggu dinilai user):**
- **Narasi digenerate Claude** (atas permintaan user) lewat connector ElevenLabs akun gratis user: model `eleven_v3`, suara **"Den - expressive, clear, smooth"** (voice_id `HmwgE8AfbDbaZpgAi4Bn`, cowok muda Indonesia, satu-satunya suara Indonesia cowok di akun user; **belum dikonfirmasi** sama dengan Ep 1–5: nadanya ±106 Hz vs ±118 Hz di Ep 5). Connector otomatis bikin 2 take (±1.570 karakter kepakai, sisa kuota ±3.100 per 6 Des). Connector nggak bisa download file, jadi download lewat **Chrome user** (Claude in Chrome) dari halaman Flows ElevenLabs, take 41 dtk dipilih → `BAHAN AUDIO/SULUNG - EPS 6.mp3`. Hasil generate lebih keras (−17 dB), jadi `public/ep06/narasi.mp3` diturunin 8,5 dB.
- **Keputusan user (6 Des 2026): tugas browser selalu pakai Chrome user (Claude in Chrome), bukan browser bawaan.**
- Kode: `VIDEO/src/scenes/Ep06.tsx`, `SULUNG-Ep06-Musik` / `-TanpaMusik`, **44,5 dtk (1335 frame)**. `V(a)`: +1 dtk kartu judul setelah "...tinggal bungkusnya." (audio 5,45), +0,5 dtk beku sebelum "Karena gua yang paling tua." (audio 26,9).
- Adegan: bungkus pisang crispy kosong jatuh (3D, label tekstur) → kamera naik, 4 adik (skala 0,74) ngunyah + remah, gua remaja (tinggi 0,9) baru dateng, bengong → judul → tangan-tangan rebutan bungkus (2D) + stempel "4 ADIK"/"4 MULUT" → gua kecil di pintu belakang + "1 ABANG" → close gua: tangan setengah naik (protes) lalu turun, senyum, tulisan tangan "Udahhh... gapapa kok." → gua sendirian, warna redup → vas pecah, adik kabur, Ayah & Mama masuk, stempel "GUA?" → dari belakang Ayah & Mama, gua nunduk + omelan → beku: semua abu kecuali gua, zoom → 4 adik ngintip dari pintu kamar, tulisan tangan "maaf ya..." → sore depan rumah, adik muncul satu-satu di belakang gua → narator + 4 adik → bungkus kosong lagi (loop).
- Musik Shorts: maksymmalko comedy (mati di "Itu baru soal makanan") → sepi pas ditegur → **Artlist – The Princess Quest strings D mayor** (10 dtk) dari "Dari situ gua sadar".
- Hasil: `VIDEO/out/SULUNG-Ep06-musik-FINAL.mp4` dan `SULUNG-Ep06-tanpa-musik-FINAL.mp4`.

**Video SULUNG Ep 5 draf v1 (6 Des 2026, nunggu dinilai user):**
- Narasi dari user: `BAHAN AUDIO/SULUNG - EPS 5.mp3` (57,7 dtk, 33 potong suara) → `VIDEO/public/ep05/narasi.mp3`. Semua [USULAN] Ep 5 ikut dibacain (Jakarta + "gua malah kangen dilarang"), jadi kepakai.
- **Modul efek bersama baru: `VIDEO/src/tiga/efek.tsx`** (salinan standar Ep 4: `Halus`/`useT`/`halus`, `Butiran` (grain di `public/umum/`), `Vignette`, `Sinar`, `Debu`, `Malam`, `FotoLama` (sepia + bingkai), `Langit` + palet sore/senja/malam, `bahanGedung`, `JamDinding` 3D, `Omelan`, `Gelembung` (stempel teks), `LabelNama`, `KalimatTangan` (tulisan tangan Caveat per kata)). **Episode berikutnya pakai ini.** Ep04 sengaja tetap pakai salinan sendiri.
- Kode: `VIDEO/src/scenes/Ep05.tsx`, komposisi `SULUNG-Ep05-Musik` / `-TanpaMusik`, **60 dtk (1800 frame)**. `V(a)` = a / a+1 (kartu judul setelah "...siap-siap.", audio 6,0). Nggak ada jeda tambahan, jeda asli 31,64–32,76 dipakai buat beku.
- Motif **jam dinding jam 10** jadi pembuka dan penutup (loop): hook jam hampir 10 → penutup jarum pas di 10, detaknya berhenti. Di kos Jakarta jam nunjukin 23.40.
- Adegan: malam, 5 cowok remaja jinjit ke pintu, Mama nongol di belakang → judul → Mama + label "MAMA · keras tapi lembut", pas "protektif" adik-adik muncul di belakangnya + lingkaran cahaya → stempel "NGGAK." dan "NANTI DULU." → Mama ngomel + gelembung coretan, kamera mundur, gua ikut nunduk → sore depan rumah, 5 cowok bete, anak lain lewat naik motor/lari-lari → beku, Mama sendirian di jendela malam → kalimat Mama ditulis tangan, close-up Mama hangat → Mama jaga di pintu, anak-anak main → Mama masukin koin ke celengan → kenangan sepia: Mama & Ayah muda jalan di hujan → kos Jakarta (Jakarta, sekarang), jam 23.40, narator senyum di "kangen dilarang" → jam rumah pas jam 10.
- Remaja = `KECIL` × 0,88 (`RJ`). Sound di `public/ep05/sfx/` (detak & tik-akhir disintesis). Musik Shorts: maksymmalko comedy (lucu, mati pas beku) → idokay – Lifes Journey Begins mulai detik 50 (masuk di kalimat Mama).
- Hasil: `VIDEO/out/SULUNG-Ep05-musik-FINAL.mp4` dan `SULUNG-Ep05-tanpa-musik-FINAL.mp4` (−14 LUFS).

**Video SULUNG Ep 4 draf v1 (4 Des 2026, nunggu dinilai user):**
- Narasi dari user: `BAHAN AUDIO/SULUNG - EPS 4.mp3` (55 dtk) → `VIDEO/public/ep04/narasi.mp3`. Kalimat [USULAN] "Ayah nggak pernah bilang sayang. Tapi ya... itu caranya." ikut dibacain, jadi kepakai.
- Permintaan user: lebih emosional, animasi smooth, grafis lebih bagus, pesan sampai ke penonton.
- Kode: `VIDEO/src/scenes/Ep04.tsx`, komposisi `SULUNG-Ep04-Musik` / `-TanpaMusik`, **59 dtk (1770 frame)**. `V(a)`: +1 dtk kartu judul setelah "...bengkel las Ayah." (audio 4,9), +1,3 dtk **jeda napas** sebelum "Dan anak pertamanya..." (audio 41,66): layar gelap, detak jantung, suara kota masuk. Kalau user nggak suka jedanya, ubah `JEDA`.
- **Set & properti baru: `VIDEO/src/tiga/Bengkel.tsx`** (bengkel las, pintu besi gulung + plang "BENGKEL LAS", `Percikan` las 3D, `Glow` pendar, `NyalaLas` kedip, motor, landasan, tabung karbit, kaleng oli, bayi dibedong di peti, `AyahLas` = Ayah + celemek kulit + topeng las). `Anak3D` dapat prop baru `tanganDepan` (tangan ke depan). Pakai ulang buat episode Ayah/bengkel berikutnya.
- Peningkatan gaya (standar baru): crossfade antar adegan (`Halus` + waktu absolut `useT`), kamera selalu gerak pelan pakai easing, butiran film (`public/ep04/grain0-3.png`), sinar cahaya + debu melayang, vignette, adik-adik versi kecil di adegan bareng Ayah diskalain 0,74 (`KC`) biar kelihatan anak-anak, kalimat Ayah ditulis tangan (font Caveat) per kata di bagian atas layar (subtitle dimatiin di bagian itu).
- Adegan: bengkel gelap + las nyala → kamera geser ke bayi di peti ("lahir di bengkel") → judul → Mama cerita, gua + koper (Agustus 2026) → pintu bengkel kebuka, gua kecil di pojok liatin Ayah ngelas (dulu, di bengkel) → montase gerinda/palu/knalpot/oli/karbit → gua remaja bantuin, Ayah nunjuk → close-up Ayah "Tegas. Keras." → sore, Ayah pulang bawa kresek, 5 anak lari nyamperin → close-up bungkus PISANG CRISPY + tangan-tangan kecil → anak-anak makan, kamera pelan ke senyum Ayah ("itu caranya") → senja, Ayah natap jalan jauh + plang SEKOLAH/KULIAH/KERJA, geleng, beku, gelap → Jakarta malam, narator di jendela kos yang hangat, kamera mundur: satu jendela hangat di kota dingin (Jakarta, sekarang) → sore depan bengkel: "Kata Ayah", 5 anak berdiri lalu gandengan, lalu jalan bareng ke arah matahari (Ayah liatin dari pintu) → balik ke las terakhir yang padam (loop ke awal).
- Efek suara bengkel disintesis numpy (`VIDEO/scripts/synth_ep04.py` → `public/ep04/sfx/`): las, cetik, gerinda, palu, tetes oli, desis karbit, pintu gulung, kresek, suasana kota, piano 4 nada. Dari folder `SOUND/`: motor, detak jantung. Musik Shorts: **idokay – Lifes Journey Begins** (hangat, sampai "jauh dari rumah", hilang sebelum jeda) dan **Adrián Berenguer – Premiere** (mulai detik 38, masuk di "Kata Ayah" sampai akhir).
- Hasil: `VIDEO/out/SULUNG-Ep04-musik-FINAL.mp4` dan `SULUNG-Ep04-tanpa-musik-FINAL.mp4` (−14 LUFS).

**Banner YouTube (2 Des 2026, nunggu dinilai user):** `KARAKTER/banner-yt/banner-yt.png` (2560×1440). Kode: `VIDEO/src/Banner.tsx`, still `Banner-YT` (+ `Banner-YT-Cek` dengan garis area aman). Render: `npx remotion still Banner-YT ../KARAKTER/banner-yt/banner-yt.png --gl=angle`. Isi: pita "CERITA · RENUNGAN · CARA PANDANG", "sudut**pandang**" (pandang oranye `#E08A2E`), "Sudut pandang seorang abang.", "Anak pertama dari 5 cowok. Baru merantau. / Ceritanya masih jalan." Narator 3D (topi + kacamata bening) dengan cahaya sore + lingkaran coretan, 4 adik 3D di belakang kanan, rumah doodle 2D di kiri (cuma kebaca di desktop/TV). Semua teks + wajah narator di area aman 1546×423. Catatan: foto profil masih gaya doodle 2D, sedangkan video & banner udah 3D.

**Watermark YouTube (2 Des 2026):** `KARAKTER/watermark-yt/watermark-yt.png` (600×600, PNG transparan) + `watermark-yt-150.png` (150×150). Kode: still `Watermark-YT` di `VIDEO/src/Banner.tsx`. Isi: kepala narator 3D (topi + kacamata bening) dalam lingkaran krem bercahaya sore, garis tepi hitam tebal, tanpa tulisan. Udah dicek kebaca di 150 px & 60 px, latar gelap & terang.

**Script ElevenLabs Ep 1–4 (27 Nov 2026):** `NASKAH/ELEVENLABS/` berisi `00-PANDUAN-ELEVENLABS.md` (setelan, contekan tag, cara generate) dan `EP01`–`EP04-ELEVENLABS.md`. Tiap episode: blok narasi siap copas dengan tag Eleven v3 (`[warmly]`, `[deadpan]`, `[sighs]`, `[short pause]`, `[long pause]`), tabel arahan nada per bagian, prompt efek suara bahasa Inggris buat ElevenLabs Sound Effects + durasi, dan arahan musik. Aturan: angka ditulis huruf, "POV" ditulis "pi-o-vi", penutup selalu `[softly] ...dan gua belum selesai cerita.` Tag v3 ditulis dari pengetahuan Claude, belum dicek ke dokumentasi resmi. Kalau tag kebaca, pakai `<break time="..."/>` (Multilingual v2). Suara ElevenLabs: Ep 6 pakai "Den" (dipilih Claude, belum dikonfirmasi user sama dengan Ep 1–5). Kalau naskah di `SULUNG-EP0X.md` diubah, file ElevenLabs-nya ikut diubah.

**Video SULUNG Ep 1 draf v1 (27 Nov 2026, nunggu dinilai user):**
- Narasi dari user: `BAHAN AUDIO/SULUNG - EPS 1.mp3` (43,55 dtk, ElevenLabs), disalin ke `VIDEO/public/ep01/narasi.mp3`.
- Kode: `VIDEO/src/scenes/Ep01.tsx`, komposisi `SULUNG-Ep01-Musik` dan `SULUNG-Ep01-TanpaMusik` (1440 frame / 48 dtk). Narasi dipotong 3 bagian: +1 dtk buat kartu judul setelah "Cowok semua.", +2,2 dtk buat senyap sebelum "Gua anak pertama." Fungsi `V(a)` ngubah waktu audio ke waktu video. Timing kalimat dari `silencedetect` ffmpeg, bukan transkrip.
- Hasil buat diupload: `VIDEO/out/SULUNG-Ep01-musik-FINAL.mp4` dan `SULUNG-Ep01-tanpa-musik-FINAL.mp4` (audio dinormalisasi ke −14 LUFS pakai ffmpeg `loudnorm`, AAC 192k). File tanpa "-FINAL" itu hasil mentah Remotion. Render 48 dtk cuma ±1 menit, karena filter berat cuma dipakai di karakter detail.
- Visual: 5 cowok doodle sederhana (gua kaos putih rambut belah samping, adik kedua kaos merah kekar cepak, adik ketiga kaos biru jabrik, si kembar kaos kuning rambut mangkok), rumah boneka 4 kamar + 2 kamar mandi, kertas aturan + gelas jatuh, Mama dari belakang (siluet), close-up `GUA_REMAJA`, meja makan, senyap (semua luntur kecuali gua), narator topi + **kacamata bening**. Ayah dan Mama masih doodle sederhana tanpa detail wajah (desain asli belum ada).
- **Efek suara dan musik disintesis sendiri pakai numpy** (`VIDEO/public/ep01/sfx/`, script di scratchpad `synth_ep01.py`, salinannya `VIDEO/scripts/synth_ep01.py`): pensil, coretan omelan, pop, record scratch (gaya meme "tunggu dulu"), boom (gaya meme dramatis di "Termasuk gua."), bonk/prang, whoosh, ding, piano satu nada, musik ukulele hangat, piano penutup. Original, jadi aman dari klaim hak cipta. Lagu/sound yang lagi trending **nggak bisa dimasukin dari sini** (hak cipta + harus dipasang dari aplikasi), jadi versi tanpa musik disiapin buat itu. Kalau user punya file SFX sendiri, tinggal timpa file dengan nama yang sama.
- Cek frame cepat: `node scripts/cek-frame.mjs <id> <frame,frame> <folder>`.

**GANTI GAYA (28 Nov 2026): user kurang suka doodle 2D Ep 1 v1, minta ikut gaya `REFERENSI/REFERENSI 1.mp4`** (video channel lain, cuma dipakai sebagai acuan gaya, jangan ditiru merek/karakternya):
- Ciri gaya referensi: **3D kartun mainan**. Karakternya kepala bulat besar, badan kotak tumpul, tangan-kaki kapsul, mata besar biru, pipi merah, **garis tepi hitam tebal**, toon shading. Ruangannya 3D dengan cahaya lembut. Ada close-up properti (layar HP, dokumen) dengan latar blur. Kamera ganti angle tiap 2–3 detik. **Subtitle 1–2 kata**, kapital, putih bergaris hitam tebal, di tengah agak bawah (±y 1120).
- Implementasi: `@remotion/three` + `three` + `@react-three/fiber` (udah dipasang). Kode: `VIDEO/src/tiga/toon.tsx` (MeshToonMaterial + garis "inverted hull"), `tiga/Anak3D.tsx` (karakter: rambut belahSamping/cepak/jabrik/mangkok, ekspresi senyum/nunduk/datar/kaget/lirik, opsi lompat, tangan naik, kacamata bening, topi, kalung), `tiga/Ruangan.tsx` (ruang tamu, rumah boneka 4 kamar + 2 kamar mandi). Adegan: `scenes/Ep01v2.tsx`. **Render wajib pakai `--gl=angle`** (cek frame: `GL=angle node scripts/cek-frame.mjs ...`).
- **Sound sekarang diambil dari folder `SOUND/` milik user** (194 file: musik Artlist + sound meme viral). Yang dipakai disalin ke `VIDEO/public/ep01v2/sfx/` dengan nama pendek. Volume disamain pakai tabel dB per file (`DB` + `gain()` di Ep01v2.tsx): efek suara ±10 dB di bawah narasi (narasi rata-rata −24,8 dB), musik ±−37 dB. Musik latar: Jamie Bathgate – Homemade Apple Pie. Rencana sound buat sisa Ep 1: among-us reveal ("ada satu aturan"), cartoonslip (gelas jatuh), buzzer (dimarahin), **bombastic side eye** ("Termasuk gua."), flashback (suara Mama), strings Artlist (senyap → "paling depan").
- Feedback user: **efek suara jangan kegedean** (versi 1 dikomplain).
- Contoh 11 detik **disetujui user** ("Pas, lanjut full"), dengan catatan: **bunyi kamera 8mm di kartu judul dihapus** dan **efek suara jangan kegedean**. Sekarang standar level efek suara **−40 dB** (±15 dB di bawah narasi), momen penting −37 sampai −39, yang kecil-kecil −42.
- **Versi full 48 detik** (`SULUNG-Ep01v2-Musik` / `-TanpaMusik`), hasil: `VIDEO/out/SULUNG-Ep01v2-musik-FINAL.mp4` dan `SULUNG-Ep01v2-tanpa-musik-FINAL.mp4` (−14 LUFS). Adegan: ruang tamu + 5 cowok muncul & lompat → kartu judul → rumah boneka, penghuni muncul per kamar (kembar nyelip ke kamar Ayah-Mama) → close-up kertas ATURAN RUMAH (latar blur) → gelas jatuh → 5 cowok nunduk di depan Mama (dari belakang) → close-up gua side eye ("Termasuk gua.") → gua mengenang → Mama ngomel → meja makan (Ayah close, Mama close, wide) → senyap: semua luntur abu kecuali gua, kamera maju → narator (topi + kacamata bening + kaos hitam + kalung) → balik ke 5 cowok (loop).
- Ayah 3D: kaos hijau zaitun, rambut cepak, ekspresi datar. Mama 3D: kaos terakota, rambut panjang diikat (desain netral, belum dari info user). `Anak3D` sekarang punya `abu` (luntur), `tanganBeda` (tangan kiri-kanan beda), rambut `panjang`, dan rambut otomatis jadi cepak kalau pakai topi.
- Video doodle v1 (`Ep01.tsx`) disimpen, tapi nggak dipakai lagi.
- **Revisi 28 Nov 2026 (dari user):** (1) ding (`SOUND/ding-sound-effect_2.mp3`) di kartu judul; (2) wajah gua di side eye detik 23 dobel (dua kepala numpuk), udah dibenerin: cuma satu gua, kelopak mata setengah turun pakai bahan toon; (3) **senyap total DIHAPUS**, jeda asli audio 35,06–35,95 juga dipotong, jadi durasi sekarang **45 detik (1350 frame)**, `V(a)` = a / a+1 / a+0,11; (4) **Mama berhijab** (warna `#9E4F6E`, prop `hijab` di `Anak3D`); (5) musik versi Shorts dinaikin ke −31 dB dan jalan terus sampai akhir (turun ke 55% pas "Gua anak pertama"); (6) si kembar di detik 15 sekarang muncul di tengah depan rumah, nggak keluar frame.

**Video SULUNG Ep 2 draf v1 (1 Des 2026, nunggu dinilai user):**
- Kalimat "Itu Lebaran terakhir sebelum gua merantau." **dikunci user** (bukan usulan lagi).
- Narasi dari user: `BAHAN AUDIO/SULUNG - EP 2.mp3` (44,5 dtk), disalin ke `VIDEO/public/ep02/narasi.mp3`. Timing dari `silencedetect` (24 potong suara = 24 kalimat).
- Kode: `VIDEO/src/scenes/Ep02.tsx`, komposisi `SULUNG-Ep02-Musik` / `-TanpaMusik`, **48 dtk (1440 frame)**. `V(a)`: +1 dtk kartu judul setelah "Harusnya." (audio 5,75), +1,4 dtk beku setelah "Ribut satu rumah." (audio 32,6). Beku = Mama muncul di pintu + suara jangkrik (krik-krik), musik mati total. Kalau user nggak suka jedanya (kayak senyap Ep 1 yang dihapus), ubah `BEKU`.
- Dua versi pemeran: `KECIL` (pagi di rumah, kenangan dulu, sama kayak Ep 1) dan `DEWASA` (ngecat menjelang Lebaran 2026: gua kacamata bening, adik kedua setinggi gua + kekar, adik ketiga 0,9, kembar 0,86).
- Adegan: hook kaleng cat dari atas → 5 cowok, adik 2 & 3 saling lirik di "Harusnya." → judul → rewind ke rumah subuh → Mama nyapu (ruang remang biru) → rumah boneka, semua tidur lalu mental bangun makin cepat, Mama lari heboh → barisan berenam ngantuk nongol pas disebut → close-up Mama heboh → sarapan → balik ke cat → adik 2 vs 3 jadi awan debu, dinding belang, "KERJA SAMA: ✖" → kembar lempar cat gerak lambat (kena dinding + baju gua) → ribut → beku, Mama di pintu (**pintu di kiri**, biar jauh dari tombol kanan) → dimarahin + gelembung coretan → ngecat bareng dari belakang, dinding jadi mint → narator nengok lalu senyum, vignette sore di "Lebaran terakhir" → penutup 5 cowok depan dinding rata.
- Sound baru di `VIDEO/public/ep02/sfx/`: krik, bangun (bouncy jump), alarm, makan, bel-tinju, splat, kalah, kilau, ngorok, musik-lucu (maksymmalko comedy, Pixabay). Musik Shorts: lucu di hook → Apple Pie di pagi → lucu di ngecat (mati pas beku) → Apple Pie di akhir.
- Hasil: `VIDEO/out/SULUNG-Ep02-musik-FINAL.mp4` dan `SULUNG-Ep02-tanpa-musik-FINAL.mp4` (−14 LUFS).

**Video SULUNG Ep 3 draf v1 (2 Des 2026, nunggu dinilai user):**
- Narasi dari user: `BAHAN AUDIO/SULUNG - EPS 3.mp3` (47,9 dtk) → `VIDEO/public/ep03/narasi.mp3`. "Gua abangnya." ikut dibacain, jadi [USULAN] itu kepakai.
- **Kit bersama baru: `VIDEO/src/tiga/kit.tsx`** (kamera, cahaya, kanvas, subtitle, penanda waktu, kartu judul, `buatSuara`, pemeran `KECIL`/`DEWASA`/`AYAH`/`MAMA`/`NARATOR`). **Episode berikutnya pakai kit ini**, jangan salin lagi dari Ep02. Ep01v2/Ep02 sengaja nggak diubah.
- Kode: `VIDEO/src/scenes/Ep03.tsx`, komposisi `SULUNG-Ep03-Musik` / `-TanpaMusik`, **50 dtk (1500 frame)**. `V(a)` = a / a+1 (kartu judul setelah "Empat adik gua.", audio 2,07). Nggak ada jeda tambahan: jeda asli audio 27,98–29,9 (senyap + helaan napas) dipakai buat titik balik.
- **Catatan user: mulai detik 28, backsong jadi sedih dan emosional.** Musik Shorts: Apple Pie (ceria) mati di audio 27,98, gambar beku + luntur, lalu **Yoed Nir – Into the Dark** (cello, `public/ep03/sfx/musik-sedih.m4a`, 60 dtk pertama) masuk di audio 29,35 sampai akhir. Paruh kedua pakai filter redup (`saturate 0.55`).
- Adegan: 4 kartu dibalik → judul → adik kedua (banding tinggi pakai garis merah, pamer otot, bela diri) → awan masalah, adik kedua maju paling depan → adik ketiga (rambut berkilau, lirik sinis) → Mama ngomel, kamera mundur, semua nunduk → kembar (jalan kompak, makan barengan, dimarahin barengan) → "Seru kan" semua lompat → beku + luntur → kamera mundur, gua sendirian di kiri, 4 adik di kanan → dari balik bahu gua, adik-adik kaku (angguk di "Segan", kembar mundur di "Sungkan") → gua nunduk → bus ninggalin rumah (penanda "masa kuliah") → kalender, bulan dicoret, cuma JAN & JUL dilingkari → narator pegang foto 4 adik → balik ke 4 kartu tertelungkup (loop).
- Label nama adik: "ADIK KEDUA · si petarung", "ADIK KETIGA · si keras kepala", "BABANG & DEDEK · si kembar".
- Hasil: `VIDEO/out/SULUNG-Ep03-musik-FINAL.mp4` dan `SULUNG-Ep03-tanpa-musik-FINAL.mp4`.

**Babak 2 DIA, arah baru (6 Des 2026, keputusan user):** akar konflik = kesalahan user sendiri (selingkuh sama mantannya). Pertanyaan D7 ke bawah di `BAHAN-CERITA/03-SULUNG-BABAK-2-DIA.txt` udah diganti (D7–D23), tabel Ep 8–16 di `KERANGKA-SERI.md` disesuaikan. Dia dan mantan nggak boleh dijadiin penjahat.

**Naskah SULUNG Babak 2 DIA, Part 8–16 draf v1 (7 Des 2026, nunggu dicek user):** user udah bikin narasi sendiri di `BAHAN-CERITA/SULUNG-BABAK2-DIA-narasi-v2-emosional.md` (Versi A "narator tau endingnya" + Versi B "detik demi detik", kalimat tambahan ditandai ◆). Diolah jadi naskah resmi: `NASKAH/SULUNG-EP08.md` s/d `EP16.md` + `NASKAH/ELEVENLABS/EP08`–`EP16-ELEVENLABS.md` + ringkasan `NASKAH/SULUNG-BABAK2-00-RINGKASAN.md`. Pola Ep 7 v2 (berdiri sendiri, tanpa kartu judul layar penuh, tag pojok, ajakan komen di tengah, "Part N" di ujung judul, loop). **Versi B buat Part 8–10, Versi A mulai Part 11.** Kalimat ◆ ditandai [USULAN]. File "draft v1" yang disebut di narasi user nggak ada, jadi visual/teks layar/judul/caption/pin ditulis baru. Visual: dunia 2D, "dia" nggak pernah kelihatan wajahnya, mantan siluet. Warna: peach → luntur (12) → hitam-putih (14) → satu warna balik (16). **Keputusan terbuka:** D20 (ortu minta adik-adik jangan sampai tau; Part 12+ ngaku selingkuh di publik), cara nanganin komen negatif, medali wisuda di Part 15 (kerangka bilang medali pertama di Part 19).

**Video SULUNG Part 8 draf v1 (7 Des 2026, nunggu dinilai user):**
- Narasi dari user (`BAHAN AUDIO/SULUNG - EPS 8.mp3`, 35,6 dtk, Den v4, teks persis `NASKAH/ELEVENLABS/EP08`, dicek dari halaman TTS user lewat Chrome). Volume udah rata, nggak perlu dinaikin.
- **Video pertama full dunia 2D** (Babak 2). Properti baru: **`VIDEO/src/dua/Properti2D.tsx`** (`Langit2D`, `Kos2D`, `Softbox2D`, `TanganTunjuk2D`, `Celetuk2D`, `Kelopak2D`, `KamarMalam2D`, `LayarProfil2D` (profil generik disensor, tombol Ikuti/Mengikuti), `Kalender2D` (lembar sobek)). `Orang2D` dapat `senyumLebar` (gigi + gingsul) dan `hp`.
- Kode: `VIDEO/src/scenes/Ep08.tsx`, `SULUNG-Ep08-Musik` / `-TanpaMusik`, **39 dtk (1170 frame)**. `V(a)`: +0,6 dtk napas setelah hook (audio 5,85), +0,8 dtk gerak lambat setelah "Malu-malu." (audio 20,9). Pola Ep 7 v2: **tanpa kartu judul layar penuh**, tag kecil pojok "SULUNG · Part 8", ding pelan setelah hook.
- Adegan: wajah gua gede, lingkaran coretan pensil di alis/senyum/gingsul (bunyi pensil tiap detail) → kamera mundur, siluet dia muncul di sebelah, garis putus-putus nyambungin → kos klien sore (2022 · masa kuliah), gua + tripod + softbox → kamera geser ke dia di pinggir → tangan klien nunjuk, dia jalan ke sebelah gua → celetukan "MIRIP!! / HAHAHA / KEMBAR? / JODOH!" → close gerak lambat, kelopak melayang, dia nunduk malu (pipi pink di siluet), lalu gua yang malu → REC kedip di depan, gua ngeliatin dia → "CERITA DI KOMEN" → kamar malam, gua pegang HP, layar profil disensor → tombol Ikuti jadi Mengikuti → kalender sobek 12 lembar + krik di "Setahun." → wajah gua lagi (loop).
- Musik Shorts: **MooveKa – Happy to See You Again** (−37 dB), turun pas komen & malam, mati pas "Setahun."
- Hasil: `VIDEO/out/SULUNG-Ep08-musik-FINAL.mp4` dan `SULUNG-Ep08-tanpa-musik-FINAL.mp4`.

**Video SULUNG Part 9 draf v1 (7 Des 2026, nunggu dinilai user):**
- Narasi dari user (`BAHAN AUDIO/SULUNG - EPS 9.mp3`, 31,2 dtk, Den v4, teks persis `ELEVENLABS/EP09`). Narasi diratain: +2 dB (13,6–21,6), +0,5 dB (22,4–27), +3,5 dB (27+), hasil ±−23/−24 dB.
- **Kredit ElevenLabs user tinggal 849 (per 7 Des 2026)**, cukup ±1 episode lagi sampai reset bulanan.
- Shared baru: `VIDEO/src/dua/Layar2D.tsx` (`Layar` kamera zoom 2D, `TagSeri`, `PilKomen`). Properti baru di `Properti2D.tsx`: `Kampus2D`, `Pohon2D`, `LayarChat2D` (chat DM, lawan disensor, kolom ketik), `Bioskop2D`.
- Kode: `VIDEO/src/scenes/Ep09.tsx`, `SULUNG-Ep09-Musik` / `-TanpaMusik`, **35 dtk (1050 frame)**. `V(a)`: +0,5 dtk setelah hook (audio 4,05), +1,2 dtk nunggu balesan setelah "Terkirim." (audio 21,5).
- Adegan: kamar malam, muka gua kena cahaya HP + "PESAN TERKIRIM: 0" → layar foto lama 2021, jempol nyaris ke ikon hati, "!!!", HP dilempar ke kasur → kampus bertiang, dia jalan jauh, gua ngintip dari balik pohon → "JUJUR DI KOMEN" → kalender sobek (setahun kemudian) → layar DM: ketik "hai", hapus, ketik "Nonton bareng, yuk?", Terkirim ✓ → gua beku, lingkaran detak jantung → balesan masuk (disensor) → gua baca "1x 2x 3x", senyum lebar → bioskop, gua malu di sebelah siluet dia → tangan gua kaku di sandaran (keringet) → balik ke kamar (loop).
- Musik Shorts: **Avner Kelmer – Sugar Cubes** (lucu-manis) sampai "Terkirim", sepi pas nunggu, **MooveKa** dari "Dia bales".
- Hasil: `VIDEO/out/SULUNG-Ep09-musik-FINAL.mp4` dan `SULUNG-Ep09-tanpa-musik-FINAL.mp4`.

**Naskah Part 9–16 v2, ±90 detik (9 Des 2026, nunggu dicek user):** user minta rata-rata 1,5 menit biar kayak curhat ke penonton. `NASKAH/SULUNG-EP09`–`EP16.md` + `ELEVENLABS/EP09`–`EP16` ditulis ulang (±190–220 kata, ±1.500–1.800 karakter per episode; total ±12.650 karakter). Hook, judul, caption, pin dari v1 tetap. Tambahan isi diambil dulu dari jawaban asli (D4–D23, sifat "gua yang dulu" overthinking/people pleaser), kalimat perasaan baru ditandai [USULAN], plus daftar [TANYA] opsional (film first date, kalimat pas nembak, jarak first date→jadian, dll). Part 9–10 tetap Versi B, 11+ Versi A. D20 (ortu kecewa, adik-adik nggak tau) sengaja nggak masuk Part 16 (cuma kalimat cadangan). Medali dihapus dari Part 15 (biar tetap pertama di Part 19). **Video Part 9 yang udah jadi masih versi 35 dtk**, perlu dibikin ulang kalau audio v2 ada. Kredit ElevenLabs gratis ±10.000/bulan ≈ 6 episode v2 per bulan. Generator tabel: scratchpad `narasi90/gen.py` (sementara).

**Video SULUNG Part 10 draf v1 (9 Des 2026, nunggu dinilai user):**
- Narasi dari user (`BAHAN AUDIO/SULUNG - EPS 10.mp3`, 92,1 dtk, teks persis naskah v2 Part 10, dicek pakai faster-whisper lokal `large-v3-turbo` di CPU; GPU gagal karena cublas). `[long pause]` sebelum "Sampai sekarang" nggak kebaca ElevenLabs (cuma 0,5 dtk), jadi senyapnya dibikin di video. Narasi diratain: +2,5 dB (57,6–83,7), +4,5 dB (83,7+), hasil ±−23,5 dB.
- Permintaan user: lebih emosional, bikin baper, **hindari suara AI yang generik, pakai sound yang sering dipakai kreator romantis**. Jadi semua SFX & musik Part 10 dari rekaman asli `SOUND/` (nggak ada sintesis numpy): motor asli (scottishperson, bagian stabil diulang tipis), klakson (universfield), detak jantung, magic-fairy (kilau), rizz, whoosh & pop (dragon-studio), petikan biola (Michael Vignola).
- Musik Shorts: **Romantic music sound effect** (pembuka 14 dtk, balik lagi di penutup = loop) → **Yotam Ben Horin – Free Spirit** (naik motor, nyanyi, lampu merah) → **Lux-Inspira – Freedom** (dari "Lucu ya", naik pelan sampai "bahagia itu sederhana"), semua −37/−34 dB.
- Properti baru: **`VIDEO/src/dua/Jalan2D.tsx`** (`Motor2D` matic berdua, dia meluk pinggang gua + rambut kebawa angin + rim light biar siluetnya kebaca; `JalanKota2D` senja→malam dengan paralaks, lampu jalan & jendela nyala; `LampuMerah2D`; `Spion2D` dia ketawa ketutup kilau; `Speedometer2D`; `LayarPlaylist2D` (judul lagu cuma batang abu); `EarphoneTergeletak`; `Not2D` (bisa fals); `campur` warna). `Orang2D` dapat `topi`, `earphone`, `mulut` (nyanyi). **"Gua yang sekarang" di dunia 2D = topi krem + kaos hitam + kacamata + earphone.**
- Kode: `VIDEO/src/scenes/Ep10.tsx`, `SULUNG-Ep10-Musik` / `-TanpaMusik`, **95 dtk (2850 frame)**. `V(a)`: +0,5 dtk setelah hook (audio 4,3), +1,3 dtk senyap setelah "...di belakang gua" (audio 83,77). **Subtitle Part 10 diturunin ke y≈1420** (translateY 300) karena muka pengendara di y≈1100.
- Adegan: playlist di kasur malam → narator (sekarang) + gelembung kenangan motor senja → lagu masuk satu-satu → motor senja (masa kuliah), not musik dari kursi belakang → deket berdua, gua lirik ke belakang, hati, rizz → nyanyi, not fals, pejalan kaki nengok, stempel "MALU? NANTI AJA." → lampu merah, orang lewat (payung gede, ransel), "psst...", ketawa HA HA, lampu ijo + TIN TIN masih ketawa → senja jadi malam, lampu nyala → narator + "TULIS DI KOMEN" → gua dulu abu-abu dikelilingi gelembung "APA KATA ORANG?" → di motor malam gelembungnya kebawa angin → "sama dia" zoom ke dia + detak → spion → speedometer 42→18 → dunia senja emas (LatarSenja2D) jalan pulang ke matahari, tulisan tangan "Motor. / Jalan pulang. / Dan suara orang yang nyanyi fals di belakang gua." → senyap, motor menjauh → narator nyanyi sendiri, warna agak pudar (sekarang) → playlist (loop).
- Hasil: `VIDEO/out/SULUNG-Ep10-musik-FINAL.mp4` dan `SULUNG-Ep10-tanpa-musik-FINAL.mp4` (−14 LUFS).

**Pola recut audit 10 Des (berlaku mulai Part 10 recut & Part 11–16 v3, keputusan user 10 Des 2026):** sumber audit: Claude Doc "Audit SULUNG YouTube & TikTok — 10 Des 2026" (https://claude.ai/artifact/Q8SPZ1VRJfQBWK6FWcnTkV). Aturan tiap episode: ±45–50 dtk (hitung ±2,3 kata/dtk), **frame 1 = teks besar + gerakan**, kalimat pertama ≤8 kata, **selipin sudut anak sulung** (ngalah, "gapapa kok", harus jadi contoh, "Abang"), loop di frame terakhir balik ke frame 1, **2 versi hook (A/B)**, ajakan komen pindah ke pin (kecuali pertanyaan inti), "Part N" di akhir judul/caption, tagar `#anakpertama #anaksulung` di depan.
- `NASKAH/SULUNG-EP10-recut.md`: Part 10 jadi satu video ±50 dtk (Opsi 1), hook A "Anak pertama juga butuh tempat kabur." / B "Dia nyanyi fals. Gua sengaja pelan-pelan." Cuma 3 baris baru (±124 karakter), sisanya potongan narasi Part 10 lama. Saran: upload ulang di TikTok sebagai post baru (cover beda, yang lama diubah ke "Hanya saya", ukur full-watch 48 jam, target ≥20%). Belum dirender.
- `NASKAH/SULUNG-EP11`–`EP16.md` + `ELEVENLABS/EP11`–`EP16` **v3** (42–47 dtk, total ±4.750 karakter). Hook rekomendasi: 11 "Anak pertama jarang minta apa-apa.", 12 "Anak pertama paling susah bilang nggak.", 13 "Gua tau itu salah. Dari detik pertama.", 14 "Kok abang tega sih?", 15 "Bang, udah cukup sampai sini aja.", 16 "Anak pertama nggak boleh kelihatan hancur." Part 14 nyebut "empat adik gua manggil gua Abang" (buang kalau keputusan D20 = adik-adik jangan tau). Generator: scratchpad `narasi90/gen3.py` (sementara).

**Video SULUNG Part 11 v3 draf v1 (10 Des 2026, nunggu dinilai user):**
- **Narasi digenerate Claude** atas permintaan user di ElevenLabs (Chrome, tab baru, akun Robby, workspace "Robby's Workspace", free plan, kredit 8.423 → ±7.580). **Suara baru pilihan Claude sesuai brief user "emosional, soft, storytelling, cowok Indonesia": "Ricky - Soft & Authentic Indonesian"** (voice_id `2VMRgGhWXuHXWN2xNHM8`, cowok muda, soft & warm, cinematic, ekspresif, nggak lebay), Eleven v4, stability 50%, similarity 75%. Kalah tipis: Yudo (paruh baya), Saos Cocol (lebih ceria). **Catatan: Part 10 ternyata pakai suara "Maulana - Calm & Friendly", Part 7–9 "Den"**, jadi suara narator belum konsisten antar episode. Generate otomatis bikin 2 take. **User milih take 1 (Generation 1)** (43,4 dtk, jeda alami 1,5 dtk sebelum "nerima gua"; Whisper dengernya "melanggar" bukan "ngelanggar"). File: `BAHAN AUDIO/SULUNG - EPS 11.mp3`, dua take asli tetap di folder Downloads user. Narasi dinaikin +1,5 dB (15–25) & +2 dB (33+), rata ±−23 dB.
- Properti baru: **`VIDEO/src/dua/Konser2D.tsx`** (`Konser2D` panggung + band siluet + lampu sorot + kerumunan, bisa `beku` abu & `lampu` mati satu-satu; `Confetti2D`; `PostIt2D`; `GelembungKata2D`; `Cermin2D` kamar siang + pantulan di cermin).
- Kode: `VIDEO/src/scenes/Ep11.tsx`, `SULUNG-Ep11-Musik` / `-TanpaMusik`, **45,3 dtk (1360 frame)**. `V1(a)`: +0,7 dtk di jeda sebelum "Dan dia... nerima gua" (audio 25,7), +0,6 dtk lampu mati sebelum "Dan ternyata" (audio 37,8). Konstanta adegan masih dalam waktu take 2, dipetain ke take 1 lewat `M()`. Frame 1 = teks besar "ANAK PERTAMA JARANG MINTA APA-APA." dibanting kata per kata + kamera nyelip maju di kerumunan; loop: teks yang sama mulai muncul lagi di detik terakhir. Subtitle digeser ke y≈1380.
- Adegan: konser (frame 1) → post-it "NGALAH / gapapa kok / udahhh..." di dada gua (sudut sulung) → konser, zoom ke gua (masa kuliah) → cermin siang, mulut gerak, muka merah, "GAGAL." → gelembung "aku..." ketutup "WOOO!!" → kerumunan beku abu, cuma gua & dia berwarna + lingkaran detak → dia nengok → confetti, warna balik → pulang naik motor malam, hati melayang → janji di jendela kamar → konser, satu lampu mati, warna luntur → konser lagi (loop).
- Sound (rekaman asli `SOUND/`): band = Ikoliks – Get That Feeling (lowpass + gema, cuma versi musik), jadian = Lance Conrad – Happily Ever After, detak jantung, magic-fairy, yeay, pop, whoosh, motor, petik biola.
- Hasil: `VIDEO/out/SULUNG-Ep11-musik-FINAL.mp4` dan `SULUNG-Ep11-tanpa-musik-FINAL.mp4`.

**Video SULUNG Part 12 v3 draf v1 (11 Des 2026, nunggu dinilai user):**
- Narasi digenerate Claude di ElevenLabs akun user (Chrome, tab baru), **suara Ricky** (sama kayak Part 11, keputusan user), Eleven v4, kredit 7.580 → ±6.810. **User minta download Generation 1 aja** (40,8 dtk, persis naskah). `BAHAN AUDIO/SULUNG - EPS 12.mp3`; +1,5 dB (0–10), +2 dB (30+), rata ±−23,5 dB. **Pola kerja ke depan: suara Ricky, ambil Generation 1.**
- Kode: `VIDEO/src/scenes/Ep12.tsx`, `SULUNG-Ep12-Musik` / `-TanpaMusik`, **42,3 dtk (1270 frame)**. `V(a)`: +0,8 dtk di jeda alami 1,6 dtk sebelum "Tapi gua bales." (audio 36,6): jempol beku di atas tombol kirim + detak jantung. Warna luntur pelan sepanjang episode (saturasi 1 → 0,25).
- Adegan: HP di meja kayu getar & muter, notif disensor, teks besar "ANAK PERTAMA PALING SUSAH BILANG "NGGAK"." (frame 1) → gua di kasur natap HP ("gua buktinya") → layar chat, pesan masuk disensor + label "MANTAN · ZAMAN SD" (semester 7) → kilas sepia: dua anak SD siluet depan papan "kelas 4", hati; SMP hati retak-nyambung; lalu jalan berpisah (dulu, zaman SD) → peta tanpa nama kota, titik merah jalan ke kota kuliah → gua di kamar + foto berdua di meja, gua nunduk → post-it "gapapa kok / nggak enakan / takut nyakitin" nempel di HP → kolom ketik, isi balasan **disensor titik-titik** (isi asli nggak ada di bahan), jempol beku, detak → kirim (whoosh) → HP getar lagi (loop).
- Sound (rekaman asli `SOUND/`): ting notif, flashback, detak jantung, pop, klik, whoosh, petik biola. Musik Shorts: Lance Conrad – Happily Ever After (kilas balik sampai "nggak ada alasan"), Yoed Nir – Into the Dark (cello, dari "makin salah" sampai jeda), senyap di jeda.
- Hasil: `VIDEO/out/SULUNG-Ep12-musik-FINAL.mp4` dan `SULUNG-Ep12-tanpa-musik-FINAL.mp4`.

**Video SULUNG Part 13 v3 draf v1 (11 Des 2026, nunggu dinilai user):**
- Narasi: ElevenLabs akun user, suara Ricky, Generation 1 (41,3 dtk, persis naskah), kredit 6.809 → ±5.980. `BAHAN AUDIO/SULUNG - EPS 13.mp3`; +2,5 dB (0–20), +3 dB (30+), rata ±−23,5 dB.
- Kode: `VIDEO/src/scenes/Ep13.tsx`, `SULUNG-Ep13-Musik` / `-TanpaMusik`, **43 dtk (1290 frame)**. `V(a)`: +1 dtk hujan doang sebelum "Dan chat itu..." (audio 36,0). Abu dominan (saturasi 0,35), adegan hujan satu-satunya yang berwarna tipis (0,8), abis itu turun ke 0,2. `Motor2D` sekarang boleh tanpa pengendara (`gua` opsional).
- Adegan: gelap, lampu motor nyala kedip, gua di atas motor diem + asap knalpot, teks besar "GUA TAU ITU SALAH. DARI DETIK PERTAMA." (frame 1) → zoom ke kaki napak (semester 7) → spion + post-it "ngalah / gapapa kok / nggak enakan" lalu pudar → gua & siluet mantan jauh di kabut (tanpa wajah) → close gua, lampu jalan di kacamata → bangku umum, dua siluet berjauhan + garis putus-putus → chat sama dia, dua-duanya disensor → hujan sore nyuci motor, busa, selang, dia ketawa (HA), gua diem → close tetesan hujan di kacamata → gua sendirian di hujan abu → daftar chat di HP basah, satu chat disorot merah → motor nyala lagi (loop).
- Sound: motor, pop, petik, flashback, ting, detak jantung (rekaman asli `SOUND/`). **Nggak ada suara hujan di `SOUND/`**, jadi adegan hujan tanpa suara hujan (nunggu user kasih rekaman kalau mau). Musik Shorts: Happily Ever After tipis pas hujan, Into the Dark dari "ketawa orang yang nggak tau apa-apa" sampai jeda.
- Hasil: `VIDEO/out/SULUNG-Ep13-musik-FINAL.mp4` dan `SULUNG-Ep13-tanpa-musik-FINAL.mp4`.

**Backup GitHub (8 Des 2026):** proyek ini repo git, remote `origin` = `robbycn0707/Akun-Muriz` (private), branch `main`. Auto-push jalan lewat Stop hook global (`~/.claude/hooks/auto-push.ps1`) tiap Claude selesai jawab, cuma kalau ada file `.autopush` di root. **Nggak ikut di-push** (`.gitignore`): foto asli `KARAKTER/*.jpeg`, `SOUND/`, `REFERENSI/`, `BAHAN AUDIO/`, `VIDEO/node_modules/`, `VIDEO/out/`, semua mp3/mp4/wav/m4a. `BAHAN-CERITA/` (isinya pribadi) ikut ke repo private. `VIDEO/.git` bawaan Remotion (kosong) diganti nama jadi `VIDEO/.git-bawaan-remotion`. Riwayat kerja ringkas ada di `CATATAN.md`. Matiin auto-push: hapus `.autopush`.

**Urutan kerja berikutnya:**
1. User kirim **cerita mentah Episode 1** (anak pertama dari 5 cowok): momen yang paling diingat, kalimat orang tua yang nempel, kejadian lucu sama adik-adik, beban yang dirasain. Nama orang pakai nama samaran.
2. Claude bikin naskah 45–90 detik dan storyboard, user setujui dulu
3. Cek Node.js, siapkan proyek Remotion di folder ini, pakai ulang kode karakter dari lembar karakter
4. Render **satu scene contoh** buat dinilai sebelum lanjut ke video penuh
5. Narasi (user rekam sendiri atau Edge TTS), musik, efek suara, subtitle
6. Render 2 versi (dengan dan tanpa musik)

**Bahan dasar dari user (`BAHAN-CERITA/01-BAHAN-DASAR.txt`, selesai 27 Nov 2026):**
- Umur 24 (25 di Juli 2027). Asal: kota kecil di tengah Pulau Sumatera. **Baru merantau ke Jakarta Agustus 2026** ("ini awal perjalanan gua"), jadi baru ±4 bulan.
- Kerja: content creator di perusahaan multinasional (tapi topik kerjaan kantor nggak boleh dibahas).
- Gua sekarang: easy going, enjoy the process, sendirian, penyabar. Gua yang dulu: overthinking, people pleaser, gampang kebawa hati.
- Orang tua dipanggil **Ayah** dan **Mama**. Ayah: punya bengkel las kecil, nggak banyak omong, tegas, keras, aslinya sayang banget sama keluarga. Mama: ibu rumah tangga, keras tapi lembut, protektif, selalu pengin yang terbaik buat anak. Adik-adik manggil **"Abang"**.
- Kata khas: "udahhh...", "maaf ya...", "gapapa kok..."
- **Topik terlarang:** agama, politik, kerjaan kantor, lokasi detail tempat tinggal dan kantor. Nggak ada orang yang harus disembunyiin dari akun ini.
- Topi cuma gaya. Kacamata mulai dipakai waktu skripsian. Jadi reveal Ep 28 cukup visual, tanpa cerita soal topi.
- **Benda simbol: medali kelulusan wisuda S1.** Ngingetin rasa bangga dan terima kasih ke keluarga, dan tujuan merantau: sukses, ngangkat derajat orang tua, jadi contoh buat adik-adik.
- **Kalimat penutup SULUNG: "...dan gua belum selesai cerita."** (dikunci)
- **Narasi: user mau pakai ElevenLabs** (bukan Edge TTS). Catatan: paket gratis ElevenLabs terbatas kuotanya dan lisensinya non-komersial, jadi beda dari prinsip 100% gratis kalau nanti akunnya dimonetisasi.
- Akun @sudutpandang **belum dibuat**. User bakal bikin setelah video pertama jadi.

**Keputusan baru (27 Nov 2026, setelah bahan dasar):**
- **Kisah "Dia" terjadi SEBELUM merantau.** Jadi urutan babak SULUNG di `KERANGKA-SERI.md` (Rumah → Jakarta → Dia → Sekarang) udah nggak sesuai dan perlu disusun ulang.
- **SULUNG jalan real-time:** masa lalu (rumah, dia, keputusan merantau) diceritain sebagai kilas balik, sedangkan Jakarta diceritain sambil jalan karena perjalanannya beneran lagi berlangsung. Kalimat penutup "...dan gua belum selesai cerita." jadi pas banget.
- **Panggilan adik di video:** "adik kedua", "adik ketiga", dan si kembar **"Babang"** (adik ke-4) dan **"Dedek"** (adik ke-5, bungsu). Nama asli tetap nggak dipakai.
- **Warna kulit karakter dicerahin jadi putih**, buat "gua" dan 4 adik. **Udah dikerjain (27 Nov 2026)** di `KARAKTER/lembar-karakter.html`, `VIDEO/src/karakter/gua.ts`, dan `GuaDefs.tsx`: gradasi kulit `#FDEDE0` → `#F6DAC6` → `#E7BFA4`, bayangan `#C9937A`, arsiran `#9a6650` lebih tipis.
- **Tiga versi karakter udah ada** (tombol di lembar karakter, preset di `gua.ts`):
  - `GUA_SEKARANG`: topi + kacamata hitam (narator, Jakarta)
  - `GUA_DULU`: tanpa topi, kacamata bening (masa kuliah)
  - `GUA_REMAJA`: wajah lebih bulat dan muda, tanpa kumis, tanpa kacamata, tanpa kalung/jam/gelang, kaos putih (`gTeeW`), badan 90% (kaki tetap di y 450)
  - Kacamata sekarang punya 3 pilihan: `kacamata: "hitam" | "bening" | "tanpa"` (field `sun` lama masih jalan). Remaja diatur lewat `remaja: true`.
  - Scene contoh `Jakarta25D.tsx` masih pakai `GUA_DULU`. Sesuai kerangka v3, adegan Jakarta harusnya pakai `GUA_SEKARANG`.
- **Keputusan user (27 Nov 2026): "gua yang sekarang" pakai KACAMATA BENING, bukan kacamata hitam** (topi krem tetap). Kodenya **belum diubah**. User minta ini diterapin pas proses bikin animasi: ganti `GUA_SEKARANG` jadi `kacamata: "bening"` dan sesuaiin naskah (reveal di Ep 28 jadi topi aja, foto profil juga ikut). Bedanya sama "gua yang dulu" sekarang cuma topi, jadi di naskah narator selalu digambar pakai topi.

**Pertanyaan yang masih terbuka:**
- Ketersediaan nama @sudutpandang (dicek pas bikin akun)
- **"Dia" itu cewek** (dikonfirmasi user 6 Des 2026). Di Ep 7 digambar siluet cewek (rambut panjang, rok) di dunia 2D; desain detail nunggu bahan Babak 2.
- Masa kisah "Dia" berapa lama (udah jelas ketemunya: masa kuliah, di lokasi syuting freelance, dia temennya klien)
- ElevenLabs: paket gratis atau berbayar

---

## 8. Preferensi user

- Ngobrol santai pakai gua/lu
- Mau **lihat hasil visual dulu** sebelum lanjut ke tahap berikutnya
- Prioritas biaya **gratis**
- Peduli sama detail visual, minta karakter yang nggak terlalu simpel
- Pengin hasil yang **sangat emosional** di semua aspek: naskah, warna, efek visual, efek suara, musik
- **Tiap diminta bikin naskah/script lengkap, selalu pakai skill penulisan yang sesuai dulu** (misalnya `short-form-video-script`, `hook-writer`, `storytelling-and-narrative`, `scripting-and-storyboarding`, plus skill per platform seperti `tiktok-script`, `reels-script`, `youtube-shorts`). Diminta user 27 Nov 2026 supaya hasilnya maksimal.

---

## 9. Kenapa doodle, bukan anime

User sempat tanya soal gaya anime. Jawabannya: tetap doodle, karena:
- Karakter doodle yang sederhana bikin penonton gampang memproyeksikan diri ("itu gua")
- Kontras gambar lucu dengan cerita yang menyakitkan bikin emosinya makin kena
- Anime berkualitas butuh generator AI berbayar atau GPU khusus, dan anime yang nanggung malah kelihatan murahan
- Jalan tengahnya: pinjam nuansa anime (cahaya, kilau, angin, langit) di dalam gaya doodle
