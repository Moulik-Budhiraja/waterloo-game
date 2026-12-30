"""blender -b -t 2 -P tools/things/plumbing-fixtures/build.py
Dimensions and joint locations are in millimetres, rear floor datum.
"""
import bpy, bmesh, hashlib, json, sys
from math import sin, cos, pi, copysign
from pathlib import Path
root=Path(__file__).resolve().parents[3]
out=root/'public/assets/things/plumbing-fixtures'
stock=dict(close=(460,750,1035,38000,32000),compact=(400,670,980,30000,25000),
 commercial=(440,700,1150,35000,48000),pedestal=(560,460,1100,26000,23000),
 vanity=(800,540,1180,45000,58000),narrow=(500,400,1100,26000,34000),
 wall=(600,500,1100,18000,27000),kitchen=(480,460,1200,8000,22000),
 laundry=(584.2,635,1150,11000,19000),clawfoot=(1680,760,900,115000,145000),
 alcove=(1517.65,758.825,2150,36000,72000),glass=(1200,950,2150,74000,115000),
 curtain=(800,800,2150,28000,45000),level=(1600,1500,2150,48000,128000))
stock['bath']=(*stock['alcove'][:2],900,36000,72000)
def material(name,rgb,r,metal=0):
 m=bpy.data.materials.new(name);m.use_nodes=True
 s=m.node_tree.nodes.get('Principled BSDF').inputs
 s['Base Color'].default_value=[((n/255+.055)/1.055)**2.4 for n in bytes.fromhex(rgb)]+[1]
 s['Roughness'].default_value=r;s['Metallic'].default_value=metal
 if name=='Glass':
  s['Alpha'].default_value=.23;m.surface_render_method='BLENDED'
 return m

def mesh(part,verts,faces,mat,bevel=False):
 me=bpy.data.meshes.new(part)
 me.from_pydata([(x/1000,-z/1000,y/1000) for x,y,z in verts],[],faces)
 bm=bmesh.new();bm.from_mesh(me);bmesh.ops.recalc_face_normals(bm,faces=bm.faces[:])
 if bevel and lod==0:bmesh.ops.bevel(bm,geom=bm.edges[:],offset=.002,segments=1,affect='EDGES',clamp_overlap=True)
 bm.to_mesh(me)
 ob=bpy.data.objects.new(part,me);bpy.context.collection.objects.link(ob);me.materials.append(mat)
 row=parts.setdefault(part,dict(volume=0,boxes=[],triangles=0,material=mat.name))
 row['volume']+=abs(bm.calc_volume());bm.free()
 row['triangles']+=sum(len(p.vertices)-2 for p in me.polygons)
 ext=[(min(a),max(a)) for a in zip(*verts)]
 row['boxes'].append([round((l+h)/2,5) for l,h in ext]+[round(h-l,5) for l,h in ext])
 return ob
def box(p,x,y,z,w,h,d,m,b=False):
 return mesh(p,[(x+i*w/2,y+j*h/2,z+k*d/2) for i in (-1,1) for j in (-1,1) for k in (-1,1)],
 [(0,1,3,2),(4,5,7,6),(0,1,5,4),(2,3,7,6),(0,2,6,4),(1,3,7,5)],m,b)
def loft(p,x,z,rows,m,power=1,ring=False):
 n=[24,12,4][lod];v=[];f=[]
 def curve(a):return copysign(abs(a)**power,a)
 for y,w,d in rows:
  for j in range(n):
   t=j*2*pi/n;v.append((x+w*curve(cos(t))/2,y,z+d*curve(sin(t))/2))
 for i in range(len(rows) if ring else len(rows)-1):
  for j in range(n):
   a=i*n+j;b=i*n+(j+1)%n
   f.append((a,b,(b+n)%len(v),(a+n)%len(v)))
 if not ring:f.extend([list(range(n)),list(range(len(v)-n,len(v)))])
 return mesh(p,v,f,m)
def pipe(p,x,y,z,d,h,m):
 loft(p,x,z,[(y-h/2,d,d),(y+h/2,d,d)],m)
def patch(p,x,y,z):points[p]=[x,y,z]
def drain(x,y,z,d=40):
 pipe('waste',x,y+1,z,d,2,steel)
 pipe('seal',x,y+2,z,d*.6,2,dark)
 patch('waste',x,y,z)
def lever(p,x,y,z):
 pipe(p,x,y-5,z,32,24,steel);box(p,x,y+5,z,20,10,53,steel,True);patch(p,x,y,z)
def tap(x,z,base,y,top):
 pipe('feed',x,(base+y)/2,z,32,y-base,steel)
 pipe('mount',x,base+4,z,52,8,steel)
 box('outlet',x,top-10,(z+cz)/2,28,20,abs(cz-z)+14,steel,True)
 pipe('outlet',x,(y+top)/2,cz,26,top-y,steel);patch('outlet',x,y,cz)
 box('feed',x,(top+y)/2,z,24,top-y,24,steel)
def make():
 global cz
 bath=k in ['bath','clawfoot','alcove'];tray=k in ['glass','curtain','level']
 if k in ['close','compact','commercial']:
  cz=D-220
  loft('mount',0,cz-45,[(0,288,350),(24,280,340),(160,190,230),(310,300,340)],white)
  loft('shell',0,cz,[(145,192,210),(260,320,330),(405,380,440),(432,375,430),(432,310,360),(340,254,300),(220,106,136)],white)
  # Bridge the trapway and take the cistern load to the pedestal.
  box('mount',0,216,(cz-30)/2,178,294,cz-62,white,True)
  box('mount',0,358,(cz-124)/2,275,105,cz-140,white,True)
  loft('seat',0,cz,[(434,355,395),(459,360,400),(460,257,308),(434,250,300)],ivory,1,True)
  drain(0,220,cz)
  if k=='commercial':
   pipe('feed',0,730,55,46,740,steel);pipe('flush',0,1050,55,90,200,steel)
   box('mount',0,1040,14,W,64,28,steel,True)
  else:
   box('tank',0,(H+320)/2,94,W-12,H-352,185,white,True)
   box('cap',0,H-16,96,W,32,192,white,True)
   pipe('feed',S*130,190,76,26,380,steel)
  box('link',S*165,920,(D-260+55)/2,22,28,D-315,steel,True)
  box('link',S*82.5,920,55,165,28,22,steel)
  lever('valve',S*165,940,D-260);patch('seat',0,460,D-260)
 elif not bath and not tray:
  kit=k=='kitchen';lau=k=='laundry';wall=k=='wall'
  r=838.2 if lau else 850 if wall else 900
  cz=D-(290 if lau else 310 if kit else 190)
  w,d,drop=(500,490,317.5) if lau else (440,360,180) if kit else (360,250,110 if wall else 140)
  y=r-drop
  if kit:
   # Insert rear datum is 30 mm from host rear, front 110 behind host face.
   cz=260
   for a in [-1,1]:
    box('shell',a*222.5,810,cz,5,180,370,steel)
    box('shell',0,810,cz+a*182.5,440,180,5,steel)
    box('lip',a*230,902,cz,20,4,400,steel)
    box('lip',0,902,cz+a*190,440,4,20,steel)
   box('shell',0,717.5,cz,450,5,370,steel)
   pipe('mount',0,904,30,60,8,steel)
  else:
   # Rounded rectangle transitions to an oval opening and concave floor.
   m=ivory if lau else white
   loft('shell',0,cz,[(y-10,w*.62,d*.62),(r-30,w+20,d+20),(r,w+16,d+16),(r,w,d),(y+25,w*.82,d*.82),(y,w*.58,d*.58)],m,.31 if lau else 1)
   for a in [-1,1]:
    box('deck',a*(W+w)/4,r-15,cz,(W-w)/2,30,d,m,True)
   for start,end in [(0,cz-d/2),(cz+d/2,D)]:
    box('deck',0,r-15,(start+end)/2,W,30,end-start,m,True)
   if not lau and lod!=2:
    # Fill the four corners between elliptical bowl and square deck.
    for a in [-1,1]:
     for b in [-1,1]:
      arc=[(a*w/2*cos(i*pi/16),b*d/2*sin(i*pi/16)) for i in range(9)]+[(a*w/2,b*d/2)]
      mesh('deck',[(x,h,cz+z) for h in [r-30,r] for x,z in arc],[list(range(10)),list(range(10,20))]+[(i,(i+1)%10,10+(i+1)%10,i+10) for i in range(10)],m)
   if lau:
    for a in [-1,1]:
     for b in [-1,1]:
      x,z=a*258,cz+b*238
      box('leg',x,410,z,37,780,36,ivory,True);pipe('foot',x,12,z,48,24,dark)
     for i in range(3):box('rib',a*(265+8*i),r-1,cz,4,3,d,ivory)
   elif k=='pedestal':loft('foot',0,cz,[(0,170,204),(42,164,190),(132,105,120),(700,122,135),(785,210,210)],white)
   elif wall:
    box('bracket',0,760,35,510,148,70,steel,True)
    box('gutter',0,r-1,D-335,52,2,48,steel)
   else:
    box('plinth',0,55,D/2-20,W-70,110,D-90,dark)
    for a in [-1,1]:
     box('case',a*(W/2-12),482,(D-39)/2,19,776,D-39,wood)
    box('case',0,115,(D-39)/2,W-18,22,D-39,wood)
    box('front',W/4,484,D-29.5,W/2-5,764,19,wood,True)
    x=-W/4
    for lo,hi in [(102,449),(651,866)]:box('front',x,(lo+hi)/2,D-29.5,W/2-5,hi-lo,19,wood,True)
    box('drawer',x,550,D-29.5,W/2-5,194,19,wood,True)
    box('drawer',x,550,D-10,145,16,20,steel,True)
    box('drawer',x,464,D-164,204,12,250,wood)
    for a in [-1,1]:box('drawer',x+96*a,550,D-164,12,160,250,wood)
    box('drawer',x,550,D-295,204,160,12,wood)
    patch('drawer',x,550,D)
    if k=='vanity':box('back',0,1040,10,W,280,20,ivory)
  drain(0,r if wall else y,D-335 if wall else cz)
  if not kit:
   z=D-335 if wall else cz
   pipe('trap',0,y-65,z,48,150,steel);box('trap',0,y-130,z/2,44,44,z,steel)
  tap(0,30 if kit else 52 if lau else cz-152,r,1180 if kit else 1120 if lau else r+180,1200 if kit else 1150 if lau else r+200)
  x=S*(140 if kit else 270 if lau else 210);z=390 if kit else D-(120 if lau else 110);h=1105 if kit else 980 if lau else r+120
  if kit:
   box('link',x/2,1145,30,abs(x),16,16,steel);box('link',x,1145,210,16,16,360,steel)
   pipe('link',x,1125,z,20,40,steel)
  else:pipe('link',x,(r+h)/2,z,22,h-r,steel)
  lever('valve',x,h,z)
 if bath:
  claw=k=='clawfoot';r=620 if claw else 533.4;cz=D/2
  w,d=(1460,610) if claw else (1300,600);bottom=165 if claw else 40
  loft('shell',0,cz,[(bottom-22,w-120,d-70),(r-54,W-82,D-62),(r-25,W,D),(r,W-14,D-12),(r,w,d),(bottom+44,w-105,d-70),(bottom,w-160,d-108)],white if claw else ivory,.58 if claw else .22)
  if claw:
   for a in [-1,1]:
    box('saddle',a*(W/2-205),156,cz,120,32,D-170,brass,True)
    for b in [-1,1]:loft('foot',a*(W/2-180),cz+b*(D/2-110),[(0,82,80),(38,60,60),(90,40,52),(155,96,96)],brass)
  else:
   box('apron',0,r/2,D-13,W,r,26,ivory,True)
   for a in [-1,1]:box('return',a*(W/2-27),r/2,cz,54,r,D,ivory)
   box('mount',0,r/2,22,W,r,44,ivory)
  x=S*(W/2-250);drain(x,bottom,cz)
  box('feed',S*(W/2-48),450,cz,34,900,34,steel,True)
  box('outlet',x+101*S,r+215,cz,225,30,32,steel,True)
  pipe('outlet',x,r+210,cz,32,20,steel);patch('outlet',x,r+200,cz)
  box('bridge',S*(W/2-360),r-9,D-80,184,18,104,steel,True)
  for p,j in [('valve',300),('plug',420)]:
   x=S*(W/2-j);pipe('link',x,r+60,D-100,20,120,steel);lever(p,x,r+120,D-100)
 if tray or k=='alcove':
  glass=k=='glass';level=k=='level'
  x=S*(W/2-400) if bath else 200 if glass else 45
  z=D/2
  if tray:
   if not level:
    box('tray',0,2,z,W,4,D,ivory)
    for a in [-1,1]:box('curb',a*(W/2-9),9,z,18,18,D,ivory)
   else:box('tray',0,.5,z,W,1,D,ivory)
   drain(x,1 if level else 4,z,75)
  mx=x+S*150;mz=z-360 if level else 55
  if bath:mx=S*(W/2-50);mz=z
  box('riser',mx,1670,mz,26,840,26,steel,True)
  if not bath:box('feed',mx,1270,mz/2,38,38,mz,steel)
  box('arm',(mx+x)/2,2090,mz,abs(mx-x)+26,25,26,steel)
  if not bath:box('arm',x,2090,(mz+z)/2,26,25,z-mz,steel)
  pipe('head',x,2072,z,158,44,steel);patch('head',x,2050,z)
  lever('mixer',mx,1270,mz);patch('stand',x,40 if bath else 0,z)
  box('rail',0,2136,D-35,W,28,56,steel,True)
  if tray:
   for a in [-1,1]:
    box('rail',a*(W/2-10),2136,(D-35)/2,20,28,D-35,steel)
  if level:box('support',-785,460,z/2,30,80,z,steel)
  if glass:
   for i in range(3):
    box('pane'+str(i),-400,1068,D-48+16*i,400,2100,8,clear)
    box('pane'+str(i),-209,1100,D-48+16*i,15,176,12,steel)
   box('track',0,9,D-35,W,18,62,steel)
  else:
   height=1530 if bath else 2070
   for i in range(12):
    box('fold'+str(i),-W/2+4+i*7.45,2120-height/2,D-34,7, height,48,cloth if i%2 else blue)
   box('pull',-W/2+81,1100,D-34,15,172,54,steel)
  patch('screen',-W/2+(390 if glass else 81),1100,D-30)
  if level:
   box('seat',-575,445,z,450,30,450,wood,True);box('bracket',-785,410,z,30,100,450,steel)
   patch('seat',-575,460,z);patch('fold',-350,460,z)
   box('cradle',mx,1050,mz,60,30,50,steel)
   for a in [-1,1]:pipe('hose',mx+40*a,1415,mz,12,730,dark)
   box('hose',mx,1050,mz,80,12,12,dark)
   pipe('wand',mx+40,1865,mz,29,188,steel)
 # Exposed service stop. The counter host owns its low stop.
 if k!='kitchen':
  x=S*(W/2-140);box('access',x,350,D-42,75,75,15,dark,True)
  pipe('isolator',x,350,D-30,40,20,brass);patch('isolator',x,350,D-30)
 patch('service',0,350 if k!='kitchen' else 900,0)
records={}
if '--' in sys.argv:
 import re
 records=json.loads((root/'src/things/plumbing-fixtures/stock.ts').read_text().split('Stock>=')[1].split('\n')[0])
for k,(W,D,H,g,c) in stock.items():
 if "--" in sys.argv and k not in sys.argv[sys.argv.index("--")+1:]:continue
 for S in [-1,1]:
  key=k+('-left' if S<0 else '-right')
  path=out/key;path.mkdir(exist_ok=True)
  rec=records[key]=dict(kind=k,hand=S,width=W,depth=D,height=H,grams=g,cents=c,files={})
  for lod in range(3):
   bpy.ops.wm.read_factory_settings(use_empty=True)
   parts={};points={}
   white=material('Glaze','F3F1EB',.22);ivory=material('Acrylic','F8F7F3',.28)
   steel=material('Steel','BAC7CB',.30,.78);dark=material('Rubber','28373B',.65)
   brass=material('Brass','BC8952',.3,.7);wood=material('Oak','996443',.48)
   cloth=material('Cloth','558581',.89);blue=material('Pleat','85B6AF',.89);clear=material('Glass','80C8CC',.08)
   make()
   if k=='wall':box('back',0,975,10,W,250,20,ivory)
   if k not in ['kitchen','vanity','narrow','bath','alcove']:
    x=S*(W/2-140);box('supply',x,175,D-49,19,350,19,steel)
   if lod==0:rec.update(points=points,parts=parts)
   name=f'stock-l{lod}.glb'
   bpy.ops.export_scene.gltf(filepath=str(path/name),export_format='GLB',export_yup=True)
   data=(path/name).read_bytes()
   rec['files'][name]=dict(bytes=len(data),sha256=hashlib.sha256(data).hexdigest(),triangles={p:v['triangles'] for p,v in parts.items()})
   print(key,lod,sum(v['triangles'] for v in parts.values()),flush=True)
(root/'src/things/plumbing-fixtures/stock.ts').write_text('// Generated by build.py\nexport const stock:Record<string,Stock>='+json.dumps(records,separators=(',',':'))+'\nimport type {Stock} from "./index.ts"\n')
