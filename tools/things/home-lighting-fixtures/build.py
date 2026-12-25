"""blender -b -t 2 --factory-startup --python-exit-code 1 -P tools/things/home-lighting-fixtures/build.py"""
import bpy, math, hashlib, json, sys
from pathlib import Path
from math import pi, sin, cos
root=Path('public/assets/things/home-lighting-fixtures')
def material(name,hexcode,rough):
    m=bpy.data.materials.new(name)
    m.use_nodes=True
    bs=m.node_tree.nodes.get('Principled BSDF')
    bs.inputs['Base Color'].default_value=[((x/255+.055)/1.055)**2.4 for x in bytes.fromhex(hexcode)]+[1]
    bs.inputs['Roughness'].default_value=rough
    bs.inputs['Metallic'].default_value=0
    return m

def box(x,y,z,w,h,d):
    bpy.ops.mesh.primitive_cube_add(size=1,location=(x,-z,y))
    o=bpy.context.object
    o.scale=(w,d,h)
    bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
    if level==0:
        b=o.modifiers.new('edge','BEVEL')
        b.width=.0014
        b.segments=2
        bpy.ops.object.modifier_apply(modifier=b.name)
    return o

def lathe(profile,n):
    vertices=[(r*cos(2*pi*i/n),r*sin(2*pi*i/n),-y) for r,y in profile for i in range(n)]
    faces=[tuple(range(n))]
    for j in range(len(profile)-1):
        for i in range(n):
            a=j*n+i
            b=j*n+(i+1)%n
            faces.append((a,a+n,b+n,b))
    faces.append(tuple(reversed(range(len(vertices)-n,len(vertices)))))
    mesh=bpy.data.meshes.new('turned')
    mesh.from_pydata(vertices,[],faces)
    for p in list(mesh.polygons)[1:-1]: p.use_smooth=True
    o=bpy.data.objects.new('turned',mesh)
    bpy.context.collection.objects.link(o)
    return o

def finish(objects,name,mat,pivot=(0,0,0)):
    bpy.ops.object.select_all(action='DESELECT')
    for o in objects:o.select_set(True)
    bpy.context.view_layer.objects.active=objects[0]
    if len(objects)>1:bpy.ops.object.join()
    o=objects[0]
    bpy.context.scene.cursor.location=pivot
    bpy.ops.object.origin_set(type='ORIGIN_CURSOR')
    o.name=f'part__{name}__{mat.name}__l{level}'
    o.data.materials.append(mat)
    o.data.calc_loop_triangles()
    costs[name]=dict(triangles=len(o.data.loop_triangles),colourDraws=1,shadowDraws=1)

for model in (['dome','plate'] if __name__=='__main__' else []):
    path=root/model
    path.mkdir(exist_ok=True)
    files={}
    for level in range(3):
        bpy.ops.wm.read_factory_settings(use_empty=True)
        ivory=material('ivory','E8E4DB',.48)
        opal=material('opal','E6E4DA',.34)
        costs={}
        if model=='dome':
            n=[32,16,4][level]
            rim=lathe([(.1395,0),(.1395,.020)] if level==2 else [(.137,0),(.1395,.003),(.1395,.017),(.137,.020),(.122,.020),(.122,.024)],n)
            steps=[10,4,1][level]
            profile=[(.12*cos(i*pi/2/steps),.023+.098*sin(i*pi/2/steps)) for i in range(steps)]
            bowl=lathe(profile+[(.006,.121)],n)
            finish([rim],'mount',ivory)
            finish([bowl],'lens',opal)
        else:
            frame=[box(x,0,0,.026,.210,.021) for x in [-.053,.053]]
            frame += [box(0,y,0,.080,.049,.021) for y in [-.0805,.0805]]
            frame.append(box(0,0,-.009,.080,.112,.003))
            if level==2:
                for o in frame:bpy.data.objects.remove(o,do_unlink=True)
            finish([box(0,0,0,.132,.21,.021)] if level==2 else frame,'mount',ivory)
            finish([box(0,0,.022,.074,.103,.028)],'rocker',ivory,(0,-.022,0))
        # L2 is an offline silhouette only. Keep both part origins.
        if level==2:
            first,second=list(bpy.context.scene.objects)
            second.data.materials[0]=ivory
            name=second.name
            loc=second.location.copy()
            bpy.ops.object.select_all(action='SELECT')
            bpy.context.view_layer.objects.active=first
            bpy.ops.object.join()
            bpy.ops.object.empty_add(location=loc)
            bpy.context.object.name=name
            costs[list(costs)[1]].update(colourDraws=0,shadowDraws=0)
        file=f'clean-l{level}.glb'
        bpy.ops.export_scene.gltf(filepath=str(path/file),export_format='GLB',export_yup=True,export_extras=False)
        data=(path/file).read_bytes()
        files[file]=dict(bytes=len(data),sha256=hashlib.sha256(data).hexdigest(),textureBytes=0,parts=costs)
    (path/'files.json').write_text(json.dumps(files,indent=2)+'\n')
if __name__=='__main__' and '--' in sys.argv:
    out=Path(sys.argv[-1])
    bpy.ops.wm.read_factory_settings(use_empty=True)
    for file,pos in [('campus-bench.glb',(-1,0,0)),('things/furniture-interactions/switch.glb',(1,0,0)),('things/home-lighting-fixtures/dome/clean-l0.glb',(0,0,2.75)),('things/home-lighting-fixtures/plate/clean-l0.glb',(0,0,1.27))]:
        bpy.ops.object.select_all(action='DESELECT')
        bpy.ops.import_scene.gltf(filepath=str(Path('public/assets')/file))
        for o in bpy.context.selected_objects:
            if not o.parent:
                for i,v in enumerate(pos):o.location[i]+=v
    bpy.ops.export_scene.gltf(filepath=str(out/'lineup.glb'),export_format='GLB')
    (out/'rig.json').write_text(json.dumps(dict(out=str(out),file=str(out/'lineup.glb'),tint={})))
