#!/usr/bin/env python3
"""Embeds the .glb models and sky.jpg into index.html (base64), so the game still gets its Blender runner, buildings, trotros, road
and sky when the page is opened straight from a phone's file manager (file:// or content://), where sibling files cannot be fetched.
When the real files ARE reachable (python/node server) they are used first, so editing a .glb in Blender still works.
Run it again after you change a .glb:   python3 embed_assets.py"""
import base64, glob, json, os, re
here = os.path.dirname(os.path.abspath(__file__))
page = os.path.join(here, 'index.html')
assets = {}
EXCLUDE={'character.glb'}   # the runner is now built in code (smooth, rounded); the old blocky model is no longer used
for f in sorted(glob.glob(os.path.join(here, '*.glb')) + [os.path.join(here, n) for n in ('sky.jpg', 'road.jpg', 'building.jpg', 'coin_atlas.jpg')]):
    if os.path.exists(f) and os.path.basename(f) not in EXCLUDE:
        mime = 'model/gltf-binary' if f.endswith('.glb') else 'image/jpeg'
        assets[os.path.basename(f)] = f'data:{mime};base64,' + base64.b64encode(open(f, 'rb').read()).decode()
block = '<!--EMBED_START--><script id="embedded-assets">window.__ASSETS=' + json.dumps(assets, separators=(',', ':')) + ';</script><!--EMBED_END-->'
s = open(page, encoding='utf-8').read()
s, n = re.subn(r'<!--EMBED_START-->.*?<!--EMBED_END-->', lambda m: block, s, flags=re.S)
assert n == 1, 'marker not found in index.html'
open(page, 'w', encoding='utf-8').write(s)
print(f'embedded {len(assets)} files, {sum(len(v) for v in assets.values())/1e6:.2f} MB: ' + ', '.join(assets))
