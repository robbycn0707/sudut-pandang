// "Dunia kedua": gaya ilustrasi vektor 2D datar (acuan REFERENSI/REFERENSI style 2.mp4, cuma gayanya, bukan karakternya).
// Langit gradasi, matahari bersinar, gunung berlapis, hutan pinus siluet, kabut, burung, kunang-kunang, karakter ramping bergaris tipis.
// Dipakai mulai SULUNG Ep 7 (gua "pindah dunia" pas ketemu dia) dan Babak 2.
import React from "react";

export const TINTA = "#2B2622";

// ------------------------------------------------------------------ KARAKTER 2D
export type Orang2DProps = {
  x: number; // posisi kaki (tengah) di layar
  y: number;
  skala?: number; // 1 = tinggi ±520 px
  kulit?: string;
  rambut?: string;
  gayaRambut?: "belahSamping" | "pendek" | "sebahu" | "panjang";
  rok?: string; // kalau diisi, pakai rok (warna) di atas kaki
  baju?: string;
  celana?: string;
  kacamata?: boolean;
  malu?: number; // 0..1 pipi merah
  senyum?: boolean;
  mataTutup?: boolean;
  lirik?: number; // -1..1
  nengok?: number; // -1..1 (kepala miring dikit)
  tanganKanan?: number; // 0 = turun, 1 = naik ke depan (pegang kamera)
  siluet?: string; // kalau diisi, digambar siluet satu warna
  napas?: number; // 0..1 naik turun badan
  opacity?: number;
  senyumLebar?: boolean; // senyum lebar kelihatan gigi + gingsul
  hp?: boolean; // pegang HP di tangan kanan (layar nyala)
  topi?: string; // warna topi baseball (gua yang sekarang)
  earphone?: boolean; // earphone kabel putih
  mulut?: number; // 0..1 mulut kebuka (nyanyi/ngomong), nimpa senyum
  tanpaTanganKiri?: boolean; // tangan kiri nggak digambar (diganti tangan yang digambar sendiri, misal pegang setang)
};

export const Orang2D: React.FC<Orang2DProps> = ({
  x, y, skala = 1, kulit = "#F8DCC8", rambut = "#211b17", gayaRambut = "belahSamping", baju = "#F4F1EA", celana = "#3E5C80",
  kacamata, malu = 0, senyum = true, mataTutup, lirik = 0, nengok = 0, tanganKanan = 0, siluet, napas = 0, opacity = 1, rok, senyumLebar, hp, topi, earphone, mulut = 0, tanpaTanganKiri,
}) => {
  const s = (c: string) => siluet ?? c;
  const garis = siluet ? siluet : TINTA;
  const sw = 4;
  const naik = napas * 3;
  const ex = lirik * 5;
  return (
    <g transform={`translate(${x} ${y}) scale(${skala})`} opacity={opacity}>
      {/* bayangan tanah */}
      {!siluet && <ellipse cx={0} cy={2} rx={70} ry={10} fill="rgba(40,20,10,.25)" />}
      {/* kaki */}
      {[-1, 1].map((k) => (
        <g key={k}>
          <rect x={k * 22 - 17} y={-235} width={34} height={225} rx={14} fill={s(celana)} stroke={garis} strokeWidth={sw} />
          <path d={`M${k * 22 - 22} -10 Q${k * 22 - 22} -26 ${k * 22} -26 Q${k * 22 + 26} -26 ${k * 22 + 26} -6 L${k * 22 + 26} 0 L${k * 22 - 22} 0 Z`} fill={s("#F7F5F0")} stroke={garis} strokeWidth={sw} />
        </g>
      ))}
      {rok && <path d="M-60 -235 L60 -235 L82 -95 Q0 -82 -82 -95 Z" fill={s(rok)} stroke={garis} strokeWidth={sw} strokeLinejoin="round" />}
      <g transform={`translate(0 ${-naik})`}>
        {gayaRambut === "panjang" && <path d="M-68 -500 Q-86 -380 -66 -300 Q0 -286 66 -300 Q86 -380 68 -500 Z" fill={s(rambut)} stroke={garis} strokeWidth={sw} />}
        {/* tangan kiri */}
        {!tanpaTanganKiri && (
          <>
            <rect x={-82} y={-392} width={30} height={170} rx={14} fill={s(baju)} stroke={garis} strokeWidth={sw} transform="rotate(6 -67 -392)" />
            <circle cx={-80} cy={-215} r={15} fill={s(kulit)} stroke={garis} strokeWidth={sw} />
          </>
        )}
        {/* badan */}
        <path d="M-60 -400 Q-66 -300 -58 -215 L58 -215 Q66 -300 60 -400 Q0 -414 -60 -400 Z" fill={s(baju)} stroke={garis} strokeWidth={sw} strokeLinejoin="round" />
        {!siluet && <path d="M-20 -404 Q0 -386 20 -404" fill="none" stroke={garis} strokeWidth={3} />}
        {/* tangan kanan (bisa naik pegang kamera) */}
        <g transform={`rotate(${-6 - tanganKanan * 62} 67 -392)`}>
          <rect x={52} y={-392} width={30} height={170} rx={14} fill={s(baju)} stroke={garis} strokeWidth={sw} />
          <circle cx={67} cy={-218} r={15} fill={s(kulit)} stroke={garis} strokeWidth={sw} />
          {hp && (
            <g transform="rotate(60 67 -218)">
              <rect x={44} y={-262} width={46} height={80} rx={8} fill="#1d1915" stroke={garis} strokeWidth={3} />
              <rect x={49} y={-255} width={36} height={64} rx={4} fill="#BFD9FF" />
            </g>
          )}
        </g>
        {/* leher + kepala */}
        <rect x={-13} y={-428} width={26} height={30} fill={s(kulit)} stroke={garis} strokeWidth={sw} />
        <g transform={`rotate(${nengok * 6} 0 -480)`}>
          {gayaRambut === "sebahu" && <path d="M-70 -500 Q-80 -420 -60 -392 L60 -392 Q80 -420 70 -500 Z" fill={s(rambut)} stroke={garis} strokeWidth={sw} />}
          {[-1, 1].map((k) => (
            <circle key={k} cx={k * 62} cy={-476} r={12} fill={s(kulit)} stroke={garis} strokeWidth={sw} />
          ))}
          <ellipse cx={0} cy={-482} rx={62} ry={66} fill={s(kulit)} stroke={garis} strokeWidth={sw} />
          {/* rambut */}
          {gayaRambut === "belahSamping" && (
            <path d="M-64 -486 Q-70 -560 -6 -556 Q66 -556 64 -486 Q50 -520 14 -522 Q-4 -508 -30 -518 Q-50 -510 -64 -486 Z" fill={s(rambut)} stroke={garis} strokeWidth={sw} strokeLinejoin="round" />
          )}
          {gayaRambut === "pendek" && <path d="M-63 -488 Q-62 -556 0 -556 Q62 -556 63 -488 Q40 -526 0 -524 Q-40 -526 -63 -488 Z" fill={s(rambut)} stroke={garis} strokeWidth={sw} />}
          {(gayaRambut === "sebahu" || gayaRambut === "panjang") && <path d="M-66 -470 Q-74 -560 0 -558 Q74 -560 66 -470 Q56 -520 20 -526 Q-30 -530 -66 -470 Z" fill={s(rambut)} stroke={garis} strokeWidth={sw} />}
          {!siluet && (
            <>
              {/* mata */}
              {[-1, 1].map((k) =>
                mataTutup ? (
                  <path key={k} d={`M${k * 22 - 8} -474 Q${k * 22} -467 ${k * 22 + 8} -474`} fill="none" stroke={TINTA} strokeWidth={4} strokeLinecap="round" />
                ) : (
                  <ellipse key={k} cx={k * 22 + ex} cy={-474} rx={6} ry={8} fill={TINTA} />
                ),
              )}
              {[-1, 1].map((k) => (
                <path key={`a${k}`} d={`M${k * 22 - 10} -494 L${k * 22 + 10} -495`} stroke={TINTA} strokeWidth={4} strokeLinecap="round" />
              ))}
              {/* mulut */}
              {mulut > 0.05 ? (
                <ellipse cx={0} cy={-445} rx={9 + mulut * 4} ry={3 + mulut * 10} fill="#7a2f2a" stroke={TINTA} strokeWidth={3.5} />
              ) : senyumLebar ? (
                <g>
                  <path d="M-18 -450 Q0 -428 18 -450 Z" fill="#7a2f2a" stroke={TINTA} strokeWidth={3.5} strokeLinejoin="round" />
                  <path d="M-15 -449 L15 -449 L13 -444 L-13 -444 Z" fill="#FFFFFF" />
                  <path d="M8 -449 L13 -449 L11 -441 Z" fill="#FFFFFF" stroke={TINTA} strokeWidth={1.5} />
                </g>
              ) : senyum ? <path d="M-12 -446 Q0 -436 12 -446" fill="none" stroke={TINTA} strokeWidth={4} strokeLinecap="round" /> : <path d="M-9 -444 L9 -444" stroke={TINTA} strokeWidth={4} strokeLinecap="round" />}
              {/* pipi merah */}
              {malu > 0 &&
                [-1, 1].map((k) => <ellipse key={`p${k}`} cx={k * 36} cy={-454} rx={13} ry={7} fill="#F08A8A" opacity={0.75 * malu} />)}
              {kacamata && (
                <g fill="none" stroke={TINTA} strokeWidth={3.5}>
                  <circle cx={-22} cy={-474} r={17} />
                  <circle cx={22} cy={-474} r={17} />
                  <path d="M-5 -476 Q0 -479 5 -476" />
                </g>
              )}
            </>
          )}
          {topi && (
            <g stroke={garis} strokeWidth={sw} strokeLinejoin="round">
              <path d="M-66 -494 Q-68 -572 0 -572 Q68 -572 66 -494 Q0 -508 -66 -494 Z" fill={s(topi)} />
              {!siluet && <path d="M0 -572 L0 -500" stroke="rgba(0,0,0,.18)" strokeWidth={3} fill="none" />}
              <path d="M-74 -496 Q0 -514 74 -496 Q60 -478 0 -482 Q-60 -478 -74 -496 Z" fill={s(topi)} />
            </g>
          )}
          {earphone && !siluet && (
            <g>
              {[-1, 1].map((k) => <ellipse key={k} cx={k * 60} cy={-470} rx={8} ry={10} fill="#FFFFFF" stroke={TINTA} strokeWidth={2.5} />)}
            </g>
          )}
        </g>
        {earphone && !siluet && (
          <path d={`M-60 -460 Q-50 -400 -8 -380 M60 -460 Q50 -400 8 -380 M0 -382 Q${10 + tanganKanan * 40} -300 ${67 + tanganKanan * 90} ${-218 - tanganKanan * 90}`} fill="none" stroke="#F4F4F4" strokeWidth={3} />
        )}
      </g>
    </g>
  );
};

/** kamera video di tripod */
export const Tripod2D: React.FC<{ x: number; y: number; skala?: number; rec?: boolean }> = ({ x, y, skala = 1, rec }) => (
  <g transform={`translate(${x} ${y}) scale(${skala})`} stroke={TINTA} strokeWidth={4} strokeLinejoin="round">
    <path d="M0 -300 L-55 0 M0 -300 L55 0 M0 -300 L0 0" fill="none" strokeWidth={6} />
    <rect x={-50} y={-360} width={100} height={64} rx={10} fill="#2F3238" />
    <rect x={44} y={-346} width={34} height={36} rx={6} fill="#3C4146" />
    <circle cx={86} cy={-328} r={14} fill="#9FC3E0" />
    {rec && <circle cx={-32} cy={-344} r={6} fill="#E2574C" stroke="none" />}
  </g>
);

// ------------------------------------------------------------------ LATAR
const RNG = (n: number) => {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
};

/** pohon pinus siluet */
const Pinus: React.FC<{ x: number; y: number; t: number; w: string }> = ({ x, y, t, w }) => (
  <path d={`M${x} ${y - t} L${x + t * 0.32} ${y - t * 0.55} L${x + t * 0.18} ${y - t * 0.55} L${x + t * 0.42} ${y - t * 0.1} L${x - t * 0.42} ${y - t * 0.1} L${x - t * 0.18} ${y - t * 0.55} L${x - t * 0.32} ${y - t * 0.55} Z M${x - 6} ${y - t * 0.1} L${x + 6} ${y - t * 0.1} L${x + 6} ${y} L${x - 6} ${y} Z`} fill={w} />
);

/**
 * Latar senja dunia 2D. `t` = waktu (detik) buat gerakan awan/burung/kunang-kunang. `geser` = paralaks kamera (px).
 * `matahari` = posisi matahari. `cahaya` 0..1 = seberapa terang/bersinar (momen ketemu dia).
 */
export const LatarSenja2D: React.FC<{ t: number; geser?: number; matahari?: [number, number]; cahaya?: number }> = ({ t, geser = 0, matahari = [700, 1080], cahaya = 0 }) => {
  const [mx, my] = matahari;
  return (
    <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0 }}>
      <defs>
        <linearGradient id="langit2d" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#2C2F5E" />
          <stop offset="0.3" stopColor="#6B4E86" />
          <stop offset="0.48" stopColor="#D97B7E" />
          <stop offset="0.58" stopColor="#F4A261" />
          <stop offset="0.64" stopColor="#FFD8A0" />
          <stop offset="1" stopColor="#FFE9C6" />
        </linearGradient>
        <radialGradient id="sinarMatahari">
          <stop offset="0" stopColor="#FFF6D8" stopOpacity="1" />
          <stop offset="0.25" stopColor="#FFE2A0" stopOpacity={0.75 + cahaya * 0.2} />
          <stop offset="0.6" stopColor="#FFB870" stopOpacity={0.25 + cahaya * 0.25} />
          <stop offset="1" stopColor="#FF9A60" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="tanah2d" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#B98E5E" />
          <stop offset="1" stopColor="#6E4E33" />
        </linearGradient>
        <linearGradient id="kabut2d" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#FFE4C4" stopOpacity="0" />
          <stop offset="0.5" stopColor="#FFE4C4" stopOpacity="0.55" />
          <stop offset="1" stopColor="#FFE4C4" stopOpacity="0" />
        </linearGradient>
      </defs>
      <rect x={0} y={0} width={1080} height={1920} fill="url(#langit2d)" />
      {/* bintang tipis di atas */}
      {[...Array(40)].map((_, i) => (
        <circle key={i} cx={RNG(i) * 1080} cy={RNG(i + 50) * 520} r={1.5 + RNG(i + 9) * 1.8} fill="#FFF8E6" opacity={0.25 + 0.5 * Math.abs(Math.sin(t * 1.5 + i))} />
      ))}
      {/* matahari + pendar */}
      <circle cx={mx} cy={my} r={420 + cahaya * 160} fill="url(#sinarMatahari)" />
      <circle cx={mx} cy={my} r={105} fill="#FFF1C9" />
      {/* awan */}
      {[0, 1, 2, 3].map((i) => {
        const cx = ((i * 330 + t * (12 + i * 4) + geser * 0.15) % 1400) - 160;
        const cy = 330 + i * 140;
        return (
          <g key={i} fill="#F8C6B8" opacity={0.75}>
            <ellipse cx={cx} cy={cy} rx={90} ry={26} />
            <ellipse cx={cx + 50} cy={cy - 16} rx={56} ry={24} />
            <ellipse cx={cx - 40} cy={cy - 10} rx={46} ry={20} />
          </g>
        );
      })}
      {/* gunung jauh */}
      <g transform={`translate(${geser * 0.2} 0)`}>
        <path d="M-200 1220 L60 990 L230 1110 L420 930 L640 1120 L820 1000 L1100 1180 L1300 1220 Z" fill="#A9788E" opacity={0.9} />
      </g>
      {/* bukit tengah */}
      <g transform={`translate(${geser * 0.4} 0)`}>
        <path d="M-200 1250 Q100 1140 330 1200 Q560 1250 760 1170 Q980 1100 1300 1230 L1300 1300 L-200 1300 Z" fill="#7E5C7E" />
      </g>
      {/* pinus */}
      <g transform={`translate(${geser * 0.6} 0)`}>
        {[...Array(26)].map((_, i) => (
          <Pinus key={i} x={-120 + i * 52 + RNG(i) * 20} y={1290} t={110 + RNG(i * 3) * 90} w="#4A3858" />
        ))}
      </g>
      {/* kabut */}
      <rect x={0} y={1180} width={1080} height={180} fill="url(#kabut2d)" />
      {/* tanah */}
      <path d="M-50 1300 Q540 1260 1130 1300 L1130 1920 L-50 1920 Z" fill="url(#tanah2d)" />
      {[...Array(30)].map((_, i) => {
        const gx = RNG(i * 7) * 1080;
        const gy = 1340 + RNG(i * 11) * 500;
        return <path key={i} d={`M${gx} ${gy} l-6 -16 M${gx} ${gy} l0 -20 M${gx} ${gy} l6 -16`} stroke="#5E4129" strokeWidth={3} strokeLinecap="round" />;
      })}
      {/* burung */}
      {[0, 1, 2].map((i) => {
        const bx = ((t * 60 + i * 90) % 1300) - 100;
        const by = 640 + i * 40 + Math.sin(t * 2 + i) * 10;
        const kepak = Math.sin(t * 10 + i) * 8;
        return <path key={i} d={`M${bx - 18} ${by - kepak} Q${bx - 8} ${by - 6} ${bx} ${by} Q${bx + 8} ${by - 6} ${bx + 18} ${by - kepak}`} fill="none" stroke="#3A2E48" strokeWidth={3.5} strokeLinecap="round" />;
      })}
    </svg>
  );
};

/** kunang-kunang / debu cahaya di dunia 2D */
export const Kilau2D: React.FC<{ t: number; n?: number }> = ({ t, n = 24 }) => (
  <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, mixBlendMode: "screen" }}>
    {[...Array(n)].map((_, i) => {
      const x = (RNG(i * 2.3) * 1080 + Math.sin(t * 0.6 + i) * 40) % 1080;
      const y = 900 + ((RNG(i * 4.1) * 900 - t * 22 * (0.4 + RNG(i))) % 900 + 900) % 900;
      return <circle key={i} cx={x} cy={y} r={3 + RNG(i * 6) * 4} fill="#FFE9A8" opacity={0.3 + 0.6 * Math.abs(Math.sin(t * 2 + i))} />;
    })}
  </svg>
);
