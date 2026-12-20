"""Offline only. Return design-space paths, never rasterized or hinted glyphs."""
import ast
import io
import json
import sys
from functools import lru_cache
from importlib.metadata import version
from pathlib import Path

import uharfbuzz as hb
import pathops
from fontTools.merge import Merger
from fontTools.pens.basePen import BasePen
from fontTools.pens.boundsPen import BoundsPen
from fontTools.pens.transformPen import TransformPen

root = Path(__file__).parent
for line in (root/'requirements.txt').read_text().splitlines():
    package, wanted = line.split('==')
    if version(package) != wanted:
        raise ValueError(f'{package} requires {wanted}')
if hb.version_string() != '12.1.0':
    raise ValueError('expected HarfBuzz 12.1.0')


class Curves(BasePen):
    def __init__(self, glyphs):
        super().__init__(glyphs)
        self.rings = []

    def _moveTo(self, p):
        self.rings.append([p])

    def _lineTo(self, p):
        self.rings[-1].append(p)

    def _qCurveToOne(self, a, b):
        self.rings[-1].append(a+b)

    def _curveToOne(self, a, b, c):
        self.rings[-1].append(a+b+c)


@lru_cache
def face(family):
    weight = 600 if family == 'inter-600' else 700
    family = 'inter' if weight == 600 else family
    if family not in ('barlow-condensed', 'inter'):
        raise ValueError('unregistered font')
    paths = [str(root/'fonts'/f'{family}-{s}-{weight}-normal.woff2') for s in ('latin', 'latin-ext')]
    font = Merger().merge(paths)
    font.flavor = None
    data = io.BytesIO()
    font.save(data)
    glyphs = font.getGlyphSet()
    bounds = BoundsPen(glyphs)
    glyphs[font.getBestCmap()[ord('H')]].draw(bounds)
    cap = bounds.bounds[3]
    if cap <= 0:
        raise ValueError('zero cap height')
    return font, hb.Font(hb.Face(data.getvalue())), glyphs, cap


def shape(text, family, language):
    font, shaper, glyphs, cap = face(family)
    if any(ord(ch) not in font.getBestCmap() for ch in text):
        raise ValueError('missing-glyph '+text)
    buf = hb.Buffer()
    buf.add_str(text)
    buf.guess_segment_properties()
    buf.language = language
    hb.shape(shaper, buf, {'kern': True})
    paths, bounds = Curves(glyphs), BoundsPen(glyphs)
    # Inter builds some letters (D, 4) from overlapping components.
    # Resolve their nonzero fill before partitioning by contour parity.
    union = pathops.Path() if family.startswith('inter') else None
    pen = union.getPen(glyphs) if union is not None else paths
    x = y = 0
    for info, pos in zip(buf.glyph_infos, buf.glyph_positions):
        if not info.codepoint:
            raise ValueError('missing-glyph '+text)
        glyph = glyphs[font.getGlyphName(info.codepoint)]
        transform = (1, 0, 0, 1, x+pos.x_offset, y+pos.y_offset)
        for target in (pen, bounds):
            glyph.draw(TransformPen(target, transform))
        x += pos.x_advance
        y += pos.y_advance
    if union is not None:
        pathops.simplify(union).draw(paths)
    return dict(cap=cap, bounds=bounds.bounds, advance=x, rings=paths.rings)


def stop():
    # Read only numeric contour literals from the existing project master.
    tree = ast.parse((root/'../../stop-sign.py').read_text())
    letters = []
    for node in tree.body:
        if not isinstance(node, ast.Expr) or not isinstance(node.value, ast.Call):
            continue
        if getattr(node.value.func, 'id', None) != 'letter':
            continue
        if len(letters) == 2:
            def oval(w, h):
                x, y = 203, 189
                return [(x,y-h), (x+.74*w,y-h,x+w,y-.7*h,x+w,y),
                        (x+w,y+.7*h,x+.74*w,y+h,x,y+h),
                        (x-.74*w,y+h,x-w,y+.7*h,x-w,y),
                        (x-w,y-.7*h,x-.74*w,y-h,x,y-h)]
            rings = [oval(25,44.5), oval(13,32.5)]
        else:
            rings = [[ast.literal_eval(p) for p in contour.args] for contour in node.value.args]
        letters.append(rings)
    if len(letters) != 4:
        raise ValueError('STOP master changed')
    return letters


if __name__ == '__main__':
    requests = json.load(sys.stdin)
    json.dump([stop() if r == 'STOP' else shape(*r) for r in requests], sys.stdout)
