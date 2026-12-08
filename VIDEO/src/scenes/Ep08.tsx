// SULUNG Part 8 — "Kata orang, kami mirip". Babak 2 DIA, dunia 2D vektor (style 2).
// Narasi: public/ep08/narasi.mp3 (ElevenLabs Den v4, dari user, teks = NASKAH/ELEVENLABS/EP08, 35,6 dtk, 22 kalimat).
// Pola Ep 7 v2: tanpa kartu judul layar penuh (tag kecil pojok), ajakan komen di tengah, loop ke frame 1.
// Waktu video: +0,6 dtk napas setelah hook ("...kok mirip gua?", audio 5,85), +0,8 dtk gerak lambat setelah "Malu-malu." (audio 20,9).
// "Dia" nggak pernah kelihatan wajahnya (siluet).
import React from "react";
import { AbsoluteFill, Audio, Easing, interpolate, Sequence, spring, staticFile, useCurrentFrame } from "remotion";
import { Kilau2D, LatarSenja2D, Orang2D, TINTA, Tripod2D } from "../dua/Dunia2D";
import { Celetuk2D, Kalender2D, KamarMalam2D, Kelopak2D, Kos2D, LayarProfil2D, Softbox2D, TanganTunjuk2D } from "../dua/Properti2D";
import { Butiran, Halus, halus, useT, Vignette } from "../tiga/efek";
import { clamp, f, FPS, type Frasa, PenandaWaktu, Subtitle, TEBAL, buatPotongan, buatSuara } from "../tiga/kit";

export const EP08_FPS = FPS;
export const EP08_FRAMES = 1170; // 39 detik

const J1 = 5.85;
const J2 = 20.9;
const V = (a: number) => (a < J1 ? a : a < J2 ? a + 0.6 : a + 1.4);

const { gain, Sfx } = buatSuara("ep08/sfx", {
  "ding.mp3": -26.2, "jantung.mp3": -17.1, "kilau.mp3": -26.1, "klik.mp3": -39.2, "krik.mp3": -26.0, "musik-manis.m4a": -13.9,
  "pensil.wav": -24.9, "pop.mp3": -21.0, "shutter.wav": -27.8, "sobek.wav": -18.8, "whoosh.mp3": -19.1,
});

const FRASA: Frasa[] = [
  ["alisnya.", 0.13, 0.87],
  ["senyumnya.", 1.76, 2.53],
  ["sampai gingsulnya...", 3.12, 4.43],
  ["kok mirip gua?", 4.91, 5.71],
  ["gua lagi pegang kamera.", 6.12, 7.4],
  ["syuting di kos klien.", 7.61, 8.64],
  ["ada temennya klien.", 9.02, 10.11],
  ["ngeliatin dari pinggir.", 10.5, 11.55],
  ["klien gua iseng.", 11.97, 13.25],
  ["\"sini, berdiri sebelahnya.\"", 13.57, 14.74],
  ["semua orang ketawa.", 15.12, 16.23],
  ["katanya... kita mirip.", 16.6, 18.25],
  ["dia senyum.", 18.68, 19.5],
  ["malu-malu.", 19.82, 20.57],
  ["dan gua lupa lagi syuting.", 21.97, 23.71],
  ["lu pernah ketemu orang yang mirip banget sama lu?", 24.16, 26.35],
  ["cerita di komen.", 26.66, 27.32],
  ["malamnya gua follow ig-nya.", 27.71, 29.5],
  ["terus...", 29.93, 30.7],
  ["gua nggak ngapa-ngapain.", 30.96, 32.26],
  ["setahun.", 32.6, 33.27],
  ["...dan gua belum selesai cerita.", 33.65, 35.35],
];
const POTONGAN = buatPotongan(FRASA, V);
const kuning = (t: string) => ["MIRIP GUA?", "MIRIP.", "MALU-MALU.", "SETAHUN."].some((k) => t.includes(k));

// pemeran 2D
const GUA = { kacamata: true, baju: "#F4F1EA", celana: "#3E5C80" } as const;
const DIA = { gayaRambut: "panjang" as const, rok: "#000", siluet: "#5B3A44" };

/** kanvas SVG 1080x1920 + kamera 2D (zoom ke titik) */
const Layar: React.FC<{ zoom?: number; fx?: number; fy?: number; children: React.ReactNode }> = ({ zoom = 1, fx = 540, fy = 960, children }) => (
  <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0 }}>
    <g transform={`translate(540 960) scale(${zoom}) translate(${-fx} ${-fy})`}>{children}</g>
  </svg>
);

/** lingkaran coretan pensil yang digambar (sorot detail) */
const Lingkar: React.FC<{ cx: number; cy: number; rx: number; ry: number; p: number }> = ({ cx, cy, rx, ry, p }) => {
  const L = 2 * Math.PI * Math.sqrt((rx * rx + ry * ry) / 2) * 1.15;
  return <ellipse cx={cx} cy={cy} rx={rx} ry={ry} fill="none" stroke="#E08A2E" strokeWidth={9} strokeLinecap="round" strokeDasharray={L} strokeDashoffset={L * (1 - p)} transform={`rotate(-8 ${cx} ${cy})`} />;
};

const Tag: React.FC = () => (
  <div style={{ position: "absolute", left: 60, top: 96, padding: "8px 20px", borderRadius: 30, background: "rgba(29,25,21,.55)", fontFamily: TEBAL, fontWeight: 900, fontSize: 30, color: "#FFF3E2", letterSpacing: 2 }}>SULUNG · Part 8</div>
);

// ------------------------------------------------------------------ ADEGAN
/** wajah gua gede (dipakai di hook & penutup) */
const WAJAH_X = 540;
const WAJAH_Y = 2420; // kaki (jauh di bawah layar), kepala ±y 780
const SK = 3.4;
const kepala = (lx: number, ly: number) => [WAJAH_X + lx * SK, WAJAH_Y + ly * SK] as const;

/** 1. Hook: "Alisnya. Senyumnya. Sampai gingsulnya... kok mirip gua?" */
const AdeganMirip: React.FC<{ penutup?: boolean }> = ({ penutup }) => {
  const T = useT();
  const fr = useCurrentFrame();
  const [bx, by] = kepala(0, -494); // alis
  const [mx, my] = kepala(0, -444); // mulut
  const [gx, gy] = kepala(11, -446); // gingsul
  let zoom = 1, fx = 540, fy = 780;
  if (!penutup) {
    const a = halus(0.05, 0.6, T), b = halus(1.6, 2.1, T), c = halus(3.0, 3.5, T), d = halus(4.8, 5.6, T);
    zoom = 1 + a * 0.6 - b * 0.1 + c * 0.6 - d * 1.35;
    fx = 540 + (gx - 540) * c * (1 - d) + d * 0;
    fy = 780 + (by - 780) * a * (1 - b) + (my - 780) * b * (1 - c) + (gy - 780) * c * (1 - d) + d * 40;
  }
  const split = penutup ? 0 : halus(4.85, 5.7, T, Easing.out(Easing.cubic));
  const gesar = split * -255;
  const pAlis = interpolate(T, [0.13, 0.7], [0, 1], clamp) * (T < 1.7 ? 1 : 0);
  const pSenyum = interpolate(T, [1.76, 2.3], [0, 1], clamp) * (T >= 1.7 && T < 3.05 ? 1 : 0);
  const pGingsul = interpolate(T, [3.12, 3.7], [0, 1], clamp) * (T >= 3.05 && T < 4.85 ? 1 : 0);
  return (
    <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 40%, #FFE6CF 0%, #F6C9B0 60%, #E8A98E 100%)" }}>
      <Layar zoom={zoom} fx={fx} fy={fy}>
        <g transform={`translate(${gesar} 0)`}>
          <Orang2D x={WAJAH_X} y={WAJAH_Y} skala={SK} {...GUA} senyum senyumLebar={!penutup && T >= 3.05} malu={split * 0.6} />
          {pAlis > 0 && <Lingkar cx={bx} cy={by} rx={170} ry={60} p={pAlis} />}
          {pSenyum > 0 && <Lingkar cx={mx} cy={my} rx={90} ry={50} p={pSenyum} />}
          {pGingsul > 0 && <Lingkar cx={gx} cy={gy} rx={45} ry={40} p={pGingsul} />}
        </g>
        {split > 0 && (
          <g opacity={split} transform={`translate(${430 * (1 - split) + 255} 0)`}>
            <circle cx={WAJAH_X} cy={780} r={380} fill="#FFE2B8" opacity={0.55} />
            <Orang2D x={WAJAH_X} y={WAJAH_Y + 40} skala={SK * 0.95} {...DIA} nengok={-0.4} />
          </g>
        )}
        {split > 0.6 &&
          [-494, -446].map((ly, i) => {
            const [, yy] = kepala(0, ly);
            return <path key={i} d={`M${540 - 140} ${yy} L${540 + 140} ${yy}`} stroke="#FFFDF6" strokeWidth={6} strokeDasharray="14 14" opacity={(split - 0.6) * 2.5} />;
          })}
      </Layar>
      {split > 0.8 && (
        <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
          {[[540, 520], [470, 1000], [610, 980]].map(([x, y], i) => {
            const s = Math.max(0, Math.sin(fr * 0.25 + i * 2)) * 1.2;
            return <path key={i} d="M0 -26 L6 -6 L26 0 L6 6 L0 26 L-6 6 L-26 0 L-6 -6 Z" transform={`translate(${x} ${y}) scale(${s})`} fill="#FFF3B0" stroke={TINTA} strokeWidth={4} />;
          })}
        </svg>
      )}
      <Vignette kuat={0.3} warna="120,50,40" />
    </AbsoluteFill>
  );
};

/** set kos klien sore: latar + gedung + lampu syuting + tripod. `geser` = panning kamera */
const SetKos: React.FC<{ T: number; geser?: number; zoom?: number; fx?: number; fy?: number; children?: React.ReactNode; rec?: boolean }> = ({ T, geser = 0, zoom = 1, fx = 540, fy = 960, children, rec = true }) => (
  <AbsoluteFill>
    <LatarSenja2D t={T} geser={geser} matahari={[300, 1040]} />
    <Layar zoom={zoom} fx={fx} fy={fy}>
      <g transform={`translate(${geser} 0)`}>
        <Kos2D x={760} y={1330} skala={0.95} lampu={0} />
        <Softbox2D x={110} y={1500} skala={1.0} />
        {children}
        <Tripod2D x={470} y={1490} skala={1.0} rec={rec && Math.floor(T * 2) % 2 === 0} />
      </g>
    </Layar>
    <Kilau2D t={T} n={14} />
  </AbsoluteFill>
);

/** 2. "Gua lagi pegang kamera. Syuting di kos klien." */
const AdeganSyuting: React.FC = () => {
  const T = useT();
  const p = halus(V(5.95) - 0.3, V(8.85), T, Easing.inOut(Easing.quad));
  return (
    <AbsoluteFill>
      <SetKos T={T} zoom={1.25 - p * 0.2} fx={420} fy={1100}>
        <Orang2D x={340} y={1495} {...GUA} tanganKanan={0.6} lirik={1} napas={Math.sin(T * 2.4) * 0.5 + 0.5} />
      </SetKos>
      <Vignette kuat={0.3} warna="60,20,30" />
      <Sequence from={f(0.5)} layout="none"><PenandaWaktu teks="2022 · masa kuliah" /></Sequence>
    </AbsoluteFill>
  );
};

/** 3. "Ada temennya klien. Ngeliatin dari pinggir." Kamera geser ke dia di pinggir */
const AdeganPinggir: React.FC = () => {
  const T = useT();
  const p = halus(V(8.85) - 0.3, V(11.8), T, Easing.inOut(Easing.cubic));
  return (
    <AbsoluteFill>
      <SetKos T={T} geser={p * 260} zoom={1.15} fx={460} fy={1080}>
        <Orang2D x={340} y={1495} {...GUA} tanganKanan={0.6} lirik={1} />
        <Orang2D x={-120} y={1470} skala={0.92} {...DIA} nengok={0.3} napas={Math.sin(T * 2) * 0.5 + 0.5} />
        <circle cx={-120} cy={1020} r={150} fill="#FFE2B8" opacity={0.25} />
      </SetKos>
      <Vignette kuat={0.3} warna="60,20,30" />
    </AbsoluteFill>
  );
};

/** 4. "Klien gua iseng. 'Sini, berdiri sebelahnya.'" Tangan klien nunjuk, dia jalan ke sebelah gua */
const AdeganIseng: React.FC = () => {
  const T = useT();
  const tangan = halus(V(11.9), V(12.5), T, Easing.out(Easing.back(1.4)));
  const jalan = halus(V(13.6), V(14.9), T, Easing.inOut(Easing.quad));
  const dx = 70 + jalan * 450;
  const bob = jalan > 0 && jalan < 1 ? Math.abs(Math.sin(T * 9)) * 8 : 0;
  return (
    <AbsoluteFill>
      <SetKos T={T} zoom={1.12} fx={480} fy={1080}>
        <Orang2D x={340} y={1495} {...GUA} tanganKanan={0.2} lirik={jalan > 0.3 ? 1 : -1} senyum />
        <Orang2D x={dx} y={1470 - bob} skala={0.92} {...DIA} nengok={jalan > 0 ? 0.4 : 0} />
        <TanganTunjuk2D x={1200 - tangan * 380} y={1080} goyang={Math.sin(T * 10) * 6 * (T > V(13.5) ? 1 : 0)} />
      </SetKos>
      <Vignette kuat={0.3} warna="60,20,30" />
    </AbsoluteFill>
  );
};

/** 5. "Semua orang ketawa. Katanya... kita mirip." Berdiri sebelahan, celetukan dari mana-mana */
const CELETUK: [string, number, number, number, number][] = [
  ["MIRIP!!", 230, 520, -8, 15.2],
  ["HAHAHA", 640, 420, 6, 15.6],
  ["KEMBAR?", 300, 760, 5, 16.6],
  ["JODOH!", 690, 690, -6, 17.4],
];
const AdeganKatanyaMirip: React.FC = () => {
  const T = useT();
  const p = halus(V(14.95) - 0.3, V(18.5), T, Easing.inOut(Easing.quad));
  return (
    <AbsoluteFill>
      <SetKos T={T} zoom={1.25 + p * 0.25} fx={450} fy={1150} rec={false}>
        <Orang2D x={340} y={1495} {...GUA} senyum malu={p * 0.8} lirik={1} />
        <Orang2D x={520} y={1480} skala={0.92} {...DIA} nengok={-0.3} />
      </SetKos>
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        {CELETUK.map(([t, x, y, r, at], i) => {
          const s = interpolate(T, [V(at), V(at) + 0.15, V(at) + 0.25], [0, 1.15, 1], clamp);
          return s > 0 ? <Celetuk2D key={i} x={x} y={y} teks={t} s={s * 0.9} rot={r} /> : null;
        })}
      </svg>
      <Vignette kuat={0.3} warna="60,20,30" />
    </AbsoluteFill>
  );
};

/** 6. "Dia senyum. Malu-malu." Close, gerak lambat, kelopak melayang. Lalu gua yang malu */
const AdeganMaluMalu: React.FC = () => {
  const T = useT();
  const p = halus(V(18.5) - 0.3, V(21.85), T, Easing.inOut(Easing.quad));
  const giliranGua = halus(V(20.6), V(21.6), T);
  const fx = 520 - giliranGua * 190;
  return (
    <AbsoluteFill>
      <LatarSenja2D t={T * 0.4} matahari={[620, 900]} cahaya={0.8} />
      <Layar zoom={2.4 + p * 0.3} fx={fx} fy={1000}>
        <circle cx={520} cy={1000} r={170} fill="#FFE2B8" opacity={0.35} />
        <Orang2D x={340} y={1495} {...GUA} senyum malu={giliranGua} lirik={1} nengok={giliranGua * 0.5} />
        <Orang2D x={520} y={1480} skala={0.92} {...DIA} nengok={-0.7} />
        <ellipse cx={548} cy={1040} rx={18} ry={10} fill="#F08A8A" opacity={0.7} />
      </Layar>
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        <Kelopak2D t={T * 0.5} />
      </svg>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 45%, rgba(255,220,200,.25) 0%, rgba(255,160,150,0) 60%)", mixBlendMode: "screen" }} />
      <Vignette kuat={0.35} warna="90,30,40" />
    </AbsoluteFill>
  );
};

/** 7. "Dan gua lupa lagi syuting." REC kedip di depan, gua di belakang ngeliatin dia */
const AdeganLupa: React.FC = () => {
  const T = useT();
  return (
    <AbsoluteFill>
      <SetKos T={T} zoom={1.0} fx={540} fy={960} rec={false}>
        <Orang2D x={300} y={1495} {...GUA} senyum malu={0.7} lirik={1} nengok={0.4} />
        <Orang2D x={480} y={1480} skala={0.92} {...DIA} nengok={-0.3} />
      </SetKos>
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        <g transform={`translate(760 1700) scale(${2.4 + halus(V(21.85), V(24), T, Easing.linear) * 0.15})`}>
          <Tripod2D x={0} y={0} rec={Math.floor(T * 2.5) % 2 === 0} />
        </g>
      </svg>
      <Vignette kuat={0.3} warna="60,20,30" />
    </AbsoluteFill>
  );
};

/** 8. Ajakan komen */
const PilKomen: React.FC<{ teks: string }> = ({ teks }) => {
  const fr = useCurrentFrame();
  const s = spring({ frame: fr, fps: FPS, config: { damping: 11, stiffness: 160 } });
  return (
    <div style={{ position: "absolute", left: 150, top: 1320, transform: `scale(${s})`, display: "flex", alignItems: "center", gap: 20, padding: "20px 38px", background: "#FFFDF6", border: "8px solid #1d1915", borderRadius: 60, boxShadow: "0 12px 0 rgba(0,0,0,.25)", fontFamily: TEBAL, fontWeight: 900, fontSize: 52, color: "#1d1915" }}>
      <svg width={60} height={56} viewBox="0 0 64 60"><path d="M6 6 H58 V40 H26 L12 54 V40 H6 Z" fill="#F2B544" stroke="#1d1915" strokeWidth={6} strokeLinejoin="round" /></svg>
      {teks}
    </div>
  );
};
const AdeganKomen: React.FC = () => {
  const T = useT();
  return (
    <AbsoluteFill>
      <SetKos T={T} zoom={1.7} fx={340} fy={1150} rec={false}>
        <Orang2D x={340} y={1495} {...GUA} senyumLebar malu={0.4} />
      </SetKos>
      <Vignette kuat={0.3} warna="60,20,30" />
      <Sequence from={f(V(26.66) - V(24.0) + 0.3)} layout="none"><PilKomen teks="CERITA DI KOMEN" /></Sequence>
    </AbsoluteFill>
  );
};

/** 9. "Malamnya gua follow IG-nya. Terus..." Kamar malam, layar HP */
const AdeganFollow: React.FC = () => {
  const T = useT();
  const layar = T >= V(28.4);
  const tekan = interpolate(T, [V(29.0), V(29.1), V(29.25)], [0, 1, 0], clamp);
  const diikuti = T >= V(29.15);
  return (
    <AbsoluteFill>
      {!layar ? (
        <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0 }}>
          <KamarMalam2D t={T} />
          <g transform="translate(540 960) scale(1.5) translate(-500 -1100)">
            <Orang2D x={500} y={1500} {...GUA} tanganKanan={0.75} lirik={0.5} senyum={false} hp />
            <circle cx={560} cy={1100} r={130} fill="#9FC3FF" opacity={0.18} />
          </g>
        </svg>
      ) : (
        <AbsoluteFill style={{ background: "#141B33" }}>
          <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0 }}>
            <LayarProfil2D diikuti={diikuti} tekan={tekan} />
            {T >= V(28.95) && T < V(29.4) && <circle cx={540} cy={925} r={30 + (T - V(28.95)) * 160} fill="none" stroke="#FFFFFF" strokeWidth={6} opacity={1 - (T - V(28.95)) * 2} />}
          </svg>
        </AbsoluteFill>
      )}
      <Vignette kuat={0.45} warna="5,10,30" />
    </AbsoluteFill>
  );
};

/** 10. "...gua nggak ngapa-ngapain. Setahun." Kalender sobek 12 lembar, gua nggak gerak */
const AdeganSetahun: React.FC = () => {
  const T = useT();
  const sobek = interpolate(T, [V(31.0), V(32.7)], [0, 12], { ...clamp, easing: Easing.in(Easing.quad) });
  return (
    <AbsoluteFill>
      <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0 }}>
        <KamarMalam2D t={T} />
        <Kalender2D x={760} y={520} sobek={sobek} mulai={7} skala={1.1} />
        <Orang2D x={420} y={1500} skala={1.15} {...GUA} tanganKanan={0.75} lirik={0.5} senyum={false} hp />
      </svg>
      <Vignette kuat={0.45} warna="5,10,30" />
    </AbsoluteFill>
  );
};

/** penutup: wajah gua lagi (sama kayak frame 1), gelap pelan di akhir */
const AdeganPenutup: React.FC = () => {
  const T = useT();
  const gelap = interpolate(T, [EP08_FRAMES / FPS - 0.5, EP08_FRAMES / FPS], [0, 1], clamp);
  return (
    <AbsoluteFill>
      <AdeganMirip penutup />
      <AbsoluteFill style={{ background: "#000", opacity: gelap }} />
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------------ KOMPOSISI
export const Ep08: React.FC<{ musik: boolean }> = ({ musik }) => {
  const AKHIR = EP08_FRAMES / FPS;
  return (
    <AbsoluteFill style={{ backgroundColor: "#000" }}>
      <Halus dari={0} sampai={V(5.95)} masuk={0}><AdeganMirip /></Halus>
      <Halus dari={V(5.95)} sampai={V(8.85)} masuk={0.35}><AdeganSyuting /></Halus>
      <Halus dari={V(8.85)} sampai={V(11.8)} masuk={0.3}><AdeganPinggir /></Halus>
      <Halus dari={V(11.8)} sampai={V(14.95)} masuk={0.25}><AdeganIseng /></Halus>
      <Halus dari={V(14.95)} sampai={V(18.5)} masuk={0.25}><AdeganKatanyaMirip /></Halus>
      <Halus dari={V(18.5)} sampai={V(21.85)} masuk={0.45}><AdeganMaluMalu /></Halus>
      <Halus dari={V(21.85)} sampai={V(24.0)} masuk={0.35}><AdeganLupa /></Halus>
      <Halus dari={V(24.0)} sampai={V(27.55)} masuk={0.3}><AdeganKomen /></Halus>
      <Halus dari={V(27.55)} sampai={V(30.85)} masuk={0.45}><AdeganFollow /></Halus>
      <Halus dari={V(30.85)} sampai={V(33.5)} masuk={0.3}><AdeganSetahun /></Halus>
      <Halus dari={V(33.5)} sampai={AKHIR} masuk={0.5}><AdeganPenutup /></Halus>

      <Tag />
      <Butiran />
      <Subtitle potongan={POTONGAN} kuning={kuning} />

      {/* narasi: 3 potong (napas setelah hook + gerak lambat) */}
      <Sequence durationInFrames={f(J1)} layout="none">
        <Audio src={staticFile("ep08/narasi.mp3")} trimAfter={f(J1)} />
      </Sequence>
      <Sequence from={f(V(J1))} durationInFrames={f(J2) - f(J1)} layout="none">
        <Audio src={staticFile("ep08/narasi.mp3")} trimBefore={f(J1)} trimAfter={f(J2)} />
      </Sequence>
      <Sequence from={f(V(J2))} layout="none">
        <Audio src={staticFile("ep08/narasi.mp3")} trimBefore={f(J2)} />
      </Sequence>

      {/* efek suara: goresan pensil tiap detail (ciri channel) */}
      <Sfx at={0.13} file="pensil.wav" level={-41} potong={0.6} />
      <Sfx at={1.76} file="pensil.wav" level={-41} potong={0.6} />
      <Sfx at={3.12} file="pensil.wav" level={-41} potong={0.6} />
      <Sfx at={4.9} file="kilau.mp3" level={-42} />
      <Sfx at={J1 + 0.1} file="ding.mp3" level={-40} />
      <Sfx at={V(6.3)} file="shutter.wav" level={-42} />
      <Sfx at={V(11.95)} file="whoosh.mp3" level={-46} />
      {CELETUK.map(([, , , , at], i) => (
        <Sfx key={i} at={V(at)} file="pop.mp3" level={-45} />
      ))}
      <Sfx at={V(18.68)} file="jantung.mp3" level={-42} potong={1.3} />
      <Sfx at={V(19.9)} file="kilau.mp3" level={-44} />
      <Sfx at={V(29.0)} file="klik.mp3" level={-36} />
      {[...Array(12)].map((_, i) => {
        const p = (i + 1) / 12;
        return <Sfx key={`s${i}`} at={V(31.0) + Math.sqrt(p) * (V(32.7) - V(31.0)) - 0.05} file="sobek.wav" level={-48} />;
      })}
      <Sfx at={V(32.6)} file="krik.mp3" level={-44} potong={1.0} />

      {/* musik (versi Shorts): manis pelan, turun pas komen & malam, mati pas "Setahun." */}
      {musik && (
        <Sequence from={f(V(5.9))} durationInFrames={f(AKHIR - V(5.9))} layout="none">
          <Audio
            src={staticFile("ep08/sfx/musik-manis.m4a")}
            volume={(fr) => gain("musik-manis.m4a", -37) * interpolate(fr, [0, f(1.2), f(V(24.0) - V(5.9)), f(V(24.4) - V(5.9)), f(V(27.6) - V(5.9)), f(V(28.2) - V(5.9)), f(V(32.5) - V(5.9)), f(V(32.7) - V(5.9)), f(V(33.8) - V(5.9)), f(V(34.8) - V(5.9)), f(AKHIR - 0.6 - V(5.9))], [0, 1, 1, 0.7, 0.7, 0.55, 0.55, 0, 0, 0.6, 0], clamp)}
          />
        </Sequence>
      )}
    </AbsoluteFill>
  );
};
