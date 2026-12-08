// Kit bersama buat episode SULUNG gaya 3D kartun (mulai Ep 3).
// Isinya: kamera, cahaya, kanvas, subtitle 1–2 kata, penanda waktu, kartu judul, efek suara, dan pemeran.
// Ep01v2 dan Ep02 masih punya salinan sendiri (sengaja nggak diubah biar hasil render lamanya tetap sama).
import { loadFont } from "@remotion/google-fonts/Montserrat";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import React from "react";
import { AbsoluteFill, Audio, interpolate, Sequence, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import * as THREE from "three";
import type { Anak3DProps } from "./Anak3D";

export const { fontFamily: TEBAL } = loadFont("normal", { weights: ["900"], subsets: ["latin"] });

export const FPS = 30;
export const W = 1080;
export const H = 1920;
export const f = (s: number) => Math.round(s * FPS);
export const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

// ------------------------------------------------------------------ KAMERA, CAHAYA, KANVAS
export type V3 = [number, number, number];
export type Kam = { pos: V3; lihat: V3; fov?: number };
export const lerp3 = (a: V3, b: V3, p: number): V3 => [a[0] + (b[0] - a[0]) * p, a[1] + (b[1] - a[1]) * p, a[2] + (b[2] - a[2]) * p];

export const Kamera: React.FC<{ k: Kam; goyang?: number }> = ({ k, goyang = 0 }) => {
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

export const Cahaya: React.FC<{ hangat?: number }> = ({ hangat = 1 }) => (
  <>
    <hemisphereLight args={["#FFF4E0", "#C99A6B", 2.0 * hangat]} />
    <ambientLight intensity={0.35} />
    <directionalLight position={[-4, 7, 5]} intensity={2.0 * hangat} color="#FFE2B8" castShadow shadow-mapSize-width={2048} shadow-mapSize-height={2048} shadow-bias={-0.0008} shadow-normalBias={0.04} />
    <directionalLight position={[5, 3, 4]} intensity={0.5} color="#C9DFFF" />
  </>
);

export const Kanvas: React.FC<{ bg?: string; children: React.ReactNode; style?: React.CSSProperties }> = ({ bg = "#F1E3CB", children, style }) => (
  <ThreeCanvas width={W} height={H} shadows gl={{ antialias: true }} style={style}>
    <color attach="background" args={[bg]} />
    {children}
  </ThreeCanvas>
);

// ------------------------------------------------------------------ SUBTITLE (1–2 kata, kapital, putih bergaris hitam)
export type Frasa = [string, number, number]; // teks, mulai, selesai (waktu AUDIO)

export const buatPotongan = (fr: Frasa[], V: (a: number) => number) => {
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

export const Subtitle: React.FC<{ potongan: ReturnType<typeof buatPotongan>; kuning?: (teks: string) => boolean }> = ({ potongan, kuning }) => {
  const fr = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = fr / fps;
  const idx = potongan.findIndex((c, i) => t >= c.dari && t < Math.min(potongan[i + 1]?.dari ?? Infinity, c.sampai + 0.3));
  if (idx < 0) return null;
  const p = potongan[idx];
  const s = spring({ frame: fr - f(p.dari), fps, config: { damping: 11, stiffness: 260, mass: 0.5 } });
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
        color: kuning?.(p.teks) ? "#FFD23F" : "#FFFFFF",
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
export const PenandaWaktu: React.FC<{ teks: string }> = ({ teks }) => {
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

export const KartuJudul: React.FC<{ part: number }> = ({ part }) => {
  const fr = useCurrentFrame();
  const s = spring({ frame: fr, fps: FPS, config: { damping: 12, stiffness: 140 } });
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", background: "#1E2B45" }}>
      <div style={{ fontFamily: TEBAL, fontWeight: 900, fontSize: 170, color: "#F2B544", transform: `scale(${0.6 + 0.4 * s})`, letterSpacing: 4, marginTop: -120 }}>
        SULUNG
      </div>
      <div style={{ fontFamily: TEBAL, fontWeight: 900, fontSize: 56, color: "#FFFFFF", opacity: interpolate(fr, [8, 16], [0, 1], clamp), letterSpacing: 6 }}>
        PART {part}
      </div>
    </AbsoluteFill>
  );
};

export const Adegan: React.FC<{ dari: number; sampai: number; children: React.ReactNode }> = ({ dari, sampai, children }) => (
  <Sequence from={f(dari)} durationInFrames={f(sampai) - f(dari)} premountFor={10}>
    {children}
  </Sequence>
);

// ------------------------------------------------------------------ SUARA
/** Bikin komponen efek suara buat satu folder. `db` = rata-rata dB tiap file (diukur pakai ffmpeg volumedetect). */
export const buatSuara = (folder: string, db: Record<string, number>) => {
  const gain = (file: string, target: number) => Math.pow(10, (target - (db[file] ?? -20)) / 20);
  const Sfx: React.FC<{ at: number; file: string; level?: number; potong?: number }> = ({ at, file, level = -40, potong }) => (
    <Sequence from={f(at)} durationInFrames={potong ? f(potong) : undefined} layout="none">
      <Audio
        src={staticFile(`${folder}/${file}`)}
        volume={(fr) => gain(file, level) * (potong ? interpolate(fr, [f(potong) - 8, f(potong)], [1, 0], clamp) : 1)}
      />
    </Sequence>
  );
  return { gain, Sfx };
};

// ------------------------------------------------------------------ PEMERAN
export type Pemeran = Anak3DProps & { x: number };
/** Versi kecil (kenangan dulu di rumah) */
export const KECIL: Pemeran[] = [
  { x: -1.5, kaos: "#FFFFFF", rambut: "belahSamping", tinggi: 1 },
  { x: -0.72, kaos: "#C0503E", rambut: "cepak", tinggi: 1, lebar: 1.22 },
  { x: 0.05, kaos: "#3E6E8C", rambut: "jabrik", tinggi: 0.86 },
  { x: 0.72, kaos: "#F2B544", rambut: "mangkok", tinggi: 0.76 },
  { x: 1.32, kaos: "#F2B544", rambut: "mangkok", tinggi: 0.76 },
];
/** Versi sekarang (2026): gua kacamata bening, adik kedua setinggi gua & kekar, adik ketiga sebahu, kembar hampir setinggi adik ketiga */
export const DEWASA: Pemeran[] = [
  { x: -1.75, kaos: "#FFFFFF", rambut: "belahSamping", tinggi: 1, kacamata: "bening" },
  { x: -0.85, kaos: "#C0503E", rambut: "cepak", tinggi: 1, lebar: 1.3 },
  { x: 0.02, kaos: "#3E6E8C", rambut: "jabrik", tinggi: 0.9 },
  { x: 0.8, kaos: "#F2B544", rambut: "mangkok", tinggi: 0.86 },
  { x: 1.55, kaos: "#F2B544", rambut: "mangkok", tinggi: 0.86 },
];
export const AYAH: Anak3DProps = { kaos: "#6E7F6A", rambut: "cepak", tinggi: 1.16, lebar: 1.25 };
export const MAMA: Anak3DProps = { kaos: "#C46A5A", rambut: "panjang", tinggi: 1.08, lebar: 1.15, hijab: "#9E4F6E" };
/** Narator "gua yang sekarang": topi krem + kacamata bening + kaos hitam + kalung */
export const NARATOR: Anak3DProps = { kaos: "#26221F", rambut: "belahSamping", topi: true, kacamata: "bening", kalung: true, tinggi: 1.05, lebar: 1.12 };
