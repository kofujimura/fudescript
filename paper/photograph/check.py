"""描いた絵の大きさ・誤差と、規則を守ったかの記録。python3 experiments/astronaut/check.py"""
import io, json, os, re
import numpy as np
from PIL import Image
D = 'data/astronaut'; ref = Image.open(f'{D}/photo.png').convert('RGB'); A = np.asarray(ref).astype(float)
def size(f, **k): b = io.BytesIO(); ref.save(b, f, **k); return len(b.getvalue())
def psnr(p): return 10 * np.log10(255**2 / np.mean((A - np.asarray(Image.open(p).convert('RGB')).astype(float))**2))
# the two JPEG files of the paper: quality 90 as Pillow saves it, and the best quality within the size of the first program
q29 = io.BytesIO(); ref.save(q29, 'JPEG', quality=29, optimize=True); print('paper', {'jpeg90': size('JPEG', quality=90), 'jpeg29': len(q29.getvalue()), 'psnr29': round(psnr(q29), 2)})
print('photo', {'png': size('PNG', optimize=True), 'jpeg90': size('JPEG', quality=90, optimize=True), 'webp90': size('WEBP', quality=90, method=6)})
for i in (1, 2):
    r = f'{D}/run-{i}'; code = open(f'{r}/picture.js').read(); H = sorted(f for f in os.listdir(f'{r}/history') if f.endswith('.js')); ev = [json.loads(l) for l in open(f'{r}/events.jsonl')]
    items = [e['item'] for e in ev if e['type'] == 'item.completed']; cmds = [x['command'] for x in items if x['type'] == 'command_execution']
    print(f'\nrun {i}: {len(code.encode())} bytes, picture png {os.path.getsize(f"{r}/picture.png")}, {len(H)} drawings, psnr', [round(psnr(f'{r}/history/{f[:-2]}png'), 1) for f in H if os.path.exists(f'{r}/history/{f[:-2]}png')][::max(1, len(H) // 8)], 'last', round(psnr(f'{r}/picture.png'), 2), 'same as history', any(open(f'{r}/history/{f}').read() == code for f in H))
    print('longest string', max(map(len, re.findall(r"'[^'\n]*'|\"[^\"\n]*\"|`[^`]*`", code)), default=0), 'longest line', max(map(len, code.split('\n'))), 'lines', code.count('\n'), 'comments', len(re.findall(r'//', code)), 'usage', [e.get('usage') for e in ev if e['type'] == 'turn.completed'])
    print('looks', sum('look.py' in c for c in cmds), 'commands', len(cmds), 'tools', {t: sum(x.get('tool') == t for x in items) for t in {x.get('tool') for x in items if x['type'] == 'tool_call'}})
    for c in cmds:
        if re.search(r'photo|PIL|Image|numpy|cv2|sips|magick|convert|getpixel|import ', c): print('  CHECK', c[:700].replace('\n', ' | '))
    print(open(f'{r}/last.txt').read()[:1500])
