"""Synth efek suara + musik original buat SULUNG Ep 1 (cuma numpy, tanpa sampel orang lain).
Usage: python -I synth_ep01.py <out_dir>
"""
import sys, os, wave
import numpy as np

SR = 44100
rng = np.random.default_rng(7)
OUT = sys.argv[1]
os.makedirs(OUT, exist_ok=True)


def t(sec):
    return np.arange(int(SR * sec)) / SR


def save(name, x, gain_db=-1.0):
    x = np.asarray(x, dtype=np.float64)
    if x.ndim == 1:
        x = np.stack([x, x], 1)
    peak = np.max(np.abs(x)) or 1.0
    x = x / peak * (10 ** (gain_db / 20))
    pcm = (np.clip(x, -1, 1) * 32767).astype("<i2")
    with wave.open(os.path.join(OUT, name), "wb") as w:
        w.setnchannels(2)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes(pcm.tobytes())
    print("ok", name, f"{len(x)/SR:.2f}s")


def fft_filter(x, lo=None, hi=None, tilt=0.0):
    """Bandpass lembut di domain frekuensi. tilt = dB per oktaf (negatif = lebih gelap)."""
    n = len(x)
    X = np.fft.rfft(x)
    f = np.fft.rfftfreq(n, 1 / SR) + 1e-9
    g = np.ones_like(f)
    if lo:
        g *= 1 / np.sqrt(1 + (lo / f) ** 4)
    if hi:
        g *= 1 / np.sqrt(1 + (f / hi) ** 4)
    if tilt:
        g *= (f / 1000) ** (tilt / 6.02)
    return np.fft.irfft(X * g, n)


def reverb(x, sec=1.2, mix=0.25, bright=6000, seed=1):
    r = np.random.default_rng(seed)
    n = int(SR * sec)
    ir = r.standard_normal(n) * np.exp(-np.arange(n) / (SR * sec / 6.5))
    ir = fft_filter(ir, lo=200, hi=bright)
    ir /= np.sqrt(np.sum(ir ** 2))
    L = len(x) + n
    y = np.fft.irfft(np.fft.rfft(x, L) * np.fft.rfft(ir, L), L)
    dry = np.concatenate([x, np.zeros(n)])
    return dry * (1 - mix) + y * mix * 3


def env_adsr(n, a=0.005, d=0.1, s=0.0, r=0.05):
    e = np.zeros(n)
    A, D, R = int(a * SR), int(d * SR), int(r * SR)
    A = max(A, 1)
    e[:A] = np.linspace(0, 1, A)
    e[A:A + D] = np.linspace(1, s, len(e[A:A + D]))
    e[A + D:] = s
    if R and s > 0:
        e[-R:] *= np.linspace(1, 0, R)
    return e


# ---------------------------------------------------------------- PENSIL (ciri khas channel)
def pencil(sec=0.55, rate=22, seed=0, slow_end=False):
    r = np.random.default_rng(seed)
    n = int(SR * sec)
    noise = r.standard_normal(n)
    # tekstur kertas: noise disaring jadi "srek" kering 2-7 kHz + sedikit body
    body = fft_filter(noise, lo=1800, hi=7500) + 0.35 * fft_filter(noise, lo=300, hi=1200)
    # goresan: amplitudo naik turun tiap tarikan, ritmenya agak acak biar kayak tangan
    tt = np.arange(n) / SR
    if slow_end:
        inst = rate * np.linspace(1, 0.25, n)
    else:
        inst = rate * (1 + 0.25 * np.sin(2 * np.pi * 1.3 * tt + r.random() * 6))
    phase = np.cumsum(inst) / SR
    strokes = np.clip(np.sin(2 * np.pi * phase), 0, None) ** 1.6
    grit = 0.6 + 0.4 * np.abs(fft_filter(r.standard_normal(n), hi=60))
    env = np.minimum(1, tt / 0.03) * np.minimum(1, (sec - tt) / 0.08)
    if slow_end:
        env *= np.linspace(1, 0.15, n)
    return body * strokes * grit * env


save("pensil.wav", pencil(0.55, 20, 1), -6)
save("pensil-panjang.wav", pencil(1.25, 18, 2), -5)
save("pensil-akhir.wav", pencil(1.8, 16, 3, slow_end=True), -5)
# omelan Mama versi coretan: cepat, panik, naik turun
sc = np.concatenate([pencil(0.45, 38, s) * (0.7 + 0.3 * (s % 2)) for s in range(10, 16)])
save("coretan-omelan.wav", sc, -4)


# ---------------------------------------------------------------- POP (label muncul)
def pop(f0=950, f1=260, sec=0.12):
    tt = t(sec)
    f = f1 + (f0 - f1) * np.exp(-tt / 0.018)
    ph = 2 * np.pi * np.cumsum(f) / SR
    click = np.exp(-tt / 0.002) * rng.standard_normal(len(tt)) * 0.3
    return (np.sin(ph) * np.exp(-tt / 0.035) + click)


save("pop.wav", reverb(pop(), 0.35, 0.12), -4)
save("pop-tinggi.wav", reverb(pop(1300, 420), 0.35, 0.12), -5)


# ---------------------------------------------------------------- RECORD SCRATCH (gaya meme "tunggu dulu")
def record_scratch():
    sec = 0.62
    tt = t(sec)
    # piringan ditarik maju-mundur: kecepatan berubah tajam
    speed = np.interp(tt, [0, 0.12, 0.2, 0.34, 0.42, 0.62], [1.0, 2.6, -1.8, 2.2, 0.2, 0.0])
    pos = np.cumsum(speed) / SR
    # sumber: noise + nada lagu ber-harmonik, dibaca dengan posisi yang ditarik
    src_len = 3 * SR
    src_t = np.arange(src_len) / SR
    src = (0.6 * np.sin(2 * np.pi * 220 * src_t) + 0.3 * np.sin(2 * np.pi * 440 * src_t)
           + 0.4 * np.sign(np.sin(2 * np.pi * 110 * src_t)) * 0.5 + 0.8 * rng.standard_normal(src_len))
    src = fft_filter(src, lo=250, hi=5000)
    idx = np.clip(((pos - pos.min()) * SR * 1.0 + SR).astype(int), 0, src_len - 1)
    y = src[idx] * (np.abs(speed) ** 0.7)
    y += 0.35 * fft_filter(rng.standard_normal(len(tt)), lo=2500, hi=9000) * np.abs(np.gradient(speed)) * 40
    y *= np.minimum(1, (sec - tt) / 0.05)
    return y


save("record-scratch.wav", reverb(record_scratch(), 0.4, 0.1), -3)


# ---------------------------------------------------------------- BOOM (gaya meme dramatis, buat "Termasuk gua.")
def boom():
    sec = 2.2
    tt = t(sec)
    f = 46 + 70 * np.exp(-tt / 0.06)
    ph = 2 * np.pi * np.cumsum(f) / SR
    sub = np.sin(ph) * np.exp(-tt / 0.55)
    harm = 0.45 * np.sin(2 * ph) * np.exp(-tt / 0.25)
    hit = fft_filter(rng.standard_normal(len(tt)), lo=60, hi=900) * np.exp(-tt / 0.04) * 0.8
    y = np.tanh(2.2 * (sub + harm + hit))
    return reverb(y, 1.8, 0.35, bright=1800, seed=4)


save("boom.wav", boom(), -1)


# ---------------------------------------------------------------- BONK (gelas jatuh, kartun)
def bonk():
    sec = 0.7
    tt = t(sec)
    y = np.zeros(len(tt))
    for f0, dec, amp in [(520, 0.09, 1.0), (1180, 0.05, 0.5), (1960, 0.03, 0.3)]:
        f = f0 * (1 - 0.18 * (1 - np.exp(-tt / 0.08)))
        y += amp * np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-tt / dec)
    y += 0.6 * fft_filter(rng.standard_normal(len(tt)), lo=1500, hi=8000) * np.exp(-tt / 0.006)
    # pantulan kecil kedua
    d = int(0.16 * SR)
    y[d:] += 0.35 * y[:-d]
    return reverb(y, 0.5, 0.15)


save("bonk.wav", bonk(), -3)


# ---------------------------------------------------------------- WHOOSH (transisi)
def whoosh(sec=0.6):
    n = int(SR * sec)
    tt = np.arange(n) / SR
    noise = rng.standard_normal(n)
    out = np.zeros(n)
    # sapuan band dibikin dari beberapa potongan
    seg = 12
    for i in range(seg):
        a, b = i * n // seg, (i + 1) * n // seg
        c = 400 * (1 + 6 * np.sin(np.pi * (i + 0.5) / seg))
        out[a:b] = fft_filter(noise, lo=c * 0.6, hi=c * 1.8)[a:b]
    env = np.sin(np.pi * tt / sec) ** 2
    return out * env


save("whoosh.wav", reverb(whoosh(), 0.6, 0.2), -6)


# ---------------------------------------------------------------- DING (bel kecil)
def ding(f0=1568):
    sec = 1.4
    tt = t(sec)
    y = sum(a * np.sin(2 * np.pi * f0 * m * tt) * np.exp(-tt / d)
            for m, a, d in [(1, 1, 0.5), (2.76, 0.4, 0.25), (5.4, 0.2, 0.12), (8.9, 0.08, 0.06)])
    return reverb(y * np.minimum(1, tt / 0.002), 1.2, 0.25)


save("ding.wav", ding(), -8)


# ---------------------------------------------------------------- PIANO
def piano_note(f0, sec=3.5, vel=1.0):
    tt = t(sec)
    y = np.zeros(len(tt))
    for k in range(1, 9):
        fk = f0 * k * np.sqrt(1 + 0.0004 * k * k)  # sedikit inharmonis kayak senar asli
        y += (vel ** (0.5 + k * 0.15)) / k ** 1.1 * np.sin(2 * np.pi * fk * tt + rng.random()) * np.exp(-tt * (0.6 + 0.35 * k))
    hammer = fft_filter(rng.standard_normal(len(tt)), lo=800, hi=4000) * np.exp(-tt / 0.004) * 0.15
    return (y + hammer) * np.minimum(1, tt / 0.003)


save("piano-satu-nada.wav", reverb(piano_note(261.63, 4.0, 0.7), 2.2, 0.32), -6)


# ---------------------------------------------------------------- MUSIK: ukulele hangat (Karplus-Strong)
def ks_pluck(f0, sec, bright=0.5, seed=0):
    r = np.random.default_rng(seed)
    n = int(SR * sec)
    p = int(SR / f0)
    buf = r.uniform(-1, 1, p)
    buf = fft_filter(np.tile(buf, 4), hi=2000 + 6000 * bright)[:p]
    out = np.empty(n)
    # rata-rata dua sampel per periode (versi vektor per blok)
    i = 0
    damp = 0.996
    while i < n:
        m = min(p, n - i)
        out[i:i + m] = buf[:m]
        nb = damp * 0.5 * (buf + np.roll(buf, -1))
        buf = nb
        i += p
    tt = np.arange(n) / SR
    return out * np.minimum(1, tt / 0.002)


NOTE = {"C4": 261.63, "D4": 293.66, "E4": 329.63, "F4": 349.23, "G4": 392.0, "A4": 440.0,
        "B3": 246.94, "A3": 220.0, "G3": 196.0, "C5": 523.25, "E5": 659.25, "D5": 587.33,
        "C3": 130.81, "G2": 98.0, "A2": 110.0, "F2": 87.31, "E3": 164.81, "F3": 174.61}
# ukulele: G4 C4 E4 A4 (re-entrant), bentuk akor sederhana
CHORDS = {
    "C": ["G4", "C4", "E4", "C5"],
    "G": ["G4", "D4", "B3", "D5"],
    "Am": ["A4", "C4", "E4", "A4"],
    "F": ["A4", "C4", "F4", "A4"],
}
BASS = {"C": "C3", "G": "G2", "Am": "A2", "F": "F2"}


def music_bed(bars, bpm=96):
    beat = 60 / bpm
    total = bars * 4 * beat + 3
    n = int(SR * total)
    L = np.zeros(n)
    R = np.zeros(n)
    prog = ["C", "G", "Am", "F"]
    # pola strum: D . D U . U D U
    pattern = [(0, 1, 1.0), (1, 1, 0.8), (1.5, -1, 0.55), (2.5, -1, 0.6), (3, 1, 0.8), (3.5, -1, 0.5)]
    seed = 100
    for b in range(bars):
        ch = prog[b % 4]
        t0 = b * 4 * beat
        for pos, direction, vel in pattern:
            start = t0 + pos * beat
            notes = CHORDS[ch] if direction == 1 else CHORDS[ch][::-1]
            for k, nm in enumerate(notes):
                seed += 1
                s = int((start + k * 0.012) * SR)
                pl = ks_pluck(NOTE[nm], 1.4, bright=0.35 + 0.2 * vel, seed=seed) * vel * 0.22
                e = min(n, s + len(pl))
                pan = 0.4 + 0.2 * (k / 3)
                L[s:e] += pl[:e - s] * (1 - pan) * 2
                R[s:e] += pl[:e - s] * pan * 2
        # bass lembut di ketukan 1 dan 3
        for pos in (0, 2):
            s = int((t0 + pos * beat) * SR)
            tt = np.arange(int(1.4 * SR)) / SR
            f = NOTE[BASS[ch]]
            bs = (np.sin(2 * np.pi * f * tt) + 0.3 * np.sin(4 * np.pi * f * tt)) * np.exp(-tt / 0.5) * 0.35
            e = min(n, s + len(bs))
            L[s:e] += bs[:e - s]
            R[s:e] += bs[:e - s]
        # shaker tipis
        for i8 in range(8):
            s = int((t0 + i8 * beat / 2) * SR)
            tt = np.arange(int(0.09 * SR)) / SR
            sh = fft_filter(rng.standard_normal(len(tt)), lo=5000, hi=11000) * np.exp(-tt / 0.025) * (0.05 if i8 % 2 else 0.03)
            e = min(n, s + len(sh))
            L[s:e] += sh[:e - s]
            R[s:e] += sh[:e - s] * 0.8
    st = np.stack([reverb(L, 1.4, 0.18, seed=8)[:n], reverb(R, 1.4, 0.18, seed=9)[:n]], 1)
    return st


save("musik-hangat.wav", music_bed(8), -9)


# ---------------------------------------------------------------- MUSIK PENUTUP: piano arpeggio pelan
def ending():
    seq = [("C4", 0.0), ("E4", 0.45), ("G4", 0.9), ("C5", 1.35), ("A3", 2.2), ("E4", 2.65), ("A4", 3.1),
           ("F3", 4.0), ("C4", 4.45), ("A4", 4.9), ("G3", 5.8), ("D4", 6.25), ("B3", 6.7)]
    total = 9.5
    y = np.zeros(int(SR * total))
    for nm, at in seq:
        s = int(at * SR)
        nt = piano_note(NOTE[nm], 3.0, 0.55)
        e = min(len(y), s + len(nt))
        y[s:e] += nt[:e - s]
    return reverb(y, 2.4, 0.35, seed=12)


save("musik-penutup.wav", ending(), -9)
