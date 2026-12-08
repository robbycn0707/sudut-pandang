// SULUNG Part 3 — "Kenalan sama 4 adik gua". Gaya 3D kartun mainan (pakai tiga/kit.tsx).
// Narasi: public/ep03/narasi.mp3 (dari user, 47,9 dtk). Timing kalimat dari silencedetect ffmpeg.
// Waktu video = audio + 1 dtk (kartu judul setelah "Empat adik gua."). Jeda asli audio 27,98–29,9 (senyap + helaan napas)
// dipakai buat titik balik: musik ceria mati, gambar beku dan luntur, lalu musik sedih (Yoed Nir – Into the Dark) masuk.
// Catatan user 2 Des 2026: mulai detik 28, backsong diganti jadi sedih dan emosional.
import React from "react";
import { AbsoluteFill, Audio, Easing, interpolate, Sequence, spring, staticFile, useCurrentFrame } from "remotion";
import { Anak3D } from "../tiga/Anak3D";
import {
  Adegan, Cahaya, clamp, DEWASA, f, FPS, type Frasa, Kam, Kamera, Kanvas, KartuJudul, lerp3, MAMA, NARATOR,
  PenandaWaktu, Subtitle, TEBAL, buatPotongan, buatSuara,
} from "../tiga/kit";
import { RuangTamu, RumahBoneka } from "../tiga/Ruangan";
import { G, Rata, Toon } from "../tiga/toon";

export const EP03_FPS = FPS;
export const EP03_FRAMES = 1500; // 50 detik

const POT1 = 2.07; // abis "Empat adik gua." -> kartu judul 1 dtk
const V = (a: number) => (a < POT1 ? a : a + 1);
const BALIK = V(27.98); // titik balik: lucu -> sedih
const SEDIH_MASUK = V(29.35);

// ------------------------------------------------------------------ SUARA (narasi rata-rata -25.4 dB)
const { gain, Sfx } = buatSuara("ep03/sfx", {
  "bangun.wav": -24.0, "ding.mp3": -26.2, "impact.wav": -19.8, "kalah.mp3": -16.0, "klakson.mp3": -21.7, "langkah.mp3": -39.2,
  "mesin.mp3": -15.7, "musik-apple-pie.m4a": -12.5, "musik-sedih.m4a": -16.4, "pluck.wav": -22.4, "pop.mp3": -21.0,
  "pop2.mp3": -22.4, "salah.mp3": -20.6, "ting.mp3": -23.3, "whoosh.mp3": -19.1, "whoosh2.mp3": -19.1, "woosh.mp3": -23.8,
  "yeay.mp3": -18.2,
});

// ------------------------------------------------------------------ SUBTITLE
const FRASA: Frasa[] = [
  ["kenalin.", 0.0, 0.71],
  ["empat adik gua", 0.92, 1.91],
  ["adik kedua", 2.23, 3.11],
  ["tingginya udah sama kayak gua, badannya lebih atletis. jago bela diri.", 3.45, 7.61],
  ["kalau ada masalah, dia yang maju paling depan", 7.79, 10.21],
  ["adik ketiga. lagi masa pemberontakan.", 10.52, 13.04],
  ["paling keras kepala, paling sering bikin mama marah", 13.23, 15.78],
  ["dan ujung-ujungnya...", 16.01, 17.22],
  ["kita semua yang ikut kena", 17.43, 18.68],
  ["terus si kembar", 19.64, 20.47],
  ["babang sama dedek", 20.7, 21.84],
  ["ke mana aja berdua", 22.04, 23.42],
  ["ngapain aja berdua...", 23.51, 24.94],
  ["dimarahin juga berdua", 25.12, 26.55],
  ["seru kan punya adik empat?", 26.8, 27.98],
  ["tapi jujur...", 30.44, 31.35],
  ["gua nggak ngerasa deket sama satu pun dari mereka", 31.9, 34.4],
  ["mereka jaga jarak sama gua", 34.76, 36.17],
  ["segan.", 36.45, 37.04],
  ["sungkan.", 37.28, 37.88],
  ["dan gua juga jarang ngobrol sama mereka", 38.17, 40.15],
  ["apalagi pas gua kuliah di luar kota", 40.45, 42.45],
  ["pulang cuma pas libur semester", 42.66, 44.21],
  ["gua abangnya.", 44.57, 45.45],
  ["...dan gua belum selesai cerita", 45.85, 47.66],
];
const POTONGAN = buatPotongan(FRASA, V);
const kuning = (t: string) => t.includes("BERDUA") || t.includes("SATU PUN") || t.includes("ABANGNYA");

const [GUA, ADIK2, ADIK3, BABANG, DEDEK] = DEWASA;
const ADIK = [ADIK2, ADIK3, BABANG, DEDEK];

/** filter luntur buat paruh kedua (warna agak redup) */
const REDUP: React.CSSProperties = { filter: "saturate(0.55) brightness(0.95)" };

// ------------------------------------------------------------------ PROPERTI 2D
/** Empat kartu di meja. `buka` = waktu (dtk lokal) tiap kartu dibalik. Kalau undefined, semua tertelungkup. */
const WARNA_KARTU = [ADIK2.kaos, ADIK3.kaos, BABANG.kaos, DEDEK.kaos];
const MejaKartu: React.FC<{ buka?: number[]; redup?: boolean }> = ({ buka, redup }) => {
  const fr = useCurrentFrame();
  const t = fr / FPS;
  const zoom = 1 + t * 0.02;
  return (
    <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 45%, #C98A57 0%, #8B5A3C 75%, #5e3b26 100%)", ...(redup ? REDUP : {}) }}>
      {[...Array(9)].map((_, i) => (
        <div key={i} style={{ position: "absolute", left: 0, right: 0, top: 120 + i * 200, height: 6, background: "rgba(60,35,20,.18)" }} />
      ))}
      <div style={{ position: "absolute", left: 90, top: 240, width: 820, display: "flex", flexWrap: "wrap", gap: 60, transform: `scale(${zoom})`, transformOrigin: "50% 40%" }}>
        {WARNA_KARTU.map((w, i) => {
          const at = buka?.[i];
          const p = at === undefined ? 0 : interpolate(t, [at, at + 0.22], [0, 1], { ...clamp, easing: Easing.inOut(Easing.quad) });
          const sudut = 180 - p * 180;
          const depan = sudut < 90;
          return (
            <div key={i} style={{ width: 380, height: 520, perspective: 1200, transform: `rotate(${[-4, 3, 2, -3][i]}deg)` }}>
              <div
                style={{
                  width: "100%",
                  height: "100%",
                  borderRadius: 30,
                  border: "10px solid #1d1915",
                  boxShadow: "0 18px 0 rgba(0,0,0,.3)",
                  transform: `rotateY(${depan ? sudut : sudut - 180}deg)`,
                  background: depan ? w : "#1E2B45",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontFamily: TEBAL,
                  fontWeight: 900,
                  fontSize: depan ? 230 : 120,
                  color: depan ? "#FFFFFF" : "#F2B544",
                  WebkitTextStroke: depan ? "10px #1d1915" : undefined,
                  paintOrder: "stroke fill",
                }}
              >
                {depan ? "?" : <div style={{ width: 180, height: 180, borderRadius: 90, border: "10px solid #F2B544", display: "flex", alignItems: "center", justifyContent: "center" }}>S</div>}
              </div>
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

/** Label nama tiap adik (kartu karakter), muncul dari kiri */
const LabelNama: React.FC<{ judul: string; sub: string; warna: string }> = ({ judul, sub, warna }) => {
  const fr = useCurrentFrame();
  const s = spring({ frame: fr, fps: FPS, config: { damping: 13, stiffness: 160 } });
  return (
    <div
      style={{
        position: "absolute",
        left: 60,
        top: 200,
        transform: `translateX(${(1 - s) * -700}px) rotate(-2deg)`,
        background: "#FFFDF6",
        border: "8px solid #1d1915",
        borderRadius: 26,
        padding: "18px 36px 22px",
        boxShadow: "0 10px 0 rgba(0,0,0,.25)",
        fontFamily: TEBAL,
        fontWeight: 900,
      }}
    >
      <div style={{ fontSize: 66, color: "#1d1915", lineHeight: 1 }}>{judul}</div>
      <div style={{ marginTop: 10, display: "inline-block", fontSize: 38, color: "#FFFFFF", background: warna, padding: "6px 20px", borderRadius: 14, border: "5px solid #1d1915" }}>{sub}</div>
    </div>
  );
};

/** Kalender setahun: bulan dicoret satu-satu, cuma bulan libur semester yang dilingkari */
const Kalender: React.FC = () => {
  const fr = useCurrentFrame();
  const t = fr / FPS;
  const BULAN = ["JAN", "FEB", "MAR", "APR", "MEI", "JUN", "JUL", "AGU", "SEP", "OKT", "NOV", "DES"];
  const pulang = [0, 6];
  const s = spring({ frame: fr, fps: FPS, config: { damping: 14, stiffness: 130 } });
  return (
    <div
      style={{
        position: "absolute",
        left: 120,
        top: 260 + (1 - s) * 300,
        width: 760,
        background: "#FFFDF6",
        border: "10px solid #1d1915",
        borderRadius: 24,
        boxShadow: "0 24px 50px rgba(0,0,0,.35)",
        padding: "30px 30px 40px",
        fontFamily: TEBAL,
        fontWeight: 900,
        transform: "rotate(-2deg)",
      }}
    >
      <div style={{ textAlign: "center", fontSize: 56, color: "#1d1915", marginBottom: 20 }}>MASA KULIAH</div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 18 }}>
        {BULAN.map((b, i) => {
          const libur = pulang.includes(i);
          const coret = interpolate(t, [0.15 + i * 0.09, 0.27 + i * 0.09], [0, 1], clamp);
          return (
            <div key={b} style={{ position: "relative", height: 110, border: "5px solid #1d1915", borderRadius: 14, background: libur ? "#FFE3A6" : "#EFE7D8", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 40, color: "#1d1915" }}>
              {b}
              {libur ? (
                <div style={{ position: "absolute", inset: -10, border: `8px solid #E2574C`, borderRadius: "50%", opacity: coret, transform: `scale(${0.6 + 0.4 * coret}) rotate(-6deg)` }} />
              ) : (
                <svg style={{ position: "absolute", inset: 0 }} viewBox="0 0 100 100" preserveAspectRatio="none">
                  <line x1="14" y1="16" x2="86" y2="84" stroke="#8C8378" strokeWidth={9} strokeLinecap="round" strokeDasharray={110} strokeDashoffset={110 * (1 - coret)} />
                </svg>
              )}
            </div>
          );
        })}
      </div>
      <div style={{ marginTop: 24, textAlign: "center", fontSize: 40, color: "#E2574C", opacity: interpolate(t, [1.2, 1.4], [0, 1], clamp) }}>◯ = pulang</div>
    </div>
  );
};

// ------------------------------------------------------------------ PROPERTI 3D
/** awan masalah: gumpalan coretan gelap dengan mata marah */
const AwanMasalah: React.FC<{ t: number; x: number }> = ({ t, x }) => (
  <group position={[x, 1.6, 0.2]}>
    {[...Array(7)].map((_, i) => {
      const a = (i / 7) * Math.PI * 2 + t * 2.5;
      return <Toon key={i} geo={G.bola} warna="#4A4440" pos={[Math.cos(a) * 0.55, Math.sin(a * 1.4) * 0.35, Math.sin(a) * 0.2]} skala={0.75 + 0.12 * Math.sin(t * 9 + i)} garis={0.05} />;
    })}
    {[-1, 1].map((s) => (
      <group key={s} position={[s * 0.2, 0.12, 0.7]}>
        <Rata geo={G.lingkaran} warna="#FFFFFF" skala={0.2} />
        <Rata geo={G.lingkaran} warna="#120d0a" pos={[0, -0.02, 0.01]} skala={0.09} />
        <Rata geo={G.kotak} warna="#120d0a" pos={[0, 0.12, 0.02]} rot={[0, 0, s * 0.5]} skala={[0.22, 0.04, 0.01]} />
      </group>
    ))}
  </group>
);

/** bintang kilau kecil (rambut paling niat, dll.) */
const Kilau: React.FC<{ pos: [number, number, number]; t: number; fase?: number }> = ({ pos, t, fase = 0 }) => {
  const s = Math.max(0, Math.sin(t * 6 + fase)) * 0.16;
  return (
    <group position={pos} rotation={[0, 0, Math.PI / 4]}>
      <Rata geo={G.kotak} warna="#FFE27A" skala={[s * 2.4, s * 0.4, 0.01]} />
      <Rata geo={G.kotak} warna="#FFE27A" skala={[s * 0.4, s * 2.4, 0.01]} />
    </group>
  );
};

const Mejakecil: React.FC = () => (
  <group>
    <Toon geo={G.kotakTumpul} warna="#B9774A" pos={[0, 0.95, 0]} skala={[2.4, 0.14, 1.2]} />
    {[-1, 1].map((x) => [-0.45, 0.45].map((z) => <Toon key={`${x}${z}`} geo={G.kotak} warna="#8B5A3C" pos={[x, 0.47, z]} skala={[0.12, 0.94, 0.12]} />))}
    {[-0.5, 0.5].map((x) => (
      <Toon key={x} geo={G.tabung} warna="#FFFFFF" pos={[x, 1.07, 0.25]} skala={[0.5, 0.08, 0.5]} garis={0.04} />
    ))}
  </group>
);

export const Bus: React.FC<{ x: number }> = ({ x }) => (
  <group position={[x, 0, 3.6]}>
    <Toon geo={G.kotakTumpul} warna="#E9A23B" pos={[0, 1.05, 0]} skala={[3.4, 1.4, 1.3]} />
    {[-1.1, -0.35, 0.4].map((wx, i) => (
      <Rata key={i} geo={G.bidang} warna="#CFE7F2" pos={[wx, 1.25, 0.72]} skala={[0.6, 0.5, 1]} />
    ))}
    <Rata geo={G.bidang} warna="#CFE7F2" pos={[-1.75, 1.25, 0]} rot={[0, -Math.PI / 2, 0]} skala={[1.0, 0.55, 1]} />
    {/* gua di jendela bus, nengok ke belakang */}
    <group position={[0.4, 0.88, 0.3]} scale={0.32}>
      <Anak3D {...GUA} ekspresi="datar" rotY={0.4} />
    </group>
    {[-1.05, 1.05].map((wx) => (
      <Toon key={wx} geo={G.tabung} warna="#2B2622" pos={[wx, 0.32, 0.6]} rot={[Math.PI / 2, 0, 0]} skala={[0.6, 0.2, 0.6]} garis={0.05} />
    ))}
    <Rata geo={G.kotak} warna="#1d1915" pos={[0, 0.85, 0.68]} skala={[3.3, 0.06, 0.01]} />
  </group>
);

/** foto 4 adik dalam pigura (dipegang narator) */
const FotoAdik: React.FC = () => (
  <group>
    <Toon geo={G.kotak} warna="#8B5A3C" skala={[0.9, 0.65, 0.05]} garis={0.04} />
    <Rata geo={G.bidang} warna="#F6D7A8" pos={[0, 0, 0.03]} skala={[0.76, 0.52, 1]} />
    {WARNA_KARTU.map((w, i) => (
      <group key={i} position={[-0.27 + i * 0.18, -0.02, 0.035]}>
        <Rata geo={G.lingkaran} warna="#F8DCC8" pos={[0, 0.07, 0]} skala={0.11} />
        <Rata geo={G.setengahLingkaran} warna="#211b17" pos={[0, 0.09, 0.001]} skala={0.12} />
        <Rata geo={G.kotak} warna={w} pos={[0, -0.09, 0]} skala={[0.13, 0.14, 0.01]} />
      </group>
    ))}
  </group>
);

// ------------------------------------------------------------------ ADEGAN
/** 1. "Kenalin. Empat adik gua." Empat kartu dibalik cepat */
const AdeganKartuBuka: React.FC = () => <MejaKartu buka={[0.2, 0.55, 0.9, 1.25]} />;

/** 2. Adik kedua: setinggi gua, atletis, jago bela diri */
const AdeganAdikKedua: React.FC = () => {
  const fr = useCurrentFrame();
  const t = fr / FPS + V(2.23);
  const muncul = spring({ frame: fr, fps: FPS, config: { damping: 9, stiffness: 170, mass: 0.6 } });
  const guaMuncul = t < V(3.45) ? 0 : spring({ frame: Math.round((t - V(3.45)) * FPS), fps: FPS, config: { damping: 10, stiffness: 160 } });
  const fase = t < V(5.6) ? 0 : t < V(6.65) ? 1 : 2; // 0 = banding tinggi, 1 = atletis (pamer otot), 2 = bela diri
  const pukul = Math.sin(t * 16);
  let k: Kam;
  if (t < V(3.45)) k = { pos: [0.3, 2.0, 6.4], lihat: [0.3, 1.5, 0], fov: 38 };
  else if (fase === 0) k = { pos: [-0.3, 2.1, 8.0], lihat: [-0.3, 1.5, 0], fov: 38 };
  else k = { pos: lerp3([0.3, 1.9, 6.6], [0.3, 1.8, 5.6], interpolate(t, [V(5.6), V(7.61)], [0, 1], clamp)), lihat: [0.3, 1.45, 0], fov: 38 };
  const garisTinggi = fase === 0 && t > V(4.0);
  return (
    <Kanvas>
      <Kamera k={k} goyang={fase === 2 ? 0.3 : 0} />
      <Cahaya />
      <RuangTamu />
      <group position={[0.3, 0, 0.5]} scale={muncul}>
        <Anak3D
          {...ADIK2}
          ekspresi={fase === 2 ? "kaget" : "senyum"}
          tanganBeda={fase === 1 ? [1, 1] : fase === 2 ? [0.55 + 0.35 * pukul, 0.55 - 0.35 * pukul] : undefined}
          lompat={fase === 2 ? Math.abs(Math.sin(t * 8)) * 0.12 : 0}
          rotY={fase === 2 ? -0.35 : 0}
        />
      </group>
      {fase === 0 && guaMuncul > 0 && (
        <group position={[-1.0, 0, 0.5]} scale={guaMuncul}>
          <Anak3D {...GUA} ekspresi="lirik" lirikKe={1} />
        </group>
      )}
      {garisTinggi && <Rata geo={G.kotak} warna="#E2574C" pos={[-0.35, 2.34, 1.1]} skala={[2.4 * interpolate(t, [V(4.0), V(4.4)], [0, 1], clamp), 0.04, 0.01]} />}
      {fase === 1 && (
        <>
          <Kilau pos={[-0.35, 1.75, 1.0]} t={t} />
          <Kilau pos={[0.95, 1.75, 1.0]} t={t} fase={1.5} />
        </>
      )}
    </Kanvas>
  );
};

/** 3. "Kalau ada masalah, dia yang maju paling depan." */
const AdeganMajuDepan: React.FC = () => {
  const fr = useCurrentFrame();
  const t = fr / FPS + V(7.79);
  const awanX = interpolate(t, [V(7.79), V(8.9)], [5.5, 2.6], { ...clamp, easing: Easing.out(Easing.quad) });
  const maju = interpolate(t, [V(8.9), V(9.3)], [0, 1], { ...clamp, easing: Easing.out(Easing.back(1.6)) });
  return (
    <Kanvas>
      <Kamera k={{ pos: [0.3, 2.3, 11.0], lihat: [0.3, 1.4, 0], fov: 42 }} goyang={maju > 0 && maju < 1 ? 0.8 : 0} />
      <Cahaya />
      <RuangTamu />
      <AwanMasalah t={t} x={awanX} />
      {DEWASA.map((a, i) => {
        const dia = i === 1;
        const x = dia ? interpolate(maju, [0, 1], [a.x, 1.05]) : a.x - 0.35;
        const z = dia ? 0.3 + maju * 1.3 : 0.1;
        return (
          <Anak3D
            key={i}
            {...a}
            pos={[x, dia ? Math.sin(maju * Math.PI) * 0.4 : 0, z]}
            rotY={dia ? -0.5 * maju : 0.25}
            ekspresi={dia ? (maju > 0 ? "lirik" : "datar") : "kaget"}
            lirikKe={dia ? 1 : 0}
            tanganBeda={dia && maju > 0 ? [0.6, 0.6] : undefined}
          />
        );
      })}
    </Kanvas>
  );
};

/** 4. Adik ketiga: pemberontak, keras kepala, bikin Mama marah, ujung-ujungnya semua kena */
const AdeganAdikKetiga: React.FC = () => {
  const fr = useCurrentFrame();
  const t = fr / FPS + V(10.52);
  const muncul = spring({ frame: fr, fps: FPS, config: { damping: 9, stiffness: 170, mass: 0.6 } });
  const mama = t >= V(13.23);
  const mundur = interpolate(t, [V(16.01), V(17.2)], [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) });
  const kena = t >= V(17.43);
  const goyang = Math.sin(t * 20);
  let k: Kam;
  if (!mama) k = { pos: [0.2, 2.0, 5.8], lihat: [0.2, 1.5, 0], fov: 38 };
  else if (mundur === 0) k = { pos: [0.6, 2.1, 7.6], lihat: [0.6, 1.5, 0.5], fov: 40 };
  else k = { pos: lerp3([0.6, 2.1, 7.6], [0.5, 2.8, 10.8], mundur), lihat: lerp3([0.6, 1.5, 0.5], [0.3, 1.3, 0.6], mundur), fov: 42 };
  return (
    <Kanvas>
      <Kamera k={k} />
      <Cahaya />
      <RuangTamu />
      {/* adik ketiga di tengah */}
      <group position={[0.2, 0, 0.3]} scale={muncul}>
        <Anak3D
          {...ADIK3}
          ekspresi={kena ? "nunduk" : "lirik"}
          lirikKe={mama ? -1 : 0.6}
          rotY={kena ? 0 : mama ? -0.7 : 0.35 + Math.sin(t * 2) * 0.08}
          nunduk={kena ? 0.9 : 0}
        />
      </group>
      {!mama && (
        <>
          <Kilau pos={[0.0, 2.45, 0.6]} t={t} />
          <Kilau pos={[0.45, 2.3, 0.6]} t={t} fase={2} />
        </>
      )}
      {/* saudara lain (keliatan pas kamera mundur) */}
      {mama &&
        [0, 1, 3, 4].map((i) => {
          const a = DEWASA[i];
          const x = i < 2 ? a.x - 0.25 : a.x + 0.35;
          return <Anak3D key={i} {...a} pos={[x, 0, 0.3]} ekspresi={kena ? "nunduk" : "datar"} nunduk={kena ? 0.9 : 0} lirikKe={0.4} />;
        })}
      {/* Mama ngomel */}
      {mama && (
        <group position={[2.6, 0, 1.6]} rotation={[0, -0.9, 0]}>
          <Anak3D {...MAMA} ekspresi="kaget" tanganBeda={[0.55 + 0.3 * goyang, 0.75 - 0.3 * goyang]} />
        </group>
      )}
    </Kanvas>
  );
};

/** 5. Si kembar: berdua ke mana-mana, ngapain aja berdua, dimarahin juga berdua */
const AdeganKembar: React.FC = () => {
  const fr = useCurrentFrame();
  const t = fr / FPS + V(19.64);
  const fase = t < V(22.04) ? 0 : t < V(23.51) ? 1 : t < V(25.12) ? 2 : 3;
  const muncul = spring({ frame: fr, fps: FPS, config: { damping: 9, stiffness: 170, mass: 0.6 } });
  const sebut = (at: number) => (t < at ? 0 : Math.max(0, Math.sin(((t - at) / 0.35) * Math.PI)) * ((t - at) < 0.35 ? 0.35 : 0));
  if (fase === 0) {
    return (
      <Kanvas>
        <Kamera k={{ pos: [0.0, 1.9, 6.2], lihat: [0, 1.3, 0], fov: 38 }} />
        <Cahaya />
        <RuangTamu />
        <group scale={muncul}>
          <Anak3D {...BABANG} pos={[-0.42, 0, 0.4]} rotY={0.15} lompat={sebut(V(20.7))} tanganNaik={sebut(V(20.7)) > 0 ? 1 : 0} />
          <Anak3D {...DEDEK} pos={[0.42, 0, 0.4]} rotY={-0.15} lompat={sebut(V(21.25))} tanganNaik={sebut(V(21.25)) > 0 ? 1 : 0} />
        </group>
      </Kanvas>
    );
  }
  if (fase === 1) {
    // jalan berdua, langkahnya kompak
    const p = interpolate(t, [V(22.04), V(23.51)], [0, 1], clamp);
    const x = -3.2 + p * 5.6;
    const langkah = Math.abs(Math.sin(t * 9)) * 0.12;
    return (
      <Kanvas>
        <Kamera k={{ pos: [x * 0.6, 2.0, 8.2], lihat: [x * 0.8, 1.2, 0], fov: 40 }} />
        <Cahaya />
        <RuangTamu />
        <Anak3D {...BABANG} pos={[x - 0.35, 0, 0.6]} rotY={0.9} lompat={langkah} tanganBeda={[0.25 + Math.sin(t * 9) * 0.2, 0.25 - Math.sin(t * 9) * 0.2]} />
        <Anak3D {...DEDEK} pos={[x + 0.35, 0, 0.6]} rotY={0.9} lompat={langkah} tanganBeda={[0.25 + Math.sin(t * 9) * 0.2, 0.25 - Math.sin(t * 9) * 0.2]} />
      </Kanvas>
    );
  }
  if (fase === 2) {
    // makan berdua, gerakan tangannya sama persis
    const suap = Math.max(0, Math.sin(t * 7));
    return (
      <Kanvas>
        <Kamera k={{ pos: [0, 2.3, 5.6], lihat: [0, 1.4, 0], fov: 40 }} />
        <Cahaya />
        <RuangTamu />
        <group position={[0, 0, 0.9]}>
          <Mejakecil />
        </group>
        <Anak3D {...BABANG} pos={[-0.5, 0, 0]} ekspresi={suap > 0.7 ? "kaget" : "senyum"} tanganBeda={[0.1, 0.25 + suap * 0.6]} />
        <Anak3D {...DEDEK} pos={[0.5, 0, 0]} ekspresi={suap > 0.7 ? "kaget" : "senyum"} tanganBeda={[0.1, 0.25 + suap * 0.6]} />
      </Kanvas>
    );
  }
  // dimarahin juga berdua: nunduknya barengan
  const goyang = Math.sin(t * 20);
  return (
    <Kanvas>
      <Kamera k={{ pos: [0.5, 2.6, 8.8], lihat: [0.1, 1.2, 0.6], fov: 40 }} />
      <Cahaya />
      <RuangTamu />
      <Anak3D {...BABANG} pos={[-0.42, 0, 0.2]} ekspresi="nunduk" nunduk={0.95} />
      <Anak3D {...DEDEK} pos={[0.42, 0, 0.2]} ekspresi="nunduk" nunduk={0.95} />
      <group position={[1.35, 0, 1.9]} rotation={[0, Math.PI + 0.45, 0]}>
        <Anak3D {...MAMA} tanganBeda={[0.55 + 0.25 * goyang, 0.75 - 0.25 * goyang]} />
      </group>
    </Kanvas>
  );
};

/** 6. "Seru kan punya adik empat?" lalu BEKU + luntur (titik balik) */
const AdeganSeru: React.FC = () => {
  const fr = useCurrentFrame();
  const tAsli = fr / FPS + V(26.8);
  const beku = tAsli >= BALIK;
  const t = beku ? BALIK : tAsli;
  const luntur = interpolate(tAsli, [BALIK, BALIK + 1.3], [0, 1], { ...clamp, easing: Easing.inOut(Easing.quad) });
  const maju = interpolate(tAsli, [BALIK + 0.2, V(30.44)], [0, 1], { ...clamp, easing: Easing.inOut(Easing.quad) });
  return (
    <AbsoluteFill style={{ filter: `saturate(${1 - luntur * 0.6}) brightness(${1 - luntur * 0.08})` }}>
      <Kanvas>
        <Kamera k={{ pos: lerp3([0.3, 2.2, 10.6], [-0.9, 2.0, 8.6], maju), lihat: lerp3([0.3, 1.4, 0], [-1.0, 1.5, 0], maju), fov: 42 }} />
        <Cahaya hangat={1 - luntur * 0.2} />
        <RuangTamu />
        {ADIK.map((a, i) => {
          const l = Math.max(0, Math.sin(t * 9 + i * 1.5)) * 0.35;
          return <Anak3D key={i} {...a} pos={[a.x + 0.55, 0, -0.1]} ekspresi="kaget" lompat={l} tanganNaik={l * 2.6} rotY={-0.1} />;
        })}
        <Anak3D {...GUA} pos={[-1.2, 0, 1.2]} ekspresi={beku ? "datar" : "senyum"} rotY={0.25} />
      </Kanvas>
    </AbsoluteFill>
  );
};

/** 7. "Tapi jujur... gua nggak ngerasa deket sama satu pun dari mereka." Kamera mundur, ternyata ada jarak lebar */
const AdeganJarak: React.FC = () => {
  const fr = useCurrentFrame();
  const t = fr / FPS + V(30.44);
  const p = interpolate(t, [V(30.44), V(33.6)], [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) });
  return (
    <Kanvas bg="#E4DED5" style={REDUP}>
      <Kamera k={{ pos: lerp3([-2.3, 2.0, 5.2], [0, 3.4, 13.6], p), lihat: lerp3([-2.5, 1.6, 0], [0, 1.1, 0], p), fov: lerp3([36, 0, 0], [46, 0, 0], p)[0] }} />
      <Cahaya hangat={0.8} />
      <RuangTamu />
      <Anak3D {...GUA} pos={[-2.5, 0, 0.6]} ekspresi="datar" rotY={0.35} lirikKe={0.6} />
      {ADIK.map((a, i) => (
        <Anak3D key={i} {...a} pos={[0.5 + i * 0.55, 0, -0.6 + (i % 2) * 0.2]} ekspresi="datar" rotY={-0.35} nunduk={0.2} />
      ))}
    </Kanvas>
  );
};

/** 8. "Mereka jaga jarak sama gua. Segan. Sungkan." Dari balik bahu gua */
const AdeganSegan: React.FC = () => {
  const fr = useCurrentFrame();
  const t = fr / FPS + V(34.76);
  const angguk = (at: number) => (t > at && t < at + 0.5 ? Math.sin(((t - at) / 0.5) * Math.PI) * 0.7 : 0);
  const mundurKembar = interpolate(t, [V(37.28), V(37.7)], [0, 0.45], { ...clamp, easing: Easing.out(Easing.quad) });
  return (
    <Kanvas bg="#E4DED5" style={REDUP}>
      <Kamera k={{ pos: lerp3([-3.4, 2.7, 6.4], [-3.1, 2.6, 5.8], interpolate(t, [V(34.76), V(37.9)], [0, 1], clamp)), lihat: [0.5, 1.4, -1.2], fov: 40 }} />
      <Cahaya hangat={0.8} />
      <RuangTamu />
      {/* gua dari belakang, di depan kiri */}
      <Anak3D {...GUA} pos={[-2.2, 0, 2.3]} rotY={Math.PI - 0.6} />
      {ADIK.map((a, i) => {
        const kembar = i >= 2;
        const nod = i < 2 ? angguk(V(36.45) + i * 0.08) : angguk(V(37.28));
        return (
          <Anak3D key={i} {...a} pos={[-0.4 + i * 0.75, 0, -1.2 - (kembar ? mundurKembar : 0)]} rotY={-0.45} ekspresi="datar" nunduk={0.25 + nod} lirikKe={-0.5} />
        );
      })}
    </Kanvas>
  );
};

/** 9. "Dan gua juga jarang ngobrol sama mereka." Gua sendiri, nunduk */
const AdeganJarang: React.FC = () => {
  const fr = useCurrentFrame();
  const t = fr / FPS;
  return (
    <Kanvas bg="#E4DED5" style={REDUP}>
      <Kamera k={{ pos: lerp3([-0.6, 2.0, 4.8], [-0.4, 1.95, 4.0], Math.min(1, t / 2)), lihat: [-0.6, 1.65, 0], fov: 38 }} />
      <Cahaya hangat={0.75} />
      <RuangTamu />
      <Anak3D {...GUA} pos={[-0.6, 0, 0.4]} ekspresi="datar" nunduk={0.45} rotY={0.3} lirikKe={-0.5} />
      {ADIK.map((a, i) => (
        <Anak3D key={i} {...a} pos={[2.6 + i * 0.6, 0, -2.4]} ekspresi="senyum" rotY={-0.6} />
      ))}
    </Kanvas>
  );
};

/** 10. "Apalagi pas gua kuliah di luar kota." Bus ninggalin rumah */
const AdeganBus: React.FC = () => {
  const fr = useCurrentFrame();
  const t = fr / FPS;
  const x = interpolate(t, [0, 2.2], [1.5, -7.5], { ...clamp, easing: Easing.in(Easing.quad) });
  return (
    <AbsoluteFill>
      <Kanvas bg="#C9D6E2" style={REDUP}>
        <Kamera k={{ pos: [3.6, 2.6, 14.0], lihat: [0, 1.7, 1.5], fov: 40 }} />
        <Cahaya hangat={0.85} />
        <RumahBoneka buka={0} />
        <Rata geo={G.bidang} warna="#8C8A86" pos={[0, 0.0, 3.6]} rot={[-Math.PI / 2, 0, 0]} skala={[40, 2.2, 1]} />
        {[...Array(10)].map((_, i) => (
          <Rata key={i} geo={G.bidang} warna="#F2F0EA" pos={[-14 + i * 3, 0.005, 3.6]} rot={[-Math.PI / 2, 0, 0]} skala={[1.2, 0.12, 1]} />
        ))}
        <Bus x={x} />
      </Kanvas>
      <Sequence from={10} layout="none">
        <PenandaWaktu teks="masa kuliah" />
      </Sequence>
    </AbsoluteFill>
  );
};

/** 11. "Pulang cuma pas libur semester." Kalender, bulan dicoret */
const AdeganKalender: React.FC = () => (
  <AbsoluteFill>
    <Kanvas style={{ filter: "blur(14px) saturate(0.55)", transform: "scale(1.08)" }} bg="#C9D6E2">
      <Kamera k={{ pos: [3.6, 2.6, 14.0], lihat: [0, 1.7, 1.5], fov: 40 }} />
      <Cahaya hangat={0.85} />
      <RumahBoneka buka={0} />
    </Kanvas>
    <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 42%, rgba(0,0,0,0) 30%, rgba(30,20,10,.45) 100%)" }} />
    <Kalender />
  </AbsoluteFill>
);

/** 12. "Gua abangnya." Narator natap foto 4 adik */
const AdeganNarator: React.FC = () => {
  const fr = useCurrentFrame();
  const t = fr / FPS;
  return (
    <AbsoluteFill>
      <Kanvas bg="#E9D2AE" style={{ filter: "saturate(0.75)" }}>
        <Kamera k={{ pos: lerp3([0.5, 2.1, 5.4], [0.3, 2.05, 4.7], Math.min(1, t / 1.3)), lihat: [0, 1.7, 0], fov: 36 }} />
        <Cahaya hangat={0.95} />
        <RuangTamu />
        <group position={[0, 0, 0.6]}>
          <Anak3D {...NARATOR} ekspresi="datar" nunduk={0.55} lirikKe={0} tanganBeda={[0.45, 0.45]} />
          <group position={[0, 1.2, 0.75]} rotation={[-0.5, 0, 0]}>
            <FotoAdik />
          </group>
        </group>
      </Kanvas>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 38%, rgba(255,200,120,.18) 0%, rgba(0,0,0,0) 45%, rgba(40,25,10,.5) 100%)" }} />
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------------ KOMPOSISI
export const Ep03: React.FC<{ musik: boolean }> = ({ musik }) => {
  const AKHIR = EP03_FRAMES / FPS;
  return (
    <AbsoluteFill style={{ backgroundColor: "#F1E3CB" }}>
      <Adegan dari={0} sampai={POT1}><AdeganKartuBuka /></Adegan>
      <Adegan dari={POT1} sampai={POT1 + 1}><KartuJudul part={3} /></Adegan>
      <Adegan dari={V(POT1)} sampai={V(7.7)}><AdeganAdikKedua /></Adegan>
      <Adegan dari={V(7.7)} sampai={V(10.4)}><AdeganMajuDepan /></Adegan>
      <Adegan dari={V(10.4)} sampai={V(19.5)}><AdeganAdikKetiga /></Adegan>
      <Adegan dari={V(19.5)} sampai={V(26.7)}><AdeganKembar /></Adegan>
      <Adegan dari={V(26.7)} sampai={V(30.44)}><AdeganSeru /></Adegan>
      <Adegan dari={V(30.44)} sampai={V(34.6)}><AdeganJarak /></Adegan>
      <Adegan dari={V(34.6)} sampai={V(38.05)}><AdeganSegan /></Adegan>
      <Adegan dari={V(38.05)} sampai={V(40.3)}><AdeganJarang /></Adegan>
      <Adegan dari={V(40.3)} sampai={V(42.55)}><AdeganBus /></Adegan>
      <Adegan dari={V(42.55)} sampai={V(44.4)}><AdeganKalender /></Adegan>
      <Adegan dari={V(44.4)} sampai={V(45.75)}><AdeganNarator /></Adegan>
      <Adegan dari={V(45.75)} sampai={AKHIR}><MejaKartu redup /></Adegan>

      {/* label nama tiap adik */}
      <Adegan dari={V(2.23)} sampai={V(10.4)}><LabelNama judul="ADIK KEDUA" sub="si petarung" warna={ADIK2.kaos} /></Adegan>
      <Adegan dari={V(10.52)} sampai={V(16.0)}><LabelNama judul="ADIK KETIGA" sub="si keras kepala" warna={ADIK3.kaos} /></Adegan>
      <Adegan dari={V(19.64)} sampai={V(22.0)}><LabelNama judul="BABANG & DEDEK" sub="si kembar" warna="#D9962A" /></Adegan>

      <Subtitle potongan={POTONGAN} kuning={kuning} />

      {/* narasi: 2 potong (kartu judul di tengah) */}
      <Sequence durationInFrames={f(POT1)} layout="none">
        <Audio src={staticFile("ep03/narasi.mp3")} trimAfter={f(POT1)} />
      </Sequence>
      <Sequence from={f(POT1 + 1)} layout="none">
        <Audio src={staticFile("ep03/narasi.mp3")} trimBefore={f(POT1)} />
      </Sequence>

      {/* efek suara: standar -40 dB (±15 dB di bawah narasi) */}
      {[0.2, 0.55, 0.9, 1.25].map((at, i) => (
        <Sfx key={`k${i}`} at={at} file="whoosh2.mp3" level={-44} />
      ))}
      <Sfx at={POT1 + 0.03} file="ding.mp3" level={-37} />
      <Sfx at={V(2.23)} file="pop.mp3" level={-42} />
      <Sfx at={V(3.45)} file="pop.mp3" level={-43} />
      <Sfx at={V(5.6)} file="bangun.wav" level={-42} />
      {[0, 0.2, 0.4, 0.6].map((d, i) => (
        <Sfx key={`w${i}`} at={V(6.65) + d} file="whoosh.mp3" level={-45} />
      ))}
      <Sfx at={V(8.9)} file="impact.wav" level={-40} potong={1.4} />
      <Sfx at={V(10.52)} file="pop.mp3" level={-42} />
      <Sfx at={V(13.25)} file="salah.mp3" level={-44} potong={1.2} />
      <Sfx at={V(17.45)} file="ting.mp3" level={-40} potong={1.6} />
      <Sfx at={V(19.64)} file="pop.mp3" level={-42} />
      <Sfx at={V(20.7)} file="pop2.mp3" level={-43} />
      <Sfx at={V(21.25)} file="pop2.mp3" level={-43} />
      <Sfx at={V(22.04)} file="langkah.mp3" level={-42} potong={1.5} />
      <Sfx at={V(25.15)} file="kalah.mp3" level={-43} />
      <Sfx at={V(26.85)} file="yeay.mp3" level={-42} potong={1.15} />
      <Sfx at={V(40.45)} file="mesin.mp3" level={-46} potong={2.1} />
      <Sfx at={V(40.6)} file="klakson.mp3" level={-45} />
      <Sfx at={V(44.45)} file="pluck.wav" level={-40} />
      <Sfx at={V(45.75) - 0.1} file="whoosh.mp3" level={-46} />

      {/* musik (versi Shorts) */}
      {musik && (
        <>
          {/* ceria pas kenalan, MATI pas titik balik (detik 28 audio) */}
          <Sequence durationInFrames={f(BALIK + 0.25)} layout="none">
            <Audio
              src={staticFile("ep03/sfx/musik-apple-pie.m4a")}
              volume={(fr) => gain("musik-apple-pie.m4a", -31) * interpolate(fr, [0, 12, f(POT1 - 0.1), f(POT1), f(POT1 + 1), f(POT1 + 1.2), f(BALIK - 0.05), f(BALIK + 0.25)], [0.4, 1, 1, 0.5, 0.5, 1, 1, 0], clamp)}
            />
          </Sequence>
          {/* sedih & emosional dari "Tapi jujur..." sampai akhir */}
          <Sequence from={f(SEDIH_MASUK)} layout="none">
            <Audio
              src={staticFile("ep03/sfx/musik-sedih.m4a")}
              volume={(fr) => gain("musik-sedih.m4a", -31) * interpolate(fr, [0, f(1.5), f(AKHIR - SEDIH_MASUK - 1.8), f(AKHIR - SEDIH_MASUK)], [0, 1, 1, 0], clamp)}
            />
          </Sequence>
        </>
      )}
    </AbsoluteFill>
  );
};
