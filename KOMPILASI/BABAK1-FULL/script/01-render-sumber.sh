#!/bin/bash
# Render ulang Part 1-7 dari sumber Remotion (VIDEO/), tanpa ngubah file apa pun di VIDEO/.
# Hasil: kerja/epNN-video.mp4 (versi tanpa musik), kerja/epNN-musik.wav, kerja/epNN-tanpa.wav
set -e
cd "$(dirname "$0")/../../../VIDEO"
K="../KOMPILASI/BABAK1-FULL/kerja"
for n in 01 02 03 04 05 06 07; do
  id="SULUNG-Ep$n"; [ "$n" = "01" ] && id="SULUNG-Ep01v2"
  [ -f "$K/ep$n-tanpa.wav" ] || npx remotion render "$id-TanpaMusik" "$K/ep$n-tanpa.wav" --codec=wav --log=error
  [ -f "$K/ep$n-musik.wav" ] || npx remotion render "$id-Musik" "$K/ep$n-musik.wav" --codec=wav --log=error
  [ -f "$K/ep$n-video.mp4" ] || npx remotion render "$id-TanpaMusik" "$K/ep$n-video.mp4" --gl=angle --crf=14 --log=error
  echo "selesai ep$n $(date +%T)"
done
