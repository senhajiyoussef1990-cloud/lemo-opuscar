"""Voice post-processing: raw/<id>.wav (edge-tts) → voices/<id>.wav (48 kHz, per character) + voices/dur.json + voices/lips.json
PAPY: light saturation + a 180 Hz bump (gravel); MALIK: a presence boost. Lip sync = RMS (open) and spectral centroid (wide) per 1/24 s.
Technique from the style's demo voice.py, without librosa."""
import json, os, subprocess, numpy as np, soundfile as sf
from scipy.signal import resample_poly, lfilter, stft
HERE = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'); SR = 48000
L = json.load(open(os.path.join(HERE, 'lines.json'), encoding='utf-8'))
os.makedirs(os.path.join(HERE, 'voices'), exist_ok=True)
def peq(x, f, gain_db, q=1.0):
    A = 10 ** (gain_db / 40); w = 2 * np.pi * f / SR; al = np.sin(w) / (2 * q)
    b = [1 + al * A, -2 * np.cos(w), 1 - al * A]; a = [1 + al / A, -2 * np.cos(w), 1 - al / A]
    return lfilter(np.array(b) / a[0], np.array(a) / a[0], x)
# The new Eloise is also duller than the old one: averaged over 73 old and 52 new Malik lines, it has ~5 dB too much at 160–400 Hz
# and ~4.5 dB too little at 1–2.5 kHz. This third-octave curve (old minus new) brings the timbre back to the old episodes.
EQ_F = [63, 80, 100, 125, 160, 200, 250, 315, 400, 500, 630, 800, 1000, 1250, 1600, 2000, 2500, 3150, 4000, 5000, 6300, 8000, 10000, 12500, 16000, 20000]
EQ_G = [-2.4, -6.1, -4.6, -3.0, -2.6, -5.7, -7.6, -4.7, -0.8, -0.1, 1.1, 0.2, 3.3, 4.0, 6.1, 4.4, 2.4, -2.5, 3.2, 0.8, 0.3, 2.2, 3.5, 1.7, 1.4, 1.0]
def timbre(path):
    from scipy.signal import firwin2, fftconvolve
    y, sr = sf.read(path); fr = np.linspace(0, 1, 512); hz = fr * sr / 2
    g = 10 ** (np.interp(np.log(np.maximum(hz, 20)), np.log(EQ_F), EQ_G) / 20); g[0] = g[1]
    z = fftconvolve(y, firwin2(2047, fr, g), 'same'); z *= np.abs(y).max() / max(1e-9, np.abs(z).max())
    sf.write(path, z, sr); return path
def malik_fix(src):
    """Since late November 2026 Microsoft's Eloise voice comes back lower, darker and a little faster than in the earlier
    episodes (same text, same settings: ~214 Hz instead of ~293 Hz). Measured on the 11 lines of « Les lunettes »: pitch x1.35
    and tempo x0.94, timbre left as it is (shifting it or brightening the top made him too shrill). If Malik's raw voice is low, bring it back to that; old raws are left alone."""
    y, sr = sf.read(src); y = y.mean(1) if y.ndim > 1 else y
    fr = int(.04 * sr); f = []
    for i in range(0, len(y) - fr, fr):
        x = y[i:i + fr]
        if np.sqrt((x ** 2).mean()) < .03 * np.abs(y).max(): continue
        c = np.correlate(x, x, 'full')[fr - 1:]; lo, hi = int(sr / 500), int(sr / 150); k = lo + np.argmax(c[lo:hi])
        if c[k] > .3 * c[0]: f.append(sr / k)
    if not f or np.median(f) > 255: return src
    P, T = min(1.45, 293 / np.median(f)), .94; out = src[:-4] + '.malik.wav'   # no formant shift, no EQ: the author found those too shrill
    for af in [f'rubberband=pitch={P:.4f}:tempo={T}:formant=preserved:pitchq=quality',
               f'asetrate={int(sr * P)},aresample={sr},atempo={T / P:.4f}']:   # fallback if ffmpeg has no rubberband   # fallback if ffmpeg has no rubberband
        if subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', src, '-af', af, out]).returncode == 0: return timbre(out)
    return src
dur, lips = {}, {}
for l in L:
    src = os.path.join(HERE, 'raw', l['id'] + '.wav')
    if l['who'] == 'MALIK': src = malik_fix(src)
    y, sr = sf.read(src)
    if y.ndim > 1: y = y.mean(1)
    y = resample_poly(y, SR, sr)
    a = np.abs(y) > .01 * np.abs(y).max(); i0, i1 = np.argmax(a), len(y) - np.argmax(a[::-1])   # trim silence, keep 40 ms
    y = y[max(0, i0 - 1900): i1 + 1900]
    y = y / (np.abs(y).max() + 1e-9) * .9
    # shorten the pauses inside a line (after a full stop, an ellipsis): any silence longer than 0.32 s becomes 0.3 s
    hop_ = int(.01 * SR); fr = np.array([np.sqrt(np.mean(y[i:i + hop_] ** 2)) for i in range(0, len(y), hop_)]); quiet = fr < .02 * fr.max()
    keep = np.ones(len(y), bool); i = 0
    while i < len(quiet):
        if quiet[i]:
            j = i
            while j < len(quiet) and quiet[j]: j += 1
            if i > 5 and j < len(quiet) - 5 and (j - i) * hop_ > .32 * SR:
                a = i * hop_ + int(.15 * SR); b = j * hop_ - int(.15 * SR); keep[a:b] = False
            i = j
        else: i += 1
    y = y[keep]
    if l['who'] == 'PAPY':
        y = peq(y, 160, 1.5, .8)   # natural voice: no saturation, no pitch shift, just a little warmth
    else: y = peq(y, 3200, 2.0, .9)
    y = y / (np.abs(y).max() + 1e-9) * .9
    sf.write(os.path.join(HERE, 'voices', l['id'] + '.wav'), y.astype(np.float32), SR)
    dur[l['id']] = round(len(y) / SR, 3)
    hop = SR // 24
    f, _, Z = stft(y, SR, nperseg=2400, noverlap=2400 - hop, nfft=4096, boundary='even', padded=True)
    S = np.abs(Z); rms = np.sqrt((S ** 2).mean(0)); p = np.percentile(rms, 95) + 1e-9
    cen = (S * f[:, None]).sum(0) / (S.sum(0) + 1e-9)
    lips[l['id']] = {'o': [round(float(np.clip((r / p - .1) / .8, 0, 1)), 2) for r in rms], 'b': [round(float(np.clip((c - 1200) / 2600, 0, 1)), 2) for c in cen]}
json.dump(dur, open(os.path.join(HERE, 'voices/dur.json'), 'w'), indent=0)
json.dump(lips, open(os.path.join(HERE, 'voices/lips.json'), 'w'))
print(len(dur), 'lines,', round(sum(dur.values()), 1), 's of voice')
