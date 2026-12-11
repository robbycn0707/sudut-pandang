import { Composition, Still } from "remotion";
import { BannerYT, BannerYTCek, BANNER_H, BANNER_W, WatermarkYT, WM } from "./Banner";
import { Ep01, EP01_FPS, EP01_FRAMES } from "./scenes/Ep01";
import { Ep01v2, EP01V2_FPS, EP01V2_FRAMES } from "./scenes/Ep01v2";
import { Ep02, EP02_FPS, EP02_FRAMES } from "./scenes/Ep02";
import { Ep03, EP03_FPS, EP03_FRAMES } from "./scenes/Ep03";
import { Ep04, EP04_FPS, EP04_FRAMES } from "./scenes/Ep04";
import { Ep05, EP05_FPS, EP05_FRAMES } from "./scenes/Ep05";
import { Ep06, EP06_FPS, EP06_FRAMES } from "./scenes/Ep06";
import { Ep07, EP07_FPS, EP07_FRAMES } from "./scenes/Ep07";
import { Ep08, EP08_FPS, EP08_FRAMES } from "./scenes/Ep08";
import { Ep09, EP09_FPS, EP09_FRAMES } from "./scenes/Ep09";
import { Ep10, EP10_FPS, EP10_FRAMES } from "./scenes/Ep10";
import { Ep11, EP11_FPS, EP11_FRAMES } from "./scenes/Ep11";
import { Ep12, EP12_FPS, EP12_FRAMES } from "./scenes/Ep12";
import { Ep13, EP13_FPS, EP13_FRAMES } from "./scenes/Ep13";
import { Jakarta25D } from "./scenes/Jakarta25D";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      {/* SULUNG Part 1: versi dengan musik (Shorts) */}
      <Composition
        id="SULUNG-Ep01-Musik"
        component={Ep01}
        durationInFrames={EP01_FRAMES}
        fps={EP01_FPS}
        width={1080}
        height={1920}
        defaultProps={{ musik: true }}
      />
      {/* SULUNG Part 1: tanpa musik, cuma narasi + efek suara (TikTok/Reels, pasang lagu dari aplikasi) */}
      <Composition
        id="SULUNG-Ep01-TanpaMusik"
        component={Ep01}
        durationInFrames={EP01_FRAMES}
        fps={EP01_FPS}
        width={1080}
        height={1920}
        defaultProps={{ musik: false }}
      />
      {/* SULUNG Part 1 versi 2 (gaya 3D kartun, ikut REFERENSI): versi musik + tanpa musik */}
      <Composition
        id="SULUNG-Ep01v2-Musik"
        component={Ep01v2}
        durationInFrames={EP01V2_FRAMES}
        fps={EP01V2_FPS}
        width={1080}
        height={1920}
        defaultProps={{ musik: true }}
      />
      <Composition
        id="SULUNG-Ep01v2-TanpaMusik"
        component={Ep01v2}
        durationInFrames={EP01V2_FRAMES}
        fps={EP01V2_FPS}
        width={1080}
        height={1920}
        defaultProps={{ musik: false }}
      />
      {/* SULUNG Part 2 (gaya 3D kartun): versi musik + tanpa musik */}
      <Composition
        id="SULUNG-Ep02-Musik"
        component={Ep02}
        durationInFrames={EP02_FRAMES}
        fps={EP02_FPS}
        width={1080}
        height={1920}
        defaultProps={{ musik: true }}
      />
      <Composition
        id="SULUNG-Ep02-TanpaMusik"
        component={Ep02}
        durationInFrames={EP02_FRAMES}
        fps={EP02_FPS}
        width={1080}
        height={1920}
        defaultProps={{ musik: false }}
      />
      {/* SULUNG Part 3 (gaya 3D kartun, pakai tiga/kit): versi musik + tanpa musik */}
      <Composition id="SULUNG-Ep03-Musik" component={Ep03} durationInFrames={EP03_FRAMES} fps={EP03_FPS} width={1080} height={1920} defaultProps={{ musik: true }} />
      <Composition id="SULUNG-Ep03-TanpaMusik" component={Ep03} durationInFrames={EP03_FRAMES} fps={EP03_FPS} width={1080} height={1920} defaultProps={{ musik: false }} />
      <Composition id="SULUNG-Ep04-Musik" component={Ep04} durationInFrames={EP04_FRAMES} fps={EP04_FPS} width={1080} height={1920} defaultProps={{ musik: true }} />
      <Composition id="SULUNG-Ep04-TanpaMusik" component={Ep04} durationInFrames={EP04_FRAMES} fps={EP04_FPS} width={1080} height={1920} defaultProps={{ musik: false }} />
      <Composition id="SULUNG-Ep05-Musik" component={Ep05} durationInFrames={EP05_FRAMES} fps={EP05_FPS} width={1080} height={1920} defaultProps={{ musik: true }} />
      <Composition id="SULUNG-Ep05-TanpaMusik" component={Ep05} durationInFrames={EP05_FRAMES} fps={EP05_FPS} width={1080} height={1920} defaultProps={{ musik: false }} />
      <Composition id="SULUNG-Ep06-Musik" component={Ep06} durationInFrames={EP06_FRAMES} fps={EP06_FPS} width={1080} height={1920} defaultProps={{ musik: true }} />
      <Composition id="SULUNG-Ep06-TanpaMusik" component={Ep06} durationInFrames={EP06_FRAMES} fps={EP06_FPS} width={1080} height={1920} defaultProps={{ musik: false }} />
      <Composition id="SULUNG-Ep07-Musik" component={Ep07} durationInFrames={EP07_FRAMES} fps={EP07_FPS} width={1080} height={1920} defaultProps={{ musik: true }} />
      <Composition id="SULUNG-Ep07-TanpaMusik" component={Ep07} durationInFrames={EP07_FRAMES} fps={EP07_FPS} width={1080} height={1920} defaultProps={{ musik: false }} />
      <Composition id="SULUNG-Ep08-Musik" component={Ep08} durationInFrames={EP08_FRAMES} fps={EP08_FPS} width={1080} height={1920} defaultProps={{ musik: true }} />
      <Composition id="SULUNG-Ep08-TanpaMusik" component={Ep08} durationInFrames={EP08_FRAMES} fps={EP08_FPS} width={1080} height={1920} defaultProps={{ musik: false }} />
      <Composition id="SULUNG-Ep09-Musik" component={Ep09} durationInFrames={EP09_FRAMES} fps={EP09_FPS} width={1080} height={1920} defaultProps={{ musik: true }} />
      <Composition id="SULUNG-Ep09-TanpaMusik" component={Ep09} durationInFrames={EP09_FRAMES} fps={EP09_FPS} width={1080} height={1920} defaultProps={{ musik: false }} />
      <Composition id="SULUNG-Ep10-Musik" component={Ep10} durationInFrames={EP10_FRAMES} fps={EP10_FPS} width={1080} height={1920} defaultProps={{ musik: true }} />
      <Composition id="SULUNG-Ep10-TanpaMusik" component={Ep10} durationInFrames={EP10_FRAMES} fps={EP10_FPS} width={1080} height={1920} defaultProps={{ musik: false }} />
      <Composition id="SULUNG-Ep11-Musik" component={Ep11} durationInFrames={EP11_FRAMES} fps={EP11_FPS} width={1080} height={1920} defaultProps={{ musik: true }} />
      <Composition id="SULUNG-Ep11-TanpaMusik" component={Ep11} durationInFrames={EP11_FRAMES} fps={EP11_FPS} width={1080} height={1920} defaultProps={{ musik: false }} />
      <Composition id="SULUNG-Ep12-Musik" component={Ep12} durationInFrames={EP12_FRAMES} fps={EP12_FPS} width={1080} height={1920} defaultProps={{ musik: true }} />
      <Composition id="SULUNG-Ep12-TanpaMusik" component={Ep12} durationInFrames={EP12_FRAMES} fps={EP12_FPS} width={1080} height={1920} defaultProps={{ musik: false }} />
      <Composition id="SULUNG-Ep13-Musik" component={Ep13} durationInFrames={EP13_FRAMES} fps={EP13_FPS} width={1080} height={1920} defaultProps={{ musik: true }} />
      <Composition id="SULUNG-Ep13-TanpaMusik" component={Ep13} durationInFrames={EP13_FRAMES} fps={EP13_FPS} width={1080} height={1920} defaultProps={{ musik: false }} />
      {/* Banner channel YouTube (2560x1440) + versi cek area aman */}
      <Still id="Banner-YT" component={BannerYT} width={BANNER_W} height={BANNER_H} />
      <Still id="Banner-YT-Cek" component={BannerYTCek} width={BANNER_W} height={BANNER_H} />
      {/* Watermark YouTube (persegi, latar transparan) */}
      <Still id="Watermark-YT" component={WatermarkYT} width={WM} height={WM} />
      {/* Scene contoh 2.5D: diorama kertas Jakarta, 8 detik */}
      <Composition
        id="Jakarta25D"
        component={Jakarta25D}
        durationInFrames={240}
        fps={30}
        width={1080}
        height={1920}
      />
    </>
  );
};
