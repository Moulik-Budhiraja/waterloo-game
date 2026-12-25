"""blender -b -t 3 -P tools/things/hobby-and-sports-gear-home/rig.py -- /absolute/output"""
from pathlib import Path
import bpy,json,sys
out=Path(sys.argv[-1]).resolve()
out.mkdir(exist_ok=True)
bpy.ops.wm.read_factory_settings(use_empty=True)
def add(path,x,y,z=0):
    before=set(bpy.context.scene.objects)
    bpy.ops.import_scene.gltf(filepath=str(path.resolve()))
    for o in set(bpy.context.scene.objects)-before:
        if not o.parent:o.location+=(__import__('mathutils').Vector((x,y,z)))
        for m in getattr(o.data,'materials',[]):
            if m and m.use_nodes:
                tree=m.node_tree
                node=tree.nodes.new('ShaderNodeVertexColor')
                if o.data.color_attributes:tree.links.new(node.outputs[0],next(n for n in tree.nodes if n.type=='BSDF_PRINCIPLED').inputs['Base Color'])
add(Path('public/assets/campus-bench.glb'),0,0)
root=Path('public/assets/things/hobby-and-sports-gear-home')
for i,row in enumerate(json.loads((root/'catalogue.json').read_text())['rows']):
    add(root/row['model']/(row['variant']+'-l0.glb'),(i%8-3.5)*1.35,2.1*(i//8-2) + (2.1 if i>=16 else 0))
file=out/'group.glb'
bpy.ops.export_scene.gltf(filepath=str(file),export_vertex_color='ACTIVE',export_all_vertex_colors=True)
config=out/'config.json'
config.write_text(json.dumps(dict(file=str(file),out=str(out),tint={})))
sys.argv[-1]=str(config)
# Use the pipeline lighting and camera at the normal and grazing angles.
code=Path('tools/things/asset-pipeline/rig.py').read_text().replace('range(26)','[2,24]').replace('samples=32','samples=4').replace('samples = 32','samples = 4')
exec(code)
