"""Rebuild QA contact solids and isolate the student daypack. Run from the repo root."""
from pathlib import Path
import sys
import bpy

sys.dont_write_bytecode = True
sys.path.insert(0, str(Path.cwd() / "tools"))
import models

Build = models.Build
out = Path.cwd() / "public/assets/things/held-props-and-grips"
out.mkdir(exist_ok=True, parents=True)
models.OUT = out

# The pack is the final block in character(). Extract by construction order,
# including the slot-zero reflector and lettering. Neither the student GLB nor
# the recipe is modified. Preserve original coordinates for vertex matching.
style = sys.argv[-1] if '--' in sys.argv else 'student'
assert style in ('student', 'pedestrian', 'scholar')
original = Build.obj
def separate(builder, name, skinned=False):
    assert name == "Walker" and skinned
    start = builder.groups.index(5)
    # Each strap has eight 9-sided segments, two bevelled boxes and a stay.
    count = 8 * 18 + 64 + (64 + 12 if style == "student" else 0)
    cuts = [start, start+count, start+2*count, len(builder.verts)]
    for key, lo, hi in zip(["WebL", "WebR", "Shell"], cuts, cuts[1:]):
        part = Build()
        part.verts = builder.verts[lo:hi]
        part.colors = builder.colors[lo:hi]
        for face, smooth in zip(builder.faces, builder.smooth):
            if lo <= face[0] < hi:
                assert all(lo <= i < hi for i in face)
                part.face([i-lo for i in face], smooth)
        original(part, key)
    raise Isolated

class Isolated(Exception):
    pass

Build.obj = separate
try:
    models.character(style)
except Isolated:
    pass
finally:
    Build.obj = original

# Only the original three pack parts are exported for a live binding.
# blender -b --factory-startup -P tools/things/held-props-and-grips/loads.py -- student
if '--' in sys.argv:
    models.export("pack-" + style)
    sys.exit(0)

navy, ink, brass, red, teal, ivory = 0x293D56, 0x1C2931, 0xD4943A, 0xA43528, 0x157771, 0xE7DBBF
for folded in (False, True):
    b = Build()
    b.line((0,-.07,0), (0,.07,0), .02, ink, 24)
    if folded:
        b.loft([(-.48,0,0,.009,.009),(-.13,0,0,.038,.038),(-.07,0,0,.029,.029)], teal, 16)
    else:
        b.line((0,.07,0), (0,.414,0), .008, brass, 16)
        b.loft([(.414,0,0,.50,.50),(.424,0,0,.49,.49),(.46,0,0,.29,.29),
                (.48,0,0,.02,.02)], teal, 12)
        for i in range(12):
            a = i * models.TAU/12
            b.line((0,.409,0),(.50*models.cos(a),.414,.50*models.sin(a)),.003,ink)
    b.obj("Folded" if folded else "Umbrella")

for name, spread, width in [("Grocery", .09, .3), ("Gather", .015, .3),
                             ("Hockey", .18, .85), ("Short", .015, .48)]:
    b = Build()
    sports = name in ("Hockey","Short")
    c = red if sports else brass
    b.box(0,-.2025,0,width,.195,.175,c,.022)
    b.box(0,-.278,0,width+.002,.045,.177,navy,.01)
    for s in [-1,1]:
        b.path([(s*spread,-.11,-.058),(s*spread,0,-.058),
                (s*spread,0,.058),(s*spread,-.11,.058)], .015, ink, 14)
    b.obj(name)
b = Build()
b.line((0,-.055,0),(0,.055,0),.015,teal,14)
b.path([(0,.055,0),(0,.053,-.063),(0,-.052,-.063),(0,-.055,0)],.008,ink,10)
b.obj("Lead")
b = Build()
b.line((-.24,0,0),(.24,0,0),.015,ink,20)
for s in [-1,1]:
    b.line((s*.229,0,0),(s*.229,-.94,-.69),.014,navy,12)
    b.line((s*.229,-.94,-.235),(s*.229,-.35,-.625),.014,navy,12)
    for z in [-.69,-.235]:
        b.line((s*.21,-.94,z),(s*.25,-.94,z),.11,ink,24)
        b.line((s*.205,-.94,z),(s*.255,-.94,z),.06,brass,24)
b.box(0,-.50,-.47,.46,.26,.55,navy,.05)
b.box(0,-.30,-.295,.44,.23,.21,teal,.046)
b.obj("Stroller")
b = Build()
b.box(0,.009,0,.41,.018,.28,teal,.006)
for s in [-1,1]:
    b.box(s*.2,.021,0,.01,.016,.276,navy,.003)
    b.box(0,.021,s*.135,.39,.016,.01,navy,.003)
b.loft([(.018,0,0,.065,.065),(.022,0,0,.069,.069),(.061,0,0,.096,.096)], ivory,32)
b.line((0,.061,0),(0,.062,0),.085,red,32)
b.obj("Tray")
for opened in (True, False):
    b = Build()
    for s in ([-1,1] if opened else [0]):
        b.box(s*.096,.035,0,.189,.065,.246,ivory,.004)
        for y in [.002,.068]:
            b.box(s*.096,y,0,.19,.004,.25,ivory if opened and y>.01 else teal,.002)
        if opened:
            for i in range(12):
                b.box(s*.096,.0705,.087-i*.016,.14,.001,.002,navy)
    b.box(0 if opened else -.092,.035,0,.009,.07,.25,navy,.003)
    b.obj("Open" if opened else "Closed")
b = Build()
b.line((-.68,0,0),(.13,0,0),.015,brass,16)
b.path([(.13,0,0),(.20,0,-.06),(.20,0,.06),(.13,0,0)],.015,ink,14)
b.box(-.755,0,0,.26,.023,.224,navy,.01)
b.obj("Shovel")
# Shoulder and rolling variants have the same rated 850 mm body.
for side in [-1, 1]:
    b = Build()
    b.box(0,0,0,.24,.27,.85,red,.04)
    b.box(0,-.11,0,.245,.054,.85,ink,.012)
    # Route the front web around the outside of the sleeve before the pad.
    b.path([(0,.13,-.33),(0,.34,-.55),(-side*.065,.56,-.586),
            (-side*.245,.621,-.548),(-side*.27,.676,-.467)],.014,navy,12)
    b.path([(0,.13,.33),(-side*.21,.54,-.275),(-side*.27,.676,-.343)],.014,navy,12)
    b.box(-side*.270,.676,-.405,.06,.03,.13,ink,.01)
    b.obj("SlingR" if side > 0 else "SlingL")
b = Build()
b.box(0,-.92,.36,.27,.26,.85,navy,.034)
for x in [-1,1]:
    b.line((x*.076,0,0),(x*.076,-.81,0),.01,ink,12)
    b.line((x*.11,-1.04,.71),(x*.14,-1.04,.71),.06,ink,16)
    b.line((x*.11,-1.04,.01),(x*.14,-1.04,.01),.06,ink,16)
b.line((-.09,0,0),(.09,0,0),.015,red,16)
b.obj("Wheels")
models.export("loads-qa")
