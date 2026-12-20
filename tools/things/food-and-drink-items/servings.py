"""Original metric serving meshes. Blender 5.3.1, no external model inputs.

Millimetres in X/up/front below, converted to Blender X/-front/Z at the mesh
boundary. _FOOD stores cut, surface and print region per vertex. Each piece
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

def liquid_sections(a):
    form=a['model'];f=a['food'];net=f['net']
    if not f['drink']:return []
    # Regular 16-gons. Integrate each frustum exactly and solve the final
    # sub-millimetre by bisection. Cartons have a square cavity.
    bottom,top,r0,r1={
     'coffee':(3,101,31,41),'bottle':(4,169,32,32),'straw':(3,157,31,44),
     'short':(3,119,32.2,32.2),'tall':(3,154,32.2,32.2),'pint':(6,163,31,42),
     'carton':(3,183,45,45)}[form]
    factor=(4 if form=='carton' else 8*sin(pi/8))/1000
    def sample(y):
        r=r0+(r1-r0)*(y-bottom)/(top-bottom)
        return [factor*(y-bottom)*(r0*r0+r0*r+r*r)/3,y,r]
    assert sample(top)[0]>=net,(form,sample(top))
    lo,hi=bottom,top
    for _ in range(45):
        mid=(lo+hi)/2
        if sample(mid)[0]<net:lo=mid
        else:hi=mid
    return [sample(bottom+i*(hi-bottom)/32) for i in range(33)]

def export(path,a,level):
    mesh=bpy.data.meshes.new('serving')
    mesh.from_pydata(points,[],faces)
    mesh.update()
    assert not mesh.validate(),path
    obj=bpy.data.objects.new('serving',mesh)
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
    name='part__serving__finish__l'+str(level)
    nodes=[dict(mesh=0,name=name)]+[dict(name='socket__'+s['id'],translation=s['center']) for s in a['sockets']]
    buf=b''.join(struct.pack('<12f',*v) for v in verts)
    idx=struct.pack('<%dH'%len(indices),*indices)
    attrs=['POSITION','NORMAL','COLOR_0','_FOOD']
    acc=[dict(bufferView=0,byteOffset=i*12,componentType=5126,count=len(verts),type='VEC3') for i in range(4)]
    acc[0].update(min=list(map(min,zip(*verts)))[:3],max=list(map(max,zip(*verts)))[:3])
    acc.append(dict(bufferView=1,componentType=5123,count=len(indices),type='SCALAR'))
    views=[dict(buffer=0,byteLength=len(buf),byteStride=48,target=34962),
           dict(buffer=0,byteOffset=len(buf),byteLength=len(idx),target=34963)]
    mat=dict(name='finish',pbrMetallicRoughness=dict(metallicFactor=0,roughnessFactor=.72))
    prim=dict(attributes=dict(zip(attrs,range(4))),indices=4,material=0)
    doc=dict(asset=dict(version='2.0',generator='Waterloo Blender serving loops 1'),scene=0,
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

def drinks():
    color={
     'coffee':['452012','c68a55','c9853e','9a5437'],
     'bottle':['2e1933','96d8f7','d88a1d','e33b24'],
     'straw':['dba374','ffad13','ad85d7','8eba54'],
     'short':['cd793e','3e1524','ffd743','dfac26'],
     'tall':['fabe21','51160f','e08c22','e1ac26'],
     'pint':['eca50e','ad4815','39111b','f4c743'],
     'carton':['fff8e7','eec997','ff9205','7a3823']}[form][v]
    _,base,r0=curve[0];_,top,r1=curve[-1]
    if form=='carton':
        slab(rect(90,90),base,top,color,0,LIQUID)
        loft([(0,rect(95,95)),(184,rect(95,95)),(224,rect(95,5)),(235,rect(95,4))],brand,0,BOARD,2)
        slab(rect(95,5),225,230,cream)
        spin([(199,12+v),(214,12+v)],cream,0,CAP,n=8,x=18,z=23)
    else:
        spin([(base,r0),(top,r1)],color,0,LIQUID,n=16)
    if form=='bottle':
        # Tapered heel, label recess, shoulder, neck, tamper bead and fluted cap.
        spin([(0,31),(5,35),(12,34),(25,35),(48,34),(120,34),(139,35),
              (157+v*3,34),(185,14),(203,14),(203.5,12),(185,12),(161,33),(4,33)],ice,0,CLEAR,n=12)
        spin([(49,34.65),(119,34.65),(118.9,34.1),(49.1,34.1)],brand,0,BOARD,1,n=16,loop=True)
        annulus(29,35,1,1.8,ice,8,CLEAR)
        spin([(198,15),(201,15)],cream,0,CAP,n=8)
        spin([(202,15.9),(218,15.9),(220,14)],brand,0,CAP,n=12)
        for i in range(6):
            a=i*pi/3
            chip(15.8*cos(a),204,15.8*sin(a),1.6,12,1.6,blue,0,CAP,n=4)
    elif form=='coffee':
        spin([(0,33),(102,43),(102.3,41.5),(2,31.5)],cream,n=16)
        spin([(23,36.2),(70+v*3,41.1+v*.3)],brand,0,BOARD,1,n=16)
        annulus(2,34.5,1.6,2,paper,12,BOARD)
        spin([(101,45),(106,45),(108,42),(115,40),(114,37),(109,36)],ink,0,CAP,n=16)
        chip(0,113,38,16,1,4,'100e12',0,CAP,n=8)
    elif form=='straw':
        spin([(0,32),(158,46),(157.8,44.2),(3,31.2)],ice,0,CLEAR,n=16)
        spin([(155,48),(160,48),(163+v,43)],cream,0,CAP)
        spin([(83,40),(125,43.6),(124.9,43.2),(83.1,39.7)],brand,0,BOARD,1,n=16,loop=True)
        spin([(11,6.3),(230,6.3),(229.8,4.9),(11.1,4.9)],brand,0,CAP,n=8,loop=True)
        if v==0:
            for tier in range(3):
                for j in range(9):
                    a=(j+tier*.43)*2*pi/9
                    x,z,y=26*cos(a),26*sin(a),9+tier*11
                    first=len(points)
                    for dx,dy,dz in [(0,-5,0),(5,0,0),(0,0,5),(-5,0,0),(0,0,-5),(0,5,0)]:
                        points.append(((x+dx)/1000,-(z+dz)/1000,(y+dy)/1000))
                    for k in range(4):
                        u,t=first+1+k,first+1+(k+1)%4
                        faces.extend([(first,u,t),(first+5,t,u)])
                        tags.extend([(rgb('241129'),3-tier,PEARL,0)]*2)
        else:
            for j in range(6+v):
                a=j*2*pi/(6+v)
                gem(29*cos(a),5+(j%3)*9,29*sin(a),14,11,13,['','f4760b','643471','427431'][v],j%3+1)
    elif form in ['tall','short']:
        spin([(0,28),(4,30),(9,33),(h-13-v,33),(h-6,29),(h-2,29)],brand,0,CAP,1,n=16)
        annulus(1,30.3,1.8,2,foil,12)
        annulus(h-3,30,2,3,foil,16)
        spin([(h-3.4,27.8),(h-2.3,27.8)],foil,0,METAL,n=16)
        chip(0,h-2.25,13,16,.3,13,ink,0,METAL,n=8)
        spin([(h-1.83,7),(h-.35,7),(h-.32,4.8),(h-1.85,4.8)],'acb8bf',0,TAB,n=8,loop=True,z=-4)
        chip(0,h-2.1,3,9,1.2,10,foil,0,TAB,n=6)
        annulus(12+v*3,33.05,.7,1.6,cream,8,CAP)
    elif form=='pint':
        spin([(0,34),(6,34),(165,45),(164.9,42.7),(6.1,31.2)],ice,0,CLEAR,n=16)
        annulus(162,45,2,2.85,cream,12,CLEAR)
        spin([(top-.6,r1),(min(top+8+v,164),r1+.42)],cream,0,FOAM,n=16)
        for j in range(3+v):
            gem(j*8-20,top+4,10,9,4,8,cream,0,FOAM,4)
        spin([(56,37.8),(98,40.6),(97.9,40.3),(56.1,37.5)],brand,0,BOARD,1,n=16,loop=True)

def wrapper():
    # The final fold is authored separately. Its point of support remains y=0.
    loft([(0,rect(59,40,4)),(9,rect(65,45,6)),(24,rect(60,40,6)),(30,rect(46,31,3))],
         brand,-1,BOARD,2)
    slab(rect(52,6),25,29,paper,-1,BOARD,z=12,angle=.1)
    for j in range(3):chip(-9+j*8,28,1+j*2,4,2,4,toast,-1,n=3)
def roll():
    spin([(0,37),(14,41),(100,41),(99,39),(2,36)],brand,0,BOARD,1,n=12)
    annulus(97,41,2,2.5,cream,8,BOARD)
    for j in range(4):
        b=3+j*46.8;t=190 if j==3 else b+46.78
        spin([(b,38),(t,38),(t-.36,34),(b+.4,34)],bread,4-j,FOOD,n=8,loop=True)
        spin([(b+.4,33.95),(t-.8,33.95)],[toast,rice,beef,veg][v],4-j,FOOD,n=6)
        for k,c in enumerate([cream,veg,sauce,[gold,beef,cream,'ac682d'][v]]):
            chip(17*cos(k*1.57+j),t-2,17*sin(k*1.57+j),15+v,1.95,11,c,4-j,LEAF if k==1 else FOOD,k,3)
def takeout():
    hollow(lambda k:rect(k*2,k*2-62,11),52,110.5,98,paper,BOARD,2)
    for i in [-1,1]:
        for j in [-1,1]:
            slab(rect(4,9),18,51,cream,0,BOARD,x=i*102,z=j*60,angle=-i*j*.6)
    for k in range(4):
        x,z=(-48 if k%2==0 else 48),(32 if k<2 else -32)
        grain=v==0 or v==2 and x<0
        c=rice if grain else gold
        chip(x,2.1,z,67,.3,43,'d69150',n=5)
        slab(rect(95.94,63.91),2.32,55,c,k+1,x=x,z=z)
        for j in range(4):
            sx=x+(j-1.5)*19
            chip(sx,54,z+(-1)**j*(23 if grain else 5),12 if grain else 15,9+j%3,15 if grain else 52,
                 cream if grain else 'ffd456',k+1,FOOD,(j%3-1)*.34,3)
        chip(x,54,z,86,9,36,glaze if v==3 else 'a94b1a',k+1,WET,n=6)
        for j in range(3):
            gem(x+(j-1)*27,60,z+(-1)**(j+k)*8,34,20-j*2,32,
                cream if v==3 else ['ac4e22','cd642c','873918'][j],k+1,FOOD,3)
        for j in range(2):
            stripe=[(-47.96,1),(-4,-6),(47.96,1),(47.96,6),(-4,0),(-47.96,6)]
            slab(stripe,69+j*1.1,76+j*1.4,glaze if v==3 else [cream,sauce][j],
                 k+1,WET,x=x,z=z-10+j*16,angle=0)
def slice():
    slab([(-77.5,-112.5),(77.5,-112.5),(77.5,-20),(1.4,112.5),(-1.4,112.5),(-77.5,-20)],0,3,paper,0,BOARD)
    slab(rect(155,18),1,24.94,brand,0,BOARD,z=-103.5)
    # Fold the printed nose of the sleeve over the crust.
    slab(rect(155,16),24.9,38,brand,0,BOARD,3,z=-97)
    for j in range(3):
        u,vv=sqrt(j/3),sqrt((j+1)/3)-.00008
        def trip(t):return (1+74*t,109-t*204)
        a,b=trip(u);c,d=trip(vv)
        poly=[(-c,d),(c,d),(a,b),(-a,b)]
        slab(poly,3.1,17.3,bread,j+1)
        slab(poly,17.4,20,sauce,j+1,WET)
        slab(poly,20.1,23.7,'ffc247',j+1)
        for k in range(2+j):
            x=(k-(1+j)*.5)*24
            chip(x,23.5,(b+d)*.5+(-1)**k*4,20,4,17,[cream,'c62618',veg,'a26840'][v],
                 j+1,FOOD,k,5+v)
            if v==3:slab(rect(6,11),24,27,cream,j+1,x=x,z=(b+d)*.5+8)
    loft([(14,rect(143,20,8)),(29,rect(150,24,8)),(38,rect(140,12,4))],toast,3,FOOD,z=-91)
def sandwich():
    slab(rect(w,d,6),0,3,paper,0,BOARD)
    slab(rect(w,9),1,23,brand,0,BOARD,2,z=d/2-4.5)
    # Equal-area strips along the sandwich diagonal, finishing at the far corner.
    for i in range(4):
        def strip(t):return sqrt(t/2) if t<=.5 else 1-sqrt((1-t)/2)
        a,b=strip(i/4)+.0003,strip((i+1)/4)-.0003
        def edge(t):
            if t<=.5:return [(0,2*t),(2*t,0)]
            return [(2*t-1,1),(1,2*t-1)]
        poly=[((x-.5)*(w-5),(.5-y)*(d-18)-6) for x,y in edge(a)+edge(b)[::-1]]
        poly.reverse()
        if form=='wedge':
            # Equal triangular areas from the exposed corner back to the heel.
            a,b=sqrt(i/4)+.0001,sqrt((i+1)/4)-.0001
            def side(u):return (u*(w-8)/2,30-u*(d-18))
            X,Z=side(a);U,V=side(b)
            poly=[(-U,V),(U,V),(X,Z),(-X,Z)]
        for lo,hi,c in [(3,22,bread),(22.2,27,veg),(27.1,31,'bd321e'),
                        (31.3,h-24+v,[gold,'db9177',beef,'de4336'][v]),(h-23.9+v,h-4,cream),(h-3.9,h,toast)]:
            slab(poly,lo,hi,c,i+1,LEAF if c==veg else FOOD)
        cx=sum(x for x,z in poly)/4;cz=sum(z for x,z in poly)/4
        for j in range(4):
            chip(cx+j*4-6,h-.41,cz+(-1)**j*3,4,.48,3,'874124',i+1,n=4)
        if form=='pressed':
            for j in range(2):chip(cx+j*11,h-.1,cz,4,.36,20,'742f1c',i+1,FOOD,.6,4)

def segment(rx,rz,k,n,steps=4):
    # Equal areas from the near edge to the back of a round dish.
    def boundary(f):
        lo,hi=-1,1
        for _ in range(32):
            z=(lo+hi)*.5
            if (math.acos(z)-z*sqrt(1-z*z))/pi>f:lo=z
            else:hi=z
        return max(-.997,min(.997,(lo+hi)*.5))
    a=boundary(k/n)-.00025;b=boundary((k+1)/n)+.00025
    right=[(rx*sqrt(1-z*z),rz*z) for z in [b+(a-b)*i/steps for i in range(steps+1)]]
    return right+[(-x,z) for x,z in reversed(right)]
def burger():
    slab(rect(w,d,12),0,4,paper,0,BOARD)
    slab(rect(w-12,9),1,22,brand,0,BOARD,2,z=73)
    for k in range(4):
        p=segment(70,68,k,4,2)
        def scaled(a):return [(x*a,z) for x,z in p]
        loft([(4.1,scaled(.86)),(14,p),(29,scaled(.98))],bread,k+1,FOOD)
        slab(scaled(.96),29.2,58+v,[beef,toast,'43212c','eba43f'][v],k+1)
        slab(scaled(1.05),59+v,65,gold,k+1)
        slab(scaled(1.02),65.1,71,sauce,k+1)
        slab(scaled(1.06),71.1,78,veg,k+1,LEAF)
        loft([(78.1,p),(94,scaled(.96)),(120 if k in [1,2] else 111,scaled(.65))],toast,k+1,FOOD)
        if k in [1,2]:
            for j in range(2):chip(j*18-19,119.2,12 if k==1 else -12,6,1,3,cream,k+1,n=4)
def dish():
    plate=form=='plate'
    rim=21 if plate else h
    bottom=98 if plate else 84
    hollow(lambda k:ellipse(k,k,16),rim,w/2,bottom,cream,PLATE if plate else BOARD,1)
    annulus(rim-2,w/2,2,1.9,blue if plate else brand,12,PLATE)
    for k in range(4):
        z=[.67,.2,-.2,-.67][k]*(97 if plate else 78)
        y=24 if plate else 80
        p=segment(96 if plate else 82,96 if plate else 79,k,4,3)
        chip(0,2.04,z,55,.26,21,glaze,0,WET,n=5)
        slab(p,2.4,y,[rice,bread,'edaf4a',rice][v] if plate else ['c27630',rice,cream,'8b251e'][v],k+1)
        # Cooled sauce against the cut, then a loose scatter of toppings.
        span=48 if k in [0,3] else 63
        offset=[-12,17,-22,5][k]
        chip(offset,y-.1,z,span*1.36,1.2,24,(['bb5221',toast,'b82d25',glaze] if plate else
            ['fbd55b',cream,'ce3a21','902311'])[v],k+1,WET,.09*(-1)**k,5)
        if not plate:
            for j in [-1,1]:
                chip(j*span*.64,y-.2,z+j*5,26,4,9,[veg,toast,gold,veg][v],k+1,LEAF,j*.56,3)
        for j in range(2):
            x=(j-.5)*span*1.22+offset*.45
            if plate and v==1:
                chip(x,y-.2,z,30,6,24,cream,k+1,n=4)
                gem(x,y+5,z,16,10,14,gold,k+1,WET,3)
            else:
                c=([glaze,toast,'d56b22',beef] if plate else ['dfc38e',toast,veg,'9b3724'])[v]
                gem(x,y-1,z+(-1)**j*5,25+v*2,18+(2 if plate else 0),20,c,k+1,FOOD,4)
                chip(x,y+12,z,13,4,9,[veg,gold,sauce,cream][v],k+1,LEAF,j,3)
        if plate:
            gem(offset,24,z,32,41,23,[toast,bread,sauce,'8c3721'][v],k+1,FOOD,4)
def cold():
    tall=form=='dome'
    hull=lambda t:rect(t*2,t*2-(w-d),10)
    hollow(hull,32,w/2,w/2-8,'e7eef4',CLEAR)
    loft([(32.2,rect(w,d,12)),(h-10,rect(w-13,d-13,10)),(h,rect(w-30,d-30,13)),
          (h-1.4,rect(w-34,d-34,11)),(33.1,rect(w-4,d-4,10))],ice,0,12)
    slab(rect(w*.62,4),9,30,brand,0,BOARD,2,z=d/2-2)
    for k in range(4):
        x=(w/4-6)*(-1 if k%2==0 else 1);z=(d/4-6)*(1 if k<2 else -1)
        if not tall and v==0:
            spin([(2,22),(44,22)],ink,k+1,LEAF,n=9,x=x,z=z)
            chip(x,43.6,z,39,2,39,cream,k+1,n=8)
            chip(x,45,z,22,1.6,18,'fb8552',k+1,n=6)
            chip(x-6,45,z-4,9,2,8,veg,k+1,n=4)
        else:
            gem(x,2,z,w*.39,35,d*.39,veg if tall else [rice,gold,cream,'e8a142'][v],k+1,FOOD,6)
            for j in range(4):
                a=j*1.57
                c=([bread,cream,'8f2f25','96cc61'] if tall else [ink,sauce,bread,veg])[v]
                gem(x+12*cos(a),26,z+12*sin(a),20+2*v,16+j*2,18,c,k+1,LEAF if v==3 else FOOD,4)
def cone():
    spin([(0,3),(103,30),(102,28),(2,2)],brand,0,BOARD,1,n=12)
    spin([(3,2.3),(117,34),(116,31),(9,1.5)],toast,3,FOOD,n=12)
    for j in range(2):annulus(100+8*j,29+j*1.7,2,1.7,bread,8,FOOD)
    for k in range(2):
        y=102+k*39
        spin([(y,26),(y+21,35),(y+39,31),(y+54,12)],
             ['ef789a',cream,'7c3626','f9a22c'][v],2-k,FOOD,n=12)
        for j in range(3):
            a=j*2*pi/3
            gem(27*cos(a),y+6,27*sin(a),12+v,17,12,[cream,gold,'482417',sauce][v],2-k,WET,4)
def bakery():
    slab(rect(w,d,6),0,2,paper,0,BOARD)
    slab(rect(w,8),1,23,brand,0,BOARD,2,z=d/2-4)
    for k in range(2):
        poly=segment(60,55,k,2,6)
        scale=[1,.75,.9,.8][v]
        loft([(2.1,[(x*scale,z) for x,z in poly]),(29,poly),(51,[(x*.88,z) for x,z in poly])],
             [bread,toast,'cb7434',gold][v],k+1,FOOD)
        for j in range(8):
            a=j*pi/4
            chip(30*cos(a),50,(-1)**k*(26+15*sin(a)),10+v*4,10-j%3,9,
                [beef,'4b2738',cream,toast][v],k+1,WET,a,6)
def pouch():
    # The back seam and the compressed face are distinct closed layers.
    loft([(0,rect(w,8)),(16,rect(w-9,d-5)),(h*.5,rect(w,d)),(h-32,rect(w-10,d-4)),(h-33,rect(w-14,d-8)),(3,rect(w-14,6))],
        brand,0,METAL,2)
    slab(rect(w,9),1,8,foil,0,METAL)
    loft([(h-32,rect(w-9,d-4)),(h-9,rect(w,9)),(h,rect(w,7))],foil,1,METAL)
    for i in range(8):
        slab(rect(2,9.4),h-8,h-.8,cream,1,METAL,x=(i-3.5)*w*.117)
    for k in range(count):
        for j in range(3):
            gem((j-1)*w*.26,5+k*(h-38)/count,0,33+v,(h-38)/count-.2,20,[gold,cream,toast,'f3c240'][v],count-k,FOOD,5)
def candy():
    slab(rect(w,d,4),0,3,foil,0,METAL)
    slab(rect(w,5),1,22,brand,0,BOARD,2,z=d/2-2.5)
    for k in range(2):
        x=(k-.5)*57
        slab(rect(56,36,3),3.1,18,[beef,bread,'6b3227','51292a'][v],k+1,x=x,z=-2)
        for j in range(4+v):
            chip(x+(j-3)*5,17,-1,7,5,21,[glaze,cream,toast,bread][v],k+1,FOOD,.16*j,5)
def store():
    tin=form=='tin'
    hollow(lambda r:ellipse(r,r,16),h-3,w/2,w/2-(0 if tin else 5),brand,METAL if tin else BOARD,1)
    annulus(.1,w/2,2,3,foil if tin else cream,16)
    spin([(h-3.2,w/2),(h,w/2)],foil if tin else cream,0,TAB,n=16)
    radius=w/2-6.5
    for k in range(count):
        y=3+(count-1-k)*(h-10)/count
        top=y+(h-10)/count-.16
        spin([(y,radius),(top,radius)],([glaze,veg,gold,sauce] if tin else [cream,paper,'dfa35a',rice])[v],k+1,WET,n=8)
        for j in range(3):
            chip((j-1)*radius*.5,top-.7,0,10+v,2.5,12,[bread,cream,toast,veg][v],k+1,FOOD,j,4)
def produce():
    # Quarter segments around the retained central core.
    spin([(0,8),(87,10),(112,4),(120,4)],toast,n=8)
    for i in range(4):
        def sector(r):
            a=(i+.002)*pi/2
            return [(r*cos(a+j*.249*pi/2),r*sin(a+j*.249*pi/2)) for j in range(5)]+[(.1*cos(a+.7),.1*sin(a+.7))]
        loft([(0,sector(25)),(28,sector(55)),(54,sector(60)),(92,sector([54,32,58,47][v])),(111,sector(23))],
             ['cb2221','bad14c','eb7222','ea3723'][v],i+1,FOOD)
    spin([(44,60),(68,60),(67.9,59.5),(44.1,59.5)],brand,0,BOARD,1,n=16,loop=True)
    gem(10,105,0,38,13,14,veg,0,LEAF)
def coarse():
    if roundbody:
        spin([(0,w*.41),(h*.33,w/2),(h*.88,w/2),(h,w*(.37+v*.02))],brand,n=8)
    else:slab(rect(w,d,6),0,h,brand)
    if level==1:
        if roundbody:annulus(h*.62,w/2,.9,2,cream,12)
        else:slab(rect(w,d),h*.36,h*.72,cream)
def main():
    global points,faces,tags,form,level,w,h,d,count,roundbody,curve,brand,v,rng
    source,out=map(Path,sys.argv[-2:])
    recipes=json.loads(source.read_text())
    batch=isinstance(recipes,list)
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.context.scene.unit_settings.system='METRIC'
    bpy.context.scene.unit_settings.scale_length=1
    for a in recipes if batch else [recipes]:
        form=a['model'];f=a['food'];w,h,d=f['size'];count=f['count'];roundbody=f['round']
        curve=liquid_sections(a)
        root=out/form if batch else out
        root.mkdir(parents=True,exist_ok=True)
        (root/'sections.json').write_text(json.dumps(curve))
        for recipe in a['variants']:
            v=recipe['variant'];brand=[blue,'0d705e','b82d28','683586'][v]
            for level,file in enumerate(recipe['outputs']):
                points,faces,tags=[],[],[]
                rng=random.Random(a['seed']+v)
                if level:coarse()
                else:
                    if f['drink']:drinks()
                    elif form in ['wedge','pressed']:sandwich()
                    elif form in ['foil','frozen']:pouch()
                    elif form in ['tub','tin']:store()
                    elif form in ['bowl','plate']:dish()
                    elif form in ['hinge','dome']:cold()
                    elif form=='bar':candy()
                    else:globals()[form]()
                    if f['fold']:
                        start=len(points);wrapper()
                        if form=='bar':points[start:]=[(x,y,z*.7) for x,y,z in points[start:]]
                n=export(root/file,a,level)
                if not level and n>768:print('Over',file,n)
    (out/'exporter.txt').write_text('Waterloo Blender serving loops 1')
main()
