// SULUNG Part 13 — "Gua nggak bisa nolak" (naskah v3, pola recut audit 10 Des). Babak 2 DIA, dunia 2D. Abu-abu, hujan satu-satunya yang berwarna tipis.
// Narasi: public/ep13/narasi.mp3 = BAHAN AUDIO/SULUNG - EPS 13.mp3, digenerate Claude 11 Des 2026 di ElevenLabs akun user,
// suara Ricky (Eleven v4), Generation 1. +2,5 dB (0–20), +3 dB (30+), rata ±−23,5 dB.
// Waktu video: +1,0 dtk jeda (cuma hujan) sebelum "Dan chat itu..." (audio 36,0).
// Sound: rekaman asli SOUND (motor, ting, detak, pop, flashback, petik; musik Lance Conrad – Happily Ever After tipis di adegan hujan,
// Yoed Nir – Into the Dark dari "ketawa orang yang nggak tau apa-apa"). Suara hujan nggak ada di SOUND, jadi nggak dipakai.
import React from "react";
import { AbsoluteFill, Audio, Easing, interpolate, Sequence, spring, staticFile, useCurrentFrame } from "remotion";
import { Orang2D, TINTA } from "../dua/Dunia2D";
import { JalanKota2D, Motor2D } from "../dua/Jalan2D";
import { PostIt2D } from "../dua/Konser2D";
import { TagSeri } from "../dua/Layar2D";
import { LayarChat2D } from "../dua/Properti2D";
import { Butiran, Halus, halus, useT, Vignette } from "../tiga/efek";
import { clamp, f, FPS, type Frasa, PenandaWaktu, Subtitle, TEBAL, buatPotongan, buatSuara } from "../tiga/kit";

export const EP13_FPS = FPS;
export const EP13_FRAMES = 1290; // 43 detik

const J1 = 36.0;
const JEDA = 1.0;
const V = (a: number) => (a < J1 ? a : a + JEDA);

const { gain, Sfx } = buatSuara("ep13/sfx", {
  "flashback.mp3": -20.6, "jantung.mp3": -17.1, "motor.mp3": -15.7, "musik-hangat.m4a": -17.5, "musik-sedih.m4a": -19.7,
  "petik.wav": -22.4, "pop.mp3": -21.0, "ting.mp3": -23.3,
});

const FRASA: Frasa[] = [
  // kalimat 1 jadi teks besar frame 1
  ["malam itu gua udah di atas motor.", 3.88, 5.49],
  ["mesin nyala.", 6.12, 6.71],
  ["dan gua diem lama.", 7.31, 8.31],
  ["dari kecil gua belajar ngalah.", 8.91, 10.45],
  ["bilang \"gapapa kok\".", 10.88, 12.07],
  ["nggak enakan.", 12.62, 13.27],
  ["gua nggak mau nyakitin perasaan mantan gua.", 13.71, 15.65],
  ["ternyata... gua takut nyakitin orang yang salah.", 16.18, 18.99],
  ["kita cuma ketemu sekali.", 19.51, 20.73],
  ["nggak ada rasa apa-apa.", 21.15, 22.21],
  ["tapi gua nggak cerita ke dia.", 22.67, 23.94],
  ["terus suatu hari, kita nyuci motor bareng.", 24.36, 26.75],
  ["hujan-hujanan.", 27.06, 27.8],
  ["dia ketawa lepas.", 28.13, 29.27],
  ["dan gua... diem.", 29.68, 31.1],
  ["ketawa orang yang nggak tau apa-apa.", 31.5, 33.23],
  ["di situ gua ngerasa bersalah banget.", 33.69, 35.5],
  ["dan chat itu... masih ada di HP gua.", 36.53, 39.13],
  ["...dan gua belum selesai cerita.", 39.68, 41.05],
];
const POTONGAN = buatPotongan(FRASA, V);
const kuning = (t: string) => ["DIEM", "NGALAH.", "GAPAPA", "SALAH.", "DIA.", "APA-APA.", "BANGET.", "HP GUA."].some((k) => t.includes(k));

const GUA = { kacamata: true, baju: "#F4F1EA", celana: "#3E5C80" } as const;
const DIA = { gayaRambut: "panjang" as const, rok: "#000", siluet: "#5B3A44" };

const Zoom: React.FC<{ z: number; fx?: number; fy?: number; children: React.ReactNode }> = ({ z, fx = 540, fy = 960, children }) => (
  <AbsoluteFill style={{ transform: `scale(${z})`, transformOrigin: `${fx}px ${fy}px` }}>{children}</AbsoluteFill>
);
const Svg: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0 }}>{children}</svg>
);
const RNG = (n: number) => {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
};

const TeksBanting: React.FC<{ kata: string[]; mulai: number; jarak?: number; top?: number; kuningDari?: number }> = ({ kata, mulai, jarak = 0.32, top = 300, kuningDari = 4 }) => {
  const fr = useCurrentFrame();
  const t = fr / FPS;
  return (
    <div style={{ position: "absolute", left: 60, right: 150, top, display: "flex", flexWrap: "wrap", gap: "6px 26px", fontFamily: TEBAL, fontWeight: 900, fontSize: 112, lineHeight: 1.0, WebkitTextStroke: "14px #111", paintOrder: "stroke fill", textShadow: "0 10px 0 rgba(0,0,0,.35)" }}>
      {kata.map((k, i) => {
        const at = mulai + i * jarak;
        const s = spring({ frame: fr - f(at), fps: FPS, config: { damping: 9, stiffness: 220, mass: 0.6 } });
        return <span key={i} style={{ display: "inline-block", opacity: t >= at ? 1 : 0, color: i >= kuningDari ? "#FFD23F" : "#FFFFFF", transform: `scale(${2.2 - 1.2 * s}) rotate(${(1 - s) * (i % 2 ? 8 : -8)}deg)` }}>{k}</span>;
      })}
    </div>
  );
};

/** hujan doodle */
const Hujan: React.FC<{ t: number; n?: number; o?: number }> = ({ t, n = 80, o = 0.55 }) => (
  <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0 }}>
    {[...Array(n)].map((_, i) => {
      const x = RNG(i) * 1180 - 50;
      const y = ((RNG(i + 50) * 2100 + t * (1500 + RNG(i + 9) * 600)) % 2100) - 100;
      return <path key={i} d={`M${x} ${y} l-14 46`} stroke="#DCE8F5" strokeWidth={4} strokeLinecap="round" opacity={o} />;
    })}
  </svg>
);

// ------------------------------------------------------------------ ADEGAN
/** gelap, lampu motor nyala mendadak, gua di atas motor diem (frame 1, beat 2, loop) */
const AdeganMotorDiem: React.FC<{ dari: number; z0?: number; z1?: number; fokusKaki?: boolean }> = ({ dari, z0 = 1.0, z1 = 1.5, fokusKaki }) => {
  const T = useT();
  const l = T - dari;
  const nyala = l < 0.15 ? 0 : l < 0.3 ? (Math.floor(l * 40) % 2) : 1;
  const getar = Math.sin(T * 55) * 2.5;
  const z = z0 + halus(dari, dari + 3.6, T, Easing.out(Easing.cubic)) * (z1 - z0);
  return (
    <AbsoluteFill style={{ background: "#07090F" }}>
      <Zoom z={z} fx={fokusKaki ? 520 : 470} fy={fokusKaki ? 1650 : 1260}>
        <AbsoluteFill style={{ opacity: 0.25 + nyala * 0.55 }}>
          <JalanKota2D t={T} geser={0} malam={1} />
        </AbsoluteFill>
        <Svg>
          <g transform={`translate(0 ${getar})`}>
            <Motor2D x={470} y={1720} skala={0.95} putar={0} t={T} rambut={0} lampu={nyala} id="md" gua={{ ...GUA, senyum: false, lirik: 0.2 }} />
          </g>
          {/* asap knalpot */}
          {[0, 1, 2].map((i) => {
            const u = ((T * 0.8 + i / 3) % 1);
            return <circle key={i} cx={130 - u * 120} cy={1560 - u * 90} r={20 + u * 40} fill="#8A8C96" opacity={(1 - u) * 0.4} />;
          })}
        </Svg>
      </Zoom>
      <Vignette kuat={0.6} warna="0,0,10" />
    </AbsoluteFill>
  );
};

/** dari kecil belajar ngalah: post-it di spion, pudar */
const AdeganSpionPostIt: React.FC = () => {
  const T = useT();
  const p1 = halus(V(9.0), V(9.3), T, Easing.out(Easing.back(1.8)));
  const p2 = halus(V(10.9), V(11.2), T, Easing.out(Easing.back(1.8)));
  const p3 = halus(V(12.6), V(12.9), T, Easing.out(Easing.back(1.8)));
  const pudar = halus(V(13.0), V(13.7), T);
  return (
    <AbsoluteFill style={{ background: "#0B0E1A" }}>
      <Zoom z={1.0 + halus(V(8.9), V(13.7), T, Easing.linear) * 0.1} fx={540} fy={860}>
        <Svg>
          <path d="M540 1160 L560 1700" stroke="#3C3A40" strokeWidth={30} strokeLinecap="round" />
          <ellipse cx={540} cy={860} rx={410} ry={320} fill="#26221F" stroke={TINTA} strokeWidth={8} />
          <ellipse cx={540} cy={860} rx={380} ry={290} fill="#3A4258" />
          {[0, 1, 2].map((i) => <circle key={i} cx={300 + i * 230} cy={760} r={40} fill="#FFF1B8" opacity={0.22} />)}
          <g opacity={1 - pudar * 0.55}>
            <PostIt2D x={420} y={800} teks="ngalah" rot={-6} p={p1} w={260} />
            <PostIt2D x={650} y={900} teks="gapapa kok" rot={6} p={p2} w={320} />
            <PostIt2D x={500} y={1010} teks="nggak enakan" rot={-3} p={p3} w={330} />
          </g>
        </Svg>
      </Zoom>
      <Vignette kuat={0.55} warna="0,0,10" />
    </AbsoluteFill>
  );
};

/** mantan: siluet jauh tanpa wajah, kabut; lalu close gua "orang yang salah" */
const AdeganMantan: React.FC = () => {
  const T = useT();
  const close = T > V(16.1);
  if (!close) {
    return (
      <AbsoluteFill style={{ background: "linear-gradient(180deg, #2A2F44 0%, #4A4E62 100%)" }}>
        <Svg>
          <rect x={0} y={1350} width={1080} height={570} fill="#353848" />
          <Orang2D x={760} y={1360} skala={0.55} siluet="#20222E" gayaRambut="sebahu" />
          <rect x={0} y={1100} width={1080} height={300} fill="#9AA0B4" opacity={0.25} />
          <Orang2D x={330} y={1700} skala={1.0} {...GUA} senyum={false} lirik={1} />
        </Svg>
        <Vignette kuat={0.55} warna="0,0,10" />
      </AbsoluteFill>
    );
  }
  return (
    <AbsoluteFill style={{ background: "#151A2A" }}>
      <Zoom z={2.6 + halus(V(16.1), V(19.4), T, Easing.linear) * 0.4} fx={540} fy={1020}>
        <Svg>
          <Orang2D x={540} y={1500} {...GUA} senyum={false} />
          {/* pantulan lampu jalan di kacamata */}
          <circle cx={526} cy={1022} r={5} fill="#FFF1B8" opacity={0.9} />
          <circle cx={570} cy={1022} r={5} fill="#FFF1B8" opacity={0.9} />
        </Svg>
      </Zoom>
      <Vignette kuat={0.65} warna="0,0,10" />
    </AbsoluteFill>
  );
};

/** ketemu sekali: dua siluet berjauhan di bangku, lalu HP chat sama dia biasa aja */
const AdeganBangku: React.FC = () => {
  const T = useT();
  const hp = T > V(22.6);
  if (hp) {
    return (
      <AbsoluteFill style={{ background: "#141B33" }}>
        <Zoom z={1.05} fx={540} fy={700}>
          <Svg>
            <LayarChat2D ketikan="" kursor={false} pesan={[{ teks: "xxxxxxxxxxxxx", dari: "dia", blur: true }, { teks: "xxxxxxxx", dari: "gua", blur: true, o: halus(V(23.0), V(23.2), T) }]} />
            <g transform="translate(460 455)"><path d="M0 0 c-10 -14 -30 -5 -22 10 l22 18 l22 -18 c8 -15 -12 -24 -22 -10 z" fill="#E2574C" /></g>
          </Svg>
        </Zoom>
        <Vignette kuat={0.45} warna="5,10,30" />
      </AbsoluteFill>
    );
  }
  return (
    <AbsoluteFill style={{ background: "linear-gradient(180deg, #3A3E52 0%, #5A5D6E 100%)" }}>
      <Zoom z={1.1 + halus(V(19.4), V(22.6), T, Easing.linear) * 0.1} fx={540} fy={1300}>
        <Svg>
          <rect x={0} y={1440} width={1080} height={480} fill="#45475A" />
          <rect x={140} y={1330} width={800} height={30} rx={8} fill="#6A5A4E" stroke={TINTA} strokeWidth={4} />
          <rect x={180} y={1360} width={20} height={90} fill="#5A4A3E" /><rect x={880} y={1360} width={20} height={90} fill="#5A4A3E" />
          <g transform="translate(260 1440) scale(0.8)"><Orang2D x={0} y={0} {...GUA} senyum={false} lirik={0.3} /></g>
          <g transform="translate(820 1440) scale(0.78)"><Orang2D x={0} y={0} siluet="#22242E" gayaRambut="sebahu" /></g>
          {/* jarak kosong di tengah */}
          <path d="M380 1200 L700 1200" stroke="#BFC3D2" strokeWidth={4} strokeDasharray="14 14" opacity={0.6} />
        </Svg>
      </Zoom>
      <Vignette kuat={0.5} warna="0,0,10" />
    </AbsoluteFill>
  );
};

/** hujan sore, nyuci motor bareng, dia ketawa, gua diem */
const AdeganHujan: React.FC = () => {
  const T = useT();
  const ketawa = T > V(28.1);
  const diem = T > V(29.7);
  const close = T > V(31.45);
  const getarKetawa = ketawa ? Math.sin(T * 20) * 6 : 0;
  if (close) {
    // close tetesan hujan di kacamata
    return (
      <AbsoluteFill style={{ background: "#2A3040" }}>
        <Zoom z={3.0} fx={540} fy={1020}>
          <Svg>
            <Orang2D x={540} y={1500} {...GUA} senyum={false} />
            {[0, 1, 2, 3].map((i) => {
              const y = 1000 + ((T * 30 + i * 9) % 40);
              return <ellipse key={i} cx={512 + (i % 2) * 52 + (i > 1 ? 8 : 0)} cy={y} rx={4} ry={6} fill="#DCE8F5" opacity={0.9} />;
            })}
          </Svg>
        </Zoom>
        <Hujan t={T} n={50} o={0.4} />
        <Vignette kuat={0.6} warna="0,0,10" />
      </AbsoluteFill>
    );
  }
  const sore = "#C9A08A";
  return (
    <AbsoluteFill style={{ background: `linear-gradient(180deg, #8C8FA6 0%, ${sore} 70%, #A88E80 100%)` }}>
      <Zoom z={1.15 + (ketawa ? halus(V(28.1), V(31.4), T, Easing.out(Easing.cubic)) * 0.3 : 0)} fx={560} fy={1200}>
        <Svg>
          <rect x={0} y={1240} width={1080} height={680} fill="#7E7A86" />
          {/* genangan */}
          <ellipse cx={540} cy={1520} rx={420} ry={50} fill="#B8C4D6" opacity={0.35} />
          <Motor2D x={560} y={1520} skala={0.8} putar={0} t={T} rambut={0} id="hm" />
          {/* busa sabun */}
          {[...Array(14)].map((_, i) => (
            <circle key={i} cx={420 + RNG(i) * 300 + Math.sin(T * 2 + i) * 6} cy={1240 + RNG(i + 5) * 160 - ((T * 20 + i * 13) % 40)} r={12 + RNG(i + 2) * 16} fill="#FFFFFF" stroke="#D8E4F0" strokeWidth={3} opacity={0.9} />
          ))}
          {/* gua pegang selang */}
          <Orang2D x={240} y={1520} skala={0.95} {...GUA} tanganKanan={0.7} senyum={!diem} senyumLebar={!ketawa} lirik={ketawa ? 1 : 0.4} />
          {!diem && <path d={`M350 1150 Q520 ${1000 + Math.sin(T * 9) * 20} 640 1250`} stroke="#BFE3FF" strokeWidth={10} fill="none" opacity={0.8} strokeDasharray="20 10" strokeDashoffset={-T * 200} />}
          {/* dia ketawa (wajah ketutup rambut basah) */}
          <g transform={`translate(${getarKetawa * 0.4} 0)`}>
            <Orang2D x={830} y={1520} skala={0.9} {...DIA} napas={ketawa ? Math.abs(Math.sin(T * 14)) : 0} nengok={ketawa ? Math.sin(T * 12) * 0.5 : 0} />
          </g>
          {ketawa && !diem && [0, 1].map((i) => (
            <text key={i} x={690 + i * 80} y={880 - ((T * 90 + i * 50) % 120)} fontFamily={TEBAL} fontWeight={900} fontSize={50} fill="#FFF3E2" stroke={TINTA} strokeWidth={5} paintOrder="stroke" opacity={0.85}>HA</text>
          ))}
        </Svg>
      </Zoom>
      <Hujan t={T} n={90} o={0.5} />
      <Vignette kuat={0.35} warna="20,10,20" />
    </AbsoluteFill>
  );
};

/** bersalah: hujan aja, abu, lalu HP basah di saku, chat itu masih ada */
const AdeganBersalah: React.FC = () => {
  const T = useT();
  const hp = T > V(36.4);
  if (hp) {
    return (
      <AbsoluteFill style={{ background: "#1A1F2C" }}>
        <Zoom z={1.0 + halus(V(36.4), V(39.5), T, Easing.linear) * 0.12} fx={540} fy={760}>
          <Svg>
            <rect x={190} y={230} width={700} height={1300} rx={70} fill="#1d1915" stroke={TINTA} strokeWidth={6} />
            <rect x={220} y={300} width={640} height={1160} rx={30} fill="#F2EEE8" />
            <text x={260} y={390} fontFamily="Montserrat, Arial" fontWeight={900} fontSize={46} fill={TINTA}>Chat</text>
            {[0, 1, 2, 3, 4].map((i) => {
              const sorot = i === 1;
              return (
                <g key={i} transform={`translate(0 ${450 + i * 150})`}>
                  {sorot && <rect x={232} y={-10} width={616} height={130} rx={20} fill="#E2574C" opacity={0.18 + 0.1 * Math.sin(T * 4)} />}
                  <circle cx={300} cy={55} r={44} fill={sorot ? "#C9A9B8" : "#D8D2CA"} />
                  <rect x={370} y={30} width={sorot ? 240 : 200 + i * 20} height={22} rx={11} fill="#2B2622" opacity={sorot ? 0.9 : 0.5} />
                  <rect x={370} y={66} width={300} height={16} rx={8} fill="#B8AAA0" />
                </g>
              );
            })}
            {/* tetes air di layar */}
            {[...Array(9)].map((_, i) => <ellipse key={i} cx={260 + RNG(i) * 560} cy={330 + RNG(i + 3) * 1080} rx={10} ry={14} fill="#DCE8F5" opacity={0.6} />)}
          </Svg>
        </Zoom>
        <Vignette kuat={0.55} warna="0,0,10" />
      </AbsoluteFill>
    );
  }
  return (
    <AbsoluteFill style={{ background: "#3A3E4E" }}>
      <Zoom z={2.0 + halus(V(33.6), V(36.4), T, Easing.linear) * 0.3} fx={420} fy={1140}>
        <Svg>
          <rect x={0} y={1420} width={1080} height={500} fill="#55545E" />
          <Orang2D x={420} y={1700} skala={0.95} {...GUA} senyum={false} nengok={0.4} />
        </Svg>
      </Zoom>
      <Hujan t={T} n={110} o={0.6} />
      <Vignette kuat={0.6} warna="0,0,10" />
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------------ KOMPOSISI
export const Ep13: React.FC<{ musik: boolean }> = ({ musik }) => {
  const AKHIR = EP13_FRAMES / FPS;
  const T0 = useCurrentFrame() / FPS;
  // abu dominan; adegan hujan satu-satunya yang berwarna tipis
  const sat = interpolate(T0, [0, V(24.1), V(24.6), V(31.3), V(31.6), V(33.6)], [0.35, 0.35, 0.8, 0.8, 0.45, 0.2], clamp);
  return (
    <AbsoluteFill style={{ backgroundColor: "#000" }}>
      <AbsoluteFill style={{ filter: `saturate(${sat})` }}>
        <Halus dari={0} sampai={V(3.85)} masuk={0}><AdeganMotorDiem dari={0} z0={1.0} z1={1.45} /></Halus>
        <Halus dari={V(3.85)} sampai={V(8.85)} masuk={0.3}><AdeganMotorDiem dari={V(3.85) - 2} z0={1.6} z1={1.8} fokusKaki /></Halus>
        <Halus dari={V(8.85)} sampai={V(13.7)} masuk={0.35}><AdeganSpionPostIt /></Halus>
        <Halus dari={V(13.7)} sampai={V(19.4)} masuk={0.35}><AdeganMantan /></Halus>
        <Halus dari={V(19.4)} sampai={V(24.3)} masuk={0.35}><AdeganBangku /></Halus>
        <Halus dari={V(24.3)} sampai={V(33.6)} masuk={0.45}><AdeganHujan /></Halus>
        <Halus dari={V(33.6)} sampai={V(39.5)} masuk={0.4}><AdeganBersalah /></Halus>
        <Halus dari={V(39.5)} sampai={AKHIR} masuk={0.3}><AdeganMotorDiem dari={V(39.6)} z0={1.0} z1={1.45} /></Halus>
      </AbsoluteFill>

      <TagSeri part={13} />
      <Halus dari={V(3.9)} sampai={V(8.8)} masuk={0}><PenandaWaktu teks="semester 7" /></Halus>
      <Halus dari={0} sampai={V(3.8)} masuk={0}><TeksBanting kata={["GUA", "TAU", "ITU", "SALAH.", "DARI", "DETIK", "PERTAMA."]} mulai={0} jarak={0.36} kuningDari={3} /></Halus>
      <Halus dari={V(40.9)} sampai={AKHIR} masuk={0}><TeksBanting kata={["GUA", "TAU", "ITU"]} mulai={V(40.95)} jarak={0.3} /></Halus>
      <Butiran />
      <div style={{ position: "absolute", inset: 0, transform: "translateY(260px)" }}><Subtitle potongan={POTONGAN} kuning={kuning} /></div>

      {/* narasi: 2 potong */}
      <Sequence durationInFrames={f(J1)} layout="none">
        <Audio src={staticFile("ep13/narasi.mp3")} trimAfter={f(J1)} />
      </Sequence>
      <Sequence from={f(V(J1))} layout="none">
        <Audio src={staticFile("ep13/narasi.mp3")} trimBefore={f(J1)} />
      </Sequence>

      {/* efek suara (rekaman asli) */}
      <Sfx at={0.0} file="motor.mp3" level={-46} potong={8.8} />
      {[9.0, 10.9, 12.6].map((a, i) => <Sfx key={i} at={V(a)} file="pop.mp3" level={-46} />)}
      <Sfx at={V(9.0) - 0.2} file="petik.wav" level={-44} />
      <Sfx at={V(13.6)} file="flashback.mp3" level={-46} />
      <Sfx at={V(23.0)} file="ting.mp3" level={-44} />
      <Sfx at={V(35.5)} file="jantung.mp3" level={-42} potong={1.0 + JEDA} />
      <Sfx at={V(36.5)} file="ting.mp3" level={-42} />
      <Sfx at={V(39.6)} file="motor.mp3" level={-48} potong={AKHIR - V(39.6)} />

      {/* musik (versi Shorts): sepi di awal, hangat tipis pas hujan, cello dari "ketawa orang yang nggak tau apa-apa", mati di jeda */}
      {musik && (
        <>
          <Sequence from={f(V(24.2))} durationInFrames={f(V(31.8) - V(24.2))} layout="none">
            <Audio src={staticFile("ep13/sfx/musik-hangat.m4a")} volume={(fr) => {
              const t = V(24.2) + fr / FPS;
              return gain("musik-hangat.m4a", -37) * interpolate(t, [V(24.2), V(24.9), V(29.6), V(31.8)], [0, 1, 0.8, 0], clamp);
            }} />
          </Sequence>
          <Sequence from={f(V(31.3))} durationInFrames={f(V(J1) - V(31.3))} layout="none">
            <Audio src={staticFile("ep13/sfx/musik-sedih.m4a")} volume={(fr) => {
              const t = V(31.3) + fr / FPS;
              return gain("musik-sedih.m4a", -37) * interpolate(t, [V(31.3), V(32.0), V(35.4), V(J1)], [0, 1, 1, 0], clamp);
            }} />
          </Sequence>
        </>
      )}
    </AbsoluteFill>
  );
};

