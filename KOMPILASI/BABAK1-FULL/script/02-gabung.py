# Gabung Part 1-7 jadi satu film horizontal "SULUNG - RUMAH (Full)".
# Input : kerja/epNN-video.mp4, kerja/epNN-musik.wav, kerja/epNN-tanpa.wav (hasil 01-render-sumber.sh)
# Output: SULUNG-BABAK1-RUMAH-FULL.mp4 + kerja/timeline.json
# Nggak ada file di luar KOMPILASI/BABAK1-FULL yang ditulis.
import json, os, subprocess, sys
import numpy as np

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
K = os.path.join(ROOT, "kerja")
VIDEO = os.path.abspath(os.path.join(ROOT, "..", "..", "VIDEO"))
OUT = os.path.join(ROOT, "SULUNG-BABAK1-RUMAH-FULL.mp4")
SR, FPS = 48000, 30
P = 1.0          # jeda napas: frame pertama hook ditahan sebelum tiap Part
X = 0.5          # crossfade antar klip
KARTU_BUKA, KARTU_TUTUP = 3.0, 4.5
FONT = "C\\:/Windows/Fonts/seguibl.ttf"

# keep = potongan waktu video asli (detik). Ujung potongan terakhir = akhir audio.
# beku = kalau ada, gambar berhenti di detik ini & ditahan sampai akhir audio (biar adegan loop nggak kelihatan).
# ekor = berapa detik musik asli diterusin (fade out) setelah potongan terakhir, nutupin crossfade.
EPS = [
    dict(n="01", bab="Lima cowok, satu rumah", keep=[(0, 4.95), (5.95, 41.72)], beku=None, ekor=1.5),
    dict(n="02", bab="Ngecat rumah menjelang Lebaran", keep=[(0, 5.75), (6.75, 44.65)], beku=None, ekor=0),
    dict(n="03", bab="Kenalan sama empat adik gua", keep=[(0, 2.07), (3.07, 46.75)], beku=None, ekor=1.5),
    dict(n="04", bab="Ayah dan bengkel las", keep=[(0, 4.9), (5.9, 55.25)], beku=54.6, ekor=1.5),
    dict(n="05", bab="Mama dan jam sepuluh malam", keep=[(0, 6.0), (7.0, 56.7)], beku=56.25, ekor=1.5),
    dict(n="06", bab="Ngalah duluan", keep=[(0, 5.45), (6.45, 40.6)], beku=40.05, ekor=1.5),
    dict(n="07", bab="Anak pertama juga anak", keep=[(0, 4.05), (5.05, 17.2), (19.3, 33.3)], beku=33.05, ekor=X + KARTU_TUTUP),
]

fr = lambda t: int(t * FPS + 0.5)            # detik -> frame (pembulatan biasa, bukan ke genap)
tf = lambda t: fr(t) / FPS                   # dibulatin ke frame
sm = lambda t: int(round(t * SR))            # detik -> sampel


def run(cmd):
    print(">>", " ".join(cmd)[:220], flush=True)
    subprocess.run(cmd, check=True)


def baca(path, mulai=None, durasi=None):
    cmd = ["ffmpeg", "-v", "error"]
    if mulai is not None:
        cmd += ["-ss", str(mulai)]
    cmd += ["-i", path]
    if durasi is not None:
        cmd += ["-t", str(durasi)]
    cmd += ["-f", "f32le", "-ac", "2", "-ar", str(SR), "-"]
    raw = subprocess.run(cmd, check=True, capture_output=True).stdout
    return np.frombuffer(raw, dtype=np.float32).reshape(-1, 2).copy()


def fade(x, masuk=0.0, keluar=0.0):
    n = len(x)
    if masuk > 0:
        m = min(n, sm(masuk)); x[:m] *= np.linspace(0, 1, m)[:, None]
    if keluar > 0:
        m = min(n, sm(keluar)); x[n - m:] *= np.linspace(1, 0, m)[:, None]
    return x


def ambil(a, ranges, tepi=0.012):
    """potong beberapa rentang lalu sambung, tiap sambungan dikasih fade kecil biar nggak klik"""
    out = []
    for i, (s, e) in enumerate(ranges):
        seg = a[sm(s):sm(e)].copy()
        fade(seg, tepi if i > 0 else 0, tepi if i < len(ranges) - 1 else 0)
        out.append(seg)
    return np.concatenate(out)


# ---------------------------------------------------------------- timeline
for ep in EPS:
    ep["keep"] = [(tf(a), tf(b)) for a, b in ep["keep"]]
    ep["isi"] = sum(b - a for a, b in ep["keep"])
    ep["L"] = P + ep["isi"]
klip = [("buka", KARTU_BUKA)] + [(ep["n"], ep["L"]) for ep in EPS] + [("tutup", KARTU_TUTUP)]
mulai, t = [], 0.0
for nama, L in klip:
    mulai.append(t); t += L - X
TOTAL = t + X
for i, ep in enumerate(EPS):
    ep["t0"] = mulai[i + 1]               # klip mulai (termasuk jeda napas)
    ep["isi0"] = mulai[i + 1] + P         # isi Part mulai

# ---------------------------------------------------------------- audio
mix = np.zeros((sm(TOTAL) + SR, 2), np.float32)


def taruh(x, t):
    i = sm(t); mix[i:i + len(x)] += x[: max(0, len(mix) - i)]


# kartu pembuka: satu petikan pelan
pluck = baca(os.path.join(VIDEO, "public", "ep01v2", "sfx", "pluck.wav"))
taruh(pluck * 10 ** ((-40 + 22.4) / 20), 0.45)

apple = baca(os.path.join(VIDEO, "public", "ep02", "sfx", "musik-apple-pie.m4a"))
g = lambda target: 10 ** ((target + 12.5) / 20)   # gain Apple Pie (DB file -12.5), sama kayak kode asli

for ep in EPS:
    tanpa = baca(os.path.join(K, f"ep{ep['n']}-tanpa.wav"))
    musik = baca(os.path.join(K, f"ep{ep['n']}-musik.wav"))
    n = min(len(tanpa), len(musik))
    stem = musik[:n] - tanpa[:n]          # musik doang (render deterministik, sisanya cuma musik)
    suara = fade(ambil(tanpa, ep["keep"]), 0.01, 0.12)
    taruh(suara, ep["isi0"])

    m = ambil(stem, ep["keep"])
    akhir = ep["keep"][-1][1]
    if ep["n"] == "02":
        # Apple Pie terakhir Part 2 dibikin ulang (mulai video 37,8 dtk, file dari detik 20) biar bisa diterusin ke Part 3
        c0 = 37.8 - 2 * 0 - 1.0              # posisi di isi (kartu judul 1 dtk udah dibuang)
        m[sm(c0):] = 0
        dur = ep["isi"] - c0
        x = apple[sm(20):sm(20 + dur)].copy()
        tt = np.arange(len(x)) / SR + 37.8    # waktu video asli
        env = np.interp(tt, [37.8, 37.8 + 20 / FPS, 42.1, 42.6], [0, 1, 1, 0.65])
        x *= (g(-32) * env)[:, None]
        m[sm(c0):sm(c0) + len(x)] += x
        ep["apple_pos_akhir"] = 20 + dur      # posisi file pas Part 2 selesai
    if ep["n"] == "03":
        # Apple Pie Part 3 nggak mulai dari awal: lanjut dari posisi Part 2
        m[: sm(29.0)] = 0
        p2 = EPS[1]
        celah = ep["isi0"] - (p2["isi0"] + p2["isi"])   # waktu dari akhir Part 2 ke awal isi Part 3
        pos0 = p2["apple_pos_akhir"]
        balik = 27.98                          # titik balik di waktu isi Part 3
        dur = celah + balik + 0.25
        x = apple[sm(pos0):sm(pos0 + dur)].copy()
        tt = np.arange(len(x)) / SR
        env = np.interp(tt, [0, celah + 2.0, celah + balik - 0.05, celah + balik + 0.25],
                        [0.65 * g(-32), g(-31), g(-31), 0])
        x *= env[:, None]
        taruh(x, p2["isi0"] + p2["isi"])
    if ep["ekor"] > 0:
        ek = fade(stem[sm(akhir):sm(akhir + ep["ekor"])].copy(), 0, ep["ekor"])
        m = np.concatenate([m, ek])
    taruh(m, ep["isi0"])
    print("audio ep", ep["n"], "ok", flush=True)

mix = mix[: sm(TOTAL)]
mentah = os.path.join(K, "audio-mentah.wav")
subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ac", "2", "-ar", str(SR), "-i", "-", "-c:a", "pcm_f32le", mentah],
               input=mix.astype(np.float32).tobytes(), check=True)

# loudnorm 2 pass ke -14 LUFS
r = subprocess.run(["ffmpeg", "-hide_banner", "-i", mentah, "-af", "loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json", "-f", "null", "-"],
                   capture_output=True, text=True)
s_ = r.stderr[r.stderr.rfind("{"):]; js = json.loads(s_[: s_.find("}") + 1])
audio = os.path.join(K, "audio-final.wav")
run(["ffmpeg", "-v", "error", "-y", "-i", mentah, "-af",
     f"loudnorm=I=-14:TP=-1.5:LRA=11:measured_I={js['input_i']}:measured_TP={js['input_tp']}:measured_LRA={js['input_lra']}:measured_thresh={js['input_thresh']}:offset={js['target_offset']}:linear=true,aresample={SR}",
     "-c:a", "pcm_s16le", audio])

# ---------------------------------------------------------------- video per Part (vertikal -> 1920x1080)
H = ("crop=1080:1540:0:100,split[a][b];"
     "[b]scale=1920:-2,crop=1920:1080,gblur=sigma=40,eq=brightness=-0.10:saturation=0.85[bg];"
     "[a]scale=-2:1080[fg];[bg][fg]overlay=(W-w)/2:0,"
     "drawbox=x=(iw-758)/2-3:y=0:w=3:h=ih:color=black@0.25:t=fill,"
     "drawbox=x=(iw+758)/2:y=0:w=3:h=ih:color=black@0.25:t=fill,setsar=1,fps=30,format=yuv420p")
for ep in EPS:
    dst = os.path.join(K, f"ep{ep['n']}-h.mp4")
    if os.path.exists(dst):
        continue
    keep = list(ep["keep"])
    tahan = 0.0
    if ep["beku"]:
        a, b = keep[-1]; keep[-1] = (a, tf(ep["beku"])); tahan = b - tf(ep["beku"])
    fc, lbl = [], []
    for i, (a, b) in enumerate(keep):
        fc.append(f"[0:v]trim=start_frame={fr(a)}:end_frame={fr(b)},setpts=PTS-STARTPTS[k{i}]"); lbl.append(f"[k{i}]")
    fc.append("".join(lbl) + f"concat=n={len(keep)}:v=1:a=0[c]")
    fc.append(f"[c]tpad=start_mode=clone:start_duration={P}" + (f":stop_mode=clone:stop_duration={tahan:.4f}" if tahan else "") + "[t]")
    fc.append("[t]" + H + "[v]")
    run(["ffmpeg", "-v", "error", "-y", "-i", os.path.join(K, f"ep{ep['n']}-video.mp4"), "-filter_complex", ";".join(fc),
         "-map", "[v]", "-c:v", "libx264", "-crf", "14", "-preset", "medium", "-an", dst])


# ---------------------------------------------------------------- kartu
def kartu(nama, durasi, teks):
    dst = os.path.join(K, f"kartu-{nama}.mp4")
    run(["ffmpeg", "-v", "error", "-y", "-f", "lavfi", "-i", f"color=c=0x1E2B45:s=1920x1080:r=30:d={durasi}",
         "-vf", ",".join(teks) + ",format=yuv420p", "-c:v", "libx264", "-crf", "14", dst])
    return dst


def dt(txt, size, color, y, t0, extra=""):
    return (f"drawtext=fontfile='{FONT}':text='{txt}':fontsize={size}:fontcolor={color}:x=(w-text_w)/2:y={y}"
            f":alpha='min(1,max(0,(t-{t0})/0.5))'{extra}")


buka = kartu("buka", KARTU_BUKA, [dt("SULUNG", 190, "0xF2B544", 330, 0.2),
                                  dt("R U M A H", 70, "white", 590, 0.7),
                                  dt("sudut pandang seorang abang", 34, "0xFFFFFF@0.6", 720, 1.2)])
tutup = kartu("tutup", KARTU_TUTUP, [dt("SULUNG", 110, "0xF2B544", 380, 0.6),
                                     dt("Subscribe biar nggak ketinggalan babak berikutnya.", 54, "white", 560, 1.0)])

# ---------------------------------------------------------------- gabung + xfade
ins = [buka] + [os.path.join(K, f"ep{ep['n']}-h.mp4") for ep in EPS] + [tutup]
fc, prev = [], "[0:v]"
for i in range(1, len(ins)):
    off = mulai[i]
    lab = f"[x{i}]"
    fc.append(f"{prev}[{i}:v]xfade=transition=fade:duration={X}:offset={off:.4f}{lab}")
    prev = lab
cmd = ["ffmpeg", "-v", "error", "-y"]
for p in ins:
    cmd += ["-i", p]
cmd += ["-i", audio, "-filter_complex", ";".join(fc), "-map", prev, "-map", f"{len(ins)}:a",
        "-c:v", "libx264", "-crf", "18", "-preset", "slow", "-profile:v", "high", "-pix_fmt", "yuv420p", "-r", "30",
        "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart", "-shortest", OUT]
run(cmd)

json.dump(dict(total=TOTAL, klip=[dict(nama=n, mulai=m, L=L) for (n, L), m in zip(klip, mulai)],
               eps=[{k: v for k, v in ep.items() if k in ("n", "bab", "keep", "beku", "isi", "t0", "isi0")} for ep in EPS]),
          open(os.path.join(K, "timeline.json"), "w"), indent=1)
print("SELESAI", OUT, f"{TOTAL:.2f} dtk")
