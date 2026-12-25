"""Detached room and occasional table proxies. Run after build.py."""
import bpy,sys
from pathlib import Path
root=Path(__file__).resolve().parents[3]
out=root/'public/assets/things/sofas-and-armchairs'
bpy.ops.wm.read_factory_settings(use_empty=True)
mats={}
def block(key,x,y,z,w,h,d,col,r=0):
    bpy.ops.mesh.primitive_cube_add(size=1,location=(x,-z,y))
    a=bpy.context.object
    a.name=key
    a.dimensions=(w,d,h)
    bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
    if r:
        m=a.modifiers.new('edge','BEVEL')
        m.width=r
        m.segments=2
        bpy.ops.object.modifier_apply(modifier=m.name)
    if col not in mats:
        m=mats[col]=bpy.data.materials.new(col)
        m.use_nodes=True
        m.node_tree.nodes.get('Principled BSDF').inputs['Base Color'].default_value=(*[(i/255)**2.2 for i in bytes.fromhex(col)],1)
    a.data.materials.append(mats[col])
for i in range(40):
    block('plank',4,-.035,.1+i*.2,8,.07,.2,['BA926F','BD9877','BE9973','C39D7B','BA9572'][i%5],.002)
for x,z,w,d in [(4,-.05,8,.1),(-.05,4,.1,8),(8.05,4,.1,8),(1.5,8.05,3,.1),(6.5,8.05,3,.1)]:
    block('wall',x,1.5,z,w,3,d,'B8C4B5' if z<0 else 'DFD9CA')
    block('trim',x,.065,z,w+.04,.13,d+.04,'F5EDDC',.005)
for i in range(3):
    x=3+i
    block('frame',x,1.6,.04,.82,1.1,.06,'694830',.01)
    block('mat',x,1.6,.075,.76,1.04,.012,'F5EDDC')
    block('panel',x,1.6,.084,.58,.83,.01,['3D5958','BA7452','788264'][i])
    block('horizon',x,1.48+i*.08,.091,.58,.11,.005,'E1C583')
for i in range(2):
    k='end' if i else 'coffee'
    w=.55 if i else 1.05
    h=.51 if i else .42
    block(k,0,h-.025,0,w,.05,.55,'885D3B',.012)
    for x in [-1,1]:
        for z in [-1,1]:
            block(k,x*(w/2-.055),(h-.05)/2,z*.22,.05,h-.05,.05,'67422D',.006)
bpy.ops.export_scene.gltf(filepath=str(out/'room.glb'),export_format='GLB')
# Prepare the standard asset-pipeline rig input with the fallback bench alongside each frame.
if '--' in sys.argv:
    dest=Path(sys.argv[-1])
    for path in sorted(out.glob('*/home-l0.glb')):
        bpy.ops.wm.read_factory_settings(use_empty=True)
        for file,offset in [(path,-1.65),(root/'public/assets/campus-bench.glb',1.65)]:
            bpy.ops.import_scene.gltf(filepath=str(file))
            for o in bpy.context.selected_objects:
                if offset>0 and o.name not in ("BackedFrame","BackedTimber"):
                    bpy.data.objects.remove(o,do_unlink=True)
                    continue
                if not o.parent:o.location.x+=offset
        bpy.ops.export_scene.gltf(filepath=str(dest/(path.parent.name+'.glb')),export_format='GLB')
