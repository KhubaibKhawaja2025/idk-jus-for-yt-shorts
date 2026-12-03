# Assemble the page and the narration track for one Short.
#   python3 tools/build.py work/SLUG/config.json
# config.json: {"title": "Try not to blink", "style": "work/SLUG/style.js", "duration": 38.0, "poster": 15.5, "starts": [0.25, 5.5, ...]}
# "starts" = when each narration line begins (seconds); leave ~0.45 s between the end of one line and the next.
# Writes work/SLUG/page.html and work/SLUG/voiceover.wav, and prints each line's start and end.
import sys, os, json, numpy as np, soundfile as sf
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
cfgp = sys.argv[1]; d = os.path.dirname(cfgp); cfg = json.load(open(cfgp)); D = float(cfg['duration'])
head = open(f'{ROOT}/template/head.html').read(); tail = open(f'{ROOT}/template/tail.html').read(); style = open(cfg['style']).read()
ds = f'{D:.2f}'.rstrip('0').rstrip('.')
head = head.replace('Reference animation · 14.0 s', f"{cfg['title']} · {D:.1f} s").replace('max="14"', f'max="{ds}"').replace('0.00 / 14.00', f'0.00 / {D:.2f}').replace('aria-label="Bio Glow reference animation"', f'aria-label="{cfg["title"]}, Bio Glow animation"').replace('<title>Bio Glow</title>', f"<title>{cfg['title']} · Bio Glow</title>")
p = cfg.get('poster', D / 2); tail = tail.replace('window.__posterT = 9.3; T = 9.3;', f'window.__posterT = {p}; T = {p};')
open(f'{d}/page.html', 'w').write(head + '\n\n' + style + '\n' + tail + '\n')
sr = 24000; out = np.zeros(int(D * sr), dtype=np.float32)
for i, s in enumerate(cfg['starts']):
    a, r = sf.read(f'{d}/vo_{i}.wav', dtype='float32'); assert r == sr; n = int(s * sr)
    assert n + len(a) <= len(out), f'line {i} runs past the end of the video'; out[n:n + len(a)] += a; print(i, s, round(s + len(a) / sr, 2))
out *= 0.89 / np.abs(out).max(); sf.write(f'{d}/voiceover.wav', out, sr)
