"""blender -b -t 2 --factory-startup --python-exit-code 1 -P tools/things/home-utilities-and-hvac/build.py"""
import bpy, math, hashlib, json, sys
from pathlib import Path
from math import pi, sin, cos
root=Path('public/assets/things/home-utilities-and-hvac')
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
        b.width=.001
        b.segments=1
        bpy.ops.object.modifier_apply(modifier=b.name)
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

path=root/'panel'
files={}
keys=['main','lights','outlets','plant','tank','pump','cooler']
for level in range(3):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    coat=material('coat','969FA2',.48)
    dark=material('dark','25303A',.41)
    key=material('key','536477',.41)
    costs={}
    frame=[box(0,.37,.04,.38,.74,.08)]
    if level!=2:
        frame += [box(x,.37,.091,.018,.74,.022) for x in [-.181,.181]]
        frame += [box(0,y,.091,.344,.018,.022) for y in [.009,.731]]
    finish(frame,'mount',coat)
    trim=[box(0,.37,.081,.313,.675,.002)]
    if level==0:
        for x in [-.165,.165]:
            for y in [.025,.715]:
                bpy.ops.mesh.primitive_cylinder_add(vertices=8,radius=.0025,depth=.002,location=(x,-.081,y),rotation=(pi/2,0,0))
                trim.append(bpy.context.object)
        for i in range(20):
            x=.095 if i%2 else -.095
            y=.56-.044*(i//2)
            trim.append(box(x,y,.085,.052,.041,.007))
        # Recessed directory between banks
        for i,name in enumerate(keys):
            x=0 if not i else (.036 if i%2==0 else -.036)
            y=.604 if not i else .56-.044*((i-1)//2)
            bpy.ops.object.text_add(location=(x,-.083,y),rotation=(pi/2,0,0))
            t=bpy.context.object
            t.data.body=name.upper()
            t.data.align_x='CENTER'
            t.data.align_y='CENTER'
            t.data.resolution_u=1
            t.data.size=.0084
            bpy.ops.object.convert(target='MESH')
            trim.append(t)
    finish(trim,'casing',dark)
    for i,name in enumerate(keys):
        x=0 if not i else (.095 if i%2==0 else -.095)
        y=.64 if not i else .56-.044*((i-1)//2)
        finish([box(x,y,.101,.028,.024,.021)],name,key,(x,-.101,y))
    # Combine static parts for export. Preserve pivots for offline LODs.
    pieces=list(bpy.context.scene.objects)
    def combine(group,mat):
        bpy.ops.object.select_all(action='DESELECT')
        for o in group:
            o.select_set(True)
            o.data.materials[0]=mat
        bpy.context.view_layer.objects.active=group[0]
        rest=[(o.name,o.location.copy()) for o in group[1:]]
        bpy.ops.object.join()
        for name,loc in rest:
            bpy.ops.object.empty_add(location=loc)
            bpy.context.object.name=name
            costs[name.split('__')[1]].update(colourDraws=0,shadowDraws=0)
    if level:combine(pieces,coat)
    else:
        # Single static mesh with vertex paint for trim and letters.
        for o in pieces[:2]:
            attr=o.data.color_attributes.new(name='Color',type='FLOAT_COLOR',domain='POINT')
            for v,c in zip(o.data.vertices,attr.data):
                c.color=(1,1,1,1) if o==pieces[0] or abs(v.co.y+.083)<.00001 else (.055,.065,.08,1)
        combine(pieces[:2],coat)
    file=f'clean-l{level}.glb'
    bpy.ops.export_scene.gltf(filepath=str(path/file),export_format='GLB',export_yup=True,export_extras=False)
    data=(path/file).read_bytes()
    files[file]=dict(bytes=len(data),sha256=hashlib.sha256(data).hexdigest(),textureBytes=0,parts=costs)
(path/'files.json').write_text(json.dumps(files,indent=2)+'\n')
if __name__=='__main__' and '--' in sys.argv:
    out=Path(sys.argv[-1])
    bpy.ops.wm.read_factory_settings(use_empty=True)
    for file,pos in [('campus-bench.glb',(-1,0,0)),('things/furniture-interactions/switch.glb',(1,0,0)),('things/home-utilities-and-hvac/panel/clean-l0.glb',(.25,0,.95))]:
        bpy.ops.object.select_all(action='DESELECT')
        bpy.ops.import_scene.gltf(filepath=str(Path('public/assets')/file))
        for o in bpy.context.selected_objects:
            if not o.parent:
                for i,v in enumerate(pos):o.location[i]+=v
    bpy.ops.export_scene.gltf(filepath=str(out/'lineup.glb'),export_format='GLB')
    (out/'rig.json').write_text(json.dumps(dict(out=str(out),file=str(out/'lineup.glb'),tint={})))
