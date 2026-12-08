// SULUNG Part 5 — "Mama". Gaya 3D kartun mainan + standar halus Ep 4 (pakai tiga/kit.tsx + tiga/efek.tsx).
// Narasi: public/ep05/narasi.mp3 (dari user, 57,7 dtk). Timing dari silencedetect (33 potong suara). Semua [USULAN] ikut dibacain.
// Waktu video = audio + 1 dtk (kartu judul setelah "...siap-siap.", audio 6,0). Jeda asli 31,64–32,76 dipakai buat beku.
import React from "react";
import { AbsoluteFill, Audio, Easing, interpolate, Sequence, staticFile } from "remotion";
import { Anak3D } from "../tiga/Anak3D";
import { hash, Motor } from "../tiga/Bengkel";
import {
  bahanGedung, Butiran, Debu, FotoLama, Gelembung, Halus, halus, JamDinding, KalimatTangan, LabelNama, Langit, LANGIT_SENJA, LANGIT_SORE,
  Malam, Omelan, Sinar, useT, Vignette, type BarisTangan,
} from "../tiga/efek";
import { AYAH, Cahaya, clamp, f, FPS, type Frasa, Kam, Kamera, Kanvas, KartuJudul, KECIL, lerp3, MAMA, NARATOR, PenandaWaktu, Subtitle, buatPotongan, buatSuara, type V3 } from "../tiga/kit";
import { RuangTamu, RumahBoneka } from "../tiga/Ruangan";
import { G, Rata, Toon } from "../tiga/toon";

export const EP05_FPS = FPS;
export const EP05_FRAMES = 1800; // 60 detik

const POT1 = 6.0; // abis "...siap-siap." -> kartu judul 1 dtk
const V = (a: number) => (a < POT1 ? a : a + 1);

// ------------------------------------------------------------------ SUARA (narasi rata-rata -26.1 dB)
const { gain, Sfx } = buatSuara("ep05/sfx", {
  "boing.mp3": -18.8, "buzzer.mp3": -9.5, "detak.wav": -31.6, "ding.mp3": -26.2, "flashback.mp3": -20.6, "kalah.mp3": -16.0, "kilau.mp3": -26.1,
  "kota.wav": -15.7, "krik.mp3": -26.0, "motor.mp3": -15.7, "musik-hangat.m4a": -17.4, "musik-lucu.mp3": -11.9, "piano1.wav": -19.2,
  "piano2.wav": -14.4, "piano3.wav": -16.0, "pluck.wav": -22.4, "pop.mp3": -21.0, "tik-akhir.wav": -30.6, "whoosh.mp3": -19.1,
});

// ------------------------------------------------------------------ SUBTITLE (kalimat Mama ditulis tangan, tanpa subtitle)
const FRASA: Frasa[] = [
  ["jam sepuluh malam.", 0, 1.04],
  ["itu batas main di rumah gua.", 1.42, 2.97],
  ["lewat dikit aja...", 3.42, 4.61],
  ["siap-siap.", 5.24, 5.8],
  ["ini mama gua.", 6.28, 7.14],
  ["keras...", 7.48, 8.14],
  ["tapi lembut.", 8.48, 9.12],
  ["dan protektifnya, nggak ada lawan.", 9.42, 11.64],
  ["mau main malam?", 11.89, 12.56],
  ["nggak boleh.", 12.85, 13.52],
  ["mau beli sesuatu?", 13.81, 14.59],
  ["nanti dulu.", 14.92, 15.56],
  ["suara yang paling nempel di kepala gua sampai sekarang?", 16.43, 18.76],
  ["suara mama marahin adik-adik gua.", 19.0, 20.98],
  ["lucunya... gua juga ikut kena.", 21.28, 23.3],
  ["dulu kita kesel.", 24.31, 25.36],
  ["kita cuma pengin kayak anak-anak lain.", 25.63, 27.39],
  ["bebas main kapan aja. bebas seneng-seneng.", 27.63, 30.18],
  ["namanya juga remaja.", 30.45, 31.64],
  ["terus mama pernah bilang satu kalimat.", 32.76, 34.92],
  ["ternyata...", 40.6, 41.33],
  ["mama bukan ngelarang kita seneng.", 41.62, 43.02],
  ["mama ngajarin kita hemat.", 43.4, 44.7],
  ["dan ngejagain kita...", 45.03, 46.26],
  ["dari dunia yang dulu pernah keras sama dia.", 46.46, 48.72],
  ["sekarang gua di jakarta.", 49.2, 50.39],
  ["nggak ada yang ngelarang gua pulang jam berapa pun.", 50.71, 52.73],
  ["dan anehnya...", 53.05, 53.99],
  ["gua malah kangen dilarang.", 54.2, 55.62],
  ["...dan gua belum selesai cerita.", 56.02, 57.45],
];
const POTONGAN = buatPotongan(FRASA, V);
const kuning = (t: string) => ["SEPULUH", "NGGAK BOLEH.", "NANTI DULU.", "IKUT KENA.", "HEMAT.", "DILARANG."].some((k) => t.includes(k));

const KALIMAT_MAMA: BarisTangan[] = [
  { teks: "Kata Mama:", a0: 32.76, a1: 33.6 },
  { teks: "“Mama nggak mau kalian ngerasain kejamnya dunia...", a0: 35.36, a1: 38.16, besar: true },
  { teks: "kayak Mama dan Ayah kalian dulu.”", a0: 38.48, a1: 40.16, besar: true },
];

/** remaja: skala pemeran KECIL dibanding Mama */
const RJ = 0.88;
const remaja = (i: number) => ({ ...KECIL[i], tinggi: (KECIL[i].tinggi ?? 1) * RJ });
const JAM_POS: V3 = [-0.2, 3.35, -3.04];

/** pintu di dinding belakang ruang tamu (`buka` = keliatan luar malam) */
const Pintu: React.FC<{ buka?: boolean }> = ({ buka }) => (
  <group position={[-0.2, 0, -3.06]}>
    <Toon geo={G.kotak} warna="#6E4429" pos={[0, 1.2, 0]} skala={[1.3, 2.45, 0.08]} garis={0.02} />
    {buka ? (
      <>
        <Rata geo={G.bidang} warna="#1A2540" pos={[0, 1.15, 0.05]} skala={[1.1, 2.25, 1]} />
        {[[-0.3, 1.9], [0.25, 1.6], [0.1, 2.05]].map(([x, y], i) => (
          <Rata key={i} geo={G.lingkaran} warna="#F4ECDD" pos={[x, y, 0.06]} skala={0.04} />
        ))}
      </>
    ) : (
      <>
        <Toon geo={G.kotak} warna="#9B6B45" pos={[0, 1.15, 0.03]} skala={[1.1, 2.25, 0.06]} garis={0.02} />
        <Toon geo={G.bola} warna="#E3B23C" pos={[0.4, 1.1, 0.1]} skala={0.09} garis={0.08} />
      </>
    )}
  </group>
);
/** tutup jendela biar keliatan malam */
const JendelaMalam: React.FC = () => <Rata geo={G.bidang} warna="#22304F" pos={[-2.6, 2.7, -2.99]} skala={[1.7, 1.4, 1]} />;
/** sapu */
const Sapu: React.FC<{ pos: V3; rot?: number }> = ({ pos, rot = 0.15 }) => (
  <group position={pos} rotation={[0, 0, rot]}>
    <Toon geo={G.tabung} warna="#C99A6B" pos={[0, 0.75, 0]} skala={[0.06, 1.5, 0.06]} garis={0.1} />
    <Toon geo={G.kotakTumpul} warna="#D9B26A" pos={[0, 0.08, 0]} skala={[0.42, 0.22, 0.14]} garis={0.05} />
  </group>
);

// ------------------------------------------------------------------ ADEGAN
/** 1. Hook: jam dinding hampir jam 10, lima cowok jinjit ke pintu, Mama nongol di belakang */
const AdeganJamSepuluh: React.FC = () => {
  const T = useT();
  const turun = halus(1.1, 3.0, T);
  const k: Kam = {
    pos: lerp3([-0.2, 3.3, -1.25], [0.5, 2.4, 6.6], turun),
    lihat: lerp3([-0.2, 3.32, -3.04], [0.3, 1.35, -1.0], turun),
    fov: 36 + turun * 4,
  };
  const menit = interpolate(T, [0, 3.0, 5.24], [591, 598, 600], clamp);
  const jinjit = interpolate(T, [0.8, 4.6], [0, 1], clamp);
  const mamaMuncul = halus(3.42, 3.9, T, Easing.out(Easing.back(1.6)));
  const kaget = T >= 5.24;
  const balik = halus(5.24, 5.55, T, Easing.out(Easing.quad));
  return (
    <AbsoluteFill>
      <Kanvas bg="#1A2238">
        <Kamera k={k} goyang={kaget && T < 5.5 ? 0.8 : 0} />
        <Cahaya hangat={0.65} />
        <RuangTamu />
        <JendelaMalam />
        <Pintu />
        <JamDinding pos={JAM_POS} menit={menit} skala={0.9} />
        {KECIL.map((_, i) => {
          const a = remaja(i);
          const x = -1.3 + i * 0.6;
          const z = 1.6 - jinjit * 2.3 + (i % 2) * 0.25;
          const langkah = !kaget ? Math.abs(Math.sin(T * 7 + i)) * 0.06 : 0;
          return (
            <Anak3D key={i} {...a} pos={[x, 0, z]} rotY={Math.PI - balik * (Math.PI - 0.9)} lompat={kaget ? Math.max(0, 0.25 - (T - 5.24) * 0.8) : langkah} ekspresi={kaget ? "kaget" : "lirik"} lirikKe={0.6} tanganBeda={kaget ? [0.7, 0.7] : [0.12, 0.12]} />
          );
        })}
        <group position={[1.1, 0, 1.9]} rotation={[0, -1.95, 0]} scale={mamaMuncul}>
          <Anak3D {...MAMA} ekspresi="lirik" lirikKe={0.4} tanganBeda={[0.22, 0.22]} />
        </group>
        <pointLight position={[1.6, 3.0, 2.4]} intensity={6 * mamaMuncul} distance={6} decay={1.5} color="#FFC27A" />
      </Kanvas>
      <Malam kuat={0.85} />
      <Vignette kuat={0.6} warna="5,10,30" />
    </AbsoluteFill>
  );
};

/** 2. "Ini Mama gua. Keras... tapi lembut. Dan protektifnya, nggak ada lawan." */
const AdeganKenalMama: React.FC = () => {
  const T = useT();
  const keras = T >= V(7.48) && T < V(8.48);
  const lembut = T >= V(8.48);
  const lindung = halus(V(9.42), V(10.1), T, Easing.out(Easing.back(1.4)));
  const mundur = halus(V(9.3), V(11.6), T);
  const k: Kam = { pos: lerp3([0.3, 2.1, 5.2], [0.2, 2.25, 8.4], mundur), lihat: lerp3([0, 1.75, 0.6], [0, 1.4, 0.4], mundur), fov: 36 };
  return (
    <AbsoluteFill>
      <Kanvas>
        <Kamera k={k} />
        <Cahaya hangat={1.02} />
        <RuangTamu />
        <Anak3D {...MAMA} pos={[0, 0, 0.7]} rotY={Math.sin(T * 0.8) * 0.06} ekspresi={keras ? "lirik" : "senyum"} lirikKe={keras ? -0.4 : 0} tanganBeda={lindung > 0 ? [0.55 * lindung, 0.55 * lindung] : keras ? [0.28, 0.28] : [0.1, 0.05]} />
        {lindung <= 0 && <Sapu pos={[0.62, 0, 0.95]} />}
        {lindung > 0 &&
          KECIL.map((_, i) => {
            const a = { ...KECIL[i], tinggi: (KECIL[i].tinggi ?? 1) * 0.74 };
            return (
              <group key={i} position={[-1.0 + i * 0.5, 0, -0.5 + (i % 2) * 0.15]} scale={lindung}>
                <Anak3D {...a} ekspresi="senyum" lirikKe={0.2} />
              </group>
            );
          })}
        {lindung > 0 && (
          <mesh position={[0, 1.4, 0.95]}>
            <torusGeometry args={[1.75 * lindung, 0.04, 8, 64]} />
            <meshBasicMaterial color="#FFD27A" transparent opacity={0.7} toneMapped={false} />
          </mesh>
        )}
      </Kanvas>
      {lembut && !lindung && <Debu n={18} warna="255,200,210" />}
      <Sinar kuat={0.14} />
      <Vignette kuat={0.3} />
    </AbsoluteFill>
  );
};

/** 3. Larangan: "Mau main malam? Nggak boleh. Mau beli sesuatu? Nanti dulu." */
const AdeganLarangan: React.FC = () => {
  const T = useT();
  const kedua = T >= V(13.7);
  const geleng = (at: number) => (T > at && T < at + 0.7 ? Math.sin((T - at) * 18) * 0.25 * (1 - (T - at) / 0.7) : 0);
  const stop = halus(V(14.85), V(15.05), T, Easing.out(Easing.back(2)));
  if (!kedua) {
    return (
      <AbsoluteFill>
        <Kanvas bg="#1A2238">
          <Kamera k={{ pos: lerp3([0.2, 2.2, 7.6], [0.2, 2.1, 7.0], halus(V(11.75) - 0.3, V(13.7), T, Easing.linear)), lihat: [0.1, 1.45, 0], fov: 38 }} />
          <Cahaya hangat={0.75} />
          <RuangTamu />
          <JendelaMalam />
          <Pintu />
          <JamDinding pos={JAM_POS} menit={600} skala={0.9} />
          <Anak3D {...remaja(0)} pos={[-0.85, 0, 0.5]} rotY={0.4} ekspresi="senyum" tanganBeda={[0.55, 0.05]} lirikKe={0.6} />
          <Anak3D {...MAMA} pos={[0.95, 0, 0.4]} rotY={-0.5 + geleng(V(12.85))} ekspresi="datar" lirikKe={-0.5} tanganBeda={[0.25, 0.25]} />
        </Kanvas>
        <Malam kuat={0.5} />
        <Vignette kuat={0.4} warna="5,10,30" />
        {T >= V(12.85) && (
          <Sequence from={f(V(12.85) - V(11.75) + 0.3)} layout="none">
            <Gelembung teks="NGGAK." x={540} y={520} />
          </Sequence>
        )}
      </AbsoluteFill>
    );
  }
  return (
    <AbsoluteFill>
      <Kanvas>
        <Kamera k={{ pos: lerp3([-0.1, 2.2, 7.6], [0.0, 2.1, 7.0], halus(V(13.7), V(16.3), T, Easing.linear)), lihat: [0.1, 1.45, 0], fov: 38 }} />
        <Cahaya hangat={1.0} />
        <RuangTamu />
        <group position={[-0.85, 0, 0.5]} rotation={[0, 0.45, 0]}>
          <Anak3D {...remaja(2)} ekspresi="senyum" tanganDepan={[0.7, 0.7]} lirikKe={0.6} />
          <group scale={remaja(2).tinggi}>
            <Toon geo={G.kotakTumpul} warna="#3E6E8C" pos={[0, 1.18, 0.55]} skala={[0.42, 0.3, 0.22]} garis={0.05} />
            <Rata geo={G.kotak} warna="#F2B544" pos={[0, 1.18, 0.67]} skala={[0.2, 0.06, 0.01]} />
          </group>
        </group>
        {[0, 1].map((i) => {
          const s = Math.max(0, Math.sin(T * 6 + i * 2)) * 0.14;
          return (
            <group key={i} position={[-0.75 + i * 0.5, 2.05 + i * 0.12, 1.2]} rotation={[0, 0, Math.PI / 4]}>
              <Rata geo={G.kotak} warna="#FFE27A" skala={[s * 2.4, s * 0.4, 0.01]} />
              <Rata geo={G.kotak} warna="#FFE27A" skala={[s * 0.4, s * 2.4, 0.01]} />
            </group>
          );
        })}
        <Anak3D {...MAMA} pos={[0.95, 0, 0.4]} rotY={-0.5} ekspresi={stop > 0 ? "datar" : "senyum"} lirikKe={-0.5} tanganBeda={[0.15, 0.15 + stop * 0.75]} />
      </Kanvas>
      <Vignette kuat={0.3} />
      {T >= V(14.92) && (
        <Sequence from={f(V(14.92) - V(13.7))} layout="none">
          <Gelembung teks="NANTI DULU." x={540} y={520} warna="#E08A2E" rot={3} />
        </Sequence>
      )}
    </AbsoluteFill>
  );
};

/** 4. "Suara Mama marahin adik-adik gua. Lucunya... gua juga ikut kena." */
const AdeganOmel: React.FC = () => {
  const T = useT();
  const goyang = Math.sin(T * 20);
  const ungkap = halus(V(21.1), V(22.3), T);
  const kena = T >= V(21.6);
  const k: Kam = { pos: lerp3([1.3, 2.4, 7.6], [0.2, 2.5, 9.0], ungkap), lihat: lerp3([1.1, 1.4, 0.4], [0.3, 1.3, 0.3], ungkap), fov: 38 };
  return (
    <AbsoluteFill>
      <Kanvas>
        <Kamera k={k} />
        <Cahaya hangat={1.0} />
        <RuangTamu />
        {[1, 2, 3, 4].map((i) => {
          const a = remaja(i);
          return <Anak3D key={i} {...a} pos={[-0.2 + (i - 1) * 0.62, 0, 0.1 + (i % 2) * 0.15]} rotY={0.3} ekspresi="nunduk" nunduk={0.9} />;
        })}
        <Anak3D {...remaja(0)} pos={[-1.75, 0, 0.6]} rotY={0.45} ekspresi={kena ? "nunduk" : "senyum"} nunduk={kena ? 0.9 : 0} lirikKe={0.8} />
        <group position={[2.15, 0, 1.4]} rotation={[0, -0.95, 0]}>
          <Anak3D {...MAMA} ekspresi="kaget" tanganBeda={[0.55 + 0.3 * goyang, 0.75 - 0.3 * goyang]} />
        </group>
      </Kanvas>
      <Vignette kuat={0.3} />
      {T >= V(19.0) && (
        <Sequence from={f(V(19.0) - V(16.3) + 0.3)} layout="none">
          <Omelan x={430} y={240} skala={0.85} />
        </Sequence>
      )}
    </AbsoluteFill>
  );
};

/** 5. "Dulu kita kesel... Bebas main kapan aja. Namanya juga remaja." Lima cowok bete di depan rumah, anak lain lewat bebas */
const AdeganKesel: React.FC = () => {
  const T = useT();
  const mx = interpolate(T, [V(25.5), V(29.3)], [-9, 9], clamp);
  const lari = interpolate(T, [V(27.6), V(30.4)], [8, -8], clamp);
  const dekat = halus(V(30.2), V(31.6), T);
  const k: Kam = { pos: lerp3([0.2, 2.9, 12.8], [-1.2, 1.85, 5.6], dekat), lihat: lerp3([0.2, 1.3, 2.9], [-1.3, 1.5, 1.6], dekat), fov: 40 };
  return (
    <AbsoluteFill>
      <Kanvas bg="#F4B97A">
        <Kamera k={k} />
        <Cahaya hangat={1.02} />
        <directionalLight position={[-8, 2.5, 6]} intensity={0.8} color="#FFB86B" />
        <Langit stops={LANGIT_SORE} pos={[0, 6, -40]} skala={[120, 50]} />
        <RumahBoneka buka={0} />
        <Rata geo={G.bidang} warna="#8C8A86" pos={[0, 0.0, 4.4]} rot={[-Math.PI / 2, 0, 0]} skala={[60, 2.4, 1]} />
        {KECIL.map((_, i) => (
          <Anak3D key={i} {...remaja(i)} pos={[-1.3 + i * 0.6, 0, 1.75]} rotY={0.1} ekspresi="datar" nunduk={i === 0 && dekat > 0.5 ? 0.5 : 0.25} lirikKe={0.9} />
        ))}
        {/* anak lain naik motor, ketawa */}
        <group position={[mx, 0, 4.4]}>
          <Motor getar={Math.sin(T * 90) * 0.01} warna="#C0503E" />
          <Anak3D kaos="#8E6CC0" rambut="jabrik" tinggi={0.72} pos={[-0.15, 0.48, 0]} rotY={Math.PI / 2} ekspresi="kaget" tanganDepan={[0.6, 0.6]} />
          <Anak3D kaos="#4FA36B" rambut="cepak" tinggi={0.7} pos={[-0.62, 0.48, 0]} rotY={Math.PI / 2} ekspresi="kaget" tanganNaik={0.8} />
        </group>
        {/* anak lain lari-lari main */}
        {[0, 1, 2].map((i) => (
          <Anak3D key={i} kaos={["#E9A23B", "#5BA4C9", "#E06C8C"][i]} rambut={(["mangkok", "cepak", "jabrik"] as const)[i]} tinggi={0.68} pos={[lari + i * 0.7, 0, 5.2 + (i % 2) * 0.3]} rotY={-Math.PI / 2} lompat={Math.abs(Math.sin(T * 10 + i)) * 0.25} ekspresi="kaget" tanganNaik={0.7} />
        ))}
      </Kanvas>
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(255,170,90,.2) 0%, rgba(120,60,30,.15) 100%)", mixBlendMode: "multiply" }} />
      <Sinar warna="255,190,120" kuat={0.16} sudut={35} />
      <Vignette kuat={0.35} />
    </AbsoluteFill>
  );
};

/** 6. Beku. "Terus Mama pernah bilang satu kalimat." Mama sendirian di jendela, malam */
const AdeganMamaDiam: React.FC = () => {
  const T = useT();
  const p = halus(V(31.7) - 0.4, V(35.2), T, Easing.inOut(Easing.quad));
  return (
    <AbsoluteFill>
      <Kanvas bg="#1A2238">
        <Kamera k={{ pos: lerp3([2.1, 2.35, 4.6], [1.6, 2.25, 3.8], p), lihat: [-1.8, 1.65, -1.6], fov: 36 }} />
        <Cahaya hangat={0.6} />
        <RuangTamu />
        <JendelaMalam />
        <Anak3D {...MAMA} pos={[-2.1, 0, -1.7]} rotY={Math.PI - 0.35} ekspresi="datar" nunduk={0.1} />
        <pointLight position={[0.5, 3.3, 0]} intensity={4} distance={6} decay={1.5} color="#FFC27A" />
      </Kanvas>
      <Malam kuat={0.65} />
      <Vignette kuat={0.6} warna="5,10,30" />
    </AbsoluteFill>
  );
};

/** 7. Kalimat Mama, ditulis tangan. Close-up Mama, cahaya hangat */
const AdeganKutipan: React.FC = () => {
  const T = useT();
  const p = halus(V(35.2) - 0.5, V(40.4), T, Easing.inOut(Easing.quad));
  return (
    <AbsoluteFill>
      <Kanvas bg="#E9C89A">
        <Kamera k={{ pos: lerp3([0.9, 2.25, 5.0], [0.6, 2.2, 4.1], p), lihat: [0.1, 2.35, 0.6], fov: 36 }} />
        <Cahaya hangat={0.95} />
        <directionalLight position={[-6, 2.5, 5]} intensity={0.9} color="#FFA860" />
        <RuangTamu />
        <Anak3D {...MAMA} pos={[0, 0, 0.6]} rotY={0.25} ekspresi="senyum" nunduk={0.12} lirikKe={0.3} />
      </Kanvas>
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(60,30,10,.55) 0%, rgba(60,30,10,.1) 45%, rgba(0,0,0,0) 60%)" }} />
      <Sinar warna="255,190,120" kuat={0.2} sudut={30} />
      <Debu n={20} />
      <Vignette kuat={0.45} />
    </AbsoluteFill>
  );
};

/** 8. "Ternyata... Mama bukan ngelarang kita seneng." Malam, Mama jaga di pintu, anak-anak main di dalam */
const AdeganJaga: React.FC = () => {
  const T = useT();
  const p = halus(V(40.4) - 0.4, V(43.2), T, Easing.inOut(Easing.quad));
  return (
    <AbsoluteFill>
      <Kanvas bg="#1A2238">
        <Kamera k={{ pos: lerp3([0.6, 3.2, 7.8], [0.4, 3.0, 6.9], p), lihat: [0, 1.3, -1.3], fov: 40 }} />
        <Cahaya hangat={0.9} />
        <RuangTamu />
        <JendelaMalam />
        <Pintu buka />
        <JamDinding pos={JAM_POS} menit={600} skala={0.9} />
        <Anak3D {...MAMA} pos={[-0.2, 0, -2.45]} rotY={Math.PI} />
        {KECIL.map((_, i) => {
          const a = remaja(i);
          const l = Math.max(0, Math.sin(T * 7 + i * 1.4)) * 0.3;
          return <Anak3D key={i} {...a} pos={[-1.5 + i * 0.75, 0, 0.9 + (i % 2) * 0.3]} rotY={(i - 2) * -0.25} ekspresi="kaget" lompat={l} tanganNaik={l * 2.4} />;
        })}
        <Glow3 />
      </Kanvas>
      <Debu n={16} />
      <Vignette kuat={0.35} />
    </AbsoluteFill>
  );
};
const Glow3: React.FC = () => <pointLight position={[0, 3.7, 0]} intensity={5} distance={7} decay={1.5} color="#FFC27A" />;

/** 9. "Mama ngajarin kita hemat." Mama masukin koin ke celengan */
const KOIN = [V(43.45), V(43.85), V(44.25)];
const AdeganHemat: React.FC = () => {
  const T = useT();
  return (
    <AbsoluteFill>
      <Kanvas>
        <Kamera k={{ pos: lerp3([1.0, 2.1, 4.7], [0.8, 2.0, 4.1], halus(V(43.2), V(44.9), T, Easing.linear)), lihat: [0.0, 1.5, 0.4], fov: 38 }} />
        <Cahaya hangat={1.0} />
        <RuangTamu />
        <Toon geo={G.kotakTumpul} warna="#B9774A" pos={[0, 0.85, 0.8]} skala={[1.8, 0.12, 0.9]} />
        {[-0.8, 0.8].map((x) => (
          <Toon key={x} geo={G.kotak} warna="#8B5A3C" pos={[x, 0.4, 0.8]} skala={[0.1, 0.8, 0.7]} />
        ))}
        <Anak3D {...MAMA} pos={[0.1, 0, 0]} ekspresi="senyum" nunduk={0.35} tanganDepan={[0.35, 0.62]} lirikKe={-0.2} />
        {/* celengan kaca */}
        <mesh position={[-0.3, 1.18, 0.95]}>
          <cylinderGeometry args={[0.2, 0.2, 0.5, 32]} />
          <meshBasicMaterial color="#CFE7F2" transparent opacity={0.45} depthWrite={false} />
        </mesh>
        {[...Array(5 + KOIN.filter((k) => T > k + 0.25).length)].map((_, i) => (
          <Toon key={i} geo={G.tabung} warna="#E9B53A" pos={[-0.3 + (hash(i) - 0.5) * 0.12, 0.97 + i * 0.035, 0.95]} rot={[0.1 * (hash(i * 2) - 0.5), 0, 0.15 * (hash(i * 3) - 0.5)]} skala={[0.16, 0.03, 0.16]} garis={0.06} />
        ))}
        {KOIN.map((k, i) => {
          const a = T - k;
          if (a < 0 || a > 0.25) return null;
          return <Toon key={`j${i}`} geo={G.tabung} warna="#F2C14E" pos={[-0.3, 1.55 - a * 2.4, 0.95]} rot={[Math.PI / 2, a * 10, 0]} skala={[0.16, 0.03, 0.16]} garis={0.06} />;
        })}
      </Kanvas>
      <Vignette kuat={0.3} />
    </AbsoluteFill>
  );
};

/** 10. "Dan ngejagain kita... dari dunia yang dulu pernah keras sama dia." Kenangan: Mama dan Ayah muda jalan di hujan */
const AdeganKenangan: React.FC = () => {
  const T = useT();
  const l = T - V(44.9);
  const p = halus(V(44.9) - 0.4, V(49.0), T, Easing.inOut(Easing.quad));
  const maju = l * 0.45;
  return (
    <AbsoluteFill>
      <FotoLama>
        <Kanvas bg="#6E5C80">
          <Kamera k={{ pos: lerp3([1.8, 1.9, 7.0], [0.6, 2.6, 10.5], p), lihat: [0, 1.3, 0], fov: 38 }} />
          <Cahaya hangat={0.7} />
          <Langit stops={LANGIT_SENJA} pos={[0, 8, -40]} skala={[140, 50]} />
          <Rata geo={G.bidang} warna="#6F6A66" pos={[0, 0.0, 0]} rot={[-Math.PI / 2, 0, 0]} skala={[60, 60, 1]} />
          <Rata geo={G.bidang} warna="#57524E" pos={[0, 0.01, 0]} rot={[-Math.PI / 2, 0, 0]} skala={[60, 2.6, 1]} />
          <group position={[-1.4 + maju, 0, 0]}>
            <Anak3D {...AYAH} pos={[0.45, 0, 0]} rotY={Math.PI / 2 - 0.25} lompat={Math.abs(Math.sin(l * 7)) * 0.04} tanganDepan={[0.5, 0.5]} ekspresi="datar" />
            <Toon geo={G.kotakTumpul} warna="#B9956A" pos={[1.05, 1.15, 0.02]} skala={[0.5, 0.42, 0.42]} garis={0.04} />
            <Anak3D {...MAMA} pos={[-0.35, 0, 0.25]} rotY={Math.PI / 2 - 0.35} lompat={Math.abs(Math.sin(l * 7 + 1)) * 0.04} ekspresi="datar" nunduk={0.15} />
          </group>
        </Kanvas>
        {/* hujan coretan */}
        <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
          {[...Array(70)].map((_, i) => {
            const x = (hash(i * 1.7) * 1180 + T * 120) % 1180 - 50;
            const y = (hash(i * 2.9) * 1920 + T * 1500) % 1920;
            return <line key={i} x1={x} y1={y} x2={x - 14} y2={y + 46} stroke="#F4ECDD" strokeWidth={4} strokeLinecap="round" opacity={0.55} />;
          })}
        </svg>
      </FotoLama>
      <Vignette kuat={0.55} warna="20,10,5" />
    </AbsoluteFill>
  );
};

/** 11. Jakarta: "Nggak ada yang ngelarang gua pulang jam berapa pun. Dan anehnya... gua malah kangen dilarang." */
const AdeganKos: React.FC = () => {
  const T = useT();
  const dekat = halus(V(52.9), V(54.3), T);
  const awal = halus(V(49.0) - 0.4, V(52.9), T, Easing.linear);
  const k: Kam = {
    pos: lerp3(lerp3([1.3, 2.35, 6.0], [1.0, 2.3, 5.3], awal), [0.6, 2.1, 3.3], dekat),
    lihat: lerp3([0.2, 2.2, -1.0], [0.25, 1.98, 0.3], dekat),
    fov: 38 - dekat * 2,
  };
  return (
    <AbsoluteFill>
      <Kanvas bg="#121c30">
        <Kamera k={k} />
        <ambientLight intensity={0.35} />
        <hemisphereLight args={["#7F9CC9", "#1a2236", 0.95]} />
        <directionalLight position={[3, 5, 6]} intensity={0.5} color="#A9C4F0" />
        <Toon geo={G.kotak} warna="#7E8CA6" pos={[0, -0.05, 1]} skala={[12, 0.1, 10]} garis={0} />
        <Toon geo={G.kotak} warna="#56627C" pos={[0, 3, -1.6]} skala={[12, 6, 0.2]} garis={0} />
        <Toon geo={G.kotak} warna="#4C576F" pos={[-3.2, 3, 1]} skala={[0.2, 6, 10]} garis={0} />
        {/* jendela: kota malam */}
        <Toon geo={G.kotak} warna="#E8E2D6" pos={[-1.6, 2.4, -1.48]} skala={[1.9, 1.6, 0.06]} garis={0.02} />
        {[0, 1, 2, 3].map((i) => (
          <mesh key={i} geometry={G.bidang} material={bahanGedung(i)} position={[-2.25 + i * 0.44, 2.2 + (i % 2) * 0.12, -1.43]} scale={[0.4, 1.1 + (i % 3) * 0.2, 1]} />
        ))}
        <Rata geo={G.kotak} warna="#E8E2D6" pos={[-1.6, 2.4, -1.42]} skala={[0.05, 1.5, 0.02]} />
        <JamDinding pos={[0.9, 3.3, -1.48]} menit={23 * 60 + 40} skala={0.8} />
        {/* kasur */}
        <Toon geo={G.kotakTumpul} warna="#DDE3EC" pos={[1.9, 0.3, -0.4]} skala={[1.8, 0.4, 1.9]} />
        <Toon geo={G.kotakTumpul} warna="#F4F1EA" pos={[1.9, 0.56, -1.0]} skala={[0.9, 0.16, 0.4]} />
        <Anak3D {...NARATOR} pos={[0.2, 0, 0.3]} rotY={dekat > 0.3 ? 0.05 : 0.45} ekspresi={T >= V(54.2) ? "senyum" : "datar"} lirikKe={dekat > 0.3 ? 0 : 0.9} />
        <pointLight position={[0.3, 3.4, 0.6]} intensity={3} distance={6} decay={1.5} color="#D6E4FF" />
      </Kanvas>
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(60,90,150,.18) 0%, rgba(10,20,40,.25) 100%)", mixBlendMode: "multiply" }} />
      <Vignette kuat={0.5} warna="5,10,25" />
      <Sequence from={f(0.6)} layout="none">
        <PenandaWaktu teks="Jakarta, sekarang" />
      </Sequence>
    </AbsoluteFill>
  );
};

/** 12. Penutup: jam dinding rumah pas jam 10, detaknya berhenti (nyambung ke awal) */
const AdeganPenutup: React.FC = () => {
  const T = useT();
  const menit = interpolate(T, [V(55.85), 58.6, 58.65], [597, 599.6, 600], clamp);
  const gelap = interpolate(T, [59.2, 59.9], [0, 1], clamp);
  return (
    <AbsoluteFill>
      <Kanvas bg="#1A2238">
        <Kamera k={{ pos: lerp3([-0.2, 3.3, -0.9], [-0.2, 3.32, -1.25], halus(V(55.85), 59.5, T, Easing.linear)), lihat: [-0.2, 3.32, -3.04], fov: 36 }} />
        <Cahaya hangat={0.65} />
        <RuangTamu />
        <JamDinding pos={JAM_POS} menit={menit} skala={0.9} />
      </Kanvas>
      <Malam kuat={0.85} />
      <Vignette kuat={0.6} warna="5,10,30" />
      <AbsoluteFill style={{ background: "#000", opacity: gelap }} />
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------------ KOMPOSISI
export const Ep05: React.FC<{ musik: boolean }> = ({ musik }) => {
  const AKHIR = EP05_FRAMES / FPS;
  const HANGAT = V(35.1);
  return (
    <AbsoluteFill style={{ backgroundColor: "#000" }}>
      <Halus dari={0} sampai={POT1} masuk={0}><AdeganJamSepuluh /></Halus>
      <Halus dari={POT1} sampai={POT1 + 1} masuk={0}><KartuJudul part={5} /></Halus>
      <Halus dari={V(6.0)} sampai={V(11.75)} masuk={0.25}><AdeganKenalMama /></Halus>
      <Halus dari={V(11.75)} sampai={V(16.3)} masuk={0.3}><AdeganLarangan /></Halus>
      <Halus dari={V(16.3)} sampai={V(24.2)} masuk={0.3}><AdeganOmel /></Halus>
      <Halus dari={V(24.2)} sampai={V(31.7)} masuk={0.4}><AdeganKesel /></Halus>
      <Halus dari={V(31.7)} sampai={V(35.2)} masuk={0}><AdeganMamaDiam /></Halus>
      <Halus dari={V(35.2)} sampai={V(40.4)} masuk={0.6}><AdeganKutipan /></Halus>
      <Halus dari={V(40.4)} sampai={V(43.2)} masuk={0.4}><AdeganJaga /></Halus>
      <Halus dari={V(43.2)} sampai={V(44.9)} masuk={0.3}><AdeganHemat /></Halus>
      <Halus dari={V(44.9)} sampai={V(49.0)} masuk={0.4}><AdeganKenangan /></Halus>
      <Halus dari={V(49.0)} sampai={V(55.85)} masuk={0.6}><AdeganKos /></Halus>
      <Halus dari={V(55.85)} sampai={AKHIR} masuk={0.6}><AdeganPenutup /></Halus>

      <Halus dari={V(32.76)} sampai={V(40.4) + 0.5} masuk={0}><KalimatTangan baris={KALIMAT_MAMA} V={V} hilang={V(40.3)} /></Halus>
      <Halus dari={V(6.28)} sampai={V(9.3)} masuk={0}><LabelNama judul="MAMA" sub="keras tapi lembut" warna="#9E4F6E" /></Halus>
      <Butiran />
      <Subtitle potongan={POTONGAN} kuning={kuning} />

      {/* narasi: 2 potong (kartu judul di tengah) */}
      <Sequence durationInFrames={f(POT1)} layout="none">
        <Audio src={staticFile("ep05/narasi.mp3")} trimAfter={f(POT1)} />
      </Sequence>
      <Sequence from={f(POT1 + 1)} layout="none">
        <Audio src={staticFile("ep05/narasi.mp3")} trimBefore={f(POT1)} />
      </Sequence>

      {/* efek suara: standar -40 dB */}
      <Sfx at={0} file="detak.wav" level={-41} potong={5.3} />
      <Sfx at={0} file="krik.mp3" level={-46} potong={6.0} />
      <Sfx at={3.42} file="boing.mp3" level={-45} />
      <Sfx at={5.24} file="kalah.mp3" level={-45} potong={0.7} />
      <Sfx at={POT1 + 0.03} file="ding.mp3" level={-38} />
      <Sfx at={V(6.28)} file="pop.mp3" level={-45} />
      <Sfx at={V(8.48)} file="kilau.mp3" level={-44} />
      <Sfx at={V(9.42)} file="whoosh.mp3" level={-45} />
      <Sfx at={V(12.85)} file="buzzer.mp3" level={-47} potong={0.6} />
      <Sfx at={V(14.92)} file="buzzer.mp3" level={-47} potong={0.6} />
      <Sfx at={V(21.6)} file="kalah.mp3" level={-44} potong={1.2} />
      <Sfx at={V(25.5)} file="motor.mp3" level={-45} potong={3.8} />
      <Sfx at={V(32.76) - 0.1} file="pluck.wav" level={-44} />
      <Sfx at={V(35.36) - 0.05} file="piano1.wav" level={-40} />
      <Sfx at={V(38.48) - 0.05} file="piano2.wav" level={-41} />
      {KOIN.map((k, i) => (
        <Sfx key={i} at={k + 0.22} file="kilau.mp3" level={-47} potong={0.4} />
      ))}
      <Sfx at={V(44.9) - 0.2} file="flashback.mp3" level={-45} />
      <Sfx at={V(49.0)} file="kota.wav" level={-44} potong={6.6} />
      <Sfx at={V(55.85)} file="detak.wav" level={-42} potong={2.7} />
      <Sfx at={58.62} file="tik-akhir.wav" level={-40} />

      {/* musik (versi Shorts): lucu sampai "namanya juga remaja", mati pas beku, hangat dari kalimat Mama */}
      {musik && (
        <>
          <Sequence durationInFrames={f(V(31.75))} layout="none">
            <Audio
              src={staticFile("ep05/sfx/musik-lucu.mp3")}
              volume={(fr) => gain("musik-lucu.mp3", -33) * interpolate(fr, [0, 15, f(POT1), f(POT1 + 0.2), f(POT1 + 1), f(V(23.4)), f(V(24.4)), f(V(31.3)), f(V(31.75))], [0.3, 0.6, 0.6, 0.4, 1, 1, 0.75, 0.75, 0], clamp)}
            />
          </Sequence>
          <Sequence from={f(HANGAT)} layout="none">
            <Audio
              src={staticFile("ep05/sfx/musik-hangat.m4a")}
              volume={(fr) => gain("musik-hangat.m4a", -31) * interpolate(fr, [0, f(1.5), f(V(49.0) - HANGAT), f(V(49.6) - HANGAT), f(AKHIR - 1.2 - HANGAT), f(AKHIR - HANGAT)], [0, 1, 1, 0.75, 0.75, 0], clamp)}
            />
          </Sequence>
        </>
      )}
    </AbsoluteFill>
  );
};
