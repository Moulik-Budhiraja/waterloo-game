"""Check successive stacker insertion in Blender, including all lower shells."""
import bpy
from mathutils.bvhtree import BVHTree
from mathutils import Vector
from pathlib import Path
bpy.ops.wm.read_factory_settings(use_empty=True)
path=Path(__file__).resolve().parents[3]/'public/assets/things/restaurant-seating/stacker/quick-l0.glb'
bpy.ops.import_scene.gltf(filepath=str(path))
def trees(dy,dz):
    for o in bpy.context.scene.objects:
        if o.type!='MESH':continue
        pts=[o.matrix_world@v.co+Vector((0,-dz/1000,dy/1000)) for v in o.data.vertices]
        yield o.name,BVHTree.FromPolygons(pts,[p.vertices[:] for p in o.data.polygons])
base=list(trees(0,0))
for i in range(1,6):
    for y in range(i*85,802,2):
        for b,upper in trees(y+.01,i*72):
            for a,lower in base:
                hits=lower.overlap(upper)
                if hits:raise ValueError((i,y,a,b,len(hits)))
print('Six shells clear up to pad contact')
