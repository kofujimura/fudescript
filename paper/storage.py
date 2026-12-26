"""Size of a picture as code and as an image file. python3 paper/storage.py"""
import glob, gzip, io, json, os, re, statistics as st
from PIL import Image
S = 'data/pictures/'; rows = []
def size(im, f, **k): b = io.BytesIO(); im.save(b, f, **k); return b.tell()
for group, pat in [('rehearsal', 'rehearsal/*-*-*/cv_*.png'), ('rehearsal', 'sol-take-down/*-*-*/cv_*.png'), ('rated', 'words/rated-*/cv_*.png')]:
    for p in sorted(glob.glob(S + pat)):
        js = p[:-4] + '.js'; code = open(js).read(); im = Image.open(p); im.load(); rgb = im.convert('RGB')
        # brushes made by agents count as part of the program; the supplied ones come with the language
        ids = sorted(set(re.findall(r'b_[0-9a-f]{8}', code))); alone = len(code.encode()); code += ''.join('\n' + open(S + f'rehearsal/brushes/{b}.js').read() for b in ids)
        rows.append(dict(group=group, file=p, w=im.size[0], mode=im.mode, picture_only=alone, code=len(code.encode()), gz=len(gzip.compress(code.encode(), 9)), png=os.path.getsize(p), opt=size(rgb, 'PNG', optimize=True), webpll=size(rgb, 'WEBP', lossless=True, method=6), jpg=size(rgb, 'JPEG', quality=90), webp=size(rgb, 'WEBP', quality=90, method=6), brushes=ids))
json.dump(rows, open(S + 'storage.json', 'w'), indent=1)
for g in ('rehearsal', 'rated'):
    r = [x for x in rows if x['group'] == g]; print(g, len(r), {x['w'] for x in r}, {x['mode'] for x in r}, {k: round(st.median(x[k] for x in r) / 1000, 1) for k in ('code', 'gz', 'png', 'opt', 'webpll', 'jpg', 'webp')}, 'ratio', {k: (round(min(x[k] / x['code'] for x in r), 1), round(st.median(x[k] / x['code'] for x in r), 1), round(max(x[k] / x['code'] for x in r), 1)) for k in ('png', 'opt', 'webpll', 'jpg', 'webp')}, 'brush pics', sum(bool(x['brushes']) for x in r))
