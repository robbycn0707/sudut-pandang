// Pembungkus layar dunia 2D (dipakai mulai Part 9): kanvas SVG + kamera zoom, tag seri pojok, pil ajakan komen.
import React from "react";
import { spring, useCurrentFrame } from "remotion";
import { FPS, TEBAL } from "../tiga/kit";

/** kanvas SVG 1080x1920 + kamera 2D (zoom ke titik fx,fy) */
export const Layar: React.FC<{ zoom?: number; fx?: number; fy?: number; children: React.ReactNode }> = ({ zoom = 1, fx = 540, fy = 960, children }) => (
  <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0 }}>
    <g transform={`translate(540 960) scale(${zoom}) translate(${-fx} ${-fy})`}>{children}</g>
  </svg>
);

/** tag kecil pojok kiri atas, pengganti kartu judul */
export const TagSeri: React.FC<{ part: number }> = ({ part }) => (
  <div style={{ position: "absolute", left: 60, top: 96, padding: "8px 20px", borderRadius: 30, background: "rgba(29,25,21,.55)", fontFamily: TEBAL, fontWeight: 900, fontSize: 30, color: "#FFF3E2", letterSpacing: 2 }}>SULUNG · Part {part}</div>
);

/** pil ajakan komen */
export const PilKomen: React.FC<{ teks: string; top?: number }> = ({ teks, top = 1320 }) => {
  const fr = useCurrentFrame();
  const s = spring({ frame: fr, fps: FPS, config: { damping: 11, stiffness: 160 } });
  return (
    <div style={{ position: "absolute", left: 150, top, transform: `scale(${s})`, display: "flex", alignItems: "center", gap: 20, padding: "20px 38px", background: "#FFFDF6", border: "8px solid #1d1915", borderRadius: 60, boxShadow: "0 12px 0 rgba(0,0,0,.25)", fontFamily: TEBAL, fontWeight: 900, fontSize: 52, color: "#1d1915" }}>
      <svg width={60} height={56} viewBox="0 0 64 60"><path d="M6 6 H58 V40 H26 L12 54 V40 H6 Z" fill="#F2B544" stroke="#1d1915" strokeWidth={6} strokeLinejoin="round" /></svg>
      {teks}
    </div>
  );
};
