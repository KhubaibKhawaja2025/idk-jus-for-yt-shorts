# Narration with Kokoro (local TTS, voice am_michael).
#   python3 tools/synth.py work/SLUG/lines.json   (a JSON list of strings, one per line of narration)
# Writes work/SLUG/vo_N.wav (silence trimmed) and work/SLUG/vo.json, and prints each line's length and its internal pauses,
# so beats can be timed to phrases. Model files are cached in ~/.cache/kokoro.
import sys, os, json, urllib.request, numpy as np, soundfile as sf
cache = os.path.expanduser('~/.cache/kokoro'); os.makedirs(cache, exist_ok=True)
base = 'https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0/'
for f in ('kokoro-v1.0.onnx', 'voices-v1.0.bin'):
    if not os.path.exists(os.path.join(cache, f)): urllib.request.urlretrieve(base + f, os.path.join(cache, f))
from kokoro_onnx import Kokoro
k = Kokoro(os.path.join(cache, 'kokoro-v1.0.onnx'), os.path.join(cache, 'voices-v1.0.bin'))
src = sys.argv[1]; d = os.path.dirname(src); lines = json.load(open(src)); voice = os.environ.get('VOICE', 'am_michael'); out = []
for i, l in enumerate(lines):
    a, sr = k.create(l, voice=voice, speed=1.0, lang='en-us'); a = np.asarray(a, dtype=np.float32)
    idx = np.where(np.abs(a) > 0.01)[0]; a = a[max(0, idx[0] - int(0.03 * sr)): idx[-1] + int(0.08 * sr)]
    sf.write(f'{d}/vo_{i}.wav', a, sr)
    w = int(0.02 * sr); e = np.array([np.sqrt((a[j:j + w] ** 2).mean()) for j in range(0, len(a) - w, w)]); q = e < 0.012; gaps = []; j = 0
    while j < len(q):
        if q[j]:
            m = j
            while m < len(q) and q[m]: m += 1
            if (m - j) * 0.02 >= 0.12 and j > 2 and m < len(q) - 2: gaps.append((round(j * 0.02, 2), round(m * 0.02, 2)))
            j = m
        else: j += 1
    out.append({'i': i, 'text': l, 'dur': round(len(a) / sr, 3), 'gaps': gaps}); print(i, out[-1]['dur'], gaps)
json.dump(out, open(f'{d}/vo.json', 'w'), indent=1)
