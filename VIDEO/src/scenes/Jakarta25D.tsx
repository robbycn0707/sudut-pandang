// Scene contoh 2.5D: diorama kertas pop-up, Jakarta malam, "gua yang dulu" baru nyampe.
// Teknik: lapisan-lapisan SVG ditaruh di ruang 3D CSS (translateZ), kamera gerak = paralaks asli.
import { loadFont } from "@remotion/google-fonts/Caveat";
import {
  AbsoluteFill,
  Easing,
  interpolate,
  random,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { GuaDefs } from "../karakter/GuaDefs";
import { fullBody, GUA_DULU, GUA_FILTER, INK } from "../karakter/gua";

const { fontFamily } = loadFont("normal", { weights: ["700"], subsets: ["latin"] });

const W = 1080;
const H = 1920;
const P = 1400; // perspektif kamera
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

// Palet Jakarta: abu-abu, biru dingin, pudar. Jendela kuning hangat = satu-satunya kehangatan.
const C = {
  skyTop: "#2F3B52",
  skyMid: "#55647D",
  skyLow: "#A7A9AE",
  far: "#8391A6",
  mid: "#5E6C83",
  near: "#3E4A5E",
  ground: "#434B59",
  window: "#F2D48A",
  windowOff: "#2E3747",
  paper: "#F4ECDD",
};

const sceneBoil = (f: number) => `url(#s${Math.floor(f / 3) % 3})`;

/** Deretan gedung kertas. Semua acak tapi deterministik (seed), jadi tiap render sama. */
function gedung(o: {
  seed: string;
  baseY: number;
  minH: number;
  maxH: number;
  fill: string;
  lit: number;
  frame: number;
  stroke?: number;
  windows?: boolean;
  x0?: number;
  x1?: number;
}) {
  let x = o.x0 ?? -260;
  let i = 0;
  let out = "";
  while (x < (o.x1 ?? W + 260)) {
    const w = 110 + random(`${o.seed}-w${i}`) * 150;
    const h = o.minH + random(`${o.seed}-h${i}`) * (o.maxH - o.minH);
    const top = o.baseY - h;
    out += `<rect x="${x}" y="${top}" width="${w}" height="${h + 400}" fill="${o.fill}" stroke="${INK}" stroke-width="${o.stroke ?? 5}" stroke-linejoin="round"/>`;
    // sisi kanan lebih gelap (cahaya dari kiri atas, sama kayak karakter)
    out += `<rect x="${x + w * 0.78}" y="${top}" width="${w * 0.22}" height="${h + 400}" fill="#000" opacity=".16"/>`;
    // antena / atap
    if (random(`${o.seed}-a${i}`) > 0.6)
      out += `<path d="M${x + w * 0.5} ${top} L${x + w * 0.5} ${top - 70}" stroke="${INK}" stroke-width="4" stroke-linecap="round"/><circle cx="${x + w * 0.5}" cy="${top - 72}" r="6" fill="#E0607A" opacity="${Math.floor(o.frame / 15) % 2 ? 1 : 0.25}"/>`;
    if (o.windows !== false) {
      const cols = Math.max(2, Math.floor(w / 38));
      const rows = Math.floor(h / 52);
      for (let r = 0; r < rows; r++)
        for (let c = 0; c < cols; c++) {
          const k = `${o.seed}-${i}-${r}-${c}`;
          let on = random(k) < o.lit;
          // beberapa jendela nyala-mati pelan (orang di kota yang nggak kita kenal)
          if (random(k + "f") > 0.93) on = Math.floor((o.frame + random(k + "o") * 90) / 45) % 2 === 0;
          const wx = x + 14 + c * ((w - 28) / cols);
          const wy = top + 22 + r * 52;
          out += `<rect x="${wx}" y="${wy}" width="${(w - 28) / cols - 10}" height="26" rx="2" fill="${on ? C.window : C.windowOff}" opacity="${on ? 0.95 : 0.7}"/>`;
        }
    }
    x += w - 4;
    i++;
  }
  return out;
}

/** Tepi kertas sobek di bagian atas sebuah bidang */
function sobek(seed: string, y: number, fill: string, amp = 14) {
  let d = `M-300 ${H + 600} L-300 ${y}`;
  for (let x = -300; x <= W + 300; x += 36) d += ` L${x} ${y + (random(`${seed}${x}`) - 0.5) * amp * 2}`;
  d += ` L${W + 300} ${H + 600} Z`;
  return `<path d="${d}" fill="${fill}" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>`;
}

/** Satu lapisan diorama. z negatif = jauh. Diskalakan balik biar tetap menutupi layar. */
const Lapis: React.FC<{
  z: number;
  pop?: number; // frame mulai berdiri (efek buku pop-up)
  children: React.ReactNode;
  shadow?: boolean;
}> = ({ z, pop, children, shadow = true }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = (P - z) / P;
  const sp = pop === undefined ? 1 : spring({ frame: frame - pop, fps, config: { damping: 13, mass: 0.9 } });
  const rx = interpolate(sp, [0, 1], [86, 0]);
  return (
    // Luar: jarak + skala dari tengah layar. Dalam: engsel pop-up di bawah.
    <div
      style={{
        position: "absolute",
        inset: 0,
        transformStyle: "preserve-3d",
        transform: `translateZ(${z}px) scale(${s})`,
      }}
    >
      <div
        style={{
          position: "absolute",
          inset: 0,
          transformOrigin: "50% 100%",
          transform: `rotateX(${rx}deg)`,
          opacity: interpolate(sp, [0, 0.15], [0, 1], clamp),
          filter: shadow ? "drop-shadow(0 26px 34px rgba(8,12,24,.55))" : undefined,
        }}
      >
        {children}
      </div>
    </div>
  );
};

const Svg: React.FC<{ html: string; filter?: string }> = ({ html, filter }) => (
  <svg
    viewBox={`0 0 ${W} ${H}`}
    width={W}
    height={H}
    style={{ position: "absolute", inset: 0, overflow: "visible" }}
    dangerouslySetInnerHTML={{ __html: filter ? `<g filter="${filter}">${html}</g>` : html }}
  />
);

const Label: React.FC<{ text: string; start: number; top: number; rot: number }> = ({
  text,
  start,
  top,
  rot,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const sp = spring({ frame: frame - start, fps, config: { damping: 12 } });
  const wipe = interpolate(frame, [start + 4, start + 22], [100, 0], {
    ...clamp,
    easing: Easing.bezier(0.45, 0, 0.2, 1),
  });
  return (
    <div
      style={{
        position: "absolute",
        top,
        left: 0,
        right: 0,
        display: "flex",
        justifyContent: "center",
        scale: interpolate(sp, [0, 1], [0.6, 1]),
        opacity: interpolate(sp, [0, 0.2], [0, 1], clamp),
        rotate: `${rot}deg`,
      }}
    >
      <div
        style={{
          background: C.paper,
          border: `5px solid ${INK}`,
          borderRadius: "26px 14px 30px 12px",
          padding: "6px 44px 14px",
          boxShadow: "0 18px 30px rgba(8,12,24,.45)",
          fontFamily,
          fontWeight: 700,
          fontSize: 112,
          lineHeight: 1.05,
          color: INK,
          clipPath: `inset(-20px ${wipe}% -20px -20px)`,
          filter: sceneBoil(frame),
        }}
      >
        {text}
      </div>
    </div>
  );
};

export const Jakarta25D: React.FC = () => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();

  // Kamera: masuk pelan + muter dikit (paralaks), lalu dorong pelan ke wajah.
  const ease = Easing.bezier(0.45, 0, 0.25, 1);
  const camZ = interpolate(frame, [0, 150, 175, 235], [-140, 60, 60, 560], { ...clamp, easing: ease });
  const camY = interpolate(frame, [150, 175, 235], [0, 0, -10], { ...clamp, easing: ease });
  const rotY = interpolate(frame, [0, 165, 235], [-9, 7, 3], { ...clamp, easing: ease });
  const rotX = interpolate(frame, [0, 235], [4, -1.5], { ...clamp, easing: ease });


  const trainX = interpolate(frame, [55, 205], [1350, -1900], clamp);
  const fgFade = interpolate(frame, [175, 215], [1, 0], clamp);

  const charH = 860;
  const charW = (charH * 240) / 470;
  const charTop = 1745 - charH;

  // "..." bengong muncul satu-satu
  const dots = [0, 1, 2]
    .map((i) => {
      const op = interpolate(frame, [95 + i * 8, 100 + i * 8], [0, 1], clamp);
      return `<circle cx="${172 + i * 14}" cy="24" r="4.5" fill="${C.paper}" stroke="${INK}" stroke-width="1.6" opacity="${op}"/>`;
    })
    .join("");

  // Lampu bokeh di depan kamera
  let bokeh = "";
  for (let i = 0; i < 14; i++) {
    const x = random(`bx${i}`) * W;
    const y = 200 + random(`by${i}`) * 1500;
    const r = 30 + random(`br${i}`) * 60;
    const warm = random(`bc${i}`) > 0.45;
    const drift = Math.sin(frame / 40 + i) * 12;
    bokeh += `<circle cx="${x + drift}" cy="${y}" r="${r}" fill="${warm ? "#F2C77A" : "#9DB7D6"}" opacity="${0.16 + random(`bo${i}`) * 0.18}"/>`;
  }

  // Bintang tipis (langit Jakarta: cuma sedikit yang kelihatan)
  let bintang = "";
  for (let i = 0; i < 22; i++) {
    const tw = 0.3 + 0.7 * Math.abs(Math.sin(frame / 18 + i * 1.7));
    bintang += `<circle cx="${random(`sx${i}`) * W}" cy="${random(`sy${i}`) * 820}" r="${1.5 + random(`sr${i}`) * 2.5}" fill="#F4ECDD" opacity="${0.25 * tw}"/>`;
  }

  return (
    <AbsoluteFill style={{ backgroundColor: C.skyTop, overflow: "hidden" }}>
      <GuaDefs />

      {/* Ruang 3D */}
      <AbsoluteFill style={{ perspective: P, perspectiveOrigin: "50% 50%" }}>
        <div
          style={{
            position: "absolute",
            width: W,
            height: H,
            transformStyle: "preserve-3d",
            transformOrigin: "50% 55%",
            transform: `translate3d(0px, ${camY}px, ${camZ}px) rotateX(${rotX}deg) rotateY(${rotY}deg)`,
          }}
        >
          {/* 1. Langit */}
          <Lapis z={-2600} shadow={false}>
            <div
              style={{
                position: "absolute",
                inset: -400,
                background: `linear-gradient(180deg, ${C.skyTop} 0%, ${C.skyMid} 45%, ${C.skyLow} 72%, ${C.skyMid} 100%)`,
              }}
            />
            <Svg
              html={`${bintang}
              <circle cx="770" cy="420" r="120" fill="#E9E2D2" opacity=".18"/>
              <circle cx="770" cy="420" r="78" fill="#EFE7D6" stroke="${INK}" stroke-width="5"/>
              <path d="M735 395 a10 10 0 1 0 1 0 M790 445 a7 7 0 1 0 1 0" fill="#d8cfbd"/>`}
              filter={sceneBoil(frame)}
            />
          </Lapis>

          {/* 2. Gedung jauh */}
          <Lapis z={-1500} pop={0}>
            <Svg
              html={gedung({ seed: "far", baseY: 1320, minH: 380, maxH: 760, fill: C.far, lit: 0.18, frame, stroke: 4 }) }
              filter={sceneBoil(frame)}
            />
          </Lapis>

          {/* 3. Gedung tengah */}
          <Lapis z={-950} pop={7}>
            <Svg
              html={gedung({ seed: "mid", baseY: 1380, minH: 260, maxH: 620, fill: C.mid, lit: 0.3, frame })}
              filter={sceneBoil(frame)}
            />
          </Lapis>

          {/* 4. Rel layang + KRL lewat */}
          <Lapis z={-560} pop={14}>
            <Svg
              html={`
              <g transform="translate(${trainX} 0)">
                ${[0, 1, 2, 3]
                  .map(
                    (k) => `
                  <g transform="translate(${k * 410} 0)">
                    <rect x="0" y="1268" width="396" height="104" rx="16" fill="#E6E3DC" stroke="${INK}" stroke-width="5"/>
                    <rect x="0" y="1336" width="396" height="14" fill="#C8463C"/>
                    ${[0, 1, 2, 3, 4].map((j) => `<rect x="${20 + j * 74}" y="1286" width="54" height="38" rx="5" fill="${C.window}" stroke="${INK}" stroke-width="3"/>`).join("")}
                  </g>`,
                  )
                  .join("")}
              </g>
              <rect x="-300" y="1372" width="${W + 600}" height="26" fill="#6C778A" stroke="${INK}" stroke-width="5"/>
              ${[...Array(9)].map((_, k) => `<rect x="${-200 + k * 190}" y="1396" width="34" height="600" fill="#59647A" stroke="${INK}" stroke-width="4"/>`).join("")}`}
              filter={sceneBoil(frame)}
            />
          </Lapis>

          {/* 5. Gedung dekat di kiri-kanan (bingkai) */}
          <Lapis z={-300} pop={21}>
            <Svg
              html={gedung({ seed: "nearL", baseY: 1560, minH: 1080, maxH: 1180, fill: C.near, lit: 0.22, frame, x0: -330, x1: 40 })}
              filter={sceneBoil(frame)}
            />
            <Svg
              html={`<g transform="translate(${W} 0) scale(-1 1)">${gedung({ seed: "nearR", baseY: 1560, minH: 880, maxH: 980, fill: C.near, lit: 0.22, frame, x0: -330, x1: 40 })}</g>`}
              filter={sceneBoil(frame)}
            />
          </Lapis>

          {/* 6. Tanah / jalan, tepi kertas sobek */}
          <Lapis z={-120} pop={27}>
            <Svg
              html={`${sobek("g", 1585, C.ground)}
              ${[...Array(7)].map((_, k) => `<rect x="${-120 + k * 200}" y="1800" width="110" height="16" rx="6" fill="#D9D2C2" opacity=".75"/>`).join("")}
              <path d="M-300 1700 L${W + 300} 1700" stroke="#2F3542" stroke-width="4" opacity=".5"/>`}
              filter={sceneBoil(frame)}
            />
          </Lapis>

          {/* 7. Lampu jalan + sorot cahaya (satu-satunya kehangatan buat dia) */}
          <Lapis z={-60} pop={33} shadow={false}>
            <div
              style={{
                position: "absolute",
                left: 140,
                top: 760,
                width: 800,
                height: 1050,
                background: "radial-gradient(ellipse at 50% 15%, rgba(242,212,138,.42) 0%, rgba(242,212,138,.12) 45%, rgba(242,212,138,0) 70%)",
                clipPath: "polygon(43% 0, 57% 0, 100% 100%, 0 100%)",
              }}
            />
            <Svg
              html={`
              <path d="M770 1760 L770 760 Q770 700 700 700 L590 700" fill="none" stroke="${INK}" stroke-width="16" stroke-linecap="round"/>
              <path d="M770 1760 L770 760 Q770 700 700 700 L590 700" fill="none" stroke="#5A6578" stroke-width="8" stroke-linecap="round"/>
              <path d="M548 700 L632 700 L616 736 L564 736 Z" fill="#3B4252" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>
              <ellipse cx="590" cy="742" rx="22" ry="8" fill="${C.window}"/>`}
              filter={sceneBoil(frame)}
            />
          </Lapis>

          {/* 8. Karakter: gua yang dulu, bengong */}
          <Lapis z={0} pop={40}>
            <svg
              viewBox="0 0 240 470"
              width={charW}
              height={charH}
              style={{
                position: "absolute",
                left: (W - charW) / 2,
                top: charTop,
                overflow: "visible",
              }}
              dangerouslySetInnerHTML={{
                __html: `<ellipse cx="120" cy="452" rx="92" ry="10" fill="rgba(10,14,24,.45)"/>
                <g filter="${GUA_FILTER}">${fullBody("bengong", GUA_DULU)}</g>${dots}`,
              }}
            />
          </Lapis>

          {/* 9. Lampu bokeh di depan */}
          <Lapis z={380} shadow={false}>
            <div style={{ position: "absolute", inset: 0, filter: "blur(14px)", opacity: fgFade }}>
              <Svg html={bokeh} />
            </div>
          </Lapis>
        </div>
      </AbsoluteFill>

      {/* Tulisan di layar (tetap di depan, nggak ikut 3D) */}
      <Label text="Pertama kali merantau." start={58} top={300} rot={-2.5} />
      <Label text="Ke Jakarta." start={108} top={470} rot={1.8} />

      {/* Butiran kertas + vignette (makin gelap pas dorong ke wajah) */}
      <AbsoluteFill
        style={{
          pointerEvents: "none",
          mixBlendMode: "multiply",
          opacity: 0.5,
          backgroundImage: `url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='260' height='260'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='.85' numOctaves='2' seed='${Math.floor(frame / 3) % 4}'/><feColorMatrix values='0 0 0 0 .35 0 0 0 0 .28 0 0 0 0 .2 0 0 0 .22 0'/></filter><rect width='100%' height='100%' filter='url(%23n)'/></svg>")`,
        }}
      />
      <AbsoluteFill
        style={{
          pointerEvents: "none",
          background: `radial-gradient(ellipse at 50% 48%, rgba(0,0,0,0) ${interpolate(frame, [175, 235], [55, 38], clamp)}%, rgba(6,9,18,.62) 100%)`,
        }}
      />
      <AbsoluteFill
        style={{
          pointerEvents: "none",
          backgroundColor: "#000",
          opacity: interpolate(frame, [0, 10, durationInFrames - 8, durationInFrames], [1, 0, 0, 1], clamp),
        }}
      />
    </AbsoluteFill>
  );
};
