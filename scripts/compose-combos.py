"""Composes combo product images from rendered burger, fries and drink images."""
from PIL import Image

def load(p, h):
    im = Image.open(f'public/images/{p}.webp').convert('RGBA')
    im = im.crop(im.getchannel('A').getbbox())
    r = h / im.height
    return im.resize((int(im.width * r), h), Image.LANCZOS)

for combo, burger in [('combo-classic', 'burgello-classic'), ('combo-flamezilla', 'flamezilla')]:
    canvas = Image.new('RGBA', (900, 900), (0, 0, 0, 0))
    drink = load('sides/drink', 560)
    fries = load('sides/fries', 470)
    b = load(f'burgers/{burger}', 430)
    canvas.paste(drink, (560, 900 - drink.height - 90), drink)
    canvas.paste(fries, (60, 900 - fries.height - 110), fries)
    canvas.paste(b, ((900 - b.width) // 2, 900 - b.height - 50), b)
    canvas.save(f'public/images/burgers/{combo}.webp', 'WEBP', quality=84, method=6)
print('combos done')
