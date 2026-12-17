import bpy as b, math, os
b.ops.wm.read_factory_settings(use_empty=True)
def material(name,c):
 m=b.data.materials.new(name);m.use_nodes=True;m.node_tree.nodes.get('Principled BSDF').inputs['Base Color'].default_value=(*c,1);return m
steel=material('Anodized',(.28,.33,.37))
dark=material('Rubber',(.018,.022,.026))
yellow=material('Edge',(.96,.63,.025))
blue=material('Fabric',(.018,.11,.27))
def root(n):
 o=b.data.objects.new(n,None);b.context.collection.objects.link(o);return o
def box(x,y,z,a,d,h,m):
 b.ops.mesh.primitive_cube_add(size=1,location=(x,-z,y));o=b.context.object;o.dimensions=(a,h,d);o.parent=p;o.data.materials.append(m)
p=root('Ramp')
box(0,0,0,.94,.028,1.22,steel)
for i in [-1,1]:box(i*.45,.022,0,.04,.035,1.22,yellow)
for i in range(-10,11):box(0,.015,i*.054,.81,.004,.011,dark)
p=root('Chair')
box(0,.48,0,.48,.048,.45,blue);box(0,.7,.21,.48,.44,.047,blue)
for k in [-1,1]:
 box(k*.24,.46,0,.027,.41,.4,steel);box(k*.24,.68,0,.046,.04,.36,dark)
 for r,y,z in [(.285,.3,.091),(.071,.083,-.27)]:
  b.ops.mesh.primitive_torus_add(major_radius=r,minor_radius=.015 if r>.1 else .012,location=(k*.308,-z,y),rotation=(0,math.pi/2,0))
  o=b.context.object;o.parent=p;o.data.materials.append(dark)
  for j in range(8):
   box(k*.308,y,z,.009,.009,2*r,steel);b.context.object.rotation_euler.x=j*math.pi/8
 box(k*.145,.12,-.35,.16,.033,.17,steel)
p=root('Backrest')
box(.86,1.04,1.04,.055,1.56,.055,steel)
box(.84,1.43,.89,.05,.048,.34,steel)
box(.81,1.38,.81,.11,.76,.46,blue)
box(.82,1.78,.81,.12,.047,.46,yellow)
for x in [-.42,.09]:
 box(x,.91,1.19,.46,.54,.09,blue)
 box(x,.61,1.19,.46,.05,.105,steel)
p=root('Stabilizer')
for x in [.20,.26]:
 box(x,.645,1.115,.038,.04,.22,dark)
box(.23,.645,1.004,.098,.044,.044,dark)
box(.26,.645,1.18,.074,.063,.069,steel)
b.ops.wm.save_as_mainfile(filepath=os.path.join(os.path.dirname(__file__),'equipment.blend'))
b.ops.export_scene.gltf(filepath=os.path.abspath('public/assets/equipment.glb'),export_format='GLB')
