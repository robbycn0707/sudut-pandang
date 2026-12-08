// SULUNG Part 4 — "Ayah dan bengkel las". Gaya 3D kartun mainan (pakai tiga/kit.tsx + tiga/Bengkel.tsx).
// Narasi: public/ep04/narasi.mp3 (dari user, 55 dtk). Timing kalimat dari silencedetect ffmpeg (26 potong suara).
// Waktu video: +1 dtk kartu judul setelah "...bengkel las Ayah." (audio 4,9) dan +1,3 dtk jeda napas sebelum
// "Dan anak pertamanya..." (audio 41,66): layar gelap, detak jantung, suara kota masuk pelan.
// Lebih halus dari Ep 3: tiap adegan nyambung pakai crossfade, kamera selalu gerak pelan (easing), ada butiran film,
// sinar cahaya, debu melayang, percikan las 3D yang nerangin sekitarnya, dan kalimat Ayah ditulis tangan di layar.
import { loadFont } from "@remotion/google-fonts/Caveat";
import React, { createContext, useContext } from "react";
import { AbsoluteFill, Audio, Easing, Img, interpolate, Sequence, spring, staticFile, useCurrentFrame } from "remotion";
import * as THREE from "three";
import { Anak3D } from "../tiga/Anak3D";
import { AyahLas, Bayi, Bengkel, Glow, hash, kedip, KalengOli, Landasan, Motor, Percikan, TabungGas, teksturTeks } from "../tiga/Bengkel";
import {
  AYAH, Cahaya, clamp, DEWASA, f, FPS, type Frasa, Kam, Kamera, Kanvas, KartuJudul, KECIL, lerp3, MAMA, NARATOR,
  PenandaWaktu, Subtitle, TEBAL, type V3, buatPotongan, buatSuara,
} from "../tiga/kit";
import { RuangTamu, RumahBoneka } from "../tiga/Ruangan";
import { G, Rata, Toon } from "../tiga/toon";

const { fontFamily: TANGAN } = loadFont("normal", { weights: ["700"], subsets: ["latin"] });

export const EP04_FPS = FPS;
export const EP04_FRAMES = 1770; // 59 detik

const POT1 = 4.9; // abis "...bengkel las Ayah." -> kartu judul 1 dtk
const JEDA_A = 41.66; // jeda napas sebelum "Dan anak pertamanya..."
const JEDA = 1.3;
const V = (a: number) => (a < POT1 ? a : a < JEDA_A ? a + 1 : a + 1 + JEDA);
const GELAP = V(JEDA_A); // 42.66: mulai jeda (gelap)

// ------------------------------------------------------------------ SUARA (narasi rata-rata -23.8 dB)
const { gain, Sfx } = buatSuara("ep04/sfx", {
  "cetik.wav": -31.2, "desis.wav": -14.9, "ding.mp3": -26.2, "flashback.mp3": -20.6, "gerinda.wav": -16.1, "impact.wav": -19.8,
  "jantung.mp3": -17.1, "kota.wav": -15.7, "kresek.wav": -19.7, "langkah.mp3": -39.2, "las-pendek.wav": -22.1, "las.wav": -22.4,
  "motor.mp3": -15.7, "musik-ayah.m4a": -17.3, "musik-hangat.m4a": -20.1, "palu.wav": -23.4, "piano1.wav": -19.2, "piano2.wav": -14.4,
  "piano3.wav": -16.0, "piano4.wav": -16.2, "pluck.wav": -22.4, "pop.mp3": -21.0, "rolling.wav": -18.3, "tetes.wav": -22.4,
  "whoosh.mp3": -19.1, "whoosh2.mp3": -19.1, "woosh.mp3": -23.8, "yeay.mp3": -18.2,
});

// ------------------------------------------------------------------ SUBTITLE (kalimat Ayah nggak pakai subtitle, ditulis tangan)
const FRASA: Frasa[] = [
  ["gua baru tau,", 0.0, 1.02],
  ["umur dua puluh empat...", 1.28, 2.43],
  ["kalau gua lahir di bengkel las ayah.", 2.84, 4.8],
  ["mama baru cerita pas gua mau berangkat ke jakarta.", 5.21, 7.69],
  ["dan ternyata, tempat itu...", 8.05, 9.78],
  ["emang dari kecil udah jadi tempat gua.", 9.92, 12.44],
  ["suara gerinda.", 12.79, 14.13],
  ["ketukan palu yang kuat.", 14.38, 15.77],
  ["knalpot motor yang lagi dibenerin.", 16.07, 17.99],
  ["bau oli.", 18.25, 19.28],
  ["bau karbit.", 19.48, 20.27],
  ["gua pernah bantuin ayah di situ.", 20.67, 22.45],
  ["ayah gua nggak banyak omong.", 22.7, 24.15],
  ["tegas.", 24.44, 25.05],
  ["keras.", 25.25, 25.91],
  ["tapi tiap pulang kerja...", 26.11, 27.59],
  ["selalu ada jajan buat kita.", 27.75, 29.53],
  ["biasanya pisang crispy.", 29.75, 31.53],
  ["ayah nggak pernah bilang sayang.", 31.72, 34.2],
  ["tapi ya...", 34.39, 35.41],
  ["itu caranya.", 35.64, 36.32],
  ["satu lagi.", 36.51, 37.02],
  ["ayah nggak pernah mau anak-anaknya", 37.12, 38.96],
  ["sekolah, kuliah, atau kerja jauh dari rumah.", 39.19, 41.52],
  ["dan anak pertamanya...", 41.79, 43.24],
  ["sekarang di jakarta.", 43.41, 44.6],
  ["...dan gua belum selesai cerita.", 53.09, 54.99],
];
const POTONGAN = buatPotongan(FRASA, V);
const kuning = (t: string) => ["BENGKEL", "LAS AYAH.", "CRISPY.", "CARANYA.", "JAKARTA.", "SAYANG."].some((k) => t.includes(k));

const GUA_D = DEWASA[0];
/** skala adik-adik waktu kecil dibanding Ayah */
const KC = 0.74;

// ------------------------------------------------------------------ WAKTU + TRANSISI HALUS
/** waktu absolut (detik video) di dalam adegan */
const MulaiCtx = createContext(0);
const useT = () => {
  const fr = useCurrentFrame();
  return fr / FPS + useContext(MulaiCtx);
};
const Pudar: React.FC<{ d: number; children: React.ReactNode }> = ({ d, children }) => {
  const fr = useCurrentFrame();
  const o = d > 0 ? interpolate(fr, [0, Math.max(1, f(d))], [0, 1], { ...clamp, easing: Easing.inOut(Easing.quad) }) : 1;
  return <AbsoluteFill style={{ opacity: o }}>{children}</AbsoluteFill>;
};
/** adegan yang masuk pelan (crossfade `masuk` detik sebelum `dari`) */
const Halus: React.FC<{ dari: number; sampai: number; masuk?: number; children: React.ReactNode }> = ({ dari, sampai, masuk = 0.3, children }) => {
  const mulai = f(dari - masuk);
  return (
    <Sequence from={mulai} durationInFrames={f(sampai) - mulai} premountFor={20}>
      <MulaiCtx.Provider value={mulai / FPS}>
        <Pudar d={masuk}>{children}</Pudar>
      </MulaiCtx.Provider>
    </Sequence>
  );
};
const halus = (a: number, b: number, t: number, e = Easing.inOut(Easing.cubic)) => interpolate(t, [a, b], [0, 1], { ...clamp, easing: e });

// ------------------------------------------------------------------ EFEK LAYAR (butiran film, vignette, sinar, debu)
const Butiran: React.FC = () => {
  const fr = useCurrentFrame();
  return (
    <AbsoluteFill style={{ mixBlendMode: "overlay", opacity: 0.09, pointerEvents: "none" }}>
      <Img src={staticFile(`ep04/grain${fr % 4}.png`)} style={{ width: "100%", height: "100%" }} />
    </AbsoluteFill>
  );
};
const Vignette: React.FC<{ kuat?: number; warna?: string }> = ({ kuat = 0.45, warna = "30,18,8" }) => (
  <AbsoluteFill style={{ background: `radial-gradient(ellipse at 50% 42%, rgba(${warna},0) 38%, rgba(${warna},${kuat}) 100%)`, pointerEvents: "none" }} />
);
/** sinar cahaya miring (god rays) yang geser pelan */
const Sinar: React.FC<{ warna?: string; kuat?: number; sudut?: number }> = ({ warna = "255,206,140", kuat = 0.22, sudut = 22 }) => {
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
/** debu melayang kena cahaya */
const Debu: React.FC<{ n?: number; warna?: string }> = ({ n = 26, warna = "255,230,180" }) => {
  const t = useT();
  return (
    <AbsoluteFill style={{ mixBlendMode: "screen", pointerEvents: "none" }}>
      {[...Array(n)].map((_, i) => {
        const x = (hash(i * 3.3) * 1080 + Math.sin(t * 0.3 + i) * 50 + t * 9 * (hash(i) - 0.5)) % 1080;
        const y = (hash(i * 5.1) * 1700 - t * 18 * (0.4 + hash(i * 2.2)) + 1900) % 1700;
        const s = 3 + hash(i * 9.7) * 7;
        return <div key={i} style={{ position: "absolute", left: x, top: y, width: s, height: s, borderRadius: "50%", background: `rgba(${warna},${0.35 + 0.4 * Math.sin(t * 2 + i) ** 2})`, filter: "blur(1.5px)" }} />;
      })}
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------------ TEKSTUR 3D (langit, jendela gedung, plang)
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
const Langit: React.FC<{ stops: [number, string][]; pos: V3; skala: [number, number]; rotY?: number }> = ({ stops, pos, skala, rotY = 0 }) => (
  <mesh position={pos} rotation={[0, rotY, 0]} scale={[skala[0], skala[1], 1]}>
    <planeGeometry args={[1, 1]} />
    <meshBasicMaterial map={teksturLangit(stops)} fog={false} toneMapped={false} />
  </mesh>
);
const LANGIT_SORE: [number, string][] = [[0, "#5E5A86"], [0.35, "#D9826A"], [0.62, "#F6B26B"], [0.8, "#FFD9A0"], [1, "#FFE8C2"]];
const LANGIT_SENJA: [number, string][] = [[0, "#2E3557"], [0.4, "#6E5C80"], [0.7, "#C67E72"], [1, "#E9A77A"]];

const cacheGedung = new Map<number, THREE.MeshBasicMaterial>();
const bahanGedung = (v: number) => {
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
const HITAM_B = new THREE.MeshBasicMaterial({ color: "#0b0f18", side: THREE.BackSide });

/** cahaya gelap (bengkel malam / layar hampir hitam) */
const CahayaGelap: React.FC<{ k?: number }> = ({ k = 1 }) => (
  <>
    <ambientLight intensity={0.1 * k} />
    <hemisphereLight args={["#6B5A4A", "#1a120c", 0.25 * k]} />
  </>
);

/** titik las + cahayanya (point light kedip + pendar) */
const NyalaLas: React.FC<{ pos: V3; t: number; nyala?: number; seed?: number; rate?: number; arah?: V3 }> = ({ pos, t, nyala = 1, seed = 0, rate = 70, arah = [0.2, 0.5, 0.6] }) => {
  if (nyala <= 0.001) return null;
  const k = kedip(t + seed) * nyala;
  return (
    <group>
      <pointLight position={[pos[0], pos[1] + 0.15, pos[2] + 0.2]} intensity={16 * k} distance={9} decay={1.5} color="#FFB060" />
      <Glow pos={pos} size={0.7 + 0.5 * k} warna="#FFFFFF" opacity={0.95 * nyala} />
      <Glow pos={pos} size={2.6 + k} warna="#FF9A3C" opacity={0.45 * nyala} />
      <Percikan pos={pos} t={t} rate={rate * nyala} arah={arah} sebar={1.1} laju={2.8} seed={seed} />
    </group>
  );
};

/** meja kecil buat benda yang dilas */
const MejaLas: React.FC<{ pos: V3; rotY?: number }> = ({ pos, rotY = 0 }) => (
  <group position={pos} rotation={[0, rotY, 0]}>
    <Toon geo={G.kotak} warna="#5B6168" pos={[0, 0.98, 0]} skala={[0.95, 0.07, 0.6]} garis={0.04} />
    {[-0.4, 0.4].map((x) => (
      <Toon key={x} geo={G.kotak} warna="#3C4146" pos={[x, 0.48, 0]} skala={[0.07, 0.96, 0.5]} />
    ))}
    <Toon geo={G.kotak} warna="#7D848B" pos={[-0.1, 1.05, 0.02]} skala={[0.7, 0.07, 0.1]} garis={0.05} />
    <Toon geo={G.kotak} warna="#7D848B" pos={[0.12, 1.05, 0.02]} rot={[0, 0.9, 0]} skala={[0.5, 0.07, 0.1]} garis={0.05} />
  </group>
);

// ------------------------------------------------------------------ ADEGAN
/** 1. Hook: layar gelap, las nyala nerangin bengkel. Di "lahir di bengkel" kamera geser ke bayi di peti kayu.
 *  `akhir` = versi penutup: las padam pelan, balik gelap (nyambung ke awal). */
const AYAH_LAS_POS: V3 = [0.4, 0, -0.3];
const TITIK_LAS: V3 = [-0.14, 1.08, 0.24];
const AdeganBengkelGelap: React.FC<{ akhir?: boolean }> = ({ akhir }) => {
  const T = useT();
  const t0 = akhir ? V(53.0) : 0;
  const l = T - t0;
  const pan = akhir ? 0 : halus(2.7, 3.9, T);
  const dorong = halus(0, 4.9, l, Easing.linear);
  const nyala = akhir ? interpolate(T, [V(53.0), V(54.4), V(54.6), 57.55, 57.75, 58.3], [1, 1, 0.55, 0.4, 1, 0], clamp) : interpolate(T, [0.05, 0.12], [0, 1], clamp);
  const camA: Kam = { pos: lerp3([1.95, 1.95, 4.5], [1.55, 1.85, 3.75], dorong), lihat: [-0.05, 1.3, 0.0] };
  const camB: Kam = { pos: [-0.95, 1.5, 3.4], lihat: [-1.8, 0.45, 1.0] };
  const k: Kam = { pos: lerp3(camA.pos, camB.pos, pan), lihat: lerp3(camA.lihat, camB.lihat, pan), fov: 36 - pan * 2 };
  const gelapAkhir = akhir ? interpolate(T, [57.9, 58.4], [0, 1], clamp) : 0;
  return (
    <AbsoluteFill>
      <Kanvas bg="#0b0806">
        <Kamera k={k} />
        <CahayaGelap k={akhir ? 1 - gelapAkhir : 1} />
        <Bengkel lampu={0} motor={false} />
        <AyahLas pos={AYAH_LAS_POS} rotY={-0.75} masker={0} tanganDepan={[0.82, 0.92]} ekspresi="datar" />
        <MejaLas pos={[-0.3, 0, 0.42]} rotY={-0.75} />
        <NyalaLas pos={TITIK_LAS} t={T} nyala={nyala} />
        {!akhir && (
          <group>
            <Bayi pos={[-1.85, 0, 1.0]} rotY={0.45} napas={Math.sin(T * 3)} />
            <pointLight position={[-1.6, 1.4, 1.6]} intensity={2.2 * pan} distance={4} decay={1.5} color="#FFC890" />
            <Glow pos={[-1.75, 0.5, 1.05]} size={1.6} warna="#FFB070" opacity={0.25 * pan} />
          </group>
        )}
      </Kanvas>
      <Vignette kuat={0.7} warna="0,0,0" />
      {akhir && <AbsoluteFill style={{ background: "#000", opacity: gelapAkhir }} />}
    </AbsoluteFill>
  );
};

/** koper (buat adegan Agustus 2026) */
const Koper: React.FC<{ pos: V3 }> = ({ pos }) => (
  <group position={pos}>
    <Toon geo={G.kotakTumpul} warna="#2F4E6F" pos={[0, 0.44, 0]} skala={[0.62, 0.72, 0.36]} />
    {[-0.12, 0.12].map((x) => (
      <Rata key={x} geo={G.kotak} warna="#22384F" pos={[x, 0.44, 0.17]} skala={[0.04, 0.6, 0.01]} />
    ))}
    <Toon geo={G.kotak} warna="#1d1915" pos={[0, 0.9, 0]} skala={[0.24, 0.05, 0.05]} garis={0.08} />
    {[-0.2, 0.2].map((x) => (
      <Toon key={`r${x}`} geo={G.bola} warna="#1d1915" pos={[x, 0.05, 0.05]} skala={0.08} garis={0} />
    ))}
  </group>
);

/** 3. "Mama baru cerita pas gua mau berangkat ke Jakarta." */
const AdeganMamaCerita: React.FC = () => {
  const T = useT();
  const p = halus(V(4.9) - 0.3, V(7.9), T, Easing.inOut(Easing.quad));
  const nengok = halus(V(5.4), V(5.9), T);
  return (
    <AbsoluteFill>
      <Kanvas>
        <Kamera k={{ pos: lerp3([0.2, 2.1, 8.1], [0.15, 2.0, 7.0], p), lihat: [0.15, 1.45, 0.4], fov: 38 }} />
        <Cahaya hangat={1.02} />
        <RuangTamu />
        <Koper pos={[-1.45, 0, 0.85]} />
        <Anak3D {...GUA_D} pos={[-0.65, 0, 0.55]} rotY={0.05 + nengok * 0.5} ekspresi={T > V(6.4) ? "kaget" : "senyum"} lirikKe={nengok} tanganBeda={[0.12, 0.05]} />
        <group position={[1.0, 0, 0.55]} rotation={[0, -0.55, 0]}>
          <Anak3D {...MAMA} ekspresi="senyum" tanganBeda={[0.2 + 0.12 * Math.sin(T * 4.5), 0.32 + 0.18 * Math.sin(T * 3.6 + 1)]} />
        </group>
      </Kanvas>
      <Sinar kuat={0.12} />
      <Vignette kuat={0.3} />
      <Sequence from={8} layout="none">
        <PenandaWaktu teks="Agustus 2026" />
      </Sequence>
    </AbsoluteFill>
  );
};

/** 4. Pintu besi gulung naik, bengkel kebuka. Gua kecil duduk di pojok ngeliatin Ayah ngelas. */
const AYAH_POJOK: V3 = [1.25, 0, -1.3];
const TITIK_POJOK: V3 = [0.78, 1.08, -0.72];
const AdeganBukaBengkel: React.FC = () => {
  const T = useT();
  const buka = halus(V(7.9) + 0.1, V(7.9) + 1.4, T, Easing.inOut(Easing.quad));
  const masuk = halus(V(9.6), V(12.6), T, Easing.inOut(Easing.cubic));
  const k: Kam = {
    pos: lerp3([0.0, 2.3, 11.5], [-1.2, 1.55, 3.4], masuk),
    lihat: lerp3([0.0, 2.0, 0], [-2.2, 1.0, -0.8], masuk),
    fov: 40 - masuk * 4,
  };
  return (
    <AbsoluteFill>
      <Kanvas bg="#F3D3A0">
        <Kamera k={k} />
        <Cahaya hangat={0.95} />
        <Langit stops={LANGIT_SORE.slice(2)} pos={[0, 8, -30]} skala={[90, 40]} />
        <Bengkel pintu={buka} lampu={1} />
        <AyahLas pos={AYAH_POJOK} rotY={-0.5} masker={0} tanganDepan={[0.82, 0.92]} ekspresi="datar" />
        <MejaLas pos={[0.72, 0, -0.62]} rotY={-0.5} />
        <NyalaLas pos={TITIK_POJOK} t={T} nyala={buka} seed={4} rate={50} />
        {/* gua kecil "duduk" di belakang peti */}
        <group position={[-2.25, 0, -0.75]} scale={0.7}>
          <Anak3D {...KECIL[0]} rotY={0.55} ekspresi="senyum" lirikKe={1} lompat={Math.abs(Math.sin(T * 2.2)) * 0.04} />
        </group>
        <Toon geo={G.kotak} warna="#A9774E" pos={[-2.25, 0.32, -0.35]} skala={[1.0, 0.64, 0.5]} garis={0.03} />
        <Rata geo={G.kotak} warna="#8B5A3C" pos={[-2.25, 0.32, -0.095]} skala={[0.9, 0.04, 0.01]} />
      </Kanvas>
      <Sinar kuat={0.18 * buka} sudut={-20} />
      <Debu n={22} />
      <Vignette kuat={0.35} />
      <Sequence from={f(1.6)} layout="none">
        <PenandaWaktu teks="dulu, di bengkel" />
      </Sequence>
    </AbsoluteFill>
  );
};

/** 5a. "Suara gerinda." */
const AdeganGerinda: React.FC = () => {
  const T = useT();
  const kontak: V3 = [-0.2, 0.92, 0.02];
  const getar = Math.sin(T * 80) * 0.006;
  return (
    <AbsoluteFill>
      <Kanvas bg="#140d08">
        <Kamera k={{ pos: lerp3([0.6, 1.5, 3.3], [0.42, 1.4, 2.85], halus(V(12.62), V(14.25), T, Easing.linear)), lihat: [-0.1, 1.05, 0], fov: 36 }} />
        <CahayaGelap k={2.2} />
        <directionalLight position={[3, 3, 3]} intensity={0.7} color="#9FC3FF" />
        <Toon geo={G.kotak} warna="#6B7177" pos={[-0.45, 0.86, 0]} skala={[2.6, 0.12, 0.3]} garis={0.03} />
        <group position={[0, getar, 0]}>
          <group position={[-0.2, 1.24, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <Toon geo={G.tabung} warna="#8A8F95" skala={[0.66, 0.04, 0.66]} garis={0.04} />
          </group>
          {[0, 1, 2].map((i) => (
            <Rata key={i} geo={G.kotak} warna="#5A5F65" pos={[-0.2, 1.24, 0.026]} rot={[0, 0, T * 38 + (i * Math.PI) / 3]} skala={[0.6, 0.02, 0.01]} />
          ))}
          <Toon geo={G.kapsul} warna="#3E6E8C" pos={[0.38, 1.32, -0.04]} rot={[0, 0, Math.PI / 2 - 0.2]} skala={[0.26, 0.5, 0.26]} />
          <Toon geo={G.kapsul} warna="#1d1915" pos={[0.05, 1.48, -0.04]} rot={[0, 0, 0.3]} skala={[0.1, 0.22, 0.1]} garis={0.08} />
          <Toon geo={G.kapsul} warna="#F8DCC8" pos={[0.75, 1.24, 0]} rot={[0, 0, Math.PI / 2 + 0.3]} skala={[0.16, 0.34, 0.16]} />
          <Toon geo={G.kapsul} warna="#6E7F6A" pos={[1.05, 1.12, 0]} rot={[0, 0, Math.PI / 2 + 0.3]} skala={[0.22, 0.3, 0.22]} />
        </group>
        <pointLight position={[-0.4, 1.0, 0.4]} intensity={14 * kedip(T)} distance={6} decay={1.5} color="#FFB060" />
        <Glow pos={kontak} size={0.9} warna="#FFFFFF" opacity={0.9} />
        <Glow pos={kontak} size={2.4} warna="#FF9A3C" opacity={0.5} />
        <Percikan pos={kontak} t={T} rate={190} arah={[-1, 0.35, 0.35]} sebar={0.55} laju={4.6} umur={0.6} lantai={-9} />
      </Kanvas>
      <Vignette kuat={0.6} warna="0,0,0" />
    </AbsoluteFill>
  );
};

/** 5b. "Ketukan palu yang kuat." Palu jatuh dua kali ke besi panas di landasan */
const PUKUL = [V(14.62), V(15.3)];
const AdeganPalu: React.FC = () => {
  const T = useT();
  let sudut = 1.05;
  for (const h of PUKUL) {
    if (T >= h - 0.32 && T < h) sudut = 1.05 * (1 - Easing.in(Easing.cubic)((T - (h - 0.32)) / 0.32));
    else if (T >= h && T < h + 0.1) sudut = 0;
    else if (T >= h + 0.1 && T < h + 0.4) sudut = 1.05 * Easing.out(Easing.quad)((T - h - 0.1) / 0.3);
  }
  const kena = PUKUL.find((h) => T >= h && T < h + 0.25);
  const kilat = kena !== undefined ? 1 - (T - kena) / 0.25 : 0;
  return (
    <AbsoluteFill>
      <Kanvas bg="#160e09">
        <Kamera k={{ pos: lerp3([1.15, 1.6, 3.2], [0.9, 1.5, 2.75], halus(V(14.25), V(15.92), T, Easing.linear)), lihat: [0.2, 0.95, 0], fov: 38 }} goyang={kilat > 0.5 ? 1.2 : 0} />
        <CahayaGelap k={2.5} />
        <directionalLight position={[-3, 4, 3]} intensity={0.8} color="#FFD7A8" />
        <Landasan panas={1} />
        <group position={[0.75, 1.2, 0.05]} rotation={[0, 0, sudut]}>
          <Toon geo={G.kotak} warna="#8B5A3C" pos={[-0.35, 0, 0]} skala={[0.72, 0.07, 0.07]} garis={0.06} />
          <Toon geo={G.kotakTumpul} warna="#3C4146" pos={[-0.7, -0.05, 0]} skala={[0.16, 0.3, 0.2]} garis={0.04} />
        </group>
        <Toon geo={G.kapsul} warna="#F8DCC8" pos={[0.95, 1.22, 0.05]} rot={[0, 0, Math.PI / 2]} skala={[0.17, 0.3, 0.17]} />
        <Toon geo={G.kapsul} warna="#6E7F6A" pos={[1.3, 1.22, 0.05]} rot={[0, 0, Math.PI / 2]} skala={[0.24, 0.34, 0.24]} />
        <pointLight position={[0, 1.2, 0.5]} intensity={5 + 30 * kilat} distance={6} decay={1.5} color="#FF9A3C" />
        {PUKUL.map((h, i) => (
          <Percikan key={i} pos={[0.02, 1.02, 0.05]} t={T} dari={h} sampai={h + 0.07} rate={420} arah={[0, 0.9, 0.2]} sebar={1.6} laju={2.6} umur={0.55} seed={i * 50} lantai={0.6} />
        ))}
        {kilat > 0 && <Glow pos={[0.02, 1.02, 0.1]} size={2.8 * kilat} warna="#FFE2A0" opacity={kilat} />}
      </Kanvas>
      <Vignette kuat={0.6} warna="0,0,0" />
    </AbsoluteFill>
  );
};

/** 5c. "Knalpot motor yang lagi dibenerin." Asap keluar dari knalpot, motor getar */
const AdeganKnalpot: React.FC = () => {
  const T = useT();
  const l = T - V(15.92);
  const rev = 0.5 + 0.5 * Math.max(0, Math.sin(l * 4.2));
  const puff = [...Array(16)].map((_, i) => {
    const b = i * 0.14;
    const a = l - b;
    if (a < 0 || a > 1.4) return null;
    const s = 0.12 + a * 0.55 * (0.7 + 0.6 * hash(i));
    return (
      <mesh key={i} geometry={G.bola} position={[-0.95 - a * 1.1 - a * a * 0.3, 0.52 + a * 0.45 + hash(i * 2) * 0.1, 0.24 + (hash(i * 3) - 0.5) * 0.3 * a]} scale={s}>
        <meshBasicMaterial color="#B8B2AA" transparent opacity={0.55 * (1 - a / 1.4)} depthWrite={false} />
      </mesh>
    );
  });
  return (
    <AbsoluteFill>
      <Kanvas bg="#2a1d14">
        <Kamera k={{ pos: lerp3([-2.25, 0.95, 2.3], [-2.0, 0.9, 2.0], halus(V(15.92), V(18.12), T, Easing.linear)), lihat: [-0.6, 0.62, 0.1], fov: 40 }} goyang={0.15 * rev} />
        <Cahaya hangat={0.6} />
        <Bengkel lampu={0.8} motor={false} />
        <Motor pos={[0.1, 0, 0]} getar={Math.sin(T * 95) * 0.008 * (1 + rev)} warna="#3E6E8C" />
        {puff}
      </Kanvas>
      <Vignette kuat={0.5} />
    </AbsoluteFill>
  );
};

/** 5d. "Bau oli." Tetesan oli jatuh ke wadah */
const TETES = [V(18.28), V(18.72), V(19.1)];
const AdeganOli: React.FC = () => {
  const T = useT();
  const sumber: V3 = [-0.18, 0.92, 0];
  const dasar = 0.13;
  const jatuh = Math.sqrt((2 * (sumber[1] - dasar)) / 9.8);
  return (
    <AbsoluteFill>
      <Kanvas bg="#2a1d14">
        <Kamera k={{ pos: lerp3([0.5, 1.15, 3.3], [0.35, 1.1, 2.9], halus(V(18.12), V(19.38), T, Easing.linear)), lihat: [-0.2, 0.62, 0], fov: 38 }} />
        <Cahaya hangat={0.7} />
        <Bengkel lampu={0.8} motor={false} />
        <KalengOli pos={[0.48, 1.22, 0]} rot={[0, 0, 2.2]} />
        <Toon geo={G.tabung} warna="#3C4146" pos={[-0.18, 0.06, 0]} skala={[0.95, 0.1, 0.95]} garis={0.04} />
        <Rata geo={G.lingkaran} warna="#8C5A1E" pos={[-0.18, 0.115, 0]} rot={[-Math.PI / 2, 0, 0]} skala={0.82} />
        {TETES.map((b, i) => {
          const a = T - b;
          const out: React.ReactNode[] = [];
          if (a >= 0 && a < jatuh) {
            const y = sumber[1] - 4.9 * a * a;
            out.push(<Toon key={`d${i}`} geo={G.bola} warna="#D9932E" emissive="#7A4A10" pos={[sumber[0], y, 0]} skala={[0.07, 0.11, 0.07]} garis={0.12} />);
          }
          const r = a - jatuh;
          if (r >= 0 && r < 0.6) {
            out.push(
              <mesh key={`r${i}`} position={[sumber[0], 0.12, 0]} rotation={[-Math.PI / 2, 0, 0]} scale={0.1 + r * 0.9}>
                <torusGeometry args={[0.5, 0.03, 6, 32]} />
                <meshBasicMaterial color="#F2C67A" transparent opacity={1 - r / 0.6} />
              </mesh>,
            );
          }
          return out;
        })}
        {/* tetes yang lagi ngumpul di mulut kaleng */}
        <Toon geo={G.bola} warna="#D9932E" emissive="#7A4A10" pos={[sumber[0], sumber[1] - 0.02, 0]} skala={0.05 + 0.03 * ((T * 2.3) % 1)} garis={0.12} />
      </Kanvas>
      <Vignette kuat={0.5} />
    </AbsoluteFill>
  );
};

/** 5e. "Bau karbit." Tabung gas + garis bau bergelombang */
const AdeganKarbit: React.FC = () => {
  const T = useT();
  const l = T - V(19.38);
  return (
    <AbsoluteFill>
      <Kanvas bg="#2a1d14">
        <Kamera k={{ pos: lerp3([0.55, 1.35, 3.0], [0.4, 1.3, 2.6], halus(V(19.38), V(20.47), T, Easing.linear)), lihat: [0.2, 1.15, 0], fov: 40 }} />
        <Cahaya hangat={0.75} />
        <Bengkel lampu={0.8} motor={false} />
        <TabungGas pos={[-0.15, 0, 0]} warna="#A8322B" />
        <TabungGas pos={[0.55, 0, -0.2]} warna="#2F4E6F" tinggi={1.4} />
      </Kanvas>
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        {[0, 1, 2].map((i) => {
          const x0 = 400 + i * 110;
          const naik = (l * 260 + i * 90) % 520;
          const pts = [...Array(14)].map((_, j) => `${x0 + Math.sin(j * 0.9 + l * 6 + i) * 26},${560 - naik - j * 26}`).join(" ");
          return <polyline key={i} points={pts} fill="none" stroke="#F4ECDD" strokeWidth={10} strokeLinecap="round" strokeLinejoin="round" opacity={0.85 * Math.min(1, l * 3)} style={{ filter: "drop-shadow(0 0 0 #1d1915) drop-shadow(3px 3px 0 #1d1915)" }} />;
        })}
      </svg>
      <Vignette kuat={0.5} />
    </AbsoluteFill>
  );
};

/** 6. "Gua pernah bantuin Ayah di situ." Gua remaja megang besi, Ayah nunjuk */
const AdeganBantuin: React.FC = () => {
  const T = useT();
  const p = halus(V(20.47) - 0.25, V(22.58), T, Easing.inOut(Easing.quad));
  const angguk = T > V(21.6) && T < V(22.1) ? Math.sin(((T - V(21.6)) / 0.5) * Math.PI) * 0.5 : 0;
  return (
    <AbsoluteFill>
      <Kanvas>
        <Kamera k={{ pos: lerp3([0.0, 2.1, 7.8], [0.35, 2.0, 6.9], p), lihat: [0.35, 1.35, 0.2], fov: 38 }} />
        <Cahaya hangat={0.95} />
        <Bengkel lampu={1} />
        <group position={[-0.8, 0, 0.5]} rotation={[0, 0.45, 0]}>
          <Anak3D {...KECIL[0]} tinggi={0.95} ekspresi="senyum" tanganDepan={[0.55, 0.55]} tanganBeda={[0.02, 0.02]} lirikKe={0.8} />
          <Toon geo={G.kotak} warna="#7D848B" pos={[0, 0.84, 0.42]} skala={[1.7, 0.07, 0.07]} garis={0.06} />
        </group>
        <AyahLas pos={[0.95, 0, 0.0]} rotY={-0.55} tanganBeda={[0.52 + 0.04 * Math.sin(T * 3), 0.05]} ekspresi="datar" nunduk={angguk} lirikKe={-0.6} />
      </Kanvas>
      <Sinar kuat={0.16} sudut={-20} />
      <Debu n={18} />
      <Vignette kuat={0.35} />
    </AbsoluteFill>
  );
};

/** 7. "Ayah gua nggak banyak omong. Tegas. Keras." Close-up Ayah, keringat, cahaya las dari bawah */
const AdeganTegas: React.FC = () => {
  const T = useT();
  const p = halus(V(22.58) - 0.3, V(25.98), T, Easing.inOut(Easing.quad));
  const bump = (at: number) => (T >= at ? Math.exp(-(T - at) * 7) * Math.min(1, (T - at) * 25) : 0);
  const zoom = bump(V(24.44)) * 3 + bump(V(25.25)) * 4;
  const keringat = ((T - V(22.6)) * 0.12) % 0.32;
  return (
    <AbsoluteFill>
      <Kanvas bg="#1a110b">
        <Kamera k={{ pos: lerp3([2.45, 2.45, 5.9], [1.9, 2.35, 4.8], p), lihat: [0.1, 1.75, 0], fov: 34 - zoom }} />
        <CahayaGelap k={2.2} />
        <directionalLight position={[-3, 5, 4]} intensity={0.9} color="#FFE2B8" />
        <Bengkel lampu={0.5} motor={false} />
        <AyahLas pos={[0, 0, 0]} rotY={0.55} tanganDepan={[0.62, 0.7]} ekspresi="datar" lirikKe={0.2} />
        <group rotation={[0, 0.55, 0]} scale={AYAH.tinggi}>
          <Toon geo={G.bola} warna="#CFE9FF" pos={[0.42, 1.98 - keringat, 0.3]} skala={[0.05, 0.075, 0.05]} garis={0.14} />
        </group>
        <NyalaLas pos={[0.55, 1.15, 0.65]} t={T} seed={7} rate={45} arah={[0.6, 0.4, 0.5]} />
      </Kanvas>
      <Debu n={14} warna="255,200,140" />
      <Vignette kuat={0.6} warna="10,5,0" />
    </AbsoluteFill>
  );
};

/** kantong kresek */
const Kresek: React.FC<{ pos: V3 }> = ({ pos }) => (
  <group position={pos}>
    <Toon geo={G.bola} warna="#F4F1EA" pos={[0, -0.12, 0]} skala={[0.36, 0.38, 0.28]} garis={0.06} />
    <Toon geo={G.kotak} warna="#F2C14E" pos={[0.02, 0.06, 0]} skala={[0.2, 0.08, 0.1]} garis={0.08} />
    {[-1, 1].map((s) => (
      <mesh key={s} position={[s * 0.07, 0.07, 0]}>
        <torusGeometry args={[0.06, 0.015, 6, 16, Math.PI]} />
        <meshBasicMaterial color="#1d1915" />
      </mesh>
    ))}
  </group>
);

/** posisi akhir anak-anak ngerubungin Ayah */
const RUBUNG: [number, number][] = [[-0.95, 0.35], [0.85, 0.3], [-0.45, 0.95], [0.35, 1.0], [1.3, 0.85]];
const AYAH_RUMAH_X = -1.5;
const AYAH_RUMAH_Z = 2.5;

/** 8. "Tapi tiap pulang kerja... selalu ada jajan buat kita." Ayah pulang bawa kresek, anak-anak lari nyamperin */
const AdeganPulang: React.FC = () => {
  const T = useT();
  const jalan = halus(V(25.98) - 0.4, V(27.6), T, Easing.out(Easing.quad));
  const ax = -4.6 + (AYAH_RUMAH_X + 4.6) * jalan;
  const melangkah = jalan > 0 && jalan < 0.98;
  const bob = melangkah ? Math.abs(Math.sin(T * 9)) * 0.07 : 0;
  const ayun = melangkah ? Math.sin(T * 9) * 0.18 : 0;
  const hadap = interpolate(jalan, [0.85, 1], [Math.PI / 2, 0.25], clamp);
  const p = halus(V(25.98) - 0.4, V(29.64), T, Easing.inOut(Easing.quad));
  return (
    <AbsoluteFill>
      <Kanvas bg="#F4B97A">
        <Kamera k={{ pos: lerp3([-1.5, 2.9, 11.2], [-1.15, 2.55, 9.4], p), lihat: [-1.2, 1.3, 2.2], fov: 40 }} />
        <Cahaya hangat={1.08} />
        <directionalLight position={[-8, 2.5, 6]} intensity={0.9} color="#FFB86B" />
        <Langit stops={LANGIT_SORE} pos={[0, 6, -40]} skala={[120, 50]} />
        <RumahBoneka buka={0} />
        <group position={[ax, 0, AYAH_RUMAH_Z]} rotation={[0, hadap, 0]}>
          <Anak3D {...AYAH} lompat={bob} tanganBeda={[0.1 - ayun * 0.5, 0.1 + ayun * 0.5]} ekspresi={T > V(28.8) ? "senyum" : "datar"} lirikKe={0.4} />
          <group scale={AYAH.tinggi}>
            <Kresek pos={[-0.55, 0.5 + bob, 0.06]} />
          </group>
        </group>
        {KECIL.map((a, i) => {
          const mulai = V(27.75) + i * 0.13;
          if (T < mulai) return null;
          const r = halus(mulai, mulai + 0.95, T, Easing.out(Easing.quad));
          const [ox, oz] = RUBUNG[i];
          const x = 0.2 + (AYAH_RUMAH_X + ox - 0.2) * r;
          const z = 1.3 + (AYAH_RUMAH_Z + oz - 1.3) * r;
          const lari = r < 1 ? Math.abs(Math.sin(T * 12 + i)) * 0.16 : Math.max(0, Math.sin(T * 9 + i * 1.3)) * 0.22;
          const hadapAnak = r < 1 ? Math.atan2(AYAH_RUMAH_X - 0.2, AYAH_RUMAH_Z - 1.3) : Math.atan2(-ox, -oz) * 0.6;
          return <Anak3D key={i} {...a} tinggi={(a.tinggi ?? 1) * KC} pos={[x, 0, z]} rotY={hadapAnak} ekspresi={r >= 1 ? "kaget" : "senyum"} lompat={lari} tanganNaik={r >= 1 ? 0.6 + lari * 1.5 : 0.1} />;
        })}
      </Kanvas>
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(255,170,90,.22) 0%, rgba(255,140,60,.08) 60%, rgba(120,60,30,.18) 100%)", mixBlendMode: "multiply" }} />
      <Sinar warna="255,190,120" kuat={0.2} sudut={35} />
      <Vignette kuat={0.35} />
    </AbsoluteFill>
  );
};

/** 9. "Biasanya pisang crispy." Close-up bungkus pisang crispy, tangan-tangan kecil rebutan */
const AdeganPisang: React.FC = () => {
  const T = useT();
  const l = T - V(29.64);
  const fr = useCurrentFrame();
  const s = spring({ frame: fr - 4, fps: FPS, config: { damping: 11, stiffness: 140 } });
  return (
    <AbsoluteFill>
      <Kanvas bg="#F4B97A" style={{ filter: "blur(16px) saturate(0.9)", transform: "scale(1.08)" }}>
        <Kamera k={{ pos: [-1.15, 2.55, 9.4], lihat: [-1.2, 1.3, 2.2], fov: 40 }} />
        <Cahaya hangat={1.08} />
        <Langit stops={LANGIT_SORE} pos={[0, 6, -40]} skala={[120, 50]} />
        <RumahBoneka buka={0} />
        <Anak3D {...AYAH} pos={[AYAH_RUMAH_X, 0, AYAH_RUMAH_Z]} rotY={0.25} ekspresi="senyum" />
        {KECIL.map((a, i) => (
          <Anak3D key={i} {...a} tinggi={(a.tinggi ?? 1) * KC} pos={[AYAH_RUMAH_X + RUBUNG[i][0], 0, AYAH_RUMAH_Z + RUBUNG[i][1]]} ekspresi="kaget" tanganNaik={0.7} />
        ))}
      </Kanvas>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 40%, rgba(255,220,160,.35) 0%, rgba(80,40,10,.45) 100%)" }} />
      {/* bungkus pisang crispy */}
      <div style={{ position: "absolute", left: 150, top: 330, width: 700, height: 760, transform: `translateY(${(1 - s) * 500}px) rotate(${-4 + Math.sin(l * 2) * 1.5}deg) scale(${0.85 + 0.15 * s})` }}>
        <svg viewBox="0 0 700 760" width={700} height={760}>
          <defs>
            <linearGradient id="bks" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor="#FFD86B" />
              <stop offset="1" stopColor="#E9A32E" />
            </linearGradient>
          </defs>
          <path d="M70 60 L630 60 L612 120 L640 700 L60 700 L88 120 Z" fill="url(#bks)" stroke="#1d1915" strokeWidth={14} strokeLinejoin="round" />
          <path d="M70 60 L630 60 L612 120 L88 120 Z" fill="#E28A2A" stroke="#1d1915" strokeWidth={14} strokeLinejoin="round" />
          {[110, 170, 230, 290, 350, 410, 470, 530, 590].map((x) => (
            <line key={x} x1={x} y1={72} x2={x - 6} y2={108} stroke="#B9661C" strokeWidth={6} />
          ))}
          {/* jendela plastik bening, keliatan keripiknya */}
          <rect x={150} y={380} width={400} height={250} rx={40} fill="#FFF3D6" stroke="#1d1915" strokeWidth={10} />
          {[...Array(9)].map((_, i) => (
            <ellipse key={i} cx={200 + (i % 5) * 75 + (i > 4 ? 37 : 0)} cy={450 + Math.floor(i / 5) * 90} rx={44} ry={26} transform={`rotate(${(i * 37) % 60 - 30} ${200 + (i % 5) * 75 + (i > 4 ? 37 : 0)} ${450 + Math.floor(i / 5) * 90})`} fill="#E8B04A" stroke="#1d1915" strokeWidth={6} />
          ))}
          <path d="M175 400 Q 260 390 300 420" stroke="#FFFFFF" strokeWidth={10} fill="none" strokeLinecap="round" opacity={0.8} />
          <text x={350} y={235} textAnchor="middle" fontFamily={TEBAL} fontWeight={900} fontSize={92} fill="#FFFDF6" stroke="#1d1915" strokeWidth={10} paintOrder="stroke" letterSpacing={2}>PISANG</text>
          <text x={350} y={335} textAnchor="middle" fontFamily={TEBAL} fontWeight={900} fontSize={96} fill="#C0503E" stroke="#1d1915" strokeWidth={10} paintOrder="stroke" letterSpacing={2}>CRISPY</text>
        </svg>
      </div>
      {/* tangan-tangan kecil rebutan dari bawah */}
      {[0, 1, 2, 3, 4].map((i) => {
        const muncul = spring({ frame: fr - 8 - i * 3, fps: FPS, config: { damping: 10, stiffness: 120 } });
        const x = 130 + i * 175;
        const goyang = Math.sin(l * 9 + i * 1.7) * 12;
        return (
          <div key={i} style={{ position: "absolute", left: x, top: 1180 - muncul * 200 + Math.abs(goyang), width: 120, height: 330, transform: `rotate(${(i - 2) * 9 + goyang * 0.4}deg)` }}>
            <div style={{ position: "absolute", top: 120, left: 18, width: 84, height: 260, borderRadius: 30, background: KECIL[i].kaos, border: "8px solid #1d1915" }} />
            <div style={{ position: "absolute", top: 0, left: 10, width: 100, height: 150, borderRadius: 50, background: "#F8DCC8", border: "8px solid #1d1915" }} />
          </div>
        );
      })}
      {/* kilau */}
      {[[200, 300], [820, 420], [760, 980]].map(([x, y], i) => {
        const k = Math.max(0, Math.sin(l * 6 + i * 2));
        return (
          <svg key={i} width={90} height={90} viewBox="-45 -45 90 90" style={{ position: "absolute", left: x - 45, top: y - 45, transform: `scale(${0.4 + k * 0.8})` }}>
            <path d="M0 -40 L9 -9 L40 0 L9 9 L0 40 L-9 9 L-40 0 L-9 -9 Z" fill="#FFF3B0" stroke="#1d1915" strokeWidth={5} strokeLinejoin="round" />
          </svg>
        );
      })}
    </AbsoluteFill>
  );
};

/** 10. "Ayah nggak pernah bilang sayang. Tapi ya... itu caranya." Anak-anak makan, kamera pelan-pelan ke muka Ayah */
const AYAH_LIAT: V3 = [2.25, 0, -0.95];
const AdeganSayang: React.FC = () => {
  const T = useT();
  const p = halus(V(31.62) - 0.2, V(35.7), T, Easing.inOut(Easing.cubic));
  const kepala: V3 = [AYAH_LIAT[0], 1.95, AYAH_LIAT[2]];
  const k: Kam = {
    pos: lerp3([0.3, 2.5, 9.0], [-0.05, 2.25, 3.4], p),
    lihat: lerp3([0.6, 1.2, 0.0], kepala, p),
    fov: 38 - p * 4,
  };
  return (
    <AbsoluteFill>
      <Kanvas bg="#E9C89A">
        <Kamera k={k} />
        <Cahaya hangat={0.92} />
        <RuangTamu />
        <group position={[-0.1, 0, 1.1]}>
          <Toon geo={G.kotakTumpul} warna="#B9774A" pos={[0, 0.55, 0]} skala={[2.6, 0.12, 1.1]} />
          {[-1.1, 1.1].map((x) => [-0.4, 0.4].map((z) => <Toon key={`${x}${z}`} geo={G.kotak} warna="#8B5A3C" pos={[x, 0.26, z]} skala={[0.1, 0.52, 0.1]} />))}
          <Toon geo={G.kotak} warna="#F2C14E" pos={[0, 0.66, 0.05]} skala={[0.5, 0.1, 0.3]} garis={0.06} />
        </group>
        {KECIL.map((a, i) => {
          const suap = Math.max(0, Math.sin(T * 4 + i * 1.3));
          return <Anak3D key={i} {...a} tinggi={(a.tinggi ?? 1) * KC} pos={[-1.25 + i * 0.58, 0, 0.35 + (i % 2) * 0.12]} rotY={0.1} ekspresi={suap > 0.75 ? "kaget" : "senyum"} tanganBeda={[0.08, 0.2 + suap * 0.55]} lompat={suap * 0.03} />;
        })}
        <Anak3D {...AYAH} pos={AYAH_LIAT} rotY={-0.5} ekspresi={T > V(33.3) ? "senyum" : "datar"} lirikKe={-0.5} nunduk={0.12} />
        <Glow pos={[0, 3.9, 0]} size={3} warna="#FFC070" opacity={0.35} />
      </Kanvas>
      <Debu n={24} />
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 55% 35%, rgba(255,205,130,.25) 0%, rgba(0,0,0,0) 50%)", mixBlendMode: "screen" }} />
      <Vignette kuat={0.3 + p * 0.25} />
    </AbsoluteFill>
  );
};

/** plang arah (tulisan di papan) */
const PapanArah: React.FC<{ teks: string; pos: V3; rotZ?: number }> = ({ teks, pos, rotZ = 0 }) => (
  <group position={pos} rotation={[0, 0, rotZ]}>
    <Toon geo={G.kotak} warna="#F4ECDD" skala={[1.5, 0.36, 0.06]} garis={0.04} />
    <mesh position={[0, 0, 0.035]}>
      <planeGeometry args={[1.4, 0.3]} />
      <meshBasicMaterial map={teksturTeks(`${teks} →`, "#F4ECDD", "#1d1915", 512, 110, 64)} />
    </mesh>
  </group>
);

/** 11. "Satu lagi. Ayah nggak pernah mau anak-anaknya sekolah, kuliah, atau kerja jauh dari rumah."
 *  Senja. Ayah di ujung jalan depan rumah, ngeliat jalan yang jauh, geleng pelan. Lalu beku dan gelap. */
const AdeganJauh: React.FC = () => {
  const Tasli = useT();
  const beku = V(41.52);
  const T = Math.min(Tasli, beku);
  const p = halus(V(36.42) - 0.5, beku, T, Easing.inOut(Easing.quad));
  const g0 = V(39.3);
  const geleng = T > g0 ? Math.sin((T - g0) * 6.5) * 0.2 * Math.exp(-(T - g0) * 0.5) : 0;
  const redup = interpolate(Tasli, [V(36.42), beku], [0, 1], clamp);
  const gelap = interpolate(Tasli, [beku + 0.1, GELAP], [0, 1], { ...clamp, easing: Easing.in(Easing.quad) });
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ filter: `saturate(${1 - redup * 0.35}) brightness(${1 - redup * 0.15})` }}>
        <Kanvas bg="#6E5C80">
          <Kamera k={{ pos: lerp3([-2.6, 3.3, 11.6], [-1.8, 3.0, 10.1], p), lihat: lerp3([1.3, 1.5, -4], [1.8, 1.5, -8], p), fov: 40 }} />
          <Cahaya hangat={0.75 - redup * 0.2} />
          <directionalLight position={[6, 2, -10]} intensity={0.8} color="#FF9F7A" />
          <Langit stops={LANGIT_SENJA} pos={[10, 8, -55]} skala={[160, 50]} />
          <group position={[-5.5, 0, -2.2]} rotation={[0, 0.5, 0]}>
            <RumahBoneka buka={0} />
          </group>
          {/* jalan yang jauh */}
          <group rotation={[0, -0.46, 0]}>
            <Rata geo={G.bidang} warna="#6F6A66" pos={[1.2, 0.01, -25]} rot={[-Math.PI / 2, 0, 0]} skala={[2.6, 64, 1]} />
            {[...Array(16)].map((_, i) => (
              <Rata key={i} geo={G.bidang} warna="#EDE6D6" pos={[1.2, 0.02, 4 - i * 4]} rot={[-Math.PI / 2, 0, 0]} skala={[0.12, 1.6, 1]} />
            ))}
          </group>
          {/* plang arah */}
          <group position={[1.7, 0, -1.6]}>
            <Toon geo={G.tabung} warna="#8B5A3C" pos={[0, 1.2, 0]} skala={[0.12, 2.4, 0.12]} />
            <PapanArah teks="SEKOLAH" pos={[0.55, 2.15, 0.05]} rotZ={0.05} />
            <PapanArah teks="KULIAH" pos={[0.5, 1.72, 0.05]} rotZ={-0.04} />
            <PapanArah teks="KERJA" pos={[0.6, 1.3, 0.05]} rotZ={0.03} />
          </group>
          {/* adik-adik kecil di depan rumah */}
          {KECIL.slice(1).map((a, i) => (
            <Anak3D key={i} {...a} tinggi={(a.tinggi ?? 1) * KC} pos={[-3.1 + i * 0.55, 0, 0.2 + (i % 2) * 0.15]} rotY={0.6} ekspresi="datar" lirikKe={0.8} />
          ))}
          <Anak3D {...KECIL[0]} tinggi={KC} pos={[-1.3, 0, 1.2]} rotY={2.4} ekspresi="datar" />
          {/* Ayah natap jalan, geleng pelan */}
          <Anak3D {...AYAH} pos={[0.55, 0, 2.9]} rotY={2.67 + geleng} ekspresi="datar" nunduk={0.1} />
        </Kanvas>
      </AbsoluteFill>
      <AbsoluteFill style={{ background: `linear-gradient(180deg, rgba(40,50,90,${0.15 + redup * 0.25}) 0%, rgba(20,20,40,${redup * 0.3}) 100%)`, mixBlendMode: "multiply" }} />
      <Vignette kuat={0.45 + redup * 0.25} warna="10,10,25" />
      <AbsoluteFill style={{ background: "#000", opacity: gelap }} />
    </AbsoluteFill>
  );
};

/** gedung-gedung kota (posisi tetap) */
const GEDUNG = [...Array(46)].map((_, i) => {
  const kiri = i % 2 === 0;
  const jauh = i < 30;
  const x = jauh ? (hash(i * 2.1) - 0.5) * 50 : (kiri ? -1 : 1) * (5 + hash(i * 3.7) * 9);
  const z = jauh ? -6 - hash(i * 4.3) * 34 : -1 - hash(i * 5.9) * 6;
  const w = 2 + hash(i * 6.1) * 3.5;
  const h = jauh ? 6 + hash(i * 7.7) * 22 : 5 + hash(i * 8.3) * 9;
  return { x, z, w, h, d: 2 + hash(i * 9.1) * 2, v: i % 4 };
});

/** 12. "Dan anak pertamanya... sekarang di Jakarta." Malam, kota dingin, cuma jendela kos gua yang hangat */
const AdeganJakarta: React.FC = () => {
  const T = useT();
  const terang = interpolate(T, [GELAP + 0.15, GELAP + 1.25], [0, 1], { ...clamp, easing: Easing.inOut(Easing.quad) });
  const mundur = halus(V(43.2), V(44.7) - 0.25, T, Easing.inOut(Easing.cubic));
  const awal = halus(GELAP, V(43.25), T, Easing.linear);
  const k: Kam = {
    pos: lerp3(lerp3([0.25, 2.05, 4.5], [0.15, 2.0, 3.8], awal), [2.2, 5.0, 19.5], mundur),
    lihat: lerp3([0.12, 1.95, -0.7], [0.0, 4.6, -6], mundur),
    fov: 34 + mundur * 10,
  };
  const krl = -32 + ((T - GELAP) / 4.5) * 64;
  return (
    <AbsoluteFill>
      <Kanvas bg="#121c30">
        <fog attach="fog" args={["#16223a", 14, 62]} />
        <Kamera k={k} />
        <ambientLight intensity={0.35} />
        <hemisphereLight args={["#7F9CC9", "#1a2236", 0.9]} />
        <directionalLight position={[4, 6, 6]} intensity={0.45} color="#A9C4F0" />
        <Langit stops={[[0, "#0B1324"], [0.6, "#1E2D4D"], [1, "#3A4C70"]]} pos={[0, 10, -60]} skala={[200, 60]} />
        {/* jalan */}
        <Rata geo={G.bidang} warna="#1A2236" pos={[0, 0, 0]} rot={[-Math.PI / 2, 0, 0]} skala={[200, 200, 1]} />
        {GEDUNG.map((g, i) => (
          <group key={i} position={[g.x, g.h / 2, g.z]}>
            <mesh geometry={G.kotak} material={bahanGedung(g.v)} scale={[g.w, g.h, g.d]} />
            <mesh geometry={G.kotak} material={HITAM_B} scale={[g.w * 1.02 + 0.04, g.h * 1.005 + 0.04, g.d * 1.02 + 0.04]} />
          </group>
        ))}
        {/* KRL lewat jauh */}
        <group position={[krl, 1.6, -9]}>
          <Toon geo={G.kotakTumpul} warna="#C9D3DF" skala={[9, 0.7, 0.8]} garis={0.02} />
          {[...Array(12)].map((_, i) => (
            <Rata key={i} geo={G.bidang} warna="#FFF2C9" pos={[-4 + i * 0.72, 0.1, 0.42]} skala={[0.42, 0.26, 1]} />
          ))}
          <Rata geo={G.kotak} warna="#C0503E" pos={[0, -0.2, 0.41]} skala={[9, 0.08, 0.01]} />
        </group>
        <Rata geo={G.kotak} warna="#2B3550" pos={[0, 1.15, -9]} skala={[80, 0.1, 0.6]} />
        {/* gedung kos: dinding dengan satu jendela terang */}
        <group>
          <Toon geo={G.kotak} warna="#3E4A63" pos={[-1.75, 4.5, 0]} skala={[1.8, 9, 0.3]} garis={0.01} />
          <Toon geo={G.kotak} warna="#3E4A63" pos={[1.75, 4.5, 0]} skala={[1.8, 9, 0.3]} garis={0.01} />
          <Toon geo={G.kotak} warna="#3E4A63" pos={[0, 0.6, 0]} skala={[1.7, 1.2, 0.3]} garis={0.01} />
          <Toon geo={G.kotak} warna="#3E4A63" pos={[0, 6.2, 0]} skala={[1.7, 5.6, 0.3]} garis={0.01} />
          <Toon geo={G.kotak} warna="#E8E2D6" pos={[0, 1.22, 0.2]} skala={[1.9, 0.08, 0.22]} garis={0.03} />
          {[[-0.86, 2.3], [0.86, 2.3]].map(([x, y], i) => (
            <Toon key={i} geo={G.kotak} warna="#E8E2D6" pos={[x, y, 0.16]} skala={[0.07, 2.2, 0.1]} garis={0.03} />
          ))}
          <Toon geo={G.kotak} warna="#E8E2D6" pos={[0, 3.4, 0.16]} skala={[1.8, 0.07, 0.1]} garis={0.03} />
          {/* jendela-jendela lain di kos: gelap / lampu dingin */}
          {[...Array(10)].map((_, i) => {
            const cx = i % 2 === 0 ? -1.75 : 1.75;
            const cy = 1.8 + Math.floor(i / 2) * 1.6;
            return <Rata key={i} geo={G.bidang} warna={hash(i * 4.4) > 0.6 ? "#9FB8DA" : "#1B2539"} pos={[cx, cy, 0.16]} skala={[0.9, 0.8, 1]} />;
          })}
          {[0, 1, 2].map((i) => (
            <Rata key={`a${i}`} geo={G.bidang} warna={i === 1 ? "#9FB8DA" : "#1B2539"} pos={[0, 4.6 + i * 1.6, 0.16]} skala={[0.9, 0.8, 1]} />
          ))}
          {/* kamar gua: hangat */}
          <Toon geo={G.kotak} warna="#F2B76A" emissive="#F0A050" pos={[0, 2.3, -2.2]} skala={[3.4, 4.6, 0.1]} garis={0} />
          <Toon geo={G.kotak} warna="#C98E52" pos={[0, 0.0, -1.1]} skala={[3.4, 0.1, 2.2]} garis={0} />
          <pointLight position={[0, 2.8, -1.0]} intensity={7} distance={5} decay={1.5} color="#FFC27A" />
          <Anak3D {...NARATOR} pos={[0.12, 0, -0.75]} rotY={-0.08} ekspresi="datar" lirikKe={0.25} />
          <Glow pos={[0, 2.3, 0.3]} size={3.2} warna="#FFB060" opacity={0.25 + 0.15 * mundur} />
        </group>
      </Kanvas>
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(60,90,150,.18) 0%, rgba(10,20,40,.25) 100%)", mixBlendMode: "multiply" }} />
      <Vignette kuat={0.55} warna="5,10,25" />
      <AbsoluteFill style={{ background: "#000", opacity: 1 - terang }} />
      <Sequence from={f(V(43.41) - GELAP)} layout="none">
        <PenandaWaktu teks="Jakarta, sekarang" />
      </Sequence>
    </AbsoluteFill>
  );
};

/** kalimat Ayah, ditulis tangan per kata */
const KALIMAT: { teks: string; a0: number; a1: number; besar?: boolean }[] = [
  { teks: "Kata Ayah:", a0: 44.82, a1: 45.64 },
  { teks: "“Kalian semua itu satu.", a0: 45.87, a1: 47.4, besar: true },
  { teks: "Jangan pernah melupakan satu sama lain.", a0: 47.63, a1: 49.89, besar: true },
  { teks: "Semuanya, kalian jalanin bareng-bareng.”", a0: 50.11, a1: 52.89, besar: true },
];
const KalimatAyah: React.FC = () => {
  const T = useT();
  const hilang = interpolate(T, [V(53.0) - 0.2, V(53.0) + 0.4], [1, 0], clamp);
  return (
    <div style={{ position: "absolute", left: 70, right: 150, top: 230, opacity: hilang, fontFamily: TANGAN, fontWeight: 700, color: "#FFF8EA", textShadow: "0 4px 0 rgba(40,20,5,.55), 0 0 30px rgba(60,30,5,.45)" }}>
      {KALIMAT.map((k, i) => {
        const kata = k.teks.split(" ");
        const mulai = V(k.a0);
        const durasi = V(k.a1) - mulai;
        const aktif = i === KALIMAT.length - 1 || T < V(KALIMAT[i + 1].a0);
        return (
          <div key={i} style={{ fontSize: k.besar ? 92 : 66, lineHeight: 1.06, marginBottom: k.besar ? 18 : 10, opacity: aktif ? 1 : 0.62, transition: "none", color: k.besar ? "#FFF8EA" : "#FFD9A0" }}>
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

/** set sore di depan bengkel (dipakai 3 potongan kalimat Ayah) */
const SetSore: React.FC<{ k: Kam; children?: React.ReactNode; langitDepan?: boolean }> = ({ k, children, langitDepan }) => (
  <Kanvas bg="#F6B26B">
    <Kamera k={k} />
    <Cahaya hangat={0.95} />
    <directionalLight position={[-6, 2.2, 12]} intensity={1.1} color="#FFA860" />
    <Langit stops={LANGIT_SORE} pos={[0, 10, -45]} skala={[160, 60]} />
    {langitDepan && (
      <group>
        <Langit stops={LANGIT_SORE} pos={[0, 9, 60]} skala={[200, 60]} rotY={Math.PI} />
        <mesh position={[3, 4.5, 58]}>
          <circleGeometry args={[4.2, 48]} />
          <meshBasicMaterial color="#FFE6B0" toneMapped={false} fog={false} />
        </mesh>
        <Glow pos={[3, 4.5, 56]} size={30} warna="#FFB060" opacity={0.6} />
      </group>
    )}
    <Bengkel pintu={1} lampu={0.7} />
    {/* jalan di depan bengkel */}
    <Rata geo={G.bidang} warna="#7E746A" pos={[0, 0.005, 20]} rot={[-Math.PI / 2, 0, 0]} skala={[3.2, 34, 1]} />
    {children}
  </Kanvas>
);

/** 13a. "Kata Ayah:" Ayah di pintu bengkel, sore */
const AdeganKataAyah: React.FC = () => {
  const T = useT();
  const p = halus(V(44.7), V(45.8), T, Easing.inOut(Easing.quad));
  return (
    <AbsoluteFill>
      <SetSore k={{ pos: lerp3([0.55, 2.5, 10.6], [0.35, 2.4, 9.4], p), lihat: [0, 1.9, 3.4], fov: 34 }}>
        <AyahLas pos={[0, 0, 3.6]} rotY={-0.05} celemek ekspresi="senyum" nunduk={0.06} />
      </SetSore>
      <Sinar warna="255,190,120" kuat={0.22} sudut={30} />
      <Debu n={20} />
      <Vignette kuat={0.4} />
    </AbsoluteFill>
  );
};

/** 13b. "Kalian semua itu satu." + "Jangan pernah melupakan satu sama lain." Lima anak berdiri rapat, lalu gandengan tangan */
const AdeganSatu: React.FC = () => {
  const T = useT();
  const gandeng = halus(V(47.6), V(48.4), T, Easing.inOut(Easing.quad));
  const p = halus(V(45.8) - 0.4, V(50.0), T, Easing.inOut(Easing.quad));
  const k: Kam = { pos: lerp3([-0.6, 2.6, 12.6], [0.4, 2.2, 10.8], p), lihat: lerp3([0, 2.55, 4.5], [0, 2.1, 5.0], p), fov: 38 };
  return (
    <AbsoluteFill>
      <SetSore k={k}>
        <AyahLas pos={[0, 0, 3.55]} rotY={0} ekspresi="senyum" />
        {KECIL.map((a, i) => {
          const x = -1.7 + i * 0.85;
          const nengok = Math.sin(T * 1.6 + i) * 0.12 + (i < 2 ? 0.15 : i > 2 ? -0.15 : 0) * (1 - gandeng);
          return <Anak3D key={i} {...a} tinggi={(a.tinggi ?? 1) * KC} pos={[x, 0, 5.0]} rotY={nengok} ekspresi="senyum" tanganBeda={[0.04 + gandeng * 0.09, 0.04 + gandeng * 0.09]} lirikKe={i < 2 ? 0.6 : -0.6} />;
        })}
      </SetSore>
      <Sinar warna="255,190,120" kuat={0.2} sudut={30} />
      <Debu n={18} />
      <Vignette kuat={0.4} />
    </AbsoluteFill>
  );
};

/** 13c. "Semuanya, kalian jalanin bareng-bareng." Dari dalam bengkel, lima anak jalan gandengan ke arah matahari sore */
const AdeganBarengan: React.FC = () => {
  const T = useT();
  const l = T - V(50.0);
  const maju = Math.max(0, l) * 1.05;
  const p = halus(V(50.0) - 0.5, V(53.0) + 0.6, T, Easing.inOut(Easing.quad));
  return (
    <AbsoluteFill>
      <SetSore k={{ pos: lerp3([0.2, 2.0, 0.4], [0.2, 2.25, 1.3], p), lihat: [0.3, 2.3, 12], fov: 42 }} langitDepan>
        <AyahLas pos={[-1.35, 0, 2.9]} rotY={0.15} ekspresi="senyum" />
        {KECIL.map((a, i) => {
          const bob = Math.abs(Math.sin(l * 6 + (i % 2) * 0.5)) * 0.06;
          return <Anak3D key={i} {...a} tinggi={(a.tinggi ?? 1) * KC} pos={[-1.7 + i * 0.85, 0, 5.4 + maju]} rotY={0} lompat={bob} tanganBeda={[0.13, 0.13]} />;
        })}
      </SetSore>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 58% 40%, rgba(255,210,140,.45) 0%, rgba(255,160,80,.0) 55%)", mixBlendMode: "screen" }} />
      <Sinar warna="255,200,130" kuat={0.25} sudut={-25} />
      <Debu n={22} />
      <Vignette kuat={0.45} />
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------------ KOMPOSISI
export const Ep04: React.FC<{ musik: boolean }> = ({ musik }) => {
  const AKHIR = EP04_FRAMES / FPS;
  const AYAH_MUSIK = V(44.82) - 0.6;
  return (
    <AbsoluteFill style={{ backgroundColor: "#000" }}>
      <Halus dari={0} sampai={POT1} masuk={0}><AdeganBengkelGelap /></Halus>
      <Halus dari={POT1} sampai={POT1 + 1} masuk={0}><KartuJudul part={4} /></Halus>
      <Halus dari={V(4.9)} sampai={V(7.9)} masuk={0.25}><AdeganMamaCerita /></Halus>
      <Halus dari={V(7.9)} sampai={V(12.62)} masuk={0.35}><AdeganBukaBengkel /></Halus>
      <Halus dari={V(12.62)} sampai={V(14.25)} masuk={0}><AdeganGerinda /></Halus>
      <Halus dari={V(14.25)} sampai={V(15.92)} masuk={0}><AdeganPalu /></Halus>
      <Halus dari={V(15.92)} sampai={V(18.12)} masuk={0}><AdeganKnalpot /></Halus>
      <Halus dari={V(18.12)} sampai={V(19.38)} masuk={0}><AdeganOli /></Halus>
      <Halus dari={V(19.38)} sampai={V(20.47)} masuk={0}><AdeganKarbit /></Halus>
      <Halus dari={V(20.47)} sampai={V(22.58)} masuk={0.25}><AdeganBantuin /></Halus>
      <Halus dari={V(22.58)} sampai={V(25.98)} masuk={0.3}><AdeganTegas /></Halus>
      <Halus dari={V(25.98)} sampai={V(29.64)} masuk={0.45}><AdeganPulang /></Halus>
      <Halus dari={V(29.64)} sampai={V(31.62)} masuk={0.2}><AdeganPisang /></Halus>
      <Halus dari={V(31.62)} sampai={V(36.42)} masuk={0.4}><AdeganSayang /></Halus>
      <Halus dari={V(36.42)} sampai={GELAP} masuk={0.5}><AdeganJauh /></Halus>
      <Halus dari={GELAP} sampai={V(44.7) + 0.25} masuk={0}><AdeganJakarta /></Halus>
      <Halus dari={V(44.7) + 0.25} sampai={V(45.8)} masuk={0.5}><AdeganKataAyah /></Halus>
      <Halus dari={V(45.8)} sampai={V(50.0)} masuk={0.35}><AdeganSatu /></Halus>
      <Halus dari={V(50.0)} sampai={V(53.0)} masuk={0.5}><AdeganBarengan /></Halus>
      <Halus dari={V(53.0)} sampai={AKHIR} masuk={0.7}><AdeganBengkelGelap akhir /></Halus>

      <Halus dari={V(44.7)} sampai={V(53.0) + 0.5} masuk={0}><KalimatAyah /></Halus>
      <Butiran />
      <Subtitle potongan={POTONGAN} kuning={kuning} />

      {/* narasi: 3 potong (kartu judul + jeda napas) */}
      <Sequence durationInFrames={f(POT1)} layout="none">
        <Audio src={staticFile("ep04/narasi.mp3")} trimAfter={f(POT1)} />
      </Sequence>
      <Sequence from={f(V(POT1))} durationInFrames={f(JEDA_A) - f(POT1)} layout="none">
        <Audio src={staticFile("ep04/narasi.mp3")} trimBefore={f(POT1)} trimAfter={f(JEDA_A)} />
      </Sequence>
      <Sequence from={f(V(JEDA_A))} layout="none">
        <Audio src={staticFile("ep04/narasi.mp3")} trimBefore={f(JEDA_A)} />
      </Sequence>

      {/* efek suara: standar -40 dB (±15 dB di bawah narasi) */}
      <Sfx at={0.08} file="las.wav" level={-40} potong={4.8} />
      <Sfx at={0.08} file="cetik.wav" level={-40} />
      <Sfx at={2.85} file="piano3.wav" level={-43} />
      <Sfx at={POT1 + 0.03} file="ding.mp3" level={-38} />
      <Sfx at={V(7.9) + 0.1} file="rolling.wav" level={-41} />
      <Sfx at={V(8.6)} file="las-pendek.wav" level={-47} />
      <Sfx at={V(12.62)} file="gerinda.wav" level={-41} potong={1.6} />
      {PUKUL.map((h, i) => (
        <Sfx key={`p${i}`} at={h - 0.02} file="palu.wav" level={-40} potong={0.65} />
      ))}
      <Sfx at={V(15.92) - 0.15} file="motor.mp3" level={-42} potong={2.2} />
      {TETES.map((b, i) => (
        <Sfx key={`t${i}`} at={b + Math.sqrt((2 * 0.79) / 9.8)} file="tetes.wav" level={-41} />
      ))}
      <Sfx at={V(19.38)} file="desis.wav" level={-45} potong={1.1} />
      {[V(12.62), V(14.25), V(15.92), V(18.12), V(19.38)].map((at, i) => (
        <Sfx key={`w${i}`} at={at - 0.06} file="whoosh2.mp3" level={-48} />
      ))}
      <Sfx at={V(21.0)} file="palu.wav" level={-49} potong={0.6} />
      <Sfx at={V(22.6)} file="las-pendek.wav" level={-47} />
      <Sfx at={V(24.44)} file="impact.wav" level={-47} potong={0.7} />
      <Sfx at={V(25.25)} file="impact.wav" level={-46} potong={0.7} />
      <Sfx at={V(25.98) - 0.3} file="langkah.mp3" level={-44} potong={1.8} />
      <Sfx at={V(27.4)} file="kresek.wav" level={-43} />
      {KECIL.map((_, i) => (
        <Sfx key={`a${i}`} at={V(27.75) + i * 0.13} file="pop.mp3" level={-47} />
      ))}
      <Sfx at={V(28.4)} file="yeay.mp3" level={-45} potong={1.2} />
      <Sfx at={V(29.64)} file="kresek.wav" level={-43} />
      <Sfx at={V(29.8)} file="pop.mp3" level={-44} />
      <Sfx at={V(35.64)} file="pluck.wav" level={-43} />
      <Sfx at={GELAP + 0.05} file="jantung.mp3" level={-40} potong={1.45} />
      <Sfx at={GELAP + 0.1} file="kota.wav" level={-43} potong={4.4} />
      {KALIMAT.slice(1).map((k, i) => (
        <Sfx key={`n${i}`} at={V(k.a0) - 0.05} file={["piano1.wav", "piano2.wav", "piano3.wav"][i]} level={-39} />
      ))}
      <Sfx at={V(53.0)} file="las-pendek.wav" level={-44} />
      <Sfx at={57.55} file="cetik.wav" level={-41} />

      {/* musik (versi Shorts) */}
      {musik && (
        <>
          {/* hangat: pelan di hook, naik setelah judul, turun pas montase, hilang pas "jauh dari rumah" */}
          <Sequence durationInFrames={f(GELAP)} layout="none">
            <Audio
              src={staticFile("ep04/sfx/musik-hangat.m4a")}
              volume={(fr) =>
                gain("musik-hangat.m4a", -31) *
                interpolate(
                  fr,
                  [0, f(1), f(POT1), f(V(POT1)), f(V(12.5)), f(V(12.7)), f(V(20.4)), f(V(20.8)), f(V(36.5)), f(V(41.3))],
                  [0, 0.45, 0.6, 1, 1, 0.7, 0.7, 1, 1, 0],
                  clamp,
                )
              }
            />
          </Sequence>
          {/* kalimat Ayah: musik emosional masuk, naik, lalu hilang bareng las terakhir */}
          <Sequence from={f(AYAH_MUSIK)} layout="none">
            <Audio
              src={staticFile("ep04/sfx/musik-ayah.m4a")}
              volume={(fr) => gain("musik-ayah.m4a", -30) * interpolate(fr, [0, f(1.4), f(V(53.0) - AYAH_MUSIK), f(AKHIR - 1.4 - AYAH_MUSIK), f(AKHIR - 0.2 - AYAH_MUSIK)], [0, 1, 1, 0.8, 0], clamp)}
            />
          </Sequence>
        </>
      )}
    </AbsoluteFill>
  );
};
