"""Original metric pantry meshes. Blender 5.3.1, no external model inputs.

Millimetres in X/up/front below, converted to Blender X/-front/Z at the mesh
boundary. _PANTRY stores cut, surface and print region per vertex. Each piece
has closed end faces so withdrawing a range never leaves a hole.
"""
import bpy, math, json, sys, struct, random
from pathlib import Path
from math import pi, sin, cos, sqrt

paper, cream, sauce, rice, blue = 'f0ece1','fff8e7','c52917','e8d39a','175185'
bread, toast, beef, veg, gold = 'f6cd80','b75e26','763320','609936','f9b532'
foil, ink, ice, glaze = 'd8e1e4','272338','97cfeb','844225'
# Material channels. Regions 1 and 2 are curved and planar ink.
BOARD, FOOD, WET, METAL, CLEAR, CAP, LEAF, PLATE, LIQUID, FOAM, TAB, PEARL = range(12)
def rgb(col):
    return tuple(((c/255+.055)/1.055)**2.4 if c>10 else c/3294.6 for c in bytes.fromhex(col))

def ellipse(rx,rz,n=12,angle=0):
    return [(rx*cos(i*2*pi/n+angle),rz*sin(i*2*pi/n+angle)) for i in range(n)]
def rect(w,d,k=0):
    a,b=w/2,d/2
    if not k:return [(-a,-b),(a,-b),(a,b),(-a,b)]
    return [(-a+k,-b),(a-k,-b),(a,-b+k),(a,b-k),(a-k,b),(-a+k,b),(-a,b-k),(-a,-b+k)]
def loft(rings,c,cut=0,finish=BOARD,label=0,x=0,z=0,angle=0,loop=False):
    n=len(rings[0][1]);start=len(points)
    for y,poly in rings:
        assert len(poly)==n
        for u,v in poly:
            points.append(((x+u*cos(angle)-v*sin(angle))/1000,-(z+u*sin(angle)+v*cos(angle))/1000,y/1000))
    def face(indices,stamp=0):
        faces.append(tuple(i+start for i in indices))
        tags.append((rgb(c),cut,finish,stamp))
    if not loop:face(range(n))
    for k in range(len(rings)-1):
        for j in range(n):
            a,b=k*n+j,k*n+(j+1)%n
            # Only the external wall receives ink. The return edges and
            # inner walls of hollow packaging carry their original finish.
            print_wall=label if rings[k+1][0]>rings[k][0] else 0
            if label in (2,3) and rings[k][1][j][0]<=rings[k][1][(j+1)%n][0]:
                print_wall=0
            face((a,a+n,b+n,b),print_wall)
    last=(len(rings)-1)*n
    if loop:
        for j in range(n):
            b=(j+1)%n
            face((last+j,j,b,last+b))
    else:face(reversed(range(last,last+n)))
def spin(profile,c,cut=0,finish=BOARD,label=0,n=12,**kw):
    loft([(y,ellipse(r,r,n)) for y,r in profile],c,cut,finish,label,**kw)
def slab(poly,base,top,c,cut=0,finish=FOOD,label=0,**kw):
    loft([(base,poly),(top,poly)],c,cut,finish,label,**kw)
def chip(x,y,z,w,h,d,c,cut=0,finish=FOOD,a=0,n=5):
    slab(ellipse(w/2,d/2,n),y,y+h,c,cut,finish,x=x,z=z,angle=a)
def gem(x,y,z,w,h,d,c,cut,finish=FOOD,n=5):
    loft([(y,ellipse(w*.27,d*.27,n)),(y+h*.45,ellipse(w/2,d/2,n)),(y+h,ellipse(w*.19,d*.19,n))],
         c,cut,finish,x=x,z=z,angle=rng.random()*pi)
def annulus(y,r,t,h,c,n=12,finish=METAL):
    # A closed rolled lip with an unobstructed opening.
    spin([(y,r),(y+h,r),(y+h-.12,r-t),(y+.12,r-t)],c,0,finish,n=n,loop=True)
def hollow(shape,y,r,b,c,finish=BOARD,label=0):
    # Outer wall, return edge and the inside floor are one closed solid.
    loft([(0,shape(b)),(y,shape(r)),(y-.1,shape(r-2)),(2,shape(b-2))],c,0,finish,label)
def export(path,a,level):
    mesh=bpy.data.meshes.new('pantry')
    mesh.from_pydata(points,[],faces)
    mesh.update()
    assert not mesh.validate(),path
    obj=bpy.data.objects.new('pantry',mesh)
    bpy.context.scene.collection.objects.link(obj)
    mesh.calc_loop_triangles()
    # Compact GLB exporter for the evaluated Blender loop triangles. Preserve
    # exact normals and our custom cut channel without exporter extensions.
    verts,indices,seen=[],[],{}
    for tri in mesh.loop_triangles:
        col,cut,finish,stamp=tags[tri.polygon_index]
        normal=mesh.polygons[tri.polygon_index].normal
        for i in tri.vertices:
            x,y,z=mesh.vertices[i].co
            v=(x,z,-y,normal.x,normal.z,-normal.y,*col,cut,finish,stamp)
            if v not in seen:
                seen[v]=len(verts);verts.append(v)
            indices.append(seen[v])
    name='part__pantry__finish__l'+str(level)
    nodes=[dict(mesh=0,name=name)]+[dict(name='socket__'+s['id'],translation=s['center']) for s in a['sockets']]
    buf=b''.join(struct.pack('<12f',*v) for v in verts)
    idx=struct.pack('<%dH'%len(indices),*indices)
    attrs=['POSITION','NORMAL','COLOR_0','_PANTRY']
    acc=[dict(bufferView=0,byteOffset=i*12,componentType=5126,count=len(verts),type='VEC3') for i in range(4)]
    acc[0].update(min=list(map(min,zip(*verts)))[:3],max=list(map(max,zip(*verts)))[:3])
    acc.append(dict(bufferView=1,componentType=5123,count=len(indices),type='SCALAR'))
    views=[dict(buffer=0,byteLength=len(buf),byteStride=48,target=34962),
           dict(buffer=0,byteOffset=len(buf),byteLength=len(idx),target=34963)]
    mat=dict(name='finish',pbrMetallicRoughness=dict(metallicFactor=0,roughnessFactor=.72))
    prim=dict(attributes=dict(zip(attrs,range(4))),indices=4,material=0)
    doc=dict(asset=dict(version='2.0',generator='Waterloo Blender pantry loops 1'),scene=0,
        scenes=[dict(nodes=list(range(len(nodes))))],nodes=nodes,meshes=[dict(primitives=[prim])],
        materials=[mat],accessors=acc,bufferViews=views,buffers=[dict(byteLength=len(buf)+len(idx))])
    header=json.dumps(doc,separators=(',',':')).encode()
    header+=b' '*(-len(header)%4)
    data=buf+idx;data+=b'\0'*(-len(data)%4)
    path.write_bytes(struct.pack('<4s4I',b'glTF',2,28+len(header)+len(data),len(header),0x4e4f534a)+header+
                     struct.pack('<2I',len(data),0x004e4942)+data)
    bpy.data.objects.remove(obj,do_unlink=True)
    bpy.data.meshes.remove(mesh)
    return len(indices)//3

ivory,steel,wood,plastic,glass='eee9df','c1c5c8','996d45','536477','c2d8db'
def box(x,y,z,w,h,d,c=steel,part=0,f=METAL,k=0,printface=0):
    slab(rect(w,d,k),y,y+h,c,part,f,printface,x=x,z=z)
def dish():
    g=form in ('glass','purchase')
    c,f=(glass,CLEAR) if g else (ivory,PLATE)
    band=[ivory,blue,'c48a35'][v%3]
    r=w/2;n=20
    if form=='mug':
        r=37
        b,m,t=[(36,37,37),(29,37,32),(37,30,37),(31,35,37),(27,32,37)][v//2]
        # Sweep a rectangular section around an open D, buried ends at the wall.
        start=len(points)
        path=[(29,17),(55,17),(59,21),(59,79),(55,83),(29,83)] if v%2 else [(29+30*sin(i*pi/10),50-33*cos(i*pi/10)) for i in range(11)]
        for j,(x,y) in enumerate(path):
            a,bp=path[max(0,j-1)],path[min(j+1,len(path)-1)]
            q=math.atan2(bp[1]-a[1],bp[0]-a[0])
            for u,z in [(-4,-6),(-4,6),(4,6),(4,-6)]:
                points.append(((x+u*sin(q))*.001,z*.001,(y-u*cos(q))*.001))
        def face(indices):
            faces.append(tuple(start+i for i in reversed(indices)));tags.append((rgb(band),1,f,0))
        face([3,2,1,0])
        for j in range(1,len(path)):
            for i in range(4):
                a=(j-1)*4+i;u=(j-1)*4+(i+1)%4
                face([a,u,u+4,a+4])
        face(range(4*len(path)-4,4*len(path)))
        profile=[(0,b),(50,m),(94,t),(98,t),(100,t),(100,t-3),(50,m-3),(5,b-3)]
        first=len(tags)+1
        if v//2==3:
            loft([(y,[(x*(.92 if i%2 else 1),z*(.92 if i%2 else 1)) for i,(x,z) in enumerate(ellipse(a,a,24))]) for y,a in profile],c,0,f)
        else:spin(profile,c,0,f,n=n)
        count=24 if v//2==3 else 20
        for j in range(first+2*count,first+3*count):tags[j]=(rgb(band),0,f,0)
    elif form=='glass':
        b=[36,26,34,33][v]
        profile=[(0,b),(7,b),(120,r),(130,r),(130,r-2),(8,b-2)]
        if v==3:
            loft([(y,[(x*(.94 if i%2 else 1),z*(.94 if i%2 else 1)) for i,(x,z) in enumerate(ellipse(a,a,32))]) for y,a in profile],c,0,f)
        else:spin(profile,c,0,f,n=8 if v==2 else 24)
    else:
        bowl=form=='bowl';k=v//2
        b=([55,39,32] if bowl else [71,64,54])[k]
        rim=r-[8,14][v%2];mid=[(b+rim)/2,rim-2,b+5][k]
        foot=9 if bowl and k==2 else 4
        first=len(tags)+1
        spin([(2,b-6),(0,b-4),(0,b),(foot,b),(h*.6,mid),(h-3,rim),(h-3,r-1),(h-2,r),(h,r),(h,r-2),(h,r-6),(h,rim),(h*.6+3,mid-3),(foot+2,b-3)],c,0,f,n=24)
        if not g:
            for j in range(first+9*24,first+10*24):tags[j]=(rgb(band),0,f,0)
def cutlery():
    # Stamped shells are thinner than the 5 mm pitch throughout the stack.
    end=d/2;neck=-end+(90 if form=='knife' else 55)
    slab([(-5,neck-1),(5,neck-1),(8,end-5),(6,end),(-6,end),(-8,end-5)],0,3,steel,0,METAL)
    if v==1:
        for i in range(9):chip(0,2.9,end-7-i*6,3,1,3,steel,1,METAL,n=8)
    if v==2:
        for i in [-3,0,3]:box(i,2.9,end-33,1,1,49,steel,1,METAL,.4)
    if v==3:
        box(0,2.8,end-34,11,.6,60,wood,1,FOOD,2)
        for z in [end-10,end-55]:chip(0,3.3,z,4,1,4,steel,2,METAL,n=8)
    if form=='fork':
        box(0,0,neck-7,25,3,15,steel,1,METAL,2)
        for i in range(4):
            x=(i-1.5)*7
            loft([(1,[(x-2,neck-14),(x+2,neck-14),(x+2,neck-12),(x-2,neck-12)]),
                  (13,[(x-1,-end),(x+1,-end),(x+1,-end+3),(x-1,-end+3)]),
                  (15,[(x-.6,-end),(x+.6,-end),(x+.6,-end+2),(x-.6,-end+2)])],steel,2+i,METAL)
    elif form=='knife':
        slab([(-10,-end+6),(-4,-end),(6,-end),(10,neck),(0,neck+2),(-10,neck-7)],0,3,steel,1,METAL)
        # A raised blunt tip.
        for i,(x,z,y) in enumerate(points):
            if -z*1000<neck:points[i]=(x,z,y+.007*(z*1000+neck)/90)
    else:
        loft([(0,ellipse(6,12,20)),(12,ellipse(15,28,20)),(15,ellipse(15,28,20)),(3,ellipse(6,12,20))],steel,1,METAL,z=-end+28)
        box(0,0,neck-10,8,3,21,steel,2,METAL,1)
def stores():
    if form=='tray':
        c,f=[(wood,FOOD),(steel,METAL),(plastic,CAP)][v]
        box(0,0,0,w,5,d,c,0,f,3)
        for i in range(5):box((i-2)*83,5,0,8,45,242,c,1+i,f,v+.5)
        for i in [-1,1]:box(0,5,i*125,340,45,10,c,7+i,f,2.2+v)
    else:
        box(0,0,0,w,6,d,wood,0,FOOD,2)
        for i in [-1,1]:
            box(i*111,6,0,8,114,64,wood,2+i,FOOD,3)
            box(i*110.8,40,0,8.4,40,43,blue,2+i,CAP,2)
        box(0,6,29,215,12,6,steel,4,METAL,1)
        box(0,6,-29,215,94,6,wood,5,FOOD,1)
def pots():
    if form=='tinpan':
        loft([(0,rect(286,212,10)),(53,rect(302,230,14)),(55,rect(302,230,14)),(55,rect(298,226,13)),(2,rect(282,208,9))],steel,0,METAL)
        for i in [-1,1]:box(i*157,49,0,16,5,115,steel,2+i,METAL,6)
        return
    r=d/2;top=a['unit'].get('lid',h)
    b=70 if form=='wok' else r*.81
    spin([(0,b),(3,b+1),(top*.42,(b+r)/2+3),(top-3,r-1),(top,r),(top,r-2),(top*.42,(b+r)/2),(4,b-2)],steel,0,METAL,n=16)
    annulus(top-2,r,2,1.8,steel,16)
    if a['unit']['centre']:
        y=a['unit']['grips'][0][1]-9
        box(r+14,y-6,0,38,12,23,steel,1,METAL,4)
        box((r+26+w-r)/2,y-9,0,w-2*r-26,18,30,plastic,2,CAP,7)
        for j in range(2):chip(r+40+10*j,y+8,0,6,1.5,6,steel,3,METAL,n=8)
    else:
        y=top-16 if form=='braiser' else top-24
        for i in [-1,1]:
            for z in [-34,34]:box(i*(r+8),y-5,z,32,10,10,steel,2+i,METAL,3)
            box(i*(w/2-6),y-7,0,12,14,80,plastic,2+i,CAP,4)
    if 'lid' in a['unit']:
        spin([(top,r-1),(top+3,r-1),(top+21,33),(top+22,16)],steel,4,METAL,n=12)
        spin([(top+21,10),(h-8,17),(h-2,18),(h,15)],plastic,5,CAP,n=8)
def tools():
    knife=form=='blade'
    c,f=(wood,FOOD) if knife or not v else (plastic,CAP)
    box(w/2-57,h*.18,0,114,h*.64,25,c,1,f,8)
    if knife:
        for x in [73,108,143]:chip(x,20,0,6,1,6,steel,2,METAL,n=8)
        profile=[(-165,[-22,-10,-19,11][v]),(-155,-22.5),(50,-22.5),(55,21),(0,22.5),(-118,[9,21,0,22][v])]
        if v==1:profile=profile[:5]+[(x,19+3*(j%2)) for j,x in enumerate(range(-5,-155,-5))]
        slab(profile,10,15,steel,0,METAL)
        box(51,0,0,7,25,32,steel,3,METAL,2)
        return
    c,f=(wood,FOOD) if v in (0,3) else (steel,METAL)
    box(-9,18,0,120,14,15,c,2,f,4)
    if v in (0,2,3):
        loft([(0,ellipse(19,15,20)),(45,ellipse(50,40,20)),(50,ellipse(50,40,20)),(6,ellipse(17,13,20))],c,0,f,x=-110)
        box(-76,13,0,41,15,15,c,3,f,4)
        if v==3:
            for j in range(5):box(-110,23,j*10-20,65,4,3,wood,4,FOOD,1)
    elif v==4:
        for i in range(5):
            start=len(points)
            loft([(0,ellipse(53,40,16)),(2,ellipse(53,40,16)),(2,ellipse(51,38,16)),(0,ellipse(51,38,16))],steel,3+i,METAL,x=-107,loop=True)
            q=i*pi/5
            for j in range(start,len(points)):
                x,y,z=points[j];z-=.001
                points[j]=(x,y*cos(q)-z*sin(q),.025+.65187*(y*sin(q)+z*cos(q)))
    elif v==5:
        for i in [-1,1]:
            box(-61,19,16*i,157,12,10,steel,3+i,METAL,4)
            chip(-132,0,24*i,56,50,32,plastic,4+i,CAP,n=12)
            box(12,18,i*9,14,14,20,steel,6,METAL,2)
    else:
        box(-72,10,0,34,30,80,c,0,f,6)
        n=4 if v==1 else 6 if v==7 else 1
        for j in range(n):
            z=((j+.5)/n-.5)*80
            box(-121,0,z,78,8,80/n-(4 if n>1 else 0),c,3+j,f,3)
            box(-87,6,z,10,15,80/n-5,c,3+j,f,2)
            box(-155 if v==7 else -73,6,z,9,44,80/n-6,c,3+j,f,1)
def packs():
    tone=['175185','35705c','ac3824','74437f'][v%4]
    if form=='jar':
        spin([(0,18),(4,22.5),(78,22.5),(85,18)],tone,0,CLEAR,1,n=20)
        spin([(84,22),(97,22),(100 if v%3==0 else 99,20)],plastic,1,CAP,n=20)
        if v%3==1:
            for x,z in ellipse(10,10,6):chip(x,98.8,z,4,1.2,4,ink,2,CAP,n=8)
        if v%3==2:box(0,96,12,20,4,19,ivory,2,CAP,3)
    elif form=='cereal':
        box(0,0,0,w,h-3,d,tone,0,BOARD,1,2)
        for i in [-1,1]:box(0,h-3,i*16,169,3,32.4,paper,2+i,BOARD,1)
        box(0,1,32,165,3,1,paper,4,BOARD,.4)
    elif form=='rice':
        loft([(0,rect(133,67,10)),(18,rect(w,d,14)),(180,rect(w,d,9)),(211,rect(149,5,2))],tone,0,BOARD,2)
        box(0,210,0,w,10,5,paper,1,BOARD,2)
        box(0,0,0,120,8,70,rice,2,BOARD,3)
        box(0,199,0,149,2,19,rice,3,BOARD,.5)
    else:
        loft([(0,rect(116,90,10)),(9,rect(126,d,8)),(36,rect(126,d,8)),(45,rect(116,90,10))],tone,0,BOARD,2)
        for i in [-1,1]:box(67*i,20,0,11,5,d,paper,2+i,BOARD,2)
bpy.ops.wm.read_factory_settings(use_empty=True)
source,out=map(Path,sys.argv[-2:])
for a in json.loads(source.read_text()):
    u=a['unit'];form=u['form'];v=u['variant'];w,h,d=u['size']
    root=out/a['model'];root.mkdir(parents=True,exist_ok=True)
    for level,file in enumerate(a['variants'][0]['outputs']):
        points,faces,tags=[],[],[]
        if level:box(u['centre'],0,0,w,h,74 if form=='mug' else d,ivory,0,PLATE,1)
        elif form in ('side','purchase','glass','mug','bowl'):dish()
        elif form in ('spoon','fork','knife','teaspoon'):cutlery()
        elif form in ('tray','rack'):stores()
        elif form in ('tool','blade'):tools()
        elif form in ('rice','cereal','noodle','jar'):packs()
        else:pots()
        n=export(root/file,a,level)
        if not level and n>768:print(file,n)
