"""blender -b -t 2 --python-exit-code 1 -P tools/things/tools-and-yard-equipment/build.py"""
import bpy, bmesh, json, math, hashlib, struct
from pathlib import Path
from mathutils import Vector
from math import sin, cos, tau, pi

item='tools-and-yard-equipment'
root=Path('public/assets/things')/item
ids='hammer driver wrench pliers saw drill ladder push rider blower trimmer chainsaw rake spade shovel snow hose barrow'.split()
rows=[line.split('|')[2:7] for line in Path('design/specs/'+item+'.md').read_text().splitlines() if ' × ' in line and line.startswith('| ') and line.split('|')[3].strip().isdigit()]
palette=['ce3921','202327','acb1ad','424648','edac39','b88450','556369','236353','89cdec']
red,black,metal,cloth,gold,wood,grey,green,water=range(9)
def add(name,c,v,f):
    verts,faces,colors=pieces.setdefault(name,([],[],[]))
    k=len(verts)
    verts.extend(v)
    faces.extend([[k+i for i in face] for face in f])
    colors.extend([c]*len(v))
def loft(name,c,rows):
    n=len(rows[0])
    end=(len(rows)-1)*n
    add(name,c,sum(rows,[]),[list(range(n)),list(range(end,end+n))]+
        [(i,i-i%n+(i+1)%n,i-i%n+(i+1)%n+n,i+n) for i in range(end)])
def block(name,c,x,y,z,w,h,d,taper=1):
    loft(name,c,[[(x+i*w*t/2,y+a*h/2,z+j*d*t/2) for i,j in [(-1,-1),(1,-1),(1,1),(-1,1)]] for a,t in [(-1,taper),(1,1)]])
def shaft(name,c,r,a,b,n=10,r2=None):
    axis=(Vector(b)-Vector(a)).normalized()
    u=axis.orthogonal().normalized()
    v=axis.cross(u)
    loft(name,c,[[tuple(Vector(p)+s*(u*cos(i*tau/n)+v*sin(i*tau/n))) for i in range(n)] for p,s in [(a,r),(b,r2 or r)]])
def tube(name,c,r,points,n=6):
    for a,b in zip(points,points[1:]):shaft(name,c,r,a,b,n)
def wheel(name,x,r,z,w):
    for c,s,d in [(black,r,w),(grey,.68*r,w+4),(metal,.47*r,w+8),(red,.24*r,w+12)]:
        shaft(name,c,s,(x-d/2,r,z),(x+d/2,r,z),16)
    pivots[name]=(x,r,z)
    feet.append((x,0,z))
def handle(y,z):
    shaft('bar',grey,13,(-213,y,z),(213,y,z))
    for s in [-1,1]:shaft('left' if s<0 else 'right',black,19,(s*145,y,z),(s*254,y,z),12)
def model(m):
    if m in ['hammer','driver','wrench']:
        shaft('grip',black,16,(0,0,0),(0,110,0),12)
        for y in range(10,105,12):shaft('grip',red,17,(0,y,0),(0,y+4,0))
        shaft('body',wood if m=='hammer' else metal,11 if m!='driver' else 4,(0,100,0),(0,H-23,0))
        if m=='hammer':
            shaft('face',grey,18,(-68,300,0),(20,300,0),12)
            shaft('face',metal,18,(-68,300,0),(-60,300,0),12)
            for z in [-6,6]:tube('claw',grey,6,[(12,305,z),(42,305,z),(65,283,z)])
        elif m=='driver':
            block('tip',metal,0,228,0,9,24,2)
            for i in range(8):shaft('grip',black,2,(16*cos(i*pi/4),0,16*sin(i*pi/4)),(16*cos(i*pi/4),90,16*sin(i*pi/4)))
        else:
            block('body',grey,0,211,0,64,22,23)
            block('jaw',metal,-24,229,0,17,42,21,.75)
            block('slider',metal,23,229,0,17,42,21,.75)
            shaft('worm',gold,7,(-10,211,9),(10,211,9))
    if m=='pliers':
        for s,k in [(-1,'body'),(1,'jaw')]:
            shaft(k,metal,9,(s*18,63,s*4),(-s*8,200,s*4))
            shaft(k+'-grip',red,11,(s*22,0,s*4),(s*10,108,s*4))
            pivots[k]=pivots[k+'-grip']=(0,145,0)
        shaft('pin',grey,13,(0,145,-14),(0,145,14))
    if m=='saw':
        loft('blade',metal,[[(x,y,z) for x,y in [(-255,65),(-255,130),(145,130),(145,12)]] for z in [-2,2]])
        for i in range(32):
            block('teeth',grey,-249+i*12,63-i*1.6,0,10,10,4,.1)
        tube('body',red,16,[(130,20,0),(130,124,0),(240,124,0),(221,13,0),(130,20,0)],8)
        shaft('grip',black,18,(240,124,0),(221,13,0))
    if m=='drill':
        block('battery',black,25,20,0,127,40,85,.93)
        block('battery',red,25,35,0,130,12,81)
        shaft('grip',grey,24,(15,40,0),(45,153,0))
        block('trigger',gold,7,128,0,20,27,30)
        shaft('body',red,42,(-34,177,0),(105,177,0),16,39)
        for x in range(61,99,9):shaft('vent',black,41,(x,177,0),(x+4,177,0),16)
        shaft('chuck',black,34,(-35,177,0),(-84,177,0),12,18)
        shaft('bit',metal,4,(-84,177,0),(-135,177,0))
        block('chuck',gold,-52,204,0,11,6,7)
    if m=='ladder':
        for s in [-1,1]:
            for key,z in [('body',37),('rear',-37)]:
                block(key,metal,228*s,590,z,44,1180,59)
                block(key+'-foot',black,228*s,24,z,44,48,66)
                feet.append((228*s,0,z))
            shaft('latch',gold,32,(s*199,1130,0),(s*254,1130,0))
            shaft('brace',grey,10,(s*224,160,-37),(-s*224,870,-37))
        for y in range(220,881,220):block('step-'+str(y),grey,0,y-12,35,440,24,70)
        block('cap',red,0,1150,0,500,60,140)
    if m=='push':
        block('body',red,0,97,0,524,100,725,.96)
        block('skirt',red,0,56,0,532,22,739)
        block('bumper',black,0,79,-360,344,42,49)
        shaft('drive',grey,182,(0,146,0),(0,296,0),16,147)
        shaft('drive',red,148,(0,296,0),(0,335,0),16,129)
        for x in range(-90,91,18):block('drive',black,x,335,0,8,5,111)
        block('bag',cloth,0,217,477,371,250,409,.77)
        block('lid',grey,0,354,477,390,30,414)
        for s in [-1,1]:
            for z in [370,475,580]:shaft('bag',grey,6,(s*143,96,z),(s*189,335,z))
            for z,r in [(-238,90),(238,115)]:wheel(('front' if z<0 else 'rear')+str(s+2),s*303,r,z,66)
            tube('bar',grey,13,[(214*s,115,177),(214*s,221,245),(214*s,933,953),(160*s,970,990)])
            shaft('left' if s<0 else 'right',black,19,(0,970,990),(171*s,970,990),16)
            tube('bail',red,6,[(214*s,823,843),(173*s,995,928),(0,995,928)])
    if m=='rider':
        block('body',grey,0,321,0,820,178,1520)
        block('deck',red,0,136,0,1350,122,670,.95)
        block('hood',red,0,593,-500,692,408,850,1.08)
        for y in range(456,700,45):block('vent',black,0,y,-924,550,20,15)
        block('lamp',gold,0,742,-920,565,68,25)
        block('seat',black,0,605,350,490,90,460)
        block('seat',black,0,879,574,490,544,90,.87)
        shaft('column',grey,36,(0,350,-160),(0,950,0))
        tube('steering',black,20,[(150*cos(i*tau/16),950,150*sin(i*tau/16)) for i in range(17)])
        shaft('steering',black,14,(-150,950,0),(150,950,0))
        for s in [-1,1]:
            block('fender',red,448*s,546,590,340,80,623)
            block('pedal'+str(s+2),black,315*s,430,-114,148,45,204)
            for z,r in [(-581,193),(660,265)]:wheel(('front' if z<0 else 'rear')+str(s+2),465*s,r,z,212)
    if m in ['blower','chainsaw','trimmer']:
        z=D/2-150
        block('body',red,0,95,z,175,190,300,.84)
        tube('grip',black,17,[(0,170,z-57),(0,276,z-32),(0,276,z+126),(0,164,z+126)])
        tube('support',grey,14,[(-70,98,z-115),(-70,259,z-115),(70,259,z-115),(70,98,z-115)])
        for i in range(5):block('vent',black,0,49+i*20,z+150,99,9,5)
        if m=='blower':
            shaft('nozzle',black,70,(0,95,z-140),(0,95,-416),16,39)
            shaft('lip',grey,39,(0,95,-416),(0,95,-465),16,51)
        if m=='chainsaw':
            block('chain',grey,0,91,-130,18,112,521)
            block('blade',metal,0,91,-130,20,90,492)
            block('cover',gold,0,91,-134,31,130,522)
            block('guard',black,0,168,z-152,260,175,28)
        if m=='trimmer':
            shaft('shaft',metal,16,(0,90,335),(0,90,-434))
            shaft('hub',black,49,(0,0,-420),(0,146,-420),16)
            shaft('guard',red,155,(0,73,-420),(0,104,-420),20,140)
            shaft('line',gold,3,(-150,31,-420),(150,31,-420))
            shaft('loop',black,24,(0,91,80),(0,215,80))
    if m in ['rake','spade','shovel']:
        shaft('body',wood,15,(0,181,0),(0,H-15,0))
        shaft('grip',black,19,(0,H-200,0),(0,H,0))
        if m=='rake':
            for i in range(-10,11):tube('tines',grey,4,[(0,288,0),(i*25,43,0),(i*25,3,-78)])
            block('comb',red,0,115,0,381,17,12)
        else:
            block('blade',metal if m=='spade' else red,0,144,0,W,288,17,.08 if m=='spade' else 1)
            block('socket',grey,0,291,0,44,131,44)
            if m=='shovel':
                block('edge',metal,0,6,-61,W,12,140)
                for x in [-207,-107,0,107,207]:shaft('rib',red,8,(x,12,-45),(x,273,0))
            for s in [-1,1]:shaft('grip',black,13,(0,H-156,0),(s*73,H-13,0))
            shaft('grip',red,13,(-74,H-13,0),(74,H-13,0))
    if m=='snow':
        block('body',red,0,218,108,452,352,526,.85)
        block('drive',grey,0,432,124,375,127,355)
        block('intake',grey,0,222,-139,540,421,50)
        block('scraper',metal,0,10,-274,540,20,292)
        feet.append((0,0,-381))
        for s in [-1,1]:
            block('guard',red,258*s,206,-270,24,410,300)
            wheel('wheel'+str(s+2),211*s,140,280,87)
            tube('auger',black,17,[(s*i*7,192+136*cos(i*pi/8),-268+136*sin(i*pi/8)) for i in range(33)])
            shaft('bar',grey,14,(s*202,365,260),(s*202,850,-170))
        shaft('axle',metal,22,(-268,192,-268),(268,192,-268))
        shaft('chute',black,80,(0,411,-70),(0,691,-70),16)
        for x in [-74,74]:block('chute',grey,x,721,-124,15,119,219)
        block('chute',red,0,784,-124,164,13,219)
        handle(850,-170)
    if m=='hose':
        for j in range(6):tube('body',green,13,[(201*cos(i*tau/24),13+26*j,201*sin(i*tau/24)) for i in range(25)],4)
        for s in [-1,1]:shaft('end'+str(s+2),gold,18,(s*190,127,0),(s*190,127,82))
    if m=='barrow':
        wheel('wheel',0,154,-536,116)
        block('body',grey,0,319,-88,488,26,688)
        for s in [-1,1]:
            tube('frame',grey,22,[(s*80,154,-536),(s*146,286,-222),(s*171,286,364),(s*184,541,528),(s*200,600,690)],10)
            shaft('left' if s<0 else 'right',black,27,(s*184,541,528),(s*200,600,690))
            tube('stand',grey,17,[(s*160,303,73),(s*160,17,197),(s*160,17,314),(s*160,287,242)])
            feet.append((s*160,0,239))
            block('pan',red,307*s,489,-84,22,339,832)
            block('pan',red,0,489,-84+s*405,620,339,22)
            block('rim',metal,307*s,650,-84,26,20,833)
        block('pan',red,0,331,-84,630,19,823)

def digest(data):return hashlib.sha256(data).hexdigest()
def metric(p):return [round(i*.001,12) for i in p]
def bounds(points):
    return [(min(a),max(a)) for a in zip(*points)]
def centre(b):return [(l+h)/2 for l,h in b]
def size(b):return [h-l for l,h in b]
def grips(m):
    return {
        'pliers':[(-15,50,0),(15,50,0)],'saw':[(232,65,0)],
        'drill':[(38,80,0),(-60,180,0)],'ladder':[(-200,660,35),(200,660,35)],
        'push':[(-133,970,990),(133,970,990)],'rider':[(-150,950,0),(150,950,0)],
        'snow':[(-200,850,-170),(200,850,-170)],'barrow':[(-200,600,650),(200,600,650)],
        'blower':[(0,275,500),(0,259,200)],'trimmer':[(0,275,478),(0,215,184)],
        'chainsaw':[(0,275,370),(0,259,131)],'hose':[(-200,130,40),(200,130,40)],
    }.get(m,[(0,50,0)] if hands==1 else [(0,H-70,0),(0,H-370,0)])
def export(m):
    out=root/m
    out.mkdir(exist_ok=True)
    bpy.ops.wm.read_factory_settings(use_empty=True)
    mat=bpy.data.materials.new('finish')
    mat.diffuse_color=(1,1,1,1)
    mat.roughness=.48
    whole=bounds([v for vs,_,_ in pieces.values() for v in vs])
    scale=[n/a for n,a in zip([W,H,D],size(whole))]
    shift=centre(whole)
    shift[1]=whole[1][0]
    if m=='push':shift=[0,0,0];scale=[1,1,1]
    def transform(v):return [(a-b)*s for a,b,s in zip(v,shift,scale)]
    parts=[]
    weights=[]
    linear=[[(c/255)**2.2 for c in bytes.fromhex(h)]+[1] for h in palette]
    for k,(vs,fs,cs) in pieces.items():
        vs=list(map(transform,vs))
        b=bounds(vs)
        mesh=bpy.data.meshes.new(k)
        mesh.from_pydata([(x*.001,-z*.001,y*.001) for x,y,z in vs],[],fs)
        bm=bmesh.new()
        bm.from_mesh(mesh)
        bmesh.ops.recalc_face_normals(bm,faces=bm.faces[:])
        weights.append(abs(bm.calc_volume())*(10 if cs[0] in [metal,grey] else 1))
        bm.to_mesh(mesh)
        bm.free()
        color=mesh.color_attributes.new(name='paint',type='FLOAT_COLOR',domain='POINT')
        for i,c in enumerate(cs):color.data[i].color=linear[c]
        mesh.materials.append(mat)
        obj=bpy.data.objects.new(k,mesh)
        bpy.context.collection.objects.link(obj)
        parts.append(dict(id=k,parent=None if k=='body' else 'body',slots=['finish'],pivot=metric(transform(pivots[k]) if k in pivots else centre(b)),anchor='free',status='solid',intact=k,replacement=None,
            shapes=[dict(id=k,type='box',center=metric(centre(b)),size=metric(size(b)),rotation=[0,0,0,1])]))
    shares=[(mass-len(parts))*w/sum(weights) for w in weights]
    grams=[1+int(q) for q in shares]
    for i in sorted(range(len(parts)),key=lambda i:(int(shares[i])-shares[i],parts[i]['id']))[:mass-sum(grams)]:grams[i]+=1
    roles=[]
    for p,g in zip(parts,grams):
        k=p['id']
        p['mass']=g/1000
        roles.append(dict(id=k,component=k,grams=g,breakable=True,removable=True,children=[t['id'] for t in parts if t['parent']==k],profile={metal:'steel',grey:'metal',wood:'wood',cloth:'upholstery'}.get(pieces[k][2][0],'plastic')))
    sockets=[]
    def socket(k,pos,sz=(12,12,12),part='body'):
        sockets.append(dict(id=k,part=part,center=metric(pos),rotation=[0,0,0,1],size=metric(sz)))
        return k
    palms=[socket('palm'+str(i),p) for i,p in enumerate(grips(m))]
    bearings=[socket('foot'+str(i),transform(p)) for i,p in enumerate(feet or [next(v for vs,_,_ in pieces.values() for v in vs if v[1]==whole[1][0])])]
    front=1009 if m=='push' else D/2
    socket('column',(0,1000,front+350),(700,2000,700))
    socket('stance',(0,0,front+350))
    if m=='rider':
        socket('seat',(0,650,350))
        for s in [-1,1]:socket('pedal'+str(s+2),(315*s,453,-114))
    if m=='ladder':
        for n in range(1,5):socket('rung'+str(n),(0,220*n,35))
    ext=dict(version=1,revision=1,variant='base',family='tool',kind='functional',mount='free',supports=['floor','tray','cradle','clips','shelf'],bearings=bearings,installation=[],size=[W,H,D],hands=hands,dryGrams=mass,cents=cents,valuationRevision=1,roles=roles,
        grips=[dict(id='grasp',operators=[palms])],stores=[],slots=[],levels=[sockets]*3,
        points=[dict(id='operate',part='body',socket=palms[0],verb='use',handler=item,profiles=['adult'],entry=['column'],exit=['column'],body='column',required=list(pieces),spaces=['column'],targets=dict(hand=palms[0],stance='stance',facing=palms[0]))])
    files={}
    levels=[]
    for level in range(3):
        name='base-l'+str(level)+'.glb'
        costs={}
        for i,p in enumerate(parts):
            k=p['id']
            obj=bpy.data.objects[k if not level else 'part__'+k+'__finish__l'+str(level-1)]
            obj.name='part__'+k+'__finish__l'+str(level)
            if level:
                # Ineligible coarse exports retain the physical extents. Never substitute these for the validated master.
                b=p['shapes'][0]
                x,y,z=b['center'];w,h,d=b['size']
                mesh=bpy.data.meshes.new(k)
                mesh.from_pydata([(x+a*w/2,-z-c*d/2,y+t*h/2) for t in [-1,1] for a,c in [(-1,-1),(1,-1),(1,1),(-1,1)]],[],[(0,1,2,3),(7,6,5,4),(0,4,5,1),(1,5,6,2),(2,6,7,3),(3,7,4,0)])
                mesh.materials.append(mat)
                obj.data=mesh
            costs[k]=dict(triangles=sum(len(f.vertices)-2 for f in obj.data.polygons),colourDraws=int(i==0),shadowDraws=int(i==0))
        bpy.ops.export_scene.gltf(filepath=str(out/name),export_format='GLB',export_vertex_color='ACTIVE',export_all_vertex_colors=True,export_yup=True)
        data=(out/name).read_bytes()
        files[name]=dict(sha256=digest(data),bytes=len(data),textureBytes=0,parts=costs)
        levels.append(dict(bounds=metric([W,H,D]),eligible=level==0,maxInstances=4))
    asset=dict(version=1,item=item,model=m,reference='campus-bench',origin='floor',seed=421,budget='small' if max(W,H,D)<=500 else 'prop',
        inputs=[dict(path='tools/things/'+item+'/build.py',sha256=digest(Path(__file__).read_bytes()))],
        sources=[dict(date='2026-12-25',url='https://www.toro.com/en-ca/product/38753' if m=='snow' else 'https://www.kwlot.ca/membership',dimensions=metric([W,H,D]))],
        variants=[dict(id='base',tint={},outputs=list(files))],levels=levels,parts=parts,slots=[dict(id='finish')],sockets=sockets,joints=[dict(id=p['id']) for p in parts if p['parent']],clips=[],files=files)
    print('EXPORT',m,sum(v['triangles'] for v in files['base-l0.glb']['parts'].values()))
    (out/'manifest.json').write_text(json.dumps(dict(asset=asset,extension=ext,percent=pct),separators=(',',':'))+'\n')
assert len(rows)==18
for m,row in zip(ids,rows):
    W,H,D=map(int,row[0].split('×'))
    mass,cents,hands,pct=map(int,row[1:])
    pieces={};feet=[];pivots={}
    model(m)
    export(m)

# Synthetic calibration fixtures, separate from household inventory.
pieces={}
for s in [-1,1]:
    block('cradle',wood,265*s,15,0,15,30,130)
    block('clips',grey,0,640+s*200,-19,80,28,30)
block('clips',wood,0,561,-56,124,1122,30)
block('pane',water,0,550,286,950,950,6)
block('cradle',wood,0,4,0,556,8,134)
block('floor',grey,0,-15,0,24000,30,24000)
bpy.ops.wm.read_factory_settings(use_empty=True)
for k,(vs,fs,cs) in pieces.items():
    mesh=bpy.data.meshes.new(k)
    mesh.from_pydata([(x*.001,-z*.001,y*.001) for x,y,z in vs],[],fs)
    bm=bmesh.new();bm.from_mesh(mesh);bmesh.ops.recalc_face_normals(bm,faces=bm.faces[:]);bm.to_mesh(mesh);bm.free()
    mat=bpy.data.materials.new(k)
    mat.diffuse_color=tuple((c/255)**2.2 for c in bytes.fromhex(palette[cs[0]]))+(1,)
    mesh.materials.append(mat)
    bpy.context.collection.objects.link(bpy.data.objects.new(k,mesh))
bpy.ops.export_scene.gltf(filepath=str(root/'fixture.glb'),export_format='GLB')
