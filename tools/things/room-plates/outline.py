"""Rebuild the relief outlines with Python 3 and fonttools 4.56."""
from fontTools.ttLib import TTFont
from fontTools.pens.basePen import BasePen
from fontTools.pens.boundsPen import BoundsPen
import json, pathlib, math

font = TTFont('node_modules/@fontsource/inter/files/inter-latin-700-normal.woff')
glyphs = font.getGlyphSet()
scale = 32 / font['OS/2'].sCapHeight

class Pen(BasePen):
    def _moveTo(self, p):
        self.path = [p]
    def _lineTo(self, p):
        self.path.append(p)
    def _qCurveToOne(self, b, c):
        a = self.path[-1]
        d = math.hypot(*(scale * (x-2*y+z) for x,y,z in zip(a,b,c)))
        n = max(1, math.ceil(math.sqrt(d/.95)))
        for i in range(1,n+1):
            t = i/n
            self.path.append(tuple((1-t)**2*x+2*(1-t)*t*y+t*t*z for x,y,z in zip(a,b,c)))
    def _closePath(self):
        if self.path[0] == self.path[-1]:
            self.path.pop()
        self.loops.append([[round(left+(x-x0)*scale,4),round((y-(y0+y1)/2)*scale+3,4)] for x,y in self.path])

left = -106
pen = Pen(glyphs)
pen.loops = []
for ch in '1350':
    glyph = glyphs[font.getBestCmap()[ord(ch)]]
    bounds = BoundsPen(glyphs)
    glyph.draw(bounds)
    x0,y0,x1,y1 = bounds.bounds
    glyph.draw(pen)
    left += (x1-x0)*scale+2
assert left-2 <= 106
pathlib.Path(__file__).with_name('plate').joinpath('relief.json').write_text(json.dumps(pen.loops,separators=(',',':'))+'\n')
print([len(loop) for loop in pen.loops])
