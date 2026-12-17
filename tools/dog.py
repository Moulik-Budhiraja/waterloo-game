import bpy as b, math, os, json, struct
from math import sin,cos,pi,sqrt
from mathutils import Vector
b.ops.wm.read_factory_settings(use_empty=True)
S=b.context.scene
S.unit_settings.system='METRIC'
S.render.fps=30
S.frame_start=1
S.frame_end=31
def mat(name,col,r=.78):
 m=b.data.materials.new(name);m.use_nodes=True
 p=m.node_tree.nodes.get('Principled BSDF')
 p.inputs['Base Color'].default_value=(*col,1)
 p.inputs['Roughness'].default_value=r
 return m
gold=mat('Honey',(.75,.345,.093))
light=mat('Wheat',(.94,.558,.213))
cream=mat('Butter',(.99,.713,.386))
red=mat('Amber',(.51,.181,.038))
dark=mat('Lip',(.053,.022,.014))
black=mat('Nose',(.016,.011,.009),.38)
iris=mat('Chestnut',(.135,.046,.009),.25)
eye=mat('Pupil',(.004,.002,.002),.16)
white=mat('Catchlight',(1,1,1))
teal=mat('Pine',(.013,.142,.14))
brass=mat('Brass',(.88,.45,.09),.29)
brass.node_tree.nodes.get('Principled BSDF').inputs['Metallic'].default_value=.7
def obj(name,data,pos,parent):
 o=b.data.objects.new(name,data);S.collection.objects.link(o);o.parent=parent;o.location=pos
 return o
body=obj('Withers',None,(0,0,0),None)
def loft(name,rows,m=gold,n=14,parent=body,yaxis=False,pos=(0,0,0)):
 # axial station, lateral centre, other centre, radii
 v=[];f=[]
 for i,(a,x,h,w,d) in enumerate(rows):
  for j in range(n):
   t=2*pi*j/n;u=x+w*cos(t);q=h+d*sin(t)
   v.append((u,a,q) if yaxis else (u,q,a))
   k=i*n+j;l=i*n+(j+1)%n
   if i:f.append((k-n,l-n,l,k))
 f.extend([tuple(reversed(range(n))),tuple(range(len(v)-n,len(v)))])
 if yaxis:f=[p[::-1] for p in f]
 me=b.data.meshes.new(name);me.from_pydata(v,[],f);me.materials.append(m)
 for p in me.polygons:p.use_smooth=True
 return obj(name,me,pos,parent)
def oval(name,pos,r,m,parent=body,n=10,k=7,tilt=0):
 rows=[]
 for i in range(k):
  t=pi*((i+.08)/(k-.84)-.5)
  rows.append((r[2]*sin(t),0,0,r[0]*cos(t),r[1]*cos(t)))
 o=loft(name,rows,m,n,parent,pos=pos);o.rotation_euler.x=tilt
 return o
def ring(name,pos,R,r,m,parent,rot=0):
 b.ops.mesh.primitive_torus_add(major_segments=24,minor_segments=6,major_radius=R,minor_radius=r)
 o=b.context.object;o.name=name;o.parent=parent;o.location=pos;o.rotation_euler.x=rot;o.data.materials.append(m)
 for p in o.data.polygons:p.use_smooth=True
 return o
trunk=loft('Rib cage',[(a,0,h,w,d) for a,h,w,d in [
(-.38,.409,.015,.019),(-.357,.406,.074,.087),(-.31,.409,.109,.119),(-.243,.41,.119,.13),(-.15,.417,.104,.115),(-.085,.407,.101,.118),(.03,.393,.114,.143),(.135,.384,.128,.16),(.22,.389,.125,.161),(.278,.399,.107,.14),(.328,.407,.077,.106),(.352,.419,.025,.041)]],gold,20,yaxis=True)
loft('Ruff',[(z,0,y,w,d) for z,y,w,d in [(.291,.259,.04,.048),(.35,.25,.103,.108),(.424,.238,.127,.143),(.493,.234,.116,.141),(.55,.266,.097,.109),(.604,.301,.083,.088),(.67,.33,.07,.061)]],light,18)
oval('Bib',(0,.325,.4),(.086,.061,.128),cream,tilt=-.17)
for i in range(-3,4):
 oval('Feather',(i*.021,.349-.003*i*i,.342+.006*i*i),(.021,.023,.074),cream,n=7,k=5,tilt=-.28)
neck=obj('Collar joint',None,(0,.293,.574),body);neck.rotation_euler.x=-.48
loft('Woven collar',[(z,0,0,w,w+.008) for z,w in [(-.019,.097),(-.017,.101),(.017,.101),(.019,.097)]],teal,24,neck)
ring('Lead loop',(0,-.129,0),.024,.004,brass,neck).rotation_euler=(0,pi/2,0)
oval('Clasp',(0,-.107,0),(.014,.011,.012),brass,neck)
oval('Tag',(0,.112,-.025),(.017,.005,.021),brass,neck)
head=obj('Head',None,(0,.337,.657),body)
loft('Skull',[(a,0,h,w,d) for a,h,w,d in [(-.112,.006,.02,.025),(-.092,.01,.073,.072),(-.042,.01,.105,.1),(.013,.008,.112,.109),(.062,.003,.102,.099),(.099,-.006,.082,.077),(.12,-.016,.067,.054),(.155,-.025,.055,.041),(.191,-.028,.047,.035),(.21,-.032,.033,.022)]],gold,20,head,True)
oval('Chin',(0,.135,-.076),(.055,.073,.025),cream,head,14)
oval('Smile',(0,.149,-.063),(.06,.071,.019),dark,head,16)
ears=[]
for s in [-1,1]:
 oval('Flew',(.024*s,.16,-.045),(.039,.063,.032),light,head,14)
 oval('Brow',(.055*s,.087,.048),(.032,.016,.011),light,head)
 for name,y,z,r,m in [('Lid',.098,.021,.022,dark),('Iris',.103,.021,.018,iris),('Pupil',.111,.021,.013,eye),('Glint',.122,.027,.004,white)]:
  oval(name,(s*.056,y,z),(r,r*.84,r*.93),m,head,12)
 ears.append(loft('Drop ear',[(z,s*x,y,w,d) for z,x,y,w,d in [(-.173,.015,-.028,.009,.012),(-.158,.023,-.023,.019,.035),(-.12,.03,-.013,.023,.052),(-.069,.027,-.006,.024,.059),(-.018,.016,0,.024,.055),(.009,0,-.008,.02,.036),(.016,-.01,-.011,.012,.018)]],red,12,head,pos=(s*.094,.003,.065)))
oval('Nose',(0,.214,-.019),(.044,.025,.026),black,head,16,9)
for s in [-1,1]:oval('Nostril',(s*.021,.235,-.017),(.009,.004,.006),eye,head,8,5)
tail=obj('Tail base',None,(0,-.318,.469),body)
loft('Plume',[(a,0,z,w,d) for a,z,w,d in [(-.459,-.119,.004,.006),(-.43,-.14,.015,.022),(-.39,-.152,.024,.038),(-.33,-.151,.034,.052),(-.268,-.131,.039,.059),(-.2,-.096,.042,.063),(-.13,-.054,.042,.059),(-.07,-.02,.041,.048),(0,0,.039,.037)]],light,12,tail,True)
for i in range(12):
 a=.09+.024*i
 z=-.15*sin((a-.04)*4.9)
 oval('Tail fringe',(0,-a,z-.029),(.026-.0009*i,.022,.084-.002*i),cream if i%4==0 else light,tail,8,6,-.88-.042*i)
legs=[]
for front in (True,False):
 for s in (-1,1):
  x=s*(.086 if front else .09);y=.202 if front else -.259
  upper=loft('Arm' if front else 'Thigh',[(z,0,0,r,r*1.24) for z,r in [(-.237,.019),(-.214,.04),(-.16,.049),(-.096,.061),(-.032,.065),(.022,.055),(.06,.03),(.067,.012)]],gold,12,None)
  lower=loft('Forearm' if front else 'Shank',[(z,0,0,r,r*1.1) for z,r in [(-.233,.014),(-.212,.026),(-.168,.025),(-.09,.031),(-.032,.042),(0,.039),(.024,.017)]],light,12,None)
  heel=oval('Pastern',(0,0,0),(.024,.025,.063),light,None)
  paw=oval('Paw',(0,0,0),(.039,.052,.031),light,None,12)
  for i in [-1,0,1]:oval('Toe',(.021*i,.034-.006*i*i,-.008),(.016,.029,.023),cream,paw,8,6)
  legs.append((front,s,x,y,upper,lower,heel,paw))
def key(o,prop='location'):
 o.keyframe_insert(data_path=prop)
def segment(o,a,c,L):
 o.location=a;o.rotation_euler.x=math.atan2(c.y-a.y,a.z-c.z);o.scale.z=(c-a).length/L
 for p in ['location','rotation_euler','scale']:key(o,p)
for frame in range(1,32):
 S.frame_set(frame);t=(frame-1)%30/30;u=2*pi*t
 bob=.007*sin(2*u);sway=.009*cos(u)
 body.location=(sway,0,bob);key(body)
 head.rotation_euler=(.046*sin(2*u-.7),0,.035*sin(u));key(head,'rotation_euler')
 for e in ears:e.rotation_euler.x=.098*sin(2*u-1);key(e,'rotation_euler')
 tail.rotation_euler=(.067*sin(2*u),0,.31*sin(u+.3));key(tail,'rotation_euler')
 for front,s,x,y,upper,lower,heel,paw in legs:
  p=(t+(.5 if s>0 else 0)-(.25 if front else 0))%1
  q=max(0,(p-.6)/.4)
  dy=.142*(1-2*p/.6) if not q else -.142*cos(pi*q)
  lift=.062*sin(pi*q)**2
  foot=Vector((x,y+dy+.009,.031+lift))
  paw.location=foot;key(paw)
  ankle=foot+Vector((0,-.026 if front else -.066,.077 if front else .105))
  hip=Vector((x+sway,y,.452+bob))
  d=ankle-hip;L=d.length
  joint=hip+d*.5+Vector((0,d.z,-d.y)).normalized()*(1 if front else -1)*sqrt(max(.0004,(.206 if front else .208)**2-L*L/4))
  segment(upper,hip,joint,.212);segment(lower,joint,ankle,.212)
  segment(heel,(ankle+foot)*.5,foot,.047)
S.frame_set(1)
output=os.path.abspath(os.path.join(os.path.dirname(__file__),"../public/assets/dog.glb"))
b.ops.export_scene.gltf(filepath=output,export_yup=True,export_animation_mode='SCENE',export_optimize_animation_size=True)
with open(output,'rb') as file:
 file.seek(12);size=struct.unpack('<I',file.read(4))[0];file.read(4);g=json.loads(file.read(size))
print('TRIS',sum(g['accessors'][p['indices']]['count']//3 for m in g['meshes'] for p in m['primitives']),len(g['animations']))
with open(output,'rb') as file:
 file.seek(20+size);binary=file.read()
clip=dict(name='Walk',channels=[],samplers=[])
for a in g['animations']:
 for c in a['channels']:
  c['sampler']+=len(clip['samplers']);clip['channels'].append(c)
 clip['samplers']+=a['samplers']
g['animations']=[clip]
data=json.dumps(g,separators=(',',':')).encode()
data+=b' '*(-len(data)%4)
with open(output,'wb') as file:
 file.write(struct.pack('<4sIII4s',b'glTF',2,20+len(data)+len(binary),len(data),b'JSON')+data+binary)
b.ops.wm.read_factory_settings(use_empty=True)
S=b.context.scene;S.render.fps=30
b.ops.import_scene.gltf(filepath=output)
meshes=[o for o in S.objects if o.type=='MESH']
for frame in range(1,32):
 S.frame_set(frame)
 pts=[o.matrix_world@v.co for o in meshes for v in o.data.vertices]
 if frame==1:
  start=pts
  print('BOUNDS',[(min(v[i] for v in pts),max(v[i] for v in pts)) for i in range(3)])
 print('CHECK',frame,round(max((b.data.objects['Rib cage'].matrix_world@v.co).z for v in b.data.objects['Rib cage'].data.vertices),4),[round(o.matrix_world.translation.z,4) for o in meshes if o.name.startswith('Paw')])
print('LOOP',max((a-c).length for a,c in zip(start,pts)))
