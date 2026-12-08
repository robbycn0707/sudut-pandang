// Karakter "Gua", di-port dari KARAKTER/lembar-karakter.html.
// Fungsi-fungsinya sama persis, cuma CAP dan SUN jadi parameter, bukan variabel global.
// Butuh <GuaDefs /> dipasang sekali di scene (gradien, filter, arsiran).

export type Ekspresi = "senyum" | "ketawa" | "sedih" | "bengong" | "cinta" | "patah";
export type Kacamata = "hitam" | "bening" | "tanpa";
/** sun dipertahankan biar kode lama jalan. Kalau `kacamata` diisi, itu yang dipakai. */
export type GuaOpsi = { cap: boolean; sun: boolean; kacamata?: Kacamata; remaja?: boolean };

/** "Gua yang dulu" (masa kuliah): tanpa topi, kacamata bening */
export const GUA_DULU: GuaOpsi = { cap: false, sun: false, kacamata: "bening" };
/** "Gua yang sekarang" (narator, Jakarta): topi krem + kacamata hitam */
export const GUA_SEKARANG: GuaOpsi = { cap: true, sun: true, kacamata: "hitam" };
/** "Gua remaja" (masa di rumah): wajah lebih muda, tanpa kumis, tanpa kacamata, kaos putih, tanpa kalung/jam */
export const GUA_REMAJA: GuaOpsi = { cap: false, sun: false, kacamata: "tanpa", remaja: true };

const kacamataDari = (o: GuaOpsi): Kacamata => o.kacamata ?? (o.sun ? "hitam" : "bening");
const FACE_ADULT =
  "M100 40 C130 40 145 62 145 94 C145 115 141 129 132 141 L116 154 Q100 159 84 154 L68 141 C59 129 55 115 55 94 C55 62 70 40 100 40 Z";
const FACE_TEEN =
  "M100 42 C129 42 144 62 144 94 C144 117 138 132 127 143 Q114 155 100 156 Q86 155 73 143 C62 132 56 117 56 94 C56 62 71 42 100 42 Z";
const tee = (teen: boolean) =>
  teen
    ? { fill: "url(#gTeeW)", line: "#b9b1a6", line2: "#cfc8bd", collar: "#e6e0d6", collar2: "#bfb7ab" }
    : { fill: "url(#gTeeB)", line: "#45403c", line2: "#5a544f", collar: "#1a1817", collar2: "#4a4541" };

export const INK = "#2B2622";
// kulit putih (keputusan user 27 Nov 2026)
const SKIN = "#F6DAC6",
  SH = "#C9937A",
  HAIR = "#1A1715",
  RED = "#E0607A",
  BLUE = "#7FA7C9";
const S = `stroke="${INK}" stroke-linecap="round" stroke-linejoin="round"`;

export function heart(cx: number, cy: number, s: number, fill: string, sw = 2) {
  return `<path d="M${cx} ${cy + 0.9 * s} C${cx - 1.6 * s} ${cy - 0.1 * s} ${cx - 0.6 * s} ${cy - 1.2 * s} ${cx} ${cy - 0.35 * s} C${cx + 0.6 * s} ${cy - 1.2 * s} ${cx + 1.6 * s} ${cy - 0.1 * s} ${cx} ${cy + 0.9 * s} Z" fill="${fill}" ${S} stroke-width="${sw}"/>
  <ellipse cx="${cx - 0.45 * s}" cy="${cy - 0.25 * s}" rx="${0.22 * s}" ry="${0.14 * s}" fill="#fff" opacity=".7"/>`;
}

type EyeOpt = { iris?: number; side?: number; sad?: number; wet?: number; wide?: number };
function eye(cx: number, cy: number, o: EyeOpt = {}) {
  const ir = o.iris || 3.6,
    side = o.side || 1;
  let lid = `M${cx - 7} ${cy - 2} Q${cx} ${cy - 6.5} ${cx + 7} ${cy - 2.5}`;
  if (o.sad)
    lid =
      side === 1
        ? `M${cx - 7} ${cy - 1.5} Q${cx - 1} ${cy - 5.5} ${cx + 7} ${cy - 6}`
        : `M${cx - 7} ${cy - 6} Q${cx + 1} ${cy - 5.5} ${cx + 7} ${cy - 1.5}`;
  return `<ellipse cx="${cx}" cy="${cy}" rx="6.4" ry="${o.wide ? 5.2 : 4.3}" fill="#FFFDF8" stroke="${INK}" stroke-width="1.4"/>
  <circle cx="${cx}" cy="${cy + 0.4}" r="${ir}" fill="#4a3022"/>
  <circle cx="${cx}" cy="${cy + 0.4}" r="${ir * 0.5}" fill="#120d0a"/>
  <circle cx="${cx + ir * 0.35}" cy="${cy - ir * 0.35}" r="${o.wet ? 1.7 : 1.2}" fill="#fff"/>
  <path d="${lid}" fill="none" ${S} stroke-width="2.8"/>
  ${o.wet ? `<path d="M${cx - 5} ${cy + 5} Q${cx} ${cy + 7} ${cx + 5} ${cy + 5}" fill="none" stroke="${BLUE}" stroke-width="2" stroke-linecap="round"/>` : ""}`;
}

const LENS_L = "M63 81 L97 81 Q98.5 93 94 102 Q80 108 68.5 102 Q62 93 63 81 Z";
const LENS_R = "M103 81 L137 81 Q138 93 131.5 102 Q120 108 106 102 Q101.5 93 103 81 Z";

function shades(inner = "", dy = 0) {
  return `<g transform="translate(0 ${dy})">
  <path d="${LENS_L}" fill="url(#gLens)"/><path d="${LENS_R}" fill="url(#gLens)"/>
  ${inner}
  <path d="M68 86 L77 84 L70 99 Z M108 86 L117 84 L110 99 Z" fill="#fff" opacity=".22"/>
  <path d="M80 85 L76 96 M120 85 L116 96" stroke="#fff" stroke-width="1.6" stroke-linecap="round" opacity=".35"/>
  <path d="${LENS_L}" fill="none" ${S} stroke-width="4.2"/><path d="${LENS_R}" fill="none" ${S} stroke-width="4.2"/>
  <path d="M61 81.5 L139 81.5" ${S} stroke-width="5.5"/>
  <path d="M66 80.2 L94 80.2 M106 80.2 L134 80.2" stroke="#6a625b" stroke-width="1.3" stroke-linecap="round"/>
  <path d="M97 85 Q100 83 103 85 M62 84 L55 90 M138 84 L145 90" fill="none" ${S} stroke-width="3.6"/>
  </g>`;
}
function clearGlasses(eyes: string) {
  return `<path d="M64 81 L97 81 Q98 93 94 102 Q80 107 68.5 102 Q63 93 64 81 Z" fill="rgba(205,226,240,.2)"/>
  <path d="M103 81 L136 81 Q137 93 131.5 102 Q120 107 106 102 Q102 93 103 81 Z" fill="rgba(205,226,240,.2)"/>
  ${eyes}
  <path d="M70 99 L78 85 M110 99 L118 85" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity=".5"/>
  <path d="M64 81 L97 81 Q98 93 94 102 Q80 107 68.5 102 Q63 93 64 81 Z M103 81 L136 81 Q137 93 131.5 102 Q120 107 106 102 Q102 93 103 81 Z" fill="none" ${S} stroke-width="4"/>
  <path d="M61 81.5 L139 81.5" ${S} stroke-width="5"/>
  <path d="M97 85 Q100 83 103 85 M62 84 L55 90 M138 84 L145 90" fill="none" ${S} stroke-width="3.6"/>`;
}

function hair(CAP: boolean) {
  if (CAP)
    return `
  <path d="M55.5 98 C53 86 54 76 57 68 L63 69 C60 78 59 88 59 98 Z" fill="url(#gFade)"/>
  <path d="M144.5 98 C147 86 146 76 143 68 L137 69 C140 78 141 88 141 98 Z" fill="url(#gFade)"/>
  <path d="M57 78 l1 0 M57.4 84 l1 0 M57.8 90 l.8 0 M143 78 l-1 0 M142.6 84 l-1 0 M142.2 90 l-.8 0" stroke="${HAIR}" stroke-width="1.6" stroke-linecap="round" opacity=".6"/>
  <path d="M58 68 Q100 63 142 68 L142 84 Q100 76 58 84 Z" fill="${SH}" opacity=".34"/>
  <path d="M55 66 C55 37 76 21 100 21 C124 21 145 37 145 66 Z" fill="url(#gCap)" ${S} stroke-width="3.2"/>
  <path d="M121 25 Q145 37 145 64 L132 64 Q133 42 118 27 Z" fill="#000" opacity=".09"/>
  <path d="M100 21 L100 58 M82 26 Q75 41 75 58 M118 26 Q125 41 125 58" fill="none" stroke="#A8916E" stroke-width="2"/>
  <path d="M81 30 Q76 42 76.5 56 M119 30 Q124 42 123.5 56" fill="none" stroke="#EFE3CC" stroke-width=".9" stroke-dasharray="2 2"/>
  <path d="M70 37 Q78 28 89 25" fill="none" stroke="#fff" stroke-width="3.2" stroke-linecap="round" opacity=".45"/>
  <circle cx="100" cy="21" r="3.6" fill="#B49C78" ${S} stroke-width="2"/>
  <path d="M57 61 Q100 49 143 61 Q139 72 100 73.5 Q61 72 57 61 Z" fill="url(#gBill)" ${S} stroke-width="3.2"/>
  <path d="M63 62 Q100 53 137 62" fill="none" stroke="#EFE3CC" stroke-width="1.2" stroke-dasharray="3 3"/>
  <path d="M66 64.5 Q84 59 100 58.5" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity=".35"/>`;
  return `
  <path d="M62 76 C70 72 80 66 92 63 C108 60 128 62 140 72 L141 82 C128 74 110 70 94 72 C82 74 72 78 62 84 Z" fill="${SH}" opacity=".3"/>
  <path d="M55.5 98 C53 86 54.5 74 59 66 L64.5 68 C60.5 77 59 87 59 98 Z" fill="url(#gFade)"/>
  <path d="M144.5 98 C147 86 145.5 74 141 66 L135.5 68 C139.5 77 141 87 141 98 Z" fill="url(#gFade)"/>
  <path d="M57 78 l1 0 M57.4 84 l1 0 M57.8 90 l.8 0 M143 78 l-1 0 M142.6 84 l-1 0 M142.2 90 l-.8 0" stroke="${HAIR}" stroke-width="1.6" stroke-linecap="round" opacity=".6"/>
  <path d="M58 70 C54 46 68 22 96 17 C120 13 142 24 146 46 C148 56 146 64 142 70 C138 63 130 58 120 56 C104 54 88 57 78 62 C70 64 63 67 58 70 Z" fill="url(#gHair)" ${S} stroke-width="3"/>
  <path d="M77 60 C73 46 77 32 87 22" fill="none" stroke="#7a6e64" stroke-width="2" stroke-linecap="round"/>
  <path d="M83 54 Q106 42 140 52 M84 44 Q106 31 136 39 M90 34 Q108 24 128 28 M66 58 Q68 48 74 42" fill="none" stroke="#5e544c" stroke-width="1.8" stroke-linecap="round"/>
  <path d="M90 40 Q108 30 130 35 M96 28 Q110 22 122 24" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".3"/>`;
}

export function head(expr: Ekspresi, o: GuaOpsi) {
  const CAP = o.cap,
    GLASS = kacamataDari(o),
    TEEN = !!o.remaja;
  let brows = "",
    mouth = "",
    extra = "",
    lip = true,
    lensInner = "",
    dy = 0,
    eyesClear = "",
    eyesAbove = "";
  const bw = `fill="none" stroke="${HAIR}" stroke-width="${TEEN ? 4 : 5}" stroke-linecap="round"`;
  const sadBrows = `<path d="M68 74 L91 68 M109 68 L132 74" ${bw}/>`;
  switch (expr) {
    case "senyum":
      brows = `<path d="M67 73 Q79 68 91 71 M109 71 Q121 68 133 73" ${bw}/>`;
      eyesClear = eye(81, 92) + eye(119, 92);
      mouth = `<path d="M89 132 Q101 138 113 129" fill="none" ${S} stroke-width="3"/><path d="M113.5 127 Q115.5 129 113 131.5" fill="none" ${S} stroke-width="1.8"/>`;
      lensInner = `<path d="M86 88 l1.5 3.5 l3.5 1.5 l-3.5 1.5 l-1.5 3.5 l-1.5 -3.5 l-3.5 -1.5 l3.5 -1.5 Z" fill="#fff" opacity=".75"/>`;
      break;
    case "ketawa":
      brows = `<path d="M67 69 Q79 63 91 67 M109 67 Q121 63 133 69" ${bw}/>`;
      eyesClear = `<path d="M74 95 Q81 86 88 95 M112 95 Q119 86 126 95" fill="none" ${S} stroke-width="3.2"/>`;
      mouth = `<path d="M85 128 Q100 130 115 128 Q113 149 100 149 Q87 149 85 128 Z" fill="#5a2a22" ${S} stroke-width="3"/><path d="M88 129.5 Q100 131 112 129.5 L111 133 Q100 134 89 133 Z" fill="#fff"/><path d="M92 143 Q100 138 108 143 Q104 148 100 148 Q96 148 92 143Z" fill="#d9776f"/>`;
      extra = `<ellipse cx="68" cy="116" rx="8" ry="4.5" fill="#e9967a" opacity=".45"/><ellipse cx="132" cy="116" rx="8" ry="4.5" fill="#e9967a" opacity=".45"/>`;
      lip = false;
      dy = -3;
      break;
    case "sedih":
      brows = sadBrows;
      eyesClear = eye(81, 93, { sad: 1, side: 1, wet: 1 }) + eye(119, 93, { sad: 1, side: -1, wet: 1 });
      mouth = `<path d="M90 138 Q100 129 110 138" fill="none" ${S} stroke-width="3"/>`;
      extra = `<path d="M77 106 Q76 116 78 124" fill="none" stroke="${BLUE}" stroke-width="2.4" stroke-linecap="round" opacity=".8"/>`;
      break;
    case "bengong":
      brows = `<path d="M69 66 L90 66 M110 66 L131 66" ${bw}/>`;
      eyesClear = eye(81, 91, { iris: 1.9, wide: 1 }) + eye(119, 91, { iris: 1.9, wide: 1 });
      eyesAbove = `<ellipse cx="81" cy="88" rx="5.5" ry="4.2" fill="#FFFDF8" stroke="${INK}" stroke-width="1.3"/><circle cx="81" cy="88.5" r="1.7" fill="#120d0a"/><ellipse cx="119" cy="88" rx="5.5" ry="4.2" fill="#FFFDF8" stroke="${INK}" stroke-width="1.3"/><circle cx="119" cy="88.5" r="1.7" fill="#120d0a"/>`;
      dy = 9;
      mouth = `<ellipse cx="100" cy="137" rx="4" ry="3.2" fill="#5a2a22" ${S} stroke-width="2.4"/>`;
      lip = false;
      break;
    case "cinta":
      brows = `<path d="M67 71 Q79 65 91 69 M109 69 Q121 65 133 71" ${bw}/>`;
      eyesClear = heart(81, 92, 6.8, RED) + heart(119, 92, 6.8, RED);
      lensInner = heart(81, 92, 7, RED, 1.4) + heart(119, 92, 7, RED, 1.4);
      mouth = `<path d="M87 129 Q100 145 113 129" fill="none" ${S} stroke-width="3"/>`;
      extra = `<ellipse cx="68" cy="116" rx="10" ry="5.5" fill="#ef8f9a" opacity=".55"/><ellipse cx="132" cy="116" rx="10" ry="5.5" fill="#ef8f9a" opacity=".55"/><path d="M63 114 l3 3 M68 113 l3 3 M129 113 l3 3 M134 114 l3 3" stroke="#d0606e" stroke-width="1.4" stroke-linecap="round" opacity=".7"/>`;
      break;
    case "patah":
      brows = sadBrows;
      eyesClear = `<path d="M74 94 Q81 98 88 94 M112 94 Q119 98 126 94" fill="none" ${S} stroke-width="3"/><path d="M75 101 Q81 104 87 101 M113 101 Q119 104 125 101" fill="none" stroke="${SH}" stroke-width="2" opacity=".7"/>`;
      lensInner = `<path d="M70 95 Q80 92 92 96 M108 96 Q120 92 130 95" stroke="#6b6a72" stroke-width="1.4" fill="none" opacity=".7"/>`;
      mouth = `<path d="M90 136 Q95 132 100 136 Q105 140 110 136" fill="none" ${S} stroke-width="2.8"/>`;
      extra = `<path d="M78 106 Q77 118 79 128 M122 106 Q123 114 122 120" fill="none" stroke="${BLUE}" stroke-width="2.2" stroke-linecap="round" opacity=".75"/>`;
      break;
  }
  if (CAP) brows = brows.replace("<path", '<path transform="translate(0 4)"');
  const glasses =
    GLASS === "hitam" ? eyesAbove + shades(lensInner, dy) : GLASS === "bening" ? clearGlasses(eyesClear) : eyesClear;
  return `
  <ellipse cx="56.5" cy="101" rx="7.5" ry="11.5" fill="url(#gSkin)" ${S} stroke-width="3"/>
  <ellipse cx="143.5" cy="101" rx="7.5" ry="11.5" fill="url(#gSkin)" ${S} stroke-width="3"/>
  <path d="M55.5 95 Q59.5 100 56.5 107 M144.5 95 Q140.5 100 143.5 107" fill="none" stroke="${SH}" stroke-width="1.8" stroke-linecap="round" opacity=".7"/>
  <path d="${TEEN ? FACE_TEEN : FACE_ADULT}" fill="url(#gSkin)" ${S} stroke-width="3.2"/>
  <path d="M134 64 C146 84 147 114 132 141 L118 152 C130 136 138 116 136 96 C135 84 132 72 128 66 Z" fill="${SH}" opacity="${TEEN ? 0.2 : 0.3}"/>
  ${
    TEEN
      ? `<ellipse cx="68" cy="118" rx="8" ry="4" fill="#f2a99a" opacity=".22"/><ellipse cx="132" cy="118" rx="8" ry="4" fill="#f2a99a" opacity=".22"/>`
      : `<path d="M134 64 C146 84 147 114 132 141 L118 152 C130 136 138 116 136 96 C135 84 132 72 128 66 Z" fill="url(#hatch)"/>
  <path d="M64 112 Q70 124 76 134 M136 112 Q130 124 124 134" fill="none" stroke="${SH}" stroke-width="3" stroke-linecap="round" opacity=".28"/>
  <path d="M84 151 Q100 157 116 151 Q100 155 84 151Z" fill="${SH}" opacity=".35"/>
  <path d="M95 149.5 Q100 151.5 105 149.5" fill="none" stroke="${SH}" stroke-width="1.6" stroke-linecap="round" opacity=".6"/>`
  }
  <ellipse cx="70" cy="113" rx="6" ry="3" fill="#fff" opacity=".28"/>
  <path d="M99 100 L98.5 108" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity=".4"/>
  ${extra}
  ${hair(CAP)}
  ${brows}
  <path d="M100 96 L97 110 Q97 114.5 102 114" fill="none" ${S} stroke-width="2.6"/>
  <path d="M95 116 Q100 119 105 116" fill="none" stroke="${SH}" stroke-width="1.8" stroke-linecap="round" opacity=".6"/>
  ${TEEN ? "" : `<path d="M89 122 Q94.5 118 100 121 Q105.5 118 111 122" fill="none" stroke="${HAIR}" stroke-width="3" stroke-linecap="round"/>`}
  ${glasses}
  ${mouth}
  ${lip ? `<path d="M95 143 Q100 145 105 143" fill="none" stroke="${SH}" stroke-width="1.6" stroke-linecap="round" opacity=".5"/>` : ""}`;
}

function necklace(cx: number, top: number) {
  return `<path d="M${cx - 16} ${top} Q${cx} ${top + 24} ${cx + 16} ${top}" fill="none" stroke="#8d939a" stroke-width="3.2" stroke-linecap="round"/>
  <path d="M${cx - 16} ${top} Q${cx} ${top + 24} ${cx + 16} ${top}" fill="none" stroke="url(#gSilver)" stroke-width="2" stroke-linecap="round" stroke-dasharray="2.2 1.4"/>
  <path d="M${cx} ${top + 12} L${cx} ${top + 15}" stroke="#b8bcc2" stroke-width="1.6"/>
  <rect x="${cx - 3.2}" y="${top + 14.5}" width="6.4" height="10" rx="1.6" fill="url(#gSilver)" ${S} stroke-width="1.3"/>
  <path d="M${cx - 1.4} ${top + 16.5} L${cx - 1.4} ${top + 22}" stroke="#fff" stroke-width="1" opacity=".9"/>
  <circle cx="${cx - 9}" cy="${top + 8}" r="1" fill="#fff"/>`;
}

/** Setengah badan, viewBox 0 0 200 220 */
export function bust(expr: Ekspresi, o: GuaOpsi) {
  const TEEN = !!o.remaja,
    t = tee(TEEN);
  return `<g filter="url(#tex)">
  <path d="M30 220 C34 188 62 172 100 172 C138 172 166 188 170 220 Z" fill="${t.fill}" ${S} stroke-width="3"/>
  <path d="M46 196 Q58 184 74 180" fill="none" stroke="${t.line2}" stroke-width="2.4" stroke-linecap="round" opacity=".8"/>
  <path d="M56 208 Q64 200 70 214 M132 214 Q138 204 146 210" fill="none" stroke="${t.line}" stroke-width="2" stroke-linecap="round"/>
  <rect x="86" y="150" width="28" height="28" fill="url(#gSkin)" ${S} stroke-width="3"/>
  <path d="M87 153 Q100 168 113 153 L113 167 Q100 173 87 167Z" fill="${SH}" opacity=".4"/>
  <path d="M82 175 Q100 188 118 175" fill="${t.collar}" ${S} stroke-width="3"/>
  <path d="M85 179.5 Q100 190 115 179.5" fill="none" stroke="${t.collar2}" stroke-width="1.8"/>
  ${TEEN ? "" : necklace(100, 176)}
  ${head(expr, o)}
  </g>`;
}

/** Seluruh badan, viewBox 0 0 240 470. Tanpa bayangan lantai (scene yang bikin).
 *  Versi remaja dikecilin 90% dengan kaki tetap di lantai yang sama (y 450). */
export function fullBody(expr: Ekspresi, o: GuaOpsi) {
  const TEEN = !!o.remaja,
    t = tee(TEEN);
  return `<g filter="url(#tex)" ${TEEN ? 'transform="translate(12 45) scale(.9)"' : ""}>
  <path d="M66 288 L174 288 L184 432 L128 432 L120 326 L112 432 L56 432 Z" fill="url(#gDenim)" ${S} stroke-width="3"/>
  <path d="M120 318 L114 430 L126 430 Z" fill="#1c2a3d" opacity=".35"/>
  <path d="M120 292 L120 326" stroke="#2e4462" stroke-width="2"/>
  <path d="M123 294 Q124 314 120 324" fill="none" stroke="#D9A25F" stroke-width="1.1" stroke-dasharray="2.2 2"/>
  <path d="M60 340 L58 428 M180 340 L182 428" stroke="#D9A25F" stroke-width="1.1" stroke-dasharray="2.2 2" opacity=".8"/>
  <path d="M78 318 Q88 322 96 318 M78 326 Q86 330 94 327 M144 318 Q152 322 162 318 M146 326 Q154 330 162 327" fill="none" stroke="#fff" stroke-width="1.8" stroke-linecap="round" opacity=".28"/>
  <path d="M84 338 Q80 380 82 420 M156 338 Q160 380 158 420" fill="none" stroke="#9db4cf" stroke-width="4" stroke-linecap="round" opacity=".35"/>
  <path d="M66 370 Q78 365 90 372 M150 372 Q162 365 176 370" fill="none" stroke="#2e4462" stroke-width="2" stroke-linecap="round"/>
  <path d="M58 412 Q70 405 82 414 Q94 405 110 413 M58 422 Q72 416 84 424 Q98 416 111 423 M130 413 Q146 405 158 414 Q170 405 182 412 M129 423 Q142 416 156 424 Q168 416 183 422" fill="none" stroke="#2e4462" stroke-width="2.2" stroke-linecap="round"/>
  <path d="M54 428 Q53 450 82 450 L112 450 Q119 438 110 428 Z" fill="url(#gShoe)" ${S} stroke-width="3"/>
  <path d="M54 442 Q56 450 82 450 L112 450 Q115 446 114 442 Z" fill="#D9D1C4" ${S} stroke-width="2"/>
  <path d="M88 431 L101 436 M89 437 L102 432" stroke="${INK}" stroke-width="1.5" stroke-linecap="round"/>
  <path d="M61 432 Q67 429.5 74 431" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round"/>
  <path d="M130 428 Q121 438 128 450 L158 450 Q187 450 186 428 Z" fill="url(#gShoe)" ${S} stroke-width="3"/>
  <path d="M126 442 Q125 446 128 450 L158 450 Q184 450 186 442 Z" fill="#D9D1C4" ${S} stroke-width="2"/>
  <path d="M139 436 L152 431 M138 432 L151 437" stroke="${INK}" stroke-width="1.5" stroke-linecap="round"/>
  <path d="M64 178 Q120 166 176 178 L180 296 L60 296 Z" fill="${t.fill}" ${S} stroke-width="3"/>
  <path d="M86 232 Q94 250 88 272 M154 240 Q148 262 158 284 M104 264 Q116 272 132 268" fill="none" stroke="${t.line}" stroke-width="2.2" stroke-linecap="round"/>
  <path d="M62 289 L178 289" stroke="${t.line}" stroke-width="1.8"/>
  <path d="M158 182 Q176 182 177 200 L180 296 L164 296 Q168 240 158 182Z" fill="#000" opacity=".15"/>
  <path d="M60 236 Q48 268 76 304" fill="none" stroke="${INK}" stroke-width="18" stroke-linecap="round"/>
  <path d="M60 236 Q48 268 76 304" fill="none" stroke="${SKIN}" stroke-width="12.5" stroke-linecap="round"/>
  <path d="M64 240 Q55 268 78 299" fill="none" stroke="${SH}" stroke-width="3" stroke-linecap="round" opacity=".45"/>
  <path d="M55 246 Q51 262 56 276" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity=".35"/>
  <path d="M180 236 Q192 268 164 304" fill="none" stroke="${INK}" stroke-width="18" stroke-linecap="round"/>
  <path d="M180 236 Q192 268 164 304" fill="none" stroke="${SKIN}" stroke-width="12.5" stroke-linecap="round"/>
  <path d="M184 242 Q192 268 168 300" fill="none" stroke="${SH}" stroke-width="3.5" stroke-linecap="round" opacity=".5"/>
  ${
    TEEN
      ? ""
      : `<path d="M56 284 L70 291" stroke="#2f2b28" stroke-width="6" stroke-linecap="round"/>
  <circle cx="63" cy="287.5" r="4" fill="#d8dadd" ${S} stroke-width="1.6"/>
  <path d="M170 286 Q177 291 184 286" fill="none" stroke="#b9bdc2" stroke-width="2.2" stroke-linecap="round"/>`
  }
  <path d="M66.6 297 L96 297 L96 318 L65.6 318 Z" fill="#5f80a6"/>
  <path d="M173.4 297 L144 297 L144 318 L174.4 318 Z" fill="#48688e"/>
  <path d="M66.4 297 L65.3 319 M173.6 297 L174.7 319" stroke="${INK}" stroke-width="3"/>
  <path d="M68 298 Q82 299 94 310 M172 298 Q158 299 146 310" fill="none" stroke="#1f2f45" stroke-width="2.6" stroke-linecap="round"/>
  <path d="M70 302 Q82 303 91 312 M170 302 Q158 303 149 312" fill="none" stroke="#D9A25F" stroke-width="1" stroke-dasharray="2 2"/>
  <path d="M72 179 L44 230 L72 244 L84 210 Z" fill="${t.fill}" ${S} stroke-width="3"/>
  <path d="M47 225 L73 238" stroke="${t.collar2}" stroke-width="2"/>
  <path d="M168 179 L196 230 L168 244 L156 210 Z" fill="${t.fill}" ${S} stroke-width="3"/>
  <path d="M193 225 L167 238" stroke="${t.collar2}" stroke-width="2"/>
  <path d="M60 196 Q66 186 76 182" fill="none" stroke="${t.line2}" stroke-width="2.4" stroke-linecap="round" opacity=".8"/>
  <rect x="106" y="148" width="28" height="30" fill="url(#gSkin)" ${S} stroke-width="3"/>
  <path d="M107 151 Q120 167 133 151 L133 166 Q120 173 107 166Z" fill="${SH}" opacity=".4"/>
  <path d="M102 175 Q120 188 138 175" fill="${t.collar}" ${S} stroke-width="3"/>
  <path d="M105 179.5 Q120 190 135 179.5" fill="none" stroke="${t.collar2}" stroke-width="1.8"/>
  ${TEEN ? "" : necklace(120, 176)}
  <g transform="translate(20 0)">${head(expr, o)}</g>
  </g>`;
}

/** Line boil: ganti filter tiap ~110 ms (3 frame di 30fps), sama kayak lembar karakter.
 *  Keputusan user 27 Nov 2026: KARAKTER nggak pakai ini, cuma buat latar kalau perlu. */
export const boilFilter = (frame: number) => `url(#b${Math.floor(frame / 3) % 3})`;

/** Filter karakter: garis coretan tangan tapi DIAM (mode "Coretan tangan (diam)" di lembar karakter) */
export const GUA_FILTER = "url(#b0)";
