// SULUNG Part 12 — "Satu chat dari masa lalu" (naskah v3, pola recut audit 10 Des). Babak 2 DIA, dunia 2D. Warna mulai luntur.
// Narasi: public/ep12/narasi.mp3 = BAHAN AUDIO/SULUNG - EPS 12.mp3, digenerate Claude 11 Des 2026 di ElevenLabs akun user,
// suara "Ricky - Soft & Authentic Indonesian" (Eleven v4), Generation 1 (pilihan user). +1,5 dB (0–10), +2 dB (30+), rata ±−23,5 dB.
// Waktu video: +0,8 dtk di jeda alami 1,6 dtk sebelum "Tapi gua bales." (audio 36,6): gambar beku, detak jantung.
// Sound: rekaman asli dari folder SOUND (ting notif, flashback, detak, whoosh, klik, petik; musik Lance Conrad – Happily Ever After
// buat kilas balik, Yoed Nir – Into the Dark (cello) dari "makin salah").
import React from "react";
import { AbsoluteFill, Audio, Easing, interpolate, Sequence, spring, staticFile, useCurrentFrame } from "remotion";
import { Orang2D, TINTA } from "../dua/Dunia2D";
import { PostIt2D } from "../dua/Konser2D";
import { TagSeri } from "../dua/Layar2D";
import { KamarMalam2D, LayarChat2D } from "../dua/Properti2D";
import { Butiran, FotoLama, Halus, halus, useT, Vignette } from "../tiga/efek";
import { clamp, f, FPS, type Frasa, PenandaWaktu, Subtitle, TEBAL, buatPotongan, buatSuara } from "../tiga/kit";

export const EP12_FPS = FPS;
export const EP12_FRAMES = 1270; // 42,3 detik

const J1 = 36.6;
const JEDA = 0.8;
const V = (a: number) => (a < J1 ? a : a + JEDA);

const { gain, Sfx } = buatSuara("ep12/sfx", {
  "flashback.mp3": -20.6, "jantung.mp3": -17.1, "klik.mp3": -39.2, "musik-kenangan.m4a": -17.5, "musik-sedih.m4a": -19.7,
  "petik.wav": -22.4, "pop.mp3": -21.0, "ting.mp3": -23.3, "whoosh.mp3": -19.1,
});

const FRASA: Frasa[] = [
  // kalimat 1 jadi teks besar frame 1
  ["gua buktinya.", 2.94, 3.81],
  ["semester tujuh. satu chat masuk.", 4.43, 6.59],
  ["dari mantan gua zaman SD.", 7.2, 8.74],
  ["cinta monyet. putus nyambung sampai SMP.", 9.14, 12.05],
  ["abis itu selesai. nggak ada rasa.", 12.44, 14.55],
  ["dia lagi ada urusan di kota tempat gua kuliah.", 14.9, 17.2],
  ["hubungan gua sama dia lagi baik-baik aja.", 17.56, 19.75],
  ["nggak ada yang kurang. nggak ada alasan.", 20.2, 22.24],
  ["dan itu yang bikin semuanya makin salah.", 22.56, 24.67],
  ["dari kecil gua nggak enakan.", 25.02, 26.47],
  ["takut nyakitin perasaan orang.", 26.84, 28.28],
  ["termasuk mantan gua.", 28.68, 29.72],
  ["jempol gua diem lama di atas keyboard.", 30.13, 32.06],
  ["gua tau jawabannya harus apa.", 32.53, 34.09],
  ["harusnya gua bilang nggak.", 34.5, 35.78],
  ["tapi gua bales.", 37.4, 38.46],
  ["...dan gua belum selesai cerita.", 38.97, 40.49],
];
const POTONGAN = buatPotongan(FRASA, V);
const kuning = (t: string) => ["BUKTINYA.", "MANTAN", "SD.", "ALASAN.", "SALAH.", "ENAKAN.", "NGGAK.", "BALES."].some((k) => t.includes(k));

const GUA = { kacamata: true, baju: "#F4F1EA", celana: "#3E5C80" } as const;

/** warna luntur pelan-pelan sepanjang episode (peach → abu) */
const luntur = (T: number) => interpolate(T, [0, V(17.4), V(22.6), V(37.4), V(38.6)], [0, 0, 0.35, 0.5, 0.75], clamp);

const Zoom: React.FC<{ z: number; fx?: number; fy?: number; children: React.ReactNode }> = ({ z, fx = 540, fy = 960, children }) => (
  <AbsoluteFill style={{ transform: `scale(${z})`, transformOrigin: `${fx}px ${fy}px` }}>{children}</AbsoluteFill>
);
const Svg: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0 }}>{children}</svg>
);

const TeksBanting: React.FC<{ kata: string[]; mulai: number; jarak?: number; top?: number; kuningDari?: number }> = ({ kata, mulai, jarak = 0.32, top = 300, kuningDari = 4 }) => {
  const fr = useCurrentFrame();
  const t = fr / FPS;
  return (
    <div style={{ position: "absolute", left: 60, right: 150, top, display: "flex", flexWrap: "wrap", gap: "6px 26px", fontFamily: TEBAL, fontWeight: 900, fontSize: 112, lineHeight: 1.0, WebkitTextStroke: "14px #111", paintOrder: "stroke fill", textShadow: "0 10px 0 rgba(0,0,0,.35)" }}>
      {kata.map((k, i) => {
        const at = mulai + i * jarak;
        const s = spring({ frame: fr - f(at), fps: FPS, config: { damping: 9, stiffness: 220, mass: 0.6 } });
        return (
          <span key={i} style={{ display: "inline-block", opacity: t >= at ? 1 : 0, color: i >= kuningDari ? "#FFD23F" : "#FFFFFF", transform: `scale(${2.2 - 1.2 * s}) rotate(${(1 - s) * (i % 2 ? 8 : -8)}deg)` }}>{k}</span>
        );
      })}
    </div>
  );
};

// ------------------------------------------------------------------ ADEGAN
/** HP di meja, getar & muter, notifikasi masuk (frame 1 + loop) */
const AdeganHpGetar: React.FC<{ dari: number }> = ({ dari }) => {
  const T = useT();
  const l = T - dari;
  const getar = l < 2.4 ? Math.sin(T * 70) * 6 * (Math.floor(l * 2.5) % 2 === 0 ? 1 : 0.15) : 0;
  const putar = l * 9 + Math.sin(T * 60) * 1.2;
  const z = 1.0 + halus(dari, dari + 2.6, T, Easing.in(Easing.quad)) * 0.45;
  return (
    <AbsoluteFill style={{ background: "#2A2030" }}>
      <Zoom z={z} fx={540} fy={1060}>
        <Svg>
          <defs>
            <radialGradient id="cahayaHp">
              <stop offset="0" stopColor="#CFE3FF" stopOpacity="0.55" />
              <stop offset="1" stopColor="#CFE3FF" stopOpacity="0" />
            </radialGradient>
          </defs>
          {/* meja kayu */}
          <rect x={0} y={0} width={1080} height={1920} fill="#6B4A3A" />
          {[...Array(12)].map((_, i) => <path key={i} d={`M-20 ${120 + i * 170} Q540 ${90 + i * 170} 1100 ${140 + i * 170}`} stroke="#5C3E30" strokeWidth={8} fill="none" />)}
          <circle cx={540} cy={1060} r={520} fill="url(#cahayaHp)" />
          <g transform={`translate(${540 + getar} 1060) rotate(${putar})`}>
            <rect x={-200} y={-380} width={400} height={760} rx={50} fill="#1d1915" stroke={TINTA} strokeWidth={6} />
            <rect x={-178} y={-340} width={356} height={680} rx={26} fill="#2E3A5C" />
            <text x={0} y={-180} textAnchor="middle" fontFamily="Montserrat, Arial" fontWeight={800} fontSize={88} fill="#FFFFFF">23.41</text>
            {/* notif: nama disensor */}
            <g opacity={interpolate(l, [0.15, 0.35], [0, 1], clamp)}>
              <rect x={-160} y={-60} width={320} height={130} rx={24} fill="#FFFDF6" />
              <circle cx={-105} cy={5} r={34} fill="#C9A9B8" />
              <rect x={-55} y={-25} width={150} height={24} rx={12} fill="#2B2622" />
              <rect x={-55} y={12} width={190} height={18} rx={9} fill="#B8AAA0" />
            </g>
          </g>
          {l < 2.4 && [0, 1, 2].map((i) => (
            <path key={i} d={`M${330 - i * 26} ${760 - i * 10} q-20 30 0 60 M${750 + i * 26} ${760 - i * 10} q20 30 0 60`} stroke="#FFFDF6" strokeWidth={6} fill="none" opacity={(Math.sin(T * 30 + i) + 1) / 2} />
          ))}
        </Svg>
      </Zoom>
      <Vignette kuat={0.55} warna="10,5,15" />
    </AbsoluteFill>
  );
};

/** gua duduk natap HP, warna peach */
const AdeganBukti: React.FC = () => {
  const T = useT();
  return (
    <AbsoluteFill>
      <Zoom z={1.7 + halus(V(2.9), V(4.4), T, Easing.linear) * 0.15} fx={520} fy={1060}>
        <Svg>
          <KamarMalam2D t={T} />
          <rect x={-400} y={-400} width={1880} height={2720} fill="#F6B9A0" opacity={0.12} />
          <Orang2D x={480} y={1500} {...GUA} hp tanganKanan={0.75} senyum={false} lirik={0.6} />
          <circle cx={560} cy={1080} r={150} fill="#9FC3FF" opacity={0.2} />
        </Svg>
      </Zoom>
      <Vignette kuat={0.5} warna="5,10,30" />
    </AbsoluteFill>
  );
};

/** layar chat: satu pesan masuk (disensor) */
const AdeganChatMasuk: React.FC = () => {
  const T = useT();
  const o = interpolate(T, [V(5.4), V(5.6)], [0, 1], clamp);
  return (
    <AbsoluteFill style={{ background: "#141B33" }}>
      <Zoom z={1.0 + halus(V(4.4), V(9.0), T, Easing.linear) * 0.12} fx={540} fy={640}>
        <Svg>
          <LayarChat2D ketikan="" kursor={false} pesan={[{ teks: "xxxxxxxxxxxxxxxx", dari: "dia", blur: true, o }]} />
          {T > V(7.2) && (
            <g opacity={halus(V(7.2), V(7.5), T)}>
              <rect x={250} y={450} width={300} height={44} rx={22} fill="#E2574C" />
              <text x={400} y={482} textAnchor="middle" fontFamily="Montserrat, Arial" fontWeight={900} fontSize={28} fill="#FFFFFF">MANTAN · ZAMAN SD</text>
            </g>
          )}
        </Svg>
      </Zoom>
      <Vignette kuat={0.45} warna="5,10,30" />
    </AbsoluteFill>
  );
};

/** kilas balik sepia: cinta monyet SD → putus nyambung SMP → selesai */
const AdeganKilas: React.FC = () => {
  const T = useT();
  const smp = T > V(10.2);
  const selesai = T > V(12.4);
  const putus = smp && !selesai ? Math.floor((T - V(10.2)) * 2.2) % 2 === 1 : false;
  const pisah = halus(V(12.4), V(14.3), T);
  const sk = smp ? 0.8 : 0.6;
  return (
    <AbsoluteFill>
      <FotoLama>
        <Svg>
          <rect width={1080} height={1920} fill="#E8D2AE" />
          <rect x={0} y={1350} width={1080} height={570} fill="#CDB38A" />
          {!smp && (
            // depan kelas SD
            <g>
              <rect x={170} y={560} width={740} height={300} rx={10} fill="#5E6B4E" stroke={TINTA} strokeWidth={6} />
              <text x={540} y={730} textAnchor="middle" fontFamily="Caveat, cursive" fontWeight={700} fontSize={90} fill="#F4ECDD">kelas 4</text>
            </g>
          )}
          <g transform={`translate(${-pisah * 280} 0)`}>
            <Orang2D x={430} y={1420} skala={sk} siluet="#6E5238" gayaRambut="pendek" />
          </g>
          <g transform={`translate(${pisah * 280} 0)`}>
            <Orang2D x={650} y={1420} skala={sk} siluet="#7A5A40" gayaRambut="sebahu" />
          </g>
          {/* hati: utuh / retak gantian / pudar */}
          <g transform={`translate(540 ${smp ? 980 : 1060}) scale(${1.4 * (1 - pisah * 0.4)})`} opacity={1 - pisah}>
            {putus ? (
              <g fill="#B5584A">
                <path d="M-6 -20 c-20 -34 -70 -14 -50 22 l50 44 z" transform="translate(-14 0) rotate(-12)" />
                <path d="M6 -20 c20 -34 70 -14 50 22 l-50 44 z" transform="translate(14 0) rotate(12)" />
              </g>
            ) : (
              <path d="M0 -20 c-20 -34 -70 -14 -50 22 l50 44 l50 -44 c20 -36 -30 -56 -50 -22 z" fill="#B5584A" />
            )}
          </g>
        </Svg>
      </FotoLama>
    </AbsoluteFill>
  );
};

/** peta: titik kecil masuk ke kota tempat gua kuliah (tanpa nama) */
const AdeganPeta: React.FC = () => {
  const T = useT();
  const p = halus(V(14.9), V(16.8), T, Easing.inOut(Easing.cubic));
  const px = 260 + p * 470;
  const py = 1350 - p * 560;
  return (
    <AbsoluteFill style={{ background: "#EFE3CC" }}>
      <Svg>
        <path d="M120 480 Q300 380 520 520 Q760 660 940 520 L980 1500 Q700 1600 480 1480 Q260 1380 100 1520 Z" fill="#D9C79F" stroke="#B09A6C" strokeWidth={6} />
        {[...Array(8)].map((_, i) => <path key={i} d={`M${160 + i * 100} 520 Q${200 + i * 100} 1000 ${140 + i * 100} 1480`} stroke="#C8B488" strokeWidth={3} fill="none" opacity={0.6} />)}
        <path d={`M260 1350 Q480 1180 730 790`} stroke="#E2574C" strokeWidth={8} strokeDasharray="22 18" fill="none" strokeDashoffset={-T * 40} opacity={0.8} />
        {/* kota tempat gua kuliah */}
        <g transform="translate(730 790)">
          <circle r={70} fill="#F6B9A0" opacity={0.4 + 0.2 * Math.sin(T * 4)} />
          <rect x={-40} y={-70} width={24} height={70} fill="#8A6C5A" /><rect x={-10} y={-100} width={30} height={100} fill="#7A5C4A" /><rect x={26} y={-60} width={22} height={60} fill="#8A6C5A" />
        </g>
        <circle cx={px} cy={py} r={22} fill="#E2574C" stroke={TINTA} strokeWidth={5} />
      </Svg>
      <Vignette kuat={0.3} warna="40,25,10" />
    </AbsoluteFill>
  );
};

/** foto gua & dia di meja, gua nunduk, warna luntur */
const AdeganBaik: React.FC = () => {
  const T = useT();
  const nunduk = T > V(22.5);
  return (
    <AbsoluteFill>
      <Zoom z={1.2 + halus(V(17.4), V(24.8), T, Easing.linear) * 0.35} fx={nunduk ? 470 : 760} fy={nunduk ? 1080 : 1250}>
        <Svg>
          <KamarMalam2D t={T} />
          <rect x={-400} y={-400} width={1880} height={2720} fill="#F6B9A0" opacity={0.12} />
          {/* meja + foto berdua */}
          <rect x={600} y={1330} width={420} height={40} fill="#8B6A55" stroke={TINTA} strokeWidth={4} />
          <g transform="translate(760 1210) rotate(-4)">
            <rect x={-110} y={-120} width={220} height={240} rx={8} fill="#FFFDF6" stroke={TINTA} strokeWidth={5} />
            <rect x={-90} y={-100} width={180} height={170} fill="#F6C9A8" />
            <g transform="translate(-40 60) scale(0.28)"><Orang2D x={0} y={0} siluet="#6E7FA0" /></g>
            <g transform="translate(40 60) scale(0.27)"><Orang2D x={0} y={0} siluet="#5B3A44" gayaRambut="panjang" rok="#000" /></g>
            <path d="M-12 -70 c-8 -12 -24 -4 -18 8 l18 14 l18 -14 c6 -12 -10 -20 -18 -8 z" fill="#E2574C" />
          </g>
          <Orang2D x={430} y={1500} {...GUA} senyum={false} lirik={nunduk ? 0 : 1} nengok={nunduk ? 0.4 : 0} />
        </Svg>
      </Zoom>
      <Vignette kuat={0.5} warna="5,10,30" />
    </AbsoluteFill>
  );
};

/** nggak enakan: post-it kuning nempel di pinggir layar HP */
const AdeganNggakEnakan: React.FC = () => {
  const T = useT();
  const p1 = halus(V(25.1), V(25.4), T, Easing.out(Easing.back(1.8)));
  const p2 = halus(V(26.9), V(27.2), T, Easing.out(Easing.back(1.8)));
  const p3 = halus(V(28.7), V(29.0), T, Easing.out(Easing.back(1.8)));
  return (
    <AbsoluteFill style={{ background: "#141B33" }}>
      <Zoom z={1.0 + halus(V(24.9), V(30.0), T, Easing.linear) * 0.1} fx={540} fy={900}>
        <Svg>
          <LayarChat2D ketikan="" kursor={false} pesan={[{ teks: "xxxxxxxxxxxxxxxx", dari: "dia", blur: true }]} />
          <PostIt2D x={300} y={1000} teks="gapapa kok" rot={-8} p={p1} w={320} />
          <PostIt2D x={760} y={1130} teks="nggak enakan" rot={7} p={p2} w={340} />
          <PostIt2D x={420} y={1240} teks="takut nyakitin" rot={-4} p={p3} w={340} />
        </Svg>
      </Zoom>
      <Vignette kuat={0.45} warna="5,10,30" />
    </AbsoluteFill>
  );
};

/** jempol diem di atas keyboard, kursor kedip, beku di jeda, lalu kirim */
const KETIK = "• • • • • •"; // isi balasan nggak ada di bahan cerita, jadi disensor
const AdeganJempol: React.FC = () => {
  const T = useT();
  const beku = T > V(35.9) && T < V(37.35);
  const ketik = T > V(37.35) ? KETIK : T > V(32.5) ? KETIK.slice(0, Math.min(KETIK.length, Math.ceil((T - V(32.5)) / 0.35))) : "";
  const kirim = T > V(37.9);
  const tekan = interpolate(T, [V(37.5), V(37.85)], [0, 1], { ...clamp, easing: Easing.in(Easing.quad) });
  const lepas = interpolate(T, [V(38.0), V(38.5)], [0, 1], clamp);
  const kursor = beku ? Math.floor(T * 2.5) % 2 === 0 : Math.floor(T * 3) % 2 === 0;
  const l = T - V(35.9);
  return (
    <AbsoluteFill style={{ background: "#141B33" }}>
      <Zoom z={1.15 + halus(V(30.0), V(36.0), T, Easing.linear) * 0.3} fx={560} fy={960}>
        <Svg>
          <g transform="translate(0 -400)">
          <LayarChat2D ketikan={kirim ? "" : ketik} kursor={!kirim && kursor} pesan={[{ teks: "xxxxxxxxxxxxxxxx", dari: "dia", blur: true }, ...(kirim ? [{ teks: "xxxxxxxxxxxx", dari: "gua" as const, blur: true, o: interpolate(T, [V(37.9), V(38.05)], [0, 1], clamp) }] : [])]} />
          {/* tombol kirim */}
          <circle cx={790} cy={1385} r={34} fill="#E08A2E" stroke={TINTA} strokeWidth={4} />
          <path d="M776 1370 L808 1385 L776 1400 Z" fill="#FFFFFF" />
          {/* jempol */}
          <g transform={`translate(${800 + lepas * 140} ${1500 - tekan * 95 + lepas * 260})`}>
            <ellipse cx={0} cy={60} rx={70} ry={110} fill="#F2CDB4" stroke={TINTA} strokeWidth={5} />
            <ellipse cx={0} cy={-20} rx={40} ry={30} fill="#F8E2D2" stroke={TINTA} strokeWidth={3} />
          </g>
          {beku && [0, 0.6].map((d, i) => {
            const a = ((l - d) % 1.2) / 0.6;
            return a >= 0 && a < 1 ? <circle key={i} cx={800} cy={1440} r={60 + a * 160} fill="none" stroke="#F08A8A" strokeWidth={6} opacity={1 - a} /> : null;
          })}
          </g>
        </Svg>
      </Zoom>
      <Vignette kuat={0.5 + (beku ? 0.2 : 0)} warna="5,5,15" />
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------------ KOMPOSISI
export const Ep12: React.FC<{ musik: boolean }> = ({ musik }) => {
  const AKHIR = EP12_FRAMES / FPS;
  const T0 = useCurrentFrame() / FPS;
  const lu = luntur(T0);
  return (
    <AbsoluteFill style={{ backgroundColor: "#000" }}>
      <AbsoluteFill style={{ filter: `saturate(${1 - lu}) brightness(${1 - lu * 0.12})` }}>
        <Halus dari={0} sampai={V(2.9)} masuk={0}><AdeganHpGetar dari={0} /></Halus>
        <Halus dari={V(2.9)} sampai={V(4.4)} masuk={0.25}><AdeganBukti /></Halus>
        <Halus dari={V(4.4)} sampai={V(9.0)} masuk={0.3}><AdeganChatMasuk /></Halus>
        <Halus dari={V(9.0)} sampai={V(14.8)} masuk={0.45}><AdeganKilas /></Halus>
        <Halus dari={V(14.8)} sampai={V(17.4)} masuk={0.4}><AdeganPeta /></Halus>
        <Halus dari={V(17.4)} sampai={V(24.85)} masuk={0.4}><AdeganBaik /></Halus>
        <Halus dari={V(24.85)} sampai={V(30.0)} masuk={0.35}><AdeganNggakEnakan /></Halus>
        <Halus dari={V(30.0)} sampai={V(38.8)} masuk={0.35}><AdeganJempol /></Halus>
        <Halus dari={V(38.8)} sampai={AKHIR} masuk={0.35}><AdeganHpGetar dari={V(39.2)} /></Halus>
      </AbsoluteFill>

      <TagSeri part={12} />
      <Halus dari={V(4.5)} sampai={V(9.0)} masuk={0}><PenandaWaktu teks="semester 7" /></Halus>
      <Halus dari={V(9.1)} sampai={V(14.7)} masuk={0}><PenandaWaktu teks="dulu, zaman SD" /></Halus>
      {/* frame 1: teks besar dibanting */}
      <Halus dari={0} sampai={V(2.85)} masuk={0}><TeksBanting kata={["ANAK", "PERTAMA", "PALING", "SUSAH", "BILANG", "\"NGGAK\"."]} mulai={0} jarak={0.36} kuningDari={4} /></Halus>
      {/* loop */}
      <Halus dari={V(40.6)} sampai={AKHIR} masuk={0}><TeksBanting kata={["ANAK", "PERTAMA", "PALING"]} mulai={V(40.65)} jarak={0.28} /></Halus>
      <Butiran />
      <div style={{ position: "absolute", inset: 0, transform: "translateY(260px)" }}><Subtitle potongan={POTONGAN} kuning={kuning} /></div>

      {/* narasi: 2 potong */}
      <Sequence durationInFrames={f(J1)} layout="none">
        <Audio src={staticFile("ep12/narasi.mp3")} trimAfter={f(J1)} />
      </Sequence>
      <Sequence from={f(V(J1))} layout="none">
        <Audio src={staticFile("ep12/narasi.mp3")} trimBefore={f(J1)} />
      </Sequence>

      {/* efek suara (rekaman asli) */}
      <Sfx at={0.1} file="ting.mp3" level={-38} />
      <Sfx at={V(5.4)} file="ting.mp3" level={-40} />
      <Sfx at={V(8.9)} file="flashback.mp3" level={-42} />
      {[25.1, 26.9, 28.7].map((a, i) => <Sfx key={i} at={V(a)} file="pop.mp3" level={-46} />)}
      {[...Array(10)].map((_, i) => <Sfx key={`k${i}`} at={V(32.5) + i * 0.35} file="klik.mp3" level={-46} />)}
      <Sfx at={V(35.9)} file="jantung.mp3" level={-40} potong={1.6 + JEDA} />
      <Sfx at={V(37.85)} file="whoosh.mp3" level={-42} />
      <Sfx at={V(39.2)} file="ting.mp3" level={-42} />
      <Sfx at={V(38.97)} file="petik.wav" level={-46} />

      {/* musik (versi Shorts): sunyi di hook, kenangan di kilas balik, cello dari "makin salah", mati pas jeda */}
      {musik && (
        <>
          <Sequence from={f(V(8.9))} durationInFrames={f(V(22.7) - V(8.9))} layout="none">
            <Audio src={staticFile("ep12/sfx/musik-kenangan.m4a")} volume={(fr) => {
              const t = V(8.9) + fr / FPS;
              return gain("musik-kenangan.m4a", -38) * interpolate(t, [V(8.9), V(9.6), V(14.6), V(15.2), V(17.4), V(18.0), V(22.0), V(22.7)], [0, 1, 1, 0.5, 0.5, 0.8, 0.8, 0], clamp);
            }} />
          </Sequence>
          <Sequence from={f(V(22.5))} durationInFrames={f(V(35.95) - V(22.5))} layout="none">
            <Audio src={staticFile("ep12/sfx/musik-sedih.m4a")} volume={(fr) => {
              const t = V(22.5) + fr / FPS;
              return gain("musik-sedih.m4a", -37) * interpolate(t, [V(22.5), V(23.5), V(35.4), V(35.95)], [0, 1, 1, 0], clamp);
            }} />
          </Sequence>
        </>
      )}
    </AbsoluteFill>
  );
};
