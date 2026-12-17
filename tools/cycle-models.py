import bpy as b, math as m, os
from mathutils import Vector as V
b.ops.wm.read_factory_settings(use_empty=True)
def group(name,parent=None,pos=(0,0,0)):
 o=b.data.objects.new(name,None);b.context.collection.objects.link(o);o.parent=parent;o.location=pos;return o
mats={}
black='171b22';steel='8897a2';green='65ce28';white='f2eee1';blue='233140';red='c74729'
def finish(p,c,s):
 o=b.context.object;o.parent=p;o.scale=s
 if c not in mats:
  a=b.data.materials.new(c);a.diffuse_color=[(n/255)**2.2 for n in bytes.fromhex(c)]+[1];a.metallic=.64 if c==steel else .12;a.roughness=.46;a.use_nodes=True
  shader=a.node_tree.nodes.get('Principled BSDF')
  shader.inputs['Base Color'].default_value=a.diffuse_color
  shader.inputs['Roughness'].default_value=.48
  shader.inputs['Metallic'].default_value=.45 if c==steel else .03
  mats[c]=a
 o.data.materials.append(mats[c])
 return o
def egg(p,c,x,y,z,w,d,h):
 b.ops.mesh.primitive_uv_sphere_add(segments=16,ring_count=10,location=(x,y,z));return finish(p,c,(w,d,h))
def rod(p,c,a,d,r):
 v=V(d)-V(a);b.ops.mesh.primitive_cylinder_add(vertices=12,radius=r,depth=v.length,location=(V(a)+V(d))/2);o=finish(p,c,(1,1,1));o.rotation_euler=v.to_track_quat('Z','Y').to_euler();return o
for motor in [False,True]:
 k='moto' if motor else 'bike';p=group(k);L=.745 if motor else .57;R=.326 if motor else .35
 for side in [-1,1]:
  w=group(k+('Front' if side>0 else 'Rear'),p,(0,L*side,R))
  t=(.065 if side>0 else .075) if motor else .032
  for rad,tube,c in [(R-t,t,black),(R-2*t,.014,steel)]:
   b.ops.mesh.primitive_torus_add(major_radius=rad,minor_radius=tube,major_segments=80,minor_segments=16,rotation=(0,m.pi/2,0));tire=finish(w,c,(1,1,1))
   if c==black:tire.name=w.name+"Tire"
  for i in range(10 if motor else 24):
   a=i*m.tau/(10 if motor else 24);rod(w,blue if motor else steel,(0,0,0),(0,rad*m.sin(a),rad*m.cos(a)),.014 if motor else .003)
  rod(w,steel if motor else green,(-.1,0,0),(.1,0,0),.062)
  if motor:rod(w,steel,(.048,0,0),(.061,0,0),.148 if side>0 else .120).name=w.name+"Disc"
  for i in range(-6,6):
   def arc(j):return (0,L*side+(R+.022)*m.sin(j*.17),R+(R+.022)*m.cos(j*.17))
   rod(p,blue if motor else green,arc(i),arc(i+1),.028 if motor else .016)
  x=side*(.115 if motor else .06)
  rod(p,steel if motor else green,(x,L,R),(x,.39,1.03),.028)
  rod(p,black if motor else white,(x,-L,R),(x,-.1,.31),.035)
  rod(p,blue,(x,-L,R),(x,-.49,.65),.026)
  rod(p,black,(0,.39,1.03),(side*(.405 if motor else .34),.255,1.06),.022)
  if motor:
   rod(p,steel,(x,.33,1),(side*.36,.38,1.22),.009);egg(p,black,side*.36,.38,1.22,.067,.024,.046)
   rod(p,blue,(x,-.51,.68),(x,.39,.91),.038)
   rod(p,black,(x,.32,.6),(x,.18,.18),.034)
   rod(p,black,(x,.18,.18),(x,-.21,.205),.034)
   rod(p,black,(x,.32,.6),(x,.39,.91),.033)
 if motor:
  rod(p,black,(-.115,.453,.897),(.115,.453,.897),.026)
  rod(p,black,(0,.445,.897),(0,.551,.897),.091)
  rod(p,steel,(0,.545,.897),(0,.561,.897),.086)
  rod(p,black,(.19,-.12,.189),(.19,.186,.178),.032)
  rod(p,black,(.19,.186,.178),(.142,.24,.464),.032)
  egg(p,'222730',0,.16,.804,.183,.298,.131).rotation_euler.x=.32
  egg(p,blue,0,-.05,.439,.19,.255,.226)
  for i in range(6):egg(p,'525965',0,.116,.42+i*.036,.183,.137,.013)
  rod(p,steel,(-.176,-.045,.355),(.176,-.045,.355),.129)
  rod(p,black,(.19,-.12,.189),(.19,-.88,.305),.069).name="Muffler"
  # Rear hanger terminates 1.134 m behind the midpoint, clear of the tire.
  for side in [-1,1]:
   x=.073*side
   rod(p,black,(x,-.90,.641),(x,-1.081,.595),.014)
   rod(p,black,(x,-1.081,.595),(x,-1.122,.485),.012)
   rod(p,blue,(side*.125,-.50,.64),(side*.192,-.335,.344),.018)
   rod(p,steel,(side*.124,-.16,.54),(side*.192,-.335,.344),.016)
   for label,y,z in [('Passenger',-.335,.344),('Driver',.005,.234)]:
    rod(p,steel,(side*.173,y,z),(side*.296,y,z),.012)
    rod(p,'303337',(side*.201,y,z),(side*.293,y,z),.015).name=label+'Peg'+('R' if side>0 else 'L')
  b.ops.mesh.primitive_cube_add(size=2,location=(0,-1.104,.535))
  plate=finish(p,'c1c6bc',(.091,.004,.05));plate.rotation_euler.x=-.34;plate.name='Plate'
  egg(p,red,0,-1.121,.472,.03,.009,.019)
  egg(p,black,0,-.525,.713,.166,.187,.056)
 else:
  rod(p,white,(0,-.1,.31),(0,.425,.826),.078);rod(p,steel,(0,-.1,.31),(0,-.24,.89),.035)
  egg(p,blue,0,-.55,.52,.07,.286,.161)
  egg(p,red,0,.619,1.041,.131,.132,.056).name='bikeBag'
  b.ops.mesh.primitive_cone_add(vertices=8,radius1=.167,radius2=.218,depth=.242,location=(0,.619,.916));finish(p,green,(1,1,1))
  rod(p,steel,(-.15,-.1,.31),(.15,-.1,.31),.051)
 egg(p,black,0,-.222,.64 if motor else .89,.155,.198,.05).name=k+"Seat"
 egg(p,'fff8cf',0,.556 if motor else .804,.897,.078,.04,.076).name=k+'Light'
 egg(p,'ff2211',0,-L-.16,.65,.066,.035,.039).name=k+'Brake'
 rod(group(k+'Stand',p),black,(0,-.19,.31),(-.25,-.23,0),.014)
 if not motor:
  for sign,side in [(-1,'Left'),(1,'Right')]:
   x=.145*sign
   rod(p,steel,(x,-.1,.31),(x,-.1,.31+sign*.15),.017).name='Crank'+side
   egg(p,black,x,-.1,.31+sign*.15,.062,.048,.014).name='Pedal'+side
  continue
 group('RiderPalm',p,(-.31,.261,1.06))
 q=group('motoGuest',p)
 egg(q,blue,0,-.56,.79,.158,.139,.104)
 egg(q,red,0,-.517,1.06,.206,.146,.302).rotation_euler.x=-.17
 egg(q,'af785c',0,-.47,1.44,.103,.113,.136)
 egg(q,white,0,-.48,1.48,.139,.144,.138)
 egg(q,blue,0,-.397,1.461,.132,.092,.077)
 for s in [-1,1]:
  foot=(s*.248,-.335,.410)
  knee=(s*.245,-.31,.651)
  rod(q,blue,(s*.102,-.56,.79),knee,.083)
  rod(q,blue,knee,foot,.062)
  egg(q,black,*foot,.067,.125,.051).name='GuestBoot'+('R' if s>0 else 'L')
  elbow=(s*.279,-.396,1.007);hand=(s*.191,-.19,1)
  rod(q,red,(s*.129,-.491,1.23),elbow,.072)
  rod(q,red,elbow,hand,.055)
  egg(q,black,*hand,.061,.061,.061)
q=group('PlayerHelmet')
egg(q,'e4aa39',0,.024,.252,.144,.171,.115)
egg(q,black,0,.024,.214,.146,.172,.089)
egg(q,'e4aa39',0,.024,.25,.148,.174,.109)
for sign in [-1,1]:
 egg(q,black,sign*.111,.009,.151,.03,.08,.081)
 rod(q,black,(sign*.11,.035,.13),(sign*.053,.096,.033),.012)
rod(q,black,(-.053,.096,.033),(.053,.096,.033),.012)
q=group('IgnitionKey')
rod(q,steel,(0,0,-.045),(0,0,.018),.006)
egg(q,'e4aa39',0,0,.029,.027,.012,.025)
b.ops.mesh.primitive_torus_add(major_radius=.027,minor_radius=.003,rotation=(m.pi/2,0,0),location=(0,0,.068));finish(q,steel,(1,1,1))
q=group('Nozzle')
rod(q,green,(0,0,0),(0,0,.20),.042)
rod(q,steel,(0,0,0),(0,0,-.105),.016)
rod(q,black,(0,0,.04),(.08,0,.04),.014)
rod(q,black,(.08,0,.04),(0,0,.18),.014)
q=group('Waiting')
egg(q,blue,0,0,.875,.158,.139,.104)
egg(q,red,0,.043,1.145,.206,.146,.302)
egg(q,'af785c',0,.05,1.525,.103,.113,.136)
helmet=group('WaitingHelmet',q)
egg(helmet,white,0,.04,1.565,.139,.144,.138)
egg(helmet,blue,0,.123,1.546,.132,.092,.077)
for s in [-1,1]:
 x=.117*s
 rod(q,blue,(x,0,.88),(x,.03,.45),.083).name='WaitHip'+('L' if s<0 else 'R')
 rod(q,blue,(x,.03,.45),(x,0,.05),.062).name='WaitCalf'+('L' if s<0 else 'R')
 egg(q,black,x,.04,.051,.067,.125,.051).name='WaitFoot'+('L' if s<0 else 'R')
 rod(q,red,(s*.16,0,1.3),(s*.246,0,1.02),.07).name='WaitUpper'+('L' if s<0 else 'R')
 rod(q,red,(s*.246,0,1.02),(s*.233,.06,.82),.055).name='WaitLower'+('L' if s<0 else 'R')
 egg(q,black,s*.233,.06,.82,.06,.06,.06).name='WaitPalm'+('L' if s<0 else 'R')
b.context.preferences.filepaths.save_version=0
b.ops.wm.save_as_mainfile(filepath=os.path.abspath('tools/cycles.blend'))
b.ops.export_scene.gltf(filepath=os.path.abspath('public/cycles.glb'),export_format='GLB')
