"""Blender -b -P tools/things/laser-cutting-and-cnc/inserts.py
Re-use the installed feet, controls, running gear and fallback levels.
Coordinates in the inserts below are metres, positive Z toward the worker.
"""
import bpy
import bmesh
import math
import json
import hashlib
from pathlib import Path

root = Path('public/assets/things')
exports = {}
for name, width, pane, pod in [('cph', 1.27, 1.32, .12), ('rpc-long', 1.04, 1.08, .22)]:
    dest = root / 'laser-cutting-and-cnc' / name
    dest.mkdir(exist_ok=True)
    files = exports[name] = {}
    for level in range(3):
        bpy.ops.wm.read_factory_settings(use_empty=True)
        bpy.ops.import_scene.gltf(filepath=str(root / 'makerspace-equipment/laser' / f'laser-l{level}.glb'))
        parts = {o.name.split('__')[1]: o for o in bpy.context.scene.objects if o.name.startswith('part__')}
        if not level:
            frame = parts['frame'].data
            bm = bmesh.new()
            bm.from_mesh(frame)
            bmesh.ops.delete(bm, geom=[v for v in bm.verts if v.co.z > .9621], context='VERTS')
            bm.to_mesh(frame)
            bm.free()
            vertices, faces, colors = [], [], []

            def prism(x, y, z, w, h, d, color, n=4):
                start = len(vertices)
                ring = [(-1,-1),(-1,1),(1,1),(1,-1)] if n == 4 else [
                    (math.cos(-i*math.tau/n), math.sin(-i*math.tau/n)) for i in range(n)]
                for dy in [-h/2, h/2]:
                    for dx, dz in ring:
                        vertices.append((x+dx*w/2, -z-dz*d/2, y+dy))
                        colors.append(color)
                faces.append(list(reversed(range(start, start+n))))
                for i in range(n):
                    a, b = start+i, start+(i+1)%n
                    faces.append([a, b, b+n, a+n])
                faces.append(list(range(start+n, start+n*2)))

            def replace(key, join=False):
                obj = parts[key]
                mesh = bpy.data.meshes.new(key)
                mesh.from_pydata(vertices, [], faces)
                mesh.materials.append(obj.data.materials[0])
                attr = obj.data.color_attributes.active_color
                tint = mesh.color_attributes.new(name=attr.name, type=attr.data_type, domain=attr.domain)
                # Imported glTF often stores colour per face corner, not per
                # vertex. Use the same domain before joining the original feet.
                for i, sample in enumerate(tint.data):
                    c = colors[mesh.loops[i].vertex_index if attr.domain == 'CORNER' else i]
                    sample.color_srgb = (*[v/255 for v in bytes.fromhex(c)], 1)
                if join:
                    b = bmesh.new()
                    b.from_mesh(obj.data)
                    b.from_mesh(mesh)
                    b.to_mesh(obj.data)
                    b.free()
                else:
                    obj.data = mesh
                vertices.clear()
                faces.clear()
                colors.clear()

            dark, accent = '292e33', '238493'
            prism(0, .966, 0, width, .008, .74, dark)
            for j in range(12):
                for i in range(18):
                    pitch = width/18.5
                    prism((i-8.75+(j%2)*.5)*pitch, .97275, (j-5.5)*.061,
                          pitch*1.08, .0055, .069, '616969', 6)
            for side in (-1,1):
                x = side*(pane+pod)/2
                prism(x, 1.097, 0, pod, .27, .90, accent)
                prism(side*.4, 1.322, -.417, .09, .027, .03, 'c1c5c8')
                for j in range(8):
                    prism(x, 1.05+j*.013, .451, pod*.67, .005, .003, dark)
            prism(0, 1.156, -.46, pane, .388, .11, dark)
            prism(0, 1.083, .43, pane, .242, .05, dark)
            replace('frame', True)
            for y, w, d in [(.37,.44,.32), (.61,1.14,.78)]:
                prism(0, y, .53-d/2, w, .03, d, 'e1ded3')
                prism(0, .17, .53-d/2, 1.5, .075, .07, dark)
                for side in (-1,1):
                    prism(side*(w-.015)/2, y+.085, .53-d/2, .015, .14, d, dark)
                    prism(side*(w-.015)/2, (y+.17)/2, .53-d/2, .015, y-.17, .06, dark)
                prism(0, y, .532, w, .022, .004, accent)
            replace('shelves')
            for key, scale in [('guard',pane/1.03), ('bed',(width+.02)/.98)]:
                for v in parts[key].data.vertices:
                    v.co.x *= scale
        path = dest / f'{name}-l{level}.glb'
        bpy.ops.export_scene.gltf(filepath=str(path), export_format='GLB', export_yup=True,
                                  export_vertex_color='ACTIVE', export_all_vertex_colors=True)
        raw = path.read_bytes()
        cost = {}
        for key, obj in parts.items():
            count = sum(len(p.vertices)-2 for p in obj.data.polygons) if obj.data else 0
            cost[key] = dict(triangles=count, colourDraws=int(count>0), shadowDraws=int(count>0))
        files[path.name] = dict(bytes=len(raw), sha256=hashlib.sha256(raw).hexdigest(), textureBytes=0, parts=cost)
Path('src/things/laser-cutting-and-cnc/exports.ts').write_text('export const inserts='+json.dumps(exports, indent=2)+'\n')
