"""blender -b -t 3 --factory-startup --python-exit-code 1 -P tools/things/teaching-lab-kit/lab.py"""
import bpy,bmesh,math,json,hashlib,struct
from mathutils import Vector,Matrix
from pathlib import Path
from math import pi,sin,cos
root=Path('public/assets/things/teaching-lab-kit')
white,grey,dark,green,gold,blue,amber,lit,black,steel,glass='e4e6df 84918e 293236 38735c e1b438 396081 995124 7ee9bb 15232b bbc8ca cdebed'.split()
def rgb(c):return [((v/255+.055)/1.055)**2.4 for v in bytes.fromhex(c)]+[1]
def vec(v):return Vector((v[0],-v[2],v[1]))
def piece(k,c,p,size,axis=None,slot=None,detail=2):
 if L>detail:return
 slot=slot or ('glass' if c==glass else 'plastics' if c in [blue,black,dark,lit,amber] else 'metals')
 if k not in parts:parts[k]=dict(id=k,slots=[slot],pivot=p,parent=None,status='solid',intact=k,replacement=None,anchor='bolted',mass=0,shapes=[])
 part=parts[k]
 slot=part['slots'][0]
 if L==0:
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
  if L==0 and min(size)>.026 and slot=='metals' and detail==2:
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
def base(w,d):
 b('base',dark,0,.05,0,w-.12,.1,d-.12)
 b('base',grey,0,.37 if model=='sink' else .48,-.015,w-.04,.54 if model=='sink' else .76,d-.03)
 for i in [-1,0,1]:
  width=.45 if w==1.5 else w/3
  x=i*(w-width)/2
  n=3 if i and model=='wet' else 1
  for j in range(n):
   y=.1+(j+.5)*.76/n
   b('door'+str(i+1),white,x,y,d/2-.019,(width if i else w-2*width)-.012,.76/n-.012,.022)
   b('door'+str(i+1),dark,x,y+.28/n,d/2-.004,.15,.017,.008,1)
def spout(k,x,z,h,c):
 up(k,steel,x,.9,z,.031,h-.073)
 up(k,c,x,.91,z,.05,.048,1)
 for i in range(6):
  def arc(j):return (x,.9+h-.073+.06*sin(j*pi/6),z+.06*(1-cos(j*pi/6)))
  rod(k,steel,arc(i),arc(i+1),.026,1)
def modelled():
 if model.startswith('sign'):
  b('plate',white,0,0,0,.21,.297,.003)
 elif model in ('wet','wet-right','sink'):
  w=1.5 if model.startswith('wet') else 1.2
  base(w,.75)
  if model=='sink':
   for s in [-1,1]:
    b('rim',dark,s*.45,.88,0,.3,.04,.75)
    b('rim',dark,0,.88,s*.2925,.6,.04,.165)
    b('basin',steel,s*.31,.76,0,.02,.2,.42)
    b('basin',steel,0,.76,s*.22,.64,.2,.02)
   b('basin',grey,0,.65,0,.64,.02,.46)
   up('drain',black,0,.66,0,.066,.001)
   spout('water',0,-.257,.36,blue)
  else:
   b('counter',dark,0,.88,0,w,.04,.75)
   for s in [-1,1]:b('rack',steel,s*.645,1.22,-.26,.03,.64,.125)
   for j,y in enumerate([1.23,1.56]):
    k='shelf'+str(j)
    b(k,grey,0,y-.01,-.265,1.32,.02,.2)
    b(k,steel,0,y+.0075,-.17,1.32,.015,.01,1)
    for i in range(6):
     x=(i-2.5)*.2;h=.14+.04*(i%3);name='bottle'+str(j*6+i)
     socket(k,name,[x,y,-.26],[.08,h,.08])
     if j and i==(4 if model=='wet-right' else 1):continue
     up(name,amber,x,y,-.26,.08,h-.035)
     up(name,white,x,y+.028,-.26,.081,.05,1)
     up(name,blue,x,y+h-.035,-.26,.045,.035,1)
     parts[name].update(mass=.25,anchor='breakaway',parent=k)
   spout('gas',-.11,-.13,.18,gold);spout('water',.11,-.13,.18,blue)
 elif model in ('compact','filtered','ducted'):
  small=model=='compact';duct=model=='ducted'
  w,d=(1.2,.52) if small else (1.5,.85)
  base(w,d);z=d/2-.026
  b('deck',dark,0,.88,0,w,.04,d)
  b('liner',grey,0,1.4,-d/2+.023,w-.18,1,.046)
  for s in [-1,1]:
   b('frame',white,s*(w/2-.045),1.4,-.013,.09,1,d-.026)
   b('rail',dark,s*(w/2-.094),1.4,z-.024,.008,1,.028,1)
   for i in range(3):rod('valves', [blue,gold,green][i],(s*(w/2-.045),1+i*.09,z),(s*(w/2-.045),1+i*.09,z+.026),.043,1)
  b('sash',glass,0,1.4,z-.025,w-.18,1,.008)
  socket('sash','travel',[0,1.9,z-.025],[w-.18,.45,.008])
  b('grip',steel,0,.935,z-.009,w-.18,.036,.024)
  b('sill',grey,0,.904,z-.013,w,.008,.026)
  b('housing',white,0,2.04,-.013,w,.28,d-.026)
  b('housing',dark,0,2.04,z+.001,w-.18,.205,.002,1)
  for j in range(3):b('liner',dark,0,1.04+j*.057,-d/2+.048,w-.25,.012,.003,1)
  for s in [-1,1]:
   for j in range(9):
    def loop(i):
     a=pi*i/9
     return (s*(w*.18+.09*cos(a)),1.48+.26*sin(a),-d/2+.085)
    rod('hose'+str(s+1),amber,loop(j),loop(j+1),.013,1)
   for end in [0,9]:
    x,y,t=loop(end)
    rod('hose'+str(s+1),steel,(x,y,t),(x,y,-d/2+.046),.019,1)
  if duct:up('duct',steel,0,2.18,0,.39,.17)
  else:
   for y in [1.97,2.09]:
    for i in range(4):b('housing',grey,0,y+i*.016,z+.004,w-.39,.008,.004,1)
  b('pilot',lit,w/2-.08,1.99,z+.002,.045,.026,.004)
  for i,x in enumerate([-.3,.3] if small else [-.54,-.33,.33,.54]):
   k='stand'+str(i)
   b(k,dark,x,.915,-.073,.145,.03,.17)
   up(k,steel,x,.93,-.09,.018,.62)
   b(k,gold,x,1.28,-.042,.119,.028,.125,1)
  for i,x in enumerate([0] if small else [-.13,.13]):
   for j in range(3):
    up('stack'+str(i),glass,x,.9+j*.103,.064,.123-.018*j,.103,1 if j else 2)
    up('lip'+str(i),steel,x,.996+j*.103,.064,.128-.018*j,.007,1 if j else 2)
 elif model=='eyewash':
  up('stem',green,0,0,0,.32,.026)
  up('stem',steel,0,.026,0,.055,.79)
  up('bowl',green,0,.816,0,.36,.104)
  up('bowl',steel,0,.92,0,.323,.002,1)
  for s in [-1,1]:
   k='head'+str(s+1)
   rod(k,steel,(s*.12,.92,0),(s*.08,1.02,0),.033)
   up(k,green,s*.08,1.015,0,.052,.03)
  b('paddle',gold,.18,.882,.09,.1,.093,.02)
 elif model=='shower':
  up('pipe',green,0,0,-.36,.055,2.35)
  rod('pipe',green,(0,2.32,-.36),(0,2.32,0),.05)
  up('head',steel,0,2.16,0,.034,.16)
  up('head',green,0,2.13,0,.25,.06)
  rod('grip',steel,(0,2.3,-.34),(.28,1.67,-.28),.012)
  a=(.28,1.67,-.28);v=(.21,1.51,-.28);u=(.35,1.51,-.28)
  for p,q in [(a,v),(v,u),(u,a)]:rod('grip',gold,p,q,.018)
 else:
  for s in [-1,1]:
   b('legs',grey,s*.6,.36,0,.30,.72,.695)
   for j in range(3):
    b('legs',white,s*.6,.15+.221*j,.35,.285,.209,.022,1)
    b('legs',dark,s*.6,.215+.221*j,.365,.115,.014,.014,1)
   b('riser',steel,s*.66,.93,-.263,.044,.34,.19)
  b('top',dark,0,.74,0,1.5,.04,.75)
  b('riser',grey,0,1.103,-.267,1.4,.034,.21)
  socket('top','project',[0,.76,.17],[.32,.1,.2])
  if model=='microscopy':
   x=-.28
   b('stand',white,x,.789,.095,.285,.058,.33)
   b('stand',white,x,1.006,-.03,.105,.388,.093)
   b('stand',white,x,1.205,.065,.12,.07,.245)
   b('stage',black,x,.964,.136,.237,.022,.185)
   up('objective',steel,x,1.033,.157,.048,.137)
   up('objective',black,x,1.022,.157,.038,.045,1)
   for s in [-1,1]:
    rod('oculars',black,(x+s*.025,1.212,.157),(x+s*.043,1.324,.25),.047)
    rod('focus',dark,(x,1.04,-.026),(x+s*.084,1.04,-.026),.082,1)
   b('tray',steel,.285,.771,.144,.284,.022,.187)
   for j in range(5):b('tray',blue,.18+j*.052,.785,.144,.038,.006,.134,1)
   b('monitor',dark,.205,1.14,-.26,.24,.04,.132)
   b('monitor',dark,.205,1.217,-.26,.048,.144,.05)
   b('monitor',black,.205,1.401,-.26,.49,.29,.04)
   b('display',blue,.205,1.401,-.239,.451,.248,.002)
   b('cover',glass,.205,1.401,-.236,.451,.248,.004)
   b('pilot',lit,.414,1.265,-.239,.012,.005,.002)
  else:
   for k,x,y,w,h,d in [('scope',-.42,.87,.36,.22,.19),('meter',0,.853,.18,.186,.165),('supply',.405,.82,.26,.12,.24),('generator',.405,.94,.26,.12,.24)]:
    b(k,white,x,y,-d/2,w,h,d)
    b(k,grey,x,y,.002,w-.012,h-.012,.004,1)
    for s in [-1,1]:rod(k,blue if s<0 else amber,(x+.057+s*.026,y-.023,.004),(x+.057+s*.026,y-.023,.023),.024,1)
    b(k,black,x-.035,y+.012,.006,.078,.047,.005,1)
   b('display',black,-.468,.87,.011,.22,.14,.004)
   b('cover',glass,-.468,.87,.015,.22,.14,.004)
   for s in [-1,1]:
    b('scope',dark,-.468+s*.115,.87,.013,.01,.16,.016,1)
    b('scope',dark,-.468,.87+s*.075,.013,.22,.01,.016,1)
   b('board',green,0,.775,.228,.28,.03,.16)
   for s in [-1,1]:
    for j in range(12):
     def pt(i):
      t=i/12
      return (.462+s*.026+(.075*s-.462-s*.026)*t,(.857+s*.06)*(1-t)+.79*t+.104*sin(pi*t),.023+.207*t+.065*sin(pi*t))
     rod('lead'+str(s+1),blue if s<0 else amber,pt(j),pt(j+1),.009,1 if j else 2)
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
    uv.data[i].uv=(v.x/.21+.5,v.z/.297+.5) if model.startswith('sign') else (v.x+v.y,v.z+v.y)
  points.extend([(v.co.x,v.co.z,-v.co.y) for v in me.vertices])
  costs[k]=dict(triangles=sum(len(f.vertices)-2 for f in me.polygons),colourDraws=0,shadowDraws=0)
 # Runtime merges all vertex-painted pieces of each finish, retaining part ranges.
 batches=set()
 for k in costs:
  slot=parts[k]['slots'][0]
  channel=('glass' if slot=='glass' else 'solid') if L==2 else ('print' if k in ('plate','display') else 'pilot' if k=='pilot' and L==0 else slot)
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
def vice(x,y,z):
 b('foot',blue,x,y+.021,z,.32,.042,.22)
 b('slide',steel,x,y+.072,z,.14,.06,.216)
 for s in [-1,1]:
  k='jaw'+str(s+1)
  b(k,blue,x,y+.121,z+s*.07,.24,.098,.064)
  b(k,steel,x,y+.17,z+s*.048,.26,.04,.036)
  if L==0:
   for i in range(-10,11):b(k,dark,x+i*.012,y+.171,z+s*.029,.002,.034,.002,0)
 rod('handle',steel,(x-.17,y+.069,z+.095),(x+.17,y+.069,z+.095),.016)
 for s in [-1,1]:up('handle',dark,x+s*.16,y+.052,z+.095,.02,.034,1)
def shop():
 if model=='pane':
  b('pane',glass,0,1.109,0,1.411,2.218,.01)
 elif model=='cabinet':
  b('base',dark,0,.06,0,1,.12,.66)
  b('housing',white,0,1.03,-.045,1.1,1.82,.61)
  for s in [-1,1]:b('frame',grey,s*.49,1.03,.305,.12,1.82,.09)
  b('door',grey,0,.54,.3,.84,.82,.08)
  b('port',black,0,1.36,.28,.78,.56,.04)
  for i in range(7):b('port',steel,0,1.19+i*.055,.307,.57,.009,.014,1)
  b('cover',glass,0,1.36,.33,.78,.56,.01)
  b('controls',dark,0,1.011,.29,.84,.09,.06)
  for i in range(5):b('controls',gold if i==0 else steel,-.36+i*.072,1.01,.328,.042,.042,.016,1)
  b('pilot',lit,.32,1.01,.325,.1,.024,.01)
  for i in range(5):b('housing',dark,0,1.72+.031*i,.263,.76,.013,.006,1)
 elif model=='vice':vice(0,0,0)
 elif model=='fabrication':
  b('base',grey,0,.4275,0,1.44,.855,.69)
  for j in range(4):
   b('drawer',blue,-.44,.116+j*.205,.354,.52,.195,.018,1)
   b('drawer',steel,-.44,.16+j*.205,.369,.23,.018,.012,1)
  piece('timber','b37a48',[0,.8775,0],[1.5,.045,.75],slot='wood')
  vice(.47,.9,.255)
 else:
  lathe=model=='lathe'
  mill=model=='mill'
  w,d=(2.35,1.05) if lathe else (1.55,1.2) if mill else (1.3,.85)
  b('base',dark,0,.065,0,w,.13,d)
  if lathe:
   for s in [-1,1]:b('base',green,s*.81,.46,0,.58,.66,.84)
   b('bed',grey,0,.87,0,2.31,.16,.82)
   for s in [-1,1]:b('bed',steel,0,.98,s*.163,2.26,.06,.07)
   b('housing',green,-.88,1.27,0,.52,.52,.73)
   rod('chuck',steel,(-.62,1.3,0),(-.41,1.3,0),.34)
   for i in range(3):
    a=i*2*pi/3
    b('chuck',dark,-.39,1.3+.095*sin(a),.095*cos(a),.04,.066,.066,1)
   b('carriage',grey,.06,1.081,.065,.47,.142,.6)
   b('tailstock',green,.83,1.17,0,.34,.32,.42)
   rod('tailstock',steel,(.43,1.3,0),(.96,1.3,0),.104)
   b('guard',glass,-.27,1.38,.31,.68,.46,.016)
   b('guard',glass,-.27,1.602,.05,.68,.016,.504,1)
   x,y,z=-.88,1.28,.38
  else:
   if mill:
    b('column',green,0,1.08,-.32,.49,1.9,.48)
    b('saddle',grey,0,.58,0,.61,.9,.41)
    b('slide',dark,0,.92,.18,.47,.15,.73)
    b('housing',green,0,1.91,-.02,.43,.54,.9)
    x,y,z=0,1.93,.444
   else:
    up('column',steel,-.46,.13,-.18,.26,1.95)
    b('arm',green,0,1.74,-.145,1.27,.225,.32)
    b('housing',grey,.25,1.71,.13,.4,.55,.33)
    b('saddle',grey,.25,.45,.06,.53,.64,.53)
    x,y,z=.25,1.8,.31
   h=1.04 if mill else .82
   b('table',steel,x,h,.125,1.25 if mill else .74,.1,.51)
   for i in range(-2,3):b('table',dark,x,h+.051,.125+i*.094,1.21 if mill else .72,.002,.013,1)
   up('spindle',steel,x,h+.205,.183,.125,(1.64 if mill else 1.435)-h-.205)
   up('spindle',dark,x,h+.11,.183,.033,.095)
   b('guard',glass,x,h+.25,.339,.38,.37,.012)
   for s in [-1,1]:b('guard',glass,x+s*.185,h+.25,.19,.01,.37,.286,1)
  b('controls',dark,x,y,z,.31,.16,.03)
  for i in [-1,0,1]:rod('controls',[blue,gold,'ad3021'][i],(x+i*.088,y,z),(x+i*.088,y,z+.04),.05,1)
  b('pilot',lit,x+.12,y+.055,z+.018,.035,.016,.006)
  for i in [-1,1]:
   a=(.06 if lathe else x)+i*.135
   h=1.079 if lathe else .9 if mill else .69
   rod('wheel',dark,(a,h,.2),(a,h,.41),.032,1)
   for j in range(10):
    def pt(t):return (a+.087*cos(t*pi/5),h+.087*sin(t*pi/5),.41)
    rod('wheel',steel,pt(j),pt(j+1),.018,1)
   rod('wheel',steel,(a-.087,h,.41),(a+.087,h,.41),.018)
  socket('guard','clearance',[0,1.33,.26],[.85,.66,.45])
  socket('chuck' if lathe else 'spindle','head',[x,1.3,.12],[.43,.5,.4])

shop_models='pane cabinet vice fabrication drill mill lathe'.split()
import sys
for model in shop_models if '--shop' in sys.argv else shop_models+'microscopy compact sign-eye sign-restricted sign-electrical sign-machine wet wet-right sink eyewash shower filtered ducted electronics'.split():
 folder=root/model;folder.mkdir(exist_ok=True)
 parts={};files={};levels=[]
 for L in range(3):
  meshes={};sockets=[]
  shop() if model in shop_models else modelled()
  if not L:mounts=sockets
  for k,p in parts.items():
   if k not in meshes:
    s=p['shapes'][0];piece(k,grey,s['center'],s['size'])
  export()
 meta=dict(version=1,item='teaching-lab-kit',model=model,seed=37,origin='mount' if model.startswith('sign') else 'floor',reference='campus-bench',budget='small' if model.startswith('sign') or model=='vice' else 'prop',
  inputs=[dict(path='../lab.py',sha256=hashlib.sha256(Path(__file__).read_bytes()).hexdigest())],
  sources=[dict(date='2026-12-26',url='https://uwaterloo.ca/engineering-machine-shop/equipment' if model in shop_models else 'https://uwaterloo.ca/racicot-organic-chemistry-lab/blog/designing-sustainable-undergrad-organic-chemistry-lab',dimensions=levels[0]['bounds'])],
  variants=[dict(id='standard',outputs=list(files),tint={})],levels=levels,parts=list(parts.values()),slots=[dict(id=s) for s in sorted({p['slots'][0] for p in parts.values()})],sockets=mounts,clips=[],joints=[],files=files)
 (folder/'manifest.json').write_text(json.dumps(meta,separators=(',',':')))
