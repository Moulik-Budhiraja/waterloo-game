"""blender -b -t 4 --factory-startup --python-exit-code 1 -P tools/things/desks-and-office-chairs-home/models.py"""
import bpy, math, json, sys
from math import sin,cos,pi
from pathlib import Path
from mathutils import Vector
root=Path(__file__).resolve().parents[3]
item=Path(__file__).parent.name
out=root/'public/assets/things'/item
bpy.ops.wm.read_factory_settings(use_empty=True)
materials={}
catalog={}
# -- pair refreshes only the student workstation, preserving other exports.
pair_only = '--' in sys.argv and 'pair' in sys.argv[sys.argv.index('--')+1:]
parts_file = root/'src/things'/item/'parts.ts'
if pair_only:
    catalog = json.loads(parts_file.read_text().split('export const stock=')[1])
for name,color,rough in [('oak','996D45',.57),('edge','855232',.57),('maple','C69A65',.41),
    ('steel','C1C5C8',.33),('brass','A68950',.33),('cloth','556474',.89),('blue','536477',.41),
    ('shell','242D38',.43),('trim','CC693E',.52),('white','DEDAD0',.41)]:
    mat=bpy.data.materials.new(name)
    mat.diffuse_color=[(int(color[i:i+2],16)/255)**2.2 for i in (0,2,4)]+[1]
    mat.roughness=rough
    mat.metallic=.62 if name in ('steel','brass') else 0
    mat.use_nodes=True
    shader=mat.node_tree.nodes.get('Principled BSDF')
    shader.inputs['Base Color'].default_value=mat.diffuse_color
    shader.inputs['Roughness'].default_value=rough
    shader.inputs['Metallic'].default_value=mat.metallic
    materials[name]=mat

def xyz(x,y,z): return Vector((x,-z,y))*.001
def part(name,mat,x,y,z,w,h,d,r=0,axis=None,yaw=0,sides=12,bevel_steps=None):
    if axis:
        bpy.ops.mesh.primitive_cylinder_add(vertices=sides,radius=.5,depth=1)
    else: bpy.ops.mesh.primitive_cube_add(size=1)
    obj=bpy.context.object
    obj.name=name
    obj.data.materials.append(materials[mat])
    obj.dimensions=(w*.001,d*.001,h*.001)
    bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
    if axis=='x': obj.rotation_euler.y=pi/2
    if axis=='z': obj.rotation_euler.x=pi/2
    obj.rotation_euler.z=yaw
    obj.location=xyz(x,y,z)
    if r:
        mod=obj.modifiers.new('roundover','BEVEL')
        mod.width=r*.001
        mod.segments=bevel_steps or (2 if r>4 else 1)
        bpy.ops.object.modifier_apply(modifier=mod.name)
    return obj

def rod(name,mat,a,b,r):
    v=xyz(*b)-xyz(*a)
    obj=part(name,mat,*[(i+j)/2 for i,j in zip(a,b)],2*r,v.length*1000,2*r,axis='y')
    obj.rotation_euler=v.to_track_quat('Z','Y').to_euler()

def export(name,grams,cents):
    if pair_only and name not in ('full','task'):
        bpy.ops.object.select_all(action='SELECT')
        bpy.ops.object.delete()
        return
    objects=list(bpy.context.scene.objects)
    bpy.context.view_layer.update()
    parts=[]
    for obj in objects:
        pts=[obj.matrix_world@v.co for v in obj.data.vertices]
        coords=[[p.x*1000,p.z*1000,-p.y*1000] for p in pts]
        bounds=[round(fn(a),3) for fn in (min,max) for a in zip(*coords)]
        mesh=obj.data
        mesh.calc_loop_triangles()
        volume=abs(sum(mesh.vertices[a].co.dot(mesh.vertices[b].co.cross(mesh.vertices[c].co)) for a,b,c in (tri.vertices for tri in mesh.loop_triangles)))/6
        parts.append(dict(id=obj.name,bounds=bounds,volume=volume))
    # Tiny hardware belongs to the carrying panel or harness for mass accounting.
    for p in parts[:]:
        if p['id'].startswith(('cam','cable.')):
            owner=next(q for q in parts if q['id']==('worktop' if p['id'].startswith('cam') else 'cable'))
            owner['volume']+=p['volume']
            parts.remove(p)
    total=sum(p['volume'] for p in parts)
    for p in parts:
        p['grams']=int(p['volume']*grams/total)
    for p in sorted(parts,key=lambda p:(p['grams']-p['volume']*grams/total,p['id']))[:grams-sum(p['grams'] for p in parts)]:
        p['grams']+=1
    for p in parts: del p['volume']
    assert min(p['grams'] for p in parts)>0
    catalog[name]=dict(grams=grams,cents=cents,parts=parts)
    bpy.ops.export_scene.gltf(filepath=str(out/(name+'.glb')),export_format='GLB',export_yup=True,export_animations=False)
    bpy.ops.object.select_all(action='SELECT')
    bpy.ops.object.delete()

def top(w,d,mat='maple',edge='edge'):
    part('worktop',mat,0,726,0+d/2,w,28,d,2)
    part('band',edge,0,711,d/2,w,2,d)
for w,d,grams,cents,name in [(900,550,15000,7500,'compact'),(1200,650,19000,11000,'full')]:
    top(w,d)
    for k in [-1,1]:
        part('panel','white',k*(w/2-12),355,d/2,24,710,d,2)
        for z in (45,d-45): part('cam','steel',k*(w/2-1),682,z,8,2,8,axis='x',sides=8 if name=='full' else 12)
    part('tie','white',0,650,d-10,w-48,120,20)
    part('clip','blue',25-w/2,744,d-25,50,8,50,2)
    export(name,grams,cents)
top(1200,700,'white','blue')
for x in [-500,500]:
    part('foot','blue',x,12.5,350,80,25,650,2)
    part('column','blue',x,215,350,80,380,80,2)
    part('collar','steel',x,415,350,80,20,80)
    part('piston','white',x,567.5,350,68,285,68,2)
part('beam','blue',0,675,600,1080,70,80)
part('tray','steel',0,630,630,1060,20,140)
part('rocker','shell',-520,725,1,40,20,2,0)
for i in range(12):
    def cable(j): return (300+60*cos(j*pi/12),620-60*sin(j*pi/12),665)
    rod('cable','shell',cable(i),cable(i+1),4)
export('lift',36000,36000)
for k,name in [(1,'right'),(-1,'left')]:
    top(1200,650)
    part('wing','maple',k*850,725,-100,500,30,1500,2)
    for x,z in [(-555,45),(-555,605),(1055,605),(1055,-805),(645,-805)]:
        part('leg','blue',x*k,355,z,40,710,40,2)
    part('brace','steel',600*k,690,325,80,40,600)
    export(name,39000,24000)
top(1200,650,'blue','shell')
for x in [-580,580]:
    for z in [40,610]: part('upright','shell',x,355,z,40,710,40,2)
    for y in [20,690]: part('rail','shell',x,y,325,40,40,530)
part('tray','shell',0,684,600,1120,52,100)
part('hook','trim',-645,697,490,90,20,22,2)
part('stop','trim',-695,705,490,10,36,22,2)
export('gaming',23000,19000)
for k in [-1,1]:
    part('case','oak',394.5*k,749.5,663,24,1499,326,2)
    part('mount','brass',356.5*k,1450,818,28,38,16)
    part('divider','oak',119*k,835,666,18,150,288)
    part('stay','brass',386*k,700,264,24,20,472,2)
    rod('strut','brass',(386*k,690,70),(386*k,405,500),9)
    part('hinge','brass',392*k,729,500,20,28,20,axis='x')
part('back','edge',0,749.5,818,765,1499,16)
for y in [750,920,1260,1489]: part('shelf','oak',0,y,655,765,20,310,2)
part('drawer','maple',0,560,520,750,150,20,2)
part('pull','brass',0,560,505,85,14,10,2)
part('cupboard','edge',0,240,515,765,480,30,2)
for x,w in [(-388.25,36.5),(48.25,716.5)]: part('leaf','oak',x,725,250,w,30,500,2)
for z,d in [(15,30),(275,450)]: part('leaf','oak',-340,725,z,60,30,d)
export('secretary',44000,31000)
for name,g in [('task',False),('racer',True)]:
    radius=315 if g else 225
    for i in range(5):
        a=i*pi*2/5
        x,z=-sin(a)*radius,-cos(a)*radius
        part('spoke','shell',x/2,75,z/2,32,28,radius,2,yaw=a)
        part('fork','steel',x,46,z,6,52,18,yaw=a)
        for k in [-8,8]: part('tyre','shell',x+k*cos(a),20,z-k*sin(a),40,8,40,axis='x',yaw=a,sides=12 if g else 8)
    part('post','steel',0,245,0,60,350,60,axis='y')
    part('sleeve','shell',0,145,0,78,178,78,axis='y')
    w,d=(500,460) if g else (440,420)
    part('pan','cloth',0,430,0,w,62,d,18)
    part('rim','trim' if g else 'blue',0,403,0,w-6,10,d-6,4)
    part('spine','shell',0,383,-d/2+20,70,40,120,2)
    part('stem','shell',0,490,-d/2-20,62,220,32,2)
    width,height=(500,490) if g else (360,302)
    for k in [-1,1]:
        part('upright','shell',k*(width/2-14),598+height/2,-d/2-16,28,height,30,6,bevel_steps=2 if g else 1)
        if g: part('bolster','trim',k*212,803,-250,40,390,40,10)
    for y in [613,583+height]: part('frame','shell',0,y,-d/2-16,width,30,32,5,bevel_steps=2 if g else 1)
    for i in range(1,23):
        part('mesh','cloth',0,622+i*(height-48)/23,-d/2-3,width-44,8 if not g else 13,6)
    for x in range(-140,141,20): part('warp','blue',x,598+height/2,-d/2-8,5,height-48,4)
    if g:
        part('neck','steel',0,1100,-254,65,100,20)
        part('pad','shell',0,1180,-220,260,120,90,18)
        part('pipe','trim',0,1180,-220,261,3,91,1)
    export(name,17000 if g else 9000,26000 if g else 9500)
part('pan','oak',0,443,0,440,36,420,8)
for k in [-1,1]:
    for z in [-260,260]:
        part('leg','oak',k*255,205,z,40,410,40,2)
        part('apron','edge',k*219,410,z*.84,112,30,123,2)
    part('stile','oak',k*200,635,-230,40,430,40,2)
for y in [600,705,810]: part('rail','maple',0,y,-225,360,54,30,2)
export('kitchen',6000,8000)
parts_file.write_text('// Generated by models.py. Bounds in millimetres.\nexport const stock='+json.dumps(catalog,indent=1)+'\n')
