"""Numbers, tables and figures of the paper from the records. Run from the project folder: python3 paper/analyze.py"""
import json
from PIL import Image
S = 'data/pictures'; T = 'paper/tables'; num = {}
load = lambda p: json.load(open(p))

# pictures made when quality was asked for
W = f'{S}/words/'; TN = ('scene', 'picture1', 'picture2')
def made(label): r = load(W + label + '/result.json'); p = [x for x in r['pictures'] if x['published']][-1]; return r, p, W + label + '/' + p['id']
rated = [made(f'rated-{i}') for i in range(1, 7)]; codes = [len(open(f + '.js').read().encode()) / 1000 for _, _, f in rated]
num |= {'RatedMinKB': f'{min(codes):.0f}', 'RatedMaxKB': f'{max(codes):.0f}', 'RatedRevMin': min(p['revisions'] for _, p, _ in rated), 'RatedRevMax': max(p['revisions'] for _, p, _ in rated), 'RatedMinMin': min(r['ms'] for r, _, _ in rated)//60000, 'RatedMinMax': round(max(r['ms'] for r, _, _ in rated)/60000)}


# storage
import statistics as st
Z = load(f'{S}/storage.json'); again = [x for x in load(f'{S}/redraw.json') if x['same'] is not None]; rows = []
for key, name in [('code', r'\lang{}'), ('gz', r'\lang{}, gzip'), ('png', 'PNG'), ('webpll', 'WebP, lossless'), ('jpg', 'JPEG, quality 90'), ('webp', 'WebP, quality 90')]:
    cells = []
    for g in ('rehearsal', 'rated'):
        r = [x for x in Z if x['group'] == g]; cells += [f"{st.median(x[key] for x in r)/1000:.1f}", '1' if key == 'code' else f"{st.median(x[key]/x['code'] for x in r):.{2 if key == 'gz' else 0}f}"]
    rows.append(f"{name} & {' & '.join(cells)} \\\\")
open(f'{T}/storage.tex', 'w').write('\\begin{tabular}{lrrrr}\\toprule\n& \\multicolumn{2}{c}{Rehearsals (17)} & \\multicolumn{2}{c}{Quality asked for (6)}\\\\\\cmidrule(lr){2-3}\\cmidrule(lr){4-5}\nStored as & Median KB & $\\times$ \\lang{} & Median KB & $\\times$ \\lang{} \\\\\\midrule\n' + '\n'.join(rows) + '\n\\bottomrule\\end{tabular}\n')
any_ = load(f'{S}/any-image.json'); assert any_['wrong'] == 0 and any_['distinct'] == any_['pixels'] == 1000000; num |= {'AnyRequests': any_['requests'], 'AnyKB': f"{any_['bytes']/1000:.1f}"}
num |= {'PngMin': f"{min(x['png']/x['code'] for x in Z):.0f}", 'PngMax': f"{max(x['png']/x['code'] for x in Z):.0f}", 'SameN': sum(x['same'] for x in again), 'AgainN': len(again), 'DrawMin': f"{min(x['ms'] for x in again)/1000:.1f}", 'DrawMax': f"{max(x['ms'] for x in again)/1000:.1f}", 'RatedPng': f"{st.median(x['png'] for x in Z if x['group']=='rated')/1e6:.1f}", 'RatedCode': f"{st.median(x['code'] for x in Z if x['group']=='rated')/1e3:.0f}"}
chrome = load(f'{S}/redraw-chrome.json')['pictures']; import gzip; page = open('npm/fude.min.js', 'rb').read(); assert len(chrome) == len(Z) == len(again) and max(x['largest'] for x in chrome) <= 1
lib = len(gzip.compress(page, 9)); num |= {'LibLoses': sum(x['code'] + lib > x['webp'] for x in Z)}
ratio = lambda k, g: f"{st.median(x[k]/x['code'] for x in Z if x['group'] == g):.0f}"
num |= {'ChromeSame': sum(x['same'] for x in chrome), 'ChromeN': len(chrome), 'ChromePixels': sum(x['pixels'] for x in chrome), 'PageKB': f'{len(page)/1000:.0f}', 'PageGz': f'{len(gzip.compress(page, 9))/1000:.0f}', 'PngOwn': ratio('png', 'rehearsal'), 'PngRated': ratio('png', 'rated'), 'JpgRated': ratio('jpg', 'rated'), 'WebpRated': ratio('webp', 'rated'), 'WebpllRated': ratio('webpll', 'rated')}
photo = load('data/astronaut/result.json'); num |= {f'Photo{k}{n}': v for r, n in zip(photo['runs'], ('A', 'B')) for k, v in {'KB': f"{r['bytes']/1000:.0f}", 'Rounds': r['drawings'], 'Min': f"{r['minutes']:.0f}", 'Psnr': f"{r['psnr']:.1f}"}.items()}; num |= {'PhotoJpegKB': f"{photo['jpeg']['bytes']/1000:.0f}", 'PhotoJpegQ': photo['jpeg']['quality'], 'PhotoJpegPsnr': f"{photo['jpeg']['psnr']:.1f}"}
import numpy as np
def psnr(a, b): a, b = (np.asarray(Image.open(p).convert('RGB').resize((1000, 1000), Image.LANCZOS)).astype(float) for p in (a, b)); return 10 * np.log10(255**2 / np.mean((a - b)**2))
w = [psnr(f'{S}/import/{t}-target.png', made(f'words-{t}-{k}')[2] + '.png') for t in TN for k in (1, 2)]; num |= {'WordsPsnrMin': f'{min(w):.1f}', 'WordsPsnrMax': f'{max(w):.1f}'}
import io; b = io.BytesIO(); Image.open('data/astronaut/photo.png').convert('RGB').save(b, 'JPEG', quality=90); num['PhotoFileKB'] = f'{len(b.getvalue())/1000:.0f}'  # the same setting as in the table
open(f'{T}/numbers.tex', 'w').write(''.join(f'\\newcommand{{\\n{k}}}{{{v}}}\n' for k, v in num.items()))

# figures
def sheet(paths, cols, path, w=600, gap=16):
    rows_ = -(-len(paths) // cols); W = Image.new('RGB', (cols * w + (cols - 1) * gap, rows_ * w + (rows_ - 1) * gap), 'white')
    for i, p in enumerate(paths): W.paste(Image.open(p).convert('RGB').resize((w, w), Image.LANCZOS), (i % cols * (w + gap), i // cols * (w + gap)))
    W.save(path, quality=90)
R = f'{S}/rehearsal/'
def shown(label): r = load(R + label + '/result.json'); return R + label + '/' + next(d['id'] for d in r['drawn'] if d['published']) + '.png'
sheet([shown(x) for x in ('1-opus-1', '2-opus-1', '3-opus-1', '1-opus-2', '2-opus-2', '3-opus-2')], 3, 'paper/figures/answers.jpg')
sheet([f + '.png' for _, _, f in rated[2:]], 4, 'paper/figures/rated.jpg', w=800)  # the first two are left out for space, and the paper says so
sheet([x for t in TN for x in (f'{S}/import/{t}-target.png', f'{S}/import/{t}-one.png', made(f'words-{t}-1')[2] + '.png', made(f'words-{t}-2')[2] + '.png')], 4, 'paper/figures/words.jpg', w=500)
A = 'data/astronaut/'; three = [Image.open(p).convert('RGB') for p in (A + 'photo.png', A + 'run-1/picture.png', A + 'run-2/picture.png')]; W = Image.new('RGB', (2132, 1432), 'white')
for i, im in enumerate(three): W.paste(im.resize((700, 700), Image.LANCZOS), (i * 716, 0)); W.paste(im.crop((275, 20, 625, 370)).resize((700, 700), Image.LANCZOS), (i * 716, 716))
W.save('paper/figures/photo.jpg', quality=90)
print(num)
