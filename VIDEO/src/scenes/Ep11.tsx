// SULUNG Part 11 — "Di tengah konser kampus" (naskah v3, pola recut audit 10 Des: ±45 dtk, frame 1 teks besar + gerakan,
// sudut anak sulung, loop). Babak 2 DIA, dunia 2D.
// Narasi: public/ep11/narasi.mp3 = BAHAN AUDIO/SULUNG - EPS 11.mp3, digenerate Claude 10 Des 2026 di ElevenLabs akun user,
// suara "Ricky - Soft & Authentic Indonesian" (Eleven v4), **take 1 (Generation 1), pilihan user**. Dinaikin +1,5 dB (15–25) & +2 dB (33+).
// Waktu video: +0,7 dtk di jeda alami 1,5 dtk sebelum "Dan dia... nerima gua" (audio 25,7), +0,6 dtk lampu mati sebelum "Dan ternyata" (audio 37,8).
// Konstanta adegan ditulis dalam waktu take 2 lalu dipetain ke take 1 lewat M(); subtitle & narasi pakai waktu take 1 langsung (V1).
// Sound: rekaman asli dari folder SOUND (band konser = Ikoliks – Get That Feeling diredam biar kedengeran dari kerumunan,
// jadian = Lance Conrad – Happily Ever After).
import React from "react";
import { AbsoluteFill, Audio, Easing, interpolate, Sequence, spring, staticFile, useCurrentFrame } from "remotion";
import { Kilau2D, Orang2D } from "../dua/Dunia2D";
import { JalanKota2D, Motor2D } from "../dua/Jalan2D";
import { Cermin2D, Confetti2D, GelembungKata2D, Konser2D, PostIt2D } from "../dua/Konser2D";
import { TagSeri } from "../dua/Layar2D";
import { KamarMalam2D } from "../dua/Properti2D";
import { Butiran, Gelembung, Halus, halus, useT, Vignette } from "../tiga/efek";
import { clamp, f, FPS, type Frasa, PenandaWaktu, Subtitle, TEBAL, buatPotongan, buatSuara } from "../tiga/kit";

export const EP11_FPS = FPS;
export const EP11_FRAMES = 1360; // 45,3 detik

const J1 = 25.7;
const J2 = 37.8;
const JEDA1 = 0.7;
const JEDA2 = 0.6;
/** waktu audio take 1 → waktu video */
const V1 = (a: number) => (a < J1 ? a : a < J2 ? a + JEDA1 : a + JEDA1 + JEDA2);
// titik pasangan awal kalimat: take 2 → take 1
const P2 = [0, 3.01, 5.26, 7.03, 10.12, 11.55, 14.27, 15.78, 19.19, 20.91, 23.25, 25.2, 25.79, 28.15, 30.59, 32.82, 35.37, 37.27, 37.48, 38.79, 40.81, 42.61, 44];
const P1 = [0, 3.09, 5.44, 7.21, 10.12, 11.56, 14.17, 15.55, 19.0, 20.74, 23.4, 25.7, 26.43, 28.77, 31.23, 33.33, 35.86, 37.8, 38.03, 39.22, 41.29, 43.12, 44.5];
const M = (a: number) => interpolate(a, P2, P1, { extrapolateLeft: "clamp", extrapolateRight: "extend" });
/** konstanta adegan (waktu take 2) → waktu video */
const V = (a: number) => V1(M(a));

const { gain, Sfx } = buatSuara("ep11/sfx", {
  "jantung.mp3": -17.1, "kilau.mp3": -26.1, "motor.mp3": -15.7, "musik-jadian.m4a": -17.2, "musik-konser.m4a": -18.2,
  "petik.wav": -22.4, "pop.mp3": -21.0, "whoosh.mp3": -19.1, "yeay.m4a": -15.0,
});

const FRASA: Frasa[] = [
  // kalimat 1 jadi teks besar frame 1 (subtitle dimatiin). Waktu = take 1.
  ["dari kecil gua biasa ngalah.", 3.09, 4.97],
  ["bilang \"gapapa kok\".", 5.44, 6.7],
  ["tapi malam itu, di tengah konser kampus...", 7.21, 9.75],
  ["gua minta satu hal.", 10.12, 11.18],
  ["dari siang gua latihan ngomong di depan cermin.", 11.56, 13.91],
  ["gagal mulu.", 14.17, 15.17],
  ["malamnya, tiap mau ngomong... ketutup sorakan.", 15.55, 18.64],
  ["ribuan orang teriak.", 19.0, 20.32],
  ["yang gua denger cuma jantung gua sendiri.", 20.74, 22.93],
  ["akhirnya gua bilang.", 23.4, 24.94],
  ["dan dia... nerima gua.", 26.43, 28.31],
  ["hari itu, kebahagiaan gua mulai.", 28.77, 30.94],
  ["gua nggak berhenti senyum sampai pulang.", 31.23, 32.97],
  ["malam itu gua janji sama diri gua sendiri:", 33.33, 35.49],
  ["gua nggak bakal ngerusak ini.", 35.86, 37.57],
  ["dan ternyata...", 38.03, 38.82],
  ["gua juga yang ngelanggar janji itu.", 39.22, 40.86],
  ["...dan gua belum selesai cerita.", 41.29, 43.12],
];
const POTONGAN = buatPotongan(FRASA, V1);
const kuning = (t: string) => ["NGALAH.", "GAPAPA", "SATU HAL.", "GAGAL", "NERIMA", "JANJI", "NGERUSAK", "NGELANGGAR"].some((k) => t.includes(k));

const GUA = { kacamata: true, baju: "#F4F1EA", celana: "#3E5C80" } as const;
const DIA = { gayaRambut: "panjang" as const, rok: "#000", siluet: "#5B3A44" };

const Zoom: React.FC<{ z: number; fx?: number; fy?: number; children: React.ReactNode }> = ({ z, fx = 540, fy = 960, children }) => (
  <AbsoluteFill style={{ transform: `scale(${z})`, transformOrigin: `${fx}px ${fy}px` }}>{children}</AbsoluteFill>
);
const Svg: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0 }}>{children}</svg>
);

/** teks besar frame 1: kata dibanting satu-satu */
const TeksBanting: React.FC<{ kata: string[]; mulai: number; jarak?: number; top?: number }> = ({ kata, mulai, jarak = 0.32, top = 360 }) => {
  const fr = useCurrentFrame();
  const t = fr / FPS;
  return (
    <div style={{ position: "absolute", left: 60, right: 150, top, display: "flex", flexWrap: "wrap", gap: "6px 26px", fontFamily: TEBAL, fontWeight: 900, fontSize: 118, lineHeight: 1.0, color: "#FFFFFF", WebkitTextStroke: "14px #111", paintOrder: "stroke fill", textShadow: "0 10px 0 rgba(0,0,0,.35)" }}>
      {kata.map((k, i) => {
        const at = mulai + i * jarak;
        const s = spring({ frame: fr - f(at), fps: FPS, config: { damping: 9, stiffness: 220, mass: 0.6 } });
        return (
          <span key={i} style={{ display: "inline-block", opacity: t >= at ? 1 : 0, transform: `scale(${2.2 - 1.2 * s}) rotate(${(1 - s) * (i % 2 ? 8 : -8)}deg)`, color: i >= kata.length - 2 ? "#FFD23F" : "#FFFFFF" }}>{k}</span>
        );
      })}
    </div>
  );
};

// ------------------------------------------------------------------ ADEGAN
/** kerumunan konser + gua & dia di tengah (frame 1, konser, beku, loop) */
const AdeganKonser: React.FC<{ dari: number; z0?: number; z1?: number; beku?: (T: number) => number; fokus?: boolean; lampu?: (T: number) => number; redup?: (T: number) => number; gelembung?: boolean; nengok?: (T: number) => number }> = ({
  dari, z0 = 1.0, z1 = 1.3, beku, fokus, lampu, redup, gelembung, nengok,
}) => {
  const T = useT();
  const b = beku ? beku(T) : 0;
  const z = z0 + halus(dari, dari + 3.5, T, Easing.out(Easing.cubic)) * (z1 - z0);
  const nk = nengok ? nengok(T) : 0;
  const r = redup ? redup(T) : 0;
  return (
    <AbsoluteFill style={{ filter: r > 0 ? `saturate(${1 - r * 0.8}) brightness(${1 - r * 0.25})` : undefined }}>
      <Zoom z={z} fx={540} fy={fokus ? 1250 : 1150}>
        <Konser2D t={T} beku={b} lampu={lampu ? lampu(T) : 5} meriah={0.7 * (1 - b)} />
        <Svg>
          {/* gua & dia dari belakang-samping di tengah kerumunan, tetap berwarna pas beku */}
          <g transform="translate(0 0)">
            <Orang2D x={620} y={1640} skala={0.95} {...DIA} nengok={nk} />
            <Orang2D x={420} y={1650} skala={1.0} {...GUA} lirik={1} senyum={b < 0.5} malu={0.4 + b * 0.4} napas={Math.abs(Math.sin(T * (b > 0.5 ? 9 : 3)))} />
          </g>
          {b > 0.3 && [0.0, 0.55, 1.1].map((d, i) => {
            const a = ((T - d) % 1.65) / 0.6;
            return a >= 0 && a < 1 ? <circle key={i} cx={420} cy={1330} r={30 + a * 120} fill="none" stroke="#F08A8A" strokeWidth={6} opacity={(1 - a) * b} /> : null;
          })}
        </Svg>
      </Zoom>
      {gelembung && <GelembungTutup />}
      <Vignette kuat={0.45 + b * 0.2} warna="10,5,25" />
    </AbsoluteFill>
  );
};

/** "tiap mau ngomong, ketutup sorakan" */
const GelembungTutup: React.FC = () => {
  const T = useT();
  const items = [
    { at: V(16.1), x: 400, y: 1020, teks: "aku...", gua: true },
    { at: V(16.6), x: 560, y: 980, teks: "WOOO!!", gua: false },
    { at: V(17.0), x: 360, y: 1100, teks: "WOOO!!", gua: false },
    { at: V(17.4), x: 640, y: 1120, teks: "SEKALI LAGI!", gua: false },
    { at: V(17.9), x: 470, y: 900, teks: "WOOOO!!", gua: false },
  ];
  return (
    <Svg>
      {items.map((it, i) => {
        const p = halus(it.at, it.at + 0.18, T, Easing.out(Easing.back(2)));
        if (p <= 0) return null;
        return <GelembungKata2D key={i} x={it.x} y={it.y} teks={it.teks} s={p * (it.gua ? 0.9 : 1.15)} warna={it.gua ? "#FFFDF6" : ["#FFD36F", "#FF9CC2", "#9FD8FF", "#C7B2FF"][i % 4]} ekor={it.gua ? "kiri" : "kanan"} />;
      })}
    </Svg>
  );
};

/** sudut anak sulung: gua sendirian, post-it "ngalah", "gapapa kok" */
const AdeganNgalah: React.FC = () => {
  const T = useT();
  const p1 = halus(V(3.6), V(3.9), T, Easing.out(Easing.back(1.8)));
  const p2 = halus(V(5.3), V(5.6), T, Easing.out(Easing.back(1.8)));
  const p3 = halus(V(6.0), V(6.3), T, Easing.out(Easing.back(1.8)));
  return (
    <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 40%, #6B5A4E 0%, #2E2620 75%)" }}>
      <Zoom z={1.35 + halus(V(3.0), V(7.0), T, Easing.linear) * 0.12} fx={540} fy={1150}>
        <Svg>
          <ellipse cx={540} cy={1560} rx={260} ry={40} fill="rgba(0,0,0,.35)" />
          <Orang2D x={540} y={1560} skala={1.05} {...GUA} senyum lirik={-0.3} napas={0.4} />
          <PostIt2D x={545} y={1240} teks="NGALAH" rot={-5} p={p1} w={240} />
          <PostIt2D x={430} y={1100} teks="gapapa kok" rot={7} p={p2} w={300} />
          <PostIt2D x={660} y={1340} teks="udahhh..." rot={-9} p={p3} w={250} />
        </Svg>
      </Zoom>
      <Vignette kuat={0.5} warna="20,10,5" />
    </AbsoluteFill>
  );
};

/** latihan di depan cermin, siang */
const AdeganCermin: React.FC = () => {
  const T = useT();
  const gagal = T > V(14.25);
  const mulut = !gagal ? Math.max(0, Math.sin(T * 11)) * 0.8 : 0;
  const geleng = gagal ? Math.sin(T * 14) * Math.max(0, 1 - (T - V(14.25)) / 1.2) : 0;
  return (
    <AbsoluteFill>
      <Zoom z={1.0 + halus(V(11.5), V(15.6), T, Easing.linear) * 0.1} fx={540} fy={900}>
        <Cermin2D t={T} o={{ ...GUA, mulut, malu: gagal ? 1 : 0.3, mataTutup: gagal, senyum: !gagal }} geleng={geleng} />
      </Zoom>
      {gagal && <Gelembung teks="GAGAL." x={560} y={430} warna="#E2574C" rot={6} />}
      <Vignette kuat={0.25} warna="60,40,20" />
    </AbsoluteFill>
  );
};

/** dia nerima: confetti, warna balik */
const AdeganNerima: React.FC = () => {
  const T = useT();
  const ledak = interpolate(T, [V(26.6), V(28.2)], [0, 1], clamp);
  return (
    <AbsoluteFill>
      <Zoom z={1.55 + halus(V(25.8), V(28.1), T, Easing.out(Easing.cubic)) * 0.15} fx={520} fy={1300}>
        <Konser2D t={T} beku={1 - halus(V(26.5), V(27.2), T)} meriah={1} />
        <Svg>
          <circle cx={520} cy={1250} r={360} fill="#FFD9C8" opacity={0.18 * ledak} />
          <Orang2D x={620} y={1640} skala={0.95} {...DIA} nengok={-0.6 + Math.max(0, Math.sin((T - V(26.0)) * 9)) * 0.5 * (T > V(26.0) && T < V(26.6) ? 1 : 0)} />
          <Orang2D x={420} y={1650} skala={1.0} {...GUA} lirik={1} senyumLebar={T > V(26.7)} malu={0.9} />
        </Svg>
      </Zoom>
      <Confetti2D p={ledak} />
      <Kilau2D t={T} n={20} />
      <Vignette kuat={0.35} warna="30,10,30" />
    </AbsoluteFill>
  );
};

/** pulang naik motor, nggak berhenti senyum */
const AdeganPulang: React.FC = () => {
  const T = useT();
  const g = T * 260;
  return (
    <AbsoluteFill>
      <Zoom z={1.15} fx={470} fy={1350}>
        <JalanKota2D t={T} geser={g} malam={0.85} />
        <Svg>
          <Motor2D x={470} y={1720} skala={0.95} putar={(g * 180) / (Math.PI * 82)} t={T} rambut={0.7} lampu={0.9} id="p11"
            gua={{ ...GUA, senyumLebar: true, malu: 0.6 }} dia={{ ...DIA, tanganKanan: 0.5 }} />
          {[0, 1, 2].map((i) => {
            const u = ((T * 0.6 + i / 3) % 1);
            return <path key={i} transform={`translate(${380 - u * 120} ${1180 - u * 260}) scale(${0.8 + u * 0.4})`} d="M0 0 c-14 -18 -40 -6 -28 14 l28 22 l28 -22 c12 -20 -14 -32 -28 -14 z" fill="#F6A9B8" opacity={1 - u} />;
          })}
        </Svg>
      </Zoom>
      <Vignette kuat={0.35} warna="10,10,30" />
    </AbsoluteFill>
  );
};

/** janji di jendela kamar malam */
const AdeganJanji: React.FC = () => {
  const T = useT();
  return (
    <AbsoluteFill>
      <Zoom z={1.6 + halus(V(32.8), V(37.2), T, Easing.linear) * 0.25} fx={500} fy={1050}>
        <Svg>
          <KamarMalam2D t={T} />
          <Orang2D x={480} y={1500} {...GUA} tanganKanan={0.35} senyum mataTutup={T > V(35.3)} malu={0.4} />
          <circle cx={520} cy={1130} r={60} fill="#FFE9A8" opacity={0.25 + 0.1 * Math.sin(T * 3)} />
        </Svg>
      </Zoom>
      <Vignette kuat={0.5} warna="5,10,30" />
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------------ KOMPOSISI
export const Ep11: React.FC<{ musik: boolean }> = ({ musik }) => {
  const AKHIR = EP11_FRAMES / FPS;
  const lampuMati = (T: number) => (T > V1(J2) - 0.35 ? 4 : 5);
  const redupAkhir = (T: number) => halus(V1(J2) - 0.35, V(38.4), T) * 0.85;
  const gelap = (T: number) => interpolate(T, [AKHIR - 0.4, AKHIR], [0, 1], clamp);
  return (
    <AbsoluteFill style={{ backgroundColor: "#000" }}>
      <Halus dari={0} sampai={V(3.0)} masuk={0}><AdeganKonser dari={0} z0={1.0} z1={1.35} /></Halus>
      <Halus dari={V(3.0)} sampai={V(7.0)} masuk={0.3}><AdeganNgalah /></Halus>
      <Halus dari={V(7.0)} sampai={V(11.45)} masuk={0.35}><AdeganKonser dari={V(7.0)} z0={1.1} z1={1.7} fokus /></Halus>
      <Halus dari={V(11.45)} sampai={V(15.6)} masuk={0.3}><AdeganCermin /></Halus>
      <Halus dari={V(15.6)} sampai={V(18.95)} masuk={0.3}><AdeganKonser dari={V(15.6)} z0={1.4} z1={1.55} fokus gelembung /></Halus>
      <Halus dari={V(18.95)} sampai={V(25.7)} masuk={0.25}>
        <AdeganKonser dari={V(18.95)} z0={1.55} z1={2.1} fokus beku={(T) => halus(V(19.0), V(19.8), T)} nengok={(T) => halus(V(24.9), V(25.6), T) * -0.6} />
      </Halus>
      <Halus dari={V(25.7)} sampai={V(28.1)} masuk={0}><AdeganNerima /></Halus>
      <Halus dari={V(28.1)} sampai={V(32.75)} masuk={0.35}><AdeganPulang /></Halus>
      <Halus dari={V(32.75)} sampai={V1(J2) - 0.4} masuk={0.4}><AdeganJanji /></Halus>
      <Halus dari={V1(J2) - 0.4} sampai={V(40.7)} masuk={0.3}><AdeganKonser dari={V1(J2) - 0.4} z0={1.2} z1={1.05} lampu={lampuMati} redup={redupAkhir} /></Halus>
      <Halus dari={V(40.7)} sampai={AKHIR} masuk={0.5}><AdeganKonser dari={V(40.7)} z0={1.0} z1={1.35} /></Halus>
      <AbsoluteFill style={{ background: "#000", opacity: 0 }} />

      <TagSeri part={11} />
      <Halus dari={V(7.2)} sampai={V(11.4)} masuk={0}><PenandaWaktu teks="masa kuliah" /></Halus>
      {/* frame 1: teks besar dibanting + gerakan kamera */}
      <Halus dari={0} sampai={V(2.9)} masuk={0}><TeksBanting kata={["ANAK", "PERTAMA", "JARANG", "MINTA", "APA-APA."]} mulai={0.0} jarak={0.42} /></Halus>
      {/* loop: teks frame 1 mulai muncul lagi di detik terakhir */}
      <Halus dari={V(42.7)} sampai={AKHIR} masuk={0}><TeksBanting kata={["ANAK", "PERTAMA", "JARANG"]} mulai={V(42.75)} jarak={0.25} /></Halus>
      <Butiran />
      <div style={{ position: "absolute", inset: 0, transform: "translateY(260px)" }}><Subtitle potongan={POTONGAN} kuning={kuning} /></div>
      <GelapAkhir f={gelap} />

      {/* narasi: 3 potong */}
      <Sequence durationInFrames={f(J1)} layout="none">
        <Audio src={staticFile("ep11/narasi.mp3")} trimAfter={f(J1)} />
      </Sequence>
      <Sequence from={f(V1(J1))} durationInFrames={f(J2) - f(J1)} layout="none">
        <Audio src={staticFile("ep11/narasi.mp3")} trimBefore={f(J1)} trimAfter={f(J2)} />
      </Sequence>
      <Sequence from={f(V1(J2))} layout="none">
        <Audio src={staticFile("ep11/narasi.mp3")} trimBefore={f(J2)} />
      </Sequence>

      {/* efek suara (rekaman asli) */}
      {[3.6, 5.3, 6.0].map((a, i) => <Sfx key={i} at={V(a)} file="pop.mp3" level={-44} />)}
      <Sfx at={V(11.4)} file="whoosh.mp3" level={-46} />
      <Sfx at={V(15.5)} file="whoosh.mp3" level={-46} />
      {[16.6, 17.0, 17.4, 17.9].map((a, i) => <Sfx key={`g${i}`} at={V(a)} file="pop.mp3" level={-48} />)}
      <Sfx at={V(19.2)} file="jantung.mp3" level={-40} potong={7.2} />
      <Sfx at={V(26.55) - 1.0} file="yeay.m4a" level={-42} potong={4.5} />
      <Sfx at={V(26.6)} file="kilau.mp3" level={-40} />
      <Sfx at={V(28.0)} file="motor.mp3" level={-50} potong={4.6} />
      <Sfx at={V(40.7)} file="petik.wav" level={-44} />

      {/* musik (versi Shorts) */}
      {musik && (
        <>
          {/* band konser dari kejauhan; mati pas dunia beku */}
          <Sequence durationInFrames={f(V(19.6))} layout="none">
            <Audio src={staticFile("ep11/sfx/musik-konser.m4a")} volume={(fr) => {
              const t = fr / FPS;
              const cermin = t > V(11.45) && t < V(15.6) ? 0.35 : 1;
              return gain("musik-konser.m4a", -38) * cermin * interpolate(t, [0, 0.3, V(18.9), V(19.6)], [0, 1, 1, 0], clamp);
            }} />
          </Sequence>
          {/* jadian sampai janji: Happily Ever After, mati pas lampu mati */}
          <Sequence from={f(V(26.5))} durationInFrames={f(V1(J2) + 0.4 - V(26.5))} layout="none">
            <Audio src={staticFile("ep11/sfx/musik-jadian.m4a")} volume={(fr) => {
              const t = V(26.5) + fr / FPS;
              return gain("musik-jadian.m4a", -36) * interpolate(t, [V(26.5), V(27.0), V(35.0), V1(J2) - 0.3, V1(J2) + 0.4], [0, 1, 1, 0.6, 0], clamp);
            }} />
          </Sequence>
          {/* loop: band konser masuk lagi pelan di detik terakhir */}
          <Sequence from={f(V(41.5))} layout="none">
            <Audio src={staticFile("ep11/sfx/musik-konser.m4a")} volume={(fr) => gain("musik-konser.m4a", -42) * interpolate(fr, [0, f(1.2)], [0, 1], clamp)} />
          </Sequence>
        </>
      )}
    </AbsoluteFill>
  );
};

const GelapAkhir: React.FC<{ f: (T: number) => number }> = ({ f: fn }) => {
  const T = useT();
  return <AbsoluteFill style={{ background: "#000", opacity: fn(T) * 0 }} />;
};
