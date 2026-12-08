// SULUNG · Part 1 — "POV: lu anak pertama dari 5 cowok"
// Naskah: NASKAH/SULUNG-EP01.md. Narasi: public/ep01/narasi.mp3 (43,55 dtk, dari user).
// Efek suara + musik: public/ep01/sfx/*.wav (disintesis sendiri, original, bebas hak cipta).
//
// Audio narasi dipotong 3 bagian biar ada ruang buat kartu judul (+1 dtk) dan senyap total (+2,2 dtk).
import { loadFont as loadCaveat } from "@remotion/google-fonts/Caveat";
import { loadFont as loadPatrick } from "@remotion/google-fonts/PatrickHand";
import React from "react";
import {
  AbsoluteFill,
  Audio,
  Easing,
  Img,
  interpolate,
  Sequence,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { GuaDefs } from "../karakter/GuaDefs";
import { bust, fullBody, GUA_REMAJA, type GuaOpsi } from "../karakter/gua";

const { fontFamily: HAND } = loadCaveat("normal", { weights: ["700"], subsets: ["latin"] });
const { fontFamily: NOTE } = loadPatrick("normal", { weights: ["400"], subsets: ["latin"] });

export const EP01_FPS = 30;
export const EP01_FRAMES = 1440; // 48 detik

const FPS = EP01_FPS;
const W = 1080;
const H = 1920;
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const f = (s: number) => Math.round(s * FPS);

/** Waktu di audio narasi -> waktu di video (setelah disisipin jeda) */
const V = (a: number) => (a < 4.95 ? a : a < 35.2 ? a + 1 : a + 3.2);

// "gua yang sekarang": topi + KACAMATA BENING (keputusan user 27 Nov 2026)
const GUA_SEKARANG_BENING: GuaOpsi = { cap: true, sun: false, kacamata: "bening" };

const C = {
  paper: "#F4ECDD",
  paperWarm: "#F7E3C2",
  ink: "#2B2622",
  sun: "#F2B544",
  orange: "#E88B3A",
  peach: "#F6C9A0",
  skin: "#F6DAC6",
  skinSh: "#E7BFA4",
  hair: "#1F1A17",
  marker: "#FFD66B",
  muted: "#8A7E72",
};

// ------------------------------------------------------------------ AUDIO
const Sfx: React.FC<{ at: number; src: string; vol?: number }> = ({ at, src, vol = 0.8 }) => (
  <Sequence from={f(at)} layout="none">
    <Audio src={staticFile(`ep01/sfx/${src}`)} volume={vol * SFX_GAIN} />
  </Sequence>
);
/** Pengali volume semua efek suara. User: "sound effect nya kegedean" (27 Nov 2026) -> dari 1 jadi 0.4 (±−8 dB) */
const SFX_GAIN = 0.4;

const Narasi: React.FC = () => (
  <>
    <Sequence from={0} durationInFrames={f(4.95)} layout="none">
      <Audio src={staticFile("ep01/narasi.mp3")} trimAfter={f(4.95)} />
    </Sequence>
    <Sequence from={f(5.95)} durationInFrames={f(35.2 - 4.95)} layout="none">
      <Audio src={staticFile("ep01/narasi.mp3")} trimBefore={f(4.95)} trimAfter={f(35.2)} />
    </Sequence>
    <Sequence from={f(38.4)} layout="none">
      <Audio src={staticFile("ep01/narasi.mp3")} trimBefore={f(35.2)} />
    </Sequence>
  </>
);

/** Musik: masuk pelan pas "Dan itu suara...", MATI TOTAL pas senyap, terus penutup piano. */
const Musik: React.FC<{ pakai: boolean }> = ({ pakai }) => {
  if (!pakai) return null;
  const mulai = V(23.29) - 0.3;
  const senyap = V(35.04);
  return (
    <>
      <Sequence from={f(mulai)} durationInFrames={f(senyap - mulai)} layout="none">
        <Audio
          src={staticFile("ep01/sfx/musik-hangat.wav")}
          volume={(fr) => interpolate(fr, [0, f(1.2)], [0, 0.6], clamp)}
        />
      </Sequence>
      <Sequence from={f(42.5)} layout="none">
        <Audio
          src={staticFile("ep01/sfx/musik-penutup.wav")}
          volume={(fr) => interpolate(fr, [0, f(0.8), f(4.6), f(5.5)], [0, 0.7, 0.7, 0.3], clamp)}
        />
      </Sequence>
    </>
  );
};

const EfekSuara: React.FC = () => (
  <>
    {/* S1: 5 cowok digambar */}
    {[0.05, 0.5, 0.95, 1.4, 1.85].map((t, i) => (
      <Sfx key={i} at={t} src="pensil.wav" vol={0.55} />
    ))}
    <Sfx at={V(3.86) - 0.05} src="pop-tinggi.wav" vol={0.6} />
    {/* S2: kartu judul */}
    <Sfx at={4.95} src="pensil-panjang.wav" vol={0.7} />
    <Sfx at={5.75} src="whoosh.wav" vol={0.5} />
    {/* S3: rumah */}
    <Sfx at={V(5.21)} src="pensil-panjang.wav" vol={0.45} />
    <Sfx at={V(7.47) - 0.1} src="whoosh.wav" vol={0.45} />
    <Sfx at={V(7.6)} src="pop.wav" vol={0.5} />
    <Sfx at={V(8.5)} src="pop.wav" vol={0.5} />
    <Sfx at={V(9.5)} src="ding.wav" vol={0.45} />
    {/* S4: siapa tidur di mana */}
    <Sfx at={V(10.4)} src="pop.wav" vol={0.5} />
    <Sfx at={V(11.54)} src="pop.wav" vol={0.5} />
    <Sfx at={V(12.94)} src="pop.wav" vol={0.5} />
    <Sfx at={V(14.36)} src="pop-tinggi.wav" vol={0.6} />
    <Sfx at={V(15.09)} src="pop-tinggi.wav" vol={0.55} />
    {/* S5: "Dan ada satu aturan" -> record scratch, semua berhenti */}
    <Sfx at={V(16.88) - 0.18} src="record-scratch.wav" vol={0.6} />
    {/* S6: yang salah satu, yang dimarahin lima, TERMASUK GUA */}
    <Sfx at={V(19.3)} src="bonk.wav" vol={0.7} />
    <Sfx at={V(20.75)} src="coretan-omelan.wav" vol={0.55} />
    <Sfx at={V(22.11) - 0.04} src="boom.wav" vol={0.6} />
    {/* S7-S8 */}
    <Sfx at={V(26.75)} src="pensil.wav" vol={0.35} />
    <Sfx at={V(29.12) - 0.15} src="whoosh.wav" vol={0.35} />
    {/* S10: piano satu nada setelah senyap */}
    <Sfx at={V(36.03) - 0.1} src="piano-satu-nada.wav" vol={0.6} />
    {/* S11-S12 */}
    <Sfx at={42.35} src="whoosh.wav" vol={0.35} />
    <Sfx at={V(41.71) + 1.2} src="pensil-akhir.wav" vol={0.55} />
  </>
);

// ------------------------------------------------------------------ PERANGKAT VISUAL
const Kertas: React.FC<{ warna?: string; vignette?: number }> = ({ warna = C.paper, vignette = 0.18 }) => (
  <AbsoluteFill style={{ backgroundColor: warna }}>
    <AbsoluteFill
      style={{
        background: `radial-gradient(ellipse at 50% 40%, rgba(255,250,238,.55) 0%, rgba(255,250,238,0) 55%, rgba(70,45,20,${vignette}) 100%)`,
      }}
    />
  </AbsoluteFill>
);

const Butiran: React.FC = () => (
  <AbsoluteFill style={{ mixBlendMode: "multiply", opacity: 0.13, pointerEvents: "none" }}>
    <Img src={staticFile("ep01/grain.png")} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
  </AbsoluteFill>
);

/** Teks layar tulisan tangan: muncul dengan pantulan kecil, bisa diberi stabilo kuning. */
const Teks: React.FC<{
  at: number; // detik video
  sampai?: number;
  children: React.ReactNode;
  y?: number;
  size?: number;
  stabilo?: boolean;
  warna?: string;
  miring?: number;
}> = ({ at, sampai, children, y = 300, size = 96, stabilo, warna = C.ink, miring = -1.5 }) => {
  const fr = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = spring({ frame: fr - f(at), fps, config: { damping: 12, stiffness: 170, mass: 0.6 } });
  const out = sampai === undefined ? 1 : interpolate(fr, [f(sampai) - 6, f(sampai)], [1, 0], clamp);
  if (fr < f(at) || out <= 0) return null;
  const garis = interpolate(fr, [f(at) + 4, f(at) + 16], [0, 1], clamp);
  return (
    <div
      style={{
        position: "absolute",
        left: 70,
        right: 150, // jauhin sisi kanan (tombol like/komen)
        top: y,
        textAlign: "center",
        fontFamily: HAND,
        fontWeight: 700,
        fontSize: size,
        lineHeight: 1.05,
        color: warna,
        transform: `scale(${0.6 + 0.4 * s}) rotate(${miring}deg)`,
        opacity: Math.min(1, s * 1.4) * out,
        textShadow: `0 0 18px ${C.paper}, 0 0 6px ${C.paper}`,
      }}
    >
      <span style={{ position: "relative", display: "inline-block", padding: "0 14px" }}>
        {stabilo && (
          <span
            style={{
              position: "absolute",
              left: 0,
              bottom: size * 0.08,
              height: size * 0.38,
              width: `${garis * 100}%`,
              background: C.marker,
              opacity: 0.85,
              borderRadius: 12,
              zIndex: -1,
              transform: "rotate(-1deg)",
            }}
          />
        )}
        {children}
      </span>
    </div>
  );
};

/** Penanda waktu di pojok kiri atas */
const Penanda: React.FC<{ teks: string; dari: number; sampai: number }> = ({ teks, dari, sampai }) => {
  const fr = useCurrentFrame();
  const o = interpolate(fr, [f(dari), f(dari) + 10, f(sampai) - 8, f(sampai)], [0, 1, 1, 0], clamp);
  if (o <= 0) return null;
  return (
    <div
      style={{
        position: "absolute",
        left: 60,
        top: 120,
        fontFamily: NOTE,
        fontSize: 40,
        color: C.muted,
        opacity: o,
        borderBottom: `3px solid ${C.muted}`,
        paddingBottom: 2,
        transform: "rotate(-2deg)",
      }}
    >
      {teks}
    </div>
  );
};

/** Progress gambar garis (0..1) mulai di detik `at` selama `dur` */
const useGores = (at: number, dur = 0.45) => {
  const fr = useCurrentFrame();
  return interpolate(fr, [f(at), f(at + dur)], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
};

// ------------------------------------------------------------------ KARAKTER DOODLE SEDERHANA
type Rambut = "gua" | "pendek" | "jabrik" | "mangkok";
type AnakProps = {
  x: number;
  y: number; // posisi kaki
  tinggi: number; // px
  rambut: Rambut;
  kaos: string;
  lebar?: number; // 1 = normal, >1 = lebih kekar
  muncul?: number; // detik mulai digambar
  gerak?: number; // amplitudo goyang (px)
  fase?: number;
  mulut?: "senyum" | "nunduk" | "teriak" | "datar";
  abu?: number; // 0..1, luntur jadi garis tipis
  label?: string;
};

const pathRambut = (r: Rambut, hy: number, R: number) => {
  switch (r) {
    case "gua": // belah samping, rapi
      return `M ${-R * 1.04} ${hy + R * 0.1} C ${-R * 1.15} ${hy - R * 1.35} ${R * 1.15} ${hy - R * 1.5} ${R * 1.06} ${hy - R * 0.05} Q ${R * 0.35} ${hy - R * 0.8} ${-R * 0.45} ${hy - R * 0.62} Q ${-R * 0.85} ${hy - R * 0.35} ${-R * 1.04} ${hy + R * 0.1} Z`;
    case "pendek": // cepak, rapat ke kepala (si petarung)
      return `M ${-R * 1.02} ${hy - R * 0.05} C ${-R * 1.0} ${hy - R * 1.25} ${R * 1.0} ${hy - R * 1.25} ${R * 1.02} ${hy - R * 0.05} Q ${R * 0.6} ${hy - R * 0.62} 0 ${hy - R * 0.68} Q ${-R * 0.6} ${hy - R * 0.62} ${-R * 1.02} ${hy - R * 0.05} Z`;
    case "jabrik": // paling niat gayanya (adik ketiga)
      return `M ${-R * 1.04} ${hy} L ${-R * 1.1} ${hy - R * 0.9} L ${-R * 0.6} ${hy - R * 1.1} L ${-R * 0.45} ${hy - R * 1.55} L ${-R * 0.05} ${hy - R * 1.2} L ${R * 0.3} ${hy - R * 1.7} L ${R * 0.55} ${hy - R * 1.15} L ${R * 1.1} ${hy - R * 1.3} L ${R * 1.06} ${hy} Q ${R * 0.4} ${hy - R * 0.7} ${-R * 1.04} ${hy} Z`;
    case "mangkok": // si kembar
      return `M ${-R * 1.08} ${hy + R * 0.15} C ${-R * 1.15} ${hy - R * 1.4} ${R * 1.15} ${hy - R * 1.4} ${R * 1.08} ${hy + R * 0.15} L ${R * 0.9} ${hy - R * 0.25} L ${-R * 0.9} ${hy - R * 0.25} Z`;
  }
};

const Anak: React.FC<AnakProps> = ({
  x, y, tinggi, rambut, kaos, lebar = 1, muncul = -10, gerak = 0, fase = 0, mulut = "senyum", abu = 0, label,
}) => {
  const fr = useCurrentFrame();
  const p = useGores(muncul, 0.42);
  if (p <= 0) return null;
  const u = tinggi / 10;
  const R = u * 1.3;
  const hy = -tinggi + R;
  const bob = gerak ? Math.sin((fr / FPS) * 7 + fase) * gerak : 0;
  const isi = interpolate(p, [0.55, 1], [0, 1], clamp) * (1 - abu);
  const tw = 1.65 * u * lebar; // setengah lebar badan
  const stroke = { stroke: C.ink, strokeWidth: 6, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
  const draw = { pathLength: 1, strokeDasharray: 1, strokeDashoffset: 1 - p };
  const torso = `M ${-tw} ${-7 * u} Q 0 ${-7.45 * u} ${tw} ${-7 * u} L ${tw * 1.05} ${-3.4 * u} L ${-tw * 1.05} ${-3.4 * u} Z`;
  const kakiL = `M ${-tw * 0.75} ${-3.4 * u} L ${-tw * 0.6} ${-0.2 * u}`;
  const kakiR = `M ${tw * 0.75} ${-3.4 * u} L ${tw * 0.6} ${-0.2 * u}`;
  const tangan =
    mulut === "teriak"
      ? `M ${-tw} ${-6.6 * u} L ${-tw - 1.4 * u} ${-8.6 * u} M ${tw} ${-6.6 * u} L ${tw + 1.4 * u} ${-8.6 * u}`
      : `M ${-tw} ${-6.6 * u} Q ${-tw - 0.9 * u} ${-5 * u} ${-tw - 0.3 * u} ${-3.6 * u} M ${tw} ${-6.6 * u} Q ${tw + 0.9 * u} ${-5 * u} ${tw + 0.3 * u} ${-3.6 * u}`;
  const mouthPath =
    mulut === "senyum"
      ? `M ${-R * 0.35} ${hy + R * 0.35} Q 0 ${hy + R * 0.62} ${R * 0.35} ${hy + R * 0.35}`
      : mulut === "nunduk"
        ? `M ${-R * 0.25} ${hy + R * 0.55} Q 0 ${hy + R * 0.4} ${R * 0.25} ${hy + R * 0.55}`
        : mulut === "datar"
          ? `M ${-R * 0.25} ${hy + R * 0.48} L ${R * 0.25} ${hy + R * 0.48}`
          : "";
  const eyeY = mulut === "nunduk" ? hy + R * 0.1 : hy;
  return (
    <g transform={`translate(${x} ${y + bob})`} opacity={1 - abu * 0.55}>
      {/* bayangan lantai */}
      <ellipse cx={0} cy={4} rx={tw * 1.5} ry={10} fill="rgba(70,45,20,.12)" opacity={isi} />
      {/* kaki + sepatu */}
      <path d={kakiL} {...stroke} strokeWidth={u * 1.1} stroke="#3E5C80" opacity={isi} />
      <path d={kakiR} {...stroke} strokeWidth={u * 1.1} stroke="#3E5C80" opacity={isi} />
      <path d={`${kakiL} ${kakiR}`} fill="none" {...stroke} {...draw} />
      <ellipse cx={-tw * 0.62} cy={-0.1 * u} rx={u * 0.75} ry={u * 0.35} fill="#fff" {...stroke} strokeWidth={4} opacity={p} />
      <ellipse cx={tw * 0.62} cy={-0.1 * u} rx={u * 0.75} ry={u * 0.35} fill="#fff" {...stroke} strokeWidth={4} opacity={p} />
      {/* tangan */}
      <path d={tangan} fill="none" {...stroke} strokeWidth={u * 0.75} stroke={C.skin} opacity={isi} />
      <path d={tangan} fill="none" {...stroke} {...draw} />
      {/* badan */}
      <path d={torso} fill={kaos} fillOpacity={isi} {...stroke} {...draw} />
      <path d={`M ${-tw * 0.3} ${-7.25 * u} Q 0 ${-6.7 * u} ${tw * 0.3} ${-7.25 * u}`} fill="none" {...stroke} strokeWidth={4} opacity={isi} />
      {/* leher + kepala */}
      <rect x={-u * 0.45} y={hy + R * 0.85} width={u * 0.9} height={u * 0.8} fill={C.skin} opacity={isi} />
      <circle cx={0} cy={hy} r={R} fill={C.skin} fillOpacity={isi} {...stroke} {...draw} />
      <path d={`M ${R * 0.35} ${hy - R * 0.6} A ${R} ${R} 0 0 1 ${R * 0.95} ${hy + R * 0.3}`} fill="none" stroke={C.skinSh} strokeWidth={R * 0.25} opacity={isi * 0.6} />
      <path d={pathRambut(rambut, hy, R)} fill={C.hair} fillOpacity={isi} {...stroke} strokeWidth={5} {...draw} />
      {/* muka */}
      <g opacity={isi}>
        {mulut === "teriak" ? (
          <>
            <path d={`M ${-R * 0.5} ${eyeY - R * 0.05} l ${R * 0.25} ${R * 0.12} l ${-R * 0.25} ${R * 0.12} M ${R * 0.5} ${eyeY - R * 0.05} l ${-R * 0.25} ${R * 0.12} l ${R * 0.25} ${R * 0.12}`} fill="none" {...stroke} strokeWidth={4} />
            <ellipse cx={0} cy={hy + R * 0.5} rx={R * 0.22} ry={R * 0.2} fill="#5a2a22" {...stroke} strokeWidth={3.5} />
          </>
        ) : (
          <>
            <circle cx={-R * 0.38} cy={eyeY} r={R * 0.1} fill={C.ink} />
            <circle cx={R * 0.38} cy={eyeY} r={R * 0.1} fill={C.ink} />
            <path d={mouthPath} fill="none" {...stroke} strokeWidth={4} />
          </>
        )}
        <ellipse cx={-R * 0.62} cy={hy + R * 0.3} rx={R * 0.18} ry={R * 0.1} fill="#f2a99a" opacity={0.45} />
        <ellipse cx={R * 0.62} cy={hy + R * 0.3} rx={R * 0.18} ry={R * 0.1} fill="#f2a99a" opacity={0.45} />
      </g>
      {label && (
        <text x={0} y={-tinggi - R * 0.6} textAnchor="middle" fontFamily={NOTE} fontSize={34} fill={C.ink} opacity={isi}>
          {label}
        </text>
      )}
    </g>
  );
};

// 5 cowok, dari kiri: gua, adik kedua (setinggi gua, kekar), adik ketiga (sebahu gua, jabrik), Babang, Dedek
const LIMA = (y: number, cx = W / 2, sk = 1) => {
  const base = 600 * sk;
  return [
    { x: cx - 340 * sk, tinggi: base, rambut: "gua" as Rambut, kaos: "#FFFFFF", lebar: 1 },
    { x: cx - 160 * sk, tinggi: base, rambut: "pendek" as Rambut, kaos: "#C0503E", lebar: 1.18 },
    { x: cx + 20 * sk, tinggi: base * 0.84, rambut: "jabrik" as Rambut, kaos: "#3E6E8C", lebar: 1 },
    { x: cx + 185 * sk, tinggi: base * 0.76, rambut: "mangkok" as Rambut, kaos: C.sun, lebar: 0.95 },
    { x: cx + 340 * sk, tinggi: base * 0.76, rambut: "mangkok" as Rambut, kaos: C.sun, lebar: 0.95 },
  ].map((a) => ({ ...a, y }));
};

const Sketsa: React.FC<{ children: React.ReactNode; style?: React.CSSProperties }> = ({ children, style }) => (
  <svg viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", inset: 0, width: W, height: H, ...style }}>
    {children}
  </svg>
);

// ------------------------------------------------------------------ ADEGAN
/** S1 + S12: lima cowok berjejer, digambar satu-satu */
const LimaCowok: React.FC<{ mulai: number; akhir?: boolean }> = ({ mulai, akhir }) => {
  const fr = useCurrentFrame();
  const zoom = akhir ? interpolate(fr, [f(V(41.71)), f(48)], [1, 1.06], clamp) : interpolate(fr, [0, f(4.9)], [1.05, 1], clamp);
  return (
    <AbsoluteFill style={{ transform: `scale(${zoom})` }}>
      <Kertas warna={C.paperWarm} />
      <Sketsa>
        <path d={`M 80 1330 Q 540 1310 1000 1332`} stroke={C.ink} strokeWidth={5} fill="none" strokeLinecap="round" opacity={0.5} />
        {LIMA(1320).map((a, i) => (
          <Anak key={i} {...a} muncul={akhir ? -10 : mulai + i * 0.45} gerak={akhir ? 0 : 3} fase={i} />
        ))}
      </Sketsa>
    </AbsoluteFill>
  );
};

/** S2: kartu judul "SULUNG · Part 1" ditulis tangan */
const KartuJudul: React.FC = () => {
  const fr = useCurrentFrame();
  const p = interpolate(fr, [0, f(0.75)], [0, 1], { ...clamp, easing: Easing.out(Easing.quad) });
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}>
      <Kertas />
      <div
        style={{
          fontFamily: HAND,
          fontWeight: 700,
          fontSize: 210,
          color: C.ink,
          clipPath: `inset(0 ${100 - p * 100}% 0 0)`,
          transform: "rotate(-3deg)",
          marginTop: -160,
          marginRight: 60,
        }}
      >
        SULUNG
      </div>
      <div
        style={{
          fontFamily: NOTE,
          fontSize: 70,
          color: C.orange,
          opacity: interpolate(fr, [f(0.55), f(0.75)], [0, 1], clamp),
          marginTop: -10,
          marginRight: 60,
        }}
      >
        Part 1
      </div>
    </AbsoluteFill>
  );
};

/** S3 + S4: rumah sederhana, lalu dindingnya kebuka jadi rumah boneka 4 kamar */
const Rumah: React.FC = () => {
  const fr = useCurrentFrame();
  const t = fr / FPS + 5.95; // detik video
  const gores = interpolate(t, [V(5.21), V(5.21) + 1.1], [0, 1], clamp);
  const buka = interpolate(t, [V(7.47), V(7.47) + 0.7], [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) });
  const kamera = interpolate(t, [V(10.2), V(10.6)], [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) });
  const sc = 1 + kamera * 0.08;
  const ty = 0;
  const draw = { pathLength: 1, strokeDasharray: 1, strokeDashoffset: 1 - gores };
  const st = { stroke: C.ink, strokeWidth: 7, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
  // denah: 2 x 2 kamar + 2 kamar mandi kecil di samping
  const X0 = 170, Y0 = 980, KW = 330, KH = 300;
  const kamar = [
    { x: X0, y: Y0, nama: "gua", warna: "#FBE3B8" },
    { x: X0 + KW, y: Y0, nama: "adik kedua", warna: "#F8D4C2" },
    { x: X0, y: Y0 + KH, nama: "adik ketiga", warna: "#DCE6EE" },
    { x: X0 + KW, y: Y0 + KH, nama: "Ayah · Mama", warna: "#FBE9C8" },
  ];
  const pop = (at: number) =>
    spring({ frame: Math.round((t - at) * FPS), fps: FPS, config: { damping: 10, stiffness: 180, mass: 0.5 } });
  const kembarMasuk = interpolate(t, [V(15.09), V(15.09) + 0.5], [0, 1], { ...clamp, easing: Easing.out(Easing.back(1.6)) });
  return (
    <AbsoluteFill>
      <Kertas warna={C.paperWarm} />
      <Sketsa>
        <g transform={`translate(540 1050) scale(${sc}) translate(-540 ${-1050 + ty})`}>
          {/* isi rumah (kelihatan setelah dinding depan kebuka) */}
          <g opacity={buka}>
            {kamar.map((k, i) => (
              <g key={i}>
                <rect x={k.x} y={k.y} width={KW} height={KH} fill={k.warna} stroke={C.ink} strokeWidth={6} />
                {/* kasur */}
                <rect x={k.x + 40} y={k.y + KH - 110} width={KW - 80} height={70} rx={14} fill="#fff" stroke={C.ink} strokeWidth={5} />
                <rect x={k.x + 50} y={k.y + KH - 130} width={70} height={36} rx={12} fill="#F2EADB" stroke={C.ink} strokeWidth={4} />
              </g>
            ))}
            {/* kamar mandi */}
            {[0, 1].map((i) => (
              <g key={i}>
                <rect x={X0 + 2 * KW} y={Y0 + i * KH} width={110} height={KH} fill="#CFE3EA" stroke={C.ink} strokeWidth={6} />
                <ellipse cx={X0 + 2 * KW + 55} cy={Y0 + i * KH + 200} rx={30} ry={20} fill="#fff" stroke={C.ink} strokeWidth={4} />
                <path d={`M ${X0 + 2 * KW + 30} ${Y0 + i * KH + 70} q 25 -30 50 0`} stroke={C.ink} strokeWidth={4} fill="none" />
              </g>
            ))}
            {/* penghuni kamar */}
            {kamar.map((k, i) => {
              const at = [V(10.4), V(11.54), V(12.94), V(15.09)][i];
              const s = pop(at);
              if (t < at) return null;
              return (
                <g key={i} transform={`translate(${k.x + KW / 2} ${k.y + KH - 120}) scale(${s})`}>
                  {i < 3 ? (
                    <circle cx={-60} cy={50} r={30} fill={C.skin} stroke={C.ink} strokeWidth={4} />
                  ) : (
                    <>
                      <circle cx={-100} cy={50} r={30} fill={C.skin} stroke={C.ink} strokeWidth={4} />
                      <circle cx={100} cy={50} r={30} fill={C.skin} stroke={C.ink} strokeWidth={4} />
                    </>
                  )}
                  <rect x={-130} y={-90} width={260} height={58} rx={16} fill="#fff" stroke={C.ink} strokeWidth={4} />
                  <text x={0} y={-50} textAnchor="middle" fontFamily={NOTE} fontSize={40} fill={C.ink}>
                    {k.nama}
                  </text>
                </g>
              );
            })}
            {/* si kembar: muncul sebagai tanda tanya, terus nyelip ke kamar Ayah-Mama */}
            {t >= V(14.36) && (
              <g
                transform={`translate(${interpolate(kembarMasuk, [0, 1], [870, X0 + KW + KW / 2])} ${interpolate(kembarMasuk, [0, 1], [820, Y0 + KH + KH - 70])}) scale(${pop(V(14.36)) * interpolate(kembarMasuk, [0, 1], [1.2, 0.8])})`}
              >
                <circle cx={-26} cy={0} r={28} fill={C.skin} stroke={C.ink} strokeWidth={4} />
                <circle cx={26} cy={0} r={28} fill={C.skin} stroke={C.ink} strokeWidth={4} />
                <path d="M -50 -12 C -50 -48 -2 -48 -2 -12 L -2 -20 Z M 2 -12 C 2 -48 50 -48 50 -12 Z" fill={C.hair} />
                <text x={0} y={-60} textAnchor="middle" fontFamily={HAND} fontWeight={700} fontSize={84} fill={C.orange} opacity={1 - kembarMasuk}>
                  ?
                </text>
              </g>
            )}
          </g>
          {/* dinding depan rumah: geser ke bawah pas dibuka */}
          <g transform={`translate(0 ${buka * 900})`} opacity={1 - buka}>
            <rect x={X0} y={Y0} width={2 * KW + 110} height={2 * KH} fill="#F6D7A8" fillOpacity={gores} {...st} {...draw} />
            <rect x={X0 + 300} y={Y0 + 2 * KH - 230} width={140} height={230} rx={6} fill="#B9774A" fillOpacity={gores} {...st} {...draw} />
            <circle cx={X0 + 415} cy={Y0 + 2 * KH - 115} r={8} fill={C.ink} opacity={gores} />
            {[X0 + 70, X0 + 560].map((wx, i) => (
              <g key={i}>
                <rect x={wx} y={Y0 + 110} width={150} height={130} fill="#FFF3C9" fillOpacity={gores} {...st} {...draw} />
                <path d={`M ${wx + 75} ${Y0 + 110} V ${Y0 + 240} M ${wx} ${Y0 + 175} H ${wx + 150}`} fill="none" {...st} strokeWidth={5} {...draw} />
              </g>
            ))}
          </g>
          {/* atap */}
          <path
            d={`M ${X0 - 50} ${Y0 + 10} L ${X0 + KW + 55} ${Y0 - 280} L ${X0 + 2 * KW + 160} ${Y0 + 10} Z`}
            fill={C.orange}
            fillOpacity={gores * 0.9}
            {...st}
            {...draw}
          />
          <path d={`M ${X0 + 520} ${Y0 - 140} v -90 h 60 v 140`} fill="#C9A27A" fillOpacity={gores} {...st} strokeWidth={6} {...draw} />
          {/* tanah */}
          <path d={`M 60 ${Y0 + 2 * KH + 8} Q 540 ${Y0 + 2 * KH - 6} 1020 ${Y0 + 2 * KH + 10}`} fill="none" {...st} strokeWidth={5} opacity={0.6} />
        </g>
      </Sketsa>
    </AbsoluteFill>
  );
};

/** S5 + S6: aturan rumah. Gelas jatuh -> lima cowok baris, Mama dari belakang, BOOM ke gua. */
const Aturan: React.FC = () => {
  const fr = useCurrentFrame();
  const t = fr / FPS + V(16.88) - 0.2; // detik video
  // record scratch: semua beku, warna kertas jadi agak abu sebentar
  const beku = interpolate(t, [V(16.88) - 0.2, V(16.88), V(19.1), V(19.3)], [0, 1, 1, 0], clamp);
  // gelas jatuh
  const jatuh = interpolate(t, [V(19.23), V(19.3)], [0, 1], { ...clamp, easing: Easing.in(Easing.quad) });
  const baris = t >= V(20.75);
  const boom = t >= V(22.11);
  const punch = boom ? spring({ frame: Math.round((t - V(22.11)) * FPS), fps: FPS, config: { damping: 9, stiffness: 140 } }) : 0;
  const shake = boom ? Math.sin(t * 90) * 14 * Math.max(0, 1 - (t - V(22.11)) * 2.2) : 0;
  const zoom = 1 + punch * 0.6;
  const lima = LIMA(1380, W / 2, 0.92);
  const gua = lima[0];
  // titik zoom: kepala gua
  const zx = gua.x;
  const zy = 1380 - gua.tinggi * 0.86;
  return (
    <AbsoluteFill style={{ filter: `saturate(${1 - beku * 0.75})` }}>
      <Kertas warna={C.paperWarm} vignette={0.18 + punch * 0.25} />
      <Sketsa>
        <g transform={`translate(${shake} 0) translate(${zx} ${zy}) scale(${zoom}) translate(${-zx} ${-zy})`}>
          {!baris && (
            <>
              {/* "Ada satu aturan": kertas aturan rumah, satu baris tebal */}
              <g transform={`rotate(-4 540 900)`} opacity={interpolate(t, [V(16.88) - 0.2, V(16.88) + 0.1], [0, 1], clamp)}>
                <rect x={250} y={640} width={580} height={560} rx={10} fill="#FFFDF6" stroke={C.ink} strokeWidth={6} />
                <text x={540} y={730} textAnchor="middle" fontFamily={HAND} fontWeight={700} fontSize={68} fill={C.ink}>
                  ATURAN RUMAH
                </text>
                {[0, 1, 2, 3].map((i) => (
                  <path key={i} d={`M 310 ${820 + i * 80} H ${i === 2 ? 760 : 690}`} stroke={i === 2 ? C.orange : C.muted} strokeWidth={i === 2 ? 12 : 6} strokeLinecap="round" />
                ))}
              </g>
              {/* gelas jatuh */}
              {t >= V(19.0) && (
                <g transform={`translate(${700 + jatuh * 40} ${1000 + jatuh * 330}) rotate(${jatuh * 120})`}>
                  <path d="M -40 -60 L 40 -60 L 30 60 L -30 60 Z" fill="#CFE3EA" stroke={C.ink} strokeWidth={6} strokeLinejoin="round" />
                </g>
              )}
              {jatuh >= 1 && (
                <g transform="translate(760 1390)" opacity={interpolate(t, [V(19.3), V(19.5)], [0, 1], clamp)}>
                  {[...Array(8)].map((_, i) => (
                    <path key={i} d={`M 0 0 L ${Math.cos((i / 8) * Math.PI * 2) * 70} ${Math.sin((i / 8) * Math.PI * 2) * 35}`} stroke={C.ink} strokeWidth={5} strokeLinecap="round" />
                  ))}
                  <text x={0} y={-60} textAnchor="middle" fontFamily={HAND} fontWeight={700} fontSize={90} fill={C.orange}>
                    PRANG!
                  </text>
                </g>
              )}
            </>
          )}
          {baris && (
            <>
              {lima.map((a, i) => (
                <Anak key={i} {...a} mulut={i === 0 && boom ? "datar" : "nunduk"} gerak={0} />
              ))}
              {/* Mama dari belakang, kacak pinggang (siluet) */}
              <g transform={`translate(540 1900)`}>
                <path d="M -150 0 C -150 -260 -120 -360 -60 -380 L 60 -380 C 120 -360 150 -260 150 0 Z" fill="#7A5A48" stroke={C.ink} strokeWidth={7} />
                <path d="M -95 -340 L -200 -250 L -110 -200 M 95 -340 L 200 -250 L 110 -200" fill="none" stroke={C.ink} strokeWidth={22} strokeLinecap="round" strokeLinejoin="round" />
                <path d="M -95 -340 L -200 -250 L -110 -200 M 95 -340 L 200 -250 L 110 -200" fill="none" stroke="#7A5A48" strokeWidth={13} strokeLinecap="round" strokeLinejoin="round" />
                <circle cx={0} cy={-470} r={92} fill="#5B4033" stroke={C.ink} strokeWidth={7} />
              </g>
              {/* gelembung omelan: coretan kusut */}
              <g transform="translate(720 520)" opacity={interpolate(t, [V(20.75), V(20.9)], [0, 1], clamp)}>
                <path d="M -230 -120 C -260 -260 220 -280 240 -130 C 260 10 -210 30 -230 -120 Z M -60 10 L -120 90 L 10 15" fill="#FFFDF6" stroke={C.ink} strokeWidth={6} strokeLinejoin="round" />
                <path
                  d={[...Array(7)].map((_, i) => `M ${-170 + i * 50} ${-170 + ((fr + i * 3) % 6) * 6} q 20 -40 40 0 t 40 0 t 30 -20`).join(" ")}
                  stroke={C.ink}
                  strokeWidth={5}
                  fill="none"
                  strokeLinecap="round"
                />
                <text x={150} y={-200} fontFamily={HAND} fontWeight={700} fontSize={80} fill="#C0503E">
                  !!
                </text>
              </g>
            </>
          )}
        </g>
      </Sketsa>
    </AbsoluteFill>
  );
};

/** Bungkus karakter detail dari gua.ts */
const Karakter: React.FC<{ svg: string; viewBox: string; style: React.CSSProperties }> = ({ svg, viewBox, style }) => (
  <svg viewBox={viewBox} style={{ position: "absolute", ...style }} dangerouslySetInnerHTML={{ __html: svg }} />
);

/** S7: close-up gua kecil, omelan Mama bergema di sekeliling kepala */
const SuaraMama: React.FC = () => {
  const fr = useCurrentFrame();
  const t = fr / FPS + V(23.1);
  const ekspresi = t < V(26.6) ? "bengong" : "senyum";
  const masuk = spring({ frame: fr, fps: FPS, config: { damping: 14, stiffness: 120 } });
  const zoom = 1 + (fr / FPS) * 0.012;
  return (
    <AbsoluteFill>
      <Kertas warna="#F9E0BF" vignette={0.22} />
      {/* gema omelan */}
      <Sketsa>
        {[0, 1, 2, 3, 4].map((i) => {
          const at = 0.3 + i * 0.55;
          const o = interpolate(fr / FPS, [at, at + 0.2, at + 3.2], [0, 1, 0.25], clamp);
          const ang = (i / 5) * Math.PI * 2 + 0.4;
          const cx = 540 + Math.cos(ang) * 390;
          const cy = 1060 + Math.sin(ang) * 330;
          return (
            <g key={i} transform={`translate(${cx} ${cy}) rotate(${i * 13 - 20})`} opacity={o}>
              <path d="M -95 -50 C -110 -120 100 -125 105 -55 C 110 10 -90 15 -95 -50 Z" fill="#FFFDF6" stroke={C.ink} strokeWidth={5} />
              <path d={`M -65 -60 q 15 -25 30 0 t 30 0 t 30 0 t 25 -10`} stroke={C.ink} strokeWidth={4} fill="none" strokeLinecap="round" />
            </g>
          );
        })}
      </Sketsa>
      <Karakter
        svg={bust(ekspresi, GUA_REMAJA)}
        viewBox="0 0 200 220"
        style={{ left: 120, top: 640 + (1 - masuk) * 300, width: 840, height: 924, transform: `scale(${zoom})` }}
      />
    </AbsoluteFill>
  );
};

/** S8: keluarga di meja makan. Ayah diam, Mama heboh, lima cowok nggak bisa diem. */
const MejaMakan: React.FC = () => {
  const fr = useCurrentFrame();
  const t = fr / FPS + V(29.1);
  const sec = fr / FPS;
  const lima = [
    { x: 330, tinggi: 470, rambut: "gua" as Rambut, kaos: "#FFFFFF", lebar: 1 },
    { x: 455, tinggi: 470, rambut: "pendek" as Rambut, kaos: "#C0503E", lebar: 1.15 },
    { x: 580, tinggi: 400, rambut: "jabrik" as Rambut, kaos: "#3E6E8C", lebar: 1 },
    { x: 690, tinggi: 360, rambut: "mangkok" as Rambut, kaos: C.sun, lebar: 0.95 },
    { x: 790, tinggi: 360, rambut: "mangkok" as Rambut, kaos: C.sun, lebar: 0.95 },
  ];
  const mamaTangan = Math.sin(sec * 9) * 22;
  const sorotAyah = interpolate(t, [V(29.12), V(29.4), V(30.6), V(30.74)], [0, 1, 1, 0], clamp);
  const sorotMama = interpolate(t, [V(30.74), V(31.0), V(32.5), V(32.63)], [0, 1, 1, 0], clamp);
  const sorotAnak = interpolate(t, [V(32.63), V(32.9)], [0, 1], clamp);
  return (
    <AbsoluteFill>
      <Kertas warna={C.paperWarm} />
      <Sketsa>
        {/* lampu gantung hangat */}
        <path d="M 540 700 V 760" stroke={C.ink} strokeWidth={4} />
        <path d="M 460 820 Q 540 740 620 820 Z" fill={C.sun} stroke={C.ink} strokeWidth={6} />
        <ellipse cx={540} cy={1000} rx={520} ry={420} fill="rgba(255,214,107,.18)" />
        {/* Ayah (kiri), diam, nggak banyak omong */}
        <g transform="translate(150 1250)" opacity={1 - sorotMama * 0.35 - sorotAnak * 0.35}>
          <path d="M -95 0 C -95 -170 -70 -230 0 -235 C 70 -230 95 -170 95 0 Z" fill="#6E7F6A" stroke={C.ink} strokeWidth={6} />
          <circle cx={0} cy={-305} r={78} fill={C.skin} stroke={C.ink} strokeWidth={6} />
          <path d="M -80 -320 C -85 -400 85 -400 80 -320 Q 40 -365 -80 -320 Z" fill={C.hair} stroke={C.ink} strokeWidth={5} />
          <path d="M -28 -300 h 16 M 12 -300 h 16" stroke={C.ink} strokeWidth={6} strokeLinecap="round" />
          <path d="M -18 -262 h 36" stroke={C.ink} strokeWidth={5} strokeLinecap="round" />
          <text x={0} y={-410} textAnchor="middle" fontFamily={NOTE} fontSize={38} fill={C.ink} opacity={sorotAyah}>
            . . .
          </text>
        </g>
        {/* Mama (kanan), heboh */}
        <g transform="translate(950 1250)" opacity={1 - sorotAyah * 0.35 - sorotAnak * 0.35}>
          <path d="M -95 0 C -95 -170 -70 -230 0 -235 C 70 -230 95 -170 95 0 Z" fill="#C46A5A" stroke={C.ink} strokeWidth={6} />
          <path d={`M -60 -200 L -150 ${-300 + mamaTangan} M 60 -200 L 140 ${-280 - mamaTangan}`} stroke={C.ink} strokeWidth={20} strokeLinecap="round" />
          <path d={`M -60 -200 L -150 ${-300 + mamaTangan} M 60 -200 L 140 ${-280 - mamaTangan}`} stroke={C.skin} strokeWidth={12} strokeLinecap="round" />
          <circle cx={0} cy={-305} r={78} fill="#5B4033" stroke={C.ink} strokeWidth={6} />
          <path d={`M 120 -380 l 30 -30 M 150 -340 l 40 -10 M -130 -380 l -30 -30`} stroke={C.ink} strokeWidth={5} strokeLinecap="round" opacity={0.5 + 0.5 * Math.abs(Math.sin(sec * 9))} />
        </g>
        {/* lima cowok di balik meja */}
        {lima.map((a, i) => (
          <Anak key={i} {...a} y={1360} mulut={i % 2 ? "teriak" : "senyum"} gerak={6 + sorotAnak * 6} fase={i * 1.7} />
        ))}
        {/* meja */}
        <path d="M 40 1250 L 1040 1250 L 1000 1330 L 80 1330 Z" fill="#B9774A" stroke={C.ink} strokeWidth={7} strokeLinejoin="round" />
        <path d="M 120 1330 V 1600 M 960 1330 V 1600" stroke={C.ink} strokeWidth={12} strokeLinecap="round" />
        {[220, 400, 580, 760, 900].map((px, i) => (
          <ellipse key={i} cx={px} cy={1238} rx={56} ry={16} fill="#fff" stroke={C.ink} strokeWidth={4} />
        ))}
      </Sketsa>
    </AbsoluteFill>
  );
};

/** S9 + S10: SENYAP. Lima cowok beku, tinggal gua yang berwarna, kamera pelan ke gua. */
const PalingDepan: React.FC = () => {
  const fr = useCurrentFrame();
  const t = fr / FPS + V(35.04);
  const luntur = interpolate(t, [V(35.04), V(35.04) + 0.6], [0, 1], clamp);
  const zoom = interpolate(t, [V(36.03) - 0.2, V(39.3)], [1, 1.55], { ...clamp, easing: Easing.inOut(Easing.cubic) });
  const lima = LIMA(1320);
  const gx = lima[0].x;
  const gy = 1320 - lima[0].tinggi * 0.6;
  return (
    <AbsoluteFill>
      <Kertas warna={interpolate(luntur, [0, 1], [0, 1]) > 0.5 ? "#EFE9DF" : C.paperWarm} vignette={0.28} />
      <Sketsa>
        <g transform={`translate(${gx} ${gy}) scale(${zoom}) translate(${-gx} ${-gy})`}>
          <path d={`M 80 1330 Q 540 1310 1000 1332`} stroke={C.ink} strokeWidth={5} fill="none" strokeLinecap="round" opacity={0.35} />
          {lima.map((a, i) => (
            <Anak key={i} {...a} abu={i === 0 ? 0 : luntur} mulut={i === 0 ? "datar" : "senyum"} />
          ))}
          {/* sorot cahaya hangat di gua */}
          <ellipse cx={gx} cy={1310} rx={150 * luntur} ry={26 * luntur} fill="rgba(242,181,68,.35)" />
        </g>
      </Sketsa>
    </AbsoluteFill>
  );
};

/** S11: narator "gua yang sekarang" (topi + kacamata bening), cahaya sore keemasan */
const Narator: React.FC = () => {
  const fr = useCurrentFrame();
  const masuk = spring({ frame: fr, fps: FPS, config: { damping: 15, stiffness: 110 } });
  return (
    <AbsoluteFill>
      <Kertas warna="#F6DDAE" vignette={0.2} />
      <AbsoluteFill style={{ background: "radial-gradient(circle at 70% 25%, rgba(255,214,107,.55) 0%, rgba(255,214,107,0) 55%)" }} />
      <Karakter
        svg={fullBody("senyum", GUA_SEKARANG_BENING)}
        viewBox="0 0 240 470"
        style={{ left: 250, top: 560 + (1 - masuk) * 120, width: 580, height: 1136, opacity: masuk }}
      />
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------------ KOMPOSISI
type Ep01Props = { musik: boolean };

export const Ep01: React.FC<Ep01Props> = ({ musik }) => {
  return (
    <AbsoluteFill style={{ backgroundColor: C.paper }}>
      <GuaDefs />
      {/* --- gambar --- */}
      <Sequence durationInFrames={f(4.95)}>
        <LimaCowok mulai={0.05} />
      </Sequence>
      <Sequence from={f(4.95)} durationInFrames={f(1.0)}>
        <KartuJudul />
      </Sequence>
      <Sequence from={f(5.95)} durationInFrames={f(V(16.88) - 0.2 - 5.95)}>
        <Rumah />
      </Sequence>
      <Sequence from={f(V(16.88) - 0.2)} durationInFrames={f(V(23.1) - (V(16.88) - 0.2))}>
        <Aturan />
      </Sequence>
      <Sequence from={f(V(23.1))} durationInFrames={f(V(29.1) - V(23.1))}>
        <SuaraMama />
      </Sequence>
      <Sequence from={f(V(29.1))} durationInFrames={f(V(35.04) - V(29.1))}>
        <MejaMakan />
      </Sequence>
      <Sequence from={f(V(35.04))} durationInFrames={f(42.5 - V(35.04))}>
        <PalingDepan />
      </Sequence>
      <Sequence from={f(42.5)} durationInFrames={f(V(41.71) - 0.1 - 42.5)}>
        <Narator />
      </Sequence>
      <Sequence from={f(V(41.71) - 0.1)}>
        <LimaCowok mulai={0} akhir />
      </Sequence>

      {/* --- teks layar (cerita tanpa suara) --- */}
      <Teks at={0.15} sampai={4.9} y={260}>POV: anak pertama dari 5 bersaudara</Teks>
      <Teks at={V(3.86)} sampai={4.9} y={520} size={120} stabilo miring={2}>Cowok semua.</Teks>
      <Teks at={V(5.21)} sampai={V(7.47)} y={300}>Rumah sederhana. Nggak gede.</Teks>
      <Teks at={V(7.6)} sampai={V(10.3)} y={250} size={84}>4 kamar.</Teks>
      <Teks at={V(8.5)} sampai={V(10.3)} y={350} size={84}>2 kamar mandi.</Teks>
      <Teks at={V(9.5)} sampai={V(10.3)} y={460} size={110} stabilo>7 orang.</Teks>
      <Teks at={V(10.4)} sampai={V(16.75)} y={200} size={80}>Siapa tidur di mana?</Teks>
      <Teks at={V(14.36)} sampai={V(16.75)} y={330} size={80} stabilo miring={2}>Si kembar? Sama Ayah & Mama.</Teks>
      <Teks at={V(16.88)} sampai={V(19.2)} y={300} size={96}>Ada satu aturan di rumah ini.</Teks>
      <Teks at={V(19.25)} sampai={V(22.05)} y={200} size={92}>Yang salah satu...</Teks>
      <Teks at={V(20.75)} sampai={V(22.05)} y={310} size={104} stabilo>...yang dimarahin lima.</Teks>
      <Teks at={V(22.11)} sampai={V(23.05)} y={230} size={150} warna="#C0503E" miring={-4}>Termasuk gua.</Teks>
      <Teks at={V(23.4)} sampai={V(29.0)} y={260} size={82}>Suara yang paling nempel di kepala gua:</Teks>
      <Teks at={V(26.75)} sampai={V(29.0)} y={430} size={100} stabilo>suara Mama marahin kita semua.</Teks>
      <Teks at={V(29.12)} sampai={V(34.95)} y={210} size={70}>Ayah yang nggak banyak omong.</Teks>
      <Teks at={V(30.74)} sampai={V(34.95)} y={350} size={70}>Mama yang keras, tapi lembut.</Teks>
      <Teks at={V(32.63)} sampai={V(34.95)} y={490} size={76} stabilo>Lima cowok yang nggak bisa diem.</Teks>
      <Teks at={V(36.03)} sampai={42.4} y={300} size={110}>Gua anak pertama.</Teks>
      <Teks at={V(37.4)} sampai={42.4} y={440} size={86}>Yang paling tua.</Teks>
      <Teks at={V(38.48)} sampai={42.4} y={550} size={110} stabilo>Yang paling depan.</Teks>
      <Teks at={V(39.6)} sampai={V(41.71) - 0.15} y={300} size={100}>...dan ini baru rumahnya.</Teks>
      <Teks at={V(41.71)} y={360} size={92} miring={-1}>...dan gua belum selesai cerita.</Teks>

      <Penanda teks="dulu, di rumah" dari={5.95} sampai={V(35.04)} />
      <Penanda teks="sekarang" dari={42.6} sampai={V(41.71) - 0.15} />

      <Butiran />

      {/* --- suara --- */}
      <Narasi />
      <EfekSuara />
      <Musik pakai={musik} />
    </AbsoluteFill>
  );
};
