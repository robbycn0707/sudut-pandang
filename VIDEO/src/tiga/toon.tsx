// Perangkat 3D gaya kartun mainan (toon shading + garis tepi hitam), dipakai di semua adegan 3D.
// Garis tepi pakai teknik "inverted hull": mesh hitam yang sedikit lebih besar, cuma sisi belakangnya yang digambar.
import React, { useMemo } from "react";
import * as THREE from "three";

let _grad: THREE.DataTexture | null = null;
/** Gradasi 3 tingkat buat MeshToonMaterial: bayangan, tengah, terang */
export const gradasiToon = () => {
  if (_grad) return _grad;
  const data = new Uint8Array([110, 110, 110, 255, 190, 190, 190, 255, 255, 255, 255, 255]);
  _grad = new THREE.DataTexture(data, 3, 1, THREE.RGBAFormat);
  _grad.minFilter = THREE.NearestFilter;
  _grad.magFilter = THREE.NearestFilter;
  _grad.needsUpdate = true;
  return _grad;
};

const HITAM = new THREE.MeshBasicMaterial({ color: "#1d1915", side: THREE.BackSide });

type Vec3 = [number, number, number];

/** Satu bentuk toon + garis tepi. `garis` = tebal garis relatif (0 = tanpa garis). */
export const Toon: React.FC<{
  geo: THREE.BufferGeometry;
  warna: string;
  pos?: Vec3;
  rot?: Vec3;
  skala?: Vec3 | number;
  garis?: number;
  emissive?: string;
  children?: React.ReactNode;
}> = ({ geo, warna, pos = [0, 0, 0], rot = [0, 0, 0], skala = 1, garis = 0.055, emissive, children }) => {
  const mat = useMemo(
    () =>
      new THREE.MeshToonMaterial({
        color: warna,
        gradientMap: gradasiToon(),
        emissive: emissive ?? "#000000",
        emissiveIntensity: emissive ? 0.35 : 0,
      }),
    [warna, emissive],
  );
  const s: Vec3 = typeof skala === "number" ? [skala, skala, skala] : skala;
  return (
    <group position={pos} rotation={rot} scale={s}>
      <mesh geometry={geo} material={mat} castShadow receiveShadow={false} />
      {garis > 0 && <mesh geometry={geo} material={HITAM} scale={1 + garis} />}
      {children}
    </group>
  );
};

/** Bahan rata tanpa bayangan (buat mata, mulut, tulisan) */
export const Rata: React.FC<{ geo: THREE.BufferGeometry; warna: string; pos?: Vec3; rot?: Vec3; skala?: Vec3 | number }> = ({
  geo, warna, pos = [0, 0, 0], rot = [0, 0, 0], skala = 1,
}) => {
  const mat = useMemo(() => new THREE.MeshBasicMaterial({ color: warna }), [warna]);
  const s: Vec3 = typeof skala === "number" ? [skala, skala, skala] : skala;
  return <mesh geometry={geo} material={mat} position={pos} rotation={rot} scale={s} />;
};

// Geometri dipakai ulang (hemat memori)
export const G = {
  kotak: new THREE.BoxGeometry(1, 1, 1),
  bola: new THREE.SphereGeometry(0.5, 40, 28),
  kapsul: new THREE.CapsuleGeometry(0.5, 1, 8, 20),
  tabung: new THREE.CylinderGeometry(0.5, 0.5, 1, 32),
  kerucut: new THREE.ConeGeometry(0.5, 1, 24),
  lingkaran: new THREE.CircleGeometry(0.5, 32),
  bidang: new THREE.PlaneGeometry(1, 1),
  setengahLingkaran: new THREE.CircleGeometry(0.5, 32, 0, Math.PI),
  hijabAtas: new THREE.SphereGeometry(0.5, 40, 16, 0, Math.PI * 2, 0, Math.PI * 0.3),
  hijabSamping: new THREE.SphereGeometry(0.5, 40, 24, Math.PI / 2 + 0.95, Math.PI * 2 - 1.9, Math.PI * 0.28, Math.PI * 0.72),
  setengahBola: new THREE.SphereGeometry(0.5, 40, 20, 0, Math.PI * 2, 0, Math.PI / 2),
  senyum: new THREE.TorusGeometry(0.5, 0.09, 8, 24, Math.PI),
  kotakTumpul: (() => {
    // kotak dengan sudut tumpul (dari ExtrudeGeometry)
    const s = new THREE.Shape();
    const r = 0.12, w = 1, h = 1;
    s.moveTo(-w / 2 + r, -h / 2);
    s.lineTo(w / 2 - r, -h / 2);
    s.quadraticCurveTo(w / 2, -h / 2, w / 2, -h / 2 + r);
    s.lineTo(w / 2, h / 2 - r);
    s.quadraticCurveTo(w / 2, h / 2, w / 2 - r, h / 2);
    s.lineTo(-w / 2 + r, h / 2);
    s.quadraticCurveTo(-w / 2, h / 2, -w / 2, h / 2 - r);
    s.lineTo(-w / 2, -h / 2 + r);
    s.quadraticCurveTo(-w / 2, -h / 2, -w / 2 + r, -h / 2);
    const g = new THREE.ExtrudeGeometry(s, { depth: 0.7, bevelEnabled: true, bevelSize: 0.08, bevelThickness: 0.08, bevelSegments: 3, curveSegments: 6 });
    g.center();
    return g;
  })(),
};
