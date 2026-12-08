// Set 3D: ruang tamu rumah dan rumah boneka (4 kamar + 2 kamar mandi). Warna hangat Babak Rumah.
import React from "react";
import * as THREE from "three";
import { G, Rata, Toon } from "./toon";

/** Prisma segitiga (atap pelana), tinggi 1, lebar 1, dalam 1, alas di y=0 */
const ATAP = (() => {
  const sh = new THREE.Shape();
  sh.moveTo(-0.5, 0);
  sh.lineTo(0.5, 0);
  sh.lineTo(0, 1);
  sh.lineTo(-0.5, 0);
  const g = new THREE.ExtrudeGeometry(sh, { depth: 1, bevelEnabled: false });
  g.translate(0, 0, -0.5);
  g.rotateY(Math.PI / 2);
  return g;
})();

const LANTAI = "#C99A6B";
const DINDING = "#F1E3CB";

export const RuangTamu: React.FC = () => (
  <group>
    {/* lantai + karpet */}
    <Toon geo={G.kotak} warna={LANTAI} pos={[0, -0.05, 4]} skala={[30, 0.1, 30]} garis={0} />
    {[...Array(9)].map((_, i) => (
      <Rata key={i} geo={G.kotak} warna="#B5865A" pos={[-6 + i * 1.5, 0.002, 0]} skala={[0.02, 0.01, 12]} />
    ))}
    <Toon geo={G.tabung} warna="#D9805A" pos={[0, 0.02, 0.6]} skala={[5.2, 0.03, 3.2]} garis={0.01} />
    <Toon geo={G.tabung} warna="#EDB27C" pos={[0, 0.035, 0.6]} skala={[4.2, 0.03, 2.4]} garis={0} />
    {/* dinding belakang + samping */}
    <Toon geo={G.kotak} warna={DINDING} pos={[0, 5, -3.2]} skala={[30, 10, 0.2]} garis={0} />
    <Toon geo={G.kotak} warna="#E8D6B8" pos={[-7.5, 5, 0]} skala={[0.2, 10, 30]} garis={0} />
    <Toon geo={G.kotak} warna="#D8BE94" pos={[0, 0.25, -3.05]} skala={[14, 0.5, 0.12]} garis={0} />
    {/* jendela dengan cahaya sore */}
    <Toon geo={G.kotak} warna="#FFFFFF" pos={[-2.6, 2.7, -3.08]} skala={[1.9, 1.6, 0.08]} garis={0.02} />
    <Rata geo={G.bidang} warna="#FFE3A6" pos={[-2.6, 2.7, -3.02]} skala={[1.7, 1.4, 1]} />
    <Rata geo={G.kotak} warna="#FFFFFF" pos={[-2.6, 2.7, -3.0]} skala={[0.06, 1.4, 0.03]} />
    <Rata geo={G.kotak} warna="#FFFFFF" pos={[-2.6, 2.7, -3.0]} skala={[1.7, 0.06, 0.03]} />
    {/* pigura foto keluarga */}
    <Toon geo={G.kotak} warna="#8B5A3C" pos={[1.6, 3.1, -3.08]} skala={[1.3, 0.9, 0.06]} garis={0.02} />
    <Rata geo={G.bidang} warna="#F6D7A8" pos={[1.6, 3.1, -3.04]} skala={[1.1, 0.7, 1]} />
    {[-0.35, -0.15, 0.05, 0.22, 0.38].map((x, i) => (
      <Rata key={i} geo={G.lingkaran} warna="#E9B48E" pos={[1.6 + x, 3.05 + (i < 2 ? 0.05 : -0.02), -3.03]} skala={0.12} />
    ))}
    {/* sofa */}
    <group position={[3.4, 0, -2.3]}>
      <Toon geo={G.kotakTumpul} warna="#6E8B6A" pos={[0, 0.45, 0]} skala={[2.6, 0.5, 1.0]} />
      <Toon geo={G.kotakTumpul} warna="#6E8B6A" pos={[0, 0.95, -0.38]} skala={[2.6, 0.8, 0.3]} />
      <Toon geo={G.kotakTumpul} warna="#5F7A5B" pos={[-1.35, 0.7, 0]} skala={[0.3, 0.7, 1.0]} />
      <Toon geo={G.kotakTumpul} warna="#5F7A5B" pos={[1.35, 0.7, 0]} skala={[0.3, 0.7, 1.0]} />
    </group>
    {/* lampu gantung */}
    <Rata geo={G.tabung} warna="#2B2622" pos={[0, 6.9, 0]} skala={[0.02, 5.6, 0.02]} />
    <Toon geo={G.setengahBola} warna="#F2B544" pos={[0, 3.9, 0]} rot={[Math.PI, 0, 0]} skala={[0.9, 0.5, 0.9]} emissive="#F2B544" />
    {/* tanaman */}
    <group position={[-4.3, 0, -2.4]}>
      <Toon geo={G.tabung} warna="#B8693F" pos={[0, 0.3, 0]} skala={[0.5, 0.6, 0.5]} />
      <Toon geo={G.bola} warna="#5E8F4E" pos={[0, 0.95, 0]} skala={[0.9, 0.9, 0.9]} />
    </group>
  </group>
);

/** Rumah boneka: 2x2 kamar + 2 kamar mandi di samping, dinding depan bisa diangkat (`buka` 0..1). */
export const RumahBoneka: React.FC<{ buka: number }> = ({ buka }) => {
  const KW = 2.2, KH = 1.9, D = 2.2;
  const warnaKamar = ["#FBE3B8", "#F8D4C2", "#DCE6EE", "#FBE9C8"];
  const lebarTotal = 2 * KW + 0.9;
  const x0 = -lebarTotal / 2;
  return (
    <group>
      {/* rumput */}
      <Toon geo={G.tabung} warna="#9CC47A" pos={[0, -0.06, 0]} skala={[80, 0.1, 80]} garis={0} />
      {/* lantai dua tingkat */}
      {[0, 1].map((lt) => (
        <group key={lt} position={[0, lt * KH, 0]}>
          {[0, 1].map((k) => (
            <group key={k} position={[x0 + KW / 2 + k * KW, 0, 0]}>
              <Toon geo={G.kotak} warna={LANTAI} pos={[0, 0.03, 0]} skala={[KW, 0.08, D]} garis={0.01} />
              <Toon geo={G.kotak} warna={warnaKamar[lt * 2 + k]} pos={[0, KH / 2, -D / 2]} skala={[KW, KH, 0.08]} garis={0.01} />
              {/* kasur + bantal */}
              <Toon geo={G.kotakTumpul} warna="#FFFFFF" pos={[0, 0.22, -0.3]} skala={[1.4, 0.24, 1.0]} />
              <Toon geo={G.kotakTumpul} warna="#EFE3CF" pos={[-0.45, 0.4, -0.55]} skala={[0.4, 0.12, 0.3]} />
            </group>
          ))}
          {/* kamar mandi */}
          <group position={[x0 + 2 * KW + 0.45, 0, 0]}>
            <Toon geo={G.kotak} warna="#CFE3EA" pos={[0, KH / 2, -D / 2]} skala={[0.9, KH, 0.08]} garis={0.01} />
            <Toon geo={G.kotak} warna="#E6EEF0" pos={[0, 0.03, 0]} skala={[0.9, 0.08, D]} garis={0.01} />
            <Toon geo={G.tabung} warna="#FFFFFF" pos={[0, 0.25, -0.4]} skala={[0.45, 0.4, 0.45]} />
          </group>
          {/* sekat antar kamar */}
          {[x0, x0 + KW, x0 + 2 * KW, x0 + lebarTotal].map((sx, i) => (
            <Toon key={i} geo={G.kotak} warna="#E8D6B8" pos={[sx, KH / 2, 0]} skala={[0.08, KH, D]} garis={0.01} />
          ))}
        </group>
      ))}
      {/* plafon + atap */}
      <Toon geo={G.kotak} warna="#E8D6B8" pos={[0, 2 * KH, 0]} skala={[lebarTotal + 0.1, 0.1, D]} garis={0.01} />
      <group position={[0, 2 * KH + 0.05, 0]}>
        {/* atap pelana: prisma segitiga */}
        <Toon geo={ATAP} warna="#E88B3A" pos={[0, 0, 0]} skala={[lebarTotal + 0.6, 1.5, D + 0.5]} garis={0.03} />
      </group>
      {/* dinding depan: terangkat pas dibuka */}
      <group position={[0, buka * 6, D / 2 + 0.05]} visible={buka < 0.98}>
        <Toon geo={G.kotak} warna="#F6D7A8" pos={[0, KH, 0]} skala={[lebarTotal + 0.1, 2 * KH, 0.1]} garis={0.01} />
        <Toon geo={G.kotak} warna="#B9774A" pos={[0.2, 0.55, 0.06]} skala={[0.7, 1.1, 0.05]} garis={0.03} />
        {[-1.4, 1.4].map((wx, i) => (
          <group key={i}>
            <Toon geo={G.kotak} warna="#FFF3C9" pos={[wx, KH * 1.5, 0.06]} skala={[0.9, 0.7, 0.05]} garis={0.03} />
            <Toon geo={G.kotak} warna="#FFF3C9" pos={[wx, KH * 0.55, 0.06]} skala={[0.9, 0.7, 0.05]} garis={0.03} />
          </group>
        ))}
      </group>
    </group>
  );
};
