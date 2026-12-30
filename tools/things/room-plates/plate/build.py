"""Millimetre section profiles. One removable assembly with captive studs."""
import bpy, bmesh, math, json, sys
from pathlib import Path
from mathutils import Vector
from mathutils.geometry import tessellate_polygon
from io_scene_gltf2 import get_version_string

recipe, out = map(Path, sys.argv[sys.argv.index('--')+1:])
data = json.loads(recipe.read_text())
outlines = json.loads(recipe.with_name('relief.json').read_text())
(out/'exporter.txt').write_text(get_version_string())

def ring(points, z):
    ids = []
    for x, y in points:
        ids.append(len(verts))
        verts.append((x/1000,-z/1000,y/1000))
    return ids

def face(indices, slot):
    faces.append(indices)
    slots.append(slot)

def join(a, b, slot):
    for i in range(len(a)):
        face((a[i-1],a[i],b[i],b[i-1]),slot)

def solid(profiles, slot):
    prev = None
    for points, z in profiles:
        ids = ring(points,z)
        if prev is None:
            face(ids[::-1],slot)
        else:
            join(prev,ids,slot)
        prev = ids
    face(prev,slot)

def corners(w,h,cut):
    return [(w-cut,h),(-w+cut,h),(-w,h-cut),(-w,-h+cut),
            (-w+cut,-h),(w-cut,-h),(w,-h+cut),(w,h-cut)]

def circle(x,y,r,n):
    return [(x+r*math.cos(i*math.tau/n),y+r*math.sin(i*math.tau/n)) for i in range(n)]

def inset(loop,d):
    result = []
    for i,p in enumerate(loop):
        a,b = (Vector(loop[j]) for j in (i-1,(i+1)%len(loop)))
        p = Vector(p)
        u,v = (p-a).normalized(),(b-p).normalized()
        # TrueType filled side is right, including the counter in zero.
        result.append(p+Vector((u.y+v.y,-u.x-v.x))*(d/(1+u.dot(v))))
    return result

def relief():
    for glyph in ([outlines[0]],[outlines[1]],[outlines[2]],outlines[3:]):
        prev = None
        for z,d in [(19,0),(19.75,0),(19.926777,.073223),(20,.25)]:
            paths = [inset(loop,d) for loop in glyph]
            ids = [ring(path,z) for path in paths]
            if prev:
                for bottom,top in zip(prev,ids):
                    join(bottom,top,'raised')
            if z in (19,20):
                flat = sum(ids,[])
                for tri in tessellate_polygon(paths):
                    face([flat[j] for j in tri],'raised')
            prev = ids

def braille():
    # UEB numeric indicator, a c e j. Dot numbers run down each column.
    for col,cell in enumerate(['3456','1','14','15','245']):
        for dot in cell:
            i = int(dot)-1
            x = -105.25+col*6.2+i//3*2.5
            y = -35.5-i%3*2.5
            rows = [(circle(x,y,.75*math.cos(a),8),19+.75*math.sin(a))
                    for a in (0,math.pi/6,math.pi/3)]
            prev = None
            for points,z in rows:
                ids = ring(points,z)
                if prev:
                    join(prev,ids,'insert')
                else:
                    face(ids[::-1],'insert')
                prev = ids
            peak = ring([(x,y)],19.75)[0]
            for j in range(8):
                face((ids[j-1],ids[j],peak),'insert')

for variant in data['variants']:
    for level,name in enumerate(variant['outputs']):
        bpy.ops.wm.read_factory_settings(use_empty=True)
        s = bpy.context.scene
        s.unit_settings.system = 'METRIC'
        s.unit_settings.scale_length = 1
        verts,faces,slots = [],[],[]
        # Preserve the back bevel at oblique angles. Only simplify the
        # adhesive recess hidden below the bonded insert on the medium level.
        back = [(corners(119,60,1.5),0),(corners(120,61,2),1)] if level<2 else [(corners(120,61,2),0)]
        back += [(corners(120,61,2),13),(corners(119,60,1.5),14)]
        if level==0:
            back += [(corners(111,52,2),14),(corners(110.5,51.5,2),13.5)]
        solid(back,'support')
        solid([(corners(116,57,2),14),(corners(116,57,2),18.5),(corners(115.5,56.5,1.7),19)],'insert')
        if level < 2:
            for x in (-117.5,117.5):
                solid([(circle(x,0,1.1,8),14),(circle(x,0,.95,8),14.55)],'fastener')
        if level==0 and variant['id']=='tactile':
            relief()
            braille()
        mesh = bpy.data.meshes.new('plate')
        mesh.from_pydata(verts,[],faces)
        obj = bpy.data.objects.new(f'part__plate__support__l{level}',mesh)
        s.collection.objects.link(obj)
        for slot in data['slots']:
            m = bpy.data.materials.new(slot['id'])
            c = bytes.fromhex(slot['colour'][1:])
            m.diffuse_color = [((v/255+.055)/1.055)**2.4 for v in c]+[1]
            m.roughness = slot['roughness']
            m.use_nodes = True
            shader = m.node_tree.nodes.get('Principled BSDF')
            shader.inputs['Base Color'].default_value = (1,1,1,1) if level==2 else m.diffuse_color
            shader.inputs['Roughness'].default_value = m.roughness
            m.use_backface_culling = True
            mesh.materials.append(m)
        uv = mesh.uv_layers.new(name='Face')
        if level==2:
            colours = mesh.color_attributes.new(name='Finish',type='FLOAT_COLOR',domain='CORNER')
            mesh.color_attributes.active_color = colours
        for f,slot in zip(mesh.polygons,slots):
            actual = 'support' if level==2 or (level==1 and slot=='fastener') else slot
            f.material_index = mesh.materials.find(actual)
            for j in f.loop_indices:
                x,z,y = verts[mesh.loops[j].vertex_index]
                # The insert alone samples the print field. glTF flips V.
                uv.data[j].uv = (.5+x/.232,.5+y/.114) if slot=='insert' and f.normal.y<-.999 and z<-.01899 else (-1,-1)
                if level==2:
                    colours.data[j].color = mesh.materials[slot].diffuse_color
        bm = bmesh.new()
        bm.from_mesh(mesh)
        bmesh.ops.recalc_face_normals(bm,faces=list(bm.faces))
        bm.to_mesh(mesh)
        bm.free()
        mesh.update()
        socket = bpy.data.objects.new('socket__mount',None)
        s.collection.objects.link(socket)
        bpy.ops.export_scene.gltf(filepath=str(out/name),export_format='GLB',export_yup=True,
            export_vertex_color='ACTIVE',export_animations=False,export_normals=True,export_tangents=False)
