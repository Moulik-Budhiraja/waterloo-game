"""From an external evidence directory, with Pillow and pyproj. No game changes."""
from math import cos, sin, hypot
from pathlib import Path
from statistics import median
from urllib.request import urlretrieve

from PIL import Image
from pyproj import Transformer

service = 'https://gis.waterloo.ca/maps/rest/services/Public/Public_Imagery_Archive/MapServer/export'
tr = Transformer.from_crs(4326, 26917, always_xy=True)


def fetch(layer, box='538060,4812700,538180,4812820', size=1200, prefix='ortho'):
    name = Path(f'{prefix}{layer}.png')
    if not name.exists():
        urlretrieve(f'{service}?bbox={box}&bboxSR=26917&imageSR=26917&size={size},{size}'
                    f'&layers=show:{layer}&format=png32&f=image', name)
    im = Image.open(name)
    assert im.size == (size, size)
    return im


def pixel(u, v):
    c, s = cos(.6012), sin(.6012)
    x, z = 1067.435+c*u+s*v, 358.537-s*u+c*v
    e, n = tr.transform(x/80920-80.542, 43.47-z/111110)
    return (e-538060)*10, (4812820-n)*10


# Local output columns advance along +u and rows along +v, at 10 cm/pixel.
p = pixel(-50, -40)
matrix = tuple(j for i in range(2) for j in
               ((pixel(50, -40)[i]-p[i])/1000, (pixel(-50, 50)[i]-p[i])/900, p[i]))


def spans(im, x, start, end, threshold):
    values = [median(im.getpixel((k, y)) for k in range(x-2, x+3))
              for y in range(start, end)]
    edges = []
    bright = False
    for y, value in enumerate(values + [0], start):
        if (value > threshold) != bright:
            edges.append(y)
            bright = not bright
    return [(a, b) for a, b in zip(edges[::2], edges[1::2]) if b-a >= 3]


for layer in [12, 9, 8, 42, 43, 44]:
    rect = fetch(layer).transform((1000, 900), Image.Transform.AFFINE, matrix,
                                  Image.Resampling.BICUBIC)
    rect.save(f'rect{layer}.png')
    gray = rect.convert('L')
    for x, a, b in [(400, 570, 850), (640, 150, 230), (200, 320, 420)]:
        print(layer, x, {t: spans(gray, x, a, b, t) for t in (165, 145)})
    # Same sampling window beside the west bench row across seasons.
    for x in [235, 250, 260]:
        print(layer, x, 'median R-G by row, 310..349',
              [median(r-g for r, g, *_ in (rect.getpixel((k, y)) for k in range(x-2, x+3)))
               for y in range(310, 350)])

native = fetch(8, '538095,4812725,538151,4812781', 800, 'native')
# Hand-picked centres from native image. Keep the nearby pale cover separate.
for label, x, y, e, n in [('west', 301, 641, 538116.089, 4812736.155),
                           ('east', 544, 483, 538132.926, 4812747.843),
                           ('upper', 143, 343, 538104.911, 4812757.208)]:
    print(label, 'distance to City point m', round(hypot(538095+.07*x-e, 4812781-.07*y-n), 2))
    native.crop((x-25, y-25, x+25, y+25)).resize((500, 500), Image.Resampling.NEAREST).save(label+'-chip.png')
