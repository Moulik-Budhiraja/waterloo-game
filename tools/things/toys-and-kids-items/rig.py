"""Blender background comparison sheets. Pass an external directory after --."""
import bpy,sys,json,math
from pathlib import Path
from mathutils import Vector
out=Path(sys.argv[-1]).resolve()
assert Path.cwd() not in out.parents
out.mkdir(exist_ok=True)
base=Path('public/assets/things')
rig=Path('tools/things/asset-pipeline/rig.py').read_text()
lighting=rig[rig.index('bpy.ops.mesh.primitive_plane_add'):rig.index('for i in range(26)')]
palette=[tuple(((c/255+.055)/1.055)**2.4 for c in bytes.fromhex(h)) for h in ['367C80','C14E36','E3AA36','465582']]
def add(path,x):
 bpy.ops.import_scene.gltf(filepath=str(path.resolve()))
 objects=list(bpy.context.selected_objects)
 for o in objects:
  if not o.parent:o.location.x+=x
 return objects
for file in sorted((base/'toys-and-kids-items').glob('*/base-l0.glb')):
 bpy.ops.wm.read_factory_settings(use_empty=True)
 s=bpy.context.scene
 width,height,depth=json.loads((file.parent/'manifest.json').read_text())['kids']['size']
 pitch=width/1000+.045
 add(base/'asset-pipeline/court-bench/yellow-l0.glb',-pitch*2)
 for m in bpy.data.materials:
  if m.name=='paint':m.node_tree.nodes.get('Principled BSDF').inputs['Base Color'].default_value=(.888,.578,.0048,1)
 originals=add(file,1.35-pitch*1.5)
 for i in range(1,4):
  for o in originals:
   if o.type!='MESH':continue
   copy=o.copy();copy.data=o.data.copy();s.collection.objects.link(copy)
   copy.location.x+=i*pitch
   for attr in copy.data.color_attributes:
    for v in attr.data:
     if sum(abs(a-b) for a,b in zip(v.color,palette[0]))<.01:v.color=(*palette[i],1)
 bpy.context.view_layer.update()
 points=[o.matrix_world@v.co for o in s.objects if o.type=='MESH' for v in o.data.vertices]
 lo,hi=[Vector(fn(x) for x in zip(*points)) for fn in (min,max)]
 centre=(lo+hi)/2
 for o in s.objects:
  if not o.parent:o.location-=centre
 R=max((p-centre).length for p in points)
 exec(lighting)
 aim(cam,(0,-5,2))
 r.resolution_x=320;r.resolution_y=160
 r.filepath=str(out/(file.parent.name+'.png'))
 bpy.ops.render.render(write_still=True)
