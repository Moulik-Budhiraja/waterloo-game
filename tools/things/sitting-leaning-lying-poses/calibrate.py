"""blender -b -t 2 -P tools/things/sitting-leaning-lying-poses/calibrate.py -- ../calibration"""
import bpy, json, sys
from pathlib import Path
out=Path(sys.argv[-1]).resolve()
data=json.loads((out/'body.json').read_text())
bpy.ops.wm.read_factory_settings(use_empty=True)
def xyz(p): return (p[0],-p[2],p[1])
for hold in data['holds']:
    for bone,point in hold['markers'].items():
        o=bpy.data.objects.new(hold['name']+'.'+bone,None)
        bpy.context.scene.collection.objects.link(o)
        o.location=xyz(point)
        o.empty_display_size=.015
indices=data['indices']
for name,points,x in [('Reference',data['reference'],-.48),('Grass',data['holds'][0]['vertices'],.48)]:
    mesh=bpy.data.meshes.new(name)
    mesh.from_pydata([xyz(p) for p in points],[],[indices[i:i+3] for i in range(0,len(indices),3)])
    mesh.update()
    color=mesh.color_attributes.new(name='Color',type='FLOAT_COLOR',domain='POINT')
    for j,c in enumerate(color.data):
        i=j*data['stride']
        c.color=(*data['colors'][i:i+3],1)
    o=bpy.data.objects.new(name,mesh)
    bpy.context.scene.collection.objects.link(o)
    o.location.x=x
bpy.ops.export_scene.gltf(filepath=str(out/'pair.glb'),export_all_vertex_colors=True)
(out/'rig.json').write_text(json.dumps(dict(file=str(out/'pair.glb'),out=str(out/'rig'),tint={})))
