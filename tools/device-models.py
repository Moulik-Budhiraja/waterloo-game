"""Run from the project root with Blender in background mode."""
import bpy
from pathlib import Path
bpy.ops.wm.read_factory_settings(use_empty=True)
root = Path.cwd()
bpy.context.preferences.filepaths.save_version = 0

def finish(name, color, metal=0, rough=.36):
    mat = bpy.data.materials.new(name)
    mat.use_nodes = True
    node = mat.node_tree.nodes.get("Principled BSDF")
    node.inputs["Base Color"].default_value = (*color, 1)
    node.inputs["Metallic"].default_value = metal
    node.inputs["Roughness"].default_value = rough
    return mat

alloy = finish("Brushed aluminium", (.56,.59,.64),.58)
ink = finish("Gasket", (.016,.019,.025))
glass = finish("Glass", (.018,.048,.076),.28,.14)
case = finish("Petrol blue case", (.027,.18,.2))
def part(name, dims, at, mat, radius):
    bpy.ops.mesh.primitive_cube_add(size=1,location=at)
    obj=bpy.context.object
    obj.name=name
    obj.dimensions=dims
    bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
    obj.data.materials.append(mat)
    bevel=obj.modifiers.new("Edge roll","BEVEL")
    bevel.width=radius
    bevel.segments=3
    bpy.ops.object.modifier_apply(modifier=bevel.name)
    obj.parent=group
    return obj

for name in ("Notebook","Mobile"):
    group=bpy.data.objects.new(name,None)
    bpy.context.collection.objects.link(group)
    if name=="Notebook":
        part("Base",(.3058,.205,.010),(0,0,.005),alloy,.004)
        part("Seal",(.304,.203,.002),(0,0,.011),ink,.0008)
        part("Lid",(.3058,.205,.0038),(0,0,.0139),alloy,.0018)
        for x in [-.105,.105]:
            part("Hinge",(.042,.009,.012),(x,.100,.0095),ink,.002)
            part("Port",(.012,.001,.004),(x,-.1025,.005),ink,.0004)
        for i in range(4):
            part("Inlay",(.003,.026,.0003),((i-1.5)*.007,0,.0159),ink,.0001).rotation_euler.z=-.3
    else:
        part("Bumper",(.075,.151,.011),(0,0,.0055),case,.005)
        part("Bezel",(.071,.146,.002),(0,0,.011),ink,.0009)
        part("Screen",(.065,.135,.001),(0,0,.012),glass,.0004)
        part("Speaker",(.014,.002,.001),(0,.07,.012),alloy,.0004)
# Use the same chassis with the hinge open when seated at a workstation.
group=bpy.data.objects.new("Working",None)
bpy.context.collection.objects.link(group)
for part_name in ("Base","Hinge","Hinge.001","Port","Port.001"):
    obj=bpy.data.objects[part_name].copy()
    bpy.context.collection.objects.link(obj)
    obj.parent=group
part("Trackpad",(.105,.057,.0007),(0,-.065,.0105),ink,.0003)
part("Keyboard",(.271,.104,.001),(0,.027,.0105),ink,.0004)
keys=finish("Keys",(.075,.082,.089))
for row in range(5):
    for col in range(14):
        if row==0 and 3<col<10:
            if col!=7:
                continue
            w=.112
        else:
            w=.017
        center=((col-6.5)*.019,.027+(row-2)*.02,.0118)
        if w>.02 or not (row or col):
            part("Key",(w,.016,.0015),center,keys,.0006)
        else:
            key=bpy.data.objects["Key"].copy()
            key.location=center
            bpy.context.collection.objects.link(key)
for name,dimensions,center,mat in [
    ("Shell",(.306,.005,.205),(0,.121,.11),alloy),
    ("Rim",(.302,.002,.199),(0,.117,.109),ink),
    ("Display",(.294,.001,.166),(0,.114,.113),glass)
]:
    part(name,dimensions,center,mat,.00045).rotation_euler.x=-.205
bpy.ops.wm.save_as_mainfile(filepath=str(root/"tools/device-models.blend"))
bpy.ops.export_scene.gltf(filepath=str(root/"public/assets/device-models.glb"),export_format="GLB",export_cameras=False,export_texcoords=False)
