// Root terpisah buat film horizontal Babak 1 (biar Root.tsx asli nggak diubah).
import React from "react";
import { Composition } from "remotion";
import { Ep01v2 as Ep01H, EP01V2_FRAMES } from "./Ep01H";

export const RootFilm: React.FC = () => (
  <>
    <Composition id="H-Ep01" component={Ep01H} durationInFrames={EP01V2_FRAMES} fps={30} width={1920} height={1080} defaultProps={{ musik: false }} />
  </>
);
