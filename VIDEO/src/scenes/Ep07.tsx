// SULUNG Part 7 — "Hal yang nggak pernah gua bilang". Penutup Babak Rumah.
// Narasi: public/ep07/narasi.mp3 (ElevenLabs suara "Den", dari user; teks versi revisi user). Atas catatan user, bagian
// audio 16,9 dtk ke atas dinaikin (+6 dB sampai 26,1; +3,5 dB sampai 32,4; +3 dB sisanya) karena kekecilan.
// CATATAN USER: di "Di satu lokasi syuting... gua ketemu dia" (±detik 35) gua PINDAH DUNIA: dari gaya 3D mainan (style 1)
// masuk ke gaya ilustrasi vektor 2D (REFERENSI style 2). Caranya: portal cahaya melebar dari badan gua, di dalam lingkaran
// dunia 2D, di luarnya dunia 3D, jadi badan gua sempat setengah 3D setengah 2D.
// Waktu video: +1 dtk kartu judul (audio 4,05), +0,8 dtk jeda pas portal (audio 37,5).
import React from "react";
import { AbsoluteFill, Audio, Easing, interpolate, Sequence, staticFile, useCurrentFrame } from "remotion";
import { Kilau2D, LatarSenja2D, Orang2D, Tripod2D } from "../dua/Dunia2D";
import { Anak3D } from "../tiga/Anak3D";
import { Glow, hash } from "../tiga/Bengkel";
import { bahanGedung, Butiran, Debu, Halus, halus, JamDinding, Langit, LANGIT_SORE, Omelan, Sinar, TANGAN, useT, Vignette } from "../tiga/efek";
import {
  AYAH, Cahaya, clamp, DEWASA, f, FPS, type Frasa, Kam, Kamera, Kanvas, KartuJudul, KECIL, lerp3, MAMA, NARATOR, PenandaWaktu, Subtitle, TEBAL,
  buatPotongan, buatSuara, type V3,
} from "../tiga/kit";
import { RuangTamu, RumahBoneka } from "../tiga/Ruangan";
import { G, Rata, Toon } from "../tiga/toon";
import { Bus } from "./Ep03";
import { Bungkus, LemariVas } from "./Ep06";

export const EP07_FPS = FPS;
export const EP07_FRAMES = 1350; // 45 detik

const POT1 = 4.05;
const JEDA_A = 37.5;
const JEDA = 0.8;
const V = (a: number) => (a < POT1 ? a : a < JEDA_A ? a + 1 : a + 1 + JEDA);
const PORTAL0 = 38.2; // portal mulai melebar
const PORTAL1 = 39.55; // dunia 2D penuh
const KETEMU = V(37.69); // "gua ketemu dia."

// ------------------------------------------------------------------ SUARA (narasi setelah dinaikin ±-23 dB)
const { gain, Sfx } = buatSuara("ep07/sfx", {
  "coretan-omelan.wav": -24.4, "ding.mp3": -26.2, "jantung.mp3": -17.1, "kilau.mp3": -26.1, "kota.wav": -15.7, "kresek.wav": -19.7,
  "musik-apple-pie.m4a": -12.5, "musik-hangat.m4a": -20.1, "musik-romantis.mp3": -17.3, "piano1.wav": -19.2, "piano2.wav": -14.4,
  "piano3.wav": -16.0, "pop.mp3": -21.0, "prang.wav": -23.7, "riser.mp3": -23.5, "shutter.wav": -27.8, "sihir.mp3": -26.1,
  "surgawi.mp3": -23.2, "whoosh.mp3": -19.1,
});

const FRASA: Frasa[] = [
  ["anak pertama itu paling jago bilang...", 0, 2.62],
  ["gapapa kok.", 3.02, 3.85],
  ["jajan abis dimakan adik?", 4.31, 5.65],
  ["gapapa kok.", 6.2, 7.18],
  ["adik yang salah... gua yang ditegur?", 7.57, 9.68],
  ["udahhh.", 10.16, 11.51],
  ["ikut kena marah?", 11.92, 12.68],
  ["maaf ya.", 13.19, 13.71],
  ["anak pertama pasti ngerti.", 14.16, 15.9],
  ["absen di komen.", 16.25, 16.95],
  ["tapi sebenernya...", 18.41, 19.61],
  ["gua juga pengin disayang.", 20.05, 21.32],
  ["pengin dimanja.", 21.79, 22.8],
  ["dimengerti.", 23.22, 23.98],
  ["didengerin.", 24.48, 25.09],
  ["anak pertama itu...", 26.28, 27.52],
  ["juga anak.", 28.0, 28.63],
  ["itu rumah gua.", 29.23, 30.21],
  ["tempat gua belajar ngalah duluan.", 30.58, 32.18],
  ["terus gua kuliah di luar kota.", 32.58, 34.24],
  ["jadi videografer.", 34.61, 35.54],
  ["di satu lokasi syuting...", 35.93, 37.34],
  ["gua ketemu dia.", 37.69, 38.54],
  ["...dan gua belum selesai cerita.", 39.04, 40.95],
];
const POTONGAN = buatPotongan(FRASA, V);
const kuning = (t: string) => ["GAPAPA KOK.", "UDAHHH.", "MAAF YA.", "JUGA ANAK.", "DIA."].some((k) => t === k || t.endsWith(k));

const KC = 0.74;
const GUA_R = { ...KECIL[0], tinggi: 0.9 };
const ADIK = KECIL.slice(1).map((a) => ({ ...a, tinggi: (a.tinggi ?? 1) * KC }));
const GUA_D = DEWASA[0];

// ------------------------------------------------------------------ TEMPELAN KATA (post-it), jatuh pas "Tapi sebenernya..."
const TEMPELAN: { teks: string; a: number; x: number; y: number; r: number }[] = [
  { teks: "gapapa kok.", a: 3.02, x: 70, y: 230, r: -7 },
  { teks: "gapapa kok.", a: 6.2, x: 600, y: 250, r: 6 },
  { teks: "udahhh.", a: 10.4, x: 60, y: 490, r: 4 },
  { teks: "maaf ya.", a: 13.19, x: 640, y: 510, r: -5 },
];
const JATUH = V(18.41);
const TempelanKata: React.FC = () => {
  const T = useT();
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      {TEMPELAN.map((n, i) => {
        const at = V(n.a);
        if (T < at) return null;
        const s = interpolate(T, [at, at + 0.18, at + 0.3], [0.4, 1.12, 1], clamp);
        const j = Math.max(0, T - (JATUH + i * 0.18));
        const y = n.y + j * j * 1600;
        const rot = n.r + j * (i % 2 ? 220 : -200);
        return (
          <div key={i} style={{ position: "absolute", left: n.x, top: y, width: 290, height: 215, transform: `scale(${s}) rotate(${rot}deg)`, opacity: Math.max(0, 1 - j * 1.2), background: "linear-gradient(170deg, #FFF3A0 0%, #F9E27A 100%)", boxShadow: "0 14px 24px rgba(0,0,0,.28)", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: TANGAN, fontWeight: 700, fontSize: 74, color: "#3a2f22" }}>
            <div style={{ position: "absolute", top: -14, left: 100, width: 90, height: 30, background: "rgba(255,255,255,.55)", transform: "rotate(-4deg)" }} />
            {n.teks}
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

/** ajakan komen (gaya kolom komentar) */
const AbsenKomen: React.FC = () => {
  const fr = useCurrentFrame();
  const s = interpolate(fr, [0, 6, 10], [0.5, 1.1, 1], clamp);
  return (
    <div style={{ position: "absolute", left: 140, top: 1320, transform: `scale(${s})`, display: "flex", alignItems: "center", gap: 22, padding: "22px 40px", background: "#FFFDF6", border: "8px solid #1d1915", borderRadius: 60, boxShadow: "0 12px 0 rgba(0,0,0,.25)", fontFamily: TEBAL, fontWeight: 900, fontSize: 56, color: "#1d1915" }}>
      <svg width={64} height={60} viewBox="0 0 64 60">
        <path d="M6 6 H58 V40 H26 L12 54 V40 H6 Z" fill="#F2B544" stroke="#1d1915" strokeWidth={6} strokeLinejoin="round" />
      </svg>
      ABSEN DI KOMEN
    </div>
  );
};

// ------------------------------------------------------------------ PROPERTI 3D
const Tripod3D: React.FC<{ pos: V3; rotY?: number; flash?: number }> = ({ pos, rotY = 0, flash = 0 }) => (
  <group position={pos} rotation={[0, rotY, 0]}>
    {[0, 1, 2].map((i) => {
      const a = (i / 3) * Math.PI * 2;
      return <Toon key={i} geo={G.tabung} warna="#2B2622" pos={[Math.sin(a) * 0.16, 0.6, Math.cos(a) * 0.16]} rot={[Math.cos(a) * 0.25, 0, -Math.sin(a) * 0.25]} skala={[0.04, 1.25, 0.04]} garis={0.1} />;
    })}
    <Toon geo={G.kotakTumpul} warna="#2F3238" pos={[0, 1.33, 0]} skala={[0.34, 0.24, 0.42]} garis={0.05} />
    <Toon geo={G.tabung} warna="#3C4146" pos={[0, 1.33, 0.3]} rot={[Math.PI / 2, 0, 0]} skala={[0.16, 0.22, 0.16]} garis={0.06} />
    <Rata geo={G.lingkaran} warna="#9FC3E0" pos={[0, 1.33, 0.415]} skala={0.12} />
    <Rata geo={G.lingkaran} warna="#E2574C" pos={[0.12, 1.42, 0.215]} skala={0.04} />
    {flash > 0 && <Glow pos={[0, 1.33, 0.5]} size={1.5 + flash * 3} warna="#FFFFFF" opacity={flash} />}
  </group>
);

const Pinus3D: React.FC<{ pos: V3; s?: number }> = ({ pos, s = 1 }) => (
  <group position={pos} scale={s}>
    <Toon geo={G.tabung} warna="#5A3E28" pos={[0, 0.3, 0]} skala={[0.18, 0.6, 0.18]} garis={0.04} />
    <Toon geo={G.kerucut} warna="#3F6B4A" pos={[0, 1.2, 0]} skala={[1.2, 1.6, 1.2]} garis={0.03} />
    <Toon geo={G.kerucut} warna="#4A7A55" pos={[0, 1.9, 0]} skala={[0.9, 1.2, 0.9]} garis={0.03} />
  </group>
);

// ------------------------------------------------------------------ ADEGAN 3D (dunia pertama)
/** 1. Hook: "Anak pertama itu paling jago bilang... gapapa kok." */
const AdeganHook: React.FC = () => {
  const T = useT();
  const p = halus(0, 4.05, T, Easing.inOut(Easing.quad));
  return (
    <AbsoluteFill>
      <Kanvas>
        <Kamera k={{ pos: lerp3([0.5, 1.9, 4.6], [0.3, 1.8, 3.7], p), lihat: [0.05, 1.5, 0.3], fov: 36 }} />
        <Cahaya hangat={1.0} />
        <RuangTamu />
        <Anak3D {...GUA_R} pos={[0, 0, 0.3]} rotY={0.15} ekspresi="senyum" lirikKe={0.1} />
        {ADIK.map((a, i) => (
          <Anak3D key={i} {...a} pos={[1.4 + i * 0.5, 0, -1.6 - (i % 2) * 0.2]} rotY={-0.4} ekspresi="senyum" lompat={Math.abs(Math.sin(T * 5 + i)) * 0.08} />
        ))}
      </Kanvas>
      <Sinar kuat={0.12} />
      <Vignette kuat={0.3} />
    </AbsoluteFill>
  );
};

/** 2a. "Jajan abis dimakan adik? Gapapa kok." */
const AdeganJajan: React.FC = () => {
  const T = useT();
  const p = halus(V(4.05) - 0.3, V(7.4), T, Easing.inOut(Easing.quad));
  return (
    <AbsoluteFill>
      <Kanvas>
        <Kamera k={{ pos: lerp3([0.2, 2.2, 6.4], [0.1, 2.0, 5.6], p), lihat: [-0.1, 1.0, 0.4], fov: 40 }} />
        <Cahaya hangat={1.0} />
        <RuangTamu />
        <Bungkus pos={[0.1, 0.03, 1.4]} rot={[0, 0.4, 0]} />
        {ADIK.map((a, i) => (
          <Anak3D key={i} {...a} pos={[-1.15 + i * 0.55, 0, 0.6 + (i % 2) * 0.25]} rotY={(i - 1.5) * 0.15} ekspresi={Math.sin(T * 9 + i) > 0 ? "kaget" : "senyum"} />
        ))}
        <Anak3D {...GUA_R} pos={[1.15, 0, 1.3]} rotY={-0.6} ekspresi="senyum" lirikKe={-0.8} />
      </Kanvas>
      <Vignette kuat={0.3} />
    </AbsoluteFill>
  );
};

/** 2b. "Adik yang salah... gua yang ditegur? Udahhh." */
const AdeganTegur: React.FC = () => {
  const T = useT();
  const p = halus(V(7.4) - 0.3, V(11.75), T, Easing.inOut(Easing.quad));
  const goyang = Math.sin(T * 18);
  return (
    <AbsoluteFill style={{ filter: "saturate(0.8)" }}>
      <Kanvas>
        <Kamera k={{ pos: lerp3([0.1, 3.7, 6.2], [0.05, 3.5, 5.4], p), lihat: [-0.1, 1.0, -0.9], fov: 40 }} />
        <Cahaya hangat={0.85} />
        <RuangTamu />
        <LemariVas pecah={1} />
        <Anak3D {...GUA_R} pos={[-0.1, 0, -0.9]} rotY={0.1} ekspresi="nunduk" nunduk={0.9} />
        <Anak3D {...AYAH} pos={[0.95, 0, 1.0]} rotY={Math.PI + 0.35} />
        <Anak3D {...MAMA} pos={[-1.05, 0, 1.15]} rotY={Math.PI - 0.35} tanganBeda={[0.5 + 0.25 * goyang, 0.7 - 0.25 * goyang]} />
      </Kanvas>
      <Vignette kuat={0.4} />
    </AbsoluteFill>
  );
};

/** 2c. "Ikut kena marah? Maaf ya." Lima-limanya dimarahin */
const AdeganMarah: React.FC = () => {
  const T = useT();
  const goyang = Math.sin(T * 20);
  return (
    <AbsoluteFill>
      <Kanvas>
        <Kamera k={{ pos: lerp3([0.4, 2.4, 8.4], [0.3, 2.3, 7.6], halus(V(11.75) - 0.3, V(13.95), T, Easing.linear)), lihat: [0.3, 1.2, 0.2], fov: 40 }} />
        <Cahaya hangat={1.0} />
        <RuangTamu />
        {ADIK.map((a, i) => (
          <Anak3D key={i} {...a} pos={[-0.4 + i * 0.55, 0, 0.1 + (i % 2) * 0.15]} rotY={0.3} ekspresi="nunduk" nunduk={0.9} />
        ))}
        <Anak3D {...GUA_R} pos={[-1.3, 0, 0.5]} rotY={0.4} ekspresi="nunduk" nunduk={0.9} />
        <group position={[2.2, 0, 1.4]} rotation={[0, -0.95, 0]}>
          <Anak3D {...MAMA} ekspresi="kaget" tanganBeda={[0.55 + 0.3 * goyang, 0.75 - 0.3 * goyang]} />
        </group>
      </Kanvas>
      <Vignette kuat={0.3} />
      <Sequence from={10} layout="none"><Omelan x={440} y={1180} skala={0.6} /></Sequence>
    </AbsoluteFill>
  );
};

/** 3. "Anak pertama pasti ngerti. Absen di komen." lalu "Tapi sebenernya..." (tempelan jatuh, lampu meredup) */
const AdeganTempelan: React.FC = () => {
  const T = useT();
  const redup = halus(V(18.3), V(19.9), T, Easing.inOut(Easing.quad));
  const p = halus(V(13.95) - 0.3, V(19.95), T, Easing.inOut(Easing.quad));
  return (
    <AbsoluteFill style={{ filter: `brightness(${1 - redup * 0.35}) saturate(${1 - redup * 0.4})` }}>
      <Kanvas>
        <Kamera k={{ pos: lerp3([0.35, 1.9, 4.8], [0.15, 1.75, 3.3], p), lihat: [0.05, 1.5, 0.3], fov: 36 }} />
        <Cahaya hangat={1 - redup * 0.4} />
        <RuangTamu />
        <Anak3D {...GUA_R} pos={[0, 0, 0.3]} rotY={0.08} ekspresi={redup > 0.3 ? "datar" : "senyum"} nunduk={redup * 0.35} />
      </Kanvas>
      <Vignette kuat={0.3 + redup * 0.35} />
    </AbsoluteFill>
  );
};

/** 4. Pengakuan: "gua juga pengin disayang. Pengin dimanja. Dimengerti. Didengerin." Gelap, satu lampu sorot, air mata */
const AdeganPengakuan: React.FC = () => {
  const T = useT();
  const zoom = halus(V(19.95) - 0.4, V(26.2), T, Easing.inOut(Easing.cubic));
  const tetes = interpolate(T, [V(24.4), V(25.9)], [0, 1], clamp);
  return (
    <AbsoluteFill>
      <Kanvas bg="#120f0d">
        <Kamera k={{ pos: lerp3([0.6, 2.0, 5.6], [0.2, 1.68, 2.25], zoom), lihat: lerp3([0, 1.3, 0.3], [0.05, 1.6, 0.3], zoom), fov: 36 }} />
        <ambientLight intensity={0.12} />
        <hemisphereLight args={["#5a4a3a", "#100c0a", 0.3]} />
        <spotLight position={[0.3, 6, 1.6]} angle={0.42} penumbra={0.7} intensity={70} distance={14} decay={1.3} color="#FFD9A8" />
        <Toon geo={G.kotak} warna="#2A2420" pos={[0, -0.05, 0]} skala={[30, 0.1, 30]} garis={0} />
        <Rata geo={G.lingkaran} warna="#5A4632" pos={[0, 0.004, 0.3]} rot={[-Math.PI / 2, 0, 0]} skala={2.6} />
        <Anak3D {...GUA_R} pos={[0, 0, 0.3]} rotY={0.05} ekspresi={T > V(23.2) ? "nunduk" : "datar"} nunduk={0.15 + zoom * 0.25} />
        {tetes > 0 && tetes < 1 && (
          <group position={[0, 0, 0.3]} scale={0.9}>
            <Toon geo={G.bola} warna="#BFE3FF" emissive="#9FD0FF" pos={[0.2, 1.78 - tetes * 0.22, 0.47]} skala={[0.035, 0.05, 0.035]} garis={0.14} />
          </group>
        )}
        <Glow pos={[0.3, 4.5, 1.4]} size={3} warna="#FFD9A8" opacity={0.25} />
      </Kanvas>
      <Debu n={26} warna="255,220,170" />
      <Vignette kuat={0.75} warna="0,0,0" />
    </AbsoluteFill>
  );
};

/** 5. "Anak pertama itu... juga anak." Narator di kos Jakarta, malam */
const AdeganJugaAnak: React.FC = () => {
  const T = useT();
  const p = halus(V(26.2) - 0.4, V(29.1), T, Easing.inOut(Easing.quad));
  return (
    <AbsoluteFill>
      <Kanvas bg="#121c30">
        <Kamera k={{ pos: lerp3([1.0, 2.3, 5.0], [0.55, 2.1, 3.4], p), lihat: [0.2, 1.95, 0.3], fov: 36 }} />
        <ambientLight intensity={0.35} />
        <hemisphereLight args={["#7F9CC9", "#1a2236", 0.95]} />
        <directionalLight position={[3, 5, 6]} intensity={0.5} color="#A9C4F0" />
        <Toon geo={G.kotak} warna="#7E8CA6" pos={[0, -0.05, 1]} skala={[12, 0.1, 10]} garis={0} />
        <Toon geo={G.kotak} warna="#56627C" pos={[0, 3, -1.6]} skala={[12, 6, 0.2]} garis={0} />
        <Toon geo={G.kotak} warna="#E8E2D6" pos={[-1.6, 2.4, -1.48]} skala={[1.9, 1.6, 0.06]} garis={0.02} />
        {[0, 1, 2, 3].map((i) => (
          <mesh key={i} geometry={G.bidang} material={bahanGedung(i)} position={[-2.25 + i * 0.44, 2.2 + (i % 2) * 0.12, -1.43]} scale={[0.4, 1.1 + (i % 3) * 0.2, 1]} />
        ))}
        <JamDinding pos={[0.9, 3.3, -1.48]} menit={23 * 60 + 50} skala={0.8} />
        <Anak3D {...NARATOR} pos={[0.2, 0, 0.3]} rotY={0.1} ekspresi={T >= V(28.0) ? "senyum" : "datar"} nunduk={T < V(28.0) ? 0.3 : 0.05} />
        <pointLight position={[0.3, 3.4, 0.6]} intensity={3} distance={6} decay={1.5} color="#D6E4FF" />
      </Kanvas>
      <Vignette kuat={0.55} warna="5,10,25" />
    </AbsoluteFill>
  );
};

/** 6. "Itu rumah gua. Tempat gua belajar ngalah duluan." Rumah sore, keluarga di depan, kamera mundur */
const AdeganRumah: React.FC = () => {
  const T = useT();
  const p = halus(V(29.1) - 0.5, V(32.4), T, Easing.inOut(Easing.cubic));
  return (
    <AbsoluteFill>
      <Kanvas bg="#F4B97A">
        <Kamera k={{ pos: lerp3([0.2, 2.0, 6.6], [0.4, 3.6, 13.5], p), lihat: lerp3([0, 1.3, 1.6], [0, 1.8, 0], p), fov: 40 }} />
        <Cahaya hangat={1.05} />
        <directionalLight position={[-8, 2.5, 6]} intensity={0.9} color="#FFB86B" />
        <Langit stops={LANGIT_SORE} pos={[0, 6, -40]} skala={[120, 50]} />
        <RumahBoneka buka={0} />
        <Anak3D {...AYAH} pos={[-1.6, 0, 1.8]} rotY={0.2} ekspresi="senyum" />
        <Anak3D {...MAMA} pos={[1.6, 0, 1.8]} rotY={-0.2} ekspresi="senyum" />
        <Anak3D {...GUA_R} pos={[-0.85, 0, 2.2]} ekspresi="senyum" />
        {ADIK.map((a, i) => (
          <Anak3D key={i} {...a} pos={[-0.3 + i * 0.45, 0, 2.3]} ekspresi="senyum" />
        ))}
      </Kanvas>
      <Sinar warna="255,190,120" kuat={0.22} sudut={30} />
      <Debu n={18} />
      <Vignette kuat={0.35} />
      <Sequence from={f(0.6)} layout="none"><PenandaWaktu teks="dulu, di rumah" /></Sequence>
    </AbsoluteFill>
  );
};

/** 7. "Terus gua kuliah di luar kota." Bus ninggalin rumah */
const AdeganBus: React.FC = () => {
  const T = useT();
  const x = interpolate(T, [V(32.4), V(34.5)], [1.5, -7.5], { ...clamp, easing: Easing.in(Easing.quad) });
  return (
    <AbsoluteFill>
      <Kanvas bg="#E9B98A">
        <Kamera k={{ pos: [3.6, 2.6, 14.0], lihat: [0, 1.7, 1.5], fov: 40 }} />
        <Cahaya hangat={0.95} />
        <Langit stops={LANGIT_SORE} pos={[0, 6, -40]} skala={[120, 50]} />
        <RumahBoneka buka={0} />
        <Rata geo={G.bidang} warna="#8C8A86" pos={[0, 0.0, 3.6]} rot={[-Math.PI / 2, 0, 0]} skala={[40, 2.2, 1]} />
        {[...Array(10)].map((_, i) => (
          <Rata key={i} geo={G.bidang} warna="#F2F0EA" pos={[-14 + i * 3, 0.005, 3.6]} rot={[-Math.PI / 2, 0, 0]} skala={[1.2, 0.12, 1]} />
        ))}
        <Bus x={x} />
      </Kanvas>
      <Vignette kuat={0.35} />
      <Sequence from={f(0.4)} layout="none"><PenandaWaktu teks="masa kuliah" /></Sequence>
    </AbsoluteFill>
  );
};

/** jendela bidik kamera (REC) */
const Bidik: React.FC = () => {
  const fr = useCurrentFrame();
  const kedip = Math.floor(fr / 12) % 2 === 0;
  const sudut = (x: number, y: number, sx: number, sy: number) => <path d={`M${x} ${y + sy * 90} L${x} ${y} L${x + sx * 90} ${y}`} fill="none" stroke="#FFFFFF" strokeWidth={8} />;
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
      {sudut(70, 180, 1, 1)}
      {sudut(1010, 180, -1, 1)}
      {sudut(70, 1500, 1, -1)}
      {sudut(1010, 1500, -1, -1)}
      {kedip && <circle cx={130} cy={250} r={16} fill="#E2574C" />}
      <text x={160} y={264} fontFamily={TEBAL} fontWeight={900} fontSize={42} fill="#FFFFFF">REC</text>
      <text x={720} y={264} fontFamily={TEBAL} fontWeight={900} fontSize={38} fill="#FFFFFF">00:00:0{Math.floor(fr / 30)}</text>
      <path d="M520 840 L560 840 M540 820 L540 860" stroke="#FFFFFF" strokeWidth={5} />
    </svg>
  );
};

/** 8. "Jadi videografer." + "Di satu lokasi syuting..." Lokasi syuting sore (3D), kamera dorong ke gua, cahaya dari lensa */
const GUA_POS: V3 = [0, 0, 0];
const AdeganLokasi: React.FC = () => {
  const T = useT();
  const bidik = T >= V(34.61) - 0.05 && T < V(35.6);
  const flash = interpolate(T, [V(34.61), V(34.61) + 0.25], [1, 0], clamp);
  const dorong = halus(V(35.4), PORTAL0, T, Easing.inOut(Easing.cubic));
  const k: Kam = {
    pos: lerp3([1.9, 1.5, 2.2], [0.46, 2.15, 11.6], dorong),
    lihat: lerp3([0.0, 1.35, 0.6], [0.46, 2.15, 0], dorong),
    fov: 38,
  };
  const silau = interpolate(T, [V(36.6), PORTAL0], [0, 1], clamp);
  return (
    <AbsoluteFill style={{ filter: `brightness(${1 + silau * 0.12}) saturate(${1 + silau * 0.15})` }}>
      <Kanvas bg="#F2A86E">
        <Kamera k={k} goyang={silau > 0.6 ? silau * 0.6 : 0} />
        <Cahaya hangat={1.05} />
        <directionalLight position={[8, 2.2, -6]} intensity={1.2} color="#FFB070" />
        <Langit stops={LANGIT_SORE} pos={[0, 5, -40]} skala={[160, 50]} />
        <Toon geo={G.kotak} warna="#B9955E" pos={[0, -0.05, 0]} skala={[60, 0.1, 60]} garis={0} />
        {[[-4, -6, 1.2], [-2.5, -9, 1.5], [3.5, -7, 1.3], [5, -10, 1.7], [-6, -4, 1.0], [7, -5, 1.1]].map(([x, z, s], i) => (
          <Pinus3D key={i} pos={[x, 0, z]} s={s} />
        ))}
        <Anak3D {...GUA_D} pos={GUA_POS} rotY={0.55} ekspresi={silau > 0.4 ? "kaget" : "senyum"} tanganDepan={[0.45, 0.55]} lirikKe={silau > 0.4 ? -0.6 : 0.6} />
        <Tripod3D pos={[0.48, 0, 0.32]} rotY={0.55} flash={flash} />
        <Glow pos={[0.62, 1.33, 0.62]} size={0.6 + silau * 3} warna="#FFF3C9" opacity={silau * 0.8} />
      </Kanvas>
      {bidik && <Bidik />}
      <Sinar warna="255,200,140" kuat={0.2} sudut={-25} />
      <Vignette kuat={0.35} />
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------------ DUNIA 2D (dunia kedua)
// posisi gua 2D disamain sama posisi gua 3D di frame terakhir AdeganLokasi (diukur dari hasil render)
const GX = 430;
const GY = 1475;
const GS = 1.08;
const PORTAL_C: [number, number] = [GX, GY - 300];

const Dunia2D: React.FC = () => {
  const T = useT();
  const cahaya = interpolate(T, [KETEMU - 0.2, KETEMU + 0.6], [0, 1], clamp);
  const diaMuncul = interpolate(T, [PORTAL1 - 0.3, KETEMU], [0, 1], clamp);
  const malu = interpolate(T, [KETEMU + 0.3, KETEMU + 1.1], [0, 1], clamp);
  const zoom = halus(V(39.0), 45, T, Easing.inOut(Easing.quad));
  const lihatSekitar = T < KETEMU ? Math.sin((T - PORTAL0) * 3) * 0.8 : 1;
  const peach = interpolate(T, [V(39.2), 44.2], [0, 0.35], clamp);
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <AbsoluteFill style={{ transform: `scale(${1 + zoom * 0.42})`, transformOrigin: `${GX + 40}px ${GY - 470}px` }}>
        <LatarSenja2D t={T} geser={-(T - PORTAL0) * 6} cahaya={cahaya} />
        <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
          <Orang2D x={705} y={1440} skala={0.9} gayaRambut="panjang" rok="#000" siluet="#5B3A44" opacity={diaMuncul} napas={Math.sin(T * 2) * 0.5 + 0.5} />
          <Tripod2D x={GX + 120} y={GY} skala={1.0} rec />
          <Orang2D x={GX} y={GY} skala={GS} kacamata tanganKanan={0.55 * (1 - malu * 0.6)} lirik={lihatSekitar} malu={malu} senyum napas={Math.sin(T * 2.4) * 0.5 + 0.5} nengok={T > KETEMU ? 0.6 : 0} />
          {/* sinar halus di sekitar dia */}
          <circle cx={705} cy={1000} r={140 + cahaya * 60} fill="#FFE6B0" opacity={0.18 * cahaya} />
        </svg>
        <Kilau2D t={T} />
      </AbsoluteFill>
      <AbsoluteFill style={{ background: "#FFB79A", mixBlendMode: "soft-light", opacity: peach }} />
      <Vignette kuat={0.35} warna="60,20,30" />
    </AbsoluteFill>
  );
};

/** portal: lingkaran bergelombang yang melebar dari badan gua; dalamnya dunia 2D */
const Portal: React.FC = () => {
  const T = useT();
  const r = interpolate(T, [PORTAL0, PORTAL1], [0, 2300], { ...clamp, easing: Easing.in(Easing.cubic) });
  const titik = [...Array(72)]
    .map((_, i) => {
      const a = (i / 72) * Math.PI * 2;
      const rr = r * (1 + 0.06 * Math.sin(a * 7 + T * 9) + 0.03 * Math.sin(a * 13 - T * 6));
      return `${PORTAL_C[0] + Math.cos(a) * rr}px ${PORTAL_C[1] + Math.sin(a) * rr}px`;
    })
    .join(", ");
  const selesai = T >= PORTAL1;
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ clipPath: selesai ? undefined : `polygon(${titik})` }}>
        <Dunia2D />
      </AbsoluteFill>
      {!selesai && r > 0 && (
        <>
          <div style={{ position: "absolute", left: PORTAL_C[0] - r, top: PORTAL_C[1] - r, width: 2 * r, height: 2 * r, borderRadius: "50%", border: `${Math.min(26, 6 + r * 0.03)}px solid #FFF3C9`, boxShadow: "0 0 80px 40px rgba(255,214,140,.75), inset 0 0 80px 30px rgba(255,214,140,.65)" }} />
          <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, mixBlendMode: "screen" }}>
            {[...Array(40)].map((_, i) => {
              const a = (i / 40) * Math.PI * 2 + T * (i % 2 ? 2 : -2);
              const rr = r + (hash(i) - 0.5) * 120;
              return <circle key={i} cx={PORTAL_C[0] + Math.cos(a) * rr} cy={PORTAL_C[1] + Math.sin(a) * rr} r={4 + hash(i * 3) * 8} fill="#FFF6D8" opacity={0.9} />;
            })}
          </svg>
        </>
      )}
      {/* kilat putih tipis pas portal mulai */}
      <AbsoluteFill style={{ background: "#FFF6E0", opacity: interpolate(T, [PORTAL0, PORTAL0 + 0.08, PORTAL0 + 0.45], [0, 0.55, 0], clamp), pointerEvents: "none" }} />
    </AbsoluteFill>
  );
};

/** tulisan penutup babak */
const PenutupBabak: React.FC = () => {
  const T = useT();
  const o = interpolate(T, [42.9, 43.5], [0, 1], clamp);
  const gelap = interpolate(T, [44.3, 45], [0, 1], clamp);
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", left: 0, right: 0, top: 300, textAlign: "center", opacity: o, transform: `translateY(${(1 - o) * 20}px)` }}>
        <div style={{ fontFamily: TEBAL, fontWeight: 900, fontSize: 40, letterSpacing: 10, color: "#FFF3E2", textShadow: "0 3px 0 rgba(60,20,30,.5)" }}>BABAK 2</div>
        <div style={{ fontFamily: TANGAN, fontWeight: 700, fontSize: 150, color: "#FFFDF6", lineHeight: 1, textShadow: "0 6px 0 rgba(60,20,30,.45), 0 0 40px rgba(255,180,150,.6)" }}>Dia</div>
      </div>
      <AbsoluteFill style={{ background: "#000", opacity: gelap }} />
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------------ KOMPOSISI
export const Ep07: React.FC<{ musik: boolean }> = ({ musik }) => {
  const AKHIR = EP07_FRAMES / FPS;
  const HANGAT = V(29.1) - 0.3;
  const ROMANTIS = PORTAL0 + 0.6;
  return (
    <AbsoluteFill style={{ backgroundColor: "#000" }}>
      <Halus dari={0} sampai={POT1} masuk={0}><AdeganHook /></Halus>
      <Halus dari={POT1} sampai={POT1 + 1} masuk={0}><KartuJudul part={7} /></Halus>
      <Halus dari={V(4.05)} sampai={V(7.4)} masuk={0.25}><AdeganJajan /></Halus>
      <Halus dari={V(7.4)} sampai={V(11.75)} masuk={0.25}><AdeganTegur /></Halus>
      <Halus dari={V(11.75)} sampai={V(13.95)} masuk={0.25}><AdeganMarah /></Halus>
      <Halus dari={V(13.95)} sampai={V(19.95)} masuk={0.3}><AdeganTempelan /></Halus>
      <Halus dari={V(19.95)} sampai={V(26.2)} masuk={0.5}><AdeganPengakuan /></Halus>
      <Halus dari={V(26.2)} sampai={V(29.1)} masuk={0.5}><AdeganJugaAnak /></Halus>
      <Halus dari={V(29.1)} sampai={V(32.4)} masuk={0.5}><AdeganRumah /></Halus>
      <Halus dari={V(32.4)} sampai={V(34.5)} masuk={0.35}><AdeganBus /></Halus>
      <Halus dari={V(34.5)} sampai={PORTAL1 + 0.1} masuk={0.25}><AdeganLokasi /></Halus>
      <Halus dari={PORTAL0} sampai={AKHIR} masuk={0}><Portal /></Halus>

      <Halus dari={3.0} sampai={V(19.95)} masuk={0}><TempelanKata /></Halus>
      <Halus dari={V(16.25)} sampai={V(18.3)} masuk={0}><AbsenKomen /></Halus>
      <Halus dari={42.5} sampai={AKHIR} masuk={0}><PenutupBabak /></Halus>
      <Butiran />
      <Subtitle potongan={POTONGAN} kuning={kuning} />

      {/* narasi: 3 potong (kartu judul + jeda portal) */}
      <Sequence durationInFrames={f(POT1)} layout="none">
        <Audio src={staticFile("ep07/narasi.mp3")} trimAfter={f(POT1)} />
      </Sequence>
      <Sequence from={f(V(POT1))} durationInFrames={f(JEDA_A) - f(POT1)} layout="none">
        <Audio src={staticFile("ep07/narasi.mp3")} trimBefore={f(POT1)} trimAfter={f(JEDA_A)} />
      </Sequence>
      <Sequence from={f(V(JEDA_A))} layout="none">
        <Audio src={staticFile("ep07/narasi.mp3")} trimBefore={f(JEDA_A)} />
      </Sequence>

      {/* efek suara */}
      {TEMPELAN.map((n, i) => (
        <Sfx key={i} at={V(n.a)} file="pop.mp3" level={-45} />
      ))}
      <Sfx at={POT1 + 0.03} file="ding.mp3" level={-38} />
      <Sfx at={V(4.2)} file="kresek.wav" level={-45} />
      <Sfx at={V(7.5)} file="prang.wav" level={-46} />
      <Sfx at={V(11.85)} file="coretan-omelan.wav" level={-45} potong={1.9} />
      <Sfx at={V(16.25)} file="pop.mp3" level={-43} />
      {TEMPELAN.map((_, i) => (
        <Sfx key={`j${i}`} at={JATUH + i * 0.18} file="whoosh.mp3" level={-50} />
      ))}
      <Sfx at={V(20.05) - 0.1} file="piano1.wav" level={-42} />
      <Sfx at={V(24.48)} file="piano2.wav" level={-43} />
      <Sfx at={V(26.2)} file="kota.wav" level={-48} potong={2.8} />
      <Sfx at={V(28.0)} file="piano3.wav" level={-43} />
      <Sfx at={V(34.61)} file="shutter.wav" level={-40} />
      <Sfx at={V(36.3)} file="riser.mp3" level={-44} potong={1.9} />
      <Sfx at={PORTAL0} file="sihir.mp3" level={-40} />
      <Sfx at={PORTAL0 + 0.1} file="surgawi.mp3" level={-41} potong={2.6} />
      <Sfx at={KETEMU} file="jantung.mp3" level={-42} potong={1.3} />
      <Sfx at={KETEMU + 0.6} file="kilau.mp3" level={-46} />

      {/* musik (versi Shorts) */}
      {musik && (
        <>
          {/* ringan pas montase "gapapa kok", mati pas "Tapi sebenernya..." */}
          <Sequence durationInFrames={f(V(18.3))} layout="none">
            <Audio src={staticFile("ep07/sfx/musik-apple-pie.m4a")} volume={(fr) => gain("musik-apple-pie.m4a", -34) * interpolate(fr, [0, 15, f(POT1), f(POT1 + 0.2), f(POT1 + 1), f(V(17.4)), f(V(18.3))], [0.3, 0.7, 0.7, 0.4, 1, 1, 0], clamp)} />
          </Sequence>
          {/* hangat dari "Itu rumah gua", hilang pas masuk portal */}
          <Sequence from={f(HANGAT)} durationInFrames={f(PORTAL0 + 0.4 - HANGAT)} layout="none">
            <Audio src={staticFile("ep07/sfx/musik-hangat.m4a")} volume={(fr) => gain("musik-hangat.m4a", -32) * interpolate(fr, [0, f(1.2), f(PORTAL0 - 0.6 - HANGAT), f(PORTAL0 + 0.4 - HANGAT)], [0, 1, 1, 0], clamp)} />
          </Sequence>
          {/* dunia kedua: musik romantis */}
          <Sequence from={f(ROMANTIS)} layout="none">
            <Audio src={staticFile("ep07/sfx/musik-romantis.mp3")} volume={(fr) => gain("musik-romantis.mp3", -37) * interpolate(fr, [0, f(0.8), f(AKHIR - 1.0 - ROMANTIS), f(AKHIR - ROMANTIS)], [0, 1, 1, 0], clamp)} />
          </Sequence>
        </>
      )}
    </AbsoluteFill>
  );
};
