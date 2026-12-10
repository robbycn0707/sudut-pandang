// Properti dunia 2D buat SULUNG Part 11: konser kampus malam, post-it, gelembung kata, cermin.
import React from "react";
import { Orang2D, type Orang2DProps, TINTA } from "./Dunia2D";
import { campur } from "./Jalan2D";

const RNG = (n: number) => {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
};
const WARNA_LAMPU = ["#FF6FA8", "#6FC8FF", "#FFD36F", "#B48CFF", "#7CFFB2"];

/**
 * Konser kampus malam. `t` waktu, `beku` 0..1 = kerumunan diam & abu (cuma depan yang berwarna),
 * `lampu` jumlah lampu sorot yang nyala (0..5), `meriah` 0..1 = tangan naik & lompat.
 */
export const Konser2D: React.FC<{ t: number; beku?: number; lampu?: number; meriah?: number; redup?: number }> = ({ t, beku = 0, lampu = 5, meriah = 0.6, redup = 0 }) => {
  const gerak = 1 - beku;
  const tt = t * gerak;
  return (
    <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0 }}>
      <defs>
        <linearGradient id="kLangit" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={campur("#0B0F24", "#141414", beku)} />
          <stop offset="0.6" stopColor={campur("#26184A", "#202020", beku)} />
          <stop offset="1" stopColor={campur("#4A2050", "#2A2A2A", beku)} />
        </linearGradient>
        {WARNA_LAMPU.map((w, i) => (
          <linearGradient key={i} id={`kSorot${i}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={campur(w, "#BBBBBB", beku)} stopOpacity="0.7" />
            <stop offset="1" stopColor={campur(w, "#BBBBBB", beku)} stopOpacity="0" />
          </linearGradient>
        ))}
      </defs>
      <rect width={1080} height={1920} fill="url(#kLangit)" />
      {[...Array(40)].map((_, i) => (
        <circle key={i} cx={RNG(i) * 1080} cy={RNG(i + 40) * 500} r={1.5 + RNG(i + 3) * 1.5} fill="#FFF8E6" opacity={0.3 + 0.4 * Math.abs(Math.sin(t * 1.2 + i))} />
      ))}
      {/* panggung */}
      <rect x={60} y={720} width={960} height={40} fill="#2B2230" stroke={TINTA} strokeWidth={4} />
      <rect x={60} y={500} width={960} height={220} fill={campur("#3A2246", "#2E2E2E", beku)} />
      <path d="M40 500 L1040 500 L1040 470 L40 470 Z" fill="#1B1420" />
      {/* band siluet */}
      {[220, 420, 640, 860].map((bx, i) => (
        <g key={i} transform={`translate(${bx} ${720 + Math.abs(Math.sin(tt * 6 + i)) * -10}) scale(0.38)`}>
          <Orang2D x={0} y={0} siluet="#0E0A14" gayaRambut={i === 1 ? "sebahu" : "pendek"} tanganKanan={i === 2 ? 0.8 : 0.3 + 0.2 * Math.sin(tt * 8 + i)} />
        </g>
      ))}
      {/* lampu sorot */}
      {WARNA_LAMPU.slice(0, Math.max(0, Math.min(5, lampu))).map((_, i) => {
        const x0 = 140 + i * 200;
        const sud = Math.sin(tt * 0.9 + i * 1.3) * 26;
        return (
          <g key={i} opacity={1 - redup * 0.7}>
            <path transform={`rotate(${sud} ${x0} 470)`} d={`M${x0 - 14} 470 L${x0 - 210} 1900 L${x0 + 210} 1900 L${x0 + 14} 470 Z`} fill={`url(#kSorot${i})`} />
            <circle cx={x0} cy={470} r={16} fill={campur(WARNA_LAMPU[i], "#DDDDDD", beku)} stroke={TINTA} strokeWidth={3} />
          </g>
        );
      })}
      {/* kerumunan: 3 baris kepala + tangan */}
      {[0, 1, 2].map((row) => {
        const y = 1010 + row * 170;
        const n = 9 - row;
        const w = row === 2 ? "#120C18" : row === 1 ? "#1E1528" : "#2A1E36";
        return (
          <g key={row}>
            {[...Array(n + 2)].map((_, i) => {
              const x = -60 + (i * 1200) / n + RNG(row * 17 + i) * 60;
              const lompat = Math.max(0, Math.sin(tt * 7 + i * 1.7 + row)) * 18 * meriah;
              const tangan = RNG(row * 31 + i) < 0.5 * (meriah + 0.3);
              const sk = 1 + row * 0.35;
              return (
                <g key={i} transform={`translate(${x} ${y - lompat}) scale(${sk})`} fill={w}>
                  <circle cx={0} cy={-80} r={34} />
                  <path d="M-60 0 Q-58 -46 0 -48 Q58 -46 60 0 L60 200 L-60 200 Z" />
                  {tangan && <path d={`M30 -40 L${60 + Math.sin(tt * 9 + i) * 14} -170`} stroke={w} strokeWidth={22} strokeLinecap="round" />}
                </g>
              );
            })}
          </g>
        );
      })}
      {beku > 0 && <rect width={1080} height={1920} fill="#000" opacity={beku * 0.25} />}
    </svg>
  );
};

/** confetti meledak dari bawah. `p` 0..1 progres sejak meledak */
export const Confetti2D: React.FC<{ p: number; n?: number }> = ({ p, n = 70 }) => {
  if (p <= 0) return null;
  return (
    <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0 }}>
      {[...Array(n)].map((_, i) => {
        const a = (-60 - RNG(i) * 60) * (Math.PI / 180) * (i % 2 ? 1 : -1) - Math.PI / 2 * 0;
        const v = 1300 + RNG(i + 9) * 900;
        const x0 = 540 + (RNG(i + 3) - 0.5) * 500;
        const vx = Math.cos(a) * v * (i % 2 ? 0.5 : -0.5);
        const vy = -Math.abs(Math.sin(a) * v);
        const tt = p * 2.2;
        const x = x0 + vx * tt * 0.5;
        const y = 1700 + vy * tt + 900 * tt * tt;
        return (
          <rect key={i} x={x} y={y} width={18} height={30} rx={4} fill={["#FF6FA8", "#FFD36F", "#6FC8FF", "#7CFFB2", "#FFFFFF"][i % 5]}
            transform={`rotate(${tt * 400 * (RNG(i) - 0.5)} ${x + 9} ${y + 15})`} opacity={Math.max(0, 1 - p * 0.6)} />
        );
      })}
    </svg>
  );
};

/** post-it kuning ditempel (SVG group). `p` 0..1 = progres nempel */
export const PostIt2D: React.FC<{ x: number; y: number; teks: string; rot?: number; p?: number; w?: number }> = ({ x, y, teks, rot = -6, p = 1, w = 300 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${0.6 + 0.4 * p})`} opacity={p}>
    <rect x={-w / 2 + 8} y={-70 + 10} width={w} height={140} fill="rgba(0,0,0,.25)" />
    <rect x={-w / 2} y={-70} width={w} height={140} fill="#FFE27A" stroke={TINTA} strokeWidth={4} />
    <rect x={-w / 2} y={-70} width={w} height={24} fill="#F6D058" />
    <text x={0} y={22} textAnchor="middle" fontFamily="Caveat, 'Comic Sans MS', cursive" fontWeight={700} fontSize={teks.length > 10 ? 50 : 62} fill="#3A2E1E">{teks}</text>
  </g>
);

/** gelembung kata (SVG group) */
export const GelembungKata2D: React.FC<{ x: number; y: number; teks: string; s?: number; warna?: string; ekor?: "kiri" | "kanan" }> = ({ x, y, teks, s = 1, warna = "#FFFDF6", ekor = "kiri" }) => {
  const w = Math.max(200, teks.length * 34 + 80);
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d={ekor === "kiri" ? `M${-w / 2 + 50} 40 L${-w / 2 + 20} 100 L${-w / 2 + 110} 40 Z` : `M${w / 2 - 50} 40 L${w / 2 - 20} 100 L${w / 2 - 110} 40 Z`} fill={warna} stroke={TINTA} strokeWidth={6} strokeLinejoin="round" />
      <rect x={-w / 2} y={-60} width={w} height={110} rx={55} fill={warna} stroke={TINTA} strokeWidth={6} />
      <text x={0} y={16} textAnchor="middle" fontFamily="Montserrat, Arial Black" fontWeight={900} fontSize={52} fill={TINTA}>{teks}</text>
    </g>
  );
};

/** kamar kos siang + cermin. Di cermin kelihatan muka gua (pantulan), di depan kepala gua dari belakang */
export const Cermin2D: React.FC<{ t: number; o: Omit<Orang2DProps, "x" | "y">; geleng?: number }> = ({ t, o, geleng = 0 }) => (
  <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0 }}>
    <defs>
      <clipPath id="kaca"><rect x={250} y={300} width={580} height={1000} rx={40} /></clipPath>
      <linearGradient id="kacaKilau" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="#FFFFFF" stopOpacity="0" />
        <stop offset="0.5" stopColor="#FFFFFF" stopOpacity="0.35" />
        <stop offset="1" stopColor="#FFFFFF" stopOpacity="0" />
      </linearGradient>
    </defs>
    <rect width={1080} height={1920} fill="#F3E3CC" />
    {/* cahaya jendela siang */}
    <path d="M0 200 L360 200 L620 1920 L0 1920 Z" fill="#FFF6DE" opacity={0.6} />
    <rect x={220} y={270} width={640} height={1060} rx={56} fill="#B98E5E" stroke={TINTA} strokeWidth={6} />
    <g clipPath="url(#kaca)">
      <rect x={250} y={300} width={580} height={1000} fill="#DCEBF2" />
      <rect x={250} y={900} width={580} height={400} fill="#EAD7BD" />
      <g transform={`translate(${geleng * 18} 0)`}>
        <Orang2D x={540} y={1540} skala={1.45} {...o} nengok={geleng} />
      </g>
      <path d="M300 300 L520 300 L330 1300 L250 1300 Z" fill="url(#kacaKilau)" />
    </g>
    {/* kepala & bahu gua dari belakang (depan cermin) */}
    <g transform="translate(540 1930)">
      <path d="M-330 0 Q-320 -260 0 -280 Q320 -260 330 0 Z" fill={o.baju ?? "#F4F1EA"} stroke={TINTA} strokeWidth={6} />
      <ellipse cx={0} cy={-380} rx={150} ry={165} fill={o.rambut ?? "#211b17"} stroke={TINTA} strokeWidth={6} />
    </g>
    <rect x={0} y={1820} width={1080} height={8} fill="rgba(0,0,0,.08)" />
    {/* jam dinding siang */}
    <g transform={`translate(940 360)`}>
      <circle r={70} fill="#FFFDF6" stroke={TINTA} strokeWidth={6} />
      <path d={`M0 0 L0 -46 M0 0 L${Math.sin(t) * 40} ${-Math.cos(t) * 40}`} stroke={TINTA} strokeWidth={6} strokeLinecap="round" />
    </g>
  </svg>
);
