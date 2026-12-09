// SULUNG Part 10 — "Nyanyi di atas motor" (naskah v2, ±90 dtk, gaya curhat). Babak 2 DIA, dunia 2D.
// Narasi: public/ep10/narasi.mp3 (Den v4 dari user, teks = ELEVENLABS/EP10 v2). 57,6–83,7 dinaikin +2,5 dB, 83,7+ +4,5 dB biar rata (±−23,5 dB).
// Waktu video: +0,5 dtk napas setelah hook (audio 4,3), +1,3 dtk senyap (motor menjauh, musik mati) sebelum "Sampai sekarang" (audio 83,77).
// Sound: semua rekaman asli dari folder SOUND user (nggak ada efek sintesis). Musik Shorts: Romantic music sound effect (pembuka & penutup),
// Yotam Ben Horin – Free Spirit (naik motor), Lux-Inspira – Freedom (refleksi, naik pelan).
import React from "react";
import { AbsoluteFill, Audio, Easing, interpolate, Sequence, staticFile } from "remotion";
import { LatarSenja2D, Kilau2D, Orang2D, TINTA } from "../dua/Dunia2D";
import { EarphoneTergeletak, JalanKota2D, LampuMerah2D, LayarPlaylist2D, Motor2D, Not2D, Speedometer2D, Spion2D } from "../dua/Jalan2D";
import { PilKomen, TagSeri } from "../dua/Layar2D";
import { Kelopak2D, KamarMalam2D } from "../dua/Properti2D";
import { Butiran, Gelembung, Halus, halus, KalimatTangan, useT, Vignette } from "../tiga/efek";
import { clamp, f, FPS, type Frasa, PenandaWaktu, Subtitle, TEBAL, buatPotongan, buatSuara } from "../tiga/kit";

export const EP10_FPS = FPS;
export const EP10_FRAMES = 2850; // 95 detik

const J1 = 4.3;
const J2 = 83.77;
const JEDA = 1.3;
const V = (a: number) => (a < J1 ? a : a < J2 ? a + 0.5 : a + 0.5 + JEDA);

const { gain, Sfx } = buatSuara("ep10/sfx", {
  "jantung.mp3": -17.1, "kilau.mp3": -26.1, "klakson.mp3": -21.7, "klik.mp3": -39.2, "krik.mp3": -26.0, "motor.mp3": -15.7, "musik-haru.m4a": -16.5,
  "musik-motor.m4a": -12.3, "musik-romantis.mp3": -17.3, "petik.wav": -22.4, "pop.mp3": -21.0, "rizz.mp3": -14.8, "whoosh.mp3": -19.1,
});

const FRASA: Frasa[] = [
  ["lagu favorit gua sekarang...", 0.05, 1.5],
  ["semuanya lagu dia.", 2.35, 4.03],
  ["gua mau cerita soal kebiasaan paling kecil kita.", 4.56, 7.34],
  ["yang ternyata... paling gua kangenin.", 7.7, 10.22],
  ["jujur, gua nggak pernah nyari lagu-lagu itu sendiri.", 10.69, 13.46],
  ["semuanya dia yang ngenalin.", 13.84, 15.36],
  ["satu-satu. di atas motor.", 15.58, 17.55],
  ["satu lagu, satu perjalanan.", 17.92, 19.83],
  ["dia di belakang, gua nyetir.", 20.28, 21.91],
  ["terus kita nyanyi. kenceng-kenceng.", 22.2, 24.3],
  ["fals juga bodo amat.", 24.6, 25.86],
  ["diliatin orang? biarin.", 26.29, 28.11],
  ["malu? nanti aja.", 28.4, 29.78],
  ["lampu merah jadi tempat favorit.", 30.12, 31.9],
  ["kita roasting orang random.", 32.0, 33.45],
  ["orang lewat dikit, langsung dikomentarin.", 33.76, 35.99],
  ["kejam, tapi lucu.", 36.27, 37.78],
  ["bisik-bisik... terus ketawa sampai sakit perut.", 38.17, 40.83],
  ["kadang lampunya udah ijo, kita masih ketawa.", 41.27, 44.0],
  ["main bareng tuh sering lupa waktu.", 44.37, 46.15],
  ["berangkat masih terang... pulang langit udah gelap.", 46.48, 49.28],
  ["dan kita masih muter.", 49.63, 51.28],
  ["lagu apa yang langsung ngingetin lu sama seseorang?", 51.73, 54.02],
  ["tulis di komen.", 54.38, 54.97],
  ["nggak usah sebut namanya.", 55.31, 56.38],
  ["lagunya aja.", 56.7, 57.53],
  ["lucu ya.", 57.94, 58.52],
  ["gua yang dulu overthinking, mikirin apa kata orang terus.", 58.84, 62.09],
  ["tapi di atas motor itu... gua nggak mikirin apa-apa.", 62.31, 65.51],
  ["cuma lagu.", 65.94, 66.61],
  ["sama dia.", 66.97, 67.54],
  ["dari spion, gua liat dia ketawa.", 67.93, 70.12],
  ["gua sengaja pelan-pelan.", 70.51, 71.92],
  ["biar perjalanannya lebih lama.", 72.12, 73.97],
  ["kalau ada yang nanya bahagia itu kayak apa...", 74.3, 76.64],
  ["buat gua jawabannya sederhana.", 76.91, 78.52],
  // "motor. jalan pulang." + "dan suara orang..." ditulis tangan (subtitle dimatiin)
  ["sampai sekarang, tiap lagu itu muter...", 84.02, 86.64],
  ["gua masih hafal liriknya.", 86.91, 88.26],
  ["semuanya.", 88.74, 89.38],
  ["...dan gua belum selesai cerita.", 89.81, 91.89],
];
const POTONGAN = buatPotongan(FRASA, V);
const kuning = (t: string) => ["LAGU DIA.", "KANGENIN.", "FALS", "BIARIN.", "KETAWA.", "SAMA DIA.", "PELAN-PELAN.", "SEDERHANA.", "SEMUANYA."].some((k) => t.includes(k));

const GUA = { kacamata: true, baju: "#F4F1EA", celana: "#3E5C80" } as const;
const NARATOR = { kacamata: true, baju: "#26221F", celana: "#3E5C80", topi: "#D9C4A0", earphone: true } as const;
const DIA = { gayaRambut: "panjang" as const, rok: "#000", siluet: "#5B3A44" };

/** zoom kamera buat semua lapisan (CSS) */
const Zoom: React.FC<{ z: number; fx?: number; fy?: number; children: React.ReactNode }> = ({ z, fx = 540, fy = 960, children }) => (
  <AbsoluteFill style={{ transform: `scale(${z})`, transformOrigin: `${fx}px ${fy}px` }}>{children}</AbsoluteFill>
);
const Svg: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0 }}>{children}</svg>
);
/** kecepatan motor: jarak (px) & sudut roda dari waktu */
const jarak = (T: number, v = 260) => T * v;
const roda = (T: number, v = 260) => (T * v * 180) / (Math.PI * 82);

// ------------------------------------------------------------------ ADEGAN
/** HP + playlist di kasur malam (hook, penutup) */
const AdeganPlaylist: React.FC<{ n?: number; tambahDari?: number; penutup?: boolean }> = ({ n = 6, tambahDari, penutup }) => {
  const T = useT();
  const isi = tambahDari !== undefined ? interpolate(T, [tambahDari, tambahDari + 2.7], [0, 6], clamp) : n;
  const z = penutup ? 1.12 + halus(V(89.6), V(92.1), T, Easing.linear) * 0.06 : 1.05 + (tambahDari !== undefined ? 0 : halus(0, V(4.3), T, Easing.linear) * 0.12);
  return (
    <AbsoluteFill style={{ background: "#141B33" }}>
      <Zoom z={z} fx={540} fy={820}>
        <Svg>
          <rect width={1080} height={1920} fill="#1B2240" />
          {/* sprei */}
          {[...Array(9)].map((_, i) => <path key={i} d={`M-50 ${200 + i * 220} Q540 ${160 + i * 220} 1130 ${230 + i * 220}`} stroke="#26305A" strokeWidth={30} fill="none" />)}
          <g transform="rotate(-4 540 880)">
            <LayarPlaylist2D n={isi} main={(T * 0.02) % 1} tambah={tambahDari !== undefined ? 1 : 0} />
          </g>
          <EarphoneTergeletak x={860} y={1380} />
          <circle cx={540} cy={860} r={620} fill="#FFD9C0" opacity={0.06} />
        </Svg>
      </Zoom>
      <Vignette kuat={0.55} warna="5,10,30" />
    </AbsoluteFill>
  );
};

/** narator (gua yang sekarang, topi) di kamar malam, earphone */
const AdeganNarator: React.FC<{ dari: number; z0?: number; z1?: number; nyanyi?: boolean; kenangan?: number; redup?: boolean }> = ({ dari, z0 = 1.5, z1 = 1.8, nyanyi, kenangan, redup }) => {
  const T = useT();
  const z = z0 + halus(dari, dari + 6, T, Easing.out(Easing.quad)) * (z1 - z0);
  const k = kenangan !== undefined ? halus(kenangan, kenangan + 0.8, T) : 0;
  const mulut = nyanyi ? Math.max(0, Math.sin(T * 7)) * 0.5 : 0;
  return (
    <AbsoluteFill style={{ filter: redup ? "saturate(0.7)" : undefined }}>
      <Zoom z={z} fx={500} fy={1020}>
        <Svg>
          <KamarMalam2D t={T} />
          <Orang2D x={480} y={1500} {...NARATOR} hp tanganKanan={0.7} senyum mulut={mulut} lirik={nyanyi ? 0.4 : 0} mataTutup={nyanyi && Math.sin(T * 0.8) > 0.3} />
          {nyanyi && <Not2D t={T} x={470} y={1000} n={2} skala={0.6} warna="#FFE9C6" />}
        </Svg>
      </Zoom>
      {k > 0 && (
        // gelembung kenangan: motor di senja
        <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, opacity: k }}>
          <defs>
            <clipPath id="kenangan"><circle cx={560} cy={500} r={250} /></clipPath>
          </defs>
          <circle cx={560} cy={500} r={262} fill="#FFE9C6" opacity={0.9} />
          <g clipPath="url(#kenangan)">
            <rect x={300} y={240} width={520} height={520} fill="#F08A5D" />
            <circle cx={640} cy={560} r={80} fill="#FFF1C9" />
            <rect x={300} y={600} width={520} height={160} fill="#57505A" />
            <g transform="translate(560 690) scale(0.42)">
              <Motor2D x={0} y={0} putar={T * 200} gua={GUA} dia={DIA} t={T} id="mk" />
            </g>
          </g>
          {[0, 1, 2].map((i) => <circle key={i} cx={420 - i * 50} cy={800 + i * 50} r={22 - i * 6} fill="#FFE9C6" opacity={0.9} />)}
        </svg>
      )}
      <Vignette kuat={0.55} warna="5,10,30" />
    </AbsoluteFill>
  );
};

/** pejalan kaki siluet di trotoar */
const Pejalan: React.FC<{ x: number; y: number; jenis: number; nengok?: number; t: number }> = ({ x, y, jenis, nengok = 0, t }) => {
  const w = ["#3E3550", "#4A3A3A", "#33405A"][jenis % 3];
  return (
    <g>
      <Orang2D x={x} y={y + Math.abs(Math.sin(t * 6 + jenis)) * 4} skala={0.55} siluet={w} nengok={nengok} gayaRambut={jenis === 1 ? "sebahu" : "pendek"} />
      {jenis === 0 && (
        // payung gede, padahal nggak hujan
        <g transform={`translate(${x + 30} ${y - 330})`}>
          <path d="M-150 0 Q0 -150 150 0 Z" fill="#E2574C" stroke={TINTA} strokeWidth={4} />
          <path d="M0 0 L0 120" stroke={TINTA} strokeWidth={5} />
        </g>
      )}
      {jenis === 2 && <rect x={x - 70} y={y - 270} width={60} height={110} rx={16} fill="#5E7A4A" stroke={TINTA} strokeWidth={3} />}
    </g>
  );
};

/** naik motor di jalan kota senja: dia ngenalin lagu, nyanyi, fals, diliatin orang */
const AdeganMotorSenja: React.FC = () => {
  const T = useT();
  const g = jarak(T);
  // kamera: wide (13,8) → deket ke berdua (17,9–22) → sedang (22,2+)
  const dekat = halus(V(17.8), V(18.6), T) - halus(V(22.0), V(22.6), T);
  const z = 1.0 + dekat * 0.75 + halus(V(22.2), V(29.8), T, Easing.linear) * 0.08;
  const nyanyi = T > V(22.2);
  const mulutGua = nyanyi ? Math.max(0, Math.sin(T * 9)) : 0;
  const mulutDia = nyanyi ? Math.max(0, Math.sin(T * 9 + 1.2)) : 0;
  const fals = halus(V(24.6), V(24.9), T) - halus(V(25.9), V(26.2), T);
  const lirikBalik = T > V(20.28) && T < V(22.0);
  const diliatin = T > V(26.29);
  return (
    <AbsoluteFill>
      <Zoom z={z} fx={470} fy={1320}>
        <JalanKota2D t={T} geser={g} malam={0.05}>
          {[0, 1, 2].map((i) => {
            const px = ((i * 420 - g * 0.9) % 1260 + 1260) % 1260 - 100;
            return <Pejalan key={i} x={px} y={1445} jenis={i} t={T} nengok={diliatin ? (px > 470 ? -1 : 1) : 0} />;
          })}
        </JalanKota2D>
        <Svg>
          <Motor2D x={470} y={1720} skala={0.95} putar={roda(T)} t={T} rambut={0.7} id="ms"
            gua={{ ...GUA, mulut: mulutGua * 0.8, lirik: lirikBalik ? -1 : 0.3, malu: lirikBalik ? 0.7 : 0.2, senyum: true }}
            dia={{ ...DIA, mulut: mulutDia, tanganKanan: 0.5 }} />
          {T > V(13.9) && <Not2D t={T} x={300} y={1240} n={nyanyi ? 8 : 4} fals={fals} skala={nyanyi ? 1.1 : 0.8} />}
          {/* garis angin */}
          {[...Array(6)].map((_, i) => {
            const ax = 1100 - ((T * 900 + i * 230) % 1300);
            return <path key={i} d={`M${ax} ${1180 + i * 60} l120 0`} stroke="#FFF3E2" strokeWidth={4} strokeLinecap="round" opacity={0.45} />;
          })}
          {/* hati kecil pas dia di belakang */}
          {T > V(20.3) && T < V(22.1) && <path d="M380 1180 c-14 -18 -40 -6 -28 14 l28 22 l28 -22 c12 -20 -14 -32 -28 -14 z" fill="#F6A9B8" opacity={halus(V(20.3), V(20.6), T)} />}
        </Svg>
      </Zoom>
      {T > V(28.4) && T < V(29.9) && <Gelembung teks="MALU? NANTI AJA." x={120} y={420} warna="#E2574C" rot={-4} />}
      <Vignette kuat={0.3} warna="40,15,20" />
    </AbsoluteFill>
  );
};

/** lampu merah: roasting orang random, bisik-bisik, ketawa, lampu ijo masih ketawa */
const AdeganLampuMerah: React.FC = () => {
  const T = useT();
  const jalanLagi = halus(V(43.4), V(44.4), T, Easing.in(Easing.quad));
  const g = 9000 + jalanLagi * 300;
  const hijau = T > V(41.27);
  const bisik = T > V(38.17) && T < V(38.9);
  const ketawa = T > V(38.9);
  const goyang = ketawa ? Math.sin(T * 22) * 5 : 0;
  // pejalan nyebrang di depan (di trotoar belakang)
  const p1 = interpolate(T, [V(30.2), V(37.8)], [-150, 1150], clamp);
  const p2 = interpolate(T, [V(33.7), V(39.5)], [1200, -200], clamp);
  const z = 1.0 + halus(V(33.7), V(34.6), T) * 0.25 + halus(V(38.1), V(38.9), T) * 0.55 - halus(V(41.2), V(41.6), T) * 0.5;
  const fy = 1300;
  return (
    <AbsoluteFill>
      <Zoom z={z} fx={480} fy={fy}>
        <JalanKota2D t={T} geser={g} malam={0.2}>
          <Pejalan x={p1} y={1445} jenis={0} t={T} />
          <Pejalan x={p2} y={1445} jenis={2} t={T} />
          <LampuMerah2D x={860} y={1440} hijau={hijau} skala={0.95} />
        </JalanKota2D>
        <Svg>
          {/* mobil di belakang (klakson) */}
          <g transform={`translate(${-200 + (hijau ? 20 : 0)} 1600)`}>
            <path d="M0 0 L240 0 Q300 0 300 60 L300 120 L0 120 Z" fill="#7C8BA6" stroke={TINTA} strokeWidth={5} />
            <circle cx={220} cy={130} r={40} fill="#26221F" stroke={TINTA} strokeWidth={4} />
            {hijau && T < V(42.6) && <text x={460} y={-60} fontFamily={TEBAL} fontWeight={900} fontSize={60} fill="#FFF3E2" stroke={TINTA} strokeWidth={6} paintOrder="stroke">TIN TIN!</text>}
          </g>
          <g transform={`translate(${goyang} 0)`}>
            <Motor2D x={480 + jalanLagi * 400} y={1720} skala={0.95} putar={jalanLagi * 400} t={T} rambut={0.15} id="lm"
              gua={{ ...GUA, lirik: T < V(37.8) ? (T > V(33.7) ? 1 : 0.6) : -1, senyumLebar: ketawa, mataTutup: ketawa && Math.sin(T * 3) > -0.2, malu: ketawa ? 0.6 : 0.2, nengok: bisik ? -0.6 : 0 }}
              dia={{ ...DIA, tanganKanan: 0.5, nengok: bisik ? 0.6 : ketawa ? Math.sin(T * 20) * 0.4 : 0 }} />
          </g>
          {bisik && <text x={330} y={1150} fontFamily={TEBAL} fontWeight={900} fontSize={54} fill="#FFF3E2" stroke={TINTA} strokeWidth={6} paintOrder="stroke" opacity={0.9}>psst...</text>}
          {ketawa && [0, 1, 2].map((i) => (
            <text key={i} x={300 + i * 150} y={1120 - ((T * 120 + i * 40) % 160)} fontFamily={TEBAL} fontWeight={900} fontSize={58} fill="#FFD23F" stroke={TINTA} strokeWidth={6} paintOrder="stroke" opacity={0.85}>HA</text>
          ))}
        </Svg>
      </Zoom>
      <Vignette kuat={0.3} warna="40,15,20" />
    </AbsoluteFill>
  );
};

/** lupa waktu: senja → malam, motor muter terus */
const AdeganLupaWaktu: React.FC = () => {
  const T = useT();
  const malam = halus(V(46.4), V(49.4), T);
  const g = jarak(T, 300);
  // motor lewat dari kiri ke kanan, lalu muter lagi
  const putaran = ((T - V(44.3)) / 3.6) % 1;
  const mx = 420 + Math.sin((T - V(44.3)) * 0.9) * 160 + putaran * 0;
  return (
    <AbsoluteFill>
      <JalanKota2D t={T} geser={g * 0.3} malam={malam} />
      <Svg>
        <Motor2D x={mx} y={1730} skala={0.7} putar={roda(T, 300)} t={T} rambut={0.8} lampu={malam} id="lw"
          gua={{ ...GUA, mulut: Math.max(0, Math.sin(T * 9)) * 0.7 }} dia={{ ...DIA, mulut: Math.max(0, Math.sin(T * 9 + 1)), tanganKanan: 0.5 }} />
        <Not2D t={T} x={mx - 120} y={1350} n={4} skala={0.7} />
      </Svg>
      <Vignette kuat={0.35 + malam * 0.15} warna="10,10,30" />
    </AbsoluteFill>
  );
};

/** gua yang dulu: overthinking, gelembung "apa kata orang" → di atas motor gelembungnya kebawa angin */
const GELEMBUNG = ["APA KATA ORANG?", "DILIATIN NGGAK?", "SALAH NGGAK YA?", "ANEH NGGAK SIH?"];
const AdeganOverthinking: React.FC = () => {
  const T = useT();
  const diMotor = T > V(62.2);
  if (!diMotor) {
    return (
      <AbsoluteFill style={{ background: "linear-gradient(180deg, #5B5F73 0%, #8C8E9C 60%, #A9A8AE 100%)" }}>
        <Zoom z={1.5 + halus(V(57.9), V(62.2), T, Easing.linear) * 0.15} fx={540} fy={1150}>
          <Svg>
            <rect x={0} y={1500} width={1080} height={420} fill="#6E6C74" />
            <Orang2D x={540} y={1520} {...GUA} senyum={false} lirik={Math.sin(T * 2)} napas={0.3} />
          </Svg>
        </Zoom>
        <Svg>
          {GELEMBUNG.map((g, i) => {
            const at = V(58.9) + i * 0.7;
            const p = halus(at, at + 0.3, T, Easing.out(Easing.back(1.6)));
            const x = [140, 520, 180, 560][i];
            const y = [380, 470, 640, 760][i];
            return (
              <g key={g} transform={`translate(${x} ${y}) scale(${p})`} opacity={p}>
                <rect x={0} y={-56} width={430} height={96} rx={48} fill="#E9E7EC" stroke={TINTA} strokeWidth={5} />
                <text x={215} y={8} textAnchor="middle" fontFamily={TEBAL} fontWeight={900} fontSize={36} fill="#3A3840">{g}</text>
              </g>
            );
          })}
        </Svg>
        <Vignette kuat={0.45} warna="20,20,30" />
      </AbsoluteFill>
    );
  }
  const g = jarak(T);
  const lepas = T - V(62.3);
  const samaDia = halus(V(66.9), V(67.6), T);
  return (
    <AbsoluteFill>
      <Zoom z={1.05 + samaDia * 0.7} fx={330} fy={1300}>
        <JalanKota2D t={T} geser={g} malam={0.8} />
        <Svg>
          <Motor2D x={470} y={1720} skala={0.95} putar={roda(T)} t={T} rambut={0.8} lampu={0.8} id="ot"
            gua={{ ...GUA, senyum: true, malu: 0.3, lirik: samaDia > 0.3 ? -1 : 0.4 }} dia={{ ...DIA, tanganKanan: 0.5, nengok: 0.3 }} />
          {T > V(65.9) && <Not2D t={T} x={330} y={1250} n={6} skala={1} />}
          {samaDia > 0 && <circle cx={300} cy={1240} r={260} fill="#F6A9B8" opacity={samaDia * 0.2} />}
        </Svg>
      </Zoom>
      <Svg>
        {GELEMBUNG.map((g2, i) => {
          const x = [140, 520, 180, 560][i] - lepas * (500 + i * 120);
          const y = [380, 470, 640, 760][i] - lepas * 40;
          const o = interpolate(lepas, [0.4 + i * 0.25, 1.2 + i * 0.25], [1, 0], clamp);
          return (
            <g key={g2} transform={`translate(${x} ${y}) rotate(${-lepas * 8})`} opacity={o}>
              <rect x={0} y={-56} width={430} height={96} rx={48} fill="#E9E7EC" stroke={TINTA} strokeWidth={5} />
              <text x={215} y={8} textAnchor="middle" fontFamily={TEBAL} fontWeight={900} fontSize={36} fill="#3A3840">{g2}</text>
            </g>
          );
        })}
      </Svg>
      <Vignette kuat={0.35 + samaDia * 0.15} warna="20,10,30" />
    </AbsoluteFill>
  );
};

/** spion: dia ketawa */
const AdeganSpion: React.FC = () => {
  const T = useT();
  return (
    <AbsoluteFill>
      <Zoom z={1.0 + halus(V(67.9), V(70.5), T, Easing.linear) * 0.12} fx={540} fy={860}>
        <Spion2D t={T} ketawa={halus(V(68.6), V(69.0), T)} malam={0.7} />
      </Zoom>
      <Kilau2D t={T} n={14} />
      <Vignette kuat={0.4} warna="20,10,30" />
    </AbsoluteFill>
  );
};

/** speedometer turun pelan */
const AdeganPelan: React.FC = () => {
  const T = useT();
  const kmj = interpolate(T, [V(70.5), V(73.8)], [42, 18], { ...clamp, easing: Easing.inOut(Easing.cubic) });
  return (
    <AbsoluteFill>
      <Zoom z={1.0 + halus(V(70.5), V(74.2), T, Easing.linear) * 0.08} fx={540} fy={900}>
        <Speedometer2D kecepatan={kmj} malam={0.75} />
      </Zoom>
      <Vignette kuat={0.45} warna="10,10,30" />
    </AbsoluteFill>
  );
};

/** puncak: bahagia itu sederhana. Dunia senja emas, motor pelan di jalan pulang, lalu menjauh ke matahari (senyap) */
const AdeganBahagia: React.FC = () => {
  const T = useT();
  const jauh = halus(V(83.3), V(J2) + JEDA, T, Easing.in(Easing.quad));
  const mx = interpolate(T, [V(74.3), V(83.3)], [180, 560], clamp) + jauh * 140;
  const sk = 0.62 - jauh * 0.5;
  const my = 1640 - jauh * 330;
  const z = 1.0 + halus(V(74.3), V(83.3), T, Easing.linear) * 0.1;
  return (
    <AbsoluteFill>
      <Zoom z={z} fx={600} fy={1200}>
        <LatarSenja2D t={T} matahari={[700, 1140]} cahaya={0.6 + jauh * 0.4} />
        <Svg>
          {/* jalan pulang ke arah matahari */}
          <path d="M-100 1800 Q500 1600 700 1320 L720 1320 Q560 1640 1200 1900 L1200 1920 L-100 1920 Z" fill="#6B5560" opacity={0.85} />
          <path d="M300 1840 Q560 1620 708 1330" fill="none" stroke="#FFE2A0" strokeWidth={6} strokeDasharray="30 30" opacity={0.6} />
          <Motor2D x={mx} y={my} skala={sk} putar={T * 160 * (1 - jauh * 0.5)} t={T} rambut={0.6} lampu={0.5} id="bh"
            gua={{ ...GUA, senyum: true, mulut: jauh > 0.1 ? 0 : Math.max(0, Math.sin(T * 6)) * 0.5 }} dia={{ ...DIA, tanganKanan: 0.5, mulut: jauh > 0.1 ? 0 : Math.max(0, Math.sin(T * 6 + 1)) }} />
        </Svg>
      </Zoom>
      <Kilau2D t={T} n={30} />
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        <Kelopak2D t={T} n={10} warna="#FFD9A0" />
      </svg>
      <Vignette kuat={0.35 + jauh * 0.25} warna="60,25,10" />
    </AbsoluteFill>
  );
};

/** penutup: balik ke playlist (loop), gelap di ujung */
const AdeganPenutup: React.FC = () => {
  const T = useT();
  const gelap = interpolate(T, [EP10_FRAMES / FPS - 0.6, EP10_FRAMES / FPS], [0, 1], clamp);
  return (
    <AbsoluteFill>
      <AdeganPlaylist penutup />
      <AbsoluteFill style={{ background: "#000", opacity: gelap }} />
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------------ KOMPOSISI
export const Ep10: React.FC<{ musik: boolean }> = ({ musik }) => {
  const AKHIR = EP10_FRAMES / FPS;
  const MOTOR0 = V(13.8);
  return (
    <AbsoluteFill style={{ backgroundColor: "#000" }}>
      <Halus dari={0} sampai={V(4.35)} masuk={0}><AdeganPlaylist /></Halus>
      <Halus dari={V(4.35)} sampai={V(10.6)} masuk={0.5}><AdeganNarator dari={V(4.35)} kenangan={V(7.7)} /></Halus>
      <Halus dari={V(10.6)} sampai={V(13.75)} masuk={0.4}><AdeganPlaylist tambahDari={V(10.7)} /></Halus>
      <Halus dari={V(13.75)} sampai={V(30.0)} masuk={0.25}><AdeganMotorSenja /></Halus>
      <Halus dari={V(30.0)} sampai={V(44.3)} masuk={0.35}><AdeganLampuMerah /></Halus>
      <Halus dari={V(44.3)} sampai={V(51.6)} masuk={0.4}><AdeganLupaWaktu /></Halus>
      <Halus dari={V(51.6)} sampai={V(57.8)} masuk={0.4}><AdeganNarator dari={V(51.6)} z0={1.7} z1={1.9} /></Halus>
      <Halus dari={V(57.8)} sampai={V(67.85)} masuk={0.45}><AdeganOverthinking /></Halus>
      <Halus dari={V(67.85)} sampai={V(70.45)} masuk={0.35}><AdeganSpion /></Halus>
      <Halus dari={V(70.45)} sampai={V(74.2)} masuk={0.3}><AdeganPelan /></Halus>
      <Halus dari={V(74.2)} sampai={V(83.95)} masuk={0.6}><AdeganBahagia /></Halus>
      <Halus dari={V(83.95)} sampai={V(89.7)} masuk={0.8}><AdeganNarator dari={V(83.95)} z0={1.6} z1={2.1} nyanyi redup /></Halus>
      <Halus dari={V(89.7)} sampai={AKHIR} masuk={0.6}><AdeganPenutup /></Halus>

      <TagSeri part={10} />
      <Halus dari={V(4.6)} sampai={V(10.6)} masuk={0}><PenandaWaktu teks="sekarang" /></Halus>
      <Halus dari={V(14.0)} sampai={V(21.9)} masuk={0}><PenandaWaktu teks="masa kuliah" /></Halus>
      <Halus dari={V(84.2)} sampai={V(89.7)} masuk={0}><PenandaWaktu teks="sekarang" /></Halus>
      <Sequence from={f(V(51.73))} durationInFrames={f(V(57.8) - V(51.73))} layout="none"><PilKomen teks="TULIS DI KOMEN 🎧" top={560} /></Sequence>
      <Halus dari={V(78.9)} sampai={V(83.75)} masuk={0}>
        <KalimatTangan V={V} hilang={V(83.6)} top={300} baris={[
          { teks: "Motor.", a0: 79.05, a1: 79.6 },
          { teks: "Jalan pulang.", a0: 79.7, a1: 80.7 },
          { teks: "Dan suara orang yang nyanyi fals di belakang gua.", a0: 80.96, a1: 83.4, besar: true },
        ]} />
      </Halus>
      <Butiran />
      <div style={{ position: "absolute", inset: 0, transform: "translateY(300px)" }}><Subtitle potongan={POTONGAN} kuning={kuning} /></div>

      {/* narasi: 3 potong */}
      <Sequence durationInFrames={f(J1)} layout="none">
        <Audio src={staticFile("ep10/narasi.mp3")} trimAfter={f(J1)} />
      </Sequence>
      <Sequence from={f(V(J1))} durationInFrames={f(J2) - f(J1)} layout="none">
        <Audio src={staticFile("ep10/narasi.mp3")} trimBefore={f(J1)} trimAfter={f(J2)} />
      </Sequence>
      <Sequence from={f(V(J2))} layout="none">
        <Audio src={staticFile("ep10/narasi.mp3")} trimBefore={f(J2)} />
      </Sequence>

      {/* efek suara (rekaman asli) */}
      {[0, 1, 2, 3, 4, 5].map((i) => <Sfx key={i} at={V(10.75) + i * 0.45} file="klik.mp3" level={-46} />)}
      <Sfx at={V(13.6)} file="whoosh.mp3" level={-42} />
      <Sfx at={V(12.4)} file="motor.mp3" level={-44} potong={5.5} />
      {/* suara motor jalan, tipis (bagian stabil diulang) */}
      {[...Array(9)].map((_, i) => {
        const at = V(17.0) + i * 3.4;
        if (at > V(51.4)) return null;
        return (
          <Sequence key={`a${i}`} from={f(at)} durationInFrames={f(3.6)} layout="none">
            <Audio src={staticFile("ep10/sfx/motor.mp3")} trimBefore={f(3)} volume={(fr) => gain("motor.mp3", T_LAMPU(at) ? -60 : -50) * interpolate(fr, [0, 6, f(3.6) - 6, f(3.6)], [0, 1, 1, 0], clamp)} />
          </Sequence>
        );
      })}
      {[...Array(7)].map((_, i) => {
        const at = V(62.3) + i * 3.4;
        const sampai = V(J2) + JEDA;
        if (at > sampai) return null;
        const dur = Math.min(3.6, sampai - at + 0.2);
        const turun = (t: number) => interpolate(t, [V(74.2), V(76), V(J2), sampai], [1, 0.6, 0.6, 0], clamp);
        return (
          <Sequence key={`b${i}`} from={f(at)} durationInFrames={f(dur)} layout="none">
            <Audio src={staticFile("ep10/sfx/motor.mp3")} trimBefore={f(3)} volume={(fr) => gain("motor.mp3", -50) * turun(at + fr / FPS) * interpolate(fr, [0, 6, f(dur) - 6, f(dur)], [0, 1, 1, 0], clamp)} />
          </Sequence>
        );
      })}
      <Sfx at={V(20.45)} file="rizz.mp3" level={-46} />
      <Sfx at={V(28.4)} file="pop.mp3" level={-46} />
      <Sfx at={V(38.2)} file="whoosh.mp3" level={-50} />
      <Sfx at={V(41.55)} file="klakson.mp3" level={-42} />
      {[0, 1, 2, 3].map((i) => <Sfx key={`p${i}`} at={V(62.7) + i * 0.25} file="pop.mp3" level={-50} />)}
      <Sfx at={V(66.9)} file="jantung.mp3" level={-42} potong={1.9} />
      <Sfx at={V(67.95)} file="kilau.mp3" level={-42} />
      <Sfx at={V(88.74)} file="petik.wav" level={-44} />

      {/* musik (versi Shorts) */}
      {musik && (
        <>
          {/* pembuka: sound romantis, sampai motor jalan */}
          <Sequence durationInFrames={f(MOTOR0 + 0.3)} layout="none">
            <Audio src={staticFile("ep10/sfx/musik-romantis.mp3")} volume={(fr) => gain("musik-romantis.mp3", -37) * interpolate(fr, [0, 6, f(MOTOR0 - 0.7), f(MOTOR0 + 0.3)], [0, 1, 1, 0], clamp)} />
          </Sequence>
          {/* naik motor: Free Spirit */}
          <Sequence from={f(MOTOR0)} durationInFrames={f(V(57.8) - MOTOR0)} layout="none">
            <Audio src={staticFile("ep10/sfx/musik-motor.m4a")} volume={(fr) => {
              const t = MOTOR0 + fr / FPS;
              return gain("musik-motor.m4a", -37) * interpolate(t, [MOTOR0, MOTOR0 + 0.8, V(51.4), V(52.4), V(57.2), V(57.8)], [0, 1, 1, 0.35, 0.35, 0], clamp);
            }} />
          </Sequence>
          {/* refleksi: Freedom, naik pelan sampai puncak, mati pas senyap */}
          <Sequence from={f(V(57.9))} durationInFrames={f(J2 + 0.5 + 0.3 - V(57.9))} layout="none">
            <Audio src={staticFile("ep10/sfx/musik-haru.m4a")} volume={(fr) => {
              const t = V(57.9) + fr / FPS;
              return gain("musik-haru.m4a", -34) * interpolate(t, [V(57.9), V(58.6), J2 + 0.5 - 0.1, J2 + 0.5 + 0.3], [0, 1, 1, 0], clamp);
            }} />
          </Sequence>
          {/* penutup: sound romantis lagi (loop ke awal) */}
          <Sequence from={f(V(84.0))} durationInFrames={f(AKHIR - V(84.0))} layout="none">
            <Audio src={staticFile("ep10/sfx/musik-romantis.mp3")} volume={(fr) => gain("musik-romantis.mp3", -38) * interpolate(fr, [0, f(1), f(AKHIR - V(84.0)) - f(1), f(AKHIR - V(84.0))], [0, 1, 1, 0], clamp)} />
          </Sequence>
        </>
      )}
    </AbsoluteFill>
  );
};

/** motor berhenti di lampu merah (suara mesin jalan dimatiin) */
const T_LAMPU = (at: number) => at > V(30.4) && at < V(43.2);
