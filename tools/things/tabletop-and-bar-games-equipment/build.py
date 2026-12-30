"""blender -b -t 2 -P tools/things/tabletop-and-bar-games-equipment/build.py"""
import bpy, math, json, hashlib, random
from pathlib import Path
random.seed(37)
item=Path(__file__).parent.name
root=Path.cwd()/'public/assets/things'/item
profiles={
 'pawn':[(0,1),(.16,1),(.24,.67),(.55,.34),(.64,.62),(.7,.44),(.84,.65),(1,.31)],
 'rook':[(0,1),(.16,1),(.24,.7),(.69,.54),(.78,.9),(1,.9)],
 'bishop':[(0,1),(.12,1),(.22,.68),(.57,.34),(.62,.71),(.68,.4),(.79,.63),(1,.1)],
 'queen':[(0,1),(.14,1),(.2,.7),(.61,.32),(.69,.76),(.76,.42),(.98,.88),(1,.35)],
 'king':[(0,1),(.12,1),(.24,.69),(.56,.34),(.63,.76),(.7,.5),(.8,.74),(.84,.16),(1,.16)],
 'knight':[(0,1),(.16,1),(.23,.7),(.54,.51),(.62,.76),(.75,.77),(.91,.46),(1,.4)],
 'stone':[(0,.55),(.22,.91),(.5,1),(.78,.91),(1,.55)],
 'house':[(0,1),(.63,1),(1,.01)]}
def digest(p): return hashlib.sha256(p.read_bytes()).hexdigest()
for name in ['block','die',*profiles]:
 folder=root/name
 folder.mkdir(exist_ok=True,parents=True)
 files={}; levels=[]
 for level in range(3):
  bpy.ops.wm.read_factory_settings(use_empty=True)
  if name in profiles and level<2:
   rings=profiles[name]; n=4 if name=='house' else (12 if level==0 else 6)
   vs=[]; fs=[]
   for j,(z,r) in enumerate(rings):
    for k in range(n):
     a=math.tau*k/n
     x,y=math.cos(a)*r,math.sin(a)*r
     h=z
     if name=='house': x,y=[(-1,-1),(1,-1),(1,1),(-1,1)][k]; x*=r
     if name=='knight': y+= [0,0,0,.32,-.42,-.42,.12,.33][j]
     if name=='rook' and j==5 and k%3==0:h-=.14
     if name=='queen' and j==6 and k%2:h-=.12
     if name=='bishop' and j==7 and k==1:h-=.16
     vs.append((x,y,h))
     if j:
      i=j*n+k;l=j*n+(k+1)%n
      fs.append((i-n,l-n,l,i))
   fs += [list(reversed(range(n))),list(range(len(vs)-n,len(vs)))]
   mesh=bpy.data.meshes.new(name);mesh.from_pydata(vs,[],fs);mesh.update()
   obj=bpy.data.objects.new(name,mesh);bpy.context.collection.objects.link(obj)
   bpy.context.view_layer.objects.active=obj;obj.select_set(True)
   for axis in range(3):
    low=min(v.co[axis] for v in mesh.vertices);high=max(v.co[axis] for v in mesh.vertices)
    for v in mesh.vertices:v.co[axis]=.02*((v.co[axis]-low)/(high-low)-.5)
   bpy.ops.object.mode_set(mode='EDIT');bpy.ops.mesh.select_all(action='SELECT');bpy.ops.uv.cube_project();bpy.ops.object.mode_set(mode='OBJECT')
  else:
   bpy.ops.mesh.primitive_cube_add(size=.02)
   obj=bpy.context.object
   if name=='die' and level<2:
    mod=obj.modifiers.new('edges','BEVEL');mod.width=.0014;mod.segments=2 if level==0 else 1
    bpy.ops.object.modifier_apply(modifier=mod.name)
  obj.name=f'part__body__finish__l{level}'
  mat=bpy.data.materials.new('finish');mat.diffuse_color=(.61,.39,.2,1);obj.data.materials.append(mat)
  path=folder/f'plain-l{level}.glb'
  bpy.ops.export_scene.gltf(filepath=str(path),export_format='GLB',export_yup=True)
  files[path.name]=dict(sha256=digest(path),bytes=path.stat().st_size,textureBytes=0,parts=dict(body=dict(triangles=sum(len(f.vertices)-2 for f in obj.data.polygons),colourDraws=1,shadowDraws=1)))
  levels.append(dict(bounds=[.02]*3,maxInstances=81,eligible=level==0))
 pose=dict(center=[0]*3,rotation=[0,0,0,1],size=[.02]*3)
 part=dict(id='body',parent=None,slots=['finish'],pivot=[0]*3,mass=.005,anchor='free',status='solid',shapes=[dict(id='body',type='box',**pose)],intact='body',replacement=None)
 manifest=dict(version=1,item=item,model=name,reference='campus-bench',origin='centre',seed=37,budget='small',inputs=[dict(path=f'tools/things/{item}/build.py',sha256=digest(Path(__file__)))],sources=[dict(date='2026-12-26',url='https://www.gamesontap.ca/games/',dimensions=[.02]*3)],variants=[dict(id='plain',tint={},outputs=list(files))],levels=levels,parts=[part],slots=[dict(id='finish')],sockets=[dict(id='grip',part='body',**pose)],clips=[],joints=[],files=files)
 (folder/'manifest.json').write_text(json.dumps(manifest,indent=2)+'\n')

# A joined five-panel tray and a separate lifting lid. Collision retains the cavity.
for kind,w,h,d,t,l,total in [('deck',68,22,93,1,1,10),('dice',40,24,24,1,1,8),('board',280,55,280,4,6,420)]:
 name=kind+'-case'
 folder=root/name;folder.mkdir(exist_ok=True)
 panels=[('base',[0,t/2,0],[w,t,d])]
 for sign,side,end in [(-1,'left','far'),(1,'right','near')]:
  panels.append((side,[sign*(w-t)/2,(h+t-l)/2,0],[t,h-t-l,d]))
  panels.append((end,[0,(h+t-l)/2,sign*(d-t)/2],[w-2*t,h-t-l,t]))
 lid=[('top',[0,h-l/2,0],[w,l,d])]
 vec=lambda coords:[v/1000 for v in coords]
 def shape(row):
  key,center,size=row
  return dict(id=key,center=vec(center),size=vec(size),rotation=[0,0,0,1],type='box')
 volume=sum(math.prod(p[2]) for p in panels+lid)
 grams=max(1,int(total*w*d*l/volume))
 parts=[];files={};levels=[]
 for key,rows,m in [('tray',panels,total-grams),('lid',lid,grams)]:
  parts.append(dict(part,id=key,intact=key,mass=m/1000,shapes=list(map(shape,rows))))
 sockets=[]
 def socket(key,center,size):
  sockets.append(dict(id=key,part='tray',center=vec(center),size=vec(size),rotation=[0,0,0,1]))
 socket('base',[0,0,0],[w,1,d])
 socket('left',[-w/2,h/2,0],[10,10,10]);socket('right',[w/2,h/2,0],[10,10,10])
 socket('hand',[0,h,0],[10]*3);socket('stance',[0,-760,750],[10]*3);socket('facing',[0,-760,450],[10]*3)
 socket('body',[0,240,750],[600,2000,600]);socket('exit',[0,240,1350],[600,2000,600])
 for level in range(3):
  bpy.ops.wm.read_factory_settings(use_empty=True)
  mat=bpy.data.materials.new('finish');mat.diffuse_color=(.61,.39,.2,1)
  costs={}
  for key,rows in [('tray',panels),('lid',lid)]:
   if level==2 and key=='lid':continue
   if level==2:rows=[('envelope',[0,h/2,0],[w,h,d])]
   pieces=[]
   for _,(x,y,z),(a,b,c) in rows:
    bpy.ops.mesh.primitive_cube_add(size=1,location=(x/1000,-z/1000,y/1000))
    obj=bpy.context.object;obj.scale=vec([a,c,b]);obj.data.materials.append(mat);pieces.append(obj)
   bpy.ops.object.select_all(action='DESELECT')
   for obj in pieces:obj.select_set(True)
   bpy.context.view_layer.objects.active=pieces[0]
   if len(pieces)>1:bpy.ops.object.join()
   bpy.ops.object.transform_apply(location=True,rotation=True,scale=True)
   pieces[0].name=f'part__{key}__finish__l{level}'
   costs[key]=dict(triangles=len(rows)*12,colourDraws=1,shadowDraws=1)
  if level==2:costs['lid']=dict(triangles=0,colourDraws=0,shadowDraws=0)
  path=folder/f'plain-l{level}.glb'
  bpy.ops.export_scene.gltf(filepath=str(path),export_format='GLB',export_yup=True)
  files[path.name]=dict(sha256=digest(path),bytes=path.stat().st_size,textureBytes=0,parts=costs)
  levels.append(dict(bounds=vec([w,h,d]),maxInstances=8,eligible=level==0))
 data=dict(manifest,model=name,parts=parts,files=files,levels=levels,sockets=sockets,origin='floor')
 data['sources']=[dict(date='2026-12-26',url='https://www.gamesontap.ca/games/',dimensions=vec([w,h,d]))]
 (folder/'manifest.json').write_text(json.dumps(data,indent=2)+'\n')
