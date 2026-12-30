"""blender -b -t 2 -P tools/things/soft-furnishings/windows.py [-- WIDTH DROP]"""
import bpy, json, hashlib, sys
from math import sin,cos,pi,ceil,sqrt
from pathlib import Path
out=Path(__file__).resolve().parents[3]/'public/assets/things/soft-furnishings'
bpy.ops.wm.read_factory_settings(use_empty=True)
def clear():
    for o in list(bpy.data.objects): bpy.data.objects.remove(o,do_unlink=True)
    for m in list(bpy.data.meshes):bpy.data.meshes.remove(m)
    for m in list(bpy.data.materials):bpy.data.materials.remove(m)
vs=[];fs=[];uv=[]
def vertex(x,y,z,u=0,v=0):
    vs.append((x/1000,-z/1000,y/1000));uv.append((u/1000,1-v/1000))
def box(x,y,z,a,b,c):
    k=len(vs)
    for i in range(8):
        vertex(x+a*((i&1)-.5),y+b*((i>>1&1)-.5),z+c*((i>>2)-.5),a*(i&1),b*(i>>1&1))
    for f in ((0,2,3,1),(4,5,7,6),(0,1,5,4),(2,6,7,3),(0,4,6,2),(1,3,7,5)):
        fs.append([i+k for i in f])
def grid(nx,ny,fn):
    for j in range(ny+1):
        for i in range(nx+1):
            k=len(vs);vertex(*fn(i/nx,j/ny))
            if i*j:fs.append([k-nx-2,k-nx-1,k,k-1])
def mesh(name,slot,color=(.65,.62,.57)):
    m=bpy.data.meshes.new(name)
    m.from_pydata(vs,[],fs)
    layer=m.uv_layers.new()
    for p in m.loops:layer.data[p.index].uv=uv[p.vertex_index]
    mat=bpy.data.materials.new(slot);mat.use_nodes=True
    mat.node_tree.nodes.get('Principled BSDF').inputs['Base Color'].default_value=(*color,1)
    m.materials.append(mat)
    bpy.context.collection.objects.link(bpy.data.objects.new(name,m))
    vs.clear();fs.clear();uv.clear()
    m.calc_loop_triangles()
    return dict(triangles=len(m.loop_triangles),colourDraws=1,shadowDraws=1)
def save(file):
    file.parent.mkdir(exist_ok=True,parents=True)
    bpy.ops.export_scene.gltf(filepath=str(file),export_format='GLB',export_yup=True,export_animations=False)
def build(kind,w,h,l):
    clear()
    curtain=kind in ('lined','lace')
    rail=w+250 if curtain else w
    head=75 if kind=='roller' else 40
    box(0,head/2,0,rail,head,92)
    for x in (50-rail/2,0,rail/2-50):box(x,(450+head)/2,0,12,450-head,12)
    if kind=='flag':
        for x in (50-w/2,w/2-50):box(x,-15,0,25,40,30)
    if kind=='foil':
        for x in (-w/2,w/2):box(x,-h/2,0,10,h,16)
        box(0,-h+4,0,w,8,16)
        for i in range(1,4):
            for y in (-23,-h+53):box((w-20)*(i/4-.5),y,0,25,45,48)
    if kind in ('vertical','venetian'):box(w/2+10,-400,42,9,800,9)
    if l==2:
        vs.clear();fs.clear();uv.clear()
        grid(1,1,lambda t,v:((t-.5)*rail,v*head,12,t*rail,v*head))
        for x in (50-rail/2,0,rail/2-50):grid(1,1,lambda t,v:(x+(t-.5)*12,head+v*(450-head),0,t*12,v*450))
    parts={'rail':mesh('part__rail__hardware__l%d'%l,'hardware')}
    if curtain:
        for s in [-1,1]:
            def pt(t,v):
                # Each of 24 zigzag runs has equal length even at full stack.
                r=t*24;i=int(r);a=(i%2)+(r-i)*(1-2*(i%2))
                return s*(rail/2-125*t),-v*(h+80),(a-.5)*sqrt(rail**2-125**2)/24,rail*t,(h+80)*v
            grid(24 if l<2 else 20, [10,3,1][l],pt)
    elif kind in ('vertical','venetian'):
        vertical=kind=='vertical'
        n=ceil(w/80 if vertical else h/20)
        for i in range(n):
            k=i-(n-1)/2
            if l==2 and n>46:
                if i==0:grid(1,1,lambda t,v:((t-.5)*w,-h*v,0,t*w,h*v))
            elif l:
                if vertical:grid(1,1,lambda t,v:(80*k,-v*h,(t-.5)*89,t*89,h*v))
                else:grid(1,1,lambda t,v:((t-.5)*w,-h/2-20*k,(v-.5)*25,t*w,v*25))
            elif vertical:box(80*k,-h/2,0,1,h,89)
            else:box(0,-h/2-20*k,0,w,1,25)
    elif kind=='roller':
        grid(1,1,lambda t,v:((w-6)*(t-.5),-h*v,0,t*(w-6),v*h))
        box(0,-h+12.5,0,w-6,25,9)
        grid(1,16,lambda t,v:((w-6)*(t-.5),42+22.5*cos(v*2*pi),22.5*sin(v*2*pi),t*(w-6),141*v))
    elif kind=='flag':
        def flag(t,v):
            sag=40*max(0,1-((t-.5)*w/(w/2-50))**2)
            return (t-.5)*w,-.75*h*v-sag,26*sin(t*12*pi)*(.55+.45*v),t*(w+300),v*.75*h
        grid([48,24,12][l],[14,6,3][l],flag)
    else:
        for i in range(4):
            def foil(t,v):
                corner=35 if i==3 and t==1 and v==1 else 0
                return -w/2+i*(w-20)/4+t*(w+60)/4,-v*(h-30)+corner,(i-1.5)*18+8*sin(t*93+v*271+i*51)*cos(t*43-v*25),t*(w+60)/4,v*(h-30)
            grid([9,5,2][l],[20,6,3][l],foil)
    parts['field']=mesh('part__field__surface__l%d'%l,'surface')
    name='%s-%d-%d'%(kind,w,h)
    file=out/name/('stock-l%d.glb'%l)
    save(file)
    data=file.read_bytes()
    rec=records.setdefault(name,dict(files={},bounds=[]))
    coords=list(zip(*(v.co for o in bpy.data.objects for v in o.data.vertices)))
    rec['bounds'].append([round(max(coords[i])-min(coords[i]),6) for i in (0,2,1)])
    rec['files'][file.name]=dict(bytes=len(data),sha256=hashlib.sha256(data).hexdigest(),textureBytes=0,parts=parts)
manifest=out/'windows.json'
sizes=[(w,h) for w in (800,1200,1600,2000) for h in (1000,1200,1600,2000)]
records={}
if '--' in sys.argv and '--flags' not in sys.argv:
    w,h=map(int,sys.argv[sys.argv.index('--')+1:])
    assert 800<=w<=2000 and 1000<=h<=2000
    sizes=[(w,h)];records=json.loads(manifest.read_text())
    for k in list(records):
        if k.endswith('-%d-%d'%(w,h)):del records[k]
if "--flags" in sys.argv:records=json.loads(manifest.read_text())
for w,h in sizes:
    for kind in ('lined','lace','vertical','venetian','roller','flag','foil'):
        if "--flags" in sys.argv:
            if kind!="flag":continue
            del records["flag-%d-%d"%(w,h)]
        for l in range(3):build(kind,w,h,l)
manifest.write_text(json.dumps(records,sort_keys=True,separators=(',',':'))+'\n')
clear()
# H fixture in coordinates relative to the aperture centre.
for x in (-1300,1300):box(x,-225,0,1400,2550,150)
box(0,-1050,0,1200,900,150);box(0,825,0,1200,450,150)
for x in (-2000,2000):box(x,-225,1500,80,2550,3000)
box(0,-225,3000,4000,2550,80);box(0,1090,1500,4000,80,3000)
mesh('walls','plaster',(.55,.42,.32))
for x in (-634,634):box(x,0,-75,68,1336,110)
for y in (-634,634):box(0,y,-75,1200,68,110)
box(0,-695,-130,1430,65,300)
mesh('trim','enamel',(.84,.77,.65))
box(0,-1540,1500,4000,80,3000);box(0,-770,1600,600,40,600)
for x in (-260,260):
    for z in (1340,1860):box(x,-1145,z,45,710,45)
mesh('oak','wood',(.26,.11,.04))
grid(1,1,lambda t,v:((t-.5)*1200,(v-.5)*1200,0,t,v))
mesh('pane','glass')
box(0,-20,500,20,20,20);mesh('blocker','cube',(.9,.09,.01))
save(out/'opening.glb')
