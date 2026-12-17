# Timber and cast aluminium benches and tables outside Arts. Coordinates are
# the game's: x along the seat, y up, z out of the front, in metres.
#   blender --background --factory-startup --python-exit-code 1 --python tools/campus-bench.py -- OUT.glb
# Overall sizes are from the maker's data sheet (backless 23 x 95 x 18 in,
# backed 24 x 95 x 33 in, table 35 x 95 x 29 in). Leg lean, strip width and
# board layout are read from its drawings and the photographs taken here.
# See tools/world/findings/model-campus-bench/README.md.
import bpy,sys,math as m,random
out=sys.argv[sys.argv.index('--')+1] if '--' in sys.argv else 'public/assets/campus-bench.glb'
bpy.ops.wm.read_factory_settings(use_empty=True)
inch=.0254
length=95*inch
mats={}
def mat(name,rgb,metal,rough):
    a=bpy.data.materials.new(name);a.use_nodes=True
    b=a.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value=(*rgb,1);b.inputs['Metallic'].default_value=metal;b.inputs['Roughness'].default_value=rough
    mats[name]=a
mat('Timber',(.33,.31,.28),0,.8);mat('Frame',(1,1,1),.2,.4);mat('Bolt',(.45,.46,.46),.8,.35);mat('Pad',(.02,.02,.022),0,.9)

class Part:
    def __init__(s):s.v=[];s.f=[];s.uv=[];s.k=[];s.sm=[]
    def shell(s,v,f,k,smooth=False,uv=None):
        n=len(s.v);s.v+=v
        for q in f:
            s.f.append([i+n for i in q]);s.k.append(k);s.sm.append(smooth);s.uv.append([uv[i] if uv else (0,0) for i in q])
    def tris(s):return sum(len(f)-2 for f in s.f)

def fillet(P,r,n):
    # Round the interior corners of a (z,y) polyline.
    o=[P[0]]
    for i,(a,b,c) in enumerate(zip(P,P[1:],P[2:])):
        R=r[i] if isinstance(r,(list,tuple)) else r
        if not n or not R:o.append(b);continue
        u=[a[j]-b[j] for j in(0,1)];w=[c[j]-b[j] for j in(0,1)];lu,lw=m.hypot(*u),m.hypot(*w)
        u=[x/lu for x in u];w=[x/lw for x in w]
        t=m.acos(max(-1,min(1,u[0]*w[0]+u[1]*w[1])))/2;d=min(R/m.tan(t),lu*.48,lw*.48);R=d*m.tan(t)
        bis=[u[j]+w[j] for j in(0,1)];lb=m.hypot(*bis);mid=[b[j]+bis[j]/lb*R/m.sin(t) for j in(0,1)]
        p=[b[j]+u[j]*d for j in(0,1)];q=[b[j]+w[j]*d for j in(0,1)]
        for i in range(n+1):
            g=[(p[j]-mid[j])*(1-i/n)+(q[j]-mid[j])*i/n for j in(0,1)];l=m.hypot(*g);o.append((mid[0]+g[0]*R/l,mid[1]+g[1]*R/l))
    return o+[P[-1]]

def strip(part,x,P,width,out,far=False,edge=.008,crown=.017):
    # The casting is one strip. Its inner face is flat, its outer face is
    # crowned across the width and thins toward both edges (data sheet Fig. A).
    # out is +1 when the outside lies left of travel. P runs along the inner face.
    N=len(P);dist=[0]
    for a,b in zip(P,P[1:]):dist.append(dist[-1]+m.dist(a,b))
    cross=[-1,1] if far else [-1,-.72,-.36,0,.36,.72,1]
    def ring(i):
        a=P[max(0,i-1)];b=P[min(N-1,i+1)];d=m.dist(a,b);t=((b[0]-a[0])/d,(b[1]-a[1])/d);n=(-t[1]*out,t[0]*out)
        if 0<i<N-1: # keep the wall thickness through a corner
            c=P[i];u=m.dist(a,c);n2=(-(c[1]-a[1])/u*out,(c[0]-a[0])/u*out);k=1/max(.55,n[0]*n2[0]+n[1]*n2[1])
        else:k=1
        return n,k
    inner=[];outer=[];iu=[];ou=[]
    for i,p in enumerate(P):
        n,k=ring(i);w=width(dist[i]/dist[-1],p)/2
        for s in(-1,1):inner.append((x+s*w,p[1],p[0]));iu.append((dist[i],s*w))
        for c in cross:
            h=(edge+(crown if not far else crown*.6)*(1-c*c))*k
            outer.append((x+c*w,p[1]+n[1]*h,p[0]+n[0]*h));ou.append((dist[i],c*w))
    C=len(cross)
    def face(q):return q if out>0 else q[::-1]
    part.shell(outer,[face([i*C+j,i*C+j+1,(i+1)*C+j+1,(i+1)*C+j]) for i in range(N-1) for j in range(C-1)],'Frame',not far,ou)
    part.shell(inner,[face([i*2+1,i*2,i*2+2,i*2+3]) for i in range(N-1)],'Frame',not far,iu)
    for e in(0,1):
        v=[]
        for i in range(N):v+=[inner[i*2+e],outer[i*C+(C-1)*e]]
        part.shell(v,[face([i*2,i*2+1,i*2+3,i*2+2] if not e else [i*2+1,i*2,i*2+2,i*2+3]) for i in range(N-1)],'Frame',not far)
    for i in(0,N-1):
        v=[inner[i*2]]+outer[i*C:(i+1)*C]+[inner[i*2+1]];q=list(range(len(v)))
        part.shell(v,[face(q[::-1] if i==0 else q)],'Frame')

def board(part,z,y,d,h,tilt,seed,round_front=False,round_back=False,far=False,span=length):
    # Profile in (z,y), run along x. The outer arris of each outside board is
    # rounded over. uv is in metres with u along the grain.
    r=random.Random(seed);b=.004;R=.015
    def corner(sz,sy,rad):
        n=1 if far else (4 if rad>.01 else 1);cz,cy=sz*(d/2-rad),sy*(h/2-rad);a0=m.atan2(sy,sz)-m.pi/4
        return [(cz+rad*m.cos(a0+i*m.pi/2/n),cy+rad*m.sin(a0+i*m.pi/2/n)) for i in range(n+1)] if not far else [(sz*d/2,sy*h/2)]
    prof=corner(1,-1,b)+corner(1,1,R if round_front else b)+corner(-1,1,R if round_back else b)+corner(-1,-1,b)
    co,si=m.cos(tilt),m.sin(tilt)
    place=lambda u,w:(z+u*co+w*si,y-u*si+w*co)
    n=len(prof);per=[0]
    for i in range(n):per.append(per[-1]+m.dist(prof[i],prof[(i+1)%n]))
    L=span/2-(0 if far else r.random()*.0015);o=(r.random()*3,r.random()*2)
    for i in range(n):
        j=(i+1)%n;v=[];uv=[]
        for X in(-L,L):
            for q,t in((prof[i],per[i]),(prof[j],per[i+1])):
                zz,yy=place(*q);v.append((X,yy,zz));uv.append((X+o[0],t+o[1]))
        part.shell(v,[(0,2,3,1)],'Timber',False,uv)
    for s in(-1,1):
        v=[];uv=[]
        for q in prof:zz,yy=place(*q);v.append((s*L,yy,zz));uv.append((q[0]*.4+o[0],q[1]+o[1]))
        part.shell(v,[tuple(range(n)) if s<0 else tuple(reversed(range(n)))],'Timber',False,uv)

def bolt(part,c,n,r=.008):
    # Button head sitting 3 mm proud. n is a unit normal in (z,y).
    x,y,z=c;t=(n[1],-n[0]);v=[]
    for h,k in((0,1),(.003,.72)):
        for i in range(8):
            a=i*m.pi/4;u,w=r*k*m.cos(a),r*k*m.sin(a);v.append((x+u,y+n[1]*h+t[1]*w,z+n[0]*h+t[0]*w))
    f=[(i,(i+1)%8,8+(i+1)%8,8+i) for i in range(8)]+[tuple(range(8,16))]
    a,b,c2=[v[i] for i in f[-1][:3]];e=[b[i]-a[i] for i in range(3)];g=[c2[i]-b[i] for i in range(3)]
    ny=e[2]*g[0]-e[0]*g[2];nz=e[0]*g[1]-e[1]*g[0]
    if ny*n[1]+nz*n[0]<0:f=[q[::-1] for q in f]
    part.shell(v,f,'Bolt')

def pad(part,x,z,w,d):
    # Black polymer glides keep the casting 4 mm off the slab.
    X,Z=w/2,d/2;h=.0045;v=[(x+a,b,z+c) for b in(0,h) for a,c in((-X,-Z),(X,-Z),(X,Z),(-X,Z))]
    part.shell(v,[(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7),(0,3,2,1)],'Pad')

def boards(part,z0,z1,n,top,h,gap,seed,far,rounded=(True,True)):
    d=(z1-z0-gap*(n-1))/n
    if far:board(part,(z0+z1)/2,top-h/2,z1-z0,h,0,seed,far=True);return
    for i in range(n):
        lift=random.Random(seed+i).uniform(-.0012,0)
        board(part,z0+d/2+i*(d+gap),top-h/2+lift,d,h,0,seed+i,i==n-1 and rounded[1],i==0 and rounded[0])

thick=1.45*inch
def backless(far):
    wood,iron=Part(),Part();D=23*inch;top=18*inch;under=top-thick
    boards(wood,-D/2,D/2,6,top,thick,.007,11,far)
    for s in(-1,1):
        x=s*.81
        t,b=.232,.172;base=.03
        P=fillet([(0,under-.012),(t,under-.012),(b,base),(-b,base),(-t,under-.012),(0,under-.012)],[.034,.052,.052,.034],0 if far else 6)
        strip(iron,x,P,lambda f,p:.132+.036*m.sin(min(1,max(0,(p[1]-.03)/.36))*m.pi/2),-1,far)
        if not far:
            for z in(-.085,.085):pad(iron,x,z,.07,.075)
            for z in(-.24,-.145,-.048,.048,.145,.24):
                for e in(-1,1):
                    if abs(z)<.2:bolt(iron,(x+e*.045,under-.0125,z),(0,-1),.007)
    return wood,iron
def backed(far):
    wood,iron=Part(),Part();D=24*inch;top=18*inch;under=top-thick;H=33*inch
    z1=D/2;z0=z1-.475;boards(wood,z0,z1,5,top,thick,.0065,31,far)
    lean=.19;n=3;h=.1;gap=.007;total=n*h+(n-1)*gap
    # The backrest stands in front of the rear strut, following its lean.
    up=(-m.sin(lean),m.cos(lean));front=(m.cos(lean),m.sin(lean))
    knee=(-.196,top-.01)
    def along(t,off):return (knee[0]+up[0]*t+front[0]*off,knee[1]+up[1]*t+front[1]*off)
    end=(H-knee[1]-front[1]*.02)/up[1];c=lambda i:end-h/2-i*(h+gap)
    for i in range(1 if far else n):
        z,y=along(end-total/2 if far else c(i),.0185)
        board(wood,z,y,.036,total if far else h,-lean,51+i,round_back=not far and i==0,round_front=not far and i==0,far=far)
    tip=along(end-.034,0)
    for s in(-1,1):
        x=s*.81
        P=fillet([tip,knee,(-.262,.03),(.178,.03),(.232,under-.012),(-.18,under-.012)],[.09,.06,.052,.034],0 if far else 6)
        strip(iron,x,P,lambda f,p:.168-.034*max(0,(p[1]-.5)/.33) if p[0]<-.17 else .132+.036*m.sin(min(1,max(0,(p[1]-.03)/.36))*m.pi/2),1,far)
        if not far:
            for z in(-.15,.07):pad(iron,x,z,.07,.075)
            for z in(-.12,-.02,.08,.18):
                for e in(-1,1):bolt(iron,(x+e*.045,under-.0125,z),(0,-1),.007)
            for i in range(n):
                for e in(-1,1):
                    z,y=along(c(i),-.0185);bolt(iron,(x+e*.033,y,z),(-front[0],-front[1]),.008)
    if not far:
        # Centre batten ties the three back boards together.
        for a,b2 in((.008,0),):
            v=[]
            for t in(end-total+.012,end-.03):
                for o in(0,-a):
                    for e in(-1,1):z,y=along(t,o);v.append((e*.022,y,z))
            iron.shell(v,[(2,3,7,6),(0,2,6,4),(1,5,7,3),(0,1,3,2),(4,6,7,5)],'Frame')
        for i in range(n):z,y=along(c(i),-.008);bolt(iron,(0,y,z),(-front[0],-front[1]),.007)
    return wood,iron
def table(far):
    wood,iron=Part(),Part();D=35*inch;top=29*inch;under=top-thick
    boards(wood,-D/2,D/2,9,top,thick,.007,71,far)
    for s in(-1,1):
        x=s*38*inch # 76 in anchor spacing
        t,b=.318,.262
        P=fillet([(0,under-.012),(t,under-.012),(b,.03),(-b,.03),(-t,under-.012),(0,under-.012)],[.036,.06,.06,.036],0 if far else 6)
        strip(iron,x,P,lambda f,p:.104+.024*min(1,max(0,(p[1]-.03)/.6)),-1,far)
        if not far:
            for z in(-.165,.165):pad(iron,x,z,.055,.08)
            for z in(-.34,-.24,-.145,-.048,.048,.145,.24,.34):
                for e in(-1,1):
                    if abs(z)<.3:bolt(iron,(x+e*.04,under-.0125,z),(0,-1),.007)
    return wood,iron

report={}
for name,make in(('Backless',backless),('Backed',backed),('Table',table)):
    for far in(False,True):
        for kind,part in zip(('Timber','Frame'),make(far)):
            node=name+kind+('Far' if far else '');me=bpy.data.meshes.new(node)
            me.from_pydata([(x,-z,y) for x,y,z in part.v],[],part.f)
            ks=list(dict.fromkeys(part.k))
            for k in ks:me.materials.append(mats[k])
            uv=me.uv_layers.new(name='Metres');i=0
            for q,k,sm,coords in zip(me.polygons,part.k,part.sm,part.uv):
                q.material_index=ks.index(k);q.use_smooth=sm
                for l,c in zip(q.loop_indices,coords):uv.data[l].uv=c
            me.update();o=bpy.data.objects.new(node,me);bpy.context.collection.objects.link(o)
            report[node]=part.tris()
bpy.ops.export_scene.gltf(filepath=out,export_format='GLB',export_yup=True,export_animations=False,export_normals=True,export_tangents=False)
print('TRIANGLES',report)
