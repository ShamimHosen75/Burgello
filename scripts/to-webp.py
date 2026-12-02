"""Converts rendered PNGs in public/images/_raw to trimmed, padded WebP files in public/images."""
import os
from PIL import Image

RAW = 'public/images/_raw'
OUT = 'public/images'
for root, _, files in os.walk(RAW):
    for name in files:
        if not name.endswith('.png'):
            continue
        src = os.path.join(root, name)
        rel = os.path.relpath(src, RAW)
        dst = os.path.join(OUT, rel[:-4] + '.webp')
        os.makedirs(os.path.dirname(dst), exist_ok=True)
        im = Image.open(src).convert('RGBA')
        w, h = im.size
        bbox = im.getchannel('A').point(lambda a: 255 if a > 8 else 0).getbbox()
        if bbox:
            im = im.crop(bbox)
            # pad back to the original aspect ratio with a small margin, subject centred
            pad = 0.06
            scale = min(w * (1 - 2 * pad) / im.width, h * (1 - 2 * pad) / im.height)
            im = im.resize((max(1, int(im.width * scale)), max(1, int(im.height * scale))), Image.LANCZOS)
            canvas = Image.new('RGBA', (w, h), (0, 0, 0, 0))
            canvas.paste(im, ((w - im.width) // 2, (h - im.height) // 2 if 'layers/' in rel else h - im.height - int(h * pad)), im)
            im = canvas
        if 'layers/' not in rel and 'ingredients/' not in rel:
            im.thumbnail((900, 1400))
        im.save(dst, 'WEBP', quality=84, method=6)
        os.remove(src)
print('webp conversion done')
