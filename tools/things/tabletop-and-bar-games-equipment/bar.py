"""blender -b -t 2 -P tools/things/tabletop-and-bar-games-equipment/bar.py"""
import bpy,math,random
from pathlib import Path
from math import sin,cos,pi,tau
root=Path.cwd()/'public/assets/things'/Path(__file__).parent.name
random.seed(37)
black='171d22';red='c12c24';green='087044';cream='f4e4c1';silver='b9bcc1';wood='cead7d';teal='185054'
def rgb(h):
 return [((int(h[i:i+2],16)/255+.055)/1.055)**2.4 for i in (0,2,4)]+[1]
def start():
 bpy.ops.wm.read_factory_settings(use_empty=True)
def flush(name):
 m=bpy.data.meshes.new(name)
 m.from_pydata([(x*.001,-z*.001,y*.001) for x,y,z in vs],[],fs);m.update()
 c=m.color_attributes.new(name='finish',type='FLOAT_COLOR',domain='CORNER')
 uv=m.uv_layers.new()
 for f,col in zip(m.polygons,cs):
  for i in f.loop_indices:
   c.data[i].color=rgb(col)
   x,y,z=m.vertices[m.loops[i].vertex_index].co
   uv.data[i].uv=(x+y*.25,z+y)
 o=bpy.data.objects.new(name,m);bpy.context.collection.objects.link(o)
 mat=bpy.data.materials.new(name);mat.use_nodes=True
 nodes=mat.node_tree.nodes
 color=nodes.new('ShaderNodeVertexColor');color.layer_name='finish'
 mat.node_tree.links.new(color.outputs[0],nodes.get('Principled BSDF').inputs[0])
 m.materials.append(mat)
 vs.clear();fs.clear();cs.clear()
vs=[];fs=[];cs=[]
def face(points,col):
 fs.append(list(range(len(vs),len(vs)+len(points))));vs.extend(points);cs.append(col)
def box(x,y,z,w,h,d,c):
 pts=[(x+i*w/2,y+j*h/2,z+k*d/2) for k in (-1,1) for i,j in [(-1,-1),(1,-1),(1,1),(-1,1)]]
 for ids in [(3,2,1,0),(4,5,6,7),(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7)]:face([pts[i] for i in ids],c)
def save(name):
 import hashlib,json
 folder=root/name;folder.mkdir(exist_ok=True)
 digest=lambda path:hashlib.sha256(path.read_bytes()).hexdigest()
 objects={o.name:o for o in bpy.context.scene.objects}
 shapes={
 'face':([0,1730,-20],[450,450,40]),'wires':([0,1730,.5],[341,341,1]),
 'cabinet':([0,1050,-193.5],[600,2100,307]),'rack':([0,1280,56.5],[230,100,193]),
 'maple':([0,770,0],[3600,60,500]),'felt':([0,710,0],[3800,60,700]),
 'cradle':([0,420,0],[3800,840,700]),'dart':([0,0,72.5],[32,32,145]),'weight':([0,0,0],[58,22,58])}
 vec=lambda a:[v/1000 for v in a]
 volumes={k:math.prod(shapes[k][1]) for k in objects}
 grams=dict(bristle=5000,electronic=68000,shuffleboard=150000,weight=300,dart=22)[name]
 masses={k:max(1,int(grams*v/sum(volumes.values()))) for k,v in volumes.items()}
 masses[max(volumes,key=volumes.get)]+=grams-sum(masses.values())
 parts=[];sockets=[];levels=[];files={}
 def pose(k,center,size):return dict(id=k,center=vec(center),size=vec(size),rotation=[0,0,0,1])
 for k in objects:
  parts.append(dict(id=k,parent=None,slots=[k],pivot=[0]*3,mass=masses[k]/1000,anchor='breakaway',status='solid',shapes=[dict(pose(k,*shapes[k]),type='box')],intact=k,replacement=None))
 def socket(k,center,size=[10,10,10]):sockets.append(dict(pose(k,center,size),part=main))
 main='maple' if name=='shuffleboard' else 'face' if 'face' in objects else name
 if main=='face':
  line=2370 if name=='bristle' else 2440
  socket('bearing',[0,1730,-40] if name=='bristle' else [0,0,-193.5])
  socket('clear',[0,1200,(line+800)/2],[1200,2400,line+800])
  socket('hand',[0,1290,60]);socket('stance',[0,0,line]);socket('facing',[0,0,0])
  socket('exit',[0,1000,line+450],[600,2000,600])
 elif main=='maple':
  socket('bearing',[0,0,0]);socket('hand',[-1690,811,0]);socket('stance',[-2250,0,0]);socket('facing',[0,0,0])
  for x,k in [(-2400,'clear'),(2400,'other')]:socket(k,[x,1200,0],[1000,2400,700])
  socket('exit',[-2550,1000,0],[600,2000,600])
 else:socket('grip',shapes[main][0])
 for level in range(3):
  costs={}
  for k,o in objects.items():
   if level:continue
   o.name=f'part__{k}__{k}__l{level}'
   costs[k]=dict(triangles=sum(len(f.vertices)-2 for f in o.data.polygons),colourDraws=1,shadowDraws=1)
  if level:
   for o in list(bpy.context.scene.objects):bpy.data.objects.remove(o,do_unlink=True)
   # Ineligible fallback envelope, never used for gameplay.
   for k in objects:
    costs[k]=dict(triangles=0,colourDraws=0,shadowDraws=0)
   bpy.ops.mesh.primitive_cube_add(size=1,location=center)
   o=bpy.context.object;o.dimensions=(bounds[0],bounds[2],bounds[1]);o.name=f'part__{main}__{main}__l{level}'
   o.data.materials.append(bpy.data.materials[main]);costs[main]=dict(triangles=12,colourDraws=1,shadowDraws=1)
   objects={k:None for k in objects}
  else:
   xyz=list(zip(*(v.co for o in objects.values() for v in o.data.vertices)))
   center=[(min(a)+max(a))/2 for a in xyz]
   bounds=[round(max(xyz[i])-min(xyz[i]),6) for i in (0,2,1)]
  path=folder/f'plain-l{level}.glb'
  bpy.ops.export_scene.gltf(filepath=str(path),export_format='GLB',export_yup=True)
  files[path.name]=dict(sha256=digest(path),bytes=path.stat().st_size,textureBytes=0,parts=costs)
  levels.append(dict(bounds=bounds,maxInstances=8,eligible=level==0))
 manifest=dict(version=1,item=root.name,model=name,reference='campus-bench',origin='floor',seed=37,budget='small' if max(bounds)<=.5 else 'prop',inputs=[dict(path=f'tools/things/{root.name}/bar.py',sha256=digest(Path(__file__)))],sources=[dict(date='2026-12-26',url='https://www.royalcanadianbanquet.com/sports-activities',dimensions=bounds)],variants=[dict(id='plain',tint={},outputs=list(files))],levels=levels,parts=parts,slots=[dict(id=k) for k in objects],sockets=sockets,clips=[],joints=[],files=files)
 (folder/'manifest.json').write_text(json.dumps(manifest,indent=2)+'\n')
def disc(r,s,z,c,n=80,a=0,b=tau):
 def p(l,t):return (l*sin(t),1730+l*cos(t),z)
 for k in range(n):
  u=a+(b-a)*k/n;v=a+(b-a)*(k+1)/n
  face([p(r,u),p(r,v),p(s,v),p(s,u)] if r else [p(0,u),p(s,v),p(s,u)],c)
for electronic in (False,True):
 start()
 if electronic:
  box(0,1050,-193.5,600,2100,307,teal)
  box(0,665,-33,532,1130,15,black)
  box(0,700,-23,490,975,8,'284246')
  for i in range(13):box((i-6)*29,1130,-23,16,48,10,black)
  box(0,2020,-15,510,90,50,black)
  for x in [-145,145]:box(x,2020,12,134,37,6,'ac381f')
  for x in [-274,274]:box(x,1470,-22,18,1170,40,wood)
  flush('cabinet')
 box(0,1270,64,230,22,178,wood)
 box(0,1285,-20,230,90,40,teal)
 for x in [-52,0,52]:
  for dx in [-8,8]:box(x+dx,1286,57,6,10,16,black)
 flush('rack')
 disc(0,225,-.3,black,60);disc(0,225,-40,black,60)
 for i in range(60):
  a=i*tau/60;b=a+tau/60
  face([(225*sin(t),1730+225*cos(t),z) for t,z in [(a,0),(b,0),(b,-40),(a,-40)]],black)
 for i,num in enumerate([20,1,18,4,13,6,10,15,2,17,3,19,7,16,8,11,14,9,12,5]):
  t=i*pi/10
  for r,s,double in [(15.9,99,0),(99,107,1),(107,162,0),(162,170,1)]:
   col=(green if i%2 else red) if double else (cream if i%2 else black)
   disc(r,s,0,col,3,t-pi/20,t+pi/20)
  for j,digit in enumerate(str(num)):
   x=194*sin(t)+(j-(len(str(num))-1)/2)*14;y=1730+194*cos(t)
   for k in ['abcdef','bc','abdeg','abcdg','bcfg','acdfg','acdefg','abc','abcdefg','abcdfg'][int(digit)]:
    dx,dy=[(0,10),(5,5),(5,-5),(0,-10),(-5,-5),(-5,5),(0,0)][ord(k)-97]
    w,h=(6,1.35) if dx==0 else (1.35,5)
    face([(x+dx+u*w,y+dy+v*h,0) for u,v in [(-1,-1),(1,-1),(1,1),(-1,1)]],cream)
 disc(0,15.9,.02,green,32);disc(0,6.35,.04,red,24)
 for i in range(52):
  t=random.random()*tau;r=random.uniform(23,150)
  if 87<r<109:continue
  disc(r,r+random.uniform(3,10),.08,'49463d' if round(t*10/pi)%2==0 else 'b6a683',1,t,t+.002)
 flush('face')
 for r in [6.35,15.9,99,107,162,170]:disc(r-.5,r+.5,1,silver,20 if r<20 else 60)
 for i in range(20):
  t=(i+.5)*pi/10
  face([(r*sin(t)+w*cos(t),1730+r*cos(t)-w*sin(t),1) for r,w in [(15.9,-.5),(15.9,.5),(170,.5),(170,-.5)]],silver)
 flush('wires')
 save('electronic' if electronic else 'bristle')
def turned(profile,n,vertical=False):
 for (a,r,c),(b,s,_) in zip(profile,profile[1:]):
  for i in range(n):
   pts=[]
   for j,l,h in [(i,r,a),(i+1,r,a),(i+1,s,b),(i,s,b)]:
    x,y=l*cos(j*tau/n),l*sin(j*tau/n)
    pts.append((x,h,-y) if vertical else (x,y,h))
   face(pts,c)
start()
turned([(0,.08,silver),(25,1.4,silver),(26,4,'a49679'),(68,4,silver),(72,2,black),(145,1.5,black)],5)
for j in range(4):
 t=j*pi/2
 pts=[(r*cos(t),r*sin(t),z) for r,z in [(1,99),(16,118),(16,138),(1,145)]]
 face(pts,red)
flush('dart');save('dart')
start()
turned([(-11,0,silver),(-11,27,silver),(-9,29,silver),(4,29,silver),(6,26,red),(10,25,red),(11,22,red),(11,0,red)],24,True)
flush('weight');save('weight')
start()
box(0,710,0,3800,60,700,teal);box(0,739,0,3760,2,660,'1c423a');flush('felt')
for s in [-1,1]:
 box(1890*s,790,0,20,100,700,wood);box(0,790,340*s,3760,100,20,wood)
 box(0,819,350.1*s,3760,6,1,black)
 for x in [-1400,1400]:box(x,340,s*245,185,680,90,teal)
 box(0,621,301*s,3690,118,54,'78432e')
 for x in [-1400,1400]:box(x,76,0,192,117,401,wood)
flush('cradle')
for i in range(10):
 box(0,770,(i-4.5)*50,3600,60,49.94,['d8b277','ebca91','e5bd83','deaf70'][i%4])
for i in range(180):
 x=random.uniform(-1700,1700);z=random.uniform(-249,249);w=min(1800-abs(x),random.uniform(45,420))
 face([(x-w,800.04,z),(x,800.04,z+.55),(x+w,800.04,z)],'be925f')
for s in [-1,1]:
 for x in [900,1500,1650]:box(x*s,800.1,0,4,.15,500,'6e3220')
flush('maple');save('shuffleboard')
