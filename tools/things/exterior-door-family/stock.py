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
        if bevel and level < 2:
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

    def timbers(rows, depth):
        w, h, y = .9144, 2.032, 1.025
        for sign in [-1,1]:
            block(sign*.4072,y,0,.10,h,depth)
        block(0,1.991,0,w-.2,.10,depth)
        block(0,.099,0,w-.2,.18,depth)
        block(0,1.065,0,.08,h-.28,depth)
        field = (h-.28-.08*(rows-1))/rows
        for col in [-1,1]:
            x = col*.1986
            for i in range(rows):
                base = .189+i*(field+.08)
                if i:
                    block(x,base-.04,0,.3172,.08,depth)
                block(x,base+field/2,0,.3172,field,depth,.016,.009)

    for shape in part['shapes']:
        shape_id = shape['id']
        size = shape['size']
        center = shape['center']
        if shape_id == 'fields':
            timbers(int(variant[-1])//2,size[2])
        elif shape_id == 'diamond':
            x, y, z = center
            a = size[0]/2-.00002
            shell([ring([(x+u,y+v,k*.003) for u,v in [(a,0),(0,a),(-a,0),(0,-a)]]) for k in [-1,1]])
        elif shape_id.startswith('corner'):
            i,j = [int(d)*2-1 for d in shape_id[-2:]]
            shell([ring([(i*u,1.55+j*v,k*(size[2]/2-.00002)) for u,v in
                         [(.16998,.00005),(.16998,.16998),(.00005,.16998)]]) for k in [-1,1]])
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
