"""Metric stock. Coordinates below are (u, h, v), facing the outside."""
import bpy, bmesh, json, math, sys
from pathlib import Path
from io_scene_gltf2 import get_version_string

recipe, out = map(Path, sys.argv[-2:])
data = json.loads(recipe.read_text())
(out / 'exporter.txt').write_text(get_version_string())


def make(part, level, variant):
    verts, faces = [], []

    def ring(points):
        start = len(verts)
        verts.extend((x, -z, y) for x, y, z in points)
        return list(range(start, len(verts)))

    def shell(rings):
        faces.append(rings[0][::-1])
        for a, b in zip(rings, rings[1:]):
            for i in range(len(a)):
                faces.append([a[i-1], a[i], b[i], b[i-1]])
        faces.append(rings[-1])

    def block(x, y, z, w, h, d, bevel=0, recess=0):
        # 0.04 mm eased edges keep adjacent butt joints distinct on export.
        a, b, c = w/2-.00002, h/2-.00002, d/2-.00002
        profile = [(-c, 0), (c, 0)]
        if bevel in (.016,.006):
            # Set the outside arrises back from each joint. A rigid skin
            # must keep clear of its neighbour at the tightest rail turn.
            radius=.017 if bevel==.016 else .005
            shoulder=.002 if bevel==.016 else .001
            side=[(shoulder,0),(c,radius)]
            if level==0 and bevel==.016:
                side.extend([(c,.044),(c-recess,.061),(c-recess,.069),(c-.005,.081)])
            elif level==0:
                side.extend([(c,.010),(c-recess,.014)])
            profile=[(-v,s) for v,s in reversed(side)]+side
        elif bevel and level < 2:
            side = [(c,0), (c-recess,bevel)]
            if level == 0 and bevel == .016:
                side.extend([(c-recess,.024),(c-.004,.034)])
            profile = [(-v,s) for v,s in reversed(side)] + side
        shell([ring([(x+i*(a-s), y+j*(b-s), z+v)
                     for i, j in [(-1,-1),(1,-1),(1,1),(-1,1)]]) for v,s in profile])

    def tube(x, y, z, w, h, d, vertical):
        n = [12, 8, 4][level]
        angles = [2*math.pi*i/n for i in range(n)]
        shell([ring([(x+w*.5*math.cos(t), y+(k if vertical else math.sin(t))*h*.5,
                      z+(-math.sin(t) if vertical else k)*d*.5) for t in angles]) for k in [-1,1]])

    def track(points, width, depth, offset=0):
        rings = []
        for i, (y,d) in enumerate(points):
            left, right = points[max(i-1,0)], points[min(i+1,len(points)-1)]
            turn = math.atan2(right[1]-left[1],right[0]-left[0])
            rings.append(ring([(u*width/2+offset, y+v*depth/2*math.sin(turn), -d+v*depth/2*math.cos(turn))
                               for u,v in [(-1,-1),(1,-1),(1,1),(-1,1)]]))
        shell(rings)

    for shape in part['shapes']:
        shape_id = shape['id']
        size = shape['size']
        center = shape['center']
        x,y,z = center
        w,h,d = size
        if shape_id == 'bend':
            track(data['guides']['paths']['lower'],.044,.056)
        elif shape_id == 'upper':
            track(data['guides']['paths']['top'],.018,.027)
        elif shape_id.startswith('axle'):
            n = [12,8,4][level]
            angles = [2*math.pi*i/n for i in range(n)]
            shell([ring([(x+u*w/2,y+h/2*math.cos(a),z+d/2*math.sin(a)) for a in angles]) for u in [-1,1]])
        elif shape_id == 'pressed':
            # Four recessed, folded fields per rigid panel.
            for i in range(4):
                block(x+(i-1.5)*w/4,y,z,w/4,h,d,.016,.009)
        elif shape_id == 'flute':
            block(x,y,z,w,h,d,.006,.003)
        elif shape_id == 'canopy':
            for s in [-1,1]:
                block(x+s*(w/2-.004),y,z,.008,h-.016,d-.016)
                block(x,y,z+s*(d/2-.004),w,h-.016,.008)
            block(x,y+h/2-.004,z,w,.008,d)
            block(x,y-h/2+.004,z-.044,w,.008,d-.088)
        elif shape_id.startswith('barrel'):
            tube(*center,*size,True)
        elif shape_id.startswith(('rose','cylinder')):
            tube(*center,*size,False)
        elif shape_id.startswith('bead'):
            block(*center,*size,.004,.002)
        else:
            block(*center,*size)
    name = 'part__{}__{}__l{}'.format(part['id'],part['slots'][0],level)
    mesh = bpy.data.meshes.new(name)
    mesh.from_pydata(verts, [], faces)
    bm = bmesh.new()
    bm.from_mesh(mesh)
    bmesh.ops.recalc_face_normals(bm, faces=list(bm.faces))
    bm.to_mesh(mesh)
    bm.free()
    mesh.update()
    obj = bpy.data.objects.new(name,mesh)
    mesh.materials.append(bpy.data.materials[part['slots'][0]])
    bpy.context.scene.collection.objects.link(obj)


for variant in data['variants']:
    for level, file in enumerate(variant['outputs']):
        bpy.ops.wm.read_factory_settings(use_empty=True)
        scene = bpy.context.scene
        scene.unit_settings.system = 'METRIC'
        scene.unit_settings.scale_length = 1
        for slot in data['slots']:
            mat = bpy.data.materials.new(slot['id'])
            mat.use_nodes = True
            node = mat.node_tree.nodes.get('Principled BSDF')
            node.inputs['Base Color'].default_value = [((b/255+.055)/1.055)**2.4 for b in bytes.fromhex(slot['hex'])]+[1]
            node.inputs['Metallic'].default_value = int(slot['id']=='nickel')
            node.inputs['Roughness'].default_value = .33 if slot['id']=='nickel' else .41
        for part in data['parts']:
            make(part,level,variant['id'])
        for socket in data['sockets']:
            obj = bpy.data.objects.new('socket__'+socket['id'], None)
            scene.collection.objects.link(obj)
            x,y,z = socket['center']
            obj.location = (x,-z,y)
        bpy.ops.export_scene.gltf(filepath=str(out/file), export_format='GLB',
            export_yup=True, export_animations=False, export_normals=True)
