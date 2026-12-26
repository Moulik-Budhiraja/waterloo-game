# blender -b -t 2 -P tools/things/office-furniture/build.py
import bpy as b, math, pathlib, mathutils
from math import sin, cos, pi
out=pathlib.Path(__file__).resolve().parents[3]/'public/assets/things/office-furniture'
b.ops.wm.read_factory_settings(use_empty=True)
mats={}
for name,col,r in [('cloth','659377',.89),('wood','E0C39C',.57),('steel','989B9C',.36),('graphite','30373B',.41),('rubber','181B20',.68),('screen','39556B',.28),('floor','A09789',.86),('edge','855B3D',.57)]:
 m=b.data.materials.new(name);m.diffuse_color=[(v/255)**2.2 for v in bytes.fromhex(col)]+[1];m.roughness=r;mats[name]=m
 m.use_nodes=True
 bsdf=m.node_tree.nodes.get('Principled BSDF')
 bsdf.inputs['Base Color'].default_value=m.diffuse_color
 bsdf.inputs['Roughness'].default_value=r
def start(name):
 global parent
 parent=b.data.objects.new(name,None);b.context.collection.objects.link(parent)
def pos(x,y,z):return mathutils.Vector((x,-z,y))*.001
def finish(o,m):
 o.data.materials.append(mats[m]);o.parent=parent
def box(m,x,y,z,w,h,d,r=0,a=0):
 b.ops.mesh.primitive_cube_add(size=1,location=pos(x,y,z))
 o=b.context.object;o.dimensions=(w*.001,d*.001,h*.001)
 b.ops.object.transform_apply(location=False,rotation=False,scale=True);o.rotation_euler.z=a
 if r:
  mod=o.modifiers.new('round','BEVEL');mod.width=r*.001;mod.segments=2 if r>=10 else 1
 finish(o,m)
def rod(m,p,q,r,n=10):
 v=pos(*q)-pos(*p)
 b.ops.mesh.primitive_cylinder_add(vertices=n,radius=r*.001,depth=v.length,location=pos(*p)+v/2)
 o=b.context.object;o.rotation_euler=v.to_track_quat('Z','Y').to_euler();finish(o,m)
def cable(points):
 for p,q in zip(points,points[1:]):rod('rubber',p,q,5,6)
for era in ['classic','modern']:
 old=era=='classic';frame='steel' if old else 'graphite'
 start(era+'Chair')
 box('cloth',0,430,0,480,62,440,29)
 box('graphite',0,392,0,424,24,380,11)
 box('graphite',0,358,0,170,50,215,6)
 rod('steel',(0,140,0),(0,350,0),24,16);rod('graphite',(0,65,0),(0,225,0),30,16)
 for i in range(5):
  a=i*2*pi/5
  def wheel(t,y,r=315):return (sin(a)*r+cos(a)*t,y,-cos(a)*r+sin(a)*t)
  rod(frame,wheel(0,111,15),wheel(0,65),20,8)
  rod('graphite',wheel(0,20),wheel(0,68),8,8)
  for s in [-1,1]:
   rod('rubber',wheel(3*s,20),wheel(12*s,20),20,12)
   rod('steel',wheel(12*s,20),wheel(12.5*s,20),8,8)
 for s in [-1,1]:
  box('graphite',s*160,362,80,150,12,38,4)
  rod(frame,(s*95,376,-130),(s*170,554,-254),13)
  rod(frame,(s*170,554,-254),(s*197,987,-273),13)
 if old:
  for y,h in [(657,200),(898,264)]:box('cloth',0,y,-260,440,h,80,34)
 else:
  for s in [-1,1]:box(frame,s*209,791,-249,22,478,34,10)
  for y in [561,1019]:box(frame,0,y,-249,410,22,34,10)
  for j in range(30):box('cloth',0,575+15*j,-234-abs(j-7)*1.6,406,13,5)
  box('cloth',0,680,-237,396,85,34,15)
 for kind in ['Bench','Executive','Lift']:
  ex=kind=='Executive';lift=kind=='Lift';w,d=(1900,900) if ex else (1600,750)
  start(era+kind)
  for s in [-1,1]:
   if ex:
    box('wood',s*920,355,450,60,710,900,3)
    if not old:box(frame,s*920,43,450,60,70,880,2)
   elif lift:
    box(frame,s*700,12.5,375,80,25,650,6)
    box(frame,s*700,304,375,80,558,80,3)
   else:
    for z in [80,670]:box(frame,s*730,355,z,60,710,60,3)
    box(frame,s*730,683,375,54,50,530,2)
  if lift:
   start(era+'Drive')
   for s in [-1,1]:
    box('steel' if old else frame,s*700,450,375,66,520,66,3)
    box(frame,s*700,691,375,78,38,565,3)
   box('rubber',550,725,2,40,20,3,1)
   for x,k in [(541,1),(559,-1)]:
    for s in [-1,1]:rod('steel',(x+s*5,725-3*k,0),(x,725+3*k,0),1)
  box('edge',0,712,d/2,w,4,d,2)
  box('wood',0,727,d/2,w,26,d,2)
  rod('graphite',(w/2-100,739,d-100),(w/2-100,740.2,d-100),30,20)
  box('rubber',w/2-100,740.4,d-100,46,1,12)
  if ex:
   box('wood',0,422,815,1780,576,30,2)
   box(frame,0,655,865,1780,10,70)
  else:
   box(frame,0,625,690,1300,10,120,2)
   box(frame,0,670,745,1300,80,10,2)
   box(frame,0,645,635,1300,30,10,2)
   for x in [-530,530]:box(frame,x,680,641,32,60,10)
   cable([(525,636,687),(455,564,687),(390,543,687),(330,553,687),(260,636,687)])
 for name,w in [('Back',2200),('Return',1500)]:
  start(era+name);h=1600 if old else 1200
  box('cloth',0,h/2+32,0,w-34,h-98,54,5 if old else 20)
  for s in [-1,1]:
   box(frame,s*(w/2-9),h/2+10,0,18,h-20,60,3)
   box(frame,s*(w/2-95),10,0,170,20,56,2)
  for y in [55,h-8]:box(frame,0,y,0,w-36,16,60,3)
  box(frame,0,737,0,w-36,20,60)
  box('graphite',0,99,0,w-36,68,60)
start('Monitor')
box('graphite',0,7,0,265,14,196,6);box('graphite',0,144,45,45,265,36,5)
box('graphite',0,295,0,552,328,32,7);box('screen',0,296,-16,536,308,2)
start('Platform');box('floor',0,-30,0,12000,60,12000)
start('Lead');rod('rubber',(700,0,712),(700,620,712),5,8)
start('Plug');box('graphite',700,12,712,70,24,64,4)
b.ops.export_scene.gltf(filepath=str(out/'stations.glb'),export_apply=True,export_format='GLB')
