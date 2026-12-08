// Gradien, filter, dan arsiran dari lembar karakter. Pasang sekali per scene.
// Ditambah filter s0–s2: line boil versi besar buat gambar latar (viewBox 1080 lebar).
const DEFS = `
<filter id="b0" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency=".035" numOctaves="2" seed="1"/><feDisplacementMap in="SourceGraphic" scale="2.2"/></filter>
<filter id="b1" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency=".035" numOctaves="2" seed="7"/><feDisplacementMap in="SourceGraphic" scale="2.2"/></filter>
<filter id="b2" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency=".035" numOctaves="2" seed="13"/><feDisplacementMap in="SourceGraphic" scale="2.2"/></filter>
<filter id="s0" x="-2%" y="-2%" width="104%" height="104%"><feTurbulence type="fractalNoise" baseFrequency=".012" numOctaves="2" seed="2"/><feDisplacementMap in="SourceGraphic" scale="7"/></filter>
<filter id="s1" x="-2%" y="-2%" width="104%" height="104%"><feTurbulence type="fractalNoise" baseFrequency=".012" numOctaves="2" seed="9"/><feDisplacementMap in="SourceGraphic" scale="7"/></filter>
<filter id="s2" x="-2%" y="-2%" width="104%" height="104%"><feTurbulence type="fractalNoise" baseFrequency=".012" numOctaves="2" seed="17"/><feDisplacementMap in="SourceGraphic" scale="7"/></filter>
<filter id="tex" x="0" y="0" width="100%" height="100%">
  <feTurbulence type="fractalNoise" baseFrequency=".75" numOctaves="1" seed="3" result="n"/>
  <feColorMatrix in="n" type="matrix" values="0 0 0 0 .12  0 0 0 0 .08  0 0 0 0 .05  .45 .45 .45 0 -.68" result="g"/>
  <feComposite in="g" in2="SourceGraphic" operator="in" result="gc"/>
  <feMerge><feMergeNode in="SourceGraphic"/><feMergeNode in="gc"/></feMerge>
</filter>
<pattern id="hatch" width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
  <line x1="0" y1="0" x2="0" y2="5" stroke="#9a6650" stroke-width="1.1" opacity=".28"/>
</pattern>
<radialGradient id="gSkin" cx="40%" cy="32%" r="78%"><stop offset="0" stop-color="#FDEDE0"/><stop offset=".55" stop-color="#F6DAC6"/><stop offset="1" stop-color="#E7BFA4"/></radialGradient>
<linearGradient id="gTeeW" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FFFFFF"/><stop offset=".55" stop-color="#EEEAE3"/><stop offset="1" stop-color="#D8D1C6"/></linearGradient>
<linearGradient id="gHair" x1="0" y1="0" x2="1" y2=".6"><stop offset="0" stop-color="#3b332d"/><stop offset=".55" stop-color="#1f1a17"/><stop offset="1" stop-color="#131010"/></linearGradient>
<linearGradient id="gFade" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2a2420" stop-opacity=".9"/><stop offset="1" stop-color="#5c524a" stop-opacity=".3"/></linearGradient>
<linearGradient id="gLens" x1="0" y1="0" x2=".4" y2="1"><stop offset="0" stop-color="#4a4a52"/><stop offset=".5" stop-color="#1c1b1f"/><stop offset="1" stop-color="#2c2b33"/></linearGradient>
<linearGradient id="gTeeB" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#433e3a"/><stop offset=".5" stop-color="#262321"/><stop offset="1" stop-color="#171514"/></linearGradient>
<linearGradient id="gDenim" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#6787AC"/><stop offset=".3" stop-color="#4E6F95"/><stop offset=".5" stop-color="#3E5C80"/><stop offset=".72" stop-color="#4E6F95"/><stop offset="1" stop-color="#40608A"/></linearGradient>
<linearGradient id="gCap" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#E4D3B6"/><stop offset="1" stop-color="#BFA783"/></linearGradient>
<linearGradient id="gBill" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#CDB693"/><stop offset="1" stop-color="#A68F6C"/></linearGradient>
<linearGradient id="gShoe" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFFFFF"/><stop offset="1" stop-color="#E2DBCF"/></linearGradient>
<linearGradient id="gSilver" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#F4F5F7"/><stop offset=".5" stop-color="#B8BCC2"/><stop offset="1" stop-color="#E2E4E7"/></linearGradient>
`;

export const GuaDefs: React.FC = () => (
  <svg
    width={0}
    height={0}
    style={{ position: "absolute" }}
    aria-hidden
    dangerouslySetInnerHTML={{ __html: `<defs>${DEFS}</defs>` }}
  />
);
