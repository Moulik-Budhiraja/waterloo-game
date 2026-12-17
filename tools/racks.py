# Campus cycle parking and a commuter bicycle. Coordinates below are the
# game's: x right, y up, forward along -z, in metres.
#   blender --background --factory-startup --python-exit-code 1 --python tools/racks.py -- OUT.glb
# Rack proportions come from tools/world/findings/fix-model-campus-rack-1/survey. The wheel hubs,
# bottom bracket, pedals, saddle and grips keep the riding coordinates used by
# the cycling system, so a rider posed for that bicycle fits this one.
import bpy,sys,math as m
from mathutils import Vector as V,Matrix
pi=m.pi;tau=2*pi
bpy.ops.wm.read_factory_settings(use_empty=True)
out=sys.argv[sys.argv.index('--')+1] if '--' in sys.argv else 'public/assets/racks.glb'
G=Matrix(((1,0,0,0),(0,0,-1,0),(0,1,0,0),(0,0,0,1)))
# name: sRGB colour, metallic, roughness. The game maps each name to a surface.
palette={'Galvanized':('9aa1a5',.7,.42),'Stainless':('c3c6c6',.85,.25),'Recess':('15181a',0,.9),
 'Paint':('ffffff',.1,.35),'Rubber':('1b1c1d',0,.85),'Alloy':('b4b8ba',.8,.3),'Black':('232527',.2,.5),
 'Chain':('5b5650',.6,.5),'Vinyl':('252222',0,.6),'Lens':('b3201c',0,.25),'Clear':('e9e7dc',0,.2)}
mats={}
def mat(k):
    if k not in mats:
        c,metal,rough=palette[k];a=bpy.data.materials.new(k);a.use_nodes=True
        b=a.node_tree.nodes['Principled BSDF']
        b.inputs['Base Color'].default_value=[((int(c[i:i+2],16)/255+.055)/1.055)**2.4 for i in (0,2,4)]+[1]
        b.inputs['Metallic'].default_value=metal;b.inputs['Roughness'].default_value=rough;mats[k]=a
    return mats[k]
class Part:
    # One exported mesh. Smooth shells keep their own vertices so caps stay crisp.
    def __init__(s):s.v=[];s.f=[];s.k=[];s.smooth=[]
    def shell(s,v,f,k,smooth=True):
        n=len(s.v);s.v+=[V(p) for p in v];s.f+=[[i+n for i in q] for q in f];s.k+=[k]*len(f);s.smooth+=[smooth]*len(f)
    def sweep(s,path,r,k,n=8,closed=False,caps=True,shape=None,up=None):
        # Parallel transported section along a path. r may vary per point.
        P=[V(p) for p in path];N=len(P);R=r if isinstance(r,(list,tuple)) else [r]*N
        sec=shape or [(m.cos(i*tau/n),m.sin(i*tau/n)) for i in range(n)];n=len(sec)
        tan=[]
        for i in range(N):
            a=P[(i-1)%N] if closed or i else P[i];b=P[(i+1)%N] if closed or i<N-1 else P[i];tan.append((b-a).normalized())
        e=V(up) if up else (V((1,0,0)) if abs(tan[0].x)<.9 else V((0,1,0)))
        rings=[]
        for i in range(N):
            e=(e-tan[i]*e.dot(tan[i])).normalized();q=tan[i].cross(e)
            # Keep the wall width through a mitred bend.
            rings.append([P[i]+(e*x+q*y)*R[i] for x,y in sec])
        v=[p for ring in rings for p in ring];f=[]
        for i in range(N if closed else N-1):
            for j in range(n):
                a=i*n+j;b=i*n+(j+1)%n;c=((i+1)%N)*n+(j+1)%n;d=((i+1)%N)*n+j;f.append((a,b,c,d))
        s.shell(v,f,k)
        if caps and not closed:
            s.shell(rings[0],[tuple(reversed(range(n)))],k,False);s.shell(rings[-1],[tuple(range(n))],k,False)
    def tube(s,a,b,r,k,n=8,r2=None,caps=True):s.sweep([a,b],[r,r if r2 is None else r2],k,n,caps=caps)
    def box(s,c,size,k,rot=0,bevel=0):
        # rot about x. A chamfered box catches the light at its edges.
        w,h,d=[a/2 for a in size];co,si=m.cos(rot),m.sin(rot);b=min(bevel,w,h,d)*.999
        def at(x,y,z):return V((c[0]+x,c[1]+y*co-z*si,c[2]+y*si+z*co))
        if not b:
            v=[at(x,y,z) for x in(-w,w) for y in(-h,h) for z in(-d,d)]
            s.shell(v,[(0,1,3,2),(4,6,7,5),(0,4,5,1),(2,3,7,6),(0,2,6,4),(1,5,7,3)],k,False);return
        v=[];ix={}
        for X in(-1,1):
            for Y in(-1,1):
                for Z in(-1,1):
                    for ax in range(3):
                        p=[X*w,Y*h,Z*d]
                        for o in range(3):
                            if o!=ax:p[o]-=[X,Y,Z][o]*b
                        ix[X,Y,Z,ax]=len(v);v.append(at(*p))
        f=[]
        for ax in range(3):
            a,b2=[i for i in range(3) if i!=ax]
            for q in(-1,1):
                def key(u,t,face=ax):
                    c3=[0,0,0];c3[ax]=q;c3[a]=u;c3[b2]=t;return ix[(*c3,face)]
                f.append([key(-1,-1),key(1,-1),key(1,1),key(-1,1)])
            for u in(-1,1):
                for t in(-1,1):
                    def e(q,face):
                        c3=[0,0,0];c3[ax]=q;c3[a]=u;c3[b2]=t;return ix[(*c3,face)]
                    f.append([e(-1,a),e(1,a),e(1,b2),e(-1,b2)])
        for X in(-1,1):
            for Y in(-1,1):
                for Z in(-1,1):f.append([ix[X,Y,Z,i] for i in range(3)])
        cen=V(c);g=[]
        for q in f:
            P=[v[i] for i in q];nn=(P[1]-P[0]).cross(P[2]-P[0]);mid=sum(P,V())/len(P)-cen
            g.append(tuple(q) if nn.dot(mid)>0 else tuple(reversed(q)))
        s.shell(v,g,k,False)
    def add(s,o,M=None):
        n=len(s.v);s.v+=[(M@p if M else p.copy()) for p in o.v];s.f+=[[i+n for i in f] for f in o.f];s.k+=o.k;s.smooth+=o.smooth
    def tris(s):return sum(len(f)-2 for f in s.f)
def ring(c,r,n,start=0):return [(c[0],c[1]+r*m.cos(start+i*tau/n),c[2]+r*m.sin(start+i*tau/n)) for i in range(n)]
def fillet(points,r,n=5):
    # Round each interior corner of a polyline by a tangent arc.
    P=[V(p) for p in points];o=[P[0]]
    for a,b,c in zip(P,P[1:],P[2:]):
        u=(a-b).normalized();v=(c-b).normalized();t=u.angle(v)/2;d=min(r/m.tan(t),(a-b).length*.49,(c-b).length*.49);R=d*m.tan(t)
        mid=b+(u+v).normalized()*(R/m.sin(t));p,q=b+u*d,b+v*d
        for i in range(n+1):
            w=(p-mid).lerp(q-mid,i/n).normalized()*R;o.append(mid+w)
    return o+[P[-1]]
def curve(points,n=5):
    # Catmull-Rom through every control point, for cable housing.
    P=[V(p) for p in points];P=[P[0]*2-P[1]]+P+[P[-1]*2-P[-2]];o=[]
    for a,b,c,d in zip(P,P[1:],P[2:],P[3:]):
        for i in range(n):
            t=i/n;o.append(.5*((2*b)+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t**3))
    return o+[P[-2]]
nodes={}
def node(name,parent=None,pos=(0,0,0),tilt=0,part=None,extras=None):
    if part:
        me=bpy.data.meshes.new(name);W=Matrix.Translation(V(pos))@Matrix.Rotation(tilt,4,'X')
        par=nodes.get(parent)
        world=(par['world'] if par else Matrix())@W;inv=world.inverted()
        me.from_pydata([G@(inv@p) for p in part.v],[],part.f)
        ks=list(dict.fromkeys(part.k))
        for k in ks:me.materials.append(mat(k))
        for q,k,sm in zip(me.polygons,part.k,part.smooth):q.material_index=ks.index(k);q.use_smooth=sm
        me.validate();me.update();o=bpy.data.objects.new(name,me)
    else:
        o=bpy.data.objects.new(name,None);par=nodes.get(parent)
        world=(par['world'] if par else Matrix())@Matrix.Translation(V(pos))@Matrix.Rotation(tilt,4,'X')
    bpy.context.collection.objects.link(o)
    if parent:o.parent=nodes[parent]['o']
    o.location=G@V(pos);o.rotation_euler.x=tilt
    for a,b in(extras or {}).items():o[a]=b
    nodes[name]={'o':o,'world':world,'tris':part.tris() if part else 0};return o

# --- Inverted U module, inventory 73. Four hoops, eight places, two C3 rails.
# Proportions from the photos, scale from the aerials (findings README).
K=.9;W,S,H,R,OD=[K*n for n in(.666,.905,.966,.165,.0422)]
rail,flange,web=K*.0762,K*.036,.005;L=3*S+K*.102
def rackU(far):
    p=Part();n=5 if far else 12
    for i in range(4):
        x=(i-1.5)*S;y=flange
        hoop=[(x,y,-W/2),(x,y+H,-W/2),(x,y+H,W/2),(x,y,W/2)]
        p.sweep(fillet(hoop,R,2 if far else 8),OD/2,'Galvanized',n,caps=False)
        if not far:
            for s in(-1,1):p.sweep([(x,y-.0005,s*W/2),(x,y+.007,s*W/2)],[OD/2+.0065,OD/2+.0005],'Galvanized',12,caps=False) # weld bead
    for s in(-1,1):
        z=s*W/2
        if far:p.box((0,flange/2,z),(L,flange,rail),'Galvanized');continue
        # Open channel, toes down. The dark underside shows at both cut ends.
        a=rail/2;sec=[(-a,0),(-a,flange-.003),(-a+.003,flange),(a-.003,flange),(a,flange-.003),(a,0),(a-web,0),(a-web,flange-web),(-a+web,flange-web),(-a+web,0)]
        v=[(x,y,z+q) for x in(-L/2,L/2) for q,y in sec];k=len(sec)
        p.shell(v,[(i,(i+1)%k,k+(i+1)%k,k+i) for i in range(k)],'Galvanized',False)
        for e,x in enumerate((-L/2,L/2)):
            o=e*k
            for q in((0,1,8,9),(1,2,7,8),(2,3,7),(3,4,7),(4,5,6,7)):
                f=[V(v[o+i]) for i in q];p.shell(f,[tuple(range(len(f))) if e else tuple(reversed(range(len(f))))],'Galvanized',False)
        for i in range(3):
            x=(i-1)*S;p.shell([(x+.0068*m.cos(j*tau/8),flange+.0006,z-.0068*m.sin(j*tau/8)) for j in range(8)],[tuple(range(8))],'Recess',False)
    return p
# --- Bolted C hoop outside Pearl Sullivan Engineering, inventory 192.
D=.914;centre=.82*D/2;gap=m.asin(.563)
def rackC(far):
    p=Part();N=12 if far else 40;r=D/2
    path=[(0,centre-r*m.cos(gap+(tau-2*gap)*i/N),-r*m.sin(gap+(tau-2*gap)*i/N)) for i in range(N+1)]
    p.sweep(path,.0242,'Stainless',6 if far else 12,caps=False)
    for s in(-1,1):
        z=s*.563*r;w=.044
        outline=[(w*m.cos(a),s*.018+.034*(1 if m.sin(a)>=0 else -1)+w*m.sin(a)) for a in([i*tau/(8 if far else 16) for i in range(8 if far else 16)])]
        k=len(outline);lo=[(x,0,z+q) for x,q in outline];hi=[(x,.007,z+q) for x,q in outline]
        p.shell(lo+hi,[(i,k+i,k+(i+1)%k,(i+1)%k) for i in range(k)],'Stainless',False);p.shell(hi,[tuple(reversed(range(k)))],'Stainless',False)
        if not far:
            for q in(-.047,.083):
                c=z+s*q*.98+s*.0;p.sweep([(0,.006,c),(0,.016,c)],.0085,'Stainless',6);p.sweep([(0,.015,c),(0,.021,c)],.0052,'Stainless',8)
    return p
# --- Cast-in ring outside Tatham Centre, inventory 43. Size from a camera fit
# in tools/world/findings/fix-model-campus-bin-1. Two short legs stand in cored holes.
def rackR(far):
    p=Part();OD,top,g,t=.64,.695,.139,.0211;r=OD/2-t;c=top-OD/2;a0=m.asin(g/2/r);N=14 if far else 34
    arc=[(0,c-r*m.cos(a0+(tau-2*a0)*i/N),-r*m.sin(a0+(tau-2*a0)*i/N)) for i in range(N+1)]
    y=arc[0][1]
    # The photograph shows a cut and welded corner, so each end runs on to the
    # far side of its leg.
    n=5 if far else 10;ends=[V(q)+(V(q)-V(w)).normalized()*t*.9 for q,w in((arc[0],arc[1]),(arc[-1],arc[-2]))]
    p.sweep([ends[0]]+arc+[ends[1]],t,'Stainless',n,up=(1,0,0))
    for s in(-1,1):
        z=s*g/2;p.sweep([(0,-.004,z),(0,y,z)],t,'Stainless',n,caps=False)
        if not far:p.shell([(.034*m.cos(i*tau/14),.0012,z-.034*m.sin(i*tau/14)) for i in range(14)],[tuple(range(14))],'Recess',False)
    return p
for k,f in(('RackU',rackU),('RackC',rackC),('RackR',rackR)):
    for far in(0,1):node(k+('Far' if far else ''),part=f(far))

# --- Bicycle. Riding datum from the cycling system.
hub=.35;half=.57;bb=V((0,.31,.1));crank=.15;pedalX=.145;grip=V((.31,1.06,-.261));seat=V((0,.94,.222))
lean=m.atan(.3443);trail=-.522
def axis(y,x=0,fwd=0):return V((x,y-0*fwd,trail+(y-hub)*.3443-fwd))
def wheel(c,far=False):
    p=Part();n=14 if far else 44
    p.sweep(ring(c,.3325,n),.0175,'Rubber',5 if far else 8,closed=True,up=(1,0,0))
    if far:
        p.sweep(ring(c,.306,n),.011,'Alloy',3,closed=True,up=(1,0,0))
        for i in range(7):
            a=i*tau/7;p.sweep([(c[0],c[1],c[2]),(c[0],c[1]+.305*m.cos(a),c[2]+.305*m.sin(a))],.0032,'Alloy',3,caps=False)
        return p
    p.sweep(ring(c,.306,n),1,'Alloy',closed=True,up=(1,0,0),shape=[(-.0115,.011),(-.0115,-.004),(-.005,-.0125),(.005,-.0125),(.0115,-.004),(.0115,.011)])
    p.sweep([(c[0]-.034,c[1],c[2]),(c[0]-.030,c[1],c[2]),(c[0]-.027,c[1],c[2]),(c[0]+.027,c[1],c[2]),(c[0]+.030,c[1],c[2]),(c[0]+.034,c[1],c[2])],[.023,.023,.013,.013,.023,.023],'Alloy',10)
    for i in range(28): # crossed tangential lacing from alternating flanges
        s=1 if i%2 else -1;a=i*tau/28;b=a+(1 if i%4<2 else -1)*.92
        p.sweep([(c[0]+s*.029,c[1]+.021*m.cos(b),c[2]+.021*m.sin(b)),(c[0]+s*.004,c[1]+.294*m.cos(a),c[2]+.294*m.sin(a))],.00115,'Alloy',3,caps=False)
    p.tube((c[0],c[1]+.256,c[2]+.004),(c[0],c[1]+.294,c[2]+.004),.003,'Black',5)
    return p
def fender(p,c,a,b,n,k,width=.024,r=.366):
    # Shallow crowned section, rotation measured from the top toward the rear.
    P=[(0,c[1]+r*m.cos(a+(b-a)*i/n),c[2]+r*m.sin(a+(b-a)*i/n)) for i in range(n+1)]
    p.sweep(P,1,k,shape=[(-width,-.009),(-width*.55,-.001),(width*.55,-.001),(width,-.009),(width*.55,.001),(-width*.55,.001)],up=(1,0,0))
front=V((0,hub,-half));rear=V((0,hub,half))
def seatTube(y):return V((0,y,bb.z+(y-bb.y)*.2867))
ssTop=seatTube(.735)
# Frame
fr=Part()
fr.tube(axis(.742),axis(.868),.0195,'Paint',12)
fr.tube(axis(.772),bb,.0178,'Paint',10,caps=False)
fr.tube(axis(.842),seatTube(.755),.0152,'Paint',10,caps=False)
fr.tube(bb,seatTube(.79),.0160,'Paint',10)
fr.tube((-.036,bb.y,bb.z),(.036,bb.y,bb.z),.0215,'Paint',12)
for s in(-1,1):
    fr.sweep(fillet([(s*.018,bb.y+.002,bb.z+.015),(s*.034,.322,bb.z+.12),(s*.062,hub,half-.012)],.2,3),.0095,'Paint',7)
    fr.sweep(fillet([(s*.012,ssTop.y+.012,ssTop.z+.004),(s*.0335,ssTop.y-.035,ssTop.z+.048),(s*.062,hub+.012,half-.004)],.12,4),.0075,'Paint',7)
    fr.box((s*.064,hub+.002,half-.002),(.005,.044,.05),'Paint',bevel=.0015)
# Running gear and equipment fixed to the frame
kit=Part()
def belt(circles,off=0):
    # Chain line around (z,y,r,sense) circles in the drive plane.
    o=[];N=len(circles);T=[]
    for i in range(N):
        a,b=circles[i],circles[(i+1)%N];dz,dy=b[0]-a[0],b[1]-a[1];d=m.hypot(dz,dy);ang=m.atan2(dy,dz);q=m.asin((a[2]*a[3]-b[2]*b[3])/d)
        T.append((ang+q,))
    for i in range(N):
        z,y,r,s=circles[i];a0=T[i-1][0]+s*pi/2*-1*-1;a1=T[i][0]+s*pi/2
        d=(a1-a0)
        while s*d>1e-9:d-=s*tau
        while s*d<-tau:d+=s*tau
        n=max(1,round(abs(d)*r/.02));o+=[(z+r*m.cos(a0+d*j/n),y+r*m.sin(a0+d*j/n)) for j in range(n+1)]
    return o
chainX=.0445;ringR=.084;cogR=.040
loop=belt([(bb.z,bb.y,ringR,1),(half,hub,cogR,1),(half+.018,hub-.083,.019,-1),(half-.012,hub-.143,.019,1)])
kit.sweep([(chainX,y,z) for z,y in loop],1,'Chain',closed=True,up=(1,0,0),shape=[(-.0037,-.0042),(.0037,-.0042),(.0037,.0042),(-.0037,.0042)])
for i,r in enumerate((.058,.051,.045,.037,.030)): # cassette
    x=.0335+i*.0042;kit.tube((x,hub,half),(x+.0022,hub,half),r,'Chain',20)
for z,y in((half+.018,hub-.083),(half-.012,hub-.143)):kit.tube((chainX-.004,y,z),(chainX+.004,y,z),.0155,'Black',10)
kit.sweep([(.056,hub-.012,half+.004),(.058,hub-.083,half+.018),(.055,hub-.143,half-.012)],[.0085,.0105,.006],'Alloy',6)
for s in(-1,1):kit.tube((s*.030,hub,half),(s*.078,hub,half),.0075,'Alloy',8)
kit.tube(seatTube(.775),seatTube(.800),.0195,'Black',10)
kit.box((0,.788,seatTube(.788).z+.024),(.018,.016,.018),'Black',bevel=.002)
kit.tube(seatTube(.79),seatTube(.888),.0136,'Alloy',10)
# Saddle: lofted sections from the nose to the tail. Top at the riding datum.
pos=[(-.142,.016,.912,.020),(-.128,.022,.928,.026),(-.07,.028,.935,.030),(-.01,.044,.938,.036),(.05,.070,.941,.043),(.095,.080,.945,.044),(.122,.070,.945,.038),(.136,.040,.936,.024)]
rings=[]
for z,w,y,d in pos:
    rings.append([(w*x,y-d*q+.004,seat.z+.012+z) for x,q in((-.94,.98),(-1,.58),(-.82,.2),(-.46,.04),(-.14,.13),(.14,.13),(.46,.04),(.82,.2),(1,.58),(.94,.98))])
k=len(rings[0]);v=[p for r in rings for p in r]
kit.shell(v,[(i*k+j,(i+1)*k+j,(i+1)*k+(j+1)%k,i*k+(j+1)%k) for i in range(len(rings)-1) for j in range(k)],'Vinyl')
kit.shell(rings[0],[tuple(range(k))],'Vinyl',False);kit.shell(rings[-1],[tuple(reversed(range(k)))],'Vinyl',False)
for s in(-1,1):kit.sweep(fillet([(s*.012,.903,seat.z-.105),(s*.022,.888,seat.z-.04),(s*.022,.888,seat.z+.075),(s*.034,.906,seat.z+.115)],.03,2),.0035,'Alloy',5)
kit.box((0,.889,seatTube(.889).z),(.052,.019,.034),'Alloy',bevel=.003)
# Rear fender, carrier, reflector and brake
fender(kit,rear,-1.05,1.72,20,'Black')
for s in(-1,1):
    kit.tube((s*.066,hub+.014,half+.004),(s*.0215,hub+.3645*m.cos(1.3),half+.3645*m.sin(1.3)),.0022,'Alloy',4,caps=False)
    kit.tube((s*.070,hub+.018,half+.002),(s*.058,.757,half+.030),.0048,'Black',6)
    kit.tube((s*.070,hub+.018,half+.002),(s*.058,.757,half-.085),.0048,'Black',6)
    kit.tube((s*.030,.757,half-.19),(s*.012,.705,ssTop.z+.052),.0042,'Black',6)
    kit.sweep(fillet([(s*.030,.757,half-.195),(s*.058,.757,half-.165),(s*.058,.757,half+.14),(0,.757,half+.165)],.03,3),.0052,'Black',7)
for z in(-.12,-.03,.06,.14):kit.tube((-.058,.757,half+z),(.058,.757,half+z),.0042,'Black',6,caps=False)
kit.tube((0,.757,half-.19),(0,.757,half+.163),.0042,'Black',6,caps=False)
kit.box((0,.736,half+.174),(.072,.034,.012),'Lens',bevel=.004);kit.box((0,.736,half+.165),(.05,.026,.010),'Black')
def brake(p,c,up):
    # Linear-pull arms, pads on the rim and the noodle cable across the top.
    d=(up-V(c)).normalized()
    for s in(-1,1):
        a=V(c)+d*.278+V((s*.033,0,0));b=V(c)+d*.388+V((s*.026,0,0));o=off*.019
        p.sweep([a+o,b+o],[.0075,.005],'Black',6)
        q=V(c)+d*.306+V((s*.0185,0,0))+o*.35;t=V((0,-d.z,d.y))*.024;p.sweep([q-t,q+t],.0052,'Black',5)
        p.tube(a,a+o*1.2,.0055,'Alloy',6)
    p.tube(V(c)+d*.384+V((-.026,0,0))+off*.019,V(c)+d*.384+V((.026,0,0))+off*.019,.0016,'Alloy',4,caps=False)
stay=(V((0,ssTop.y,ssTop.z))-rear);
off=V((0,stay.z,-stay.y)).normalized();off=off if off.y>0 else -off
brake(kit,rear,rear+stay)
# Cables follow the frame, bottle cage and head badge omitted (no unsupported marks).
RB=rear+stay.normalized()*.384+off*.019
kit.sweep(curve([(.011,.845,-.335),(.010,.828,-.22),(.010,.790,.04),(.010,.772,.19),(.014,.752,.272),(.024,RB.y+.03,RB.z-.022),(.026,RB.y,RB.z)],4),.0022,'Black',4,caps=False)
kit.sweep(curve([(.016,.80,-.385),(.0195,.74,-.335),(.0195,.57,-.155),(.0195,.40,.025),(.022,.292,.10),(.034,.311,.22),(.052,.328,.40),(.071,hub-.02,half+.02),(.060,hub-.058,half+.012)],4),.0022,'Black',4,caps=False)
# Fork and cockpit, modelled in the straight-ahead position
fk=Part();cp=Part()
fk.tube(axis(.712),axis(.742),.0185,'Paint',12)
for s in(-1,1):
    a=axis(.722,s*.012);b=axis(.708,s*.044);c=axis(.50,s*.051);d=V((s*.053,hub+.06,trail+.005));e=V((s*.053,hub+.004,-half+.004))
    fk.sweep(fillet([a,b,c,d,e],.05,3),[.015]*5+[.0135]*4+[.0115]*4+[.0095],'Paint',8)
    fk.box((s*.053,hub,-half),(.005,.030,.024),'Paint',bevel=.0015)
    cp.tube((s*.030,hub,-half),(s*.066,hub,-half),.0072,'Alloy',8)
cp.tube(axis(.736),axis(.744),.0225,'Black',12);cp.tube(axis(.866),axis(.880),.0225,'Black',12) # headset cups
cp.tube(axis(.880),axis(.958),.0172,'Black',12)
st=axis(.972);cl=V((0,1.018,-.352))
cp.tube(axis(.954),axis(.996),.0205,'Black',12);cp.tube(axis(.996),axis(1.001),.0165,'Alloy',10)
cp.sweep([st,cl],[.0175,.0165],'Black',10);cp.tube(cl-V((.023,0,0)),cl+V((.023,0,0)),.0215,'Black',12)
dirn=V((.12,0,.048)).normalized()
d0=(axis(.70)-front).normalized();offF=V((0,d0.z,-d0.y)).normalized();offF=-offF if offF.z>0 else offF
FB=front+d0*.384+offF*.019
for s in(-1,1):
    f=lambda p:V((s*p[0],p[1],p[2]))
    end=V((grip.x,grip.y,grip.z))+dirn*.052;inn=V((grip.x,grip.y,grip.z))-dirn*.068
    cp.sweep(fillet([f(cl),f(cl+V((.055,0,0))),f((.15,grip.y,grip.z-.067)),f(inn),f(end)],.045,4),.0111,'Alloy',8)
    cp.sweep([f(inn),f(inn+dirn*.006),f(inn+dirn*.008),f(end-dirn*.006),f(end+dirn*.002)],[.0185,.0185,.0158,.0158,.018],'Vinyl',9)
    lv=V((grip.x,grip.y,grip.z))-dirn*.092
    cp.tube(f(lv-dirn*.010),f(lv+dirn*.010),.0155,'Black',9)
    cp.sweep([f(lv+V((0,-.004,-.016))),f(lv+dirn*.016+V((0,-.012,-.044))),f(lv+dirn*.10+V((0,-.021,-.047))),f(lv+dirn*.128+V((0,-.019,-.053)))],[.0078,.0058,.0046,.0056],'Alloy',6)
    ends=[V((.034,.905,-.425)),V((.026,.858,-.385)),V((.011,.845,-.335))] if s>0 else [V((-.004,.88,-.452)),V((.020,.790,-.462)),V((.0262,FB.y+.018,FB.z-.002)),V((.026,FB.y,FB.z))]
    cp.sweep(curve([f(lv+V((-.012,-.004,-.018))),V((s*.165,1.040,-.418)),V((s*.085,.985,-.448))]+ends,4),.0022,'Black',4,caps=False)
fender(cp,front,-.62,1.60,18,'Black')
for s in(-1,1):cp.tube((s*.057,hub+.012,-half),(s*.0215,hub+.3645*m.cos(1.28),-half+.3645*m.sin(1.28)),.0022,'Alloy',4,caps=False)
cp.tube((0,.712,trail+.362*.3443-.012),(0,.720,-half+.10),.004,'Black',5)
d0=(axis(.70)-front).normalized();off=V((0,d0.z,-d0.y)).normalized();off=-off if off.z>0 else off
brake(cp,front,front+d0)
# Front lamp body, lens and bracket
cp.tube((0,.972,-.392),(0,1.0,-.366),.005,'Black',6)
cp.sweep([(0,.965,-.372),(0,.965,-.378),(0,.964,-.415)],[.014,.0205,.0225],'Black',10);cp.sweep([(0,.964,-.4152),(0,.964,-.4180)],[.0195,.017],'Clear',10)
# Cranks, chainring and pedals
ck=Part();x=chainX
ck.sweep(ring((x,bb.y,bb.z),.076,28),1,'Chain',closed=True,up=(1,0,0),shape=[(-.0016,.0075),(.0016,.0075),(.0016,-.0075),(-.0016,-.0075)])
for i in range(5):
    a=i*tau/5+.3;ck.tube((x,bb.y,bb.z),(x,bb.y+.070*m.cos(a),bb.z+.070*m.sin(a)),.0062,'Alloy',5)
ck.tube((-.066,bb.y,bb.z),(.066,bb.y,bb.z),.0145,'Alloy',10)
def arm(s):return V((s*.084,bb.y+s*crank,bb.z))
for s in(-1,1):ck.sweep([(s*.066,bb.y,bb.z),(s*.070,bb.y+s*.02,bb.z),(s*.084,bb.y+s*crank,bb.z)],[.0145,.0115,.0095],'Alloy',8)
def pedal(s):
    p=Part();c=V((s*pedalX,bb.y+s*crank,bb.z));p.tube(arm(s),c+V((s*.042,0,0)),.0058,'Alloy',7)
    for z in(-.037,.037):p.box(c+V((s*.003,0,z)),(.086,.022,.011),'Black',bevel=.003)
    for q in(-.036,.042):p.box(c+V((s*q,0,0)),(.010,.018,.068),'Black',bevel=.002)
    p.box(c+V((s*.003,0,0)),(.07,.016,.024),'Black',bevel=.002)
    for z in(-.0436,.0436):p.box(c+V((s*.003,0,z)),(.045,.010,.003),'Clear')
    return p
# Kickstand, hinged behind the bottom bracket on the left
pivot=V((-.030,.302,.178));foot=V((-.178,.008,.262))
sd=Part();sd.box(pivot+V((.004,.010,0)),(.030,.030,.034),'Black',bevel=.004)
sd.sweep([pivot,pivot.lerp(foot,.12)+V((-.006,0,0)),pivot.lerp(foot,.95),foot],[.0085,.0075,.0062,.0085],'Black',8)
sd.box(foot+V((-.004,-.002,0)),(.030,.012,.030),'Rubber',bevel=.004)

node('bike');node('bikeFrame','bike',part=fr);node('bikeKit','bike',part=kit)
node('bikeSteer','bike',pos=axis(.72),tilt=lean,extras={'limit':.52})
def child(name,parent,part):
    # Local mesh below an articulated node.
    return node(name,parent,part=part)
child('bikeFork','bikeSteer',fk);child('bikeCockpit','bikeSteer',cp)
inv=nodes['bikeSteer']['world'].inverted()
node('bikeFront','bikeSteer',pos=inv@front);nodes['bikeFront']['world']=nodes['bikeSteer']['world']@Matrix.Translation(inv@front)
child('bikeFrontWheel','bikeFront',wheel(front))
node('bikeRear','bike',pos=rear);child('bikeRearWheel','bikeRear',wheel(rear))
node('bikeCrank','bike',pos=bb);child('bikeCrankset','bikeCrank',ck)
for s,k in((1,'Right'),(-1,'Left')):
    node('bikePedal'+k,'bikeCrank',pos=V((s*pedalX,s*crank,0)));child('bikePedal'+k+'Body','bikePedal'+k,pedal(s))
node('bikeStand','bike',pos=pivot);child('bikeStandLeg','bikeStand',sd)
for k,p in(('Seat',seat),('HandLeft',V((-grip.x,grip.y,grip.z))),('HandRight',grip),('bikeStandFoot',foot)):node(k,'bike',pos=p)
# Distant bicycle, split so each frame colour can tint only the paint.
fp=Part();fk2=Part()
for a,b,r in((axis(.71),axis(.87),.02),(axis(.78),bb,.019),(axis(.842),seatTube(.755),.016),(bb,seatTube(.79),.017)):fp.tube(a,b,r,'Paint',4,caps=False)
for s in(-1,1):
    fp.tube((s*.02,bb.y,bb.z),(s*.06,hub,half),.010,'Paint',3,caps=False);fp.tube((s*.013,ssTop.y,ssTop.z),(s*.06,hub,half),.009,'Paint',3,caps=False);fp.tube(axis(.715,s*.045),(s*.053,hub,-half),.012,'Paint',3,caps=False)
    fk2.sweep([cl,(s*.15,grip.y,grip.z-.067),(s*.36,grip.y,-.241)],.0135,'Black',4,caps=False)
    fk2.tube((s*.066,bb.y,bb.z),(s*.084,bb.y+s*crank,bb.z),.0105,'Alloy',4,caps=False);fk2.box((s*pedalX,bb.y+s*crank,bb.z),(.086,.02,.08),'Black')
fk2.tube(axis(.87),axis(1.0),.018,'Black',5,caps=False);fk2.tube(axis(.972),cl,.017,'Black',4)
fk2.tube(seatTube(.79),seatTube(.90),.0136,'Alloy',4,caps=False);fk2.box((0,.922,.215),(.06,.036,.17),'Vinyl');fk2.box((0,.924,.31),(.145,.036,.085),'Vinyl')
fk2.add(wheel(front,True));fk2.add(wheel(rear,True))
fk2.tube((.038,bb.y,bb.z),(.048,bb.y,bb.z),.084,'Chain',10)
fk2.box((0,.757,half-.015),(.116,.010,.35),'Black');fk2.sweep([pivot,foot],.0075,'Black',3,caps=False)
for c,a,b in((front,-.62,1.6),(rear,-1.05,1.72)):fk2.sweep([(0,hub+.366*m.cos(a+(b-a)*i/7),c.z+.366*m.sin(a+(b-a)*i/7)) for i in range(8)],1,'Black',shape=[(-.024,-.006),(.024,-.006),(0,.003)],up=(1,0,0),caps=False)
node('BikeFarPaint',part=fp);node('BikeFarKit',part=fk2)
# U lock about its own centre. Legs lie along x with the bar at +x.
lk=Part();w=.047;l=.098
lk.sweep(fillet([(l,0,-w),(-l-.0,0,-w),(-l-.0,0,w),(l,0,w)],.040,5),.0065,'Black',8)
lk.tube((l,0,-w-.032),(l,0,w+.032),.0165,'Black',12)
for s in(-1,1):lk.tube((l,0,s*(w+.032)),(l,0,s*(w+.037)),.0172,'Alloy',12)
node('Lock',part=lk)
for k,n in nodes.items():
    if n['tris']:print('TRIS',k,n['tris'])
print('RIDE',list(nodes['bikeFront']['world'].translation),lean)
bpy.ops.wm.save_as_mainfile(filepath=out.replace('.glb','.blend')) if '--blend' in sys.argv else None
bpy.ops.export_scene.gltf(filepath=out,export_format='GLB',export_yup=True,export_animations=False,export_normals=True,export_texcoords=False,export_extras=True)
