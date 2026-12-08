// Set 3D bengkel las Ayah + properti (percikan las, cahaya pendar, motor, landasan, tabung karbit, bayi, dll.).
// Dipakai mulai SULUNG Ep 4. Warna bengkel: oranye hangat, semen, besi.
import React from "react";
import * as THREE from "three";
import { Anak3D, type Anak3DProps } from "./Anak3D";
import { AYAH, type V3 } from "./kit";
import { G, Rata, Toon } from "./toon";

// ------------------------------------------------------------------ UTIL
/** angka acak tetap (sama tiap render) dari sebuah bilangan */
export const hash = (n: number) => {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
};

const cacheTeks = new Map<string, THREE.Texture>();
/** tekstur tulisan (buat papan nama, plang) */
export const teksturTeks = (teks: string, bg: string, fg: string, w = 512, h = 128, size = 70) => {
  const key = `${teks}|${bg}|${fg}|${w}|${h}|${size}`;
  const ada = cacheTeks.get(key);
  if (ada) return ada;
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const g = c.getContext("2d")!;
  g.fillStyle = bg;
  g.fillRect(0, 0, w, h);
  g.fillStyle = fg;
  g.font = `900 ${size}px Montserrat, Arial Black, sans-serif`;
  g.textAlign = "center";
  g.textBaseline = "middle";
  g.fillText(teks, w / 2, h / 2 + 4);
  const tx = new THREE.CanvasTexture(c);
  tx.colorSpace = THREE.SRGBColorSpace;
  cacheTeks.set(key, tx);
  return tx;
};

let _glow: THREE.Texture | null = null;
const teksturGlow = () => {
  if (_glow) return _glow;
  const c = document.createElement("canvas");
  c.width = c.height = 128;
  const g = c.getContext("2d")!;
  const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  gr.addColorStop(0, "rgba(255,255,255,1)");
  gr.addColorStop(0.2, "rgba(255,255,255,.6)");
  gr.addColorStop(0.5, "rgba(255,255,255,.15)");
  gr.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = gr;
  g.fillRect(0, 0, 128, 128);
  _glow = new THREE.CanvasTexture(c);
  return _glow;
};

/** cahaya pendar (sprite tambahan, kayak bloom) */
export const Glow: React.FC<{ pos: V3; size: number; warna?: string; opacity?: number }> = ({ pos, size, warna = "#FFB45A", opacity = 1 }) => (
  <sprite position={pos} scale={[size, size, 1]}>
    <spriteMaterial map={teksturGlow()} color={warna} transparent opacity={opacity} blending={THREE.AdditiveBlending} depthWrite={false} toneMapped={false} />
  </sprite>
);

// ------------------------------------------------------------------ PERCIKAN LAS
const M_PUTIH = new THREE.MeshBasicMaterial({ color: "#FFFFFF", toneMapped: false });
const M_KUNING = new THREE.MeshBasicMaterial({ color: "#FFE07A", toneMapped: false });
const M_ORANYE = new THREE.MeshBasicMaterial({ color: "#FF9A3C", toneMapped: false });
const ATAS = new THREE.Vector3(0, 1, 0);

/**
 * Percikan las/gerinda. Partikel lahir terus dengan laju `rate` per detik antara `dari`..`sampai` (waktu lokal `t`),
 * terbang ke arah `arah` dengan sebaran `sebar`, jatuh kena gravitasi, dan mantul pelan di lantai.
 */
export const Percikan: React.FC<{
  pos: V3; t: number; rate?: number; dari?: number; sampai?: number; arah?: V3; sebar?: number; laju?: number; umur?: number; seed?: number; tebal?: number; lantai?: number;
}> = ({ pos, t, rate = 70, dari = 0, sampai = 999, arah = [0, 0.6, 0.4], sebar = 1, laju = 3.2, umur = 0.75, seed = 0, tebal = 0.016, lantai = 0.02 }) => {
  const out: React.ReactNode[] = [];
  const n0 = Math.max(0, Math.floor((t - umur - dari) * rate));
  const n1 = Math.floor((Math.min(t, sampai) - dari) * rate);
  for (let i = n0; i <= n1; i++) {
    const b = dari + i / rate;
    const a = t - b;
    const L = umur * (0.45 + 0.55 * hash(i * 3.1 + seed));
    if (a < 0 || a > L) continue;
    const th = hash(i * 7.3 + seed) * Math.PI * 2;
    const r = hash(i * 11.7 + seed) * sebar;
    const sp = laju * (0.45 + 0.9 * hash(i * 13.9 + seed));
    const d = new THREE.Vector3(arah[0] + Math.cos(th) * r, arah[1] + Math.abs(Math.sin(th * 1.3)) * r * 0.7, arah[2] + Math.sin(th) * r).normalize().multiplyScalar(sp);
    let x = pos[0] + d.x * a;
    let y = pos[1] + d.y * a - 4.9 * a * a;
    const z = pos[2] + d.z * a;
    let vy = d.y - 9.8 * a;
    if (y < lantai) {
      y = lantai + Math.abs(y - lantai) * 0.25;
      vy = -vy * 0.3;
      x += 0;
    }
    const vel = new THREE.Vector3(d.x, vy, d.z);
    const panjang = 0.03 + Math.min(0.22, vel.length() * 0.035);
    const q = new THREE.Quaternion().setFromUnitVectors(ATAS, vel.clone().normalize());
    const p = a / L;
    const mat = p < 0.25 ? M_PUTIH : p < 0.6 ? M_KUNING : M_ORANYE;
    const s = 1 - p * 0.6;
    out.push(<mesh key={i} geometry={G.kotak} material={mat} position={[x, y, z]} quaternion={[q.x, q.y, q.z, q.w]} scale={[tebal * s, panjang * s, tebal * s]} />);
  }
  return <group>{out}</group>;
};

/** kedip nyala las: 0..1 yang naik turun cepat (buat intensitas cahaya) */
export const kedip = (t: number) => 0.62 + 0.22 * Math.sin(t * 61.3) * Math.sin(t * 17.9) + 0.16 * Math.sin(t * 113.1);

// ------------------------------------------------------------------ PROPERTI
const BESI = "#4A4F55";
const KAYU = "#7A5A3E";

export const Landasan: React.FC<{ pos?: V3; panas?: number }> = ({ pos = [0, 0, 0], panas = 0 }) => (
  <group position={pos}>
    <Toon geo={G.tabung} warna="#8B5A3C" pos={[0, 0.3, 0]} skala={[0.75, 0.6, 0.75]} />
    <Toon geo={G.kotak} warna={BESI} pos={[0, 0.68, 0]} skala={[0.38, 0.18, 0.26]} />
    <Toon geo={G.kotakTumpul} warna="#3C4146" pos={[0, 0.83, 0]} skala={[0.8, 0.2, 0.32]} />
    <Toon geo={G.kerucut} warna="#3C4146" pos={[0.55, 0.86, 0]} rot={[0, 0, -Math.PI / 2]} skala={[0.2, 0.36, 0.2]} />
    {panas > 0 && (
      <>
        <Toon geo={G.kotak} warna="#FF8A2A" emissive="#FF6A00" pos={[-0.05, 0.97, 0]} skala={[0.55, 0.07, 0.1]} garis={0.04} />
        <Glow pos={[-0.05, 0.99, 0.05]} size={0.9 * panas} warna="#FF7A20" opacity={0.8} />
      </>
    )}
  </group>
);

export const TabungGas: React.FC<{ pos?: V3; warna?: string; tinggi?: number }> = ({ pos = [0, 0, 0], warna = "#A8322B", tinggi = 1.5 }) => (
  <group position={pos}>
    <Toon geo={G.tabung} warna={warna} pos={[0, tinggi / 2, 0]} skala={[0.5, tinggi, 0.5]} />
    <Toon geo={G.setengahBola} warna={warna} pos={[0, tinggi, 0]} skala={[0.5, 0.36, 0.5]} />
    <Toon geo={G.tabung} warna="#C9CED4" pos={[0, tinggi + 0.2, 0]} skala={[0.14, 0.18, 0.14]} />
    <Toon geo={G.tabung} warna="#C9CED4" pos={[0.1, tinggi + 0.24, 0]} rot={[0, 0, Math.PI / 2]} skala={[0.07, 0.22, 0.07]} garis={0.08} />
    <Rata geo={G.kotak} warna="#F2EFE8" pos={[0, tinggi * 0.62, 0.252]} skala={[0.3, 0.16, 0.01]} />
  </group>
);

export const KalengOli: React.FC<{ pos?: V3; rot?: V3 }> = ({ pos = [0, 0, 0], rot = [0, 0, 0] }) => (
  <group position={pos} rotation={rot}>
    <Toon geo={G.tabung} warna="#E4B23A" pos={[0, 0.28, 0]} skala={[0.42, 0.56, 0.42]} />
    <Rata geo={G.kotak} warna="#1d1915" pos={[0, 0.3, 0.212]} skala={[0.3, 0.18, 0.01]} />
    <Toon geo={G.tabung} warna="#C9CED4" pos={[0.12, 0.62, 0]} skala={[0.08, 0.14, 0.08]} garis={0.08} />
  </group>
);

/** motor (menghadap +x) */
export const Motor: React.FC<{ pos?: V3; rotY?: number; getar?: number; warna?: string }> = ({ pos = [0, 0, 0], rotY = 0, getar = 0, warna = "#3E6E8C" }) => (
  <group position={[pos[0], pos[1] + getar, pos[2]]} rotation={[0, rotY, 0]}>
    {[-0.72, 0.72].map((x) => (
      <group key={x} position={[x, 0.42, 0]}>
        <Toon geo={G.tabung} warna="#1d1915" rot={[Math.PI / 2, 0, 0]} skala={[0.84, 0.16, 0.84]} garis={0.03} />
        <Toon geo={G.tabung} warna="#C9CED4" rot={[Math.PI / 2, 0, 0]} skala={[0.3, 0.2, 0.3]} garis={0.05} />
      </group>
    ))}
    <Toon geo={G.kotak} warna="#5B6168" pos={[0, 0.55, 0]} skala={[0.42, 0.3, 0.28]} />
    <Toon geo={G.kotakTumpul} warna={warna} pos={[0.05, 0.84, 0]} skala={[1.15, 0.32, 0.34]} />
    <Toon geo={G.kotakTumpul} warna={warna} pos={[0.28, 1.0, 0]} skala={[0.5, 0.26, 0.38]} />
    <Toon geo={G.kotakTumpul} warna="#1d1915" pos={[-0.32, 1.03, 0]} skala={[0.72, 0.12, 0.32]} garis={0.03} />
    <Toon geo={G.kotak} warna="#C9CED4" pos={[0.64, 0.86, 0]} rot={[0, 0, 0.35]} skala={[0.06, 0.85, 0.06]} garis={0.08} />
    <Toon geo={G.tabung} warna="#2B2622" pos={[0.5, 1.28, 0]} rot={[Math.PI / 2, 0, 0]} skala={[0.05, 0.66, 0.05]} garis={0.1} />
    <Toon geo={G.bola} warna="#FFE9A8" emissive="#FFD27A" pos={[0.84, 1.08, 0]} skala={0.2} garis={0.06} />
    {/* knalpot */}
    <Toon geo={G.tabung} warna="#B9BEC4" pos={[-0.38, 0.46, 0.22]} rot={[0, 0, Math.PI / 2 - 0.12]} skala={[0.12, 0.85, 0.12]} garis={0.06} />
  </group>
);

/** bayi dibedong di peti kayu (kenangan "lahir di bengkel") */
export const Bayi: React.FC<{ pos?: V3; rotY?: number; napas?: number }> = ({ pos = [0, 0, 0], rotY = 0, napas = 0 }) => (
  <group position={pos} rotation={[0, rotY, 0]}>
    {/* peti */}
    <Toon geo={G.kotak} warna="#9B6B45" pos={[0, 0.06, 0]} skala={[1.2, 0.12, 0.7]} garis={0.02} />
    {[-1, 1].map((s) => (
      <React.Fragment key={s}>
        <Toon geo={G.kotak} warna="#A9774E" pos={[s * 0.58, 0.17, 0]} skala={[0.06, 0.26, 0.7]} garis={0.03} />
        <Toon geo={G.kotak} warna="#A9774E" pos={[0, 0.17, s * 0.33]} skala={[1.2, 0.26, 0.06]} garis={0.03} />
      </React.Fragment>
    ))}
    <Toon geo={G.kotakTumpul} warna="#EFE3CF" pos={[0, 0.2, 0]} skala={[1.05, 0.12, 0.58]} garis={0} />
    {/* bedong */}
    <group position={[-0.05, 0.36, 0]} scale={[1, 1 + napas * 0.03, 1]}>
      <Toon geo={G.kapsul} warna="#F6E7C6" rot={[0, 0, Math.PI / 2]} skala={[0.34, 0.42, 0.34]} garis={0.05} />
      <Rata geo={G.kotak} warna="#E8B9A8" pos={[0.02, 0.06, 0.17]} rot={[0, 0, 0.6]} skala={[0.02, 0.36, 0.01]} />
    </group>
    {/* kepala */}
    <group position={[0.38, 0.42, 0.02]} rotation={[-0.35, 0.15, 0]}>
      <Toon geo={G.bola} warna="#F8DCC8" skala={0.36} garis={0.05} />
      <Toon geo={G.setengahBola} warna="#F6E7C6" pos={[0, 0.02, -0.02]} rot={[-0.5, 0, 0]} skala={[0.4, 0.34, 0.4]} garis={0.04} />
      {[-1, 1].map((s) => (
        <Rata key={s} geo={G.senyum} warna="#1d1915" pos={[s * 0.065, 0.0, 0.172]} rot={[0, 0, 0]} skala={[0.04, 0.03, 0.02]} />
      ))}
      {[-1, 1].map((s) => (
        <Rata key={`p${s}`} geo={G.lingkaran} warna="#F4A6A0" pos={[s * 0.11, -0.04, 0.16]} skala={[0.05, 0.035, 1]} />
      ))}
    </group>
  </group>
);

/** Ayah versi bengkel: celemek kulit + topeng las (bisa diangkat, `masker` 0 = nutup muka, 1 = diangkat ke atas, undefined = nggak pakai) */
export const AyahLas: React.FC<Partial<Anak3DProps> & { masker?: number; celemek?: boolean }> = ({ pos = [0, 0, 0], rotY = 0, masker, celemek = true, ...rest }) => {
  const s = AYAH.tinggi ?? 1;
  const lebar = AYAH.lebar ?? 1;
  const yKepala = 0.62 + 0.72 + 0.52 * 0.92;
  return (
    <group position={pos} rotation={[0, rotY, 0]}>
      <Anak3D {...AYAH} {...rest} />
      <group scale={s} position={[0, rest.lompat ?? 0, 0]}>
        {celemek && (
          <>
            <Toon geo={G.kotakTumpul} warna="#8A5A3A" pos={[0, 0.86, 0.24]} skala={[0.62 * lebar * 0.82, 0.92, 0.05]} garis={0.04} />
            <Rata geo={G.kotak} warna="#6E4429" pos={[0, 0.95, 0.262]} skala={[0.3, 0.16, 0.01]} />
          </>
        )}
        {masker !== undefined && (
          <group position={[0, yKepala, 0]} rotation={[-masker * 1.45, 0, 0]}>
            <Toon geo={G.kotakTumpul} warna="#2E3B36" pos={[0, -0.04, 0.5]} skala={[0.82, 0.78, 0.16]} garis={0.04} />
            <Rata geo={G.kotak} warna="#0d1a14" pos={[0, 0.06, 0.6]} skala={[0.46, 0.16, 0.01]} />
            <Rata geo={G.kotak} warna="#4B7A64" pos={[-0.12, 0.09, 0.605]} skala={[0.08, 0.03, 0.01]} />
          </group>
        )}
      </group>
    </group>
  );
};

// ------------------------------------------------------------------ SET BENGKEL
/**
 * Bengkel las. `pintu` = bukaan pintu besi gulung di depan (0 tutup .. 1 buka, undefined = tanpa dinding depan).
 * `lampu` = nyala lampu gantung (0..1).
 */
export const Bengkel: React.FC<{ pintu?: number; lampu?: number; motor?: boolean; plang?: boolean }> = ({ pintu, lampu = 1, motor = true, plang = true }) => (
  <group>
    {/* lantai semen + noda oli */}
    <Toon geo={G.kotak} warna="#8E8378" pos={[0, -0.05, 2]} skala={[30, 0.1, 30]} garis={0} />
    {[[-1.8, 0.6, 0.9], [1.6, -0.4, 0.6], [-0.2, 1.8, 1.2], [2.8, 1.4, 0.5], [-3.4, -1.2, 0.8]].map(([x, z, s], i) => (
      <Rata key={i} geo={G.lingkaran} warna="#6F665D" pos={[x, 0.004, z]} rot={[-Math.PI / 2, 0, 0]} skala={[s * 1.3, s, 1]} />
    ))}
    {/* dinding belakang (semen) + seng di atas */}
    <Toon geo={G.kotak} warna="#A9876A" pos={[0, 3.5, -3.5]} skala={[16, 7, 0.2]} garis={0} />
    {[...Array(22)].map((_, i) => (
      <Rata key={i} geo={G.kotak} warna={i % 2 ? "#8D969C" : "#A3ACB2"} pos={[-7.8 + i * 0.75, 5.6, -3.38]} skala={[0.38, 2.6, 0.02]} />
    ))}
    <Toon geo={G.kotak} warna="#9A7A5F" pos={[-6, 3.5, 0]} skala={[0.2, 7, 14]} garis={0} />
    <Toon geo={G.kotak} warna="#9A7A5F" pos={[6, 3.5, 0]} skala={[0.2, 7, 14]} garis={0} />
    {/* papan perkakas */}
    <Toon geo={G.kotak} warna="#C9A27A" pos={[-1.6, 2.65, -3.36]} skala={[3.4, 1.6, 0.06]} garis={0.01} />
    {[-2.9, -2.35, -1.8, -1.25, -0.7].map((x, i) => (
      <group key={i} position={[x, 2.65, -3.3]}>
        <Rata geo={G.kotak} warna={BESI} pos={[0, -0.1, 0]} skala={[0.07, 0.8 - (i % 2) * 0.2, 0.02]} />
        {i % 2 === 0 ? (
          <mesh position={[0, 0.34, 0]}>
            <torusGeometry args={[0.09, 0.03, 8, 20]} />
            <meshBasicMaterial color={BESI} />
          </mesh>
        ) : (
          <Rata geo={G.kotak} warna={BESI} pos={[0, 0.28, 0]} skala={[0.3, 0.12, 0.02]} />
        )}
      </group>
    ))}
    <Rata geo={G.bidang} warna="#2B2622" pos={[0.4, 2.65, -3.31]} skala={[0.03, 1.2, 1]} />
    {/* meja kerja + ragum */}
    <group position={[-1.6, 0, -2.75]}>
      <Toon geo={G.kotak} warna={KAYU} pos={[0, 1.0, 0]} skala={[3.4, 0.16, 1.0]} />
      {[-1.5, 1.5].map((x) => (
        <Toon key={x} geo={G.kotak} warna="#5A3E28" pos={[x, 0.5, 0]} skala={[0.14, 1.0, 0.8]} />
      ))}
      <Toon geo={G.kotak} warna="#3E6E8C" pos={[1.0, 1.2, 0.2]} skala={[0.42, 0.26, 0.3]} />
      <Toon geo={G.tabung} warna="#C9CED4" pos={[1.0, 1.2, 0.45]} rot={[Math.PI / 2, 0, 0]} skala={[0.05, 0.3, 0.05]} garis={0.1} />
      <Toon geo={G.kotakTumpul} warna="#B9BEC4" pos={[-0.6, 1.14, 0.1]} skala={[1.1, 0.08, 0.18]} garis={0.04} />
    </group>
    {/* mesin las + tabung gas karbit */}
    <group position={[2.5, 0, -2.8]}>
      <Toon geo={G.kotakTumpul} warna="#C0503E" pos={[0, 0.42, 0]} skala={[0.9, 0.8, 0.6]} />
      {[-0.2, 0.2].map((x) => (
        <Rata key={x} geo={G.lingkaran} warna="#F2EFE8" pos={[x, 0.55, 0.32]} skala={0.16} />
      ))}
      <Rata geo={G.kotak} warna="#1d1915" pos={[0, 0.25, 0.32]} skala={[0.5, 0.06, 0.01]} />
    </group>
    <TabungGas pos={[3.6, 0, -2.95]} warna="#A8322B" />
    <TabungGas pos={[4.15, 0, -3.0]} warna="#2F4E6F" tinggi={1.4} />
    {/* ban bekas */}
    {[0, 1, 2].map((i) => (
      <Toon key={i} geo={G.tabung} warna="#2B2622" pos={[-4.6, 0.14 + i * 0.27, -2.5]} skala={[0.95, 0.26, 0.95]} garis={0.03} />
    ))}
    <KalengOli pos={[-3.6, 0, -2.9]} />
    <KalengOli pos={[-3.2, 0, -3.0]} rot={[0, 0.5, 0]} />
    {motor && <Motor pos={[-3.1, 0, -0.6]} rotY={0.25} />}
    {/* lampu gantung */}
    <Rata geo={G.tabung} warna="#2B2622" pos={[0.2, 6.0, -0.6]} skala={[0.02, 2.4, 0.02]} />
    <Toon geo={G.kerucut} warna="#4A4F55" pos={[0.2, 4.75, -0.6]} skala={[0.8, 0.45, 0.8]} garis={0.04} />
    <Toon geo={G.bola} warna="#FFF0C4" emissive="#FFD27A" pos={[0.2, 4.5, -0.6]} skala={0.26} garis={0.04} />
    {lampu > 0 && (
      <>
        <pointLight position={[0.2, 4.3, -0.6]} intensity={14 * lampu} distance={14} decay={1.4} color="#FFC57A" />
        <Glow pos={[0.2, 4.45, -0.4]} size={2.2} warna="#FFC070" opacity={0.55 * lampu} />
      </>
    )}
    {/* dinding depan + pintu besi gulung */}
    {pintu !== undefined && (
      <group position={[0, 0, 3.2]}>
        <Toon geo={G.kotak} warna="#B89878" pos={[-5.6, 3.5, 0]} skala={[2.4, 7, 0.3]} garis={0.01} />
        <Toon geo={G.kotak} warna="#B89878" pos={[5.6, 3.5, 0]} skala={[2.4, 7, 0.3]} garis={0.01} />
        <Toon geo={G.kotak} warna="#B89878" pos={[0, 5.9, 0]} skala={[13.6, 2.2, 0.3]} garis={0.01} />
        {pintu < 1 && (
          <group position={[0, 4.8 - ((1 - pintu) * 4.8) / 2, -0.05]}>
            <Toon geo={G.kotak} warna="#8D969C" skala={[8.8, (1 - pintu) * 4.8, 0.08]} garis={0.01} />
            {[...Array(Math.floor((1 - pintu) * 24))].map((_, i) => (
              <Rata key={i} geo={G.kotak} warna="#6F777D" pos={[0, ((1 - pintu) * 4.8) / 2 - 0.2 - i * 0.2, 0.05]} skala={[8.8, 0.03, 0.01]} />
            ))}
          </group>
        )}
        {plang && (
          <group position={[0, 5.9, 0.2]}>
            <Toon geo={G.kotak} warna="#1E2B45" skala={[4.6, 1.1, 0.08]} garis={0.03} />
            <mesh position={[0, 0, 0.05]}>
              <planeGeometry args={[4.3, 0.95]} />
              <meshBasicMaterial map={teksturTeks("BENGKEL LAS", "#1E2B45", "#F2B544", 1024, 226, 150)} toneMapped={false} />
            </mesh>
          </group>
        )}
      </group>
    )}
  </group>
);
