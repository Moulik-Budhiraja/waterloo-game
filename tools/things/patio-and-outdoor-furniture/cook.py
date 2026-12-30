# blender -b -t 1 -P cook.py -- /absolute/path/to/cook.glb
import bpy,sys,math
bpy.ops.wm.read_factory_settings(use_empty=True)
materials={}
def part(name,colour,r,h,x=0,y=0,z=0,n=16,top=None):
    bpy.ops.mesh.primitive_cone_add(vertices=n,radius1=r,radius2=r if top is None else top,depth=h,location=(x,-z,y))
    obj=bpy.context.object
    if colour not in materials:
        m=materials[colour]=bpy.data.materials.new(colour)
        m.diffuse_color=tuple((int(colour[i:i+2],16)/255)**2.2 for i in [0,2,4])+(1,)
        m.roughness=.42
    obj.data.materials.append(materials[colour])
    obj.name=name
    return obj
part('pan','242628',.096,.019,y=.010,top=.106)
part('raw','b15d4b',.069,.019,y=.028,top=.062)
part('meal','85462d',.067,.016,y=.026,top=.058)
for i in range(5):
    part('sear','422419',.002,.097,x=(i-2)*.017,y=.034,n=5).rotation_euler.x=math.pi/2
part('handle','242628',.012,.14,y=.022,z=.159,n=8).rotation_euler.x=math.pi/2
part('cylinder','c7cdca',.124,.284,y=.162)
part('shoulder','c7cdca',.124,.052,y=.33,top=.064)
part('collar','a3acab',.056,.051,y=.38)
part('base','727b7b',.09,.02,y=.01)
part('valve','b09355',.022,.028,y=.418,n=8)
for i in range(8):part('jet','579bd4',.016,.057,y=.029,z=(i-3.5)*.043,n=6,top=.002)
bpy.ops.export_scene.gltf(filepath=sys.argv[-1],export_format='GLB',export_yup=True,export_cameras=False,export_lights=False)
