"""Blender -b -P tools/things/laser-cutting-and-cnc/routers.py
Retain the workshop control, eight damage roles and dormant coarse levels.
Game metres, front +Z. The moving bridge belongs to bed, not frame.
"""
from pathlib import Path
import bpy
import hashlib
import json
import math

root = Path('public/assets/things')
exports = {}
dark, cream, steel, blue = '292E33', 'E1DED3', 'C1C5C8', '238493'
for name, width, depth, height in [('flatbed', 2.10, 1.75, 1.75), ('compact', 1.20, .90, 1.55)]:
    small = name == 'compact'
    dest = root / 'laser-cutting-and-cnc' / name
    dest.mkdir(exist_ok=True)
    files = exports[name] = {}
    front = depth / 2
    rail = .433 if small else .86
    origin = 0 if small else .16
    for level in range(3):
        bpy.ops.wm.read_factory_settings(use_empty=True)
        bpy.ops.import_scene.gltf(filepath=str(root / 'makerspace-equipment/router' / f'router-l{level}.glb'))
        parts = {o.name.split('__')[1]: o for o in bpy.context.scene.objects if o.name.startswith('part__')}
        vertices, faces, colors = [], [], []

        def solid(x, y, z, w, h, d, color, n=4):
            start = len(vertices)
            ring = [(-1,-1),(-1,1),(1,1),(1,-1)] if n == 4 else [
                (math.cos(-i*math.tau/n), math.sin(-i*math.tau/n)) for i in range(n)]
            for dy in (-h/2, h/2):
                for dx, dz in ring:
                    vertices.append((x+dx*w/2, -z-dz*d/2, y+dy))
                    colors.append(color)
            faces.append(list(reversed(range(start, start+n))))
            for i in range(n):
                a, b = start+i, start+(i+1)%n
                faces.append([a, b, b+n, a+n])
            faces.append(list(range(start+n, start+n*2)))

        def replace(key):
            obj = parts[key]
            mesh = bpy.data.meshes.new(key)
            mesh.from_pydata(vertices, [], faces)
            mesh.materials.append(obj.data.materials[0])
            tint = mesh.color_attributes.new(name='Tint', type='BYTE_COLOR', domain='POINT')
            for sample, c in zip(tint.data, colors):
                sample.color_srgb = (*[v/255 for v in bytes.fromhex(c)], 1)
            obj.data = mesh
            vertices.clear()
            faces.clear()
            colors.clear()

        if not level:
            if small:
                for v in parts['stock'].data.vertices:
                    v.co.x *= .6
                    v.co.y = (v.co.y+.16)*.5
            for v in parts['control'].data.vertices:
                v.co.y += .875-front
            for side in (-1,1):
                x = side*(width/2-.05)
                for z in (-front+.05,front-.05):
                    solid(x,.43,z,.08,.86,.08,dark)
                    solid(x,.03,z,.098,.06,.098,steel)
                solid(x,.17,0,.07,.075,depth-.11,dark)
                solid(side*rail,.989,0,.09,.04,depth-.20,steel)
                # Bolted guard brackets on the fixed rails outside the sheet.
                solid(side*rail*.89,1.046,front-.13 if small else .57,.032,.168,.032,dark)
                solid(side*rail*.89,1.119,front-.13 if small else .57,.041,.013,.038,steel)
                for z in (-.23,.23) if small else (-.49,.49):
                    solid(side*(rail-.023),1.022,z,.086,.026,.06,'B94121')
                    solid(side*rail,1.04,z,.023,.04,.023,steel,8)
            solid(0,.17,-front+.05,width-.1,.075,.06,dark)
            solid(0,.85,0,width,.10,depth,dark)
            solid(0,.787,0,width-.04,.026,depth-.02,blue)
            solid(0,.931,0,width-.08,.062,depth-.08,cream)
            w,d = (.68,.49) if small else (1.52,1.22)
            solid(0,.966,origin,w,.012,d,dark)
            for i in range(21):
                solid((i-10)*w/21,.974,origin,w/21-.004,.004,d-.01,'83898B')
            replace('frame')
            for y,w,d in [(.37,.44 if small else .56,.36),(.61,.72 if small else 1.14,.52 if small else .70)]:
                z = front-.02-d/2
                solid(0,y,z,w,.03,d,cream)
                for side in (-1,1):
                    x = side*(w-.015)/2
                    solid(x,y+.085,z,.015,.14,d,dark)
                    ceiling = .595 if y < .5 else .78
                    solid(x,(y+ceiling)/2,z,.015,ceiling-y,.055,steel)
                solid(0,y,front-.019,w,.022,.004,blue)
            replace('shelves')
            solid(0,1.08,front-.13 if small else .57,rail*1.82,.12,.015,'82C5C2')
            replace('guard')
            for x in (-rail,rail):
                solid(x,1.204,origin-.16,.12,.39,.155,blue)
            solid(0,1.31,origin-.16,rail*2+.11,.21,.14,blue)
            for y in (1.25,1.37):
                solid(0,y,origin-.081,rail*2,.022,.021,steel)
            replace('bed')
            # Neutral bit tip .988, bristles .988. Runtime moves each independently.
            solid(0,1.306,origin-.055,.185,.224,.05,dark)
            solid(0,1.208,origin,.128,.316,.128,steel,20)
            solid(0,1.047,origin,.172,.072,.172,dark,20)
            solid(0,1.003,origin,.010,.030,.010,steel,12)
            for j in range(32):
                a = j*math.tau/32
                solid(.08*math.cos(a),1.004,origin+.08*math.sin(a),.014,.032,.014,'393429',6)
            top = height
            solid(0,(top+1.36)/2,origin,.084,top-1.36,.084,'474D51',12)
            for j in range(int((top-1.42)/.019)):
                solid(0,1.38+j*.019,origin,.092,.008,.092,dark,12)
            solid(0,top-.025,origin,.10,.05,.10,blue,12)
            replace('head')
        elif small:
            for o in parts.values():
                if o.type == 'MESH':
                    for v in o.data.vertices:
                        v.co.x *= width/2.1
                        v.co.y *= depth/1.75
                        v.co.z *= height/1.75
        path = dest / f'{name}-l{level}.glb'
        bpy.ops.export_scene.gltf(filepath=str(path), export_format='GLB', export_yup=True,
                                  export_vertex_color='ACTIVE', export_all_vertex_colors=True)
        raw = path.read_bytes()
        cost = {}
        for key, obj in parts.items():
            count = sum(len(p.vertices)-2 for p in obj.data.polygons) if obj.data else 0
            cost[key] = dict(triangles=count, colourDraws=int(count>0), shadowDraws=int(count>0))
        files[path.name] = dict(bytes=len(raw), sha256=hashlib.sha256(raw).hexdigest(), textureBytes=0, parts=cost)
Path('src/things/laser-cutting-and-cnc/routerAssets.ts').write_text('export const routers='+json.dumps(exports, indent=2)+'\n')

# Two joined facets in the curled shaving. Instance in the stock batch.
bpy.ops.wm.read_factory_settings(use_empty=True)
mesh = bpy.data.meshes.new('Chip')
mesh.from_pydata([(x,y,z) for x,z in [(-.0015,0),(0,.0005),(.0015,0)] for y in (-.0005,.0005)],
                 [], [(0,2,3,1),(2,4,5,3)])
bpy.context.collection.objects.link(bpy.data.objects.new('Chip',mesh))
bpy.ops.export_scene.gltf(filepath=str(root/'laser-cutting-and-cnc/chip.glb'), export_format='GLB')
