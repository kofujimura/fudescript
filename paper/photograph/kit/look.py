# python3 look.py x y size  -> look.png: that square of photo.png (left) and picture.png (right), enlarged, with a ruler in canvas pixels
import os, sys
from PIL import Image, ImageDraw
x, y, s = map(int, sys.argv[1:4]) if len(sys.argv) > 3 else (0, 0, 1000)
out = Image.new('RGB', (1620, 830), 'white'); d = ImageDraw.Draw(out)
for i, f in enumerate(('photo.png', 'picture.png')):
    if not os.path.exists(f): continue
    left = i * 810 + 10; out.paste(Image.open(f).convert('RGB').crop((x, y, x + s, y + s)).resize((800, 800), Image.LANCZOS), (left, 25))
    for k in range(0, 9): d.text((left + k * 100 - (20 if k == 8 else 0), 2), str(round(x + s * k / 8)), fill='black'); d.line((left + k * 100, 16, left + k * 100, 24), fill='black'); d.line((left - 6, 25 + k * 100, left, 25 + k * 100), fill='black'); d.text((left + 3, 27 + k * 100 - (14 if k == 8 else 0)), str(round(y + s * k / 8)), fill='white', stroke_width=1, stroke_fill='black')
out.save('look.png')
