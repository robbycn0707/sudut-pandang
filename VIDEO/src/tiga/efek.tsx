// Efek bersama standar baru (mulai Ep 5, asalnya dari Ep 4): transisi halus, waktu absolut, butiran film, vignette,
// sinar cahaya, debu melayang, langit gradasi, jam dinding 3D, gelembung omelan, label nama, dan kalimat tulisan tangan.
// Ep04.tsx sengaja masih pakai salinan sendiri biar hasil render lamanya nggak berubah.
import { loadFont } from "@remotion/google-fonts/Caveat";
import React, { createContext, useContext } from "react";
import { AbsoluteFill, Easing, Img, interpolate, Sequence, spring, staticFile, useCurrentFrame } from "remotion";
import * as THREE from "three";
import { hash } from "./Bengkel";
import { clamp, f, FPS, TEBAL, type V3 } from "./kit";
import { G, Rata, Toon } from "./toon";

export const { fontFamily: TANGAN } = loadFont("normal", { weights: ["700"], subsets: ["latin"] });

// ------------------------------------------------------------------ WAKTU + TRANSISI
const MulaiCtx = createContext(0);
/** waktu absolut (detik video) di dalam adegan */
export const useT = () => {
  const fr = useCurrentFrame();
  return fr / FPS + useContext(MulaiCtx);
};
const Pudar: React.FC<{ d: number; children: React.ReactNode }> = ({ d, children }) => {
  const fr = useCurrentFrame();
  const o = d > 0 ? interpolate(fr, [0, Math.max(1, f(d))], [0, 1], { ...clamp, easing: Easing.inOut(Easing.quad) }) : 1;
  return <AbsoluteFill style={{ opacity: o }}>{children}</AbsoluteFill>;
};
/** adegan yang masuk pelan (crossfade `masuk` detik sebelum `dari`) */
export const Halus: React.FC<{ dari: number; sampai: number; masuk?: number; children: React.ReactNode }> = ({ dari, sampai, masuk = 0.3, children }) => {
  const mulai = f(dari - masuk);
  return (
    <Sequence from={mulai} durationInFrames={f(sampai) - mulai} premountFor={20}>
      <MulaiCtx.Provider value={mulai / FPS}>
        <Pudar d={masuk}>{children}</Pudar>
      </MulaiCtx.Provider>
    </Sequence>
  );
};
export const halus = (a: number, b: number, t: number, e = Easing.inOut(Easing.cubic)) => interpolate(t, [a, b], [0, 1], { ...clamp, easing: e });

// ------------------------------------------------------------------ EFEK LAYAR
export const Butiran: React.FC = () => {
  const fr = useCurrentFrame();
  return (
    <AbsoluteFill style={{ mixBlendMode: "overlay", opacity: 0.09, pointerEvents: "none" }}>
      <Img src={staticFile(`umum/grain${fr % 4}.png`)} style={{ width: "100%", height: "100%" }} />
    </AbsoluteFill>
  );
};
export const Vignette: React.FC<{ kuat?: number; warna?: string }> = ({ kuat = 0.45, warna = "30,18,8" }) => (
  <AbsoluteFill style={{ background: `radial-gradient(ellipse at 50% 42%, rgba(${warna},0) 38%, rgba(${warna},${kuat}) 100%)`, pointerEvents: "none" }} />
);
export const Sinar: React.FC<{ warna?: string; kuat?: number; sudut?: number }> = ({ warna = "255,206,140", kuat = 0.22, sudut = 22 }) => {
  const t = useT();
  return (
    <AbsoluteFill style={{ mixBlendMode: "screen", pointerEvents: "none", overflow: "hidden" }}>
      {[0, 1, 2, 3].map((i) => (
        <div
          key={i}
          style={{
            position: "absolute",
            top: -300,
            left: 80 + i * 230 + Math.sin(t * 0.4 + i) * 40,
            width: 90 + (i % 2) * 70,
            height: 2800,
            transform: `rotate(${sudut}deg)`,
            transformOrigin: "top left",
            background: `linear-gradient(180deg, rgba(${warna},${kuat * (0.7 + 0.3 * Math.sin(t * 0.9 + i * 2))}) 0%, rgba(${warna},0) 75%)`,
            filter: "blur(18px)",
          }}
        />
      ))}
    </AbsoluteFill>
  );
};
export const Debu: React.FC<{ n?: number; warna?: string }> = ({ n = 26, warna = "255,230,180" }) => {
  const t = useT();
  return (
    <AbsoluteFill style={{ mixBlendMode: "screen", pointerEvents: "none" }}>
      {[...Array(n)].map((_, i) => {
        const x = (hash(i * 3.3) * 1080 + Math.sin(t * 0.3 + i) * 50 + t * 9 * (hash(i) - 0.5) + 1080) % 1080;
        const y = (hash(i * 5.1) * 1700 - t * 18 * (0.4 + hash(i * 2.2)) + 3400) % 1700;
        const s = 3 + hash(i * 9.7) * 7;
        return <div key={i} style={{ position: "absolute", left: x, top: y, width: s, height: s, borderRadius: "50%", background: `rgba(${warna},${0.35 + 0.4 * Math.sin(t * 2 + i) ** 2})`, filter: "blur(1.5px)" }} />;
      })}
    </AbsoluteFill>
  );
};
/** warna malam biru (multiply) */
export const Malam: React.FC<{ kuat?: number }> = ({ kuat = 1 }) => (
  <AbsoluteFill style={{ background: `linear-gradient(180deg, rgba(40,60,120,${0.55 * kuat}) 0%, rgba(20,30,70,${0.6 * kuat}) 100%)`, mixBlendMode: "multiply", pointerEvents: "none" }} />
);
/** warna foto lama (kenangan) */
export const FotoLama: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <AbsoluteFill style={{ filter: "sepia(0.75) saturate(0.7) contrast(0.95) brightness(1.02)" }}>
    {children}
    <AbsoluteFill style={{ boxShadow: "inset 0 0 0 26px #F4ECDD, inset 0 0 0 34px #1d1915", pointerEvents: "none" }} />
  </AbsoluteFill>
);

// ------------------------------------------------------------------ LANGIT
const cacheLangit = new Map<string, THREE.Texture>();
const teksturLangit = (stops: [number, string][]) => {
  const key = stops.map((s) => s.join(":")).join("|");
  const ada = cacheLangit.get(key);
  if (ada) return ada;
  const c = document.createElement("canvas");
  c.width = 4;
  c.height = 256;
  const g = c.getContext("2d")!;
  const gr = g.createLinearGradient(0, 0, 0, 256);
  for (const [p, w] of stops) gr.addColorStop(p, w);
  g.fillStyle = gr;
  g.fillRect(0, 0, 4, 256);
  const tx = new THREE.CanvasTexture(c);
  tx.colorSpace = THREE.SRGBColorSpace;
  cacheLangit.set(key, tx);
  return tx;
};
export const Langit: React.FC<{ stops: [number, string][]; pos: V3; skala: [number, number]; rotY?: number }> = ({ stops, pos, skala, rotY = 0 }) => (
  <mesh position={pos} rotation={[0, rotY, 0]} scale={[skala[0], skala[1], 1]}>
    <planeGeometry args={[1, 1]} />
    <meshBasicMaterial map={teksturLangit(stops)} fog={false} toneMapped={false} />
  </mesh>
);
export const LANGIT_SORE: [number, string][] = [[0, "#5E5A86"], [0.35, "#D9826A"], [0.62, "#F6B26B"], [0.8, "#FFD9A0"], [1, "#FFE8C2"]];
export const LANGIT_SENJA: [number, string][] = [[0, "#2E3557"], [0.4, "#6E5C80"], [0.7, "#C67E72"], [1, "#E9A77A"]];
export const LANGIT_MALAM: [number, string][] = [[0, "#0B1324"], [0.6, "#1E2D4D"], [1, "#3A4C70"]];

const cacheGedung = new Map<number, THREE.MeshBasicMaterial>();
/** bahan gedung kota malam (jendela dingin, sesekali hangat) */
export const bahanGedung = (v: number) => {
  const ada = cacheGedung.get(v);
  if (ada) return ada;
  const c = document.createElement("canvas");
  c.width = 64;
  c.height = 128;
  const g = c.getContext("2d")!;
  g.fillStyle = ["#1B2944", "#22304C", "#18243B", "#263553"][v % 4];
  g.fillRect(0, 0, 64, 128);
  for (let r = 0; r < 12; r++)
    for (let k = 0; k < 4; k++) {
      const h = hash(v * 100 + r * 7 + k * 13);
      g.fillStyle = h > 0.72 ? (h > 0.97 ? "#E9D9A6" : "#BFD6F2") : "#2C3B5A";
      g.fillRect(5 + k * 15, 4 + r * 10, 9, 6);
    }
  const tx = new THREE.CanvasTexture(c);
  tx.colorSpace = THREE.SRGBColorSpace;
  tx.magFilter = THREE.NearestFilter;
  const m = new THREE.MeshBasicMaterial({ map: tx, toneMapped: false });
  cacheGedung.set(v, m);
  return m;
};

// ------------------------------------------------------------------ PROPERTI
/** jam dinding 3D (menghadap +z). `menit` total dari jam 12 (contoh 10:00 = 600). */
export const JamDinding: React.FC<{ pos: V3; menit: number; skala?: number }> = ({ pos, menit, skala = 1 }) => {
  const sJam = -((menit / 60) % 12) / 12 * Math.PI * 2;
  const sMenit = -((menit % 60) / 60) * Math.PI * 2;
  return (
    <group position={pos} scale={skala}>
      <Toon geo={G.tabung} warna="#2B2622" rot={[Math.PI / 2, 0, 0]} skala={[1.0, 0.1, 1.0]} garis={0.03} />
      <Rata geo={G.lingkaran} warna="#FFFDF6" pos={[0, 0, 0.055]} skala={0.88} />
      {[...Array(12)].map((_, i) => {
        const a = (i / 12) * Math.PI * 2;
        return <Rata key={i} geo={G.kotak} warna="#2B2622" pos={[Math.sin(a) * 0.37, Math.cos(a) * 0.37, 0.06]} rot={[0, 0, -a]} skala={[0.025, i % 3 === 0 ? 0.08 : 0.04, 0.01]} />;
      })}
      <group position={[0, 0, 0.065]} rotation={[0, 0, sJam]}>
        <Rata geo={G.kotak} warna="#1d1915" pos={[0, 0.11, 0]} skala={[0.045, 0.24, 0.01]} />
      </group>
      <group position={[0, 0, 0.07]} rotation={[0, 0, sMenit]}>
        <Rata geo={G.kotak} warna="#C0503E" pos={[0, 0.16, 0]} skala={[0.03, 0.33, 0.01]} />
      </group>
      <Rata geo={G.lingkaran} warna="#1d1915" pos={[0, 0, 0.075]} skala={0.06} />
    </group>
  );
};

/** gelembung omelan: coretan kusut yang digambar */
export const Omelan: React.FC<{ x?: number; y?: number; skala?: number }> = ({ x = 360, y = 300, skala = 1 }) => {
  const fr = useCurrentFrame();
  const panjang = 3200;
  const d = interpolate(fr, [0, 40], [panjang, 0], clamp);
  const s = spring({ frame: fr, fps: FPS, config: { damping: 10, stiffness: 200 } });
  return (
    <div style={{ position: "absolute", left: x, top: y, width: 520, height: 400, transform: `scale(${s * skala}) rotate(${Math.sin(fr * 0.9) * 2}deg)`, transformOrigin: "30% 90%" }}>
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

/** gelembung tulisan (stempel) */
export const Gelembung: React.FC<{ teks: string; x: number; y: number; warna?: string; rot?: number }> = ({ teks, x, y, warna = "#E2574C", rot = -4 }) => {
  const fr = useCurrentFrame();
  const s = spring({ frame: fr, fps: FPS, config: { damping: 9, stiffness: 230, mass: 0.6 } });
  return (
    <div style={{ position: "absolute", left: x, top: y, transform: `translate(-50%,-50%) scale(${s}) rotate(${rot}deg)`, padding: "18px 40px", background: "#FFFDF6", border: "10px solid #1d1915", borderRadius: 40, boxShadow: "0 12px 0 rgba(0,0,0,.25)", fontFamily: TEBAL, fontWeight: 900, fontSize: 96, color: warna, whiteSpace: "nowrap" }}>
      {teks}
    </div>
  );
};

/** label nama tokoh, muncul dari kiri */
export const LabelNama: React.FC<{ judul: string; sub: string; warna: string }> = ({ judul, sub, warna }) => {
  const fr = useCurrentFrame();
  const s = spring({ frame: fr, fps: FPS, config: { damping: 13, stiffness: 160 } });
  return (
    <div style={{ position: "absolute", left: 60, top: 200, transform: `translateX(${(1 - s) * -700}px) rotate(-2deg)`, background: "#FFFDF6", border: "8px solid #1d1915", borderRadius: 26, padding: "18px 36px 22px", boxShadow: "0 10px 0 rgba(0,0,0,.25)", fontFamily: TEBAL, fontWeight: 900 }}>
      <div style={{ fontSize: 66, color: "#1d1915", lineHeight: 1 }}>{judul}</div>
      <div style={{ marginTop: 10, display: "inline-block", fontSize: 38, color: "#FFFFFF", background: warna, padding: "6px 20px", borderRadius: 14, border: "5px solid #1d1915" }}>{sub}</div>
    </div>
  );
};

/** kalimat tulisan tangan per kata (dipakai buat kalimat orang tua). Waktu `a0/a1` = waktu AUDIO, diubah lewat `V`. */
export type BarisTangan = { teks: string; a0: number; a1: number; besar?: boolean };
export const KalimatTangan: React.FC<{ baris: BarisTangan[]; V: (a: number) => number; hilang: number; top?: number }> = ({ baris, V, hilang, top = 230 }) => {
  const T = useT();
  const o = interpolate(T, [hilang - 0.2, hilang + 0.4], [1, 0], clamp);
  return (
    <div style={{ position: "absolute", left: 70, right: 150, top, opacity: o, fontFamily: TANGAN, fontWeight: 700, color: "#FFF8EA", textShadow: "0 4px 0 rgba(40,20,5,.55), 0 0 30px rgba(60,30,5,.45)" }}>
      {baris.map((k, i) => {
        const kata = k.teks.split(" ");
        const mulai = V(k.a0);
        const durasi = V(k.a1) - mulai;
        const aktif = i === baris.length - 1 || T < V(baris[i + 1].a0);
        return (
          <div key={i} style={{ fontSize: k.besar ? 92 : 66, lineHeight: 1.06, marginBottom: k.besar ? 18 : 10, opacity: aktif ? 1 : 0.62, color: k.besar ? "#FFF8EA" : "#FFD9A0" }}>
            {kata.map((w, j) => {
              const at = mulai + (j / kata.length) * durasi * 0.9;
              const p = interpolate(T, [at, at + 0.35], [0, 1], { ...clamp, easing: Easing.out(Easing.quad) });
              return (
                <span key={j} style={{ display: "inline-block", marginRight: 22, opacity: p, transform: `translateY(${(1 - p) * 18}px)`, filter: `blur(${(1 - p) * 6}px)` }}>
                  {w}
                </span>
              );
            })}
          </div>
        );
      })}
    </div>
  );
};
