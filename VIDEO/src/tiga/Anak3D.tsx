// Karakter 3D gaya mainan: kepala besar bulat, badan kotak tumpul, tangan-kaki kapsul, mata besar.
// Satu komponen buat "gua" dan 4 adik, dibedain lewat rambut, warna kaos, tinggi, dan lebar badan.
import React from "react";
import { G, Rata, Toon } from "./toon";

export type Rambut3D = "belahSamping" | "cepak" | "jabrik" | "mangkok" | "panjang";
export type Ekspresi3D = "senyum" | "nunduk" | "datar" | "kaget" | "lirik";

export const KULIT = "#F8DCC8";
const RAMBUT = "#211b17";
const JEANS = "#3E5C80";

export type Anak3DProps = {
  pos?: [number, number, number];
  rotY?: number;
  tinggi?: number; // 1 = tinggi "gua"
  lebar?: number;
  kaos: string;
  rambut: Rambut3D;
  ekspresi?: Ekspresi3D;
  lompat?: number; // tinggi lompat (unit)
  tanganNaik?: number; // 0..1 (0 = tangan di samping, 1 = tangan ke atas)
  nunduk?: number; // 0..1 kepala nunduk
  lirikKe?: number; // -1 kiri .. 1 kanan (mata melirik)
  kacamata?: "bening" | "tanpa";
  topi?: boolean;
  kalung?: boolean;
  abu?: boolean; // luntur jadi abu-abu (momen senyap)
  hijab?: string; // warna hijab (Mama)
  tanganBeda?: [number, number]; // naik tangan kiri & kanan sendiri-sendiri (0..1)
  tanganDepan?: [number, number]; // tangan kiri & kanan diangkat ke depan (0..1), buat ngelas, nyodorin, dll.
};

export const Anak3D: React.FC<Anak3DProps> = ({
  pos = [0, 0, 0], rotY = 0, tinggi = 1, lebar = 1, kaos, rambut, ekspresi = "senyum",
  lompat = 0, tanganNaik = 0, nunduk = 0, lirikKe = 0, kacamata = "tanpa", topi = false, kalung = false, abu = false, tanganBeda, tanganDepan, hijab,
}) => {
  const cKulit = abu ? "#E6E3DE" : KULIT;
  const cJeans = abu ? "#C4C1BB" : JEANS;
  const cKaos = abu ? "#D6D3CD" : kaos;
  const cRambut = abu ? "#9C9893" : RAMBUT;
  // proporsi dasar (tinggi total ±2.3 unit)
  const kakiH = 0.62;
  const badanH = 0.72;
  const kepalaR = 0.52;
  const bw = 0.62 * lebar;
  const yBadan = kakiH + badanH / 2;
  const yKepala = kakiH + badanH + kepalaR * 0.92;
  const sudutTangan = -0.15 - tanganNaik * 2.6;
  const mataY = 0.04 - nunduk * 0.05;
  const iris = lirikKe * 0.045;
  return (
    <group position={[pos[0], pos[1] + lompat, pos[2]]} rotation={[0, rotY, 0]} scale={tinggi}>
      {/* kaki + sepatu */}
      {[-1, 1].map((s) => (
        <group key={s}>
          <Toon geo={G.kapsul} warna={cJeans} pos={[s * 0.15 * lebar, kakiH / 2 + 0.02, 0]} skala={[0.22, 0.42, 0.24]} />
          <Toon geo={G.kotakTumpul} warna="#F7F5F0" pos={[s * 0.15 * lebar, 0.06, 0.06]} skala={[0.24, 0.12, 0.36]} garis={0.06} />
        </group>
      ))}
      {/* badan */}
      <Toon geo={G.kotakTumpul} warna={cKaos} pos={[0, yBadan, 0]} skala={[bw, badanH, 0.5]} />
      {kalung && <Rata geo={G.senyum} warna="#C9CED4" pos={[0, yBadan + 0.24, 0.3]} rot={[0, 0, Math.PI]} skala={[0.14, 0.12, 0.05]} />}
      {/* tangan */}
      {[-1, 1].map((s) => (
        <group key={s} position={[s * (bw / 2 + 0.07), kakiH + badanH - 0.08, 0]} rotation={[-(tanganDepan?.[s < 0 ? 0 : 1] ?? 0) * 1.4, 0, s * (tanganBeda ? -0.15 - tanganBeda[s < 0 ? 0 : 1] * 2.6 : sudutTangan) * -1]}>
          <Toon geo={G.kapsul} warna={cKaos} pos={[0, -0.1, 0]} skala={[0.2, 0.12, 0.2]} />
          <Toon geo={G.kapsul} warna={cKulit} pos={[0, -0.36, 0]} skala={[0.15, 0.36, 0.15]} />
        </group>
      ))}
      {/* kepala */}
      <group position={[0, yKepala, 0]} rotation={[nunduk * 0.35, 0, 0]}>
        <Toon geo={G.bola} warna={cKulit} skala={[kepalaR * 2, kepalaR * 1.95, kepalaR * 1.9]} />
        {/* telinga */}
        {!hijab && [-1, 1].map((s) => (
          <Toon key={s} geo={G.bola} warna={cKulit} pos={[s * kepalaR * 0.98, -0.02, 0]} skala={[0.12, 0.18, 0.1]} garis={0.08} />
        ))}
        {/* mata besar */}
        {[-1, 1].map((s) => (
          <group key={s} position={[s * 0.17, mataY, kepalaR * 0.93]}>
            {ekspresi === "nunduk" ? (
              <Rata geo={G.senyum} warna="#1d1915" rot={[0, 0, 0]} skala={[0.07, 0.05, 0.04]} />
            ) : (
              <>
                <Rata geo={G.lingkaran} warna="#FFFFFF" skala={[0.16, ekspresi === "kaget" ? 0.2 : 0.18, 1]} />
                <Rata geo={G.lingkaran} warna="#3B6FB6" pos={[iris, -0.005, 0.005]} skala={0.11} />
                <Rata geo={G.lingkaran} warna="#120d0a" pos={[iris, -0.005, 0.008]} skala={0.06} />
                <Rata geo={G.lingkaran} warna="#FFFFFF" pos={[iris + 0.02, 0.025, 0.011]} skala={0.03} />
                {ekspresi === "lirik" && (
                  <>
                    {/* kelopak setengah turun (lirikan sinis), pakai bahan toon biar nyatu sama kulit */}
                    <Toon geo={G.setengahLingkaran} warna={cKulit} pos={[0, -0.012, 0.014]} skala={[0.19, 0.21, 1]} garis={0} />
                    <Rata geo={G.kotak} warna="#1d1915" pos={[0, -0.012, 0.018]} skala={[0.19, 0.022, 0.01]} />
                  </>
                )}
              </>
            )}
          </group>
        ))}
        {/* alis */}
        {[-1, 1].map((s) => (
          <Rata
            key={s}
            geo={G.kotak}
            warna={cRambut}
            pos={[s * 0.17, 0.2 - (ekspresi === "lirik" ? 0.04 : 0), kepalaR * 0.88]}
            rot={[0, 0, ekspresi === "nunduk" ? s * 0.25 : ekspresi === "lirik" ? -s * 0.15 : 0]}
            skala={[0.14, 0.028, 0.02]}
          />
        ))}
        {/* mulut */}
        {ekspresi === "kaget" ? (
          <Rata geo={G.lingkaran} warna="#5a2a22" pos={[0, -0.2, kepalaR * 0.94]} skala={[0.09, 0.11, 1]} />
        ) : ekspresi === "datar" || ekspresi === "lirik" ? (
          <Rata geo={G.kotak} warna="#1d1915" pos={[0.02, -0.2, kepalaR * 0.93]} skala={[0.12, 0.022, 0.02]} />
        ) : ekspresi === "nunduk" ? (
          <Rata geo={G.senyum} warna="#1d1915" pos={[0, -0.24, kepalaR * 0.92]} skala={[0.07, 0.06, 0.04]} />
        ) : (
          <Rata geo={G.senyum} warna="#1d1915" pos={[0, -0.16, kepalaR * 0.93]} rot={[0, 0, Math.PI]} skala={[0.11, 0.09, 0.04]} />
        )}
        {/* pipi merah */}
        {[-1, 1].map((s) => (
          <Rata key={s} geo={G.lingkaran} warna="#F4A6A0" pos={[s * 0.3, -0.1, kepalaR * 0.82]} rot={[0, s * 0.45, 0]} skala={[0.11, 0.07, 1]} />
        ))}
        {/* rambut */}
        {hijab ? <Hijab r={kepalaR} warna={abu ? "#C9C6C1" : hijab} /> : <RambutKepala jenis={topi ? "cepak" : rambut} r={kepalaR} warna={cRambut} />}
        {kacamata === "bening" && <KacamataBening r={kepalaR} />}
        {topi && <Topi r={kepalaR} />}
      </group>
    </group>
  );
};

const RambutKepala: React.FC<{ jenis: Rambut3D; r: number; warna: string }> = ({ jenis, r, warna: RAMBUT }) => {
  switch (jenis) {
    case "belahSamping":
      return (
        <group>
          <Toon geo={G.setengahBola} warna={RAMBUT} pos={[0, 0.06, -0.02]} skala={[r * 2.12, r * 1.75, r * 2.05]} rot={[-0.18, 0, 0]} />
          {/* poni disisir ke samping, belahan kiri */}
          <Toon geo={G.kapsul} warna={RAMBUT} pos={[0.08, r * 0.62, r * 0.6]} rot={[0.3, 0, 1.75]} skala={[0.2, 0.42, 0.2]} />
        </group>
      );
    case "cepak":
      return <Toon geo={G.setengahBola} warna={RAMBUT} pos={[0, 0.1, -0.02]} skala={[r * 2.06, r * 1.55, r * 2.02]} rot={[-0.22, 0, 0]} />;
    case "jabrik":
      return (
        <group>
          <Toon geo={G.setengahBola} warna={RAMBUT} pos={[0, 0.08, -0.02]} skala={[r * 2.08, r * 1.6, r * 2.04]} rot={[-0.2, 0, 0]} />
          {[-0.28, -0.1, 0.08, 0.26].map((x, i) => (
            <Toon key={i} geo={G.kerucut} warna={RAMBUT} pos={[x, r * 0.95, 0.12]} rot={[0.35, 0, -x * 1.2]} skala={[0.2, 0.32, 0.2]} garis={0.06} />
          ))}
        </group>
      );
    case "panjang": // rambut panjang sebahu, diikat ke belakang
      return (
        <group>
          <Toon geo={G.setengahBola} warna={RAMBUT} pos={[0, 0.04, -0.02]} skala={[r * 2.14, r * 1.85, r * 2.1]} rot={[-0.15, 0, 0]} />
          <Toon geo={G.kapsul} warna={RAMBUT} pos={[0, -0.18, -r * 0.75]} skala={[r * 1.7, r * 0.9, r * 0.7]} />
          <Toon geo={G.bola} warna={RAMBUT} pos={[0, 0.2, -r * 1.05]} skala={0.3} garis={0.08} />
        </group>
      );
    case "mangkok":
      return (
        <group>
          <Toon geo={G.setengahBola} warna={RAMBUT} pos={[0, 0.0, -0.01]} skala={[r * 2.16, r * 1.95, r * 2.12]} />
          <Toon geo={G.tabung} warna={RAMBUT} pos={[0, 0.02, 0]} skala={[r * 2.16, 0.06, r * 2.12]} garis={0.04} />
        </group>
      );
  }
};

/** Hijab: tudung kepala (bagian muka terbuka) + kain yang jatuh nutup leher dan bahu */
const Hijab: React.FC<{ r: number; warna: string }> = ({ r, warna }) => (
  <group>
    <Toon geo={G.hijabAtas} warna={warna} pos={[0, 0.02, -0.03]} skala={[r * 2.24, r * 2.2, r * 2.18]} />
    <Toon geo={G.hijabSamping} warna={warna} pos={[0, 0.02, -0.03]} skala={[r * 2.24, r * 2.2, r * 2.18]} />
    <Toon geo={G.kerucut} warna={warna} pos={[0, -r * 1.05, -0.02]} skala={[r * 2.5, r * 1.2, r * 2.2]} />
  </group>
);

const KacamataBening: React.FC<{ r: number }> = ({ r }) => (
  <group position={[0, 0.04, r * 0.98]}>
    {[-1, 1].map((s) => (
      <group key={s} position={[s * 0.17, 0, 0]}>
        <mesh>
          <torusGeometry args={[0.115, 0.016, 8, 32]} />
          <meshBasicMaterial color="#1d1915" />
        </mesh>
      </group>
    ))}
    <Rata geo={G.kotak} warna="#1d1915" skala={[0.1, 0.02, 0.02]} />
  </group>
);

const Topi: React.FC<{ r: number }> = ({ r }) => (
  <group position={[0, 0.12, 0]}>
    <Toon geo={G.setengahBola} warna="#D9C6A5" skala={[r * 2.18, r * 1.7, r * 2.14]} />
    <Toon geo={G.tabung} warna="#C3AD88" pos={[0, 0.0, r * 0.82]} skala={[r * 1.3, 0.04, r * 0.9]} garis={0.05} />
    <Toon geo={G.bola} warna="#B49C78" pos={[0, r * 0.86, 0]} skala={0.08} garis={0.1} />
  </group>
);
