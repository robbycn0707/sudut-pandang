# Panduan ElevenLabs buat narasi SULUNG

Tiap file `EP0X` isinya tiga bagian:

1. **Blok narasi**: tinggal copy semua isi kotak kode, terus paste ke ElevenLabs (Text to Speech).
2. **Arahan nada per bagian**: buat lu dengerin ulang hasilnya dan nentuin perlu generate ulang atau nggak.
3. **Efek suara**: prompt bahasa Inggris yang tinggal di-paste ke **ElevenLabs Sound Effects**, lengkap sama durasinya.

---

## 1. Model yang dipakai

Script ini ditulis buat **Eleven v3**. Model ini ngerti **tag suara dalam kurung siku**, misalnya `[sighs]` atau `[whispers]`, dan bisa bahasa Indonesia.

> Gua nulis ini dari pengetahuan gua soal ElevenLabs, belum gua cek ke halaman resminya hari ini. Kalau ada tag yang malah ikut kebaca (suaranya nyebut "sighs"), artinya model yang lu pakai nggak dukung tag itu. Cara benerinnya ada di bagian 4.

## 2. Setelan yang gua saranin

| Setelan | Nilai | Kenapa |
|---|---|---|
| Model | **Eleven v3** | Bisa diarahin pakai tag |
| Stability | **Natural** (tengah) | "Creative" terlalu liar, "Robust" bikin tag kurang kepakai |
| Bahasa | Indonesia | — |
| Suara | Cowok, umur 20-an, hangat, agak serak dikit, nggak kayak penyiar | Persona "abang" yang lagi cerita ke adiknya, bukan iklan |

**Nyari suara di Voice Library:** ketik *"Indonesian male"*, *"warm narrator"*, atau *"storyteller"*. Pilih yang kedengeran kayak orang ngobrol pelan jam 11 malam, bukan MC. Dengerin contohnya pakai kalimat penutup kita: *"...dan gua belum selesai cerita."* Kalau kalimat itu kedengeran tulus, suaranya cocok.

**Pakai satu suara yang sama di semua episode.** Simpen namanya di `MEMORI-PROYEK.md` biar nggak lupa.

## 3. Cara generate biar hasilnya bagus

- **Generate per episode dulu, sekali jalan.** Kalau ada bagian yang jelek, copy **paragraf itu aja** dan generate ulang. Paragraf di blok narasi udah dipisah sesuai beat di naskah.
- **Generate 2–3 versi** buat kalimat yang paling penting (hook dan kalimat sebelum penutup), terus pilih yang paling kena.
- **Jeda panjang (senyap total) mending dibikin pas editing**, bukan di ElevenLabs. Di blok narasi, senyap total ditandain `[long pause]`. Kalau hasilnya kurang lama, tambahin diam di timeline aja.
- **Download WAV/MP3 per episode**, simpen di `VIDEO/public/audio/` dengan nama `ep01-narasi.mp3` dan seterusnya.

## 4. Contekan tag

| Tag | Efeknya | Dipakai buat |
|---|---|---|
| `[warmly]` | Hangat, kayak senyum | Bagian keluarga |
| `[amused]` / `[chuckles]` | Geli, ketawa kecil | Bagian lucu |
| `[deadpan]` | Datar, ngelucu tanpa ekspresi | Punchline |
| `[softly]` | Pelan, lembut | Menjelang bagian sedih |
| `[sighs]` | Narik napas | Sebelum pengakuan |
| `[whispers]` | Bisik | Jarang, cuma buat momen paling berat |
| `[short pause]` | Jeda pendek | Sebelum pukulan kalimat |
| `[long pause]` | Jeda panjang | Senyap sebelum kalimat inti |

**Kalau tag malah kebaca:**
- Hapus tag emosinya (`[warmly]` dan teman-temannya). Nadanya diatur lewat pilihan suara dan Stability.
- Ganti `[short pause]` jadi `<break time="0.8s" />` dan `[long pause]` jadi `<break time="2s" />`. Format ini jalan di model Multilingual v2.

## 5. Aturan penulisan di script

- **Angka ditulis pakai huruf** ("dua puluh empat", bukan "24"), biar dibacanya bener.
- **"POV" ditulis "pi-o-vi"** biar dibaca kayak orang TikTok ngomong.
- **Titik-titik "..."** dipakai buat nada yang ngegantung.
- **Kalimat penutup selalu sama nadanya:** pelan, hangat, sedikit senyum. Di semua episode ditulis persis begini:
  `[softly] ...dan gua belum selesai cerita.`

## 6. Musik

Musik **nggak** dibikin di ElevenLabs. Ambil dari YouTube Audio Library atau Pixabay Music (bebas royalti). Arahan musiknya ada di tiap file episode. Ingat, versi buat TikTok dan Reels dirender **tanpa musik**, biar lu bisa pasang lagu trending dari aplikasi.
