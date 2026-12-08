// SULUNG Part 9 — "Setahun cuma ngeliatin". Babak 2 DIA, dunia 2D.
// Narasi: public/ep09/narasi.mp3 (Den v4 dari user, teks = ELEVENLABS/EP09). Bagian 13,6–21,6 dinaikin +2 dB, 22,4–27 +0,5 dB,
// 27+ +3,5 dB biar rata (catatan user Ep 7: narasi yang pelan jangan kekecilan).
// Waktu video: +0,5 dtk napas setelah hook (audio 4,05), +1,2 dtk nunggu balesan (detak jantung) setelah "Terkirim." (audio 21,5).
import React from "react";
import { AbsoluteFill, Audio, Easing, interpolate, Sequence, staticFile } from "remotion";
import { Orang2D, TINTA } from "../dua/Dunia2D";
import { Layar, PilKomen, TagSeri } from "../dua/Layar2D";
import { Bioskop2D, Kalender2D, KamarMalam2D, Kampus2D, LayarChat2D, Pohon2D } from "../dua/Properti2D";
import { Butiran, Halus, halus, useT, Vignette } from "../tiga/efek";
import { clamp, f, FPS, type Frasa, PenandaWaktu, Subtitle, TEBAL, buatPotongan, buatSuara } from "../tiga/kit";

export const EP09_FPS = FPS;
export const EP09_FRAMES = 1050; // 35 detik

const J1 = 4.05;
const J2 = 21.5;
const V = (a: number) => (a < J1 ? a : a < J2 ? a + 0.5 : a + 1.7);

const { gain, Sfx } = buatSuara("ep09/sfx", {
  "boing.mp3": -18.8, "ding.mp3": -26.2, "hapus.wav": -25.9, "jantung.mp3": -17.1, "ketik.wav": -28.1, "kilau.mp3": -26.1, "klik.mp3": -39.2,
  "krik.mp3": -26.0, "musik-lucu.m4a": -13.6, "musik-manis.m4a": -13.9, "pensil.wav": -24.9, "pop.mp3": -21.0, "record-scratch.wav": -22.0,
  "sobek.wav": -18.8, "ting.mp3": -23.3, "whoosh.mp3": -19.1,
});

const FRASA: Frasa[] = [
  ["setahun gua stalking ig satu cewek.", 0.37, 2.39],
  ["nggak pernah nge-chat.", 2.92, 3.91],
  ["pernah hampir ke-like foto lamanya.", 4.2, 6.06],
  ["panik setengah mati.", 6.36, 7.62],
  ["papasan di kampus?", 8.01, 8.92],
  ["cuma berani ngeliatin.", 9.25, 10.43],
  ["dari jauh.", 10.72, 11.37],
  ["lu pernah suka diem-diem berapa lama?", 11.84, 13.41],
  ["jujur di komen.", 13.71, 14.4],
  ["setahun kemudian, gua buka dm-nya.", 14.83, 17.01],
  ["ngetik.", 17.33, 17.57],
  ["hapus.", 18.0, 18.41],
  ["ngetik lagi.", 18.91, 19.42],
  ["\"nonton bareng, yuk?\"", 19.79, 20.57],
  ["terkirim.", 20.92, 21.38],
  ["dia bales.", 22.59, 23.48],
  ["gua baca tiga kali.", 23.8, 25.05],
  ["dan itu first date kita.", 25.31, 26.91],
  ["setahun nunggu. worth it.", 27.2, 28.93],
  ["...dan gua belum selesai cerita.", 29.24, 30.97],
];
const POTONGAN = buatPotongan(FRASA, V);
const kuning = (t: string) => ["SETAHUN", "PANIK", "TERKIRIM.", "DIA BALES.", "WORTH IT."].some((k) => t.includes(k));

const GUA = { kacamata: true, baju: "#F4F1EA", celana: "#3E5C80" } as const;
const DIA = { gayaRambut: "panjang" as const, rok: "#000", siluet: "#5B3A44" };

// ------------------------------------------------------------------ ADEGAN
/** gua di kamar malam, muka kena cahaya HP (hook + penutup) */
const AdeganStalking: React.FC<{ penutup?: boolean }> = ({ penutup }) => {
  const T = useT();
  const z = penutup ? 1.9 : 1.6 + halus(0, 4.6, T, Easing.linear) * 0.3;
  const jempol = Math.sin(T * 8);
  return (
    <AbsoluteFill>
      <Layar zoom={z} fx={520} fy={1100}>
        <KamarMalam2D t={T} />
        <Orang2D x={500} y={1500} {...GUA} tanganKanan={0.75} lirik={0.6} senyum={false} hp />
        <circle cx={560} cy={1080} r={150} fill="#9FC3FF" opacity={0.2 + 0.05 * jempol} />
        {/* garis scroll */}
        {[0, 1, 2].map((i) => (
          <path key={i} d={`M${660 + i * 14} ${1150 - ((T * 120 + i * 30) % 90)} l0 -40`} stroke="#BFD9FF" strokeWidth={4} strokeLinecap="round" opacity={0.7} />
        ))}
      </Layar>
      {!penutup && T > 2.9 && (
        <div style={{ position: "absolute", left: 120, top: 330, padding: "14px 30px", background: "#FFFDF6", border: "6px solid #1d1915", borderRadius: 24, fontFamily: TEBAL, fontWeight: 900, fontSize: 44, color: "#1d1915", transform: "rotate(-3deg)" }}>
          PESAN TERKIRIM: <span style={{ color: "#E2574C" }}>0</span>
        </div>
      )}
      <Vignette kuat={0.5} warna="5,10,30" />
    </AbsoluteFill>
  );
};

/** 2. "Pernah hampir ke-like foto lamanya. Panik setengah mati." */
const AdeganHampirLike: React.FC = () => {
  const T = useT();
  const panik = T >= V(6.3);
  const maju = interpolate(T, [V(4.2), V(6.1)], [0, 1], { ...clamp, easing: Easing.in(Easing.quad) });
  const tarik = interpolate(T, [V(6.3), V(6.5)], [0, 1], clamp);
  const goyang = panik && T < V(6.9) ? Math.sin(T * 60) * 14 : 0;
  if (panik && T > V(6.95)) {
    // gua lempar HP ke kasur
    const lempar = interpolate(T, [V(6.95), V(7.4)], [0, 1], clamp);
    return (
      <AbsoluteFill>
        <Layar zoom={1.35} fx={620} fy={1150}>
          <KamarMalam2D t={T} />
          <Orang2D x={430} y={1500 - Math.sin(lempar * Math.PI) * 40} {...GUA} tanganKanan={0.9} senyum={false} lirik={1} malu={0.6} />
          <g transform={`translate(${520 + lempar * 330} ${1150 - Math.sin(lempar * Math.PI) * 260 + lempar * 120}) rotate(${lempar * 540})`}>
            <rect x={-23} y={-40} width={46} height={80} rx={8} fill="#1d1915" stroke={TINTA} strokeWidth={3} />
          </g>
        </Layar>
        <Vignette kuat={0.45} warna="5,10,30" />
      </AbsoluteFill>
    );
  }
  return (
    <AbsoluteFill style={{ background: "#141B33", transform: `translateX(${goyang}px)` }}>
      <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0 }}>
        <g stroke={TINTA} strokeWidth={6}>
          <rect x={190} y={230} width={700} height={1300} rx={70} fill="#1d1915" />
          <rect x={220} y={300} width={640} height={1160} rx={30} fill="#FFFDF6" strokeWidth={0} />
          <rect x={220} y={420} width={640} height={760} fill="#F3D6C4" strokeWidth={0} />
          <circle cx={540} cy={760} r={140} fill="#EBC1AC" strokeWidth={0} />
          <text x={540} y={790} textAnchor="middle" fontFamily="Montserrat, Arial Black" fontWeight={900} fontSize={42} fill="#C98F78" stroke="none">2021</text>
          <path d="M300 1260 c-30 -40 -90 -10 -60 40 l60 50 l60 -50 c30 -50 -30 -80 -60 -40 z" fill={tarik > 0 ? "#FFFDF6" : "#FFFDF6"} strokeWidth={5} />
        </g>
        {/* jempol mendekat ke ikon hati */}
        <g transform={`translate(${300 + (1 - maju) * 200 + tarik * 260} ${1290 + (1 - maju) * 400 + tarik * 300})`}>
          <ellipse cx={0} cy={60} rx={60} ry={90} fill="#F2CDB4" stroke={TINTA} strokeWidth={5} />
          <ellipse cx={0} cy={-10} rx={34} ry={26} fill="#F8E2D2" stroke={TINTA} strokeWidth={3} />
        </g>
        {panik && <text x={540} y={300} textAnchor="middle" fontFamily="Montserrat, Arial Black" fontWeight={900} fontSize={110} fill="#E2574C" stroke={TINTA} strokeWidth={6} paintOrder="stroke">!!!</text>}
      </svg>
      <Vignette kuat={0.4} warna="5,10,30" />
    </AbsoluteFill>
  );
};

/** 3. "Papasan di kampus? Cuma berani ngeliatin. Dari jauh." */
const AdeganKampus: React.FC = () => {
  const T = useT();
  const jalan = interpolate(T, [V(7.9), V(11.6)], [880, 420], clamp);
  const ngintip = halus(V(9.2), V(9.6), T, Easing.out(Easing.back(1.5)));
  return (
    <AbsoluteFill style={{ background: "linear-gradient(180deg, #8FB6DA 0%, #CFE2EE 55%, #E9EFE6 100%)" }}>
      <Layar zoom={1.05} fx={540} fy={1000}>
        <Kampus2D x={560} y={1230} skala={0.85} />
        <rect x={-400} y={1230} width={1880} height={900} fill="#A8C98A" />
        <path d="M380 1230 L700 1230 L900 2100 L180 2100 Z" fill="#E3D6BF" />
        <Orang2D x={jalan} y={1300} skala={0.6} {...DIA} napas={Math.abs(Math.sin(T * 7))} />
        <Pohon2D x={180} y={1560} skala={1.2} />
        <g transform={`translate(${180 + ngintip * 70} 0)`}>
          <Orang2D x={0} y={1560} skala={0.95} {...GUA} lirik={1} senyum malu={0.5} />
        </g>
        <Pohon2D x={150} y={1600} skala={1.05} warna="#4F8C4C" />
      </Layar>
      <Vignette kuat={0.25} warna="30,40,60" />
    </AbsoluteFill>
  );
};

/** 4. "Lu pernah suka diem-diem berapa lama? Jujur di komen." */
const AdeganKomen: React.FC = () => {
  const T = useT();
  return (
    <AbsoluteFill style={{ background: "linear-gradient(180deg, #8FB6DA 0%, #CFE2EE 55%, #E9EFE6 100%)" }}>
      <Layar zoom={1.8} fx={480} fy={1150}>
        <Kampus2D x={560} y={1230} skala={0.85} />
        <rect x={-400} y={1230} width={1880} height={900} fill="#A8C98A" />
        <Orang2D x={480} y={1560} skala={1} {...GUA} senyumLebar malu={0.6} napas={Math.sin(T * 2) * 0.5 + 0.5} />
      </Layar>
      <Vignette kuat={0.25} warna="30,40,60" />
      <Sequence from={f(V(13.71) - V(11.6) + 0.3)} layout="none"><PilKomen teks="JUJUR DI KOMEN" /></Sequence>
    </AbsoluteFill>
  );
};

/** 5–6. "Setahun kemudian, gua buka DM-nya. Ngetik. Hapus. Ngetik lagi. 'Nonton bareng, yuk?' Terkirim." */
const KALIMAT = "Nonton bareng, yuk?";
const AdeganDM: React.FC = () => {
  const T = useT();
  const kalender = T < V(16.0);
  if (kalender) {
    const sobek = interpolate(T, [V(14.7), V(15.95)], [0, 12], clamp);
    return (
      <AbsoluteFill>
        <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0 }}>
          <KamarMalam2D t={T} />
          <g transform="translate(540 760) scale(2.2) translate(-540 -760)">
            <Kalender2D x={540} y={700} sobek={sobek} mulai={7} />
          </g>
        </svg>
        <Vignette kuat={0.45} warna="5,10,30" />
      </AbsoluteFill>
    );
  }
  // ketikan
  let ketik = "";
  if (T >= V(17.33) && T < V(18.0)) ketik = "hai".slice(0, Math.ceil((T - V(17.33)) / 0.15));
  else if (T >= V(18.0) && T < V(18.5)) ketik = "hai".slice(0, Math.max(0, 3 - Math.floor((T - V(18.0)) / 0.12)));
  else if (T >= V(18.9) && T < V(20.9)) ketik = KALIMAT.slice(0, Math.ceil(((T - V(18.9)) / 0.9) * KALIMAT.length));
  const terkirim = T >= V(20.9);
  const pesan = terkirim ? [{ teks: KALIMAT, dari: "gua" as const, o: interpolate(T, [V(20.9), V(21.05)], [0, 1], clamp) }] : [];
  return (
    <AbsoluteFill style={{ background: "#141B33" }}>
      <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0 }}>
        <LayarChat2D ketikan={terkirim ? "" : ketik} kursor={Math.floor(T * 3) % 2 === 0} pesan={pesan} />
        {terkirim && (
          <text x={830} y={660} textAnchor="end" fontFamily="Montserrat, Arial" fontWeight={700} fontSize={30} fill="#9A8A7C" opacity={interpolate(T, [V(21.05), V(21.2)], [0, 1], clamp)}>
            Terkirim ✓
          </text>
        )}
      </svg>
      <Vignette kuat={0.45} warna="5,10,30" />
    </AbsoluteFill>
  );
};

/** 7. Nunggu balesan: gua beku, detak jantung kelihatan */
const AdeganNunggu: React.FC = () => {
  const T = useT();
  const l = T - V(21.4);
  const denyut = [0.2, 0.75, 1.3, 1.85].map((d) => {
    const a = l - d;
    return a > 0 && a < 0.5 ? a / 0.5 : -1;
  });
  return (
    <AbsoluteFill>
      <Layar zoom={2.6} fx={500} fy={1050}>
        <KamarMalam2D t={T} />
        <Orang2D x={500} y={1500} {...GUA} tanganKanan={0.75} senyum={false} hp />
        {denyut.map((a, i) => (a >= 0 ? <circle key={i} cx={485} cy={1220} r={20 + a * 70} fill="none" stroke="#F08A8A" strokeWidth={6} opacity={1 - a} /> : null))}
      </Layar>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 30%, rgba(0,0,10,.65) 100%)" }} />
    </AbsoluteFill>
  );
};

/** 8. "Dia bales. Gua baca tiga kali." */
const AdeganBales: React.FC = () => {
  const T = useT();
  const baca = T >= V(23.8) ? Math.min(3, Math.floor((T - V(23.8)) / 0.4) + 1) : 0;
  const layar = T < V(23.75);
  if (layar) {
    return (
      <AbsoluteFill style={{ background: "#141B33" }}>
        <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0 }}>
          <LayarChat2D ketikan="" kursor={false} pesan={[{ teks: KALIMAT, dari: "gua" }, { teks: "xxxxxxxxxxxxxx", dari: "dia", blur: true, o: interpolate(T, [V(22.6), V(22.8)], [0, 1], clamp) }]} />
        </svg>
        <Vignette kuat={0.4} warna="5,10,30" />
      </AbsoluteFill>
    );
  }
  return (
    <AbsoluteFill>
      <Layar zoom={2.8} fx={500} fy={1020}>
        <KamarMalam2D t={T} />
        <Orang2D x={500} y={1500} {...GUA} tanganKanan={0.75} senyumLebar={baca >= 3} lirik={Math.sin(T * 10) * 0.8} malu={baca / 3} hp />
      </Layar>
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        {[...Array(baca)].map((_, i) => (
          <text key={i} x={200 + i * 120} y={420} fontFamily="Montserrat, Arial Black" fontWeight={900} fontSize={80} fill="#FFD23F" stroke={TINTA} strokeWidth={8} paintOrder="stroke">
            {i + 1}x
          </text>
        ))}
      </svg>
      <Vignette kuat={0.45} warna="5,10,30" />
    </AbsoluteFill>
  );
};

/** 9. "Dan itu first date kita." Bioskop */
const AdeganBioskop: React.FC = () => {
  const T = useT();
  return (
    <AbsoluteFill>
      <Layar zoom={2.0 + halus(V(25.2) - 0.3, V(27.1), T, Easing.linear) * 0.15} fx={530} fy={1420}>
        <Bioskop2D t={T} />
        <Orang2D x={420} y={1800} skala={1} {...GUA} senyum malu={0.7} lirik={1} />
        <Orang2D x={640} y={1790} skala={0.94} {...DIA} nengok={-0.2} />
        {[...Array(6)].map((_, i) => (
          <rect key={i} x={-100 + i * 260} y={1640} width={200} height={300} rx={36} fill="#4A2530" stroke={TINTA} strokeWidth={4} />
        ))}
      </Layar>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 20%, rgba(190,215,245,.18) 0%, rgba(0,0,0,0) 55%)", mixBlendMode: "screen" }} />
      <Vignette kuat={0.5} warna="5,5,15" />
    </AbsoluteFill>
  );
};

/** 10. "Setahun nunggu. Worth it." Tangan gua kaku di sandaran, sebelahan sama tangan dia */
const AdeganTangan: React.FC = () => {
  const T = useT();
  const getar = Math.sin(T * 40) * 1.5;
  return (
    <AbsoluteFill style={{ background: "#15121C" }}>
      <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0 }}>
        <path d="M0 0 L1080 0 L1080 700 L0 700 Z" fill="#CFE0F2" opacity={0.12} />
        <rect x={-50} y={980} width={1180} height={120} rx={40} fill="#4A2530" stroke={TINTA} strokeWidth={6} />
        <g transform={`translate(${380 + getar} 960)`} stroke={TINTA} strokeWidth={6}>
          <rect x={-300} y={-40} width={300} height={90} rx={40} fill="#F4F1EA" />
          <ellipse cx={30} cy={0} rx={90} ry={56} fill="#F2CDB4" />
          {[0, 1, 2].map((i) => (
            <ellipse key={i} cx={60 + (i - 1) * 22} cy={-62 - i * 4} rx={6} ry={10} fill="#BFE3FF" strokeWidth={2} opacity={0.9} />
          ))}
        </g>
        <g transform="translate(780 965)" stroke="#5B3A44" strokeWidth={4}>
          <rect x={0} y={-36} width={320} height={80} rx={36} fill="#5B3A44" />
          <ellipse cx={-20} cy={0} rx={80} ry={50} fill="#5B3A44" />
        </g>
      </svg>
      <Vignette kuat={0.5} warna="5,5,15" />
    </AbsoluteFill>
  );
};

/** penutup: balik ke gua di kamar dengan cahaya HP (loop) */
const AdeganPenutup: React.FC = () => {
  const T = useT();
  const gelap = interpolate(T, [EP09_FRAMES / FPS - 0.5, EP09_FRAMES / FPS], [0, 1], clamp);
  return (
    <AbsoluteFill>
      <AdeganStalking penutup />
      <AbsoluteFill style={{ background: "#000", opacity: gelap }} />
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------------ KOMPOSISI
export const Ep09: React.FC<{ musik: boolean }> = ({ musik }) => {
  const AKHIR = EP09_FRAMES / FPS;
  const MANIS = V(22.59) - 0.2;
  return (
    <AbsoluteFill style={{ backgroundColor: "#000" }}>
      <Halus dari={0} sampai={V(4.1)} masuk={0}><AdeganStalking /></Halus>
      <Halus dari={V(4.1)} sampai={V(7.9)} masuk={0.25}><AdeganHampirLike /></Halus>
      <Halus dari={V(7.9)} sampai={V(11.6)} masuk={0.35}><AdeganKampus /></Halus>
      <Halus dari={V(11.6)} sampai={V(14.6)} masuk={0.25}><AdeganKomen /></Halus>
      <Halus dari={V(14.6)} sampai={V(21.4)} masuk={0.35}><AdeganDM /></Halus>
      <Halus dari={V(21.4)} sampai={V(22.55)} masuk={0.2}><AdeganNunggu /></Halus>
      <Halus dari={V(22.55)} sampai={V(25.2)} masuk={0}><AdeganBales /></Halus>
      <Halus dari={V(25.2)} sampai={V(27.1)} masuk={0.4}><AdeganBioskop /></Halus>
      <Halus dari={V(27.1)} sampai={V(29.1)} masuk={0.3}><AdeganTangan /></Halus>
      <Halus dari={V(29.1)} sampai={AKHIR} masuk={0.5}><AdeganPenutup /></Halus>

      <TagSeri part={9} />
      <Halus dari={V(4.3)} sampai={V(7.9)} masuk={0}><PenandaWaktu teks="setahun, diem-diem" /></Halus>
      <Halus dari={V(16.0)} sampai={V(21.4)} masuk={0}><PenandaWaktu teks="setahun kemudian" /></Halus>
      <Butiran />
      <Subtitle potongan={POTONGAN} kuning={kuning} />

      {/* narasi: 3 potong */}
      <Sequence durationInFrames={f(J1)} layout="none">
        <Audio src={staticFile("ep09/narasi.mp3")} trimAfter={f(J1)} />
      </Sequence>
      <Sequence from={f(V(J1))} durationInFrames={f(J2) - f(J1)} layout="none">
        <Audio src={staticFile("ep09/narasi.mp3")} trimBefore={f(J1)} trimAfter={f(J2)} />
      </Sequence>
      <Sequence from={f(V(J2))} layout="none">
        <Audio src={staticFile("ep09/narasi.mp3")} trimBefore={f(J2)} />
      </Sequence>

      {/* efek suara */}
      <Sfx at={J1 + 0.1} file="ding.mp3" level={-40} />
      <Sfx at={V(6.3)} file="record-scratch.wav" level={-44} potong={0.6} />
      <Sfx at={V(7.0)} file="boing.mp3" level={-46} />
      <Sfx at={V(9.2)} file="pop.mp3" level={-46} />
      {[...Array(12)].map((_, i) => (
        <Sfx key={i} at={V(14.7) + (i / 12) * 1.2} file="sobek.wav" level={-50} />
      ))}
      <Sfx at={V(17.33)} file="ketik.wav" level={-42} potong={0.6} />
      <Sfx at={V(18.0)} file="hapus.wav" level={-42} />
      <Sfx at={V(18.9)} file="ketik.wav" level={-42} />
      <Sfx at={V(20.9)} file="whoosh.mp3" level={-44} />
      <Sfx at={V(21.4) + 0.05} file="jantung.mp3" level={-40} potong={2.1} />
      <Sfx at={V(22.59) - 0.05} file="ting.mp3" level={-40} />
      <Sfx at={V(24.95)} file="kilau.mp3" level={-44} />

      {/* musik (versi Shorts): lucu-manis sampai "Terkirim", sepi pas nunggu, manis dari "Dia bales" */}
      {musik && (
        <>
          <Sequence from={f(J1)} durationInFrames={f(V(21.3) - J1)} layout="none">
            <Audio src={staticFile("ep09/sfx/musik-lucu.m4a")} volume={(fr) => gain("musik-lucu.m4a", -37) * interpolate(fr, [0, f(0.8), f(V(11.6) - J1), f(V(12.0) - J1), f(V(14.5) - J1), f(V(15.0) - J1), f(V(20.8) - J1), f(V(21.3) - J1)], [0, 1, 1, 0.7, 0.7, 1, 1, 0], clamp)} />
          </Sequence>
          <Sequence from={f(MANIS)} durationInFrames={f(AKHIR - MANIS)} layout="none">
            <Audio src={staticFile("ep09/sfx/musik-manis.m4a")} volume={(fr) => gain("musik-manis.m4a", -37) * interpolate(fr, [0, f(0.8), f(AKHIR - 0.8 - MANIS), f(AKHIR - MANIS)], [0, 1, 1, 0], clamp)} />
          </Sequence>
        </>
      )}
    </AbsoluteFill>
  );
};
