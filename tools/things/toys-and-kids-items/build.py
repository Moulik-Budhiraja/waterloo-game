"""Run blender -b -t 2 -P tools/things/toys-and-kids-items/build.py from the game root."""
import bpy,bmesh,json,hashlib,struct
from math import *
from mathutils import Vector as V,Quaternion
from pathlib import Path
item='toys-and-kids-items'
root=Path('public/assets/things')/item
rows=[
 ('stroller',510,1050,880,7600,28000),('chair',600,900,650,4500,5500),('mat',1100,12,1100,1350,4200),
 *((k,150,90,80,130,800) for k in ('engine','coach','caboose')),
 ('block',60,60,60,100,200),('animal',220,210,160,200,1800),
 ('pack-s',250,330,140,350,2600),('pack-m',280,390,160,470,3600),('pack-l',300,450,180,600,4800),
 ('scooter-s',280,650,550,1900,6800),('scooter-l',400,900,820,4500,11500),
 ('ball-3',190,190,190,310,1700),('ball-4',205,205,205,370,2200),('ball-5',220,220,220,430,2700)]
palette=['367C80','C14E36','E3AA36','465582','EADFC6','302F34','99A6AC','845536']
families={'wood':.57,'fabric':.89,'plastics':.41,'metals':.33}
def metres(a):return [round(v*.001,8) for v in a]
def part(name,family):
 global current
 current=name
 pieces[name]=dict(id=name,slots=[family],shapes=[],parent=None,pivot=None,anchor='free',status='solid',intact=name,replacement=None)
 geometry[name]=[]
def socket(name,pos,size=(10,10,10),reverse=False):
 sockets.append(dict(id=name,part=current,center=metres(pos),rotation=[0,1,0,0] if reverse else [0,0,0,1],size=metres(size)))
def foot(pos):socket('bearing-'+current,pos)
def shape(c,size,q=Quaternion(),sphere=False):
 p=pieces[current]
 if p['pivot']==None:p['pivot']=metres(c)
 p['shapes'].append(dict(id='solid-'+str(len(p['shapes'])),center=metres(c),rotation=[q.x,q.y,q.z,q.w],**(dict(type='sphere',radius=size[0]/2000) if sphere else dict(type='box',size=metres(size)))))
def loft(rings,col,smooth=False):
 n=len(rings[0])
 faces=[list(range(n))[::-1]]
 for j in range(len(rings)-1):
  for i in range(n):
   a=j*n+i;b=j*n+(i+1)%n
   faces.append([a,b,b+n,a+n])
 a=n*(len(rings)-1)
 faces.append(list(range(a,a+n)))
 geometry[current].append(([V(v) for r in rings for v in r],faces,col,smooth))
def box(c,size,col,r=0,axis=1):
 shape(c,size)
 a,b=(axis+1)%3,(axis+2)%3
 x,y,z=size[a]/2,size[b]/2,size[axis]/2
 r=min(r,x*.95,y*.95,z*.95)
 def ring(h,inset):
  points=[]
  for i in range(4):
   for j in range(3 if r else 1):
    t=(i+j/2)*pi/2
    v=V(c);v[axis]+=h
    v[a]+=(1 if i in (0,3) else -1)*(x-r)+cos(t)*(r-inset)
    v[b]+=(1 if i<2 else -1)*(y-r)+sin(t)*(r-inset)
    points.append(v)
  return points
 loft([ring(h,d) for h,d in ([(-z,r*.75),(-z+r,0),(z-r,0),(z,r*.75)] if r else [(-z,0),(z,0)])],col)
def rod(a,b,r,col,n=10):
 a,b=V(a),V(b);v=b-a;q=V((0,1,0)).rotation_difference(v.normalized())
 shape((a+b)/2,(2*r,v.length,2*r),q)
 s=pieces[current]['shapes'][-1];del s['size']
 s.update(type='hull',rotation=[0,0,0,1],vertices=[metres(q@V((r*cos(i*tau/n),y,r*sin(i*tau/n)))) for y in [-v.length/2,v.length/2] for i in range(n)])
 for pt in s['vertices']:
  for i,(lo,hi) in enumerate([(-W/2,W/2),(0,H),(-D/2,D/2)]):
   pt[i]=max(lo/1000-s['center'][i],min(hi/1000-s['center'][i],pt[i]))
 loft([[p+q@V((cos(i*tau/n)*r,0,sin(i*tau/n)*r)) for i in range(n)] for p in [a,b]],col,True)
def oval(c,size,col,n=8,m=4,point=False):
 shape(c,size,sphere=size[0]==size[1]==size[2])
 rings=[]
 for j in range(m+1):
  t=pi*(j/m-.5);r=max(.025,cos(t))*(1-.75*max(0,sin(t)) if point else 1)
  rings.append([V(c)+V((size[0]*r*cos(i*tau/n),size[1]*sin(t),size[2]*r*sin(i*tau/n)))/2 for i in range(n)])
 loft(rings,col,True)
def wheel(k,x,r,z,width,train=False):
 part('wheel-'+str(k),'wood' if train else 'plastics')
 def circle(w,radius,col):rod((x-w/2,r,z),(x+w/2,r,z),radius,col,12 if train else 20)
 circle(width-2,r,5);circle(width-1,r*.68,4);circle(width,r*.32,2)
 foot((x,0,z))
def axle(k,y,z,w,train=False):
 part('axle-'+str(k),'wood' if train else 'metals')
 rod((-w/2,y,z),(w/2,y,z),4 if train else 8,6,8)
def train():
 part('body','wood')
 box((0,24,0),(150,18,58),7,3)
 box((0,45,0),(122,24,57),1,3)
 x=-29 if key=='engine' else 0
 l=59 if x else 104 if key=='caboose' else 124
 box((x,67,0),(l-6,24,54),4,3)
 for i in range(1 if x else 3):
  box((x+32*(i-(0 if x else 1)),67,0),(20,16,56),3,2)
 box((x,82 if key!='coach' else 78,0),(l,16 if key!='coach' else 10,66),0,7 if style else 2,0)
 if x:
  rod((30,57,0),(30,85,0),11,5);rod((30,83,0),(30,90,0),15,2)
 elif key=='coach':
  for i in [-32,32]:box((i,86,0),(20,8,26),2,2)
 else:
  for i in [-1,1]:
   rod((68,33,i*24),(68,59,i*24),3,1,6)
  rod((68,59,-26),(68,59,26),3,1)
 socket('lift',(x,90,0))
 for i,u in enumerate([-50,50]):
  # Train axles run along Z.
  part('axle-'+str(i),'wood');rod((u,15,-35),(u,15,35),4,7,8)
  for j,s in enumerate([-1,1]):
   part('wheel-'+str(i*2+j),'wood')
   rod((u,15,s*29),(u,15,s*39),15,5,12);rod((u,15,s*39),(u,15,s*40),8,2,8)
   foot((u,0,s*34))
def animal():
 part('body','fabric')
 oval((0,74,0),(150,138,126),0,12,6)
 oval((0,131,10),(164,108,138),4,12,6)
 oval((0,115,65),(74,46,30),2)
 oval((0,122,79),(20,12,2),5,8,2)
 for i in [-1,1]:
  oval((i*50,172,4),(41 if style else 61,76,40),0,8,4,not style)
  oval((i*50,177,18),(23,52,12),1,6,4,not style)
  oval((i*34,142,72),(12,17,8),5,8,2)
  oval((i*81,73,1),(58,58,61),0)
  oval((i*48,25,21),(69,50,93),4)
  oval((i*48,26,63),(34,26,12),1,6,2)
  foot((i*48,0,21)) if i==1 else socket('bearing-left',(-48,0,21))
 rod((0,60,-62),(0,118,-57),2,4,6)
 oval((0,50,-60),(45,46,40),4)
 socket('lift',(0,126,-59))
def block():
 part('body','wood')
 box((0,30,0),(60,60,60),0,3,2)
 # Bridge the end contours to a recessed, painted inlay.
 vs,faces,_,_=geometry[current].pop()
 geometry[current].append((vs,faces[1:-1],0,False))
 for side in [-1,1]:
  outer=vs[:12] if side<0 else vs[-12:]
  corners=[V((17*sin(t*tau/3),30+17*cos(t*tau/3),0)) for t in range(3)]
  def inset(v,z,r):
   u=((2-outer.index(v))*tau/12)%tau
   if style:
    a=(u/(tau/3))%3;j=int(a)
    q=corners[j].lerp(corners[(j+1)%3],a-j)
    return V((q.x*r,30+(q.y-30)*r,z*side))
   return V((17*r*sin(u),30+17*r*cos(u),z*side))
  rings=[outer]+[[inset(v,z,r) for v in outer] for z,r in [(30,1),(28,.94)]]
  for j in range(2):
   geometry[current].append((rings[j]+rings[j+1],[[i,(i+1)%12,(i+1)%12+12,i+12] for i in range(12)],0 if not j else 7,False))
  geometry[current].append((rings[-1],[list(range(12))],4,False))
 socket('lift',(0,56,0));foot((0,0,0))
def pack():
 part('body','fabric')
 w,h,d=W,H,D
 a,b={'pack-s':(210,100),'pack-m':(240,120),'pack-l':(260,150)}[key]
 t=(d-b)/2
 box((0,14,0),(w,28,d),5,7)
 for i in [-1,1]:
  box((i*(w+a)/4,h/2,0),((w-a)/2,h-32,b),0,5)
  box((0,h/2,i*(b/2+t*.38)),(w,h-32,t*.76),0,4,2)
  box((0,h/2,i*(b/2+1)),(a,h-42,2),5)
  box((0,h-21,i*(b/2+t*.38)),(w,12,t*.76),4,4)
 box((0,63,d/2-3),(w-12,62,6),3,2,2)
 box((0,92,d/2-1),(w-26,6,2),2)
 for j in [-1,1]:
  x=j*(a/2-10)
  box((x,h/2+32,d/2-2),(9,h-146,4),4)
  box((x,h-70,d/2-2),(15,18,4),5)
 # Rounded textile crown or a rolled seam. Both stay outside the clear throat.
 if style:
  for i in range(8):
   def crown(j):return ((w-24)*(j/8-.5),h-22+15*sin(pi*j/8),b/2+7)
   rod(crown(i),crown(i+1),6,0,8)
 else:rod((-w/2+8,h-14,b/2+7),(w/2-8,h-14,b/2+7),7,0,12)
 box((0,34,d/2-1),(w-21,3,2),4)
 socket('back',(0,h/2,-d/2));socket('hand',(0,h-16,0))
 socket('stance',(0,0,d/2+350),reverse=True);socket('facing',(0,0,d/2+350),reverse=True)
 socket('entry',(0,1000,d/2+350),(700,2000,700))
 socket('clear',(0,h+90,0),(a,200,b));foot((0,0,0))
 for i in [-1,1]:
  part('strap-'+str(i+1),'fabric')
  x=i*60
  # The rear straps follow a shallow curve out from the back panel.
  for j in range(5):
   def strap(k):return V((x,37+(h-74)*k/5,-b/2-t*.73-(t*.27-1.5)*sin(k*pi/5)))
   p,q=strap(j),strap(j+1)
   loft([[v+V((u,0,dz)) for u,dz in [(-16,-1.5),(16,-1.5),(16,1.5),(-16,1.5)]] for v in (p,q)],3)
  shape((x,h/2,-d/2+t*.135),(32,h-74,t*.27))
  z=-b/2-6
  for j in [-1,1]:box((x+j*23,h-23,z),(9,32,10),4,2)
  box((x,h-5,z),(55,10,11),4,4 if style else 1,2)
  if style:oval((x,h-10,z),(53,20,12),4,8,2)
  socket('lift-'+str(i+1),(x,h-20,z))
def ball():
 part('body','plastics');r=W/2
 if not style:
  # Truncate an icosahedron at each edge third. Curve each panel to the
  # sphere and return its lip to a shared recessed seam.
  shape((0,r,0),(W,W,W),sphere=True)
  phi=(1+sqrt(5))/2
  vertices=[V(p) for i in [-1,1] for j in [-phi,phi] for p in [(0,i,j),(i,j,0),(j,0,i)]]
  def near(i,j):return abs((vertices[i]-vertices[j]).length-2)<.001
  def trim(i,j):return (2*vertices[i]+vertices[j]).normalized()
  def panel(path,col):
   center=sum(path,V()).normalized()
   contour=[]
   for i,v in enumerate(path):contour.extend([v,(v+path[(i+1)%len(path)]).normalized()])
   def point(v,depth):return V((0,r,0))+(r-depth)*v
   n=len(contour)
   lip=[point(v.lerp(center,.019).normalized(),0) for v in contour]
   edge=[point(v,.35) for v in contour]
   geometry[current].append((lip+edge+[point(center,0)],[[i,(i+1)%n,2*n] for i in range(n)]+[[i,(i+1)%n,(i+1)%n+n,i+n] for i in range(n)],col,True))
  for i,v in enumerate(vertices):
   x=v.orthogonal().normalized();y=v.cross(x).normalized()
   adj=[j for j in range(12) if near(i,j)]
   panel([trim(i,j) for j in sorted(adj,key=lambda j:atan2(vertices[j].dot(y),vertices[j].dot(x)))],0)
   for j in adj:
    for k in adj:
     if i<j<k and near(j,k):panel([trim(i,j),trim(j,i),trim(j,k),trim(k,j),trim(k,i),trim(i,k)],4)
  for i in [-1,1]:socket('lift-'+str(i+1),(r*i,r,0))
  foot((0,0,0))
  return
 # Curve the panel boundaries with latitude, keeping the equator exact.
 oval((0,r,0),(W,W,W),4,24,18)
 vs,faces,_,_=geometry[current].pop()
 for v in vs:
  t=asin(max(-1,min(1,(v.y-r)/r)))
  v.rotate(Quaternion((0,1,0),.51*sin(3*t)))
 for i,f in enumerate(faces):
  band=(i-1)%8
  geometry[current].append(([vs[j] for j in f],[list(range(len(f)))],0 if band<3 and len(f)==4 else 4,True))
 for i in [-1,1]:socket('lift-'+str(i+1),(r*i,r,0))
 foot((0,0,0))
def mat():
 part('body','fabric')
 box((0,5,0),(1100,10,1100),0,4)
 # Rounded or scalloped corners, with a sewn edge 20 mm from the perimeter.
 points,faces,col,sm=geometry[current].pop()
 contours=[]
 for y,inset in [(0,4),(4,0),(8,0),(10,4)]:
  ring=[]
  for i in range(4):
   for j in range(13):
    t=pi*(i+j/12)/2
    radius=64-inset-(6*(1-cos(j*pi/2)) if style else 0)
    ring.append(((486 if i in (0,3) else -486)+radius*cos(t),y,(486 if i<2 else -486)+radius*sin(t)))
  contours.append(ring)
 loft(contours,0)
 box((0,10,0),(1060,1.5,1060),4,.6)
 for i in range(5):
  for j in range(5):
   x,z=(i-2)*208,(j-2)*208
   box((x,10.75,z),(205,1.5,205),(i+j*3)%5)
   if (i+j)%2==0:rod((x,11,z),(x,12,z),61,4,20)
 for i in [-1,1]:
  for j in [-1,1]:
   socket('bearing-'+str(3*i+j+4),(i*530,0,j*530))
   if style:rod((i*510,10,j*510),(i*510,11.85,j*510),38,2,16)
  part('tab-'+str(i+1),'fabric');box((i*210,11,539),(80,2,22),5)
  socket('lift-'+str(i+1),(i*210,11,539))
  # Continue binding the quilt after the first tab.
  select('body')
def select(name):
 global current
 current=name
def chair():
 part('bucket','plastics')
 box((0,528,-130),(300,44,300),0,18)
 for i in [-1,1]:
  box((i*116,712,-258),(65 if style else 40,366,43),0,16)
  box((160*i,602,-130),(30,40,252),0,12)
  socket('lift-'+str(i+1),(160*i,600,-130))
  socket('entry-'+str(i+1),(650*i,1000,0),(700,2000,700))
 box((0,861,-256),(295,78,53),0,22)
 if style:box((0,718,-256),(30,300,40),0,10)
 socket('pelvis',(0,550,-130));socket('facing',(0,550,0))
 socket('clear',(0,825,-130),(360,550,360))
 part('restraint','fabric')
 for i in [-1,1]:
  rod((i*112,683,-230),(i*48,580,-23),12,5)
  rod((i*48,580,-23),(0,583,-8),12,5)
 box((0,586,-7),(52,44,20),2,5)
 part('rail','plastics')
 box((0,300,45),(240,20,94),0,8)
 for i in [-1,1]:
  rod((i*100,300,45),(i*100,515,-12),12,0)
  socket('left' if i<0 else 'right',(70*i,310,45))
 part('tray','plastics')
 box((0,745,115),(420,30,420),4,13)
 for i in [-1,1]:
  box((i*200,765,115),(20,10,418),4,4)
  box((0,765,115+i*200),(380,10,20),4,4)
  rod((i*160,605,-45),(i*160,740,13),12,0)
 socket('plane',(0,760,115),(380,1,380))
 for z in [115,180]:socket('dish-'+str(z),(0,761,z),(220,2,220))
 for i in [-1,1]:
  for j in [-1,1]:
   part('leg-'+str(4+3*i+j),'metals')
   rod((i*285,15,j*310),(i*119,524,-125+j*105),10,6,12)
   box((i*285,10,j*310),(30,20,30),5,6);foot((285*i,0,310*j))
def scooter():
 small=W==280
 front,rear=(215,-235) if small else (320,-320)
 r=60 if small else 90;h=H-15
 part('deck','metals')
 box((0,62,-10),(110,26,335 if small else 425),0,12)
 box((0,76,-10),(88,3,295 if small else 382),5,1)
 for i in range(6):box((0,78,-97+i*34),(74,2,5),4)
 socket('lift-rear',(0,65,-170 if small else -215))
 for i in [-1,1]:
  rod((23*i,40 if small else 90,rear),(23*i,62,-140),9,6)
 part('brake','plastics')
 box((0,88 if small else 194,rear+10),(45,12,76 if small else 130),1,5)
 rod((0,62,rear+83 if small else rear+118),(0,88 if small else 194,rear+47 if small else rear+73),6,1)
 part('stem','metals')
 z=front-(50 if style else 0)
 rod((0,65,133 if small else 191),(0,205,z),18,0)
 rod((0,170,z),(0,h,z-68),14,6,16)
 rod((0,h-135,z-68+68*135/(h-170)),(0,h,z-68),16,0)
 socket('lift-stem',(0,h-90,z-68+68*90/(h-170)))
 part('bar','metals')
 rod((-W/2,h,z-68),(W/2,h,z-68),15,5,16)
 for i in [-1,1]:
  socket('push-'+str(i+1),((W/2-50)*i,h,z-68))
  rod((i*23,r,front),(i*12,195,z),8,0)
 axle(0,r,front,210 if small else 50)
 axle(1,40 if small else 90,rear,50)
 wheel(0,0,40 if small else 90,rear,30)
 if small:
  for i in [-1,1]:wheel(2+i,i*105,r,front,30)
 else:
  wheel(1,0,r,front,30)
  part('stand','metals');rod((47,62,-132),(122,6,-167),5,5)
  box((122,4,-167),(21,8,23),5);foot((122,0,-167))
def stroller():
 for i,s in enumerate([-1,1]):
  part('frame-'+str(i),'metals')
  rod((s*220,490,0),(s*225,75,-290),12,6)
  rod((s*210,75,290),(s*220,490,0),12,6)
  rod((s*220,490,0),(s*220,1035,-425),12,6)
  rod((s*220,490,0),(s*220,287,373),12,6)
  socket('lift-'+str(i),(220*s,490,0))
  for j in range(2):wheel(i*2+j,s*(210 if j else 225),75,290 if j else -290,60)
 for i in [-1,1]:axle(i+1,75,i*290,420 if i==1 else 450)
 part('handle','fabric')
 rod((-240,1035,-425),(240,1035,-425),15,5,20)
 for i in [-1,1]:socket('push-'+str(i+1),(180*i,1035,-425))
 part('sling','fabric')
 box((0,468,31),(426,57,356),0,23)
 box((0,650,-141),(421,367,66),0,29)
 box((0,284,389),(448,32,102),5,12)
 for i in [-1,1]:
  box((i*191,518,47),(41,148,330),0,15)
  rod((i*118,766,-101),(i*42,507,61),15,5)
  rod((i*195,455,165),(i*195,290,370),18,0)
 box((0,200,0),(413,84,363),5,18)
 for i in [-1,1]:
  for j in [-1,1]:
   rod((i*190,215,j*164),(i*218,301,j*132),11,5,8)
 part('hood','fabric')
 n=6 if style else 10
 def arc(j,z):
  t=j*pi/n
  return (211*cos(t),760+180*sin(t)-max(0,z)*.37,z)
 for j in range(n):
  a,b=V(arc(j,-197)),V(arc(j+1,-197))
  c,d=V(arc(j,217)),V(arc(j+1,217))
  loft([[v+V((0,h,0)) for v in [a,b,d,c]] for h in [0,10]],0 if j not in [0,n-1] else 3)
  shape((a+b+c+d)/4,(max(1,abs(b.x-a.x)),abs(b.y-a.y)+10,414))
  for z in [-197,0,217]:
   t=(z+197)/414
   rod(a.lerp(c,t)+V((0,9,0)),b.lerp(d,t)+V((0,9,0)),6,4,8)
def mesh(name):
 data=bpy.data.meshes.new(name)
 verts=[];faces=[];cols=[]
 for vs,fs,col,smooth in geometry[name]:
  faces.extend([[len(verts)+i for i in f] for f in fs]);cols.extend([col]*len(fs))
  verts.extend([(x/1000,-z/1000,y/1000) for x,y,z in vs])
 data.from_pydata(verts,[],faces)
 for p,c in zip(data.polygons,cols):p.material_index=c
 bm=bmesh.new();bm.from_mesh(data)
 if key.startswith('ball') or key=='block':
  bmesh.ops.remove_doubles(bm,verts=list(bm.verts),dist=.000001)
 bmesh.ops.recalc_face_normals(bm,faces=list(bm.faces))
 bmesh.ops.triangulate(bm,faces=list(bm.faces))
 bm.to_mesh(data);bm.free();data.update()
 return data
def reduce_mesh(data,count):
 if len(data.polygons)<=count:return data
 obj=bpy.data.objects.new('reduce',data);bpy.context.collection.objects.link(obj)
 mod=obj.modifiers.new('simplify','DECIMATE');mod.ratio=max(4,count-1)/len(data.polygons)
 ev=obj.evaluated_get(bpy.context.evaluated_depsgraph_get())
 result=bpy.data.meshes.new_from_object(ev)
 bpy.data.objects.remove(obj,do_unlink=True)
 # Preserve the authored support plane and outside dimensions at every level.
 for k in range(3):
  a,b=[[v.co[k] for v in m.vertices] for m in (data,result)]
  if not b or max(b)==min(b):return data
  for v in result.vertices:v.co[k]=min(a)+(v.co[k]-min(b))*(max(a)-min(a))/(max(b)-min(b))
 result.update()
 return result
def export(level,meshes):
 gl=dict(asset=dict(version='2.0',generator='Blender '+bpy.app.version_string),scenes=[dict(nodes=[])],scene=0,nodes=[],meshes=[],materials=[],buffers=[],accessors=[],bufferViews=[])
 raw=bytearray();cost={}
 def stream(a,kind='VEC3'):
  i=len(gl['accessors']);start=len(raw)
  for v in a:raw.extend(struct.pack('<fff',*v))
  gl['bufferViews'].append(dict(buffer=0,byteOffset=start,byteLength=len(raw)-start,target=34962))
  gl['accessors'].append(dict(bufferView=i,componentType=5126,count=len(a),type=kind,min=list(map(min,zip(*a))),max=list(map(max,zip(*a)))))
  return i
 def vec(v):return [v.x,v.z,-v.y]
 used=[]
 for idx,(name,data) in enumerate(meshes.items()):
  slots=pieces[name]['slots']
  family=slots[0]
  if level==2:family=next(iter(pieces.values()))['slots'][0]
  elif level==1 and family=='metals':family='plastics'
  if family not in slots:slots.append(family)
  first=family not in used
  if first:
   used.append(family)
   gl['materials'].append(dict(name=family,pbrMetallicRoughness=dict(roughnessFactor=families[family],metallicFactor=.55 if family=='metals' else 0)))
  pos=[];norm=[];col=[]
  for f in data.polygons:
   for i in f.vertices:
    v=data.vertices[i];pos.append(vec(v.co));norm.append(vec(v.normal if key.startswith('ball') else f.normal))
    col.append([((c/255+.055)/1.055)**2.4 for c in bytes.fromhex(palette[f.material_index])])
  attrs=dict(POSITION=stream(pos),NORMAL=stream(norm),COLOR_0=stream(col))
  gl['meshes'].append(dict(primitives=[dict(attributes=attrs,material=used.index(family))]))
  gl['nodes'].append(dict(mesh=idx,name=f'part__{name}__{slots[0]}__l{level}'));gl['scenes'][0]['nodes'].append(idx)
  cost[name]=dict(triangles=len(pos)//3,colourDraws=int(first),shadowDraws=int(first))
 gl['buffers']=[dict(byteLength=len(raw))]
 header=json.dumps(gl,separators=(',',':')).encode()
 header+=b' '*(-len(header)%4)
 blob=struct.pack('<4s4I',b'glTF',2,28+len(header)+len(raw),len(header),0x4E4F534A)+header+struct.pack('<II',len(raw),0x004E4942)+raw
 filename=f'base-l{level}.glb';(folder/filename).write_bytes(blob)
 return filename,dict(parts=cost,sha256=hashlib.sha256(blob).hexdigest(),bytes=len(blob),textureBytes=0)
bpy.ops.wm.read_factory_settings(use_empty=True)
for key,W,H,D,mass,cents in rows:
 for style in range(2):
  model=key+'-'+str(style);folder=root/model;folder.mkdir(parents=True,exist_ok=True)
  pieces={};geometry={};sockets=[]
  kind='train' if key in ('engine','coach','caboose') else key.split('-')[0]
  globals()[kind]()
  meshes={p:mesh(p) for p in pieces}
  weights={}
  for name,data in meshes.items():
   bm=bmesh.new();bm.from_mesh(data)
   weights[name]=bm.calc_volume()*(10 if pieces[name]['slots']==['metals'] else 1);bm.free()
  shares={k:(mass-len(weights))*w/sum(weights.values()) for k,w in weights.items()}
  grams={k:1+floor(x) for k,x in shares.items()}
  for k in sorted(shares,key=lambda k:(grams[k]-shares[k],k))[:mass-sum(grams.values())]:grams[k]+=1
  for k,p in pieces.items():p['mass']=grams[k]/1000
  small=max(W,H,D)<=500
  files={}
  for level,limit in enumerate([1200,300,80] if small else [3600,900,200]):
   total=sum(len(d.polygons) for d in meshes.values())
   target={k:len(d.polygons) for k,d in meshes.items()}
   while sum(target.values())>(135 if level==2 and key=="stroller" else limit):
    k=max(target,key=target.get);target[k]-=2
   reduced={k:reduce_mesh(d,target[k]) for k,d in meshes.items()}
   if level==2 and kind=='pack':
    # Four walls retain a real opening even in the most distant draw.
    old=geometry
    geometry={k:[] for k in pieces}
    select('body')
    b={'pack-s':100,'pack-m':120,'pack-l':150}[key]
    for i in [-1,1]:
     box((i*(W/2-10),H/2,0),(20,H-28,b),0)
     box((0,H/2,i*(D+b)/4),(W,H-28,(D-b)/2),0)
    box((0,10,0),(W,20,D),5)
    for i in [-1,1]:
     select('strap-'+str(i+1))
     rod((60*i,H-34,-b/2-6),(60*i,H,-b/2-6),5,4,3)
    reduced={k:mesh(k) for k in pieces}
    geometry=old
    for k in pieces:pieces[k]['shapes']=pieces[k]['shapes'][:-(5 if k=='body' else 1)]
   name,file=export(level,reduced);files[name]=file
   print(model,level,sum(c['triangles'] for c in file['parts'].values()),limit,flush=True)
  size=[W,H,D]
  manifest=dict(version=1,item=item,model=model,reference='court-bench',origin='bottom-centre',seed=12345,budget='small' if small else 'prop',
   inputs=[dict(path='tools/things/'+item+'/build.py',sha256=hashlib.sha256(Path(__file__).read_bytes()).hexdigest())],
   sources=[dict(date='2026-12-25',url='https://uppababy.ca/strollers/lightweight/minu-v3/' if kind=='stroller' else 'https://microkickboard.com/products/micro-speed-deluxe-scooter' if kind=='scooter' else 'https://www.ikea.com/ca/en/p/antilop-high-chair-tray-white-50197570/' if kind=='chair' else 'https://blr.wrdsb.ca/our-school/new-to-kindergarten/',dimensions=metres(size))],
   variants=[dict(id='base',outputs=list(files),tint={})],levels=[dict(bounds=metres(size),maxInstances=476,eligible=i==0) for i in range(3)],
   parts=list(pieces.values()),slots=[dict(id=k) for k in families],sockets=sockets,clips=[],joints=[],files=files,
   kids=dict(kind=kind,key=key,style=style,size=size,grams=mass,cents=cents))
  (folder/'manifest.json').write_text(json.dumps(manifest,separators=(',',':'))+'\n')
