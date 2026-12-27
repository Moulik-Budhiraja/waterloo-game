"""Run from source in Blender background mode. Model dimensions in metres."""
import bpy
from pathlib import Path
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.context.preferences.filepaths.save_version=0
def piece(name, xyz, dims, rgb):
    bpy.ops.mesh.primitive_cube_add(size=1,location=xyz)
    obj=bpy.context.object
    obj.name=name
    obj.dimensions=dims
    bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
    mat=bpy.data.materials.new(name)
    mat.diffuse_color=(*rgb,1)
    mat.use_nodes=True
    mat.node_tree.nodes.get("Principled BSDF").inputs["Base Color"].default_value=(*rgb,1)
    obj.data.materials.append(mat)
    edge=obj.modifiers.new('Rounded edges','BEVEL')
    edge.width=.002
    edge.segments=3
piece('Folder', (0,0,0), (.232,.31,.006), (.49,.28,.086))
piece('Permit', (0,0,.004), (.21,.292,.002), (.94,.92,.85))
piece('Header', (0,.112,.0054), (.174,.019,.0006), (.035,.16,.29))
for n in range(6):
    piece('Rule', (-.025,.08-.02*n,.0054), (.12,.002,.0006), (.27,.32,.37))
for i in [-1,1]:
    piece('Fob', (i*.023,-.071,.015), (.036,.054,.019), (.013,.016,.022))
    piece('Button', (i*.023,-.063,.025), (.018,.011,.002), (.48,.51,.53))
    piece('Blade', (i*.023,-.118,.015), (.008,.04,.003), (.63,.67,.7))
bpy.ops.wm.save_as_mainfile(filepath=str(Path(__file__).with_suffix('.blend')))
bpy.ops.export_scene.gltf(filepath=str(Path.cwd()/'public/assets/fleet-exchange.glb'),export_apply=True,export_texcoords=False)
