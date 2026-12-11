// SULUNG Part 1, versi 2: gaya 3D kartun mainan (ikut REFERENSI/REFERENSI 1.mp4). VERSI FULL 48 detik.
// Narasi: public/ep01v2/narasi.mp3. Sound: public/ep01v2/sfx (dipilih dari folder SOUND user).
// Feedback user 28 Nov 2026: bunyi kamera 8mm di judul DIHAPUS, efek suara jangan kegedean (±15 dB di bawah narasi).
import { loadFont } from "@remotion/google-fonts/Montserrat";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import React from "react";
import {
  AbsoluteFill,
  Audio,
  Easing,
  interpolate,
  Sequence,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import * as THREE from "three";
import { Anak3D, type Anak3DProps } from "../tiga/Anak3D";
import { RuangTamu, RumahBoneka } from "../tiga/Ruangan";
import { G, Toon } from "../tiga/toon";

const { fontFamily: TEBAL } = loadFont("normal", { weights: ["900"], subsets: ["latin"] });

export const EP01V2_FPS = 30;
export const EP01V2_FRAMES = 1350; // 45 detik

const FPS = EP01V2_FPS;
const W = 1920;
const H = 1080;
const f = (s: number) => Math.round(s * FPS);
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
/** waktu audio narasi -> waktu video. +1 dtk buat kartu judul. Senyap DIHAPUS (user 28 Nov 2026):
 *  jeda asli di audio 35,06–35,95 juga dipotong, jadi "Gua anak pertama" langsung nyambung. */
const V = (a: number) => (a < 4.95 ? a : a < 35.5 ? a + 1 : a + 0.11);

// ------------------------------------------------------------------ SUARA
// Volume disamain pakai rata-rata dB tiap file. Narasi rata-rata -24.8 dB.
const DB: Record<string, number> = {
  "pop.mp3": -21.0, "pop2.mp3": -22.4, "lompat.wav": -18.5, "whoosh.mp3": -19.1,
  "woosh.mp3": -23.8, "ting.mp3": -23.3, "boing.mp3": -18.8, "reveal.mp3": -22.5, "slip.mp3": -13.8,
  "buzzer.mp3": -9.5, "side-eye.mp3": -12.1, "vine-boom.mp3": -8.3, "flashback.mp3": -20.6, "strings.wav": -21.6,
  "pluck.wav": -22.4, "musik-apple-pie.m4a": -12.5, "ding.mp3": -26.2,
};
const gain = (file: string, target: number) => Math.pow(10, (target - (DB[file] ?? -20)) / 20);
/** Level standar efek suara: -40 dB (±15 dB di bawah narasi). Momen penting -37. */
const SFX = -40;

const Sfx: React.FC<{ at: number; file: string; level?: number; potong?: number }> = ({ at, file, level = SFX, potong }) => (
  <Sequence from={f(at)} durationInFrames={potong ? f(potong) : undefined} layout="none">
    <Audio
      src={staticFile(`ep01v2/sfx/${file}`)}
      volume={(fr) => gain(file, level) * (potong ? interpolate(fr, [f(potong) - 8, f(potong)], [1, 0], clamp) : 1)}
    />
  </Sequence>
);

// ------------------------------------------------------------------ SUBTITLE (1-2 kata, kapital, putih bergaris hitam)
type Frasa = [string, number, number]; // teks, mulai, selesai (waktu AUDIO)
const FRASA: Frasa[] = [
  ["POV:", 0.0, 0.9],
  ["lu anak pertama dari lima bersaudara", 1.19, 3.41],
  ["cowok semua", 3.86, 4.81],
  ["rumah gua sederhana", 5.21, 6.45],
  ["nggak gede", 6.63, 7.19],
  ["empat kamar, dua kamar mandi,", 7.47, 9.35],
  ["tujuh orang", 9.5, 10.01],
  ["gua tidur sendiri", 10.4, 11.28],
  ["adik kedua sendiri", 11.54, 12.7],
  ["adik ketiga sendiri", 12.94, 14.14],
  ["si kembar?", 14.36, 14.89],
  ["tidur sama ayah sama mama", 15.09, 16.63],
  ["dan ada satu aturan di rumah ini", 16.88, 18.89],
  ["kalau satu bikin salah...", 19.23, 20.5],
  ["yang dimarahin semua", 20.75, 21.78],
  ["termasuk gua", 22.11, 23.0],
  ["dan itu suara yang paling nempel di kepala gua sampai sekarang", 23.29, 26.48],
  ["suara mama,", 26.75, 27.52],
  ["marahin kita semua", 27.71, 28.8],
  ["ayah yang nggak banyak omong", 29.12, 30.46],
  ["mama yang keras, tapi lembut", 30.74, 32.37],
  ["dan lima cowok yang nggak pernah bisa diem", 32.63, 35.04],
  ["gua anak pertama", 36.03, 37.04],
  ["yang paling tua", 37.4, 38.12],
  ["yang paling depan", 38.48, 39.28],
  ["dan ini baru rumahnya", 39.6, 41.31],
  ["...dan gua belum selesai cerita", 41.71, 43.3],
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
  const merah = p.teks.includes("TERMASUK") || p.teks === "GUA";
  return (
    <div
      style={{
        position: "absolute",
        left: 60,
        right: 140,
        top: 820,
        textAlign: "center",
        fontFamily: TEBAL,
        fontWeight: 900,
        fontSize: 88,
        lineHeight: 1,
        color: merah && t > V(22.0) && t < V(23.1) ? "#FFD23F" : "#FFFFFF",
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

// ------------------------------------------------------------------ KAMERA + CAHAYA
type V3 = [number, number, number];
type Kam = { pos: V3; lihat: V3; fov?: number; z?: number };
/** HORIZONTAL: kamera didorong ke titik lihat (Z) biar adegan lebar nggak kekecilan di 16:9. */
const ZH = 0.66;
const Kamera: React.FC<{ k: Kam }> = ({ k }) => {
  const { camera } = useThree();
  const cam = camera as THREE.PerspectiveCamera;
  const z = k.z ?? ZH;
  cam.position.set(k.lihat[0] + (k.pos[0] - k.lihat[0]) * z, k.lihat[1] + (k.pos[1] - k.lihat[1]) * z, k.lihat[2] + (k.pos[2] - k.lihat[2]) * z);
  cam.fov = k.fov ?? 38;
  cam.updateProjectionMatrix();
  cam.lookAt(new THREE.Vector3(...k.lihat));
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
const LIMA: (Anak3DProps & { x: number })[] = [
  { x: -1.5, kaos: "#FFFFFF", rambut: "belahSamping", tinggi: 1 }, // gua
  { x: -0.72, kaos: "#C0503E", rambut: "cepak", tinggi: 1, lebar: 1.22 }, // adik kedua, si petarung
  { x: 0.05, kaos: "#3E6E8C", rambut: "jabrik", tinggi: 0.86 }, // adik ketiga
  { x: 0.72, kaos: "#F2B544", rambut: "mangkok", tinggi: 0.76 }, // Babang
  { x: 1.32, kaos: "#F2B544", rambut: "mangkok", tinggi: 0.76 }, // Dedek
];
const AYAH: Anak3DProps = { kaos: "#6E7F6A", rambut: "cepak", tinggi: 1.16, lebar: 1.25 };
const MAMA: Anak3DProps = { kaos: "#C46A5A", rambut: "panjang", tinggi: 1.08, lebar: 1.15, hijab: "#9E4F6E" };

const BarisLima: React.FC<{ t: number; ekspresi?: (i: number) => Anak3DProps["ekspresi"]; nunduk?: number; abu?: (i: number) => boolean; z?: number }> = ({
  t, ekspresi, nunduk = 0, abu, z = 0.3,
}) => (
  <>
    {LIMA.map((a, i) => (
      <Anak3D
        key={i}
        {...a}
        pos={[a.x, Math.sin(t * 3 + i) * 0.01, z]}
        rotY={-a.x * 0.05}
        ekspresi={ekspresi ? ekspresi(i) : "senyum"}
        nunduk={nunduk}
        abu={abu ? abu(i) : false}
      />
    ))}
  </>
);

// ------------------------------------------------------------------ ADEGAN
/** A+B: ruang tamu, lima cowok muncul satu-satu, lompat bareng di "Cowok semua." */
const AdeganLimaCowok: React.FC = () => {
  const fr = useCurrentFrame();
  const t = fr / FPS;
  const munculDi = [0.0, 1.25, 1.75, 2.25, 2.75];
  const lompatDi = V(3.86);
  let k: Kam;
  if (t < 1.15) {
    const p = interpolate(t, [0, 1.15], [0, 1], clamp);
    k = { pos: lerp3([-1.3, 1.85, 4.2], [-1.35, 1.85, 3.6], p), lihat: [-1.5, 1.6, 0], fov: 34 };
  } else if (t < lompatDi - 0.1) {
    const p = interpolate(t, [1.15, lompatDi], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
    k = { pos: lerp3([0, 2.2, 12.5], [0, 2.0, 11.0], p), lihat: [0, 1.25, 0], fov: 38 };
  } else {
    const p = interpolate(t, [lompatDi, 4.95], [0, 1], clamp);
    k = { pos: lerp3([-0.1, 0.6, 10.4], [-0.1, 0.65, 9.6], p), lihat: [-0.1, 1.5, 0], fov: 42 };
  }
  return (
    <Kanvas>
      <Kamera k={k} />
      <Cahaya />
      <RuangTamu />
      {LIMA.map((a, i) => {
        const s = spring({ frame: fr - f(munculDi[i]), fps: FPS, config: { damping: 9, stiffness: 160, mass: 0.6 } });
        if (fr < f(munculDi[i])) return null;
        const tl = t - lompatDi - i * 0.04;
        const lompat = tl > 0 && tl < 0.5 ? Math.sin((tl / 0.5) * Math.PI) * 0.55 : 0;
        return (
          <group key={i} scale={[s, s, s]} position={[a.x, 0, 0.3]}>
            <Anak3D
              {...a}
              pos={[0, Math.sin(t * 3 + i) * 0.01, 0]}
              rotY={i === 0 && t < 1.15 ? 0.15 : -a.x * 0.05}
              lompat={lompat}
              tanganNaik={lompat > 0 ? 1 : 0}
              ekspresi={lompat > 0 ? "kaget" : "senyum"}
              lirikKe={i === 0 && t < 1.15 ? 0 : -a.x * 0.2}
            />
          </group>
        );
      })}
    </Kanvas>
  );
};

/** C: kartu judul */
const KartuJudul: React.FC = () => {
  const fr = useCurrentFrame();
  const s = spring({ frame: fr, fps: FPS, config: { damping: 12, stiffness: 140 } });
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", background: "#1E2B45" }}>
      <div style={{ fontFamily: TEBAL, fontWeight: 900, fontSize: 170, color: "#F2B544", transform: `scale(${0.6 + 0.4 * s})`, letterSpacing: 4, marginTop: -120 }}>
        SULUNG
      </div>
      <div style={{ fontFamily: TEBAL, fontWeight: 900, fontSize: 56, color: "#FFFFFF", opacity: interpolate(fr, [8, 16], [0, 1], clamp), letterSpacing: 6 }}>
        PART 1
      </div>
    </AbsoluteFill>
  );
};

/** D+E: rumah dari luar, dinding depan keangkat, penghuni muncul di tiap kamar */
const AdeganRumah: React.FC = () => {
  const fr = useCurrentFrame();
  const t = fr / FPS + 5.95;
  const buka = interpolate(t, [V(7.47), V(7.47) + 0.8], [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) });
  const putar = interpolate(t, [5.95, V(7.47)], [-0.55, -0.1], { ...clamp, easing: Easing.out(Easing.quad) });
  const maju = interpolate(t, [V(7.47), V(10.2)], [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) });
  const r = 18 - maju * 3;
  const k: Kam = { pos: [Math.sin(putar) * r, 3.4 + maju * 0.4, Math.cos(putar) * r], lihat: [0, 2.3, 0], fov: 40 };
  const pop = (at: number) => (t < at ? 0 : spring({ frame: Math.round((t - at) * FPS), fps: FPS, config: { damping: 9, stiffness: 170, mass: 0.5 } }));
  // kamar atas: kiri = gua, kanan = adik kedua. Kamar bawah: kiri = adik ketiga, kanan = Ayah, Mama, si kembar
  const KX = [-1.55, 0.65];
  const KY = [1.9, 0];
  const kembarMasuk = interpolate(t, [V(15.09), V(15.09) + 0.5], [0, 1], { ...clamp, easing: Easing.out(Easing.back(1.4)) });
  const s0 = 0.5;
  return (
    <Kanvas bg="#BFE0F2">
      <Kamera k={k} />
      <Cahaya />
      <RumahBoneka buka={buka} />
      <group position={[KX[0], KY[0], 0.45]} scale={s0 * pop(V(10.4))}>
        <Anak3D {...LIMA[0]} />
      </group>
      <group position={[KX[1], KY[0], 0.45]} scale={s0 * pop(V(11.54))}>
        <Anak3D {...LIMA[1]} />
      </group>
      <group position={[KX[0], KY[1], 0.45]} scale={s0 * pop(V(12.94))}>
        <Anak3D {...LIMA[2]} />
      </group>
      <group position={[KX[1] - 0.55, KY[1], 0.45]} scale={s0 * pop(V(15.09))}>
        <Anak3D {...AYAH} />
      </group>
      <group position={[KX[1] + 0.55, KY[1], 0.45]} scale={s0 * pop(V(15.09))}>
        <Anak3D {...MAMA} />
      </group>
      {/* si kembar: muncul di depan rumah sambil bingung, terus nyelip ke kamar Ayah-Mama */}
      {t >= V(14.36) &&
        [0, 1].map((i) => (
          <group
            key={i}
            position={[
              interpolate(kembarMasuk, [0, 1], [0.9 + i * 0.5, KX[1] - 0.18 + i * 0.36]),
              interpolate(kembarMasuk, [0, 1], [0, KY[1]]),
              interpolate(kembarMasuk, [0, 1], [2.3, 0.6]),
            ]}
            scale={s0 * pop(V(14.36))}
          >
            <Anak3D {...LIMA[3 + i]} ekspresi={kembarMasuk < 0.5 ? "kaget" : "senyum"} lompat={kembarMasuk > 0 && kembarMasuk < 1 ? Math.sin(kembarMasuk * Math.PI) * 0.6 : 0} />
          </group>
        ))}
    </Kanvas>
  );
};

/** F1: close-up kertas "ATURAN RUMAH" di dinding, latar ruang tamu blur (gaya close-up properti referensi) */
const AdeganAturan: React.FC = () => {
  const fr = useCurrentFrame();
  const s = spring({ frame: fr, fps: FPS, config: { damping: 14, stiffness: 120 } });
  const zoom = 1 + (fr / FPS) * 0.04;
  return (
    <AbsoluteFill>
      <Kanvas style={{ filter: "blur(14px)", transform: "scale(1.08)" }}>
        <Kamera k={{ pos: [1.6, 3.0, 2.5], lihat: [1.6, 3.0, -3], fov: 40 }} />
        <Cahaya />
        <RuangTamu />
      </Kanvas>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 42%, rgba(0,0,0,0) 30%, rgba(40,25,10,.45) 100%)" }} />
      <div
        style={{
          position: "absolute",
          left: 190,
          top: 330 + (1 - s) * 200,
          width: 700,
          height: 640,
          background: "#FFFDF6",
          borderRadius: 18,
          border: "8px solid #1d1915",
          boxShadow: "0 30px 60px rgba(0,0,0,.35)",
          transform: `rotate(-3deg) scale(${zoom})`,
          padding: "50px 60px",
          fontFamily: TEBAL,
        }}
      >
        <div style={{ fontWeight: 900, fontSize: 70, color: "#1d1915", textAlign: "center" }}>ATURAN RUMAH</div>
        {[0, 1, 2, 3].map((i) => (
          <div key={i} style={{ height: i === 2 ? 22 : 14, margin: "46px 0 0", width: i === 2 ? "92%" : "78%", background: i === 2 ? "#E88B3A" : "#CFC6B8", borderRadius: 10 }} />
        ))}
        <div style={{ position: "absolute", right: -30, top: -34, width: 70, height: 70, borderRadius: 35, background: "#C0503E", border: "6px solid #1d1915" }} />
      </div>
    </AbsoluteFill>
  );
};

/** F2: gelas jatuh dari meja (biang masalah) */
const AdeganGelas: React.FC = () => {
  const fr = useCurrentFrame();
  const t = fr / FPS;
  const jatuh = interpolate(t, [0.05, 0.55], [0, 1], { ...clamp, easing: Easing.in(Easing.quad) });
  return (
    <Kanvas>
      <Kamera k={{ pos: [0.6, 1.0, 3.2], lihat: [0.2, 0.55, 0], fov: 40 }} />
      <Cahaya />
      <RuangTamu />
      {/* meja kecil */}
      <Toon geo={G.kotakTumpul} warna="#B9774A" pos={[-0.3, 0.75, 0]} skala={[1.6, 0.12, 0.9]} />
      {[-1, 1].map((sx) => (
        <Toon key={sx} geo={G.kotak} warna="#8B5A3C" pos={[-0.3 + sx * 0.65, 0.37, 0]} skala={[0.1, 0.74, 0.1]} />
      ))}
      {/* gelas */}
      <group position={[0.4 + jatuh * 0.35, 0.95 - jatuh * 0.82, 0.05]} rotation={[0, 0, -jatuh * 1.6]}>
        <Toon geo={G.tabung} warna="#BFE3F0" skala={[0.22, 0.32, 0.22]} />
      </group>
      {/* tangan kecil yang nyenggol */}
      <group position={[1.15 - Math.min(1, t * 6) * 0.3, 0.95, 0.05]} rotation={[0, 0, 1.57]}>
        <Toon geo={G.kapsul} warna="#F8DCC8" skala={[0.13, 0.35, 0.13]} />
      </group>
      {jatuh >= 1 &&
        [...Array(7)].map((_, i) => (
          <Toon key={i} geo={G.kotak} warna="#BFE3F0" pos={[0.75 + Math.cos(i) * 0.3 * (t - 0.5), 0.05, 0.05 + Math.sin(i * 2) * 0.25 * (t - 0.5)]} rot={[i, i * 2, i]} skala={0.06} garis={0.1} />
        ))}
    </Kanvas>
  );
};

/** F3: lima cowok nunduk di depan Mama (dari belakang). Lalu "Termasuk gua." -> close-up side eye */
const AdeganDimarahin: React.FC = () => {
  const fr = useCurrentFrame();
  const t = fr / FPS + V(20.7);
  const sideEye = t >= V(22.11);
  const goyang = Math.sin(t * 22) * 0.6;
  if (sideEye) {
    const dt = t - V(22.11);
    const zoom = interpolate(dt, [0, 0.18], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
    return (
      <Kanvas>
        <Kamera k={{ pos: lerp3([-0.9, 1.9, 5.2], [-1.3, 1.86, 3.4], zoom), lihat: [-1.5, 1.75, 0], fov: 32 }} />
        <Cahaya />
        <RuangTamu />
        {LIMA.slice(1).map((a, i) => (
          <Anak3D key={i} {...a} pos={[a.x, 0, 0.3]} rotY={-a.x * 0.05} ekspresi="nunduk" nunduk={0.6} />
        ))}
        {/* gua sendiri, kepala nggak nunduk biar lirikannya kebaca */}
        <group position={[LIMA[0].x, 0, 0.32]}>
          <Anak3D {...LIMA[0]} ekspresi="lirik" lirikKe={0.9} rotY={-0.25} />
        </group>
      </Kanvas>
    );
  }
  return (
    <Kanvas>
      <Kamera k={{ pos: [1.4, 2.9, 9.4], lihat: [0.1, 1.2, 0.6], fov: 42 }} />
      <Cahaya />
      <RuangTamu />
      <BarisLima t={t} nunduk={0.9} ekspresi={() => "nunduk"} />
      {/* Mama dari belakang, tangan gerak-gerak (lagi ngomel) */}
      <group position={[1.7, 0, 2.6]} rotation={[0, Math.PI + 0.35, 0]}>
        <Anak3D {...MAMA} tanganBeda={[0.55 + 0.25 * goyang, 0.75 - 0.25 * goyang]} />
      </group>
    </Kanvas>
  );
};

/** G: "suara yang paling nempel": close-up gua mengenang, lalu Mama ngomel ke lima cowok */
const AdeganSuaraMama: React.FC = () => {
  const fr = useCurrentFrame();
  const t = fr / FPS + V(23.1);
  if (t < V(26.75)) {
    const p = interpolate(t, [V(23.1), V(26.75)], [0, 1], clamp);
    return (
      <Kanvas>
        <Kamera k={{ pos: lerp3([-0.6, 1.95, 4.4], [-1.0, 1.9, 3.4], p), lihat: [-1.5, 1.75, 0], fov: 34 }} />
        <Cahaya hangat={1.1} />
        <RuangTamu />
        <group position={[LIMA[0].x, 0, 0.3]}>
          <Anak3D {...LIMA[0]} ekspresi="senyum" lirikKe={0.4} rotY={0.25} />
        </group>
      </Kanvas>
    );
  }
  const goyang = Math.sin(t * 20);
  return (
    <Kanvas>
      <Kamera k={{ pos: [3.4, 2.6, 9.0], lihat: [0.4, 1.3, 1.0], fov: 42 }} />
      <Cahaya />
      <RuangTamu />
      <BarisLima t={t} nunduk={0.8} ekspresi={(i) => (i === 0 ? "datar" : "nunduk")} />
      <group position={[0.2, 0, 3.0]} rotation={[0, Math.PI - 0.25, 0]}>
        <Anak3D {...MAMA} ekspresi="kaget" tanganBeda={[0.6 + 0.3 * goyang, 0.7 - 0.3 * goyang]} />
      </group>
    </Kanvas>
  );
};

/** H: meja makan. Ayah diam, Mama heboh, lima cowok nggak bisa diem. */
const MejaMakan3D: React.FC<{ t: number }> = ({ t }) => (
  <group>
    <Toon geo={G.kotakTumpul} warna="#B9774A" pos={[0, 0.95, 0]} skala={[4.4, 0.14, 1.6]} />
    {[-1.95, 1.95].map((x) => [-0.6, 0.6].map((z) => <Toon key={`${x}${z}`} geo={G.kotak} warna="#8B5A3C" pos={[x, 0.47, z]} skala={[0.14, 0.94, 0.14]} />))}
    {[-1.6, -0.8, 0, 0.8, 1.6].map((x, i) => (
      <Toon key={i} geo={G.tabung} warna="#FFFFFF" pos={[x, 1.05, 0.35]} skala={[0.5, 0.05, 0.5]} garis={0.04} />
    ))}
    <Toon geo={G.tabung} warna="#E9A23B" pos={[0, 1.16, 0]} skala={[0.7, 0.2, 0.7]} />
    {/* Ayah di ujung kiri, Mama di ujung kanan */}
    <group position={[-2.6, 0, 0.1]} rotation={[0, 0.9, 0]}>
      <Anak3D {...AYAH} ekspresi="datar" />
    </group>
    <group position={[2.6, 0, 0.1]} rotation={[0, -0.9, 0]}>
      <Anak3D {...MAMA} ekspresi="kaget" tanganBeda={[0.5 + 0.35 * Math.sin(t * 9), 0.6 - 0.35 * Math.sin(t * 9)]} />
    </group>
    {/* lima cowok di belakang meja */}
    {LIMA.map((a, i) => {
      const l = Math.max(0, Math.sin(t * 7 + i * 1.3)) * 0.25;
      return (
        <group key={i} position={[(i - 2) * 0.8, 0, -0.95]}>
          <Anak3D {...a} lompat={l} ekspresi={i % 2 ? "kaget" : "senyum"} tanganNaik={i % 2 ? l * 3 : 0} />
        </group>
      );
    })}
  </group>
);

const AdeganMejaMakan: React.FC = () => {
  const fr = useCurrentFrame();
  const t = fr / FPS + V(29.1);
  let k: Kam;
  if (t < V(30.74)) k = { pos: [-0.9, 2.1, 3.6], lihat: [-2.6, 1.6, 0], fov: 40 };
  else if (t < V(32.63)) k = { pos: [0.9, 2.1, 3.6], lihat: [2.6, 1.6, 0], fov: 40 };
  else {
    const p = interpolate(t, [V(32.63), V(35.04)], [0, 1], clamp);
    k = { pos: lerp3([0, 3.6, 12.5], [0, 3.3, 11.2], p), lihat: [0, 1.2, 0], fov: 44 };
  }
  return (
    <Kanvas>
      <Kamera k={k} />
      <Cahaya hangat={1.05} />
      <RuangTamu />
      <MejaMakan3D t={t} />
    </Kanvas>
  );
};

/** I: SENYAP. Semua beku dan luntur, tinggal gua yang berwarna. Kamera pelan ke gua. */
const AdeganPalingDepan: React.FC = () => {
  const fr = useCurrentFrame();
  const t = fr / FPS + V(35.04);
  const luntur = t > V(35.04) + 0.3;
  const p = interpolate(t, [V(36.03), V(39.4)], [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) });
  return (
    <Kanvas bg={luntur ? "#E9E6E1" : "#F1E3CB"}>
      <Kamera k={{ pos: lerp3([-0.1, 2.0, 11.0], [-1.45, 1.85, 4.0], p), lihat: lerp3([-0.1, 1.25, 0], [-1.5, 1.65, 0], p), fov: 38 }} />
      <Cahaya hangat={luntur ? 0.85 : 1} />
      <RuangTamu />
      <BarisLima t={0} ekspresi={(i) => (i === 0 ? "datar" : "senyum")} abu={(i) => luntur && i > 0} />
    </Kanvas>
  );
};

/** J: narator "gua yang sekarang": topi + kacamata bening + kaos hitam + kalung, cahaya sore */
const AdeganNarator: React.FC = () => {
  const fr = useCurrentFrame();
  const t = fr / FPS;
  const s = spring({ frame: fr, fps: FPS, config: { damping: 14, stiffness: 110 } });
  return (
    <Kanvas bg="#F6DDAE">
      <Kamera k={{ pos: lerp3([0.4, 1.9, 5.6], [0.2, 1.9, 4.6], Math.min(1, t / 2.3)), lihat: [0, 1.55, 0], fov: 36 }} />
      <Cahaya hangat={1.15} />
      <RuangTamu />
      <group scale={[s, s, s]} position={[0, 0, 0.5]}>
        <Anak3D kaos="#26221F" rambut="belahSamping" topi kacamata="bening" kalung ekspresi="senyum" tinggi={1.05} lebar={1.12} rotY={-0.15} />
      </group>
    </Kanvas>
  );
};

/** K: balik ke lima cowok (biar pas di-loop nyambung ke awal) */
const AdeganPenutup: React.FC = () => {
  const fr = useCurrentFrame();
  const t = fr / FPS;
  return (
    <Kanvas>
      <Kamera k={{ pos: lerp3([0, 2.0, 11.0], [0, 2.1, 12.2], Math.min(1, t / 3)), lihat: [0, 1.25, 0], fov: 38 }} />
      <Cahaya />
      <RuangTamu />
      <BarisLima t={t} />
    </Kanvas>
  );
};

// ------------------------------------------------------------------ KOMPOSISI
const Adegan: React.FC<{ dari: number; sampai: number; children: React.ReactNode }> = ({ dari, sampai, children }) => (
  <Sequence from={f(dari)} durationInFrames={f(sampai) - f(dari)} premountFor={10}>
    {children}
  </Sequence>
);

export const Ep01v2: React.FC<{ musik: boolean }> = ({ musik }) => {
  return (
    <AbsoluteFill style={{ backgroundColor: "#F1E3CB" }}>
      <Adegan dari={0} sampai={4.95}><AdeganLimaCowok /></Adegan>
      <Adegan dari={4.95} sampai={5.95}><KartuJudul /></Adegan>
      <Adegan dari={5.95} sampai={V(16.88) - 0.2}><AdeganRumah /></Adegan>
      <Adegan dari={V(16.88) - 0.2} sampai={V(19.2)}><AdeganAturan /></Adegan>
      <Adegan dari={V(19.2)} sampai={V(20.7)}><AdeganGelas /></Adegan>
      <Adegan dari={V(20.7)} sampai={V(23.1)}><AdeganDimarahin /></Adegan>
      <Adegan dari={V(23.1)} sampai={V(29.1)}><AdeganSuaraMama /></Adegan>
      <Adegan dari={V(29.1)} sampai={V(35.04)}><AdeganMejaMakan /></Adegan>
      <Adegan dari={V(35.04)} sampai={V(39.4)}><AdeganPalingDepan /></Adegan>
      <Adegan dari={V(39.4)} sampai={V(41.71) - 0.1}><AdeganNarator /></Adegan>
      <Adegan dari={V(41.71) - 0.1} sampai={45}><AdeganPenutup /></Adegan>
      <Subtitle />

      {/* narasi: 3 potong */}
      <Sequence durationInFrames={f(4.95)} layout="none">
        <Audio src={staticFile("ep01v2/narasi.mp3")} trimAfter={f(4.95)} />
      </Sequence>
      <Sequence from={f(5.95)} durationInFrames={f(35.06 - 4.95)} layout="none">
        <Audio src={staticFile("ep01v2/narasi.mp3")} trimBefore={f(4.95)} trimAfter={f(35.06)} />
      </Sequence>
      <Sequence from={f(36.06)} layout="none">
        <Audio src={staticFile("ep01v2/narasi.mp3")} trimBefore={f(35.95)} />
      </Sequence>

      {/* efek suara dari folder SOUND (semua ±15 dB di bawah narasi) */}
      {[1.25, 1.75, 2.25, 2.75].map((at, i) => (
        <Sfx key={i} at={at} file="pop.mp3" />
      ))}
      <Sfx at={V(3.86) - 0.02} file="lompat.wav" />
      <Sfx at={5.8} file="whoosh.mp3" level={-42} />
      <Sfx at={V(7.47)} file="woosh.mp3" level={-42} />
      <Sfx at={V(7.6)} file="pop2.mp3" level={-42} />
      <Sfx at={V(8.5)} file="pop2.mp3" level={-42} />
      <Sfx at={V(9.5)} file="ting.mp3" level={-41} />
      {[V(10.4), V(11.54), V(12.94), V(15.09)].map((at, i) => (
        <Sfx key={`k${i}`} at={at} file="pop.mp3" level={-42} />
      ))}
      <Sfx at={V(14.36)} file="boing.mp3" level={-41} />
      <Sfx at={V(16.88) - 0.15} file="reveal.mp3" level={-39} potong={2.2} />
      <Sfx at={V(19.2) + 0.5} file="slip.mp3" level={-39} />
      <Sfx at={V(20.75)} file="buzzer.mp3" level={-41} />
      <Sfx at={V(22.11) - 0.05} file="side-eye.mp3" level={-37} potong={1.9} />
      <Sfx at={V(23.29)} file="flashback.mp3" level={-42} potong={2.5} />
      <Sfx at={V(36.03) - 0.1} file="pluck.wav" level={-40} />
      <Sfx at={V(38.48)} file="strings.wav" level={-42} potong={4.0} />
      <Sfx at={V(39.4) - 0.15} file="whoosh.mp3" level={-43} />
      <Sfx at={4.98} file="ding.mp3" level={-37} />

      {/* musik latar (versi Shorts): user minta dinaikin -> -31 dB, turun dikit pas "Gua anak pertama", pelan di akhir */}
      {musik && (
        <Audio
          src={staticFile("ep01v2/sfx/musik-apple-pie.m4a")}
          volume={(fr) =>
            gain("musik-apple-pie.m4a", -31) *
            interpolate(fr, [0, 15, f(V(35.04)), f(V(36.03)), f(V(39.3)), f(V(39.6)), f(43.5), f(45)], [0.4, 1, 1, 0.55, 0.55, 0.85, 0.85, 0], clamp)
          }
        />
      )}
    </AbsoluteFill>
  );
};
