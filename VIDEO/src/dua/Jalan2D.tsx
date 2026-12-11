// Properti dunia 2D buat adegan jalan & motor (mulai SULUNG Part 10).
// Motor matic berdua (gua nyetir, dia di belakang), jalan kota senja→malam, lampu merah, spion, speedometer, layar playlist, not musik.
import React from "react";
import { Orang2D, type Orang2DProps, TINTA } from "./Dunia2D";

const RNG = (n: number) => {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
};
const hex = (c: string) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
/** campur dua warna hex, p 0..1 */
export const campur = (a: string, b: string, p: number) => {
  const A = hex(a);
  const B = hex(b);
  return `rgb(${A.map((v, i) => Math.round(v + (B[i] - v) * p)).join(",")})`;
};

// ------------------------------------------------------------------ MOTOR
type Pengendara = Omit<Orang2DProps, "x" | "y">;

/** satu pengendara duduk: badan atas pakai Orang2D (dipotong di pinggul), paha & betis digambar sendiri */
const Duduk: React.FC<{ x: number; jok: number; o: Pengendara; id: string; lutut?: number; duaTangan?: boolean }> = ({ x, jok, o, id, lutut = 110, duaTangan }) => {
  const celana = o.siluet ?? o.celana ?? "#3E5C80";
  const garis = o.siluet ?? TINTA;
  return (
    <g>
      <defs>
        <clipPath id={id}>
          <rect x={x - 400} y={jok - 900} width={800} height={900 + 6} />
        </clipPath>
      </defs>
      {/* paha ke depan, betis turun ke pijakan */}
      <rect x={x - 20} y={jok - 34} width={lutut + 30} height={40} rx={18} fill={celana} stroke={garis} strokeWidth={4} />
      <rect x={x + lutut - 22} y={jok - 30} width={36} height={150} rx={15} fill={celana} stroke={garis} strokeWidth={4} />
      <path d={`M${x + lutut - 26} ${jok + 118} q0 -14 22 -14 q30 0 30 18 l0 6 l-52 0 z`} fill={o.siluet ?? "#F7F5F0"} stroke={garis} strokeWidth={4} />
      <g clipPath={`url(#${id})`}>
        <Orang2D x={x} y={jok + 235} {...o} tanpaTanganKiri={duaTangan} />
      </g>
      {duaTangan && (
        // tangan kiri nyilang di depan badan, megang setang
        <g strokeLinecap="round" fill="none">
          <path d={`M${x - 52} ${jok - 148} Q${x + 40} ${jok - 62} ${x + 196} ${jok - 98}`} stroke={garis} strokeWidth={38} />
          <path d={`M${x - 52} ${jok - 148} Q${x + 40} ${jok - 62} ${x + 196} ${jok - 98}`} stroke={o.siluet ?? o.baju ?? "#F4F1EA"} strokeWidth={30} />
          <circle cx={x + 200} cy={jok - 98} r={15} fill={o.siluet ?? o.kulit ?? "#F8DCC8"} stroke={garis} strokeWidth={4} />
        </g>
      )}
    </g>
  );
};

/**
 * Motor matic dilihat dari samping, hadap kanan. (x,y) = titik tengah di tanah.
 * `putar` = sudut roda (derajat), `gua`/`dia` = props pengendara (dia boleh kosong).
 * `rambut` 0..1 = rambut dia kebawa angin, `lampu` 0..1 = lampu depan nyala.
 */
export const Motor2D: React.FC<{
  x: number; y: number; skala?: number; putar?: number; gua?: Pengendara; dia?: Pengendara; rambut?: number; lampu?: number; t?: number; id?: string; warna?: string;
}> = ({ x, y, skala = 1, putar = 0, gua, dia, rambut = 0.6, lampu = 0, t = 0, id = "m", warna = "#C8553D" }) => {
  const jok = -262;
  const Roda: React.FC<{ cx: number }> = ({ cx }) => (
    <g transform={`translate(${cx} -82)`}>
      <circle r={82} fill="#26221F" stroke={TINTA} strokeWidth={5} />
      <circle r={50} fill="#9A9EA6" stroke={TINTA} strokeWidth={4} />
      <g transform={`rotate(${putar})`} stroke="#5D6168" strokeWidth={6} strokeLinecap="round">
        {[0, 72, 144, 216, 288].map((a) => (
          <path key={a} d={`M0 0 L${Math.cos((a * Math.PI) / 180) * 44} ${Math.sin((a * Math.PI) / 180) * 44}`} />
        ))}
      </g>
      <circle r={12} fill="#D9DCE0" stroke={TINTA} strokeWidth={3} />
    </g>
  );
  const kibas = Math.sin(t * 9) * 10;
  return (
    <g transform={`translate(${x} ${y}) scale(${skala})`}>
      <ellipse cx={0} cy={4} rx={330} ry={18} fill="rgba(20,10,20,.28)" />
      {/* sorot lampu depan */}
      {lampu > 0 && <path d="M275 -318 L760 -430 L760 -150 Z" fill="#FFF1B8" opacity={0.22 * lampu} />}
      {/* rambut dia kebawa angin (di belakang badan) */}
      {dia && (
        <path
          d={`M-200 -505 Q${-290 - rambut * 60} ${-470 + kibas} ${-330 - rambut * 110} ${-420 + kibas * 1.6} Q${-280 - rambut * 60} ${-430 - kibas * 0.5} -230 -400 Z`}
          fill={dia.siluet ?? dia.rambut ?? "#211b17"}
        />
      )}
      {dia && (
        <g style={{ filter: "drop-shadow(0 0 5px rgba(255,214,190,.8)) drop-shadow(0 0 14px rgba(255,190,170,.35))" }}>
          <Duduk x={-185} jok={jok - 6} o={{ ...dia, tanganKanan: dia.tanganKanan ?? 0.5 }} id={`${id}-dia`} lutut={95} />
        </g>
      )}
      {/* bodi belakang + jok */}
      <path d="M-330 -250 Q-345 -170 -270 -140 L60 -140 L70 -250 Z" fill={warna} stroke={TINTA} strokeWidth={5} strokeLinejoin="round" />
      <path d="M-320 -250 Q-300 -280 -150 -282 L60 -278 Q78 -268 64 -250 Z" fill="#2B2622" stroke={TINTA} strokeWidth={5} strokeLinejoin="round" />
      <rect x={-350} y={-232} width={30} height={20} rx={6} fill="#E2574C" stroke={TINTA} strokeWidth={3} />
      {/* dek kaki + apron depan */}
      <path d="M50 -150 L170 -150 L170 -120 L50 -120 Z" fill="#3C3A40" stroke={TINTA} strokeWidth={4} />
      <path d="M150 -150 Q170 -290 214 -366 L258 -356 Q232 -270 240 -150 Z" fill={warna} stroke={TINTA} strokeWidth={5} strokeLinejoin="round" />
      {/* garpu + spakbor depan */}
      <path d="M236 -300 L262 -90" stroke="#5D6168" strokeWidth={14} strokeLinecap="round" />
      <path d="M180 -150 Q262 -200 340 -140" fill="none" stroke={warna} strokeWidth={16} strokeLinecap="round" />
      <Roda cx={-235} />
      <Roda cx={262} />
      {/* setang + spion + lampu */}
      <path d="M196 -356 L272 -362" stroke="#2B2622" strokeWidth={14} strokeLinecap="round" />
      <path d="M252 -362 L240 -428" stroke="#5D6168" strokeWidth={5} />
      <ellipse cx={236} cy={-440} rx={22} ry={16} fill="#BFD3E6" stroke={TINTA} strokeWidth={4} />
      <ellipse cx={262} cy={-318} rx={16} ry={20} fill={lampu > 0 ? "#FFF6C8" : "#F2F0E6"} stroke={TINTA} strokeWidth={4} />
      {gua && <Duduk x={0} jok={jok} o={{ ...gua, tanganKanan: gua.tanganKanan ?? 1 }} id={`${id}-gua`} duaTangan />}
    </g>
  );
};

// ------------------------------------------------------------------ JALAN KOTA
const LANGIT_SENJA = ["#3B3566", "#B0607A", "#F08A5D", "#FFC98B"];
const LANGIT_MALAM = ["#0C1428", "#1B2547", "#2F3A66", "#4B4E7A"];

/**
 * Jalan kota dilihat dari samping. `geser` = jarak tempuh (px, naik = motor maju ke kanan, latar geser ke kiri).
 * `malam` 0..1 = senja → malam (lampu jalan & jendela nyala). `jalanY` = garis atas aspal.
 */
export const JalanKota2D: React.FC<{ t: number; geser: number; malam?: number; jalanY?: number; matahari?: number; children?: React.ReactNode }> = ({
  t, geser, malam = 0, jalanY = 1500, matahari = 1, children,
}) => {
  const L = LANGIT_SENJA.map((c, i) => campur(c, LANGIT_MALAM[i], malam));
  const lapis = (faktor: number, lebar: number) => -(((geser * faktor) % lebar) + lebar) % lebar;
  const jendela = malam;
  return (
    <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0 }}>
      <defs>
        <linearGradient id="lgJalan" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={L[0]} />
          <stop offset="0.45" stopColor={L[1]} />
          <stop offset="0.7" stopColor={L[2]} />
          <stop offset="1" stopColor={L[3]} />
        </linearGradient>
        <radialGradient id="rgMatahari">
          <stop offset="0" stopColor="#FFF2CC" stopOpacity="1" />
          <stop offset="0.3" stopColor="#FFD08A" stopOpacity="0.7" />
          <stop offset="1" stopColor="#FF9A60" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="rgLampu">
          <stop offset="0" stopColor="#FFE9A8" stopOpacity="0.9" />
          <stop offset="1" stopColor="#FFE9A8" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width={1080} height={jalanY} fill="url(#lgJalan)" />
      {/* bintang muncul pas malam */}
      {[...Array(50)].map((_, i) => (
        <circle key={i} cx={RNG(i) * 1080} cy={RNG(i + 70) * 700} r={1.5 + RNG(i + 3) * 2} fill="#FFF8E6" opacity={malam * (0.3 + 0.6 * Math.abs(Math.sin(t * 1.3 + i)))} />
      ))}
      {/* matahari tenggelam */}
      <g opacity={matahari * (1 - malam)}>
        <circle cx={760} cy={1060 + malam * 300} r={360} fill="url(#rgMatahari)" />
        <circle cx={760} cy={1060 + malam * 300} r={95} fill="#FFF1C9" />
      </g>
      {/* gedung jauh */}
      <g transform={`translate(${lapis(0.15, 1080)} 0)`}>
        {[0, 1].map((k) => (
          <g key={k} transform={`translate(${k * 1080} 0)`} fill={campur("#8A6C92", "#232B4A", malam)}>
            {[...Array(12)].map((_, i) => {
              const w = 70 + RNG(i * 5) * 60;
              const h = 180 + RNG(i * 9) * 260;
              return <rect key={i} x={i * 92} y={jalanY - 160 - h} width={w} height={h + 160} />;
            })}
          </g>
        ))}
      </g>
      {/* gedung dekat + jendela */}
      <g transform={`translate(${lapis(0.4, 1400)} 0)`}>
        {[0, 1].map((k) => (
          <g key={k} transform={`translate(${k * 1400} 0)`}>
            {[...Array(8)].map((_, i) => {
              const w = 140 + RNG(i * 13) * 60;
              const h = 260 + RNG(i * 17) * 260;
              const gx = i * 178;
              const gy = jalanY - 90 - h;
              return (
                <g key={i}>
                  <rect x={gx} y={gy} width={w} height={h + 90} fill={campur("#6B4E6E", "#1A2038", malam)} stroke={campur("#4E3550", "#0E1326", malam)} strokeWidth={3} />
                  {[...Array(Math.floor(h / 70))].map((__, r) =>
                    [0, 1, 2].map((c) => (
                      <rect key={`${r}-${c}`} x={gx + 18 + c * ((w - 36) / 3)} y={gy + 22 + r * 70} width={(w - 36) / 3 - 14} height={34}
                        fill={RNG(i * 31 + r * 7 + c) < 0.55 ? campur("#E9B48C", "#FFD98A", malam) : campur("#7C5B7C", "#2A3150", malam)}
                        opacity={RNG(i * 31 + r * 7 + c) < 0.55 ? 0.35 + jendela * 0.65 : 0.8} />
                    )),
                  )}
                </g>
              );
            })}
          </g>
        ))}
      </g>
      {/* trotoar */}
      <rect x={0} y={jalanY - 70} width={1080} height={70} fill={campur("#C9A98A", "#4A4A60", malam)} />
      <rect x={0} y={jalanY - 70} width={1080} height={10} fill={campur("#E4CBB0", "#5E5E78", malam)} />
      {/* lampu jalan */}
      <g transform={`translate(${lapis(1, 520)} 0)`}>
        {[0, 1, 2, 3].map((k) => {
          const lx = k * 520 + 120;
          return (
            <g key={k}>
              {malam > 0.2 && <circle cx={lx + 70} cy={jalanY - 470} r={170} fill="url(#rgLampu)" opacity={(malam - 0.2) * 1.25} />}
              <path d={`M${lx} ${jalanY - 60} L${lx} ${jalanY - 480} Q${lx} ${jalanY - 500} ${lx + 30} ${jalanY - 500} L${lx + 80} ${jalanY - 500}`} fill="none" stroke={campur("#3B3340", "#12141E", malam)} strokeWidth={10} />
              <rect x={lx + 50} y={jalanY - 500} width={50} height={20} rx={8} fill={malam > 0.2 ? "#FFF0B0" : "#D9D2C2"} stroke={TINTA} strokeWidth={3} />
            </g>
          );
        })}
      </g>
      {children}
      {/* aspal */}
      <rect x={0} y={jalanY} width={1080} height={1920 - jalanY} fill={campur("#57505A", "#22232E", malam)} />
      <g transform={`translate(${lapis(1.6, 300)} 0)`}>
        {[...Array(6)].map((_, i) => (
          <rect key={i} x={i * 300} y={jalanY + 250} width={150} height={14} rx={7} fill={campur("#E8DCC6", "#9A97A8", malam)} />
        ))}
      </g>
    </svg>
  );
};

/** lampu lalu lintas di trotoar */
export const LampuMerah2D: React.FC<{ x: number; y: number; hijau: boolean; skala?: number }> = ({ x, y, hijau, skala = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${skala})`}>
    <rect x={-8} y={-520} width={16} height={520} fill="#3B3340" stroke={TINTA} strokeWidth={3} />
    <rect x={-46} y={-720} width={92} height={230} rx={22} fill="#2B2622" stroke={TINTA} strokeWidth={5} />
    {!hijau && <circle cx={0} cy={-678} r={90} fill="#FF5A4E" opacity={0.25} />}
    {hijau && <circle cx={0} cy={-532} r={90} fill="#5BE08A" opacity={0.25} />}
    <circle cx={0} cy={-678} r={28} fill={hijau ? "#5A2622" : "#FF5A4E"} stroke={TINTA} strokeWidth={3} />
    <circle cx={0} cy={-605} r={28} fill="#5A4A22" stroke={TINTA} strokeWidth={3} />
    <circle cx={0} cy={-532} r={28} fill={hijau ? "#5BE08A" : "#1F4A2E"} stroke={TINTA} strokeWidth={3} />
  </g>
);

/** close-up spion: di dalam kaca, dia (siluet) ketawa, wajah ketutup kilau. `ketawa` = goyang bahu 0..1 */
export const Spion2D: React.FC<{ t: number; ketawa: number; malam?: number }> = ({ t, ketawa, malam = 0.6 }) => {
  const g = Math.sin(t * 18) * 8 * ketawa;
  return (
    <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0 }}>
      <defs>
        <clipPath id="kacaSpion">
          <ellipse cx={540} cy={860} rx={390} ry={300} />
        </clipPath>
        <linearGradient id="lgSpion" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={campur("#F2A07A", "#2E3A66", malam)} />
          <stop offset="1" stopColor={campur("#FFD9A6", "#5A5A88", malam)} />
        </linearGradient>
        <linearGradient id="lgKilau" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#FFFFFF" stopOpacity="0" />
          <stop offset="0.5" stopColor="#FFFFFF" stopOpacity="0.75" />
          <stop offset="1" stopColor="#FFFFFF" stopOpacity="0" />
        </linearGradient>
      </defs>
      <rect width={1080} height={1920} fill={campur("#2A2030", "#0B0E1A", malam)} />
      {/* lampu kota buram di belakang */}
      {[...Array(14)].map((_, i) => (
        <circle key={i} cx={(RNG(i) * 1300 - t * 40 * (0.5 + RNG(i + 4))) % 1300 + 0} cy={300 + RNG(i * 3) * 1300} r={40 + RNG(i * 7) * 70} fill={i % 3 ? "#FFD98A" : "#FF9C7A"} opacity={0.12} />
      ))}
      <path d="M540 1160 L560 1700" stroke="#3C3A40" strokeWidth={30} strokeLinecap="round" />
      <ellipse cx={540} cy={860} rx={410} ry={320} fill="#26221F" stroke={TINTA} strokeWidth={8} />
      <g clipPath="url(#kacaSpion)">
        <rect x={100} y={500} width={880} height={700} fill="url(#lgSpion)" />
        {/* lampu jalan lewat di kaca */}
        {[0, 1, 2].map((i) => (
          <circle key={i} cx={((i * 400 + t * 260) % 1300) - 100} cy={640} r={50} fill="#FFF1B8" opacity={0.25 + malam * 0.3} />
        ))}
        {/* dia: bahu + kepala siluet, rambut kebawa angin */}
        <g transform={`translate(${560} ${g * 0.4 + 1240})`}>
          <path d={`M-260 0 Q-250 -230 0 -250 Q250 -230 260 0 Z`} fill="#5B3A44" />
          <path d={`M-150 -520 Q${-320} ${-430 + g} ${-380} ${-300 + g * 2} Q-260 -330 -140 -300 Z`} fill="#4A2E38" />
          <ellipse cx={0} cy={-420 + g * 0.3} rx={135} ry={150} fill="#5B3A44" />
          <path d="M-140 -430 Q-150 -585 0 -585 Q150 -585 140 -430 Q90 -500 0 -505 Q-90 -500 -140 -430 Z" fill="#4A2E38" />
          {/* pipi merah samar */}
          <ellipse cx={-70} cy={-385} rx={30} ry={16} fill="#F08A8A" opacity={0.35 + ketawa * 0.25} />
          <ellipse cx={70} cy={-385} rx={30} ry={16} fill="#F08A8A" opacity={0.35 + ketawa * 0.25} />
        </g>
        {/* kilau nutup wajah */}
        <path d="M200 520 L520 520 L880 1200 L560 1200 Z" fill="url(#lgKilau)" opacity={0.85} />
      </g>
      <ellipse cx={540} cy={860} rx={390} ry={300} fill="none" stroke="#5D6168" strokeWidth={10} />
    </svg>
  );
};

/** speedometer close-up, `kecepatan` dalam km/jam (0..100) */
export const Speedometer2D: React.FC<{ kecepatan: number; malam?: number }> = ({ kecepatan, malam = 0.7 }) => {
  const sudut = -120 + (Math.min(100, kecepatan) / 100) * 240;
  return (
    <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0 }}>
      <rect width={1080} height={1920} fill={campur("#3A2C3A", "#0D1020", malam)} />
      <circle cx={540} cy={900} r={420} fill="#1d1915" stroke={TINTA} strokeWidth={10} />
      <circle cx={540} cy={900} r={380} fill="#F4ECDD" opacity={0.08 + malam * 0.06} />
      {[...Array(11)].map((_, i) => {
        const a = ((-120 + i * 24 - 90) * Math.PI) / 180;
        return (
          <g key={i}>
            <path d={`M${540 + Math.cos(a) * 330} ${900 + Math.sin(a) * 330} L${540 + Math.cos(a) * 370} ${900 + Math.sin(a) * 370}`} stroke="#FFE9C6" strokeWidth={8} strokeLinecap="round" />
            <text x={540 + Math.cos(a) * 280} y={900 + Math.sin(a) * 280 + 16} textAnchor="middle" fontFamily="Montserrat, Arial" fontWeight={800} fontSize={42} fill="#FFE9C6">{i * 10}</text>
          </g>
        );
      })}
      <g transform={`rotate(${sudut} 540 900)`}>
        <path d="M528 900 L540 560 L552 900 Z" fill="#FF7A5C" stroke={TINTA} strokeWidth={4} />
      </g>
      <circle cx={540} cy={900} r={36} fill="#5D6168" stroke={TINTA} strokeWidth={5} />
      <text x={540} y={1180} textAnchor="middle" fontFamily="Montserrat, Arial" fontWeight={900} fontSize={60} fill="#FFE9C6">{Math.round(kecepatan)} km/jam</text>
    </svg>
  );
};

/** layar playlist di HP (judul lagu nggak ditulis, cuma batang abu). `n` = jumlah lagu yang udah masuk, `main` = progress lagu 0..1 */
export const LayarPlaylist2D: React.FC<{ n: number; main?: number; tambah?: number; redup?: number }> = ({ n, main = 0.3, tambah = 0, redup = 0 }) => {
  const warnaAlbum = ["#F29E7A", "#9FC3E0", "#F2C46B", "#C9A0DC", "#8FD1B0", "#F6A9B8"];
  return (
    <g>
      <rect x={190} y={230} width={700} height={1300} rx={70} fill="#1d1915" stroke={TINTA} strokeWidth={6} />
      <rect x={220} y={300} width={640} height={1160} rx={30} fill={campur("#FFF7EE", "#E6E2DC", redup)} />
      {/* sampul playlist */}
      <rect x={300} y={350} width={200} height={200} rx={20} fill="#F6A9B8" stroke={TINTA} strokeWidth={4} />
      <path d="M400 470 c-30 -40 -80 -10 -55 30 l55 45 l55 -45 c25 -40 -25 -70 -55 -30 z" fill="#FFF7EE" />
      <rect x={530} y={390} width={260} height={30} rx={15} fill="#2B2622" opacity={0.85} />
      <rect x={530} y={440} width={180} height={22} rx={11} fill="#9A8A7C" opacity={0.7} />
      <circle cx={760} cy={515} r={36} fill="#F29E7A" stroke={TINTA} strokeWidth={4} />
      <path d="M748 497 L778 515 L748 533 Z" fill="#FFF7EE" />
      {/* daftar lagu */}
      {[...Array(6)].map((_, i) => {
        const muncul = Math.max(0, Math.min(1, n - i));
        if (muncul <= 0) return null;
        const y = 620 + i * 120;
        const aktif = i === 0;
        return (
          <g key={i} opacity={muncul} transform={`translate(${(1 - muncul) * 60} 0)`}>
            {aktif && <rect x={240} y={y - 14} width={600} height={104} rx={20} fill="#F6A9B8" opacity={0.25} />}
            <rect x={260} y={y} width={76} height={76} rx={12} fill={warnaAlbum[i]} stroke={TINTA} strokeWidth={3} />
            <rect x={360} y={y + 12} width={240 + RNG(i) * 160} height={22} rx={11} fill="#2B2622" opacity={0.8} />
            <rect x={360} y={y + 46} width={120 + RNG(i + 3) * 90} height={16} rx={8} fill="#9A8A7C" opacity={0.6} />
            <path d={`M800 ${y + 30} c-8 -10 -22 -3 -15 8 l15 12 l15 -12 c7 -11 -7 -18 -15 -8 z`} fill="#E2574C" />
          </g>
        );
      })}
      {tambah > 0 && (
        <g opacity={tambah}>
          <circle cx={540} cy={1340} r={44} fill="#F29E7A" stroke={TINTA} strokeWidth={4} />
          <path d="M540 1318 L540 1362 M518 1340 L562 1340" stroke="#FFF7EE" strokeWidth={8} strokeLinecap="round" />
        </g>
      )}
      {/* bar lagu yang lagi diputer */}
      <rect x={240} y={1390} width={600} height={50} rx={16} fill="#2B2622" opacity={tambah > 0 ? 0 : 0.9} />
      <rect x={260} y={1410} width={560 * main} height={10} rx={5} fill="#F29E7A" opacity={tambah > 0 ? 0 : 1} />
    </g>
  );
};

/** earphone kabel putih tergeletak (dipakai di close-up HP) */
export const EarphoneTergeletak: React.FC<{ x: number; y: number }> = ({ x, y }) => (
  <g transform={`translate(${x} ${y})`} fill="none" stroke="#F4F4F4" strokeWidth={6} strokeLinecap="round">
    <path d="M0 0 Q-80 120 -40 260 Q0 380 120 420" />
    <path d="M60 -10 Q40 100 -20 180" />
    <ellipse cx={0} cy={-20} rx={22} ry={28} fill="#FFFFFF" stroke={TINTA} strokeWidth={3} />
    <ellipse cx={62} cy={-30} rx={22} ry={28} fill="#FFFFFF" stroke={TINTA} strokeWidth={3} />
  </g>
);

/** not musik melayang. `n` jumlah, `fals` 0..1 = not miring & goyang (nyanyi fals) */
export const Not2D: React.FC<{ t: number; x: number; y: number; n?: number; fals?: number; skala?: number; warna?: string; arah?: number }> = ({ t, x, y, n = 6, fals = 0, skala = 1, warna = "#FFF3E2", arah = -1 }) => (
  <g>
    {[...Array(n)].map((_, i) => {
      const umur = (t * 0.7 + i / n) % 1;
      const nx = x + arah * umur * 380 + Math.sin(t * 3 + i) * 30;
      const ny = y - umur * 420 + Math.sin(t * 5 + i * 2) * 20 * (1 + fals * 2);
      const rot = Math.sin(t * 6 + i) * (10 + fals * 35);
      const o = umur < 0.15 ? umur / 0.15 : 1 - (umur - 0.15) / 0.85;
      return (
        <g key={i} transform={`translate(${nx} ${ny}) rotate(${rot}) scale(${skala * (0.8 + (i % 3) * 0.2)})`} opacity={o}>
          {i % 2 === 0 ? (
            <path d="M0 0 L0 -60 L34 -70 L34 -12" fill="none" stroke={warna} strokeWidth={8} strokeLinejoin="round" />
          ) : (
            <path d="M0 0 L0 -60 Q20 -50 30 -36" fill="none" stroke={warna} strokeWidth={8} strokeLinecap="round" />
          )}
          <ellipse cx={-10} cy={2} rx={16} ry={12} fill={warna} transform="rotate(-20 -10 2)" />
          {i % 2 === 0 && <ellipse cx={24} cy={-10} rx={16} ry={12} fill={warna} transform="rotate(-20 24 -10)" />}
        </g>
      );
    })}
  </g>
);
