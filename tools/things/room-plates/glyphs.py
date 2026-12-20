"""Output Inter Bold glyph curves and true outline bounds in font units."""
import json
import sys
from fontTools.ttLib import TTFont
from fontTools.pens.boundsPen import BoundsPen
from fontTools.pens.svgPathPen import SVGPathPen

font = TTFont('node_modules/@fontsource/inter/files/inter-latin-700-normal.woff')
glyphs = font.getGlyphSet()
rows = {}
panels = '--panels' in sys.argv
for code in range(32 if panels else 33,127):
    key = font.getBestCmap()[code]
    b = BoundsPen(glyphs)
    pen = SVGPathPen(glyphs)
    glyphs[key].draw(b)
    glyphs[key].draw(pen)
    rows[chr(code)] = [glyphs[key].width if panels else b.bounds,pen.getCommands()]
print(json.dumps({'cap':font['OS/2'].sCapHeight,'rows':rows}))
