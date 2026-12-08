"""Synth efek suara + musik original buat SULUNG Ep 4 (cuma numpy, tanpa sampel orang lain).
Usage: python -I synth_ep04.py <out_dir>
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


def env_exp(n, tau):
    return np.exp(-np.arange(n) / (SR * tau))


# ---------------------------------------------------------------- LAS: desis + kretek percikan
def las(sec=4.0, seed=1):
    r = np.random.default_rng(seed)
    n = int(SR * sec)
    hiss = fft_filter(r.standard_normal(n), lo=2500, hi=11000) * 0.5
    buzz = np.sign(np.sin(2 * np.pi * 100 * t(sec))) * 0.04
    crk = np.zeros(n)
    for _ in range(int(sec * 140)):
        p = r.integers(0, n - 2000)
        L = r.integers(80, 900)
        crk[p:p + L] += r.standard_normal(L) * env_exp(L, 0.002) * r.uniform(0.3, 1.2)
    crk = fft_filter(crk, lo=1500, hi=12000)
    # nyala-mati kayak dilas pendek-pendek
    tt = t(sec)
    gate = np.clip(0.55 + 0.45 * np.sin(2 * np.pi * 0.9 * tt + np.sin(tt * 3)), 0, 1)
    x = (hiss + crk + buzz) * gate
    x *= np.minimum(1, tt / 0.08) * np.minimum(1, (sec - tt) / 0.4)
    return x


def cetik(seed=3):
    r = np.random.default_rng(seed)
    n = int(SR * 0.6)
    x = fft_filter(r.standard_normal(n), lo=3000, hi=12000) * env_exp(n, 0.05)
    x[:300] += r.standard_normal(300) * 2
    return reverb(x, 0.6, 0.2)


def gerinda(sec=1.7, seed=2):
    r = np.random.default_rng(seed)
    tt = t(sec)
    f0 = 2900 + 250 * np.sin(2 * np.pi * 1.3 * tt)
    ph = 2 * np.pi * np.cumsum(f0) / SR
    whine = 0.25 * np.sin(ph) + 0.12 * np.sin(2 * ph) + 0.06 * np.sin(3.01 * ph)
    grit = fft_filter(r.standard_normal(len(tt)), lo=1800, hi=9000) * 0.7
    grit *= 0.6 + 0.4 * np.abs(np.sin(2 * np.pi * 7 * tt))
    x = whine + grit
    x *= np.minimum(1, tt / 0.12) * np.minimum(1, (sec - tt) / 0.3)
    return x


def palu(seed=4):
    sec = 1.6
    tt = t(sec)
    x = np.zeros_like(tt)
    for f, a, tau in [(820, 1, 0.5), (1960, 0.6, 0.35), (3270, 0.4, 0.22), (4810, 0.25, 0.15), (230, 0.5, 0.12)]:
        x += a * np.sin(2 * np.pi * f * tt) * np.exp(-tt / tau)
    r = np.random.default_rng(seed)
    hit = r.standard_normal(1500) * env_exp(1500, 0.004)
    x[:1500] += fft_filter(hit, lo=500, hi=8000) * 3
    return reverb(x, 0.9, 0.22)


def tetes():
    sec = 0.7
    tt = t(sec)
    f = 1400 * np.exp(-tt * 9) + 500
    x = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-tt / 0.06)
    return reverb(x, 0.8, 0.35)


def desis(sec=1.6, seed=5):
    r = np.random.default_rng(seed)
    tt = t(sec)
    x = fft_filter(r.standard_normal(len(tt)), lo=4000, hi=10000)
    return x * np.minimum(1, tt / 0.15) * np.minimum(1, (sec - tt) / 0.5)


def rolling(sec=1.6, seed=6):
    """pintu besi gulung dinaikin: gemeretak berirama + gemuruh"""
    r = np.random.default_rng(seed)
    n = int(SR * sec)
    tt = t(sec)
    x = fft_filter(r.standard_normal(n), lo=150, hi=900) * 0.5
    rate = 14
    for k in range(int(sec * rate)):
        p = int(k / rate * SR + r.integers(0, 400))
        L = 2500
        if p + L < n:
            ring = np.sin(2 * np.pi * r.uniform(600, 1100) * np.arange(L) / SR) * env_exp(L, 0.012)
            x[p:p + L] += ring * 0.6 + r.standard_normal(L) * env_exp(L, 0.003) * 0.5
    x *= np.minimum(1, tt / 0.1) * np.minimum(1, (sec - tt) / 0.25)
    return reverb(x, 0.8, 0.25)


def kresek(sec=1.2, seed=7):
    r = np.random.default_rng(seed)
    n = int(SR * sec)
    x = np.zeros(n)
    for _ in range(int(sec * 70)):
        p = r.integers(0, n - 3000)
        L = r.integers(300, 3000)
        x[p:p + L] += r.standard_normal(L) * env_exp(L, r.uniform(0.004, 0.02)) * r.uniform(0.2, 1)
    return fft_filter(x, lo=1200, hi=12000)


def kota(sec=8.0, seed=8):
    r = np.random.default_rng(seed)
    n = int(SR * sec)
    tt = t(sec)
    brown = np.cumsum(r.standard_normal(n))
    brown = fft_filter(brown - np.mean(brown), lo=40, hi=500)
    brown /= np.max(np.abs(brown))
    hum = 0.3 * fft_filter(r.standard_normal(n), lo=300, hi=2000) * (0.6 + 0.4 * np.sin(2 * np.pi * 0.13 * tt))
    # motor lewat jauh
    lewat = np.exp(-((tt - 3.5) / 1.2) ** 2) * fft_filter(r.standard_normal(n), lo=120, hi=1500) * 0.6
    x = brown + hum + lewat
    return x * np.minimum(1, tt / 1.0) * np.minimum(1, (sec - tt) / 1.0)


def piano(f0, sec=3.5):
    tt = t(sec)
    x = np.zeros_like(tt)
    for k, a in enumerate([1, 0.55, 0.3, 0.18, 0.1, 0.06]):
        fk = f0 * (k + 1) * (1 + 0.0004 * (k + 1) ** 2)
        x += a * np.sin(2 * np.pi * fk * tt) * np.exp(-tt / (1.4 / (1 + k * 0.6)))
    x *= np.minimum(1, tt / 0.004)
    return reverb(x, 2.2, 0.35, bright=5000)


save("las.wav", las())
save("las-pendek.wav", las(1.6, seed=11))
save("cetik.wav", cetik())
save("gerinda.wav", gerinda())
save("palu.wav", palu())
save("tetes.wav", tetes())
save("desis.wav", desis())
save("rolling.wav", rolling())
save("kresek.wav", kresek())
save("kota.wav", kota())
for name, f in [("piano1.wav", 440.0), ("piano2.wav", 554.37), ("piano3.wav", 659.25), ("piano4.wav", 880.0)]:
    save(name, piano(f))
