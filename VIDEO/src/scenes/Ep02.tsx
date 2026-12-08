// SULUNG Part 2 — "Rumah yang nggak pernah sepi". Gaya 3D kartun mainan (sama kayak Ep01v2).
// Narasi: public/ep02/narasi.mp3 (dari user, 44,5 dtk). Sound: public/ep02/sfx (dari folder SOUND user).
// Timing kalimat dari silencedetect ffmpeg (bukan transkrip).
// Waktu video: +1 dtk kartu judul setelah "Harusnya.", +1,4 dtk beku (Mama muncul di pintu) setelah "Ribut satu rumah."
import { loadFont } from "@remotion/google-fonts/Montserrat";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import React from "react";
import { AbsoluteFill, Audio, Easing, interpolate, Sequence, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import * as THREE from "three";
import { Anak3D, type Anak3DProps } from "../tiga/Anak3D";
import { RuangTamu, RumahBoneka } from "../tiga/Ruangan";
import { G, Rata, Toon } from "../tiga/toon";

const { fontFamily: TEBAL } = loadFont("normal", { weights: ["900"], subsets: ["latin"] });

export const EP02_FPS = 30;
export const EP02_FRAMES = 1440; // 48 detik

const FPS = EP02_FPS;
const W = 1080;
const H = 1920;
const f = (s: number) => Math.round(s * FPS);
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

/** potongan narasi */
const POT1 = 5.75; // abis "Harusnya." -> kartu judul 1 dtk
const POT2 = 32.6; // abis "Ribut satu rumah." -> beku 1,4 dtk
const BEKU = 1.4;
/** waktu audio -> waktu video */
const V = (a: number) => (a < POT1 ? a : a < POT2 ? a + 1 : a + 1 + BEKU);
const BEKU_DARI = POT2 + 1; // 33.6 (waktu video)
const BEKU_SAMPAI = BEKU_DARI + BEKU; // 35.0

// ------------------------------------------------------------------ SUARA
// Narasi rata-rata -23.9 dB. Efek suara standar -40 dB (±15 dB di bawah narasi), sesuai feedback user Ep 1.
const DB: Record<string, number> = {
  "pop.mp3": -21.0, "pop2.mp3": -22.4, "whoosh.mp3": -19.1, "woosh.mp3": -23.8, "buzzer.mp3": -9.5,
  "flashback.mp3": -20.6, "strings.wav": -21.6, "pluck.wav": -22.4, "musik-apple-pie.m4a": -12.5, "ding.mp3": -26.2,
  "boing.mp3": -18.8, "lompat.wav": -18.5,
  "krik.mp3": -26.0, "bangun.wav": -24.0, "alarm.mp3": -6.0, "makan.mp3": -28.2, "bel-tinju.mp3": -23.3,
  "splat.mp3": -22.4, "splat2.mp3": -21.0, "kalah.mp3": -16.0, "kilau.mp3": -26.1, "musik-lucu.mp3": -11.9,
  "whoosh2.mp3": -19.1, "ngorok.mp3": -20.8,
};
const gain = (file: string, target: number) => Math.pow(10, (target - (DB[file] ?? -20)) / 20);
const SFX = -40;

const Sfx: React.FC<{ at: number; file: string; level?: number; potong?: number }> = ({ at, file, level = SFX, potong }) => (
  <Sequence from={f(at)} durationInFrames={potong ? f(potong) : undefined} layout="none">
    <Audio
      src={staticFile(`ep02/sfx/${file}`)}
      volume={(fr) => gain(file, level) * (potong ? interpolate(fr, [f(potong) - 8, f(potong)], [1, 0], clamp) : 1)}
    />
  </Sequence>
);

// ------------------------------------------------------------------ SUBTITLE
type Frasa = [string, number, number]; // teks, mulai, selesai (waktu AUDIO)
const FRASA: Frasa[] = [
  ["lima cowok disuruh ngecat rumah bareng", 0.05, 2.5],
  ["harusnya kerja sama", 2.88, 4.36],
  ["harusnya.", 4.84, 5.66],
  ["tapi bentar", 6.11, 6.65],
  ["kita mulai dari pagi dulu", 7.0, 8.16],
  ["tiap subuh,", 8.55, 9.35],
  ["mama udah bangun duluan", 9.59, 10.84],
  ["bersih-bersih rumah sendirian", 11.06, 12.54],
  ["abis itu,", 12.77, 13.22],
  ["giliran kita berenam yang dibangunin", 13.34, 15.6],
  ["ayah, gua, sama empat adik gua", 15.78, 17.99],
  ["dengan kehebohan khas mama", 18.45, 20.19],
  ["terus kita sarapan bareng", 20.44, 22.04],
  ["nah.", 22.29, 22.6],
  ["balik ke soal cat", 22.75, 23.62],
  ["ini pas mau lebaran, tahun ini", 23.89, 25.51],
  ["harusnya kerja sama", 25.78, 27.11],
  ["yang ada malah berantem", 27.31, 28.55],
  ["babang sama dedek?", 28.78, 29.8],
  ["lempar-lemparan cat", 30.03, 31.02],
  ["ribut satu rumah", 31.29, 32.44],
  ["ujung-ujungnya?", 32.8, 33.57],
  ["ya dimarahin mama", 33.91, 35.13],
  ["terus ngerjain lagi", 35.48, 36.78],
  ["bareng-bareng", 36.99, 37.82],
  ["rumah gua nggak pernah sepi", 38.07, 39.46],
  ["itu lebaran terakhir sebelum gua merantau", 39.85, 42.02],
  ["...dan gua belum selesai cerita", 42.42, 44.27],
];

const potongKata = (fr: Frasa[]) => {
  const out: { teks: string; dari: number; sampai: number }[] = [];
  for (const [teks, a0, a1] of fr) {
    const kata = teks.split(" ");
    const grup: string[] = [];
    for (let i = 0; i < kata.length; i++) {
      const k = kata[i];
      const nx = kata[i + 1];
      if (nx && k.length + nx.length <= 11) {
        grup.push(`${k} ${nx}`);
        i++;
      } else grup.push(k);
    }
    const total = grup.reduce((s, g) => s + g.length, 0);
    let t = V(a0);
    const durasi = V(a1) - V(a0);
    for (const g of grup) {
      const d = (g.length / total) * durasi;
      out.push({ teks: g.toUpperCase(), dari: t, sampai: t + d });
      t += d;
    }
  }
  return out;
};
const POTONGAN = potongKata(FRASA);

const Subtitle: React.FC = () => {
  const fr = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = fr / fps;
  const idx = POTONGAN.findIndex((c, i) => t >= c.dari && t < Math.min(POTONGAN[i + 1]?.dari ?? Infinity, c.sampai + 0.3));
  if (idx < 0) return null;
  const p = POTONGAN[idx];
  const s = spring({ frame: fr - f(p.dari), fps, config: { damping: 11, stiffness: 260, mass: 0.5 } });
  const kuning = p.teks.startsWith("HARUSNYA") || p.teks.includes("TERAKHIR") || p.teks.startsWith("BARENG");
  const ukuran = Math.min(104, 880 / (p.teks.length * 0.66));
  return (
    <div
      style={{
        position: "absolute",
        left: 60,
        right: 140,
        top: 1120,
        textAlign: "center",
        fontFamily: TEBAL,
        fontWeight: 900,
        fontSize: ukuran,
        lineHeight: 1,
        color: kuning ? "#FFD23F" : "#FFFFFF",
        WebkitTextStroke: "14px #111",
        paintOrder: "stroke fill",
        letterSpacing: -1,
        textShadow: "0 8px 0 rgba(0,0,0,.35)",
        transform: `scale(${0.7 + 0.3 * s})`,
      }}
    >
      {p.teks}
    </div>
  );
};

/** Penanda waktu di pojok kiri atas (jauh dari tombol kanan) */
const PenandaWaktu: React.FC<{ teks: string }> = ({ teks }) => {
  const fr = useCurrentFrame();
  const s = spring({ frame: fr, fps: FPS, config: { damping: 14, stiffness: 150 } });
  return (
    <div
      style={{
        position: "absolute",
        left: 60,
        top: 190 - (1 - s) * 40,
        opacity: s,
        padding: "14px 30px",
        background: "#FFFDF6",
        border: "6px solid #1d1915",
        borderRadius: 40,
        fontFamily: TEBAL,
        fontWeight: 900,
        fontSize: 40,
        color: "#1d1915",
        transform: "rotate(-2deg)",
        boxShadow: "0 8px 0 rgba(0,0,0,.25)",
      }}
    >
      {teks}
    </div>
  );
};

// ------------------------------------------------------------------ KAMERA + CAHAYA
type V3 = [number, number, number];
type Kam = { pos: V3; lihat: V3; fov?: number };
const Kamera: React.FC<{ k: Kam; goyang?: number }> = ({ k, goyang = 0 }) => {
  const { camera } = useThree();
  const fr = useCurrentFrame();
  const cam = camera as THREE.PerspectiveCamera;
  const gx = goyang * Math.sin(fr * 2.1) * 0.06;
  const gy = goyang * Math.cos(fr * 2.7) * 0.05;
  cam.position.set(k.pos[0] + gx, k.pos[1] + gy, k.pos[2]);
  cam.fov = k.fov ?? 38;
  cam.updateProjectionMatrix();
  cam.lookAt(new THREE.Vector3(k.lihat[0] + gx, k.lihat[1] + gy, k.lihat[2]));
  return null;
};
const lerp3 = (a: V3, b: V3, p: number): V3 => [a[0] + (b[0] - a[0]) * p, a[1] + (b[1] - a[1]) * p, a[2] + (b[2] - a[2]) * p];

const Cahaya: React.FC<{ hangat?: number }> = ({ hangat = 1 }) => (
  <>
    <hemisphereLight args={["#FFF4E0", "#C99A6B", 2.0 * hangat]} />
    <ambientLight intensity={0.35} />
    <directionalLight position={[-4, 7, 5]} intensity={2.0 * hangat} color="#FFE2B8" castShadow shadow-mapSize-width={2048} shadow-mapSize-height={2048} shadow-bias={-0.0008} shadow-normalBias={0.04} />
    <directionalLight position={[5, 3, 4]} intensity={0.5} color="#C9DFFF" />
  </>
);

const Kanvas: React.FC<{ bg?: string; children: React.ReactNode; style?: React.CSSProperties }> = ({ bg = "#F1E3CB", children, style }) => (
  <ThreeCanvas width={W} height={H} shadows gl={{ antialias: true }} style={style}>
    <color attach="background" args={[bg]} />
    {children}
  </ThreeCanvas>
);

// ------------------------------------------------------------------ PEMERAN
type Pemeran = Anak3DProps & { x: number };
/** Versi kecil (pagi di rumah, kenangan dulu). Sama kayak Ep 1. */
const KECIL: Pemeran[] = [
  { x: -1.5, kaos: "#FFFFFF", rambut: "belahSamping", tinggi: 1 }, // gua
  { x: -0.72, kaos: "#C0503E", rambut: "cepak", tinggi: 1, lebar: 1.22 }, // adik kedua
  { x: 0.05, kaos: "#3E6E8C", rambut: "jabrik", tinggi: 0.86 }, // adik ketiga
  { x: 0.72, kaos: "#F2B544", rambut: "mangkok", tinggi: 0.76 }, // Babang
  { x: 1.32, kaos: "#F2B544", rambut: "mangkok", tinggi: 0.76 }, // Dedek
];
/** Versi sekarang (menjelang Lebaran 2026): gua yang dulu pakai kacamata bening, adik kedua setinggi gua & lebih kekar,
 *  adik ketiga sebahu gua, si kembar hampir setinggi adik ketiga. */
const DEWASA: Pemeran[] = [
  { x: -1.75, kaos: "#FFFFFF", rambut: "belahSamping", tinggi: 1, kacamata: "bening" },
  { x: -0.85, kaos: "#C0503E", rambut: "cepak", tinggi: 1, lebar: 1.3 },
  { x: 0.02, kaos: "#3E6E8C", rambut: "jabrik", tinggi: 0.9 },
  { x: 0.8, kaos: "#F2B544", rambut: "mangkok", tinggi: 0.86 },
  { x: 1.55, kaos: "#F2B544", rambut: "mangkok", tinggi: 0.86 },
];
const AYAH: Anak3DProps = { kaos: "#6E7F6A", rambut: "cepak", tinggi: 1.16, lebar: 1.25 };
const MAMA: Anak3DProps = { kaos: "#C46A5A", rambut: "panjang", tinggi: 1.08, lebar: 1.15, hijab: "#9E4F6E" };

const WARNA_CAT = ["#E2574C", "#3E8FD8", "#F2C230", "#5DBB63", "#B46ACB"];
const MINT = "#9FD8C8";

// ------------------------------------------------------------------ PROPERTI
/** kuas di tangan kanan. Ditaruh di luar Anak3D, jadi ikut skala tinggi sendiri. */
const Kuas: React.FC<{ p: Pemeran; warna: string; z?: number; angkat?: number }> = ({ p, warna, z = 0.3, angkat = 0 }) => {
  const t = p.tinggi ?? 1;
  const bw = 0.62 * (p.lebar ?? 1);
  return (
    <group position={[p.x + (bw / 2 + 0.12) * t, (0.74 + angkat) * t, z + 0.12]} scale={t} rotation={[0.3, 0, -0.25]}>
      <Toon geo={G.tabung} warna="#B9774A" skala={[0.05, 0.38, 0.05]} garis={0.12} />
      <Toon geo={G.kotakTumpul} warna="#3a312b" pos={[0, 0.23, 0]} skala={[0.14, 0.1, 0.07]} garis={0.08} />
      <Toon geo={G.kotakTumpul} warna={warna} pos={[0, 0.32, 0]} skala={[0.14, 0.1, 0.07]} garis={0.08} />
    </group>
  );
};

const Kaleng: React.FC<{ pos: V3; warna: string }> = ({ pos, warna }) => (
  <group position={pos}>
    <Toon geo={G.tabung} warna="#C9CED4" pos={[0, 0.22, 0]} skala={[0.42, 0.44, 0.42]} />
    <Rata geo={G.lingkaran} warna={warna} pos={[0, 0.445, 0]} rot={[-Math.PI / 2, 0, 0]} skala={0.36} />
    <Rata geo={G.kotak} warna={warna} pos={[0, 0.26, 0.215]} skala={[0.3, 0.16, 0.01]} />
  </group>
);

const Sapu: React.FC<{ rot: number }> = ({ rot }) => (
  <group rotation={[0, 0, rot]}>
    <Toon geo={G.tabung} warna="#C79A5B" pos={[0, 0.75, 0]} skala={[0.06, 1.5, 0.06]} garis={0.1} />
    <Toon geo={G.kerucut} warna="#E3C47A" pos={[0, 0.1, 0]} rot={[0, 0, 0]} skala={[0.45, 0.35, 0.18]} />
  </group>
);

type Cipratan = { x: number; y: number; r: number; warna: string; dari: number };
/** Set ngecat: lantai, dinding lama yang pudar, belang-belang, cat rata (mint), pintu, cipratan */
const SetCat: React.FC<{ t: number; belang?: number; rata?: number; cipratan?: Cipratan[]; pintu?: number }> = ({ t, belang = 0, rata = 0, cipratan = [], pintu = 0 }) => {
  const LAPIS: { x: number; y: number; w: number; h: number; c: string }[] = [
    { x: -2.6, y: 1.7, w: 1.4, h: 1.9, c: WARNA_CAT[0] },
    { x: -0.9, y: 2.3, w: 1.1, h: 2.2, c: WARNA_CAT[1] },
    { x: 0.4, y: 1.4, w: 1.6, h: 1.3, c: WARNA_CAT[2] },
    { x: 1.8, y: 2.5, w: 1.2, h: 1.8, c: WARNA_CAT[3] },
    { x: -1.7, y: 3.6, w: 2.0, h: 0.9, c: WARNA_CAT[4] },
    { x: 0.9, y: 3.5, w: 1.3, h: 1.1, c: WARNA_CAT[0] },
    { x: -0.2, y: 0.8, w: 1.2, h: 0.9, c: WARNA_CAT[3] },
  ];
  const lebarRata = 10 * rata;
  return (
    <group>
      <Toon geo={G.kotak} warna="#CDB89A" pos={[0, -0.05, 3]} skala={[30, 0.1, 30]} garis={0} />
      {[...Array(10)].map((_, i) => (
        <Rata key={i} geo={G.kotak} warna="#B9A383" pos={[-7 + i * 1.5, 0.002, 2]} skala={[0.02, 0.01, 14]} />
      ))}
      {/* dinding lama, pudar */}
      <Toon geo={G.kotak} warna="#DCCFB8" pos={[0, 3, -1.2]} skala={[30, 6, 0.2]} garis={0} />
      <Rata geo={G.kotak} warna="#B3A58D" pos={[-3.2, 2.9, -1.09]} rot={[0, 0, 0.9]} skala={[0.6, 0.025, 0.01]} />
      <Rata geo={G.kotak} warna="#B3A58D" pos={[-3.0, 2.6, -1.09]} rot={[0, 0, -0.4]} skala={[0.4, 0.025, 0.01]} />
      <Rata geo={G.kotak} warna="#B3A58D" pos={[2.4, 3.8, -1.09]} rot={[0, 0, 0.3]} skala={[0.7, 0.025, 0.01]} />
      {/* belang-belang (muncul satu-satu) */}
      {LAPIS.map((l, i) => {
        const p = interpolate(belang * LAPIS.length - i, [0, 1], [0, 1], clamp);
        if (p <= 0) return null;
        return <Rata key={i} geo={G.bidang} warna={l.c} pos={[l.x, l.y, -1.085 + i * 0.001]} rot={[0, 0, (i % 3) * 0.05 - 0.05]} skala={[l.w * p, l.h, 1]} />;
      })}
      {/* cipratan di dinding */}
      {cipratan.map((c, i) => {
        if (t < c.dari) return null;
        const s = interpolate(t - c.dari, [0, 0.12], [0.3, 1], clamp);
        return (
          <group key={i} position={[c.x, c.y, -1.07 + i * 0.0005]}>
            <Rata geo={G.lingkaran} warna={c.warna} skala={c.r * s} />
            {[0, 1, 2, 3].map((k) => (
              <Rata key={k} geo={G.lingkaran} warna={c.warna} pos={[Math.cos(k * 1.7 + i) * c.r * 0.75 * s, Math.sin(k * 1.7 + i) * c.r * 0.75 * s, 0]} skala={c.r * 0.28 * s} />
            ))}
          </group>
        );
      })}
      {/* cat rata mint, nutup dari kiri ke kanan */}
      {rata > 0 && <Rata geo={G.bidang} warna={MINT} pos={[-5 + lebarRata / 2, 2.5, -1.06]} skala={[lebarRata, 5, 1]} />}
      {/* pintu di kanan */}
      <group position={[-2.85, 0, -1.08]}>
        <Rata geo={G.bidang} warna="#3A2E26" pos={[0, 1.25, 0.005]} skala={[1.2, 2.5, 1]} />
        <Toon geo={G.kotak} warna="#8B5A3C" pos={[-0.66, 1.3, 0.05]} skala={[0.12, 2.6, 0.12]} garis={0.04} />
        <Toon geo={G.kotak} warna="#8B5A3C" pos={[0.66, 1.3, 0.05]} skala={[0.12, 2.6, 0.12]} garis={0.04} />
        <Toon geo={G.kotak} warna="#8B5A3C" pos={[0, 2.62, 0.05]} skala={[1.44, 0.12, 0.12]} garis={0.04} />
        <group position={[-0.6, 0, 0.06]} rotation={[0, -pintu * 1.7, 0]}>
          <Toon geo={G.kotak} warna="#B9774A" pos={[0.6, 1.25, 0]} skala={[1.2, 2.5, 0.06]} garis={0.03} />
          <Toon geo={G.bola} warna="#F2C230" pos={[1.05, 1.2, 0.06]} skala={0.08} garis={0.1} />
        </group>
      </group>
    </group>
  );
};

const BarisCat: React.FC<{
  t: number;
  ekspresi?: (i: number) => Anak3DProps["ekspresi"];
  lompat?: (i: number) => number;
  nunduk?: number;
  kuas?: boolean;
  noda?: boolean;
  z?: number;
}> = ({ t, ekspresi, lompat, nunduk = 0, kuas = true, noda = false, z = 0.3 }) => (
  <>
    {DEWASA.map((a, i) => (
      <group key={i}>
        <Anak3D
          {...a}
          pos={[a.x, Math.sin(t * 3 + i) * 0.01, z]}
          rotY={-a.x * 0.05}
          ekspresi={ekspresi ? ekspresi(i) : "senyum"}
          lompat={lompat ? lompat(i) : 0}
          nunduk={nunduk}
        />
        {kuas && <Kuas p={a} warna={WARNA_CAT[i]} z={z} angkat={lompat ? lompat(i) : 0} />}
        {noda && (
          <group position={[a.x, (lompat ? lompat(i) : 0), z]}>
            <Rata geo={G.lingkaran} warna={WARNA_CAT[(i + 2) % 5]} pos={[0.12 * (a.tinggi ?? 1), 1.0 * (a.tinggi ?? 1), 0.34]} skala={0.2} />
            <Rata geo={G.lingkaran} warna={WARNA_CAT[(i + 4) % 5]} pos={[-0.08, 1.55 * (a.tinggi ?? 1), 0.47]} skala={0.1} />
          </group>
        )}
      </group>
    ))}
  </>
);

// ------------------------------------------------------------------ ADEGAN
/** 1. Hook: kaleng cat, kuas, dinding kosong. Lima cowok berdiri. */
const AdeganHook: React.FC = () => {
  const fr = useCurrentFrame();
  const t = fr / FPS;
  let k: Kam;
  if (t < 2.75) {
    const p = interpolate(t, [0, 2.75], [0, 1], { ...clamp, easing: Easing.inOut(Easing.quad) });
    k = { pos: lerp3([-1.4, 3.6, 3.6], [1.1, 3.6, 3.6], p), lihat: lerp3([-1.4, 0, 1.2], [1.1, 0, 1.2], p), fov: 44 };
  } else if (t < 4.8) {
    const p = interpolate(t, [2.75, 4.8], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
    k = { pos: lerp3([0, 2.3, 13.0], [0, 2.1, 11.6], p), lihat: [0, 1.4, 0], fov: 40 };
  } else {
    k = { pos: [-0.4, 1.9, 7.2], lihat: [-0.4, 1.6, 0], fov: 40 };
  }
  const harusnya = t >= 4.8;
  return (
    <Kanvas>
      <Kamera k={k} />
      <Cahaya />
      <SetCat t={t} />
      {DEWASA.map((a, i) => (
        <Kaleng key={i} pos={[a.x, 0, 1.25]} warna={WARNA_CAT[i]} />
      ))}
      <BarisCat
        t={t}
        ekspresi={(i) => (harusnya && (i === 1 || i === 2) ? "lirik" : harusnya && i === 0 ? "datar" : "senyum")}
      />
    </Kanvas>
  );
};

/** Kartu judul */
const KartuJudul: React.FC = () => {
  const fr = useCurrentFrame();
  const s = spring({ frame: fr, fps: FPS, config: { damping: 12, stiffness: 140 } });
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", background: "#1E2B45" }}>
      <div style={{ fontFamily: TEBAL, fontWeight: 900, fontSize: 170, color: "#F2B544", transform: `scale(${0.6 + 0.4 * s})`, letterSpacing: 4, marginTop: -120 }}>
        SULUNG
      </div>
      <div style={{ fontFamily: TEBAL, fontWeight: 900, fontSize: 56, color: "#FFFFFF", opacity: interpolate(fr, [8, 16], [0, 1], clamp), letterSpacing: 6 }}>
        PART 2
      </div>
    </AbsoluteFill>
  );
};

/** 2. "Tapi bentar. Kita mulai dari pagi dulu." Mundur (rewind) ke rumah, subuh, langit masih gelap. */
const AdeganSubuhLuar: React.FC = () => {
  const fr = useCurrentFrame();
  const t = fr / FPS;
  const putar = interpolate(t, [0, 1.8], [0.5, -0.15], { ...clamp, easing: Easing.out(Easing.cubic) });
  const r = 17;
  const rewind = interpolate(t, [0, 0.45], [1, 0], clamp);
  return (
    <AbsoluteFill>
      <Kanvas bg="#26324F">
        <Kamera k={{ pos: [Math.sin(putar) * r, 3.6, Math.cos(putar) * r], lihat: [0, 2.2, 0], fov: 40 }} />
        <Cahaya hangat={0.45} />
        <RumahBoneka buka={0} />
        {/* bulan + bintang */}
        <Toon geo={G.bola} warna="#FFF3C9" pos={[-4.5, 8.5, -8]} skala={1.3} emissive="#FFF3C9" garis={0.03} />
        {[...Array(8)].map((_, i) => (
          <Rata key={i} geo={G.lingkaran} warna="#FFF3C9" pos={[-7 + i * 2.1, 7 + (i % 3) * 1.4, -10]} skala={0.12} />
        ))}
      </Kanvas>
      <AbsoluteFill style={{ background: "#26324F", mixBlendMode: "multiply", opacity: 0.35 }} />
      {rewind > 0 && (
        <AbsoluteFill style={{ background: `rgba(255,255,255,${rewind * 0.85})`, alignItems: "center", justifyContent: "center" }}>
          <div style={{ fontFamily: TEBAL, fontWeight: 900, fontSize: 220, color: "#1d1915", opacity: rewind }}>⏪</div>
        </AbsoluteFill>
      )}
    </AbsoluteFill>
  );
};

/** 3. Subuh. Mama udah bangun sendirian, nyapu. Ruang tamu masih remang biru. */
const AdeganMamaSubuh: React.FC = () => {
  const fr = useCurrentFrame();
  const t = fr / FPS;
  const ayun = Math.sin(t * 7.5) * 0.45;
  const jalan = interpolate(t, [0, 4.3], [1.4, -0.6], clamp);
  return (
    <AbsoluteFill>
      <Kanvas>
        <Kamera k={{ pos: lerp3([2.4, 2.0, 7.2], [1.2, 1.9, 6.2], Math.min(1, t / 4.3)), lihat: [jalan, 1.3, 0.5], fov: 40 }} />
        <Cahaya hangat={0.75} />
        <RuangTamu />
        <group position={[jalan, 0, 0.6]} rotation={[0, -0.35, 0]}>
          <Anak3D {...MAMA} ekspresi="senyum" tanganBeda={[0.15 + ayun * 0.2, 0.15 - ayun * 0.2]} />
          <group position={[0.45, 0, 0.45]}>
            <Sapu rot={ayun} />
          </group>
        </group>
      </Kanvas>
      <AbsoluteFill style={{ background: "#6F86C2", mixBlendMode: "multiply", opacity: 0.55 }} />
    </AbsoluteFill>
  );
};

/** 4. "Abis itu, giliran kita berenam yang dibangunin." Rumah boneka kebuka, semua tidur, mental bangun satu-satu (makin cepat). */
const BANGUN = [V(13.4), V(14.1), V(14.65), V(15.05), V(15.35), V(15.6)]; // gua, adik2, adik3, Ayah, Babang, Dedek
const AdeganDibangunin: React.FC = () => {
  const fr = useCurrentFrame();
  const t = fr / FPS + V(12.66);
  const KX = [-1.55, 0.65];
  const KY = [1.9, 0];
  const s0 = 0.5;
  const p = (i: number) => (t < BANGUN[i] ? 0 : spring({ frame: Math.round((t - BANGUN[i]) * FPS), fps: FPS, config: { damping: 10, stiffness: 190, mass: 0.5 } }));
  /** satu orang di kasur: tidur miring -> mental berdiri */
  const DiKasur: React.FC<{ props: Anak3DProps; x: number; y: number; z?: number; i: number; skala?: number }> = ({ props, x, y, z = -0.3, i, skala = s0 }) => {
    const q = p(i);
    const tinggiBadan = 2.3 * (props.tinggi ?? 1);
    const lompat = q > 0 && q < 0.9 ? Math.sin(q * Math.PI) * 0.9 : 0;
    return (
      <group position={[x, y + 0.34 * (1 - q), z + q * 0.7]} scale={skala}>
        <group position={[(tinggiBadan / 2) * (1 - q), lompat, 0]} rotation={[0, 0, (Math.PI / 2) * (1 - q)]}>
          <Anak3D {...props} ekspresi={q > 0 ? "kaget" : "nunduk"} tanganNaik={q > 0 && q < 1 ? 1 : 0} />
        </group>
      </group>
    );
  };
  const mamaX = interpolate(t, [V(12.66), BANGUN[5]], [-2.6, 2.4], clamp);
  return (
    <Kanvas bg="#BFD3EA">
      <Kamera k={{ pos: lerp3([0, 3.0, 13.5], [0, 2.8, 12.2], interpolate(t, [V(12.66), V(15.7)], [0, 1], clamp)), lihat: [0, 1.85, 0], fov: 40 }} />
      <Cahaya hangat={0.9} />
      <RumahBoneka buka={1} />
      <DiKasur props={KECIL[0]} x={KX[0]} y={KY[0]} i={0} />
      <DiKasur props={KECIL[1]} x={KX[1]} y={KY[0]} i={1} />
      <DiKasur props={KECIL[2]} x={KX[0]} y={KY[1]} i={2} />
      <DiKasur props={AYAH} x={KX[1]} y={KY[1]} i={3} />
      <DiKasur props={KECIL[3]} x={KX[1] - 0.45} y={KY[1] - 0.2} z={0.35} i={4} skala={0.45} />
      <DiKasur props={KECIL[4]} x={KX[1] + 0.25} y={KY[1] - 0.2} z={0.35} i={5} skala={0.45} />
      {/* Mama lari di depan rumah, tangan heboh */}
      <group position={[mamaX, 0, 1.9]} scale={0.5} rotation={[0, mamaX > 2.3 ? 0 : 0.9, 0]}>
        <Anak3D {...MAMA} ekspresi="kaget" tanganBeda={[0.5 + 0.4 * Math.sin(t * 18), 0.5 - 0.4 * Math.sin(t * 18)]} lompat={Math.abs(Math.sin(t * 12)) * 0.2} />
      </group>
    </Kanvas>
  );
};

/** 5. "Ayah, gua, sama empat adik gua." Barisan berenam, masih ngantuk, nongol satu-satu pas disebut. */
const AdeganBerenam: React.FC = () => {
  const fr = useCurrentFrame();
  const t = fr / FPS + V(15.7);
  const urut: { props: Anak3DProps; x: number; at: number }[] = [
    { props: AYAH, x: -1.5, at: V(15.82) },
    { props: KECIL[0], x: -0.7, at: V(16.4) },
    { props: KECIL[1], x: 0, at: V(17.0) },
    { props: KECIL[2], x: 0.65, at: V(17.3) },
    { props: KECIL[3], x: 1.2, at: V(17.55) },
    { props: KECIL[4], x: 1.7, at: V(17.8) },
  ];
  return (
    <Kanvas>
      <Kamera k={{ pos: lerp3([0.1, 2.3, 12.6], [0.1, 2.2, 11.8], interpolate(t, [V(15.7), V(18.3)], [0, 1], clamp)), lihat: [0.1, 1.35, 0], fov: 40 }} />
      <Cahaya />
      <RuangTamu />
      {urut.map((u, i) => {
        if (t < u.at) return null;
        const s = spring({ frame: Math.round((t - u.at) * FPS), fps: FPS, config: { damping: 9, stiffness: 180, mass: 0.5 } });
        return (
          <group key={i} position={[u.x, 0, 0.4]} scale={s}>
            <Anak3D {...u.props} ekspresi="nunduk" nunduk={0.45} rotY={-u.x * 0.06} />
          </group>
        );
      })}
    </Kanvas>
  );
};

/** 6. "Dengan kehebohan khas Mama." Close-up Mama heboh, kamera goyang. */
const AdeganMamaHeboh: React.FC = () => {
  const fr = useCurrentFrame();
  const t = fr / FPS;
  const g = Math.sin(t * 22);
  const zoom = interpolate(t, [0, 0.25], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
  return (
    <Kanvas bg="#FFD9A8">
      <Kamera k={{ pos: lerp3([0.3, 2.2, 6.8], [0.2, 2.25, 4.6], zoom), lihat: [0, 1.95, 0], fov: 38 }} goyang={0.8} />
      <Cahaya hangat={1.1} />
      <RuangTamu />
      <group position={[0, Math.abs(Math.sin(t * 10)) * 0.12, 0.6]}>
        <Anak3D {...MAMA} ekspresi="kaget" tanganBeda={[0.75 + 0.25 * g, 0.75 - 0.25 * g]} />
      </group>
    </Kanvas>
  );
};

/** 7. "Terus kita sarapan bareng." Meja makan penuh, tangan rebutan lauk. */
const AdeganSarapan: React.FC = () => {
  const fr = useCurrentFrame();
  const t = fr / FPS;
  return (
    <Kanvas>
      <Kamera k={{ pos: lerp3([0, 3.4, 11.8], [0, 3.1, 10.4], Math.min(1, t / 1.9)), lihat: [0, 1.25, 0], fov: 44 }} />
      <Cahaya hangat={1.08} />
      <RuangTamu />
      <Toon geo={G.kotakTumpul} warna="#B9774A" pos={[0, 0.95, 0]} skala={[4.4, 0.14, 1.6]} />
      {[-1.95, 1.95].map((x) => [-0.6, 0.6].map((z) => <Toon key={`${x}${z}`} geo={G.kotak} warna="#8B5A3C" pos={[x, 0.47, z]} skala={[0.14, 0.94, 0.14]} />))}
      {[-1.6, -0.8, 0, 0.8, 1.6].map((x, i) => (
        <Toon key={i} geo={G.tabung} warna="#FFFFFF" pos={[x, 1.05, 0.35]} skala={[0.5, 0.05, 0.5]} garis={0.04} />
      ))}
      <Toon geo={G.tabung} warna="#E9A23B" pos={[0, 1.16, 0]} skala={[0.7, 0.2, 0.7]} />
      <Toon geo={G.bola} warna="#F2C230" pos={[-0.15, 1.3, 0.05]} skala={0.22} garis={0.08} />
      <Toon geo={G.bola} warna="#E2574C" pos={[0.18, 1.3, -0.05]} skala={0.2} garis={0.08} />
      <group position={[-2.6, 0, 0.1]} rotation={[0, 0.9, 0]}>
        <Anak3D {...AYAH} ekspresi="senyum" />
      </group>
      <group position={[2.6, 0, 0.1]} rotation={[0, -0.9, 0]}>
        <Anak3D {...MAMA} ekspresi="senyum" tanganBeda={[0.3, 0.6 + 0.2 * Math.sin(t * 6)]} />
      </group>
      {KECIL.map((a, i) => {
        const raih = Math.max(0, Math.sin(t * 8 + i * 1.6));
        return (
          <group key={i} position={[(i - 2) * 0.8, 0, -0.95]}>
            <Anak3D {...a} ekspresi={raih > 0.6 ? "kaget" : "senyum"} tanganBeda={[0.1, raih * 0.9]} lompat={raih * 0.08} />
          </group>
        );
      })}
    </Kanvas>
  );
};

/** 8. "Nah. Balik ke soal cat. Ini pas mau Lebaran, tahun ini." Balik ke dinding, versi sekarang. */
const AdeganBalikCat: React.FC = () => {
  const fr = useCurrentFrame();
  const t = fr / FPS;
  const masuk = interpolate(t, [0, 0.35], [1, 0], clamp);
  const p = interpolate(t, [0, V(25.65) - V(22.17)], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
  return (
    <AbsoluteFill>
      <Kanvas>
        <Kamera k={{ pos: lerp3([0.0, 2.4, 13.5], [0, 2.1, 11.4], p), lihat: [0, 1.4, 0], fov: 40 }} />
        <Cahaya hangat={1.05} />
        <SetCat t={t} />
        {DEWASA.map((a, i) => (
          <Kaleng key={i} pos={[a.x, 0, 1.25]} warna={WARNA_CAT[i]} />
        ))}
        <BarisCat t={t} />
      </Kanvas>
      {masuk > 0 && <AbsoluteFill style={{ background: `rgba(255,255,255,${masuk})` }} />}
    </AbsoluteFill>
  );
};

/** 9. "Harusnya kerja sama. Yang ada malah berantem." Adik kedua vs adik ketiga jadi awan debu, dinding belang. */
const AdeganBerantem: React.FC = () => {
  const fr = useCurrentFrame();
  const t = fr / FPS;
  const dur = V(28.67) - V(25.65);
  const belang = interpolate(t, [0.2, dur - 0.3], [0, 1], clamp);
  const awan = t > 0.35;
  const stempel = t >= V(27.31) - V(25.65);
  const ss = stempel ? spring({ frame: fr - f(V(27.31) - V(25.65)), fps: FPS, config: { damping: 8, stiffness: 220 } }) : 0;
  return (
    <AbsoluteFill>
      <Kanvas>
        <Kamera k={{ pos: [0.2, 2.3, 10.6], lihat: [0, 1.6, 0], fov: 42 }} goyang={awan ? 0.6 : 0} />
        <Cahaya hangat={1.05} />
        <SetCat t={t} belang={belang} />
        {/* yang nggak ikut berantem */}
        {[0, 3, 4].map((i) => {
          const a = DEWASA[i];
          const l = i > 2 ? Math.max(0, Math.sin(t * 9 + i)) * 0.25 : 0;
          return (
            <group key={i}>
              <Anak3D {...a} pos={[a.x + (i === 0 ? -0.2 : 0.2), 0, 0.6]} rotY={i === 0 ? 0.3 : -0.3} ekspresi={i === 0 ? "datar" : "kaget"} lompat={l} tanganNaik={i > 2 ? l * 3 : 0} />
              <Kuas p={{ ...a, x: a.x + (i === 0 ? -0.2 : 0.2) }} warna={WARNA_CAT[i]} z={0.6} angkat={l} />
            </group>
          );
        })}
        {/* awan debu berantem: adik kedua + adik ketiga */}
        {awan ? (
          <group position={[-0.4, 0, 0.5]}>
            {[...Array(9)].map((_, i) => {
              const a = (i / 9) * Math.PI * 2 + t * 5;
              return (
                <Toon key={i} geo={G.bola} warna="#FFFDF6" pos={[Math.cos(a) * 0.75, 1.15 + Math.sin(a * 1.3) * 0.55, Math.sin(a) * 0.3]} skala={0.75 + 0.15 * Math.sin(t * 13 + i)} garis={0.05} />
              );
            })}
            {/* kepala & tangan nyembul dari awan */}
            <group position={[-0.55 + Math.sin(t * 17) * 0.15, 0.25, 0.55]} rotation={[0, 0, Math.sin(t * 9) * 0.3]}>
              <Anak3D {...DEWASA[1]} ekspresi="kaget" tanganNaik={1} />
            </group>
            <group position={[0.55 + Math.cos(t * 15) * 0.15, 0.35, 0.5]} rotation={[0, 0, Math.cos(t * 11) * 0.3]}>
              <Anak3D {...DEWASA[2]} ekspresi="kaget" tanganNaik={1} />
            </group>
            <group position={[Math.sin(t * 20) * 0.6, 2.0 + Math.cos(t * 20) * 0.2, 0.9]} rotation={[0, 0, t * 14]}>
              <Toon geo={G.tabung} warna="#B9774A" skala={[0.05, 0.42, 0.05]} garis={0.12} />
            </group>
          </group>
        ) : (
          [1, 2].map((i) => {
            const a = DEWASA[i];
            return (
              <group key={i}>
                <Anak3D {...a} pos={[a.x, 0, 0.3]} rotY={i === 1 ? 0.6 : -0.6} ekspresi="lirik" lirikKe={i === 1 ? 1 : -1} />
              </group>
            );
          })
        )}
      </Kanvas>
      {/* KERJA SAMA: ❌ */}
      <div style={{ position: "absolute", top: 250, left: 60, right: 140, textAlign: "center", fontFamily: TEBAL, fontWeight: 900, fontSize: 86, color: "#FFFFFF", WebkitTextStroke: "12px #111", paintOrder: "stroke fill" }}>
        KERJA SAMA:
        <span style={{ display: "inline-block", marginLeft: 20, transform: `scale(${ss}) rotate(-10deg)`, color: "#E2574C" }}>✖</span>
      </div>
    </AbsoluteFill>
  );
};

/** 10. "Babang sama Dedek? Lempar-lemparan cat. Ribut satu rumah." Gerak lambat, cipratan kena dinding, baju, gua. */
const T_LEMPAR = V(28.67);
const LEMPARAN: { dari: number; asal: V3; tuju: V3; warna: string; durasi: number }[] = [
  { dari: V(30.03), asal: [0.8, 1.6, 0.5], tuju: [-0.6, 3.1, -1.07], warna: WARNA_CAT[3], durasi: 0.55 },
  { dari: V(30.3), asal: [1.55, 1.6, 0.5], tuju: [1.0, 2.6, -1.07], warna: WARNA_CAT[1], durasi: 0.5 },
  { dari: V(30.55), asal: [0.8, 1.6, 0.5], tuju: [-1.68, 1.05, 0.62], warna: WARNA_CAT[0], durasi: 0.5 }, // kena baju gua
  { dari: V(31.3), asal: [1.55, 1.6, 0.5], tuju: [-2.4, 3.6, -1.07], warna: WARNA_CAT[4], durasi: 0.35 },
  { dari: V(31.5), asal: [0.8, 1.6, 0.5], tuju: [2.3, 1.8, -1.07], warna: WARNA_CAT[2], durasi: 0.3 },
  { dari: V(31.7), asal: [1.55, 1.6, 0.5], tuju: [0.1, 1.2, -1.07], warna: WARNA_CAT[0], durasi: 0.3 },
  { dari: V(31.9), asal: [0.8, 1.6, 0.5], tuju: [-1.2, 2.2, -1.07], warna: WARNA_CAT[1], durasi: 0.3 },
];
const CIPRATAN: Cipratan[] = LEMPARAN.filter((l) => l.tuju[2] < 0).map((l, i) => ({ x: l.tuju[0], y: l.tuju[1], r: 0.38 + (i % 3) * 0.1, warna: l.warna, dari: l.dari + l.durasi }));
const NODA_GUA_DARI = LEMPARAN[2].dari + LEMPARAN[2].durasi;

const AdeganLempar: React.FC<{ beku?: boolean }> = ({ beku = false }) => {
  const fr = useCurrentFrame();
  const tAsli = fr / FPS + (beku ? BEKU_DARI : T_LEMPAR);
  const t = beku ? BEKU_DARI : tAsli; // pas beku, waktunya berhenti
  const fase = t < V(30.03) ? 0 : t < V(31.29) ? 1 : 2; // 0 = kenalan kembar, 1 = gerak lambat, 2 = ribut
  let k: Kam;
  if (beku) k = { pos: [-0.5, 2.4, 11.0], lihat: [-0.6, 1.5, 0], fov: 44 };
  else if (fase === 0) k = { pos: lerp3([1.3, 1.8, 5.6], [1.2, 1.75, 4.9], interpolate(t, [T_LEMPAR, V(30.03)], [0, 1], clamp)), lihat: [1.15, 1.3, 0.3], fov: 38 };
  else if (fase === 1) {
    const p = interpolate(t, [V(30.03), V(31.29)], [0, 1], clamp);
    k = { pos: lerp3([2.6, 1.9, 7.5], [-0.6, 1.9, 7.0], p), lihat: lerp3([0.8, 1.7, 0], [-0.9, 1.6, 0], p), fov: 40 };
  } else k = { pos: [0.4, 2.4, 11.4], lihat: [0.1, 1.6, 0], fov: 42 };
  const ribut = fase === 2 && !beku;
  const pintu = beku ? interpolate(tAsli - BEKU_DARI, [0.1, 0.45], [0, 1], { ...clamp, easing: Easing.out(Easing.back(1.5)) }) : 0;
  const mamaMuncul = beku ? interpolate(tAsli - BEKU_DARI, [0.3, 0.6], [0, 1], clamp) : 0;
  return (
    <AbsoluteFill>
      <Kanvas>
        <Kamera k={k} goyang={ribut ? 0.7 : 0} />
        <Cahaya hangat={1.05} />
        <SetCat t={t} belang={1} cipratan={CIPRATAN} pintu={pintu} />
        {DEWASA.map((a, i) => {
          const l = ribut ? Math.max(0, Math.sin(t * 10 + i * 1.4)) * 0.4 : fase === 0 && i > 2 ? Math.max(0, Math.sin(t * 6 + i)) * 0.15 : 0;
          const kembar = i > 2;
          return (
            <group key={i}>
              <Anak3D
                {...a}
                pos={[a.x, 0, 0.3]}
                rotY={kembar ? (i === 3 ? 0.35 : -0.35) : -a.x * 0.05}
                ekspresi={i === 0 && t >= NODA_GUA_DARI ? "kaget" : kembar ? "senyum" : ribut ? "kaget" : "datar"}
                lompat={l}
                tanganNaik={kembar && fase >= 1 ? 1 : ribut ? l * 2.5 : 0}
              />
              {!kembar && <Kuas p={a} warna={WARNA_CAT[i]} z={0.3} angkat={l} />}
            </group>
          );
        })}
        {/* noda cat di baju gua */}
        {t >= NODA_GUA_DARI && (
          <group position={[DEWASA[0].x, 0, 0.3]}>
            <Rata geo={G.lingkaran} warna={WARNA_CAT[0]} pos={[0.06, 1.05, 0.34]} skala={interpolate(t - NODA_GUA_DARI, [0, 0.1], [0.1, 0.28], clamp)} />
            <Rata geo={G.lingkaran} warna={WARNA_CAT[0]} pos={[-0.12, 1.85, 0.5]} skala={0.08} />
          </group>
        )}
        {/* gumpalan cat yang lagi terbang (gerak lambat di fase 1) */}
        {LEMPARAN.map((l, i) => {
          const q = (t - l.dari) / l.durasi;
          if (q <= 0 || q >= 1) return null;
          const pos = lerp3(l.asal, l.tuju, q);
          pos[1] += Math.sin(q * Math.PI) * 0.9;
          return <Toon key={i} geo={G.bola} warna={l.warna} pos={pos} skala={[0.26, 0.2, 0.2]} rot={[0, 0, q * 4]} garis={0.08} />;
        })}
        {/* Mama di pintu (pas beku) */}
        {beku && mamaMuncul > 0 && (
          <group position={[-2.85, 0, -0.75 + mamaMuncul * 0.3]} rotation={[0, 0.3, 0]}>
            <Anak3D {...MAMA} ekspresi="datar" />
          </group>
        )}
      </Kanvas>
      {fase === 1 && !beku && (
        <div style={{ position: "absolute", top: 240, left: 70, fontFamily: TEBAL, fontWeight: 900, fontSize: 46, color: "#FFFFFF", WebkitTextStroke: "8px #111", paintOrder: "stroke fill", opacity: 0.9 }}>
          ▶ 0.25x
        </div>
      )}
      {beku && <AbsoluteFill style={{ background: "radial-gradient(ellipse at 55% 45%, rgba(0,0,0,0) 40%, rgba(20,12,5,.45) 100%)" }} />}
    </AbsoluteFill>
  );
};

/** coretan kusut buat omelan Mama */
const Omelan: React.FC = () => {
  const fr = useCurrentFrame();
  const panjang = 3200;
  const d = interpolate(fr, [0, 40], [panjang, 0], clamp);
  const s = spring({ frame: fr, fps: FPS, config: { damping: 10, stiffness: 200 } });
  return (
    <div style={{ position: "absolute", left: 360, top: 300, width: 520, height: 400, transform: `scale(${s}) rotate(${Math.sin(fr * 0.9) * 2}deg)` }}>
      <svg viewBox="0 0 520 400" width={520} height={400}>
        <path d="M60 60 Q260 0 460 60 Q540 200 460 300 L380 300 L420 390 L300 300 Q120 320 60 280 Q0 170 60 60 Z" fill="#FFFDF6" stroke="#1d1915" strokeWidth={12} strokeLinejoin="round" />
        <path
          d="M110 110 C160 60 200 190 240 110 S320 70 300 160 S170 220 210 150 S380 110 400 190 S250 260 190 220 S120 160 160 240 S340 250 410 230 S300 130 260 200 S150 120 120 180"
          fill="none"
          stroke="#1d1915"
          strokeWidth={10}
          strokeLinecap="round"
          strokeDasharray={panjang}
          strokeDashoffset={d}
        />
      </svg>
    </div>
  );
};

/** 11. "Ujung-ujungnya? Ya dimarahin Mama." Lima cowok belepotan nunduk, Mama dari belakang. */
const AdeganDimarahin: React.FC = () => {
  const fr = useCurrentFrame();
  const t = fr / FPS;
  const goyang = Math.sin(t * 20);
  const omel = t >= V(33.91) - BEKU_SAMPAI;
  return (
    <AbsoluteFill>
      <Kanvas>
        <Kamera k={{ pos: [1.6, 2.9, 10.2], lihat: [0.1, 1.3, 0.6], fov: 42 }} />
        <Cahaya hangat={1} />
        <SetCat t={99} belang={1} cipratan={CIPRATAN} pintu={1} />
        <BarisCat t={t} nunduk={0.9} ekspresi={() => "nunduk"} noda />
        <group position={[1.9, 0, 3.0]} rotation={[0, Math.PI + 0.3, 0]}>
          <Anak3D {...MAMA} tanganBeda={omel ? [0.55 + 0.25 * goyang, 0.75 - 0.25 * goyang] : [0.1, 0.1]} />
        </group>
      </Kanvas>
      {omel && (
        <Sequence from={f(V(33.91) - BEKU_SAMPAI)} layout="none">
          <Omelan />
        </Sequence>
      )}
    </AbsoluteFill>
  );
};

/** 12. "Terus ngerjain lagi. Bareng-bareng." Lima cowok satu baris dari belakang, dinding jadi rata. */
const AdeganBareng: React.FC = () => {
  const fr = useCurrentFrame();
  const t = fr / FPS;
  const dur = V(37.95) - V(35.3);
  const rata = interpolate(t, [0.3, dur - 0.1], [0, 1], { ...clamp, easing: Easing.inOut(Easing.quad) });
  return (
    <Kanvas bg="#F6DDAE">
      <Kamera k={{ pos: lerp3([0, 2.8, 9.4], [0, 2.6, 8.4], t / dur), lihat: [0, 2.0, -1], fov: 44 }} />
      <Cahaya hangat={1.15} />
      <SetCat t={99} belang={1} cipratan={CIPRATAN} rata={rata} />
      {DEWASA.map((a, i) => {
        const sapuan = Math.sin(t * 6 + i * 0.9);
        return (
          <group key={i}>
            <Anak3D {...a} pos={[a.x * 1.15, 0, -0.15]} rotY={Math.PI} tanganBeda={[0.55 + 0.25 * sapuan, 0.1]} />
          </group>
        );
      })}
    </Kanvas>
  );
};

/** 13. Narator "gua yang sekarang" (topi + kacamata bening): nengok ke belakang, senyum. */
const AdeganNarator: React.FC = () => {
  const fr = useCurrentFrame();
  const t = fr / FPS + V(37.95);
  const nengok = interpolate(t, [V(37.95) + 0.1, V(37.95) + 0.9], [Math.PI * 0.75, -0.15], { ...clamp, easing: Easing.inOut(Easing.cubic) });
  const p = interpolate(t, [V(37.95), V(42.25)], [0, 1], { ...clamp, easing: Easing.inOut(Easing.quad) });
  const terakhir = interpolate(t, [V(39.85), V(40.6)], [0, 1], clamp);
  return (
    <AbsoluteFill>
      <Kanvas bg="#F6DDAE">
        <Kamera k={{ pos: lerp3([0.5, 2.0, 6.4], [0.15, 1.95, 4.2], p), lihat: [0, 1.6, 0], fov: 36 }} />
        <Cahaya hangat={1.15} />
        <SetCat t={99} rata={1} />
        <group position={[0, 0, 0.6]}>
          <Anak3D kaos="#26221F" rambut="belahSamping" topi kacamata="bening" kalung ekspresi="senyum" tinggi={1.05} lebar={1.12} rotY={nengok} />
        </group>
      </Kanvas>
      {/* cahaya sore + vignette pas "Lebaran terakhir" */}
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 35%, rgba(255,200,120,.25) 0%, rgba(0,0,0,0) 45%, rgba(60,30,10,.55) 100%)", opacity: terakhir }} />
    </AbsoluteFill>
  );
};

/** 14. Penutup: dinding udah rata, lima cowok dari belakang, kamera mundur. */
const AdeganPenutup: React.FC = () => {
  const fr = useCurrentFrame();
  const t = fr / FPS;
  return (
    <Kanvas bg="#F6DDAE">
      <Kamera k={{ pos: lerp3([0, 2.4, 8.6], [0, 2.7, 11.6], Math.min(1, t / 5.5)), lihat: [0, 1.9, -1], fov: 44 }} />
      <Cahaya hangat={1.15} />
      <SetCat t={99} rata={1} />
      {DEWASA.map((a, i) => (
        <Anak3D key={i} {...a} pos={[a.x * 1.15, 0, -0.15]} rotY={Math.PI} />
      ))}
    </Kanvas>
  );
};

// ------------------------------------------------------------------ KOMPOSISI
const Adegan: React.FC<{ dari: number; sampai: number; children: React.ReactNode }> = ({ dari, sampai, children }) => (
  <Sequence from={f(dari)} durationInFrames={f(sampai) - f(dari)} premountFor={10}>
    {children}
  </Sequence>
);

export const Ep02: React.FC<{ musik: boolean }> = ({ musik }) => {
  const AKHIR = EP02_FRAMES / FPS;
  return (
    <AbsoluteFill style={{ backgroundColor: "#F1E3CB" }}>
      <Adegan dari={0} sampai={POT1}><AdeganHook /></Adegan>
      <Adegan dari={POT1} sampai={POT1 + 1}><KartuJudul /></Adegan>
      <Adegan dari={V(POT1)} sampai={V(8.35)}><AdeganSubuhLuar /></Adegan>
      <Adegan dari={V(8.35)} sampai={V(12.66)}><AdeganMamaSubuh /></Adegan>
      <Adegan dari={V(12.66)} sampai={V(15.7)}><AdeganDibangunin /></Adegan>
      <Adegan dari={V(15.7)} sampai={V(18.3)}><AdeganBerenam /></Adegan>
      <Adegan dari={V(18.3)} sampai={V(20.3)}><AdeganMamaHeboh /></Adegan>
      <Adegan dari={V(20.3)} sampai={V(22.17)}><AdeganSarapan /></Adegan>
      <Adegan dari={V(22.17)} sampai={V(25.65)}><AdeganBalikCat /></Adegan>
      <Adegan dari={V(25.65)} sampai={V(28.67)}><AdeganBerantem /></Adegan>
      <Adegan dari={V(28.67)} sampai={BEKU_DARI}><AdeganLempar /></Adegan>
      <Adegan dari={BEKU_DARI} sampai={BEKU_SAMPAI}><AdeganLempar beku /></Adegan>
      <Adegan dari={BEKU_SAMPAI} sampai={V(35.3)}><AdeganDimarahin /></Adegan>
      <Adegan dari={V(35.3)} sampai={V(37.95)}><AdeganBareng /></Adegan>
      <Adegan dari={V(37.95)} sampai={V(42.25)}><AdeganNarator /></Adegan>
      <Adegan dari={V(42.25)} sampai={AKHIR}><AdeganPenutup /></Adegan>

      {/* penanda waktu */}
      <Adegan dari={V(POT1) + 0.4} sampai={V(22.17)}><PenandaWaktu teks="dulu, di rumah" /></Adegan>
      <Adegan dari={V(22.17) + 0.3} sampai={V(35.3)}><PenandaWaktu teks="menjelang Lebaran 2026" /></Adegan>

      <Subtitle />

      {/* narasi: 3 potong */}
      <Sequence durationInFrames={f(POT1)} layout="none">
        <Audio src={staticFile("ep02/narasi.mp3")} trimAfter={f(POT1)} />
      </Sequence>
      <Sequence from={f(POT1 + 1)} durationInFrames={f(POT2 - POT1)} layout="none">
        <Audio src={staticFile("ep02/narasi.mp3")} trimBefore={f(POT1)} trimAfter={f(POT2)} />
      </Sequence>
      <Sequence from={f(BEKU_SAMPAI)} layout="none">
        <Audio src={staticFile("ep02/narasi.mp3")} trimBefore={f(POT2)} />
      </Sequence>

      {/* efek suara (±15 dB di bawah narasi) */}
      <Sfx at={POT1 + 0.03} file="ding.mp3" level={-37} />
      <Sfx at={V(POT1)} file="flashback.mp3" level={-41} potong={1.6} />
      {[0.3, 1.1, 1.9, 2.7, 3.5].map((d, i) => (
        <Sfx key={`s${i}`} at={V(8.35) + d} file="woosh.mp3" level={-47} />
      ))}
      <Sfx at={V(12.66)} file="ngorok.mp3" level={-44} potong={0.9} />
      {BANGUN.map((at, i) => (
        <Sfx key={`b${i}`} at={at} file="bangun.wav" level={-41} />
      ))}
      {[V(15.82), V(16.4), V(17.0), V(17.3), V(17.55), V(17.8)].map((at, i) => (
        <Sfx key={`p${i}`} at={at} file="pop.mp3" level={-43} />
      ))}
      <Sfx at={V(18.4)} file="alarm.mp3" level={-44} potong={1.7} />
      <Sfx at={V(20.45)} file="makan.mp3" level={-40} />
      <Sfx at={V(21.25)} file="makan.mp3" level={-42} />
      <Sfx at={V(22.17) - 0.08} file="whoosh2.mp3" level={-41} />
      <Sfx at={V(25.75)} file="bel-tinju.mp3" level={-41} potong={1.4} />
      <Sfx at={V(27.31)} file="buzzer.mp3" level={-44} potong={0.8} />
      {LEMPARAN.map((l, i) => (
        <Sfx key={`c${i}`} at={l.dari + l.durasi} file={i % 2 ? "splat2.mp3" : "splat.mp3"} level={i < 3 ? -39 : -43} />
      ))}
      <Sfx at={BEKU_DARI + 0.1} file="krik.mp3" level={-41} potong={BEKU + 0.2} />
      <Sfx at={V(33.91)} file="kalah.mp3" level={-42} />
      <Sfx at={V(36.99)} file="kilau.mp3" level={-41} />
      <Sfx at={V(38.07) - 0.1} file="pluck.wav" level={-40} />
      <Sfx at={V(39.85)} file="strings.wav" level={-42} potong={4.2} />
      <Sfx at={V(42.25) - 0.12} file="whoosh.mp3" level={-44} />

      {/* musik (versi Shorts) */}
      {musik && (
        <>
          {/* tegang-lucu di hook, berhenti pas kartu judul */}
          <Sequence durationInFrames={f(POT1 + 0.2)} layout="none">
            <Audio src={staticFile("ep02/sfx/musik-lucu.mp3")} volume={(fr) => gain("musik-lucu.mp3", -34) * interpolate(fr, [0, 10, f(POT1 - 0.2), f(POT1 + 0.2)], [0, 1, 1, 0], clamp)} />
          </Sequence>
          {/* hangat di pagi rumah */}
          <Sequence from={f(V(POT1))} durationInFrames={f(V(22.3) - V(POT1))} layout="none">
            <Audio
              src={staticFile("ep02/sfx/musik-apple-pie.m4a")}
              volume={(fr) => gain("musik-apple-pie.m4a", -32) * interpolate(fr, [0, 15, f(V(22.0) - V(POT1)), f(V(22.3) - V(POT1))], [0, 1, 1, 0], clamp)}
            />
          </Sequence>
          {/* lucu di bagian ngecat, MATI TOTAL pas beku */}
          <Sequence from={f(V(22.17))} durationInFrames={f(BEKU_DARI - V(22.17))} layout="none">
            <Audio src={staticFile("ep02/sfx/musik-lucu.mp3")} trimBefore={f(6)} volume={() => gain("musik-lucu.mp3", -31)} />
          </Sequence>
          {/* hangat lagi dari "Terus ngerjain lagi", turun dikit di "Lebaran terakhir" */}
          <Sequence from={f(V(35.4))} layout="none">
            <Audio
              src={staticFile("ep02/sfx/musik-apple-pie.m4a")}
              trimBefore={f(20)}
              volume={(fr) =>
                gain("musik-apple-pie.m4a", -32) *
                interpolate(fr, [0, 20, f(V(39.7) - V(35.4)), f(V(40.2) - V(35.4)), f(AKHIR - 1.5 - V(35.4)), f(AKHIR - V(35.4))], [0, 1, 1, 0.65, 0.65, 0], clamp)
              }
            />
          </Sequence>
        </>
      )}
    </AbsoluteFill>
  );
};
