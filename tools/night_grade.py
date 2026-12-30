"""Make the night and firelit versions of a cut-out for the campfire scene.

    python3 tools/night_grade.py campground            rebuild the ground from assets/art/campfire.webp
    python3 tools/night_grade.py piece IN.png NAME X Y WIDTH
        grade one transparent cut-out that sits on the ground. X, Y is where its top left
        corner goes and WIDTH how wide it is, in pixels of camp-night.webp (2430 x 884).
        Writes assets/art/NAME-night.webp and assets/art/NAME-lit.webp.

Needs Pillow and NumPy.
"""
import os
import sys
import numpy as np
from PIL import Image

ART = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'assets', 'art')
FIRE, REACH = (494, 640), (600, 400)   # centre of the fire, and how far its light carries


def grade(im, x0=0, y0=0, scale=1.0):
    """scale: pixels of camp-night.webp per pixel of im."""
    r, g, b, a = im.convert('RGBA').split()
    night = Image.merge('RGBA', (r.point(lambda v: int(v * .20)), g.point(lambda v: int(v * .30)),
                                 b.point(lambda v: int(v * .46 + 10)), a))
    lit = Image.merge('RGBA', (r.point(lambda v: min(255, int(v * 1.18))), g.point(lambda v: int(v * .88)),
                               b.point(lambda v: int(v * .62)), a))
    yy, xx = np.mgrid[0:im.height, 0:im.width]
    d = np.sqrt(((xx * scale + x0 - FIRE[0]) / REACH[0]) ** 2 + ((yy * scale + y0 - FIRE[1]) / REACH[1]) ** 2)
    glow = np.interp(d, [0, .12, .4, .7, 1], [1, 1, .68, .2, 0])
    lit.putalpha(Image.fromarray((np.asarray(a) * glow).astype('uint8')))
    return night, lit


def save(im, name, scale=1.0):
    if scale != 1:
        im = im.resize((int(im.width * scale), int(im.height * scale)), Image.LANCZOS)
    im.save(os.path.join(ART, name + '.webp'), quality=82, method=6)
    print(name, im.size)


if sys.argv[1:2] == ['campground']:
    im = Image.open(os.path.join(ART, 'campfire.webp')).convert('RGBA').crop((770, 60, 3200, 944))
    # the original has a soft gray haze around the trees: cut it at the paper edge
    im.putalpha(im.getchannel('A').point(lambda v: 0 if v < 150 else min(255, int((v - 150) * 255 / 85))))
    night, lit = grade(im)
    lit = lit.crop((0, 200, 1140, 884))
    save(night, 'camp-night'); save(night, 'camp-night-sm', .55)
    save(lit, 'camp-lit'); save(lit, 'camp-lit-sm', .55)
elif sys.argv[1:2] == ['piece'] and len(sys.argv) == 7:
    src, name, x, y, w = sys.argv[2], sys.argv[3], *map(float, sys.argv[4:7])
    im = Image.open(src).convert('RGBA')
    im = im.crop(im.getchannel('A').getbbox())
    if im.width > 2 * w:
        im = im.resize((int(2 * w), int(im.height * 2 * w / im.width)), Image.LANCZOS)
    night, lit = grade(im, x, y, w / im.width)
    save(night, name + '-night'); save(lit, name + '-lit')
else:
    sys.exit(__doc__)
