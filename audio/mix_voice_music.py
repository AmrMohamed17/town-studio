# Voice + light background music only (no sound effects; user decision 2026-12-01).
# usage: python audio/mix_voice_music.py [music.wav] -> audio/mix_raw.wav ; then audio/norm.sh audio/mix_raw.wav public/<out>.wav
# The music sits about 18 dB under the voice and dips 4 dB more while someone speaks.
import sys, json, numpy as np, soundfile as sf
from scipy.signal import resample_poly
SR = 48000; TL = json.load(open('timeline.json')); N = int(TL['duration'] * SR)
vo, sr = sf.read('audio/vo.wav'); vo = vo.mean(1) if vo.ndim > 1 else vo
if sr != SR: vo = resample_poly(vo, SR, sr)
vo = np.pad(vo, (0, max(0, N - len(vo))))[:N]
def eq(x, pts):  # zero-phase EQ, the curve tuned for ElevenLabs 'Chris' in audio/mix_ep02.py
    X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR); P = np.array(pts, float); return np.fft.irfft(X * 10 ** (np.interp(np.log10(np.maximum(f, 1)), np.log10(P[:, 0]), P[:, 1]) / 20), n=len(x))
vo = eq(vo, [(40, -36), (80, -18), (120, -6), (200, -3.5), (300, -2.5), (500, -1), (900, 0), (1800, 1), (3500, 1), (5000, 1), (7000, 0), (9000, 1), (14000, 2)])
mu, sr2 = sf.read(sys.argv[1] if len(sys.argv) > 1 else 'audio/music_ep02b.wav'); mu = mu if mu.ndim > 1 else np.stack([mu, mu], 1)
mu = np.pad(mu, ((0, max(0, N - len(mu))), (0, 0)))[:N]
rms = lambda x: np.sqrt(np.mean(x ** 2)) + 1e-12
speech = np.abs(vo) > .02
mu *= (rms(vo[speech]) / rms(mu.mean(1)[mu.mean(1) != 0])) * 10 ** (-18 / 20)
env = np.convolve(np.abs(vo), np.ones(int(.05 * SR)) / int(.05 * SR), 'same'); act = np.clip((env - .005) / .02, 0, 1)
act = np.convolve(act, np.ones(int(.25 * SR)) / int(.25 * SR), 'same')
out = np.stack([vo, vo], 1) + mu * (1 - .37 * act)[:, None]
fade = int(.4 * SR); out[-fade:] *= np.linspace(1, 0, fade)[:, None]
out /= np.abs(out).max() / .9; sf.write('audio/mix_raw.wav', out.astype(np.float32), SR, subtype='FLOAT'); print('mix', round(N / SR, 2), 's')
