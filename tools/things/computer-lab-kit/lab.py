"""blender -b -t 3 --factory-startup --python-exit-code 1 -P tools/things/computer-lab-kit/lab.py"""
import bpy,bmesh,math,json,hashlib,struct
from mathutils import Vector,Matrix
from pathlib import Path
from math import pi,sin,cos
root=Path('public/assets/things/computer-lab-kit')
white,grey,dark,green,gold,blue,amber,lit,black,steel,glass='e4e6df 84918e 293236 38735c e1b438 396081 995124 7ee9bb 15232b bbc8ca cdebed'.split()
def rgb(c):return [((v/255+.055)/1.055)**2.4 for v in bytes.fromhex(c)]+[1]
def vec(v):return Vector((v[0],-v[2],v[1]))
def piece(k,c,p,size,axis=None,slot=None,detail=2):
 if L>detail:return
 slot=slot or ('glass' if c==glass else 'plastics' if c in [blue,black,dark,lit,amber] else 'metals')
 if k not in parts:parts[k]=dict(id=k,slots=[slot],pivot=p,parent=None,status='solid',intact=k,replacement=None,anchor='bolted',mass=0,shapes=[])
 part=parts[k]
 slot=part['slots'][0]
 if L==0 and k not in ['wire','pilot','vent','keys','wheel']:
  dims=list(size)
  q=[0,0,0,1]
  if axis:
   r=Vector((0,1,0)).rotation_difference(Vector(axis));q=[r.x,r.y,r.z,r.w]
  part['shapes'].append(dict(id='s'+str(len(part['shapes'])),type='box',center=list(p),size=dims,rotation=q))
 bm=meshes.setdefault(k,bmesh.new())
 m=Matrix.Translation(vec(p))
 w,h,d=size
 if axis:
  m=m@Vector((0,0,1)).rotation_difference(vec(axis)).to_matrix().to_4x4()
  vs=bmesh.ops.create_cone(bm,cap_ends=True,segments=[12,6,4][L],radius1=w/2,radius2=w/2,depth=h,matrix=m)['verts']
 else:
  vs=bmesh.ops.create_cube(bm,size=1,matrix=m@Matrix.Diagonal((w,d,h,1)))['verts']
  if L==0 and min(size)>.009 and k in ('case','tower','mouse','projector','power','foot','keybed') and detail==2:
   bmesh.ops.bevel(bm,geom=list({e for v in vs for e in v.link_edges}),offset=.003,segments=1,affect='EDGES')
 layer=bm.faces.layers.int.get('paint') or bm.faces.layers.int.new('paint')
 for f in bm.faces:
  if not f[layer]:f[layer]=int(c,16)
def b(k,c,x,y,z,w,h,d,t=2):piece(k,c,[x,y,z],[w,h,d],detail=t)
def rod(k,c,a,end,d,t=2):
 v=Vector(end)-Vector(a)
 piece(k,c,list(Vector(a)+v/2),[d,v.length,d],v.normalized(),detail=t)
def up(k,c,x,y,z,d,h,t=2):rod(k,c,(x,y,z),(x,y+h,z),d,t)
def socket(k,name,p,size):sockets.append(dict(part=k,id=name,center=p,size=size,rotation=[0,0,0,1]))
# Row datum is tier centre. Increasing local depth points toward the operator.
def modelled():
 if model.startswith('row'):
  n=int(model[3:]);w=n*.946
  b('edge','8c6e58',0,.7035,-.302,w,.042,.622)
  b('top','d2b895',0,.7395,-.302,w-.006,.03,.625)
  b('tray',dark,0,.664,-.57,w-.032,.035,.06)
  for j in range(0,n+1,1 if n==3 else 2):
   x=(j-n/2)*.946+(.072 if not j else -.072 if j==n else 0)
   k='frame-'+str(j)
   b(k,'393d42',x,.37025,-.302,.061,.6245,.228)
   b(k,'343336',x,.03375,-.302,.108,.0485,.566)
  for i in [-1,1]:socket('top','end-'+str(i+1),[i*w/2,.7395,-.302],[.03,.03,.625])
 elif model=='portable':
  b('power',dark,0,.764,-.505,.272,.019,.119)
  for s in [-1,1]:
   b('power',steel,s*.067,.779,-.512,.057,.011,.058)
   for j in [-1,1]:b('power',black,s*.067+.009*j,.785,-.512,.004,.001,.013,1)
  socket('power','outlet',[0,.7845,-.512],[.19,.011,.058])
 elif model=='roll':
  b('surround',black,0,3.708,.078,7.017,3.884,.04)
  b('cloth','e6e6de',0,3.708,.1075,6.928,3.756,.019)
  b('casing',steel,0,5.703,.057,7.181,.143,.197)
  b('bar',black,0,1.777,.098,7.04,.061,.067)
  socket('cloth','image',[0,3.708,.117],[6.858,3.686,.001])
 elif model=='projector':
  b('stem',steel,.014,6.5345,0,.061,.237,.061)
  b('projector','414649',.014,6.344,0,.536,.144,.364)
  for j in range(15 if L==0 else 5):
   b('projector',black,-.202+j*(.4/(14 if L==0 else 4)),6.33,.184,.012,.078,.004)
  rod('housing',black,(-.156,6.335,-.182),(-.156,6.335,-.23),.112)
  rod('lens',white,(-.156,6.335,-.23),(-.156,6.335,-.234),.082)
  socket('lens','beam',[-.156,6.335,-.234],[.082,.082,.004])
 else:
  b('foot',dark,0,.7605,-.414,.228,.012,.155)
  b('stand','3b4246',0,.88025,-.447,.055,.2275,.022)
  b('case','23272b',0,.983,-.416,.466,.29,.04)
  for s in [-1,1]:
   b('rim',black,s*.228,.983,-.394,.01,.29,.004)
   b('rim',black,0,.983+s*.13521875,-.394,.446,.0195625,.004)
  b('face','ffffff',0,.983,-.394,.446,.250875,.004)
  b('pilot',lit,.197,.847,-.391,.006,.002,.002)
  for j in range(12):b('case',black,-.193+j*.011,1.082,-.437,.006,.034,.002,0)
  b('keybed',black,-.035,.7615,-.132,.42,.014,.15)
  for j in range(5):
   count=1 if L==2 else 7 if L==1 else 15
   for i in range(count):
    if j==4 and count==15 and 4<=i<=9:continue
    w=.406/count
    space=j==4 and count==15 and i==3
    b('keys','44494c',-.035+(i+.5-count/2+(3 if space else 0))*w,.7725,-.188+j*.028,w*(7 if space else 1)-.003,.008,.024)
  b('mouse','32393d',.253,.7725,-.132,.064,.036,.105)
  b('wheel',black,.253,.792,-.153,.009,.003,.028)
  b('tower','30363b',.245,.5005,-.317,.165,.364,.355)
  b('tower',black,.245,.521,-.138,.143,.31,.003)
  for i in range(10):b('tower','535b60',.245,.412+i*.009,-.135,.119,.003,.003,1)
  b('tower',grey,.245,.628,-.135,.112,.009,.003)
  up('grommet',dark,0,.7545,-.559,.045,.003)
  path=[(0,.932,-.458),(0,.878,-.505),(0,.79,-.559),(0,.6815,-.559)]
  for a,e in zip(path,path[1:]):rod('wire',black,a,e,.004)
  for k,p,d in [('face',[0,.983,-.392],[.446,.250875,.004]),('keybed',[-.035,.7765,-.132],[.42,.022,.15]),('mouse',[.253,.7905,-.132],[.064,.036,.105])]:
   socket(k,'keyboard' if k=='keybed' else k,p,d)
  socket('foot','seat',[0,.46,.285],[.46,.46,.46])
  socket('foot','knee',[0,.34,-.1],[.32,.65,.42])
def export():
 bpy.ops.wm.read_factory_settings(use_empty=True)
 mats={}
 costs={}
 points=[]
 for k,bm in meshes.items():
  slot=parts[k]['slots'][0]
  name=f'part__{k}__{slot}__l{L}'
  layer=bm.faces.layers.int['paint']
  paint=[rgb(f'{f[layer]:06x}') for f in bm.faces]
  me=bpy.data.meshes.new(name)
  bm.to_mesh(me);bm.free()
  obj=bpy.data.objects.new(name,me);bpy.context.collection.objects.link(obj)
  if slot not in mats:
   m=mats[slot]=bpy.data.materials.new(slot);m.use_nodes=True
   shader=m.node_tree.nodes.get('Principled BSDF')
   shader.inputs['Metallic'].default_value=.32 if slot=='metals' else 0
   if slot=='glass':
    shader.inputs['Alpha'].default_value=.18
    m.surface_render_method='BLENDED'
  me.materials.append(mats[slot])
  col=me.color_attributes.new(name='Color',type='FLOAT_COLOR',domain='CORNER')
  uv=me.uv_layers.new()
  for f,c in zip(me.polygons,paint):
   for i in f.loop_indices:
    v=me.vertices[me.loops[i].vertex_index].co
    col.data[i].color=c
    uv.data[i].uv=(v.x/.446+.5,(v.z-.983)/.250875+.5) if k=='face' else (v.x+v.y,v.z+v.y)
  points.extend([(v.co.x,v.co.z,-v.co.y) for v in me.vertices])
  costs[k]=dict(triangles=sum(len(f.vertices)-2 for f in me.polygons),colourDraws=0,shadowDraws=0)
 # Runtime merges all vertex-painted pieces of each finish, retaining part ranges.
 batches=set()
 for k in costs:
  slot=parts[k]['slots'][0]
  channel='all' if L==2 else ('print' if k=='face' else slot)
  if channel in batches:continue
  batches.add(channel)
  costs[k]['colourDraws']=1
  costs[k]['shadowDraws']=int(slot!='glass')
 bounds=[round(max(v)-min(v),6) for v in zip(*points)]
 levels.append(dict(bounds=bounds,maxInstances=64,eligible=L==0))
 file=folder/f'standard-l{L}.glb'
 bpy.ops.export_scene.gltf(filepath=str(file),export_format='GLB',export_vertex_color='ACTIVE',export_all_vertex_colors=True,export_materials='EXPORT',export_yup=True,export_extras=False,export_unused_images=False)
 data=file.read_bytes()
 files[file.name]=dict(sha256=hashlib.sha256(data).hexdigest(),bytes=len(data),textureBytes=0,parts=costs)
 print('cost',model,L,sum(c['triangles'] for c in costs.values()),len(mats),bounds)
for model,count in [('row3',20),('row10',10),('fixed',120),('portable',40),('roll',1),('projector',2)]:
 folder=root/model;folder.mkdir(exist_ok=True)
 parts={};files={};levels=[]
 for L in range(3):
  meshes={};sockets=[]
  modelled()
  if not L:
   mounts=sockets
   for k,p in parts.items():
    if not p['shapes']:p.update(status='decorative',reason='attached detail')
    if k in ('edge','top'):p['slots']=['wood' if k=='edge' else 'plastics']
    if k.startswith('frame') or k in ('tray','stand','foot'):p['slots']=['metals']
    if k in ('tower','projector','face','mouse','keys','cloth','case'):p['slots']=['plastics']
  export()
 meta=dict(version=1,item='computer-lab-kit',model=model,seed=37,origin='tier',reference='campus-bench',budget='section' if model in ('roll','row3','row10') else 'small' if model=='portable' else 'prop',
  inputs=[dict(path='tools/things/computer-lab-kit/lab.py',sha256=hashlib.sha256(Path(__file__).read_bytes()).hexdigest())],
  sources=[dict(date='2026-12-29',url='https://uwaterloo.ca/engineering-computing/computer-labs/rooms/multi-media-carl-pollock-hall-1346',dimensions=levels[0]['bounds'])],
  variants=[dict(id='standard',outputs=list(files),tint={})],levels=levels,parts=list(parts.values()),slots=[dict(id=s) for s in sorted({p['slots'][0] for p in parts.values()})],sockets=mounts,clips=[],joints=[],files=files)
 (folder/'manifest.json').write_text(json.dumps(meta,separators=(',',':'))+'\n')
