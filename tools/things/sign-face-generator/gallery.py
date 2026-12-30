"""Arrange unscaled L0 exports alongside the provisional game reference.
The temporary GLBs are contact sheets for the pipeline rig, never game assets.
"""
import bpy
import sys, json
from pathlib import Path
from mathutils import Vector

assets, out = map(Path,sys.argv[-2:])
faces = json.loads((assets/'catalogue.json').read_text())['faces']
groups = {'blades':[], 'roads':[], 'parks':[], 'locations':[]}
for face in faces:
    e = face['entry']
    family = e['family']
    category = ('blades' if family=='cw-611' else 'roads' if family in ('ra-1','ontario')
                else 'locations' if family in ('campus','campus-map','edwin','district','direction') else 'parks')
    groups[category].append((e['height'],assets/face['model']/(e['id']+'-l0.glb')))

for category,items in groups.items():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    limit = dict(blades=3.75,roads=4.5,parks=2.35,locations=2.65)[category]
    x,z,row=0.,0.,0.
    for _,path in [(0,assets.parents[1]/'stop.glb')]+sorted(items,reverse=True):
        before = set(bpy.context.scene.objects)
        bpy.ops.import_scene.gltf(filepath=str(path))
        group = set(bpy.context.scene.objects)-before
        points = [o.matrix_world @ v.co for o in group if o.type=='MESH' for v in o.data.vertices]
        lo,hi = [Vector(fn(a) for a in zip(*points)) for fn in (min,max)]
        width,_,height = hi-lo
        if x+width>limit:
            x=0.
            z-=row+.04
            row=0.
        for obj in group:
            if not obj.parent:obj.location+=Vector((x-lo.x,0,z-hi.z))
        x+=width+.04
        row=max(row,height)
    bpy.ops.export_scene.gltf(filepath=str(out/(category+'.glb')),export_format='GLB',export_animations=False)
