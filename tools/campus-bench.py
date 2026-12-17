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
mat('Timber',(.33,.31,.28),0,.8);mat('Frame',(1,1,1),.2,.4);mat('Bolt',(.45,.46,.46),.8,.35)

class Part:
    def __init__(s):s.v=[];s.f=[];s.uv=[];s.k=[];s.sm=[]
    def shell(s,v,f,k,smooth=False,uv=None):
        n=len(s.v);s.v+=v
        for q in f:
            s.f.append([i+n for i in q]);s.k.append(k);s.sm.append(smooth);s.uv.append([uv[i] if uv else (0,0) for i in q])
    def outward(s,start):
        # The game culls back faces, so a closed solid must be wound with its
        # faces outward. Turn the faces added since start if they are not.
        at=[sum(s.v[i][k] for q in s.f[start:] for i in q)/sum(len(q) for q in s.f[start:]) for k in range(3)]
        vol=0
        for q in s.f[start:]:
            a,*rest=[[s.v[i][k]-at[k] for k in range(3)] for i in q]
            for b,c in zip(rest,rest[1:]):vol+=a[0]*(b[1]*c[2]-b[2]*c[1])-a[1]*(b[0]*c[2]-b[2]*c[0])+a[2]*(b[0]*c[1]-b[1]*c[0])
        if vol<0:
            for i in range(start,len(s.f)):s.f[i]=s.f[i][::-1];s.uv[i]=s.uv[i][::-1]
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

def strip(part,x,P,width,out,far=False,arch=0,edge=.0075,middle=.013,cap=0):
    # One casting bent along P, which is its outer face. out is +1 when the
    # outside lies left of travel. The legs are flat outside and fuller
    # inside. Across the base the casting bows up by arch, so it stands on
    # its two long edges as in the photographs. cap rounds the first end.
    N=len(P);dist=[0];start=len(part.f)
    for a,b in zip(P,P[1:]):dist.append(dist[-1]+m.dist(a,b))
    cross=[-1,1] if far else [-1,-.6,0,.6,1]
    outer=[];inner=[];ou=[]
    for i,p in enumerate(P):
        a=P[max(0,i-1)];b=P[min(N-1,i+1)];d=m.dist(a,b);t=((b[0]-a[0])/d,(b[1]-a[1])/d);n=(t[1]*out,-t[0]*out);k=1
        if 0<i<N-1: # keep the wall thickness through a corner
            u=m.dist(a,p);k=1/max(.6,n[0]*(p[1]-a[1])/u*out-n[1]*(p[0]-a[0])/u*out)
        w=width(dist[i]/dist[-1],p)/2
        if cap and dist[i]<cap:w*=m.sqrt(max(.2,1-(1-dist[i]/cap)**2))
        g=max(0,min(1,(.1-p[1])/.09));bow=0 if far else arch*g*g*(3-2*g)
        for c in cross:
            # The bow is vertical on the base and fades out up the legs.
            lift=bow*(1-c*c);h=(edge+(middle-edge)*(1-c*c) if not far else .011)*k
            z,y=p[0]+n[0]*lift*(1-abs(n[1])),p[1]+lift
            outer.append((x+c*w,y,z));inner.append((x+c*w,y+n[1]*h,z+n[0]*h));ou.append((dist[i],c*w))
    C=len(cross)
    def face(q):return q if out>0 else q[::-1]
    part.shell(outer,[face([i*C+j,i*C+j+1,(i+1)*C+j+1,(i+1)*C+j]) for i in range(N-1) for j in range(C-1)],'Frame',not far,ou)
    part.shell(inner,[face([i*C+j+1,i*C+j,(i+1)*C+j,(i+1)*C+j+1]) for i in range(N-1) for j in range(C-1)],'Frame',not far,ou)
    for e in(0,1):
        v=[]
        for i in range(N):v+=[inner[i*C+(C-1)*e],outer[i*C+(C-1)*e]]
        part.shell(v,[face([i*2,i*2+1,i*2+3,i*2+2] if not e else [i*2+1,i*2,i*2+2,i*2+3]) for i in range(N-1)],'Frame')
    for i in(0,N-1):
        v=inner[i*C:(i+1)*C]+outer[i*C:(i+1)*C][::-1];q=list(range(2*C))
        part.shell(v,[face(q if i==0 else q[::-1])],'Frame')
    part.outward(start)

def board(part,z,y,d,h,tilt,seed,round_front=False,round_back=False,under_front=False,under_back=False,far=False,span=length):
    # Profile in (z,y), run along x. An outside board keeps a crisp top edge
    # and sweeps in underneath, as at the table ends in the maker's photographs
    # taken here. uv is in metres with u along the grain.
    r=random.Random(seed);b=.0035;R=.015;sweep=.024
    def corner(sz,sy,rad):
        n=1 if far else (5 if rad>.02 else 4 if rad>.01 else 1);cz,cy=sz*(d/2-rad),sy*(h/2-rad);a0=m.atan2(sy,sz)-m.pi/4
        return [(cz+rad*m.cos(a0+i*m.pi/2/n),cy+rad*m.sin(a0+i*m.pi/2/n)) for i in range(n+1)] if not far else [(sz*d/2,sy*h/2)]
    prof=corner(1,-1,sweep if under_front else b)+corner(1,1,R if round_front else b)+corner(-1,1,R if round_back else b)+corner(-1,-1,sweep if under_back else b)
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

def boards(part,z0,z1,n,top,h,gap,seed,far,rounded=(True,True)):
    d=(z1-z0-gap*(n-1))/n
    if far:board(part,(z0+z1)/2,top-h/2,z1-z0,h,0,seed,far=True);return
    for i in range(n):
        lift=random.Random(seed+i).uniform(-.0012,0)
        board(part,z0+d/2+i*(d+gap),top-h/2+lift,d,h,0,seed+i,under_front=i==n-1 and rounded[1],under_back=i==0 and rounded[0])

thick=1.45*inch
# Leg width is .178 m, read off the maker's straight-on bench photograph
# against the 95 in seat. The bow under the base is .02 m in the same picture.
leg=lambda top,foot:lambda f,p:foot+(top-foot)*max(0,min(1,p[1]/.42))
bow=.02
def under_plate(iron,x,rear,fore,y,w,bolts,far):
    # rear and fore give the outer face of each leg by height. The plate ends
    # inside the casting and its top, at y, bears on the boards.
    t=.01;wall=.0125;a=lambda h:rear(h)+wall;b=lambda h:fore(h)-wall
    if far:
        strip(iron,x,[(a(y),y-t),(b(y),y-t)],lambda f,p:w,-1,True);return
    P=fillet([(a(y-.062),y-.062),(a(y-t),y-t),(b(y-t),y-t),(b(y-.062),y-.062)],.034,4)
    strip(iron,x,P,lambda f,p:w,-1,False,0,t,t)
    for z in bolts:
        for e in(-1,1):bolt(iron,(x+e*w*.3,y-t,z),(0,-1),.007)
def backless(far):
    wood,iron=Part(),Part();D=23*inch;top=18*inch;under=top-thick
    boards(wood,-D/2,D/2,6,top,thick,.007,11,far)
    t,b=D/2+.004,.246;tip=under+.02 # flush with the edge boards
    for s in(-1,1):
        x=s*.81;P=fillet([(t,tip),(b,0),(-b,0),(-t,tip)],.046,0 if far else 6)
        strip(iron,x,P,leg(.178,.172),1,far,bow)
        face=lambda h:b+(t-b)*h/tip
        under_plate(iron,x,lambda h:-face(h),face,under,.15,(-.145,-.048,.048,.145),far)
    return wood,iron
def backed(far):
    wood,iron=Part(),Part();D=24*inch;top=18*inch;under=top-thick;H=33*inch
    z1=D/2;z0=z1-.485;boards(wood,z0,z1,5,top,thick,.0065,31,far)
    lean=.21;n=3;h=.1;gap=.007;total=n*h+(n-1)*gap
    # The backrest is bolted to the front of the rear strut. knee is on the
    # strut's outer face, so its front face meets the rear seat board.
    up=(-m.sin(lean),m.cos(lean));front=(m.cos(lean),m.sin(lean));wall=.013
    knee=(z0-wall-.001,top-.012)
    def along(t,off):return (knee[0]+up[0]*t+front[0]*off,knee[1]+up[1]*t+front[1]*off)
    end=(H-knee[1]-front[1]*(wall+.036))/up[1];c=lambda i:end-h/2-i*(h+gap)
    for i in range(1 if far else n):
        z,y=along(end-total/2 if far else c(i),(.011 if far else wall)+.0175)
        board(wood,z,y,.036,total if far else h,-lean,51+i,round_back=not far and i==0,round_front=not far and i==0,far=far)
    tip=along(end-.03,0)
    heel=D/2-.0036 if far else D/2+.0092 # rounding the corner draws it in to 610 mm overall
    for s in(-1,1):
        x=s*.81;t=z1+.004
        P=fillet([tip,along(.2,0),knee,(-heel,0),(.256,0),(t,under+.02)],[0,.12,.046,.046],0 if far else 6)
        if not far:P=[tip,along(end-.034,0),along(end-.045,0),along(end-.07,0)]+P[1:]
        strip(iron,x,P,lambda f,p:(.172+.006*min(1,p[1]/.42) if p[1]<.45 or p[0]>0 else .178-.03*min(1,(p[1]-.45)/.2)),-1,far,bow,cap=0 if far else .045)
        # The plate runs from the rear strut to the front leg.
        under_plate(iron,x,lambda h:-heel+(knee[0]+heel)*h/knee[1],lambda h:.256+(t-.256)*h/(under+.02),under,.15,(-.09,0,.09,.18),far)
        if not far:
            for i in range(n):
                for e in(-1,1):
                    z,y=along(c(i),0);bolt(iron,(x+e*.045,y,z),(-front[0],-front[1]),.008)
    # The centre plate ties the three back boards together. Its ends are round
    # and its three bolts sit inside them, as in the maker's rear photograph.
    start=len(iron.f);mid,half,r=c(1),.095,.025;edge=[]
    if far:edge=[(r,half+r),(-r,half+r),(-r,-half-r),(r,-half-r)]
    else:
        for e in(1,-1):edge+=[(e*r*m.cos(i*m.pi/6),e*(half+r*m.sin(i*m.pi/6))) for i in range(7)]
    k=len(edge);v=[];back=.011 if far else wall
    for o in(back+.001,back-.008):
        for x,t in edge:z,y=along(mid+t,o);v.append((x,y,z))
    iron.shell(v,[tuple(range(k)),tuple(range(2*k-1,k-1,-1))]+[(i,i+k,(i+1)%k+k,(i+1)%k) for i in range(k)],'Frame')
    iron.outward(start)
    if not far:
        for t in(-half,0,half):z,y=along(mid+t,wall-.008);bolt(iron,(0,y,z),(-front[0],-front[1]),.007)
    return wood,iron
def table(far):
    wood,iron=Part(),Part();D=35*inch;top=29*inch;under=top-thick
    boards(wood,-D/2,D/2,9,top,thick,.007,71,far)
    t,b=D/2+.0035,.385;tip=under+.02
    for s in(-1,1):
        x=s*38*inch # 76 in anchor spacing
        P=fillet([(t,tip),(b,0),(-b,0),(-t,tip)],.055,0 if far else 6)
        strip(iron,x,P,lambda f,p:.104+.016*min(1,p[1]/.7),1,far,bow*.7)
        face=lambda h:b+(t-b)*h/tip
        under_plate(iron,x,lambda h:-face(h),face,under,.1,(-.34,-.24,-.145,-.048,.048,.145,.24,.34),far)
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
