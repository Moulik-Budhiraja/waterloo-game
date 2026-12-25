"""From source: blender -b -t 3 -P tools/things/hobby-and-sports-gear-home/gear.py"""
import bpy, math, json, hashlib
from pathlib import Path
from mathutils import Vector
from math import sin,cos,tau
item='hobby-and-sports-gear-home'
root=Path('public/assets/things')/item
rows={
 'bag':(850,420,400,2300,8500,'square arched'),
 'skates':(320,290,230,1900,15000,'hockey-mesh hockey-panel figure-mesh figure-panel'),
 'stick':(950,1400,50,450,9500,'straight flared'),
 'frame':(980,1450,160,3100,4000,'fork hoop'),
 'bike':(700,1110,1850,14000,55000,'diamond step'),
 'stand':(380,1150,420,1800,3500,'fork hoop'),
 'guitar':(360,1030,115,2100,28000,'round cutaway'),
 'keyboard':(1000,130,340,4700,24000,'slots dots'),
 'easel':(650,1600,650,4600,11000,'trestle tripod'),
 'machine':(450,320,220,6500,22000,'open shroud'),
 'trainer':(600,1200,1100,32000,48000,'solid spoke'),
 'mat':(610,120,120,1300,4500,'bevel rounded'),
 'rod':(760,125,120,750,9000,'split full'),
 'game':(280,65,270,1000,3000,'chess go trading party')}
ink='22252c';rubber='37393f';silver='b9c3c6';ivory='f8ebca';wood='af6737';gold='e2ae53';accent='275b50';red='b64932'
def poly(points,faces,c):
    vs,fs,cs,tags=groups.setdefault(part,([],[],[],[]))
    fs.extend([[i+len(vs) for i in face] for face in faces])
    vs.extend(points);cs.extend([c]*len(points));tags.extend([tag]*len(points))
def extrude(outline,delta,c):
    p=list(map(Vector,outline));n=len(p)
    poly(p+[v+Vector(delta) for v in p],[list(reversed(range(n))),list(range(n,2*n))]+[[i,(i+1)%n,(i+1)%n+n,i+n] for i in range(n)],c)
def box(x,y,z,w,h,d,c=accent):
    extrude([(x+i*w/2,y+j*h/2,z-d/2) for i,j in [(-1,-1),(1,-1),(1,1),(-1,1)]],(0,0,d),c)
def beam(a,b,r,c=ink,n=8):
    a,b=Vector(a),Vector(b);axis=(b-a).normalized()
    u=axis.orthogonal().normalized();v=axis.cross(u)
    extrude([a+r*(cos(i*tau/n)*u+sin(i*tau/n)*v) for i in range(n)],b-a,c)
def ring(x,y,z,r,t,c=ink,n=24,side=False):
    def point(i,j):
        a,b=i*tau/n,j*tau/6
        u,v,w=(r+t*cos(b))*cos(a),(r+t*cos(b))*sin(a),t*sin(b)
        return (x+w,y+v,z-u) if side else (x+u,y+v,z+w)
    poly([point(i,j) for i in range(n) for j in range(6)],[[i*6+j,(i+1)%n*6+j,(i+1)%n*6+(j+1)%6,i*6+(j+1)%6] for i in range(n) for j in range(6)],c)
def face(points,z,d,c):
    extrude([(x,y,z) for x,y in points],(0,0,d),c)
def draw(k,v):
    global part,tag
    alt=v%2
    if k=='bag':
        box(0,20,0,850,40,400,ink)
        for s in [-1,1]:
            box(s*407.5,215,0,35,350,340)
            box(0,215,s*183,850,350,26)
            for x in [-190,190]:
                box(x,206,s*197,45,344,2,ink);box(x,206,s*199,5,344,2,gold)
            box(0,70,s*197,850,9,2,ivory)
            if alt:
                for i in range(9):
                    a=i*math.pi/8
                    beam((s*421,221+146*sin(a),146*cos(a)),(s*421,221+146*sin(a+.393),146*cos(a+.393)),4,gold,5)
        part='flap';box(0,398,0,850,16,400,ink);box(0,407,0,815,4,360)
        for x in [-90,90]:
            box(x,414,0,24,12,154,wood)
        box(0,409,187,34,12,26,silver)
    if k=='skates':
        for s in [-1,1]:
            z=s*60
            box(0,8,z,320,16,35,red)
            box(0,20,z,294,10,6,silver)
            for x in (-100,87):box(x,42,z,34,34,18,ink)
            box(0,64,z,306,10,110,rubber)
            face([(-141,69),(150,69),(148,99),(126,119),(38,142),(-5,268),(-123,280)],z-50,100,ivory if v>=2 else ink)
            for side in (-1,1):
                for i in range(3 if alt else 6):
                    beam((-115+i*16,120,z+side*51),(-65+i*16,187,z+side*51),3 if alt else 2,accent if alt else silver,4)
            for i in range(5):beam((37-i*8,148+i*23,z-48),(37-i*8,155+i*23,z+48),3,gold,4)
        part='laces';beam((-34,285,-70),(-34,285,70),5,ivory)
        for s in [-1,1]:beam((-34,285,s*63),(-43,255,s*63),4,ivory)
    if k=='stick':
        beam((173,0+35,0),(-450,1365,0),17,ink)
        for i in range(15):
            a=Vector((-450,1365,0));u=Vector((.423,-.906,0))
            beam(a+u*(i*15),a+u*(i*15+14),19,ivory if i%3 else gold)
        if alt:box(-448,1363,0,44,43,44,red)
        part='blade';face([(152,0),(470,0),(470,61),(453,69),(152,69)],-12,24,accent)
        for i in range(10):box(300+i*13,34,0,11,68,26,ivory if i%3 else silver)
    if k=='frame':
        box(0,10,0,980,20,160,ink);box(-379,735,-55,38,1430,36)
        box(310,24,0,340,8,68,rubber)
        for s in [-1,1]:box(310,40,s*38,340,37,8,silver)
        part='clip';box(-379,1245,-25,74,36,24,ink)
        for x in [-412,-346]:box(x,1245,5,8,36,62,gold)
        if alt:box(-379,1245,32,72,12,8,red)
    if k=='stand':
        for s in [-1,1]:
            box(s*165,10,0,50,20,420,ink)
            beam((s*165,20,-130),(0,360,-130),13)
            box(s*80,61,0,36,38,190,rubber);box(s*80,42,-55,180,30,25,ink)
        box(0,70,0,146,20,100,rubber)
        beam((0,20,-130),(0,1150,-130),17,accent)
        part='clip';box(0,862,-83,115,35,55,rubber)
        for s in [-1,1]:box(s*49,862,13,17,36,140,gold)
        if alt:box(0,862,78,100,15,12,ink)
    if k=='guitar':
        # matched bouts with a pinched waist, binding and inset soundboard
        curve=[(0,0),(78,9),(143,44),(176,98),(180,162),(159,219),(122,265),(115,302),(139,357),(141,410),(114,461),(65,493),(0,505)]
        right=curve if not alt else curve[:9]+[(104,370),(72,351),(42,381),(30,480),(0,505)]
        outline=right+[(-x,y) for x,y in curve[-2:0:-1]]
        face(outline,-57,99,wood);face(outline,42,4,ivory);face([(x*.975,250+(y-250)*.975) for x,y in outline],46,2,gold)
        box(0,679,25,54,470,42,wood);box(0,636,48,51,535,8,ink)
        face([(-29,893),(29,893),(44,1024),(-44,1030)],9,38,wood)
        for s in [-1,1]:
            for i in range(3):box(s*42,926+i*39,25,23,12,14,silver)
        for i in range(18):box(0,890-39*i+i*i*.66,52,52,2,2,silver)
        beam((0,304,48),(0,304,50),62,wood,32);beam((0,304,50),(0,304,51),51,ink,32)
        box(0,151,51,148,28,8,ink);box(0,155,55,86,6,2,ivory)
        part='strings'
        for i in range(6):beam(((i-2.5)*12,155,56),((i-2.5)*8,915,56),.8,silver,4)
    if k=='keyboard':
        box(0,25,0,1000,50,340,ink);box(0,86,-94,1000,72,152,rubber)
        for s in [-1,1]:
            box(s*475,89,76,50,82,188,accent)
            for i in range(12):
                if alt:
                    for j in range(6):box(s*(250+i*18),123,-145+j*18,9,2,9,ink)
                else:box(s*(250+i*18),123,-99,8,2,104,ink)
        box(0,124,-96,181,4,56,ink);box(0,127,-96,116,2,39,'79babe')
        part='keys';note=0
        for i in range(36):
            tag=note+1;box(-437.5+i*25,74,76,24,32,188,ivory);note+=1
            if i<35 and i%7 in [0,1,3,4,5]:
                tag=note+1;box(-425+i*25,105,40,14,30,116,ink);note+=1
    if k=='easel':
        for s in [-1,1]:beam((s*300,4,241),(s*40,1565,241),19,wood)
        beam((0,6,-300),(0,1470,215),17,wood)
        box(0,1200,220,300,48,55,wood)
        if alt:
            for s in [-1,1]:beam((0,500,-127),(s*217,500,241),10,silver)
        else:box(0,509,241,474,54,48,wood)
        box(0,820,260,650,60,130,wood);box(0,1100,279,400,500,30,ivory)
        box(0,1475,245,40,250,45,wood);box(0,1360,272,112,20,57,ink)
        part='chalk';box(-100,1250,303,15,14,18,red)
    if k=='machine':
        box(0,25,0,450,50,220,ivory);box(136,166,0,161,232,176,ivory)
        box(0,245,0,432,88,176,ivory);box(-158,198,0,104,91,119,ivory)
        if alt:box(39,159,0,58,150,161,accent)
        box(0,264,89,411,18,3,accent);box(-132,51,32,125,2,132,silver)
        for y in [126,202]:beam((131,y,86),(131,y,109),29,ink,18)
        for x in [-68,68]:box(x,301,0,15,24,25,rubber)
        box(0,314,0,151,12,25,ink)
        part='needle';beam((-155,73,43),(-155,155,43),2,silver)
        box(-155,62,43,16,5,22,ink);tag=2;box(-156,54,0,70,4,200,red)
    if k in ('bike','trainer'):
        if k=='bike':
            a,b,c,d,e=(0,350,570),(0,350,-570),(0,305,105),(0,824,230),(0,807,-348)
            for p,q in [(a,c),(a,d),(c,d),(c,e),(d if not alt else (0,470,143),e),(b,e),(e,(0,1010,-314))]:beam(p,q,20,accent)
            beam(d,(0,925,230),14,silver);box(0,941,210,160,32,225,ink)
            beam((-335,1010,-314),(335,1010,-314),13,silver)
            for s in [-1,1]:beam((s*225,1010,-314),(s*348,1010,-314),19,ink)
            beam((0,313,144),(-225,6,210),9,silver)
            for i,z in enumerate([-570,570]):
                part='wheel'+str(i)
                ring(0,350,z,329,21,ink,36,True);ring(0,350,z,303,6,silver,28,True)
                for j in range(14):beam((0,350,z),(0,350+301*cos(j*tau/14),z+301*sin(j*tau/14)),2,silver,4)
                beam((-42,350,z),(42,350,z),24,rubber)
            part='bell';beam((197,1011,-314),(197,1060,-314),28,gold)
            box(197,1066,-314,18,12,65,ink)
        else:
            for z in (-492,492):box(0,25,z,600,50,95,ink)
            beam((0,50,-492),(0,50,492),32,rubber)
            for p,q in [((0,50,420),(0,870,140)),((0,50,-455),(0,1130,-329)),((0,250,-412),(0,406,282))]:beam(p,q,34,accent)
            box(0,875,140,214,50,239,ink)
            beam((-250,1110,-329),(250,1110,-329),18,silver)
            for x in [-240,240]:beam((x,1110,-329),(x,1176,-86),23,ink)
            box(0,1150,-303,170,92,43,rubber)
            part='wheel0';ring(0,320,-255,195,19,ink,32,True)
            if alt:
                for i in range(8):beam((0,320,-255),(0,320+190*cos(i*tau/8),-255+190*sin(i*tau/8)),11,silver)
            else:beam((-25,320,-255),(25,320,-255),180,silver,32)
            c=(0,320,39)
        part='crank'
        for s in [-1,1]:
            tag=1;beam((s*70,c[1],c[2]),(s*70,c[1]-165*s,c[2]),12,silver)
            tag=2 if s>0 else 3;box(s*125,c[1]-165*s,c[2],111,20,82,ink);box(s*125,c[1]-165*s,c[2]+41,81,9,2,gold)
        tag=1;beam((-80,c[1],c[2]),(80,c[1],c[2]),38,rubber)
    if k=='mat':
        # Keep a continuous core. The two edge profiles differ at the binding.
        beam((-303,60,0),(303,60,0),60,accent,48)
        for s in (-1,1):
            if alt:ring(s*301,60,0,56,4,accent,32,True)
            else:beam((s*298,60,0),(s*305,60,0),56,accent,12)
        for s in [-1,1]:
            for i in range(1,6):ring(s*304,60,0,10*i,1,ivory if alt else ink,18,True)
        part='binding';beam((-25,60,0),(25,60,0),60,ink,32)
    if k=='rod':
        box(0,8,0,760,16,120,ink);box(149,50,0,462,78,115,accent)
        for x in [14,250]:box(x,51,0,21,80,118,wood)
        beam((-380,55,0),(-80,55,0),14,silver)
        beam((-380,55,0),(-242 if alt else -151,55,0),24,wood)
        beam((-189,55,0),(-113,55,0),22,rubber)
        part='reel';beam((-160,77,-29),(-160,77,29),42,ink,24)
        ring(-160,77,32,45,3,silver);beam((-160,77,34),(-126,77,34),5,gold)
        beam((-126,77,34),(-126,77,60),8,wood)
    if k=='game':
        box(0,6,0,280,12,270,wood)
        for s in [-1,1]:
            box(s*125,22,0,30,20,270,accent);box(0,22,s*122.5,220,20,25,accent)
        tag=150;box(0,31,0,220,2,220,ink)
        part='lid';tag=0;box(0,49,0,280,30,270,accent)
        tag=200;box(0,64.5,0,280,1,270,ivory)
        tag=201;box(0,33.5,0,240,1,240,ivory)
        tag=0
        for x in [-124,124]:
            for z in [-124,124]:box(x,33.5,z,4,1,4,gold)
        part='pieces'
        for i in range([32,81,4,2][v]):
            tag=i+1;x=(i%9-4)*22;z=(i//9-4)*22
            colour=(ivory if i<16 else ink) if v==0 else (ink if i%2==0 else ivory) if v==1 else [gold,ink,red,ivory][i]
            beam((x,12,z),(x,19 if v==1 else 26,z),9,colour,6 if v==1 else 8)
            if v!=1:beam((x,26,z),(x,30,z),[7,5,6,8,8,6,5,7][i%8] if v==0 else 6,colour,5)
def digest(path):return hashlib.sha256(path.read_bytes()).hexdigest()
def bounds(vs):
    lo,hi=([fn(col) for col in zip(*vs)] for fn in (min,max))
    return [[round((x+y)/2,5) for x,y in zip(lo,hi)],[round(y-x,5) for x,y in zip(lo,hi)]]
def export(path,level):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    mat=bpy.data.materials.new('finish');mat.diffuse_color=(1,1,1,1)
    costs={};allpoints=[]
    for name,(vs,fs,cs,tags) in groups.items():
        mesh=bpy.data.meshes.new(name)
        mesh.from_pydata([(x/1000,-z/1000,y/1000) for x,y,z in vs],[],fs)
        mesh.update();mesh.materials.append(mat)
        col=mesh.color_attributes.new(name='Color',type='BYTE_COLOR',domain='POINT')
        for i,c in enumerate(cs):col.data[i].color_srgb=(*[x/255 for x in bytes.fromhex(c)],1)
        uv=mesh.uv_layers.new()
        for loop in mesh.loops:uv.data[loop.index].uv=(tags[loop.vertex_index],0)
        o=bpy.data.objects.new(f'part__{name}__finish__l{level}',mesh)
        bpy.context.scene.collection.objects.link(o)
        costs[name]=dict(triangles=sum(len(f)-2 for f in fs),colourDraws=1,shadowDraws=1)
        allpoints+=vs
    bpy.ops.export_scene.gltf(filepath=str(path),export_format='GLB',export_animations=False,export_vertex_color='ACTIVE',export_all_vertex_colors=True,export_materials='EXPORT')
    return dict(sha256=digest(path),bytes=path.stat().st_size,textureBytes=0,parts=costs),bounds(allpoints)[1]
import sys
only=set(sys.argv[sys.argv.index('--')+1:]) if '--' in sys.argv else set()
previous={}
if only:
    for r in json.loads((root/'catalogue.json').read_text())['rows']:previous.setdefault(r['family'],[]).append(r)
catalog=[]
for k,(w,h,d,moneyMass,price,variants) in rows.items():
    if only and k not in only:
        catalog.extend(previous[k]);continue
    for v,variant in enumerate(variants.split()):
        model=k+'-'+variant;folder=root/model;folder.mkdir(exist_ok=True)
        groups={};part='body';tag=0;draw(k,v)
        files={};sizes=[];regions={}
        for name,(vs,_,_,tags) in groups.items():
            regions[name]={str(t):bounds([p for p,i in zip(vs,tags) if i==t]) for t in sorted(set(tags))}
        original=groups
        for level in range(3):
            if level:
                groups={}
                for part,(vs,_,cs,_) in original.items():
                    tag=0;center,size=bounds(vs)
                    box(*center,*size,cs[0])
            path=folder/(variant+f'-l{level}.glb')
            files[path.name],size=export(path,level);sizes.append(size)
        print('RESULT',model,sizes[0],sum(c['triangles'] for c in next(iter(files.values()))['parts'].values()),flush=True)
        catalog.append(dict(model=model,family=k,variant=variant,size=[w,h,d],grams=moneyMass,cents=price,files=files,bounds=sizes,regions=regions))
(root/'catalogue.json').write_text(json.dumps(dict(recipe=digest(Path(__file__)),rows=catalog),separators=(',',':'))+'\n')
