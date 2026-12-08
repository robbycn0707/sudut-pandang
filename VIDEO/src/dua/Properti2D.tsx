// Properti & set dunia 2D (Babak 2 DIA). Gaya vektor datar, garis tipis TINTA.
import React from "react";
import { TINTA } from "./Dunia2D";

const RNG = (n: number) => {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
};

/** langit gradasi sederhana (tanpa gunung) */
export const Langit2D: React.FC<{ stops: [number, string][]; id: string }> = ({ stops, id }) => (
  <>
    <defs>
      <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
        {stops.map(([o, c], i) => (
          <stop key={i} offset={o} stopColor={c} />
        ))}
      </linearGradient>
    </defs>
    <rect x={-400} y={-400} width={1880} height={2720} fill={`url(#${id})`} />
  </>
);

/** gedung kos 2 lantai (tampak depan), kaki di y */
export const Kos2D: React.FC<{ x: number; y: number; skala?: number; lampu?: number }> = ({ x, y, skala = 1, lampu = 0 }) => (
  <g transform={`translate(${x} ${y}) scale(${skala})`} stroke={TINTA} strokeWidth={4} strokeLinejoin="round">
    <rect x={-330} y={-560} width={660} height={560} fill="#EAD9BD" />
    <path d="M-370 -560 L0 -700 L370 -560 Z" fill="#C46A4A" />
    <rect x={-340} y={-290} width={680} height={22} fill="#D9C3A0" />
    {[-1, 0, 1].map((k) => (
      <g key={k}>
        <rect x={k * 210 - 60} y={-500} width={120} height={150} fill={lampu > 0 ? "#FFE4A8" : "#A9C4D8"} />
        <path d={`M${k * 210} -500 L${k * 210} -350 M${k * 210 - 60} -425 L${k * 210 + 60} -425`} strokeWidth={3} />
      </g>
    ))}
    {[-1, 1].map((k) => (
      <rect key={k} x={k * 210 - 60} y={-230} width={120} height={140} fill={lampu > 0 ? "#FFE4A8" : "#A9C4D8"} />
    ))}
    <rect x={-55} y={-240} width={110} height={240} fill="#8B5A3C" />
    <circle cx={35} cy={-120} r={6} fill="#E3B23C" />
    {/* pagar */}
    {[...Array(15)].map((_, i) => (
      <rect key={i} x={-420 + i * 60} y={-90} width={14} height={90} fill="#F4F1EA" strokeWidth={3} />
    ))}
    <rect x={-430} y={-70} width={860} height={12} fill="#F4F1EA" strokeWidth={3} />
  </g>
);

/** lampu syuting (softbox) */
export const Softbox2D: React.FC<{ x: number; y: number; skala?: number; nyala?: number }> = ({ x, y, skala = 1, nyala = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${skala})`} stroke={TINTA} strokeWidth={4} strokeLinejoin="round">
    <circle cx={10} cy={-420} r={170} fill="#FFF3D0" opacity={0.25 * nyala} stroke="none" />
    <path d="M0 -330 L-50 0 M0 -330 L50 0 M0 -330 L0 0" fill="none" strokeWidth={5} />
    <path d="M-70 -500 L90 -470 L90 -360 L-70 -330 Z" fill="#2F3238" />
    <path d="M70 -468 L90 -470 L90 -360 L70 -362 Z" fill={nyala > 0 ? "#FFF8E0" : "#CFCFCF"} />
  </g>
);

/** tangan nunjuk dari luar frame (klien iseng), masuk dari kanan */
export const TanganTunjuk2D: React.FC<{ x: number; y: number; goyang?: number; skala?: number }> = ({ x, y, goyang = 0, skala = 1 }) => (
  <g transform={`translate(${x} ${y}) rotate(${goyang}) scale(${skala})`} stroke={TINTA} strokeWidth={4} strokeLinejoin="round">
    <rect x={0} y={-22} width={420} height={44} rx={22} fill="#C46A4A" />
    <circle cx={-6} cy={0} r={30} fill="#F2CDB4" />
    <rect x={-70} y={-12} width={64} height={22} rx={11} fill="#F2CDB4" />
  </g>
);

/** gelembung tawa / celetukan orang sekitar */
export const Celetuk2D: React.FC<{ x: number; y: number; teks: string; s?: number; rot?: number }> = ({ x, y, teks, s = 1, rot = 0 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    <rect x={-teks.length * 21 - 30} y={-50} width={teks.length * 42 + 60} height={100} rx={50} fill="#FFFDF6" stroke={TINTA} strokeWidth={6} />
    <path d="M-10 48 L-30 86 L18 48 Z" fill="#FFFDF6" stroke={TINTA} strokeWidth={6} strokeLinejoin="round" />
    <rect x={-14} y={40} width={36} height={14} fill="#FFFDF6" />
    <text x={0} y={18} textAnchor="middle" fontFamily="Montserrat, Arial Black, sans-serif" fontWeight={900} fontSize={52} fill={TINTA}>
      {teks}
    </text>
  </g>
);

/** kelopak bunga / hati kecil melayang (momen baper) */
export const Kelopak2D: React.FC<{ t: number; n?: number; warna?: string }> = ({ t, n = 18, warna = "#F6A9B8" }) => (
  <g>
    {[...Array(n)].map((_, i) => {
      const x = (RNG(i * 3.1) * 1180 + Math.sin(t * 0.8 + i) * 60 + t * 30) % 1180 - 50;
      const y = (RNG(i * 5.3) * 1920 + t * (60 + RNG(i) * 50)) % 1920;
      const r = t * 60 * (i % 2 ? 1 : -1) + i * 40;
      return <ellipse key={i} cx={x} cy={y} rx={14} ry={8} fill={warna} opacity={0.8} transform={`rotate(${r} ${x} ${y})`} />;
    })}
  </g>
);

/** kamar kos malam (interior), lantai di y 1500 */
export const KamarMalam2D: React.FC<{ t: number }> = ({ t }) => (
  <g stroke={TINTA} strokeWidth={4} strokeLinejoin="round">
    <rect x={-400} y={-400} width={1880} height={2720} fill="#2C3555" stroke="none" />
    <rect x={-400} y={1500} width={1880} height={900} fill="#3B3F5C" stroke="none" />
    {/* jendela + bulan */}
    <rect x={90} y={360} width={360} height={420} fill="#141B33" />
    <circle cx={330} cy={470} r={46} fill="#FFF3C9" stroke="none" />
    {[...Array(9)].map((_, i) => (
      <circle key={i} cx={120 + RNG(i) * 300} cy={400 + RNG(i + 9) * 340} r={3} fill="#FFF8E6" stroke="none" opacity={0.4 + 0.5 * Math.abs(Math.sin(t * 2 + i))} />
    ))}
    <path d="M270 360 L270 780 M90 570 L450 570" strokeWidth={6} />
    {/* kasur */}
    <rect x={560} y={1290} width={560} height={210} rx={20} fill="#C9D3E6" />
    <rect x={580} y={1230} width={170} height={80} rx={30} fill="#F4F1EA" />
    <rect x={560} y={1450} width={560} height={60} fill="#8B6A55" />
    {/* lampu tidur */}
    <circle cx={950} cy={980} r={160} fill="#FFD9A0" opacity={0.18} stroke="none" />
  </g>
);

/** layar HP: profil generik (nama & foto disensor), tombol ikuti */
export const LayarProfil2D: React.FC<{ diikuti: boolean; tekan?: number }> = ({ diikuti, tekan = 0 }) => (
  <g stroke={TINTA} strokeWidth={6} strokeLinejoin="round">
    <rect x={190} y={230} width={700} height={1300} rx={70} fill="#1d1915" />
    <rect x={220} y={300} width={640} height={1160} rx={30} fill="#FFFDF6" strokeWidth={0} />
    <circle cx={540} cy={520} r={110} fill="#F6C9B8" />
    <circle cx={540} cy={520} r={110} fill="url(#sensor)" strokeWidth={0} />
    <rect x={370} y={670} width={340} height={46} rx={23} fill="#E9D6C8" strokeWidth={0} />
    <rect x={410} y={740} width={260} height={30} rx={15} fill="#EFE6DC" strokeWidth={0} />
    {[0, 1, 2].map((i) => (
      <g key={i}>
        <rect x={290 + i * 180} y={810} width={140} height={34} rx={8} fill="#EFE6DC" strokeWidth={0} />
      </g>
    ))}
    <rect x={300} y={880} width={480} height={90} rx={45} fill={diikuti ? "#EFE6DC" : "#E08A2E"} transform={`translate(540 925) scale(${1 - tekan * 0.08}) translate(-540 -925)`} />
    <text x={540} y={942} textAnchor="middle" fontFamily="Montserrat, Arial Black, sans-serif" fontWeight={900} fontSize={44} fill={diikuti ? TINTA : "#FFFFFF"} stroke="none">
      {diikuti ? "Mengikuti" : "Ikuti"}
    </text>
    {[...Array(6)].map((_, i) => (
      <rect key={i} x={240 + (i % 3) * 205} y={1010 + Math.floor(i / 3) * 210} width={195} height={200} fill={["#F6C9B8", "#F3E1C6", "#D9C3E6"][i % 3]} strokeWidth={0} />
    ))}
    <defs>
      <pattern id="sensor" width="22" height="22" patternUnits="userSpaceOnUse">
        <rect width="11" height="11" fill="#E9B7A6" />
        <rect x="11" y="11" width="11" height="11" fill="#E9B7A6" />
      </pattern>
    </defs>
  </g>
);

const BULAN = ["JAN", "FEB", "MAR", "APR", "MEI", "JUN", "JUL", "AGU", "SEP", "OKT", "NOV", "DES"];
/** kalender dinding yang lembarannya sobek satu-satu. `sobek` = jumlah lembar yang udah lepas (boleh pecahan) */
export const Kalender2D: React.FC<{ x: number; y: number; sobek: number; mulai?: number; skala?: number }> = ({ x, y, sobek, mulai = 0, skala = 1 }) => {
  const n = Math.floor(sobek);
  const p = sobek - n;
  const lembar = (i: number, dx = 0, dy = 0, r = 0, o = 1) => (
    <g key={i} transform={`translate(${dx} ${dy}) rotate(${r} 0 0)`} opacity={o}>
      <rect x={-120} y={-30} width={240} height={250} fill="#FFFDF6" stroke={TINTA} strokeWidth={4} />
      <rect x={-120} y={-30} width={240} height={70} fill="#E2574C" stroke={TINTA} strokeWidth={4} />
      <text x={0} y={22} textAnchor="middle" fontFamily="Montserrat, Arial Black, sans-serif" fontWeight={900} fontSize={44} fill="#FFFFFF">
        {BULAN[(mulai + i) % 12]}
      </text>
      {[...Array(15)].map((_, k) => (
        <rect key={k} x={-100 + (k % 5) * 42} y={60 + Math.floor(k / 5) * 46} width={30} height={30} fill="#EFE6DC" />
      ))}
    </g>
  );
  return (
    <g transform={`translate(${x} ${y}) scale(${skala})`}>
      <rect x={-130} y={-60} width={260} height={30} rx={8} fill="#8B5A3C" stroke={TINTA} strokeWidth={4} />
      {lembar(n + 1)}
      {lembar(n, p * 160, p * p * 700, p * 70, 1 - p)}
    </g>
  );
};

/** gedung kampus bertiang (tampak depan), kaki di y */
export const Kampus2D: React.FC<{ x: number; y: number; skala?: number }> = ({ x, y, skala = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${skala})`} stroke={TINTA} strokeWidth={4} strokeLinejoin="round">
    <path d="M-380 -560 L0 -720 L380 -560 Z" fill="#E9E2D3" />
    <circle cx={0} cy={-620} r={34} fill="#9FC3E0" />
    <rect x={-360} y={-560} width={720} height={40} fill="#DCD3C0" />
    {[...Array(7)].map((_, i) => (
      <rect key={i} x={-330 + i * 105} y={-520} width={46} height={430} fill="#F2EDE2" />
    ))}
    {[0, 1, 2].map((i) => (
      <rect key={`t${i}`} x={-380 - i * 25} y={-90 + i * 30} width={760 + i * 50} height={30} fill="#DCD3C0" />
    ))}
  </g>
);

/** pohon bulat */
export const Pohon2D: React.FC<{ x: number; y: number; skala?: number; warna?: string }> = ({ x, y, skala = 1, warna = "#5E9E5A" }) => (
  <g transform={`translate(${x} ${y}) scale(${skala})`} stroke={TINTA} strokeWidth={4}>
    <rect x={-16} y={-260} width={32} height={260} fill="#7A5A3E" />
    <circle cx={0} cy={-330} r={130} fill={warna} />
    <circle cx={-80} cy={-270} r={80} fill={warna} />
    <circle cx={80} cy={-270} r={80} fill={warna} />
  </g>
);

/** layar HP: chat DM generik (lawan bicara disensor). `ketikan` = teks di kolom ketik, `pesan` = gelembung yang udah terkirim */
export const LayarChat2D: React.FC<{ ketikan: string; kursor: boolean; pesan: { teks: string; dari: "gua" | "dia"; blur?: boolean; o?: number }[] }> = ({ ketikan, kursor, pesan }) => (
  <g stroke={TINTA} strokeWidth={6} strokeLinejoin="round">
    <rect x={190} y={230} width={700} height={1300} rx={70} fill="#1d1915" />
    <rect x={220} y={300} width={640} height={1160} rx={30} fill="#FFFDF6" strokeWidth={0} />
    <rect x={220} y={300} width={640} height={130} rx={30} fill="#F3E6DA" strokeWidth={0} />
    <circle cx={300} cy={365} r={40} fill="#E9B7A6" strokeWidth={0} />
    <rect x={360} y={345} width={220} height={36} rx={18} fill="#E2CFC2" strokeWidth={0} />
    {pesan.map((m, i) => {
      const y = 520 + i * 150;
      const w = Math.min(520, 60 + m.teks.length * 24);
      const x = m.dari === "gua" ? 830 - w : 250;
      return (
        <g key={i} opacity={m.o ?? 1}>
          <rect x={x} y={y} width={w} height={96} rx={44} fill={m.dari === "gua" ? "#E08A2E" : "#EDE3DA"} strokeWidth={0} />
          {m.blur ? (
            <>
              <rect x={x + 30} y={y + 28} width={w - 140} height={18} rx={9} fill="#CDBFB2" strokeWidth={0} />
              <rect x={x + 30} y={y + 56} width={w - 200} height={14} rx={7} fill="#D8CCC0" strokeWidth={0} />
            </>
          ) : (
            <text x={x + w / 2} y={y + 62} textAnchor="middle" fontFamily="Montserrat, Arial Black, sans-serif" fontWeight={800} fontSize={40} fill={m.dari === "gua" ? "#FFFFFF" : TINTA} stroke="none">
              {m.teks}
            </text>
          )}
        </g>
      );
    })}
    <rect x={250} y={1340} width={580} height={90} rx={45} fill="#FFFFFF" strokeWidth={4} />
    <text x={290} y={1398} fontFamily="Montserrat, Arial, sans-serif" fontWeight={700} fontSize={38} fill={TINTA} stroke="none">
      {ketikan}
      {kursor ? "|" : ""}
    </text>
  </g>
);

/** bioskop gelap: layar bersinar di atas, deretan kursi */
export const Bioskop2D: React.FC<{ t: number }> = ({ t }) => (
  <g stroke={TINTA} strokeWidth={4}>
    <rect x={-400} y={-400} width={1880} height={2720} fill="#15121C" stroke="none" />
    <path d="M60 140 L1020 140 L960 560 L120 560 Z" fill="#CFE0F2" opacity={0.85 + 0.1 * Math.sin(t * 3)} />
    <path d="M120 560 L960 560 L1300 1700 L-220 1700 Z" fill="#9FB8D8" opacity={0.08} stroke="none" />
    {[0, 1].map((r) => (
      <g key={r}>
        {[...Array(7)].map((_, i) => (
          <rect key={i} x={-60 + i * 180 + r * 40} y={1520 + r * 160} width={160} height={200} rx={30} fill="#5A2E3A" />
        ))}
      </g>
    ))}
  </g>
);
