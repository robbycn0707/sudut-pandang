// Banner channel YouTube @sudutpandang. 2560x1440.
// Area aman (kebaca di semua perangkat): 1546x423 di tengah (x 507–2053, y 508–931).
// Strip desktop: lebar penuh 2560, tinggi 423 di tengah. TV: seluruh gambar.
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import React from "react";
import { AbsoluteFill } from "remotion";
import * as THREE from "three";
import { Anak3D } from "./tiga/Anak3D";
import { DEWASA, NARATOR, TEBAL } from "./tiga/kit";

export const BANNER_W = 2560;
export const BANNER_H = 1440;

const Kamera: React.FC = () => {
  const { camera } = useThree();
  const cam = camera as THREE.PerspectiveCamera;
  cam.position.set(0, 1.9, 15);
  cam.fov = 30;
  cam.updateProjectionMatrix();
  cam.lookAt(new THREE.Vector3(0, 1.9, 0));
  return null;
};

const Cahaya: React.FC = () => (
  <>
    <hemisphereLight args={["#FFF4E0", "#C99A6B", 2.1]} />
    <ambientLight intensity={0.35} />
    <directionalLight position={[-4, 7, 5]} intensity={2.1} color="#FFE2B8" />
    <directionalLight position={[5, 3, 4]} intensity={0.55} color="#C9DFFF" />
  </>
);

export const BannerYT: React.FC = () => {
  return (
    <AbsoluteFill style={{ background: "#F4ECDD" }}>
      {/* cahaya sore di belakang narator */}
      <AbsoluteFill style={{ background: "radial-gradient(circle at 1800px 700px, rgba(255,201,120,.85) 0px, rgba(255,214,150,.45) 260px, rgba(244,236,221,0) 560px)" }} />
      {/* garis coretan tipis di lantai kertas */}
      <AbsoluteFill style={{ background: "repeating-linear-gradient(0deg, rgba(43,38,34,.035) 0px, rgba(43,38,34,.035) 2px, transparent 2px, transparent 46px)" }} />
      {/* lingkaran coretan di belakang kepala narator */}
      <svg width={BANNER_W} height={BANNER_H} style={{ position: "absolute", inset: 0 }}>
        <path d="M1811 552 C1940 550 1982 632 1980 722 C1977 817 1900 894 1806 892 C1706 889 1640 820 1643 722 C1646 632 1700 555 1818 556" fill="none" stroke="#2B2622" strokeWidth={5} strokeLinecap="round" opacity={0.35} />
        {/* rumah doodle di kiri (hiasan desktop/TV, di luar area aman) */}
        <g transform="translate(150 580)" stroke="#2B2622" strokeWidth={8} strokeLinejoin="round">
          <path d="M-20 120 L140 10 L300 120 Z" fill="#E88B3A" />
          <rect x={10} y={120} width={260} height={210} fill="#F6D7A8" />
          <rect x={115} y={220} width={60} height={110} fill="#B9774A" />
          <rect x={35} y={160} width={60} height={50} fill="#FFF3C9" />
          <rect x={195} y={160} width={60} height={50} fill="#FFF3C9" />
          <path d="M-60 330 L360 330" strokeLinecap="round" />
        </g>
        {/* kilau kecil */}
        {[
          [1945, 590, 0.9],
          [1640, 600, 0.6],
          [2240, 600, 0.6],
        ].map(([x, y, s], i) => (
          <g key={i} transform={`translate(${x} ${y}) scale(${s})`}>
            <path d="M0 -26 L6 -6 L26 0 L6 6 L0 26 L-6 6 L-26 0 L-6 -6 Z" fill="#F2B544" stroke="#2B2622" strokeWidth={4} strokeLinejoin="round" />
          </g>
        ))}
      </svg>

      {/* karakter 3D */}
      <ThreeCanvas width={BANNER_W} height={BANNER_H} gl={{ antialias: true, alpha: true }} style={{ position: "absolute", inset: 0 }}>
        <Kamera />
        <Cahaya />
        {/* narator: gua yang sekarang */}
        <Anak3D {...NARATOR} pos={[2.9, 0, 0.4]} rotY={-0.18} ekspresi="senyum" lirikKe={-0.15} />
        {/* empat adik di belakang kanan */}
        {DEWASA.slice(1).map((a, i) => (
          <Anak3D key={i} {...a} pos={[4.35 + i * 0.62, 0, -0.9 - (i % 2) * 0.15]} rotY={-0.35} ekspresi="senyum" lirikKe={-0.5} />
        ))}
      </ThreeCanvas>

      {/* teks, semuanya di area aman */}
      <div style={{ position: "absolute", left: 560, top: 540, width: 1040, fontFamily: TEBAL, fontWeight: 900, color: "#1d1915" }}>
        <div style={{ display: "inline-block", fontSize: 28, letterSpacing: 3, color: "#FFFDF6", background: "#1E2B45", padding: "8px 22px", borderRadius: 30, border: "5px solid #1d1915", transform: "rotate(-1.5deg)" }}>
          CERITA · RENUNGAN · CARA PANDANG
        </div>
        <div style={{ fontSize: 132, lineHeight: 1, marginTop: 16, letterSpacing: -4 }}>
          sudut<span style={{ color: "#E08A2E" }}>pandang</span>
        </div>
        <div style={{ fontSize: 52, lineHeight: 1.1, marginTop: 10 }}>Sudut pandang seorang abang.</div>
        <div style={{ fontSize: 30, lineHeight: 1.3, marginTop: 10, color: "#5A4E44", fontWeight: 900 }}>
          Anak pertama dari 5 cowok. Baru merantau.
          <br />
          Ceritanya masih jalan.
        </div>
      </div>
    </AbsoluteFill>
  );
};

/** Versi cek: banner + garis area aman (buat dicek, jangan diupload) */
export const BannerYTCek: React.FC = () => (
  <AbsoluteFill>
    <BannerYT />
    <div style={{ position: "absolute", left: 507, top: 508, width: 1546, height: 423, border: "6px dashed #E2574C" }} />
    <div style={{ position: "absolute", left: 0, top: 508, width: 2560, height: 423, border: "4px dashed #3E8FD8" }} />
  </AbsoluteFill>
);

// ------------------------------------------------------------------ WATERMARK YOUTUBE
// Ikon branding di pojok kanan bawah video (tombol subscribe). Persegi, latar transparan.
// YouTube nampilinnya kecil banget (±60–150 px), jadi isinya cuma kepala narator dalam lingkaran, tanpa tulisan.
export const WM = 600;

const KameraWM: React.FC = () => {
  const { camera } = useThree();
  const cam = camera as THREE.PerspectiveCamera;
  cam.position.set(0.05, 1.86, 3.7);
  cam.fov = 30;
  cam.updateProjectionMatrix();
  cam.lookAt(new THREE.Vector3(0, 1.86, 0));
  return null;
};

export const WatermarkYT: React.FC = () => (
  <AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}>
    <div
      style={{
        width: 560,
        height: 560,
        borderRadius: "50%",
        overflow: "hidden",
        position: "relative",
        border: "22px solid #1d1915",
        boxSizing: "border-box",
        background: "radial-gradient(circle at 50% 42%, #FFD69A 0%, #F8DFB4 45%, #F4ECDD 75%)",
      }}
    >
      <ThreeCanvas width={WM} height={WM} gl={{ antialias: true, alpha: true }} style={{ position: "absolute", left: -42, top: -30 }}>
        <KameraWM />
        <Cahaya />
        <Anak3D {...NARATOR} pos={[0, 0, 0]} rotY={-0.12} ekspresi="senyum" lirikKe={-0.1} />
      </ThreeCanvas>
    </div>
  </AbsoluteFill>
);
