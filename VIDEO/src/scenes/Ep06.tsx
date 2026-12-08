// SULUNG Part 6 — "Pertama kali gua harus dewasa". Gaya 3D kartun + standar halus (tiga/kit.tsx + tiga/efek.tsx).
// Narasi: public/ep06/narasi.mp3 (ElevenLabs suara "Den", digenerate Claude 6 Des 2026 lewat connector; volume diturunin 8,5 dB
// biar setara Ep 1–5). Aslinya di BAHAN AUDIO/SULUNG - EPS 6.mp3 (41 dtk, 26 potong suara).
// Waktu video: +1 dtk kartu judul setelah "...tinggal bungkusnya." (audio 5,45), +0,5 dtk beku sebelum "Karena gua yang paling tua."
import React from "react";
import { AbsoluteFill, Audio, Easing, interpolate, Sequence, spring, staticFile, useCurrentFrame } from "remotion";
import { Anak3D } from "../tiga/Anak3D";
import { hash, teksturTeks } from "../tiga/Bengkel";
import { Butiran, Debu, Gelembung, Halus, halus, Langit, LANGIT_SORE, Omelan, Sinar, TANGAN, useT, Vignette } from "../tiga/efek";
import { AYAH, Cahaya, clamp, f, FPS, type Frasa, Kam, Kamera, Kanvas, KartuJudul, KECIL, lerp3, MAMA, NARATOR, Subtitle, TEBAL, buatPotongan, buatSuara, type V3 } from "../tiga/kit";
import { RuangTamu, RumahBoneka } from "../tiga/Ruangan";
import { G, Rata, Toon } from "../tiga/toon";

export const EP06_FPS = FPS;
export const EP06_FRAMES = 1335; // 44,5 detik

const POT1 = 5.45;
const BEKU_A = 26.9;
const BEKU = 0.5;
const V = (a: number) => (a < POT1 ? a : a < BEKU_A ? a + 1 : a + 1 + BEKU);

// ------------------------------------------------------------------ SUARA (narasi -25.8 dB)
const { gain, Sfx } = buatSuara("ep06/sfx", {
  "boing.mp3": -18.8, "bonk.wav": -21.1, "buzzer.mp3": -9.5, "coretan-omelan.wav": -24.4, "ding.mp3": -26.2, "jantung.mp3": -17.1,
  "kalah.mp3": -16.0, "kilau.mp3": -26.1, "kresek.wav": -19.7, "krik.mp3": -26.0, "langkah.mp3": -39.2, "musik-lucu.mp3": -11.9,
  "musik-strings.wav": -21.6, "piano1.wav": -19.2, "piano2.wav": -14.4, "piano3.wav": -16.0, "pop.mp3": -21.0, "prang.wav": -23.7,
  "record-scratch.wav": -22.0, "whoosh.mp3": -19.1,
});

const FRASA: Frasa[] = [
  ["ayah pulang bawa jajan.", 0, 1.57],
  ["pas gua dateng...", 2.39, 3.38],
  ["tinggal bungkusnya.", 4.27, 5.26],
  ["empat adik.", 5.66, 6.43],
  ["empat mulut.", 6.7, 7.44],
  ["dan satu abang yang dateng belakangan.", 7.68, 10.02],
  ["mau protes?", 10.18, 10.91],
  ["gua abangnya.", 11.36, 12.19],
  ["jadi ya...", 12.41, 13.32],
  ["gua senyum aja.", 13.45, 14.44],
  ["udahhh... gapapa kok.", 14.69, 16.18],
  ["itu baru soal makanan.", 16.48, 18.05],
  ["kalau adik-adik bikin salah...", 18.3, 19.92],
  ["yang ditegur duluan,", 20.59, 21.76],
  ["gua.", 22.02, 22.49],
  ["bukan yang mulai.", 22.7, 23.78],
  ["bukan yang salah.", 24.02, 25.03],
  ["tapi gua.", 25.71, 26.38],
  ["karena gua yang paling tua.", 27.48, 28.92],
  ["dan yang keluar dari mulut gua cuma...", 29.15, 31.43],
  ["maaf ya.", 32.24, 32.8],
  ["dari situ gua sadar...", 33.01, 34.25],
  ["jadi anak pertama itu", 34.42, 35.5],
  ["bukan soal lahir duluan.", 35.62, 37.11],
  ["tapi soal ngalah duluan.", 37.55, 39.0],
  ["...dan gua belum selesai cerita.", 39.2, 41.04],
];
const POTONGAN = buatPotongan(FRASA, V);
const kuning = (t: string) => ["BUNGKUSNYA.", "BELAKANGAN.", "GUA.", "PALING TUA.", "NGALAH", "DULUAN."].some((k) => t.includes(k));

// ------------------------------------------------------------------ PEMERAN
const KC = 0.74;
const GUA_R = { ...KECIL[0], tinggi: 0.9 };
const ADIK = KECIL.slice(1).map((a) => ({ ...a, tinggi: (a.tinggi ?? 1) * KC }));

// ------------------------------------------------------------------ PROPERTI
/** bungkus pisang crispy kosong (3D, gepeng) */
export const Bungkus: React.FC<{ pos: V3; rot?: V3; skala?: number }> = ({ pos, rot = [0, 0, 0], skala = 1 }) => (
  <group position={pos} rotation={rot} scale={skala}>
    <Toon geo={G.kotakTumpul} warna="#F2C14E" skala={[0.55, 0.05, 0.75]} garis={0.05} />
    <Toon geo={G.kotak} warna="#E28A2A" pos={[0, 0, -0.36]} skala={[0.58, 0.06, 0.08]} garis={0.05} />
    <mesh position={[0, 0.035, 0.05]} rotation={[-Math.PI / 2, 0, 0]}>
      <planeGeometry args={[0.48, 0.24]} />
      <meshBasicMaterial map={teksturTeks("PISANG CRISPY", "#F2C14E", "#C0503E", 1024, 512, 150)} transparent />
    </mesh>
    {[0, 1, 2].map((i) => (
      <Toon key={i} geo={G.bola} warna="#E8B04A" pos={[-0.15 + i * 0.12, 0.04, 0.27]} skala={[0.05, 0.02, 0.035]} garis={0.1} />
    ))}
  </group>
);

/** pintu di dinding belakang ruang tamu */
export const Pintu: React.FC<{ buka?: boolean; x?: number }> = ({ buka, x = -0.2 }) => (
  <group position={[x, 0, -3.06]}>
    <Toon geo={G.kotak} warna="#6E4429" pos={[0, 1.2, 0]} skala={[1.3, 2.45, 0.08]} garis={0.02} />
    {buka ? <Rata geo={G.bidang} warna="#3A2E3F" pos={[0, 1.15, 0.05]} skala={[1.1, 2.25, 1]} /> : (
      <>
        <Toon geo={G.kotak} warna="#9B6B45" pos={[0, 1.15, 0.03]} skala={[1.1, 2.25, 0.06]} garis={0.02} />
        <Toon geo={G.bola} warna="#E3B23C" pos={[0.4, 1.1, 0.1]} skala={0.09} garis={0.08} />
      </>
    )}
  </group>
);

/** lemari kecil + vas (pecah = jadi serpihan di lantai) */
export const LemariVas: React.FC<{ pecah: number }> = ({ pecah }) => (
  <group position={[1.5, 0, -2.75]}>
    <Toon geo={G.kotakTumpul} warna="#B9774A" pos={[0, 0.42, 0]} skala={[1.0, 0.84, 0.45]} />
    <Rata geo={G.kotak} warna="#8B5A3C" pos={[0, 0.42, 0.24]} skala={[0.02, 0.7, 0.01]} />
    {pecah <= 0 ? (
      <group position={[0.15, 0.84, 0]}>
        <Toon geo={G.tabung} warna="#4FA3A0" pos={[0, 0.2, 0]} skala={[0.24, 0.4, 0.24]} />
        <Toon geo={G.bola} warna="#E06C8C" pos={[0, 0.5, 0]} skala={0.16} garis={0.08} />
      </group>
    ) : (
      [...Array(9)].map((_, i) => {
        const p = Math.min(1, pecah);
        const ax = (hash(i * 3.3) - 0.5) * 1.6;
        const az = 0.4 + hash(i * 5.7) * 0.9;
        const y = Math.max(0.03, 1.0 - p * 3.5 + Math.sin(p * Math.PI) * 0.3);
        return <Toon key={i} geo={G.kotak} warna={i % 3 ? "#4FA3A0" : "#3E8784"} pos={[0.15 + ax * p, y, az * p]} rot={[i, i * 2, i * 0.5]} skala={0.08 + hash(i) * 0.06} garis={0.08} />;
      })
    )}
  </group>
);

const Remah: React.FC<{ pos: V3 }> = ({ pos }) => (
  <group position={pos}>
    {[0, 1, 2].map((i) => (
      <Toon key={i} geo={G.bola} warna="#E8B04A" pos={[(i - 1) * 0.05, -i * 0.03, 0]} skala={0.035} garis={0.12} />
    ))}
  </group>
);

/** posisi adik makan di ruang tamu */
const ADIK_POS: V3[] = [[-1.15, 0, 0.6], [-0.55, 0, 0.9], [0.0, 0, 0.75], [0.55, 0, 0.5]];

// ------------------------------------------------------------------ ADEGAN
/** 1. Hook: bungkus kosong jatuh, kamera naik ke 4 adik mulutnya penuh, gua baru dateng, bengong */
const AdeganBungkus: React.FC = () => {
  const T = useT();
  const jatuh = halus(0.0, 1.5, T, Easing.out(Easing.quad));
  const naik = halus(1.9, 3.6, T);
  const k: Kam = {
    pos: lerp3([0.15, 1.7, 3.6], [0.0, 2.25, 6.6], naik),
    lihat: lerp3([0.1, 0.15, 1.0], [-0.1, 1.2, 0.4], naik),
    fov: 38,
  };
  const masuk = halus(2.2, 3.3, T, Easing.out(Easing.quad));
  const bengong = T >= 4.27;
  return (
    <AbsoluteFill>
      <Kanvas>
        <Kamera k={k} />
        <Cahaya hangat={1.0} />
        <RuangTamu />
        <Pintu />
        <LemariVas pecah={0} />
        <Bungkus pos={[0.1, 0.03 + (1 - jatuh) * 2.6, 1.0]} rot={[(1 - jatuh) * 0.9, (1 - jatuh) * 3, Math.sin(T * 6) * 0.4 * (1 - jatuh)]} />
        {ADIK.map((a, i) => {
          const kunyah = Math.sin(T * 9 + i) > 0;
          return (
            <group key={i}>
              <Anak3D {...a} pos={ADIK_POS[i]} rotY={-0.2 + i * 0.12} ekspresi={kunyah ? "kaget" : "senyum"} lompat={Math.abs(Math.sin(T * 4 + i)) * 0.04} />
              <Remah pos={[ADIK_POS[i][0], 1.15 * (a.tinggi ?? 1) * 1.15, ADIK_POS[i][2] + 0.35]} />
            </group>
          );
        })}
        <Anak3D {...GUA_R} pos={[2.3 - masuk * 1.4, 0, 2.0]} rotY={-0.9} ekspresi={bengong ? "datar" : "senyum"} lirikKe={bengong ? -0.8 : 0} lompat={masuk < 1 ? Math.abs(Math.sin(T * 9)) * 0.05 : 0} />
      </Kanvas>
      <Sinar kuat={0.1} />
      <Vignette kuat={0.3} />
    </AbsoluteFill>
  );
};

/** 2a. "Empat adik. Empat mulut." Tangan-tangan rebutan bungkus (2D) */
const AdeganRebutan: React.FC = () => {
  const T = useT();
  const fr = useCurrentFrame();
  const l = T - V(5.6);
  return (
    <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 45%, #FBE3B8 0%, #E9B47A 70%, #C98A57 100%)" }}>
      <div style={{ position: "absolute", left: 290, top: 470, width: 500, height: 560, transform: `rotate(${Math.sin(l * 14) * 6}deg) translateX(${Math.sin(l * 11) * 20}px)` }}>
        <svg viewBox="0 0 500 560" width={500} height={560}>
          <path d="M50 40 L450 40 L436 90 L460 520 L40 520 L64 90 Z" fill="#F2C14E" stroke="#1d1915" strokeWidth={12} strokeLinejoin="round" />
          <path d="M50 40 L450 40 L436 90 L64 90 Z" fill="#E28A2A" stroke="#1d1915" strokeWidth={12} strokeLinejoin="round" />
          <text x={250} y={210} textAnchor="middle" fontFamily={TEBAL} fontWeight={900} fontSize={70} fill="#FFFDF6" stroke="#1d1915" strokeWidth={8} paintOrder="stroke">PISANG</text>
          <text x={250} y={290} textAnchor="middle" fontFamily={TEBAL} fontWeight={900} fontSize={74} fill="#C0503E" stroke="#1d1915" strokeWidth={8} paintOrder="stroke">CRISPY</text>
        </svg>
      </div>
      {ADIK.map((a, i) => {
        const s = spring({ frame: fr - 4 - i * 4, fps: FPS, config: { damping: 10, stiffness: 160 } });
        const sudut = [-50, -15, 15, 50][i];
        const goy = Math.sin(l * 12 + i * 2) * 14;
        return (
          <div key={i} style={{ position: "absolute", left: 470, top: 700, width: 140, height: 900, transformOrigin: "50% 0%", transform: `rotate(${sudut + goy * 0.3}deg) translateY(${(1 - s) * 900 + 220 + goy}px)` }}>
            <div style={{ position: "absolute", top: 0, left: 20, width: 100, height: 120, borderRadius: 50, background: "#F8DCC8", border: "8px solid #1d1915" }} />
            <div style={{ position: "absolute", top: 100, left: 28, width: 84, height: 800, borderRadius: 30, background: a.kaos, border: "8px solid #1d1915" }} />
          </div>
        );
      })}
      {T >= V(5.66) && T < V(6.6) && <Sequence from={f(V(5.66) - V(5.6) + 0.3)} layout="none"><Gelembung teks="4 ADIK" x={540} y={330} warna="#3E6E8C" /></Sequence>}
      {T >= V(6.7) && <Sequence from={f(V(6.7) - V(5.6) + 0.3)} layout="none"><Gelembung teks="4 MULUT" x={540} y={330} warna="#C0503E" rot={4} /></Sequence>}
    </AbsoluteFill>
  );
};

/** 2b. "Dan satu abang yang dateng belakangan." Adik-adik di depan, gua kecil di pintu belakang */
const AdeganBelakangan: React.FC = () => {
  const T = useT();
  const p = halus(V(7.55) - 0.3, V(10.1), T, Easing.inOut(Easing.quad));
  return (
    <AbsoluteFill>
      <Kanvas>
        <Kamera k={{ pos: lerp3([0.1, 1.6, 4.4], [-0.1, 1.9, 6.4], p), lihat: lerp3([0, 1.0, 0], [-0.1, 1.3, -1.5], p), fov: 40 }} />
        <Cahaya hangat={1.0} />
        <RuangTamu />
        <Pintu buka />
        <LemariVas pecah={0} />
        {ADIK.map((a, i) => (
          <Anak3D key={i} {...a} pos={[-0.9 + i * 0.6, 0, 0.9 + (i % 2) * 0.2]} rotY={(i - 1.5) * 0.15} ekspresi={Math.sin(T * 9 + i) > 0 ? "kaget" : "senyum"} lompat={Math.abs(Math.sin(T * 5 + i)) * 0.08} tanganNaik={0.3} />
        ))}
        <Anak3D {...GUA_R} pos={[-0.2, 0, -2.75]} ekspresi="datar" lirikKe={0} />
      </Kanvas>
      <Vignette kuat={0.3} />
      {T >= V(8.1) && <Sequence from={f(V(8.1) - V(7.55) + 0.3)} layout="none"><Gelembung teks="1 ABANG" x={540} y={360} warna="#7D848B" rot={-3} /></Sequence>}
    </AbsoluteFill>
  );
};

/** 3. "Mau protes? Gua abangnya. Jadi ya... gua senyum aja. Udahhh... gapapa kok." */
const AdeganSenyum = () => {
  const T = useT();
  const fr = useCurrentFrame();
  const p = halus(V(10.1) - 0.3, V(16.35), T, Easing.inOut(Easing.quad));
  const protes = T >= V(10.18) && T < V(11.3);
  const turun = halus(V(11.36), V(12.0), T);
  const senyum = T >= V(12.41);
  const kataMulai = f(V(14.69) - (V(10.1) - 0.3));
  const sKata = spring({ frame: fr - kataMulai, fps: FPS, config: { damping: 12, stiffness: 120 } });
  return (
    <AbsoluteFill>
      <Kanvas>
        <Kamera k={{ pos: lerp3([0.9, 1.8, 4.6], [0.6, 1.75, 3.6], p), lihat: [0.1, 1.5, 0.3], fov: 36 }} />
        <Cahaya hangat={1.0} />
        <RuangTamu />
        <Anak3D {...GUA_R} pos={[0.1, 0, 0.4]} rotY={0.25} ekspresi={protes ? "kaget" : senyum ? "senyum" : "datar"} tanganBeda={[0.05, protes ? 0.45 : 0.45 * (1 - turun)]} lirikKe={senyum ? 0.2 : 0.7} />
        {ADIK.map((a, i) => (
          <Anak3D key={i} {...a} pos={[1.6 + i * 0.5, 0, -0.9 - (i % 2) * 0.2]} rotY={-0.6} ekspresi={senyum ? "lirik" : "senyum"} lirikKe={-0.8} />
        ))}
      </Kanvas>
      <Vignette kuat={0.3} />
      {fr >= kataMulai && (
        <div style={{ position: "absolute", left: 90, top: 330, opacity: sKata, transform: `translateY(${(1 - sKata) * 30}px) rotate(-3deg)`, fontFamily: TANGAN, fontWeight: 700, fontSize: 100, color: "#FFFDF6", textShadow: "0 5px 0 rgba(40,20,5,.6), 0 0 26px rgba(60,30,5,.5)" }}>
          “Udahhh...
          <br />
          gapapa kok.”
        </div>
      )}
    </AbsoluteFill>
  );
};

/** 4. "Itu baru soal makanan." Gua sendirian, bungkus di lantai, warna pelan-pelan redup */
const AdeganBaruMakanan: React.FC = () => {
  const T = useT();
  const p = halus(V(16.35) - 0.3, V(18.2), T, Easing.inOut(Easing.quad));
  return (
    <AbsoluteFill style={{ filter: `saturate(${1 - p * 0.4})` }}>
      <Kanvas>
        <Kamera k={{ pos: lerp3([0.2, 2.2, 4.0], [0.2, 4.2, 5.6], p), lihat: [0.1, 0.8, 0.4], fov: 40 }} />
        <Cahaya hangat={1 - p * 0.2} />
        <RuangTamu />
        <Bungkus pos={[0.6, 0.03, 1.2]} rot={[0, 0.6, 0]} />
        <Anak3D {...GUA_R} pos={[0.1, 0, 0.4]} rotY={0.2} ekspresi="senyum" nunduk={0.3} />
      </Kanvas>
      <Vignette kuat={0.35 + p * 0.15} />
    </AbsoluteFill>
  );
};

/** 5. "Kalau adik-adik bikin salah... yang ditegur duluan, gua." Vas pecah, adik kabur, Ayah & Mama dateng */
const PECAH = V(18.4);
const AdeganPecah: React.FC = () => {
  const T = useT();
  const pecah = interpolate(T, [PECAH, PECAH + 0.5], [0, 1], clamp);
  const kabur = halus(PECAH + 0.35, PECAH + 1.3, T, Easing.in(Easing.quad));
  const ortu = halus(V(20.5), V(21.3), T, Easing.out(Easing.quad));
  const p = halus(V(18.2) - 0.3, V(22.6), T, Easing.inOut(Easing.quad));
  return (
    <AbsoluteFill style={{ filter: "saturate(0.75)" }}>
      <Kanvas>
        <Kamera k={{ pos: lerp3([0.6, 2.3, 7.6], [0.4, 2.2, 6.8], p), lihat: [0.4, 1.2, -0.6], fov: 40 }} goyang={T > PECAH && T < PECAH + 0.3 ? 1 : 0} />
        <Cahaya hangat={0.85} />
        <RuangTamu />
        <Pintu />
        <LemariVas pecah={pecah} />
        {ADIK.map((a, i) => {
          const x = 0.6 + i * 0.45 - kabur * 6;
          return <Anak3D key={i} {...a} pos={[x, 0, -1.2 + (i % 2) * 0.3]} rotY={kabur > 0 ? -Math.PI / 2 : -0.3} ekspresi="kaget" lompat={kabur > 0 ? Math.abs(Math.sin(T * 14 + i)) * 0.15 : 0} tanganNaik={pecah > 0 ? 0.7 : 0} />;
        })}
        <Anak3D {...GUA_R} pos={[-0.3, 0, 0.6]} rotY={0.4} ekspresi={pecah > 0 ? "kaget" : "senyum"} lirikKe={0.9} />
        <group position={[3.6 - ortu * 2.1, 0, 1.6]} rotation={[0, -1.6, 0]}>
          <Anak3D {...AYAH} ekspresi="datar" />
        </group>
        <group position={[4.3 - ortu * 2.2, 0, 0.7]} rotation={[0, -1.4, 0]}>
          <Anak3D {...MAMA} ekspresi="kaget" />
        </group>
      </Kanvas>
      <Vignette kuat={0.4} />
      {T >= V(22.02) && <Sequence from={f(V(22.02) - (V(18.2) - 0.3))} layout="none"><Gelembung teks="GUA?" x={330} y={420} warna="#E2574C" rot={-5} /></Sequence>}
    </AbsoluteFill>
  );
};

/** 6. "Bukan yang mulai. Bukan yang salah. Tapi gua." Dari balik Ayah & Mama, gua kecil nunduk */
const AdeganDitegur: React.FC = () => {
  const T = useT();
  const p = halus(V(22.6) - 0.3, V(26.5), T, Easing.inOut(Easing.quad));
  const goyang = Math.sin(T * 18);
  return (
    <AbsoluteFill style={{ filter: "saturate(0.7)" }}>
      <Kanvas>
        <Kamera k={{ pos: lerp3([0.1, 3.7, 6.0], [0.05, 3.5, 5.3], p), lihat: [-0.1, 1.0, -0.9], fov: 40 }} />
        <Cahaya hangat={0.8} />
        <RuangTamu />
        <Anak3D {...GUA_R} pos={[-0.1, 0, -0.9]} rotY={0.1} ekspresi="nunduk" nunduk={0.9} />
        <Anak3D {...AYAH} pos={[0.95, 0, 1.0]} rotY={Math.PI + 0.35} />
        <Anak3D {...MAMA} pos={[-1.05, 0, 1.15]} rotY={Math.PI - 0.35} tanganBeda={[0.5 + 0.25 * goyang, 0.7 - 0.25 * goyang]} />
      </Kanvas>
      <Vignette kuat={0.45} />
      <Sequence from={f(0.5)} layout="none"><Omelan x={380} y={220} skala={0.8} /></Sequence>
    </AbsoluteFill>
  );
};

/** 7. Beku. "Karena gua yang paling tua." Semua luntur, cuma gua yang berwarna, zoom pelan */
const AdeganPalingTua: React.FC = () => {
  const T = useT();
  const zoom = halus(V(26.5) - 0.4, V(29.05), T, Easing.inOut(Easing.cubic));
  return (
    <AbsoluteFill>
      <Kanvas bg="#DAD6D0">
        <Kamera k={{ pos: lerp3([0.5, 1.9, 4.8], [0.25, 1.75, 2.9], zoom), lihat: [0.05, 1.55, 0.3], fov: 36 }} />
        <Cahaya hangat={0.75} />
        <group>
          <Toon geo={G.kotak} warna="#CFCBC5" pos={[0, -0.05, 2]} skala={[30, 0.1, 30]} garis={0} />
          <Toon geo={G.kotak} warna="#E4E0DA" pos={[0, 5, -3.2]} skala={[30, 10, 0.2]} garis={0} />
        </group>
        <Anak3D {...GUA_R} pos={[0, 0, 0.3]} rotY={0.12} ekspresi="nunduk" nunduk={0.7} />
        <Anak3D {...AYAH} abu pos={[1.5, 0, -1.2]} rotY={-0.5} />
        <Anak3D {...MAMA} abu pos={[-1.5, 0, -1.2]} rotY={0.5} />
      </Kanvas>
      <Vignette kuat={0.6} warna="20,20,20" />
    </AbsoluteFill>
  );
};

/** 8. "Dan yang keluar dari mulut gua cuma... maaf ya." Gua nengok ke kamar, 4 adik ngintip */
const AdeganMaaf: React.FC = () => {
  const T = useT();
  const fr = useCurrentFrame();
  const p = halus(V(29.05) - 0.3, V(32.95), T, Easing.inOut(Easing.quad));
  const ngintip = halus(V(29.6), V(30.3), T, Easing.out(Easing.back(1.4)));
  const mulai = f(V(32.24) - (V(29.05) - 0.3));
  const s = spring({ frame: fr - mulai, fps: FPS, config: { damping: 12, stiffness: 120 } });
  return (
    <AbsoluteFill>
      <Kanvas>
        <Kamera k={{ pos: lerp3([2.5, 2.3, 5.7], [2.1, 2.2, 4.9], p), lihat: [-0.2, 1.2, -1.6], fov: 40 }} />
        <Cahaya hangat={0.9} />
        <RuangTamu />
        <Pintu buka />
        {ADIK.map((a, i) => (
          <Anak3D key={i} {...a} pos={[-0.6 + i * 0.28, 0, -3.15 + ngintip * 0.35]} rotY={0.2} ekspresi="lirik" lirikKe={0.7} nunduk={0.15} />
        ))}
        <Anak3D {...GUA_R} pos={[1.65, 0, 0.9]} rotY={Math.PI + 0.9} />
        <pointLight position={[0.5, 3.5, 0.5]} intensity={3} distance={6} decay={1.5} color="#FFC27A" />
      </Kanvas>
      <Vignette kuat={0.4} />
      {fr >= mulai && (
        <div style={{ position: "absolute", left: 110, top: 360, opacity: s, transform: `translateY(${(1 - s) * 30}px) rotate(-3deg)`, fontFamily: TANGAN, fontWeight: 700, fontSize: 110, color: "#FFFDF6", textShadow: "0 5px 0 rgba(40,20,5,.6), 0 0 26px rgba(60,30,5,.5)" }}>
          “maaf ya...”
        </div>
      )}
    </AbsoluteFill>
  );
};

/** 9. "Dari situ gua sadar... jadi anak pertama itu bukan soal lahir duluan." Sore, adik-adik muncul satu-satu di belakang gua */
const AdeganSadar: React.FC = () => {
  const T = useT();
  const p = halus(V(32.95) - 0.4, V(37.3), T, Easing.inOut(Easing.quad));
  return (
    <AbsoluteFill>
      <Kanvas bg="#F4B97A">
        <Kamera k={{ pos: lerp3([0.4, 2.0, 7.8], [0.2, 1.9, 6.4], p), lihat: [0, 1.3, 1.2], fov: 38 }} />
        <Cahaya hangat={1.05} />
        <directionalLight position={[-8, 2.5, 6]} intensity={0.9} color="#FFB86B" />
        <Langit stops={LANGIT_SORE} pos={[0, 6, -40]} skala={[120, 50]} />
        <RumahBoneka buka={0} />
        <Anak3D {...GUA_R} pos={[0, 0, 2.2]} ekspresi="senyum" lirikKe={0} />
        {ADIK.map((a, i) => {
          const at = V(33.6) + i * 0.45;
          const s = halus(at, at + 0.35, T, Easing.out(Easing.back(1.8)));
          return (
            <group key={i} position={[-0.95 + i * 0.63, 0, 1.5]} scale={s}>
              <Anak3D {...a} ekspresi="senyum" lirikKe={i < 2 ? 0.5 : -0.5} />
            </group>
          );
        })}
      </Kanvas>
      <Sinar warna="255,190,120" kuat={0.22} sudut={30} />
      <Debu n={20} />
      <Vignette kuat={0.35} />
    </AbsoluteFill>
  );
};

/** 10. "Tapi soal ngalah duluan." Narator (gua yang sekarang) dengan 4 adik di belakang, cahaya sore */
const AdeganNarator: React.FC = () => {
  const T = useT();
  const p = halus(V(37.3) - 0.5, V(39.15), T, Easing.inOut(Easing.quad));
  return (
    <AbsoluteFill>
      <Kanvas bg="#F4B97A">
        <Kamera k={{ pos: lerp3([0.4, 2.2, 6.6], [0.25, 2.15, 4.9], p), lihat: [0, 1.75, 1.5], fov: 36 }} />
        <Cahaya hangat={1.05} />
        <directionalLight position={[-8, 2.5, 6]} intensity={0.9} color="#FFB86B" />
        <Langit stops={LANGIT_SORE} pos={[0, 6, -40]} skala={[120, 50]} />
        <RumahBoneka buka={0} />
        <Anak3D {...NARATOR} pos={[0, 0, 2.2]} ekspresi="senyum" />
        {ADIK.map((a, i) => (
          <Anak3D key={i} {...a} pos={[-0.95 + i * 0.63, 0, 1.4]} ekspresi="senyum" lirikKe={i < 2 ? 0.5 : -0.5} />
        ))}
      </Kanvas>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 35%, rgba(255,210,140,.35) 0%, rgba(0,0,0,0) 55%)", mixBlendMode: "screen" }} />
      <Sinar warna="255,190,120" kuat={0.22} sudut={30} />
      <Debu n={20} />
      <Vignette kuat={0.4} />
    </AbsoluteFill>
  );
};

/** 11. Penutup: balik ke bungkus kosong di lantai (nyambung ke awal) */
const AdeganPenutup: React.FC = () => {
  const T = useT();
  const gelap = interpolate(T, [EP06_FRAMES / FPS - 0.6, EP06_FRAMES / FPS], [0, 1], clamp);
  return (
    <AbsoluteFill>
      <Kanvas>
        <Kamera k={{ pos: lerp3([0.25, 1.0, 2.3], [0.15, 0.85, 1.9], halus(V(39.15), EP06_FRAMES / FPS, T, Easing.linear)), lihat: [0.1, 0.05, 0.9], fov: 38 }} />
        <Cahaya hangat={1.0} />
        <RuangTamu />
        <Bungkus pos={[0.1, 0.03, 1.0]} />
      </Kanvas>
      <Vignette kuat={0.35} />
      <AbsoluteFill style={{ background: "#000", opacity: gelap }} />
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------------ KOMPOSISI
export const Ep06: React.FC<{ musik: boolean }> = ({ musik }) => {
  const AKHIR = EP06_FRAMES / FPS;
  const STRINGS = V(32.95) - 0.3;
  return (
    <AbsoluteFill style={{ backgroundColor: "#000" }}>
      <Halus dari={0} sampai={POT1} masuk={0}><AdeganBungkus /></Halus>
      <Halus dari={POT1} sampai={POT1 + 1} masuk={0}><KartuJudul part={6} /></Halus>
      <Halus dari={V(5.6)} sampai={V(7.55)} masuk={0.2}><AdeganRebutan /></Halus>
      <Halus dari={V(7.55)} sampai={V(10.1)} masuk={0.25}><AdeganBelakangan /></Halus>
      <Halus dari={V(10.1)} sampai={V(16.35)} masuk={0.3}><AdeganSenyum /></Halus>
      <Halus dari={V(16.35)} sampai={V(18.2)} masuk={0.3}><AdeganBaruMakanan /></Halus>
      <Halus dari={V(18.2)} sampai={V(22.6)} masuk={0.3}><AdeganPecah /></Halus>
      <Halus dari={V(22.6)} sampai={V(26.5)} masuk={0.25}><AdeganDitegur /></Halus>
      <Halus dari={V(26.5)} sampai={V(29.05)} masuk={0.4}><AdeganPalingTua /></Halus>
      <Halus dari={V(29.05)} sampai={V(32.95)} masuk={0.4}><AdeganMaaf /></Halus>
      <Halus dari={V(32.95)} sampai={V(37.3)} masuk={0.5}><AdeganSadar /></Halus>
      <Halus dari={V(37.3)} sampai={V(39.15)} masuk={0.6}><AdeganNarator /></Halus>
      <Halus dari={V(39.15)} sampai={AKHIR} masuk={0.6}><AdeganPenutup /></Halus>

      <Butiran />
      <Subtitle potongan={POTONGAN} kuning={kuning} />

      {/* narasi: 3 potong (kartu judul + beku) */}
      <Sequence durationInFrames={f(POT1)} layout="none">
        <Audio src={staticFile("ep06/narasi.mp3")} trimAfter={f(POT1)} />
      </Sequence>
      <Sequence from={f(V(POT1))} durationInFrames={f(BEKU_A) - f(POT1)} layout="none">
        <Audio src={staticFile("ep06/narasi.mp3")} trimBefore={f(POT1)} trimAfter={f(BEKU_A)} />
      </Sequence>
      <Sequence from={f(V(BEKU_A))} layout="none">
        <Audio src={staticFile("ep06/narasi.mp3")} trimBefore={f(BEKU_A)} />
      </Sequence>

      {/* efek suara: standar -40 dB */}
      <Sfx at={0.05} file="kresek.wav" level={-42} />
      <Sfx at={1.45} file="pop.mp3" level={-46} />
      <Sfx at={4.3} file="krik.mp3" level={-44} potong={1.15} />
      <Sfx at={POT1 + 0.03} file="ding.mp3" level={-38} />
      {ADIK.map((_, i) => (
        <Sfx key={i} at={V(5.6) + 0.15 + i * 0.13} file="pop.mp3" level={-46} />
      ))}
      <Sfx at={V(5.7)} file="kresek.wav" level={-44} />
      <Sfx at={V(8.1)} file="boing.mp3" level={-46} />
      <Sfx at={V(10.2)} file="record-scratch.wav" level={-46} potong={0.6} />
      <Sfx at={V(14.69)} file="kilau.mp3" level={-46} />
      <Sfx at={PECAH} file="prang.wav" level={-40} />
      <Sfx at={PECAH + 0.4} file="langkah.mp3" level={-44} potong={1.0} />
      <Sfx at={V(22.02)} file="bonk.wav" level={-45} />
      <Sfx at={V(22.6) + 0.5} file="coretan-omelan.wav" level={-44} potong={2.6} />
      <Sfx at={V(26.5) + 0.1} file="jantung.mp3" level={-41} potong={1.4} />
      <Sfx at={V(32.24) - 0.05} file="piano1.wav" level={-41} />
      {ADIK.map((_, i) => (
        <Sfx key={`s${i}`} at={V(33.6) + i * 0.45} file="pop.mp3" level={-48} />
      ))}
      <Sfx at={V(39.15) + 0.2} file="kresek.wav" level={-46} />

      {/* musik (versi Shorts): lucu sampai "Itu baru soal makanan", sepi pas ditegur, strings hangat dari "Dari situ gua sadar" */}
      {musik && (
        <>
          <Sequence durationInFrames={f(V(16.6))} layout="none">
            <Audio
              src={staticFile("ep06/sfx/musik-lucu.mp3")}
              volume={(fr) => gain("musik-lucu.mp3", -33) * interpolate(fr, [0, 15, f(POT1), f(POT1 + 0.2), f(POT1 + 1), f(V(16.3)), f(V(16.6))], [0.4, 0.7, 0.7, 0.4, 1, 1, 0], clamp)}
            />
          </Sequence>
          <Sequence from={f(STRINGS)} layout="none">
            <Audio
              src={staticFile("ep06/sfx/musik-strings.wav")}
              volume={(fr) => gain("musik-strings.wav", -30) * interpolate(fr, [0, f(1.0), f(AKHIR - STRINGS - 1.0), f(AKHIR - STRINGS)], [0, 1, 1, 0], clamp)}
            />
          </Sequence>
        </>
      )}
    </AbsoluteFill>
  );
};
