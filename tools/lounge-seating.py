"""Run with blender -b --factory-startup --python-exit-code 1 -P tools/lounge-seating.py

The round blue chair and pedestal table in the Dana Porter lobby. Sizes are
estimates from one library photo scaled against the April 2026 floor plan.
"""
import bpy
from math import sin, cos, pi, radians
from pathlib import Path

bpy.ops.wm.read_factory_settings(use_empty=True)
INK, BLUE, SEAM = 0x17191c, 0x18406a, 0x102d4c
TOP, EDGE = 0x9c5a34, 0x6d3a22
FABRIC, WOOD, PLAIN = 22, 7, 0
verts, faces, data = [], [], []

# Authored in metres, Y up, front toward +Z. UVs are in metres for the cloth.
def skin(rings, rgb, kind, closed=False, smooth=True, caps=False):
    """Bridge rings of equal length. Each point is ((x, y, z), (u, v))."""
    start, n = len(verts), len(rings[0])
    for ring in rings:
        verts.extend(ring)
    for i in range(len(rings)-1):
        for j in range(n if closed else n-1):
            k = (j+1) % n
            faces.append([start+i*n+j, start+(i+1)*n+j, start+(i+1)*n+k, start+i*n+k])
            data.append((rgb, kind, smooth))
    if caps:
        for i, flip in ((0, False), (len(rings)-1, True)):
            loop = [start+i*n+j for j in range(n)]
            faces.append(loop[::-1] if flip else loop)
            data.append((rgb, kind, False))

def lathe(profile, rgb, kind, n=36, smooth=True, squash=1):
    """Profile of (radius, height), from the bottom up."""
    run, rings = 0, []
    for i, (r, y) in enumerate(profile):
        if i:
            run += ((r-profile[i-1][0])**2+(y-profile[i-1][1])**2)**.5
        rings.append([((r*sin(2*pi*j/n), y, squash*r*cos(2*pi*j/n)), (2*pi*j/n*.33, run)) for j in range(n+1)])
    skin(rings, rgb, kind, smooth=smooth)

def finish(name):
    mesh = bpy.data.meshes.new(name)
    mesh.from_pydata([(x, -z, y) for (x, y, z), _ in verts], [], faces)
    tone = mesh.color_attributes.new(name='Color', type='BYTE_COLOR', domain='CORNER')
    uv = mesh.uv_layers.new(name='UV')
    kind = mesh.attributes.new('_surface', 'FLOAT', 'POINT')
    for poly, (rgb, k, smooth) in zip(mesh.polygons, data):
        poly.use_smooth = smooth
        col = tuple(((rgb >> s & 255)/255)**2.2 for s in (16, 8, 0))+(1,)
        for loop, v in zip(poly.loop_indices, poly.vertices):
            tone.data[loop].color = col
            uv.data[loop].uv = verts[v][1]
            kind.data[v].value = k
    assert not mesh.validate(verbose=True)
    obj = bpy.data.objects.new(name, mesh)
    bpy.context.collection.objects.link(obj)
    bpy.context.view_layer.objects.active = obj
    obj.select_set(True)
    bpy.ops.object.mode_set(mode='EDIT')
    bpy.ops.mesh.select_all(action='SELECT')
    bpy.ops.mesh.remove_doubles(threshold=.00001, use_sharp_edge_from_normals=False)
    bpy.ops.mesh.normals_make_consistent(inside=False)
    bpy.ops.object.mode_set(mode='OBJECT')
    xs = [v.co for v in mesh.vertices]
    print(name, 'mm', [round(1000*(max(c[i] for c in xs)-min(c[i] for c in xs))) for i in (0, 2, 1)],
        'triangles', sum(len(p.vertices)-2 for p in mesh.polygons))
    verts.clear(); faces.clear(); data.clear()

# Chair: recessed plinth, drum, wrapped back and a loose seat cushion.
lathe([(.0, 0), (.275, 0), (.275, .035)], INK, PLAIN, smooth=False)
lathe([(.24, .035), (.315, .035), (.327, .047), (.327, .30), (.318, .312), (.1, .312)], BLUE, FABRIC)
lathe([(.0, .30), (.236, .30), (.252, .318), (.257, .36), (.25, .405), (.225, .432), (.15, .446), (.0, .45)], BLUE, FABRIC)
# The seam sits just proud of the widest part of the cushion.
lathe([(.2535, .352), (.2605, .356), (.2605, .364), (.2535, .368)], SEAM, FABRIC)
sweep, steps = radians(124), 44
rings, run = [], 0
for i in range(steps+1):
    a = -sweep+2*sweep*i/steps                      # 0 is the middle of the back
    t = abs(a)/sweep
    high = .745-.135*(t*t*(3-2*t))                  # back falls toward the arms
    end = min(1, (1-t)*sweep*.30/.034)              # round off the arm fronts
    half = .034*max(.12, (1-(1-end)**2)**.5)
    mid, base = .306, .04
    top = high-(.034-half)*.8
    # One smooth side from the top edge to the plinth, drawn in slightly below.
    section = [(mid+half-.018, base), (mid+half-.004, base+.02), (mid+half+.002, .36), (mid+half, top-.04), (mid+half*.8, top-.014),
        (mid+half*.3, top-.001), (mid-half*.3, top), (mid-half*.8, top-.014), (mid-half, top-.04), (mid-half*.96, .5), (mid-half, .3)]
    ring, v = [], 0
    for j, (r, y) in enumerate(section):
        if j:
            v += ((r-section[j-1][0])**2+(y-section[j-1][1])**2)**.5
        ring.append(((r*sin(a), y, -r*cos(a)), (a*.31, v)))
    rings.append(ring)
skin(rings, BLUE, FABRIC, closed=True, caps=True)
finish('Chair')

# Table: round wood top on a post with four flat feet.
lathe([(.0, .70), (.36, .70), (.372, .704), (.375, .712)], EDGE, WOOD, 48)
lathe([(.375, .712), (.375, .724), (.371, .729), (.364, .73), (.0, .73)], TOP, WOOD, 48)
lathe([(.0, .688), (.15, .688), (.15, .70)], INK, PLAIN, 24, False)
lathe([(.034, .03), (.034, .69)], INK, PLAIN, 20)
lathe([(.0, .062), (.052, .062), (.052, .075), (.034, .09)], INK, PLAIN, 20)
for q in range(4):
    a = q*pi/2+pi/4
    rings = []
    for d, w, low, high in ((.02, .026, .03, .072), (.16, .024, .022, .056), (.285, .02, .012, .034), (.31, .016, .012, .028)):
        ring = [(-w, low), (w, low), (w, high-.005), (w*.7, high), (-w*.7, high), (-w, high-.005)]
        rings.append([((d*sin(a)+s*cos(a), y, d*cos(a)-s*sin(a)), (d, s+y)) for s, y in ring])
    skin(rings, INK, PLAIN, closed=True, smooth=False, caps=True)
    x, z = .292*sin(a), .292*cos(a)
    skin([[((x+.016*sin(2*pi*j/12), y, z+.016*cos(2*pi*j/12)), (j*.01, y)) for j in range(12)] for y in (0, .014)], INK, PLAIN, closed=True, caps=True)
finish('Table')

bpy.ops.export_scene.gltf(filepath=str(Path(__file__).resolve().parents[1]/'public/assets/lounge-seating.glb'),
    export_format='GLB', export_materials='NONE', export_vertex_color='ACTIVE', export_all_vertex_colors=False,
    export_attributes=True)
