# Headless render of a Bio Glow page.
#   python3 tools/render.py PAGE.html stills 1.0,2.5,9 OUTDIR     -> OUTDIR/s_TT.TT.jpg
#   python3 tools/render.py PAGE.html frames START END OUTDIR      -> OUTDIR/f_00000.jpg (30 fps frame indices)
#   python3 tools/render.py PAGE.html audio true|false OUT.f32     -> stereo float32 48 kHz SFX (true = ducked under voiceover)
import sys, os, base64, asyncio
from playwright.async_api import async_playwright
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
NM = os.path.join(ROOT, 'node_modules')
CHROME = os.environ.get('CHROME', '/usr/bin/google-chrome')
CSS = ''.join(f"@font-face{{font-family:'{fam}';font-weight:{w};font-style:normal;src:url(https://fonts.local/{pkg}-{sub}-{w}.woff2) format('woff2');unicode-range:{ur}}}"
  for fam, pkg, subs in [('Space Grotesk', 'space-grotesk', ['latin']), ('JetBrains Mono', 'jetbrains-mono', ['latin', 'greek'])] for w in (500, 700)
  for sub in subs for ur in [('U+0370-03FF' if sub == 'greek' else 'U+0000-00FF,U+2000-206F')])
async def main(page, mode, a='0', b='0', out=None):
    if out is None: out = b  # stills/audio take (a, out)
    async with async_playwright() as p:
        kw = {'executable_path': CHROME} if os.path.exists(CHROME) else {}
        br = await p.chromium.launch(**kw, args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--no-sandbox'])
        pg = await br.new_page(viewport={'width': 1200, 'height': 900})
        async def route(r):
            u = r.request.url
            if 'three.min.js' in u: return await r.fulfill(path=f'{NM}/three/build/three.min.js', content_type='application/javascript')
            if 'fonts.googleapis.com' in u: return await r.fulfill(body=CSS, content_type='text/css')
            if 'fonts.local' in u:
                n = u.rsplit('/', 1)[1]; pkg = 'space-grotesk' if n.startswith('space') else 'jetbrains-mono'
                return await r.fulfill(path=f'{NM}/@fontsource/{pkg}/files/{n[:-6]}-normal.woff2', content_type='font/woff2', headers={'Access-Control-Allow-Origin': '*'})
            if u.startswith('file:'): return await r.continue_()
            await r.abort()
        await pg.route('**/*', route)
        pg.on('pageerror', lambda e: print('pageerror:', e))
        pg.on('console', lambda m: print('console:', m.text) if m.type == 'error' else None)
        await pg.goto('file://' + os.path.abspath(page))
        await pg.wait_for_function('window.__ready === true', timeout=60000)
        if mode != 'audio': os.makedirs(out, exist_ok=True)
        if mode == 'stills':
            for t in [float(x) for x in a.split(',')]:
                d = await pg.evaluate(f"(()=>{{window.seek({t});return document.getElementById('stage').toDataURL('image/jpeg',0.9)}})()")
                open(f'{out}/s_{t:05.2f}.jpg', 'wb').write(base64.b64decode(d.split(',')[1]))
        elif mode == 'frames':
            for i in range(int(a), int(b)):
                d = await pg.evaluate(f"(()=>{{window.seek({i}/30);return document.getElementById('stage').toDataURL('image/jpeg',0.97)}})()")
                open(f'{out}/f_{i:05d}.jpg', 'wb').write(base64.b64decode(d.split(',')[1]))
            print('done', a, b)
        elif mode == 'audio':
            r = await pg.evaluate("(async()=>{const o=await SFX.render(window.scoreSound, window.DURATION, 48000, {voiceover:%s});const u=new Uint8Array(o.inter.buffer);let s='';for(let i=0;i<u.length;i+=32768)s+=String.fromCharCode.apply(null,u.subarray(i,i+32768));return [btoa(s),o.peak]})()" % a)
            open(out, 'wb').write(base64.b64decode(r[0])); print('peak', r[1])
        await br.close()
asyncio.run(main(*sys.argv[1:]))
