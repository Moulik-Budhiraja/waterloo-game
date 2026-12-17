import bpy as b, os, math
b.ops.wm.read_factory_settings(use_empty=True)
def block(name,p,d,c,r):
 b.ops.mesh.primitive_cube_add(size=1,location=p)
 o=b.context.object;o.name=name;o.dimensions=d
 b.ops.object.transform_apply(location=False,rotation=False,scale=True)
 m=b.data.materials.get(c) or b.data.materials.new(c)
 m.diffuse_color=tuple((int(c[i:i+2],16)/255)**2.2 for i in (0,2,4))+(1,)
 m.use_nodes=True;m.node_tree.nodes.get("Principled BSDF").inputs["Base Color"].default_value=m.diffuse_color
 o.data.materials.append(m)
 mod=o.modifiers.new('Piping','BEVEL');mod.width=r;mod.segments=4
 b.ops.object.modifier_apply(modifier=mod.name)
block('Canvas', (0,0,.154),(.39,.16,.307),'b45529',.038)
block('Base',(0,0,.043),(.395,.167,.086),'393131',.022)
for s in (-1,1):
 block('Flap',(0,s*.08,.202),(.372,.023,.15),'db7938',.011)
 for j in (-1,1):
  block('Strap',(j*.103,s*.093,.192),(.026,.012,.29),'533729',.005)
  block('Brass',(j*.103,s*.101,.136),(.031,.009,.025),'ebb65b',.004)
 block('Grip',(0,s*.093,.335),(.231,.018,.023),'533729',.009)
 for j in (-1,1):
  block('Handle tab',(j*.103,s*.093,.322),(.024,.017,.044),'533729',.006)
# Share the finished asset across all pedestrians. Bake the colour to the
# mesh so that repeated instances cost one draw each.
from pathlib import Path
for obj in list(b.context.scene.objects):
 col=obj.data.color_attributes.new(name='Color',type='FLOAT_COLOR',domain='POINT')
 for v in col.data:v.color=obj.data.materials[0].diffuse_color
 obj.data.materials.clear()
b.ops.object.select_all(action='SELECT')
b.ops.object.join()
b.context.scene.cursor.location=(0,0,0)
b.ops.object.origin_set(type='ORIGIN_CURSOR')
b.context.object.name='Satchel'
b.ops.export_scene.gltf(filepath=str(Path(__file__).resolve().parents[1]/'public/assets/satchel.glb'),export_format='GLB',export_materials='NONE',export_vertex_color='ACTIVE')
