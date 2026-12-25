"""Inferred cab fittings. blender -b -t 1 -P tools/things/vehicle-enter-and-exit/fittings.py"""
import bpy, pathlib
bpy.ops.wm.read_factory_settings(use_empty=True)
out=pathlib.Path('public/assets/things/vehicle-enter-and-exit')
out.mkdir(parents=True,exist_ok=True)
def box(x,y,z,w,h,d,color):
    bpy.ops.mesh.primitive_cube_add(size=1,location=(x,-z,y))
    ob=bpy.context.object
    ob.dimensions=(w,d,h)
    bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
    mod=ob.modifiers.new('Edge','BEVEL')
    mod.width=.009
    mod.segments=2
    bpy.ops.object.modifier_apply(modifier=mod.name)
    attr=ob.data.color_attributes.new(name='Color',type='BYTE_COLOR',domain='CORNER')
    for c in attr.data:c.color=(*color,1)
def join(name):
    for ob in bpy.context.scene.objects:ob.select_set(ob.name.startswith('Cube'))
    bpy.ops.object.join()
    bpy.context.object.name=name
    bpy.ops.object.transform_apply(location=True,rotation=True,scale=True)
dark=(.035,.042,.053)
steel=(.31,.34,.38)
for count in [1,2]:
    for side in [-1,1]:
        for i in range(count):
            x=side*(1.22-.18*i)
            box(x,.35*(i+1)-.03,-.32,.26,.06,.78,dark)
            for j in range(3):box(x+.072*(j-1),.35*(i+1),-.32,.019,.006,.74,steel)
        box(side*.98,1.28+.18*count,.10,.045,.58,.048,steel)
    join('rises'+str(count))
for side in [-1,1]:
    box(.374*side,.78,.9,.59,.13,.48,dark)
    box(.374*side,1.03,1.16,.59,.58,.12,dark)
join('bench')
box(-.99,.96,.893,.05,.04,.18,steel)
join('pull')
box(-.995,.86,1.25,.03,.04,1.63,dark)
join('rail')
bpy.ops.export_scene.gltf(filepath=str(out/'fittings.glb'),export_format='GLB',export_vertex_color='ACTIVE',export_materials='NONE')
