# One curved flight of three stone steps at Arts Lecture Hall, in metres.
# The centre line, riser and tread come from src/arts-steps.ts. The origin is at
# its bend, on the paving below the first riser. The game stands it three times
# and trims each end against a kerb.
#   blender --background --factory-startup --python-exit-code 1 --python tools/arts-steps.py -- OUT.glb
import bpy,re,json,sys,random,math,os
from bisect import bisect_right
here=os.path.dirname(os.path.abspath(__file__))
out=sys.argv[sys.argv.index('--')+1] if '--' in sys.argv else os.path.join(here,'../public/assets/arts-steps.glb')
text=open(os.path.join(here,'../src/arts-steps.ts')).read()
bend=json.loads(re.search(r'bend:Pt\[\]=(\[\[.*\]\])',text).group(1))
ox,oz=json.loads(re.search(r'origin:Pt=(\[.*?\])',text).group(1))
H=.975/9;D=.5;gap=.009
run=[0]
for a,b in zip(bend,bend[1:]):run.append(run[-1]+math.dist(a,b))
L=run[-1]
def tangent(i):
    a,b=bend[max(0,i-1)],bend[min(len(bend)-1,i+1)];l=math.dist(a,b);return ((b[0]-a[0])/l,(b[1]-a[1])/l)
T=[tangent(i) for i in range(len(bend))]
def at(s,t):
    i=min(len(bend)-2,max(0,bisect_right(run,s)-1));f=(s-run[i])/(run[i+1]-run[i])
    x,z=[bend[i][k]*(1-f)+bend[i+1][k]*f for k in (0,1)]
    u,v=[T[i][k]*(1-f)+T[i+1][k]*f for k in (0,1)];l=math.hypot(u,v)
    # Uphill is east of the line, which runs south.
    return x+v/l*t-ox,z-u/l*t-oz
def srgb(c):return tuple(((v/255+.055)/1.055)**2.4 if v>10 else v/3294 for v in c)
tones=[srgb(c) for c in [(192,191,188),(178,178,177),(206,203,195),(202,192,172),(165,166,167),(214,210,200),(187,178,160),(184,185,187)]]
dark=srgb((84,80,74))
def build(name,far):
    rnd=random.Random(2026);verts=[];faces=[];cols=[];uvs=[]
    def quad(p,c,shift=(0,0),foot=1,along=None):
        n=len(verts);verts.extend(p);faces.append((n,n+1,n+2,n+3))
        e=[b-a for a,b in zip(p[0],p[1])];g=[b-a for a,b in zip(p[0],p[3])]
        flat=max(abs(p[i][2]-p[0][2]) for i in range(4))<.05
        # Faces run along the flight, so u is the distance from their first corner.
        for i,q in enumerate(p):
            u=0 if i in (0,3) else math.hypot(q[0]-p[0][0],q[1]-p[0][1])
            uvs.append((q[0]+shift[0],q[1]+shift[1]) if flat else (u+shift[0]+(along or 0),q[2]+shift[1]))
            low=min(a[2] for a in p)
            k=foot if not flat and q[2]<low+.001 else 1
            cols.append((*[v*k for v in c],1))
    def P(s,t,y):
        x,z=at(s,t);return (x,-z,y)
    def block(a,b,t0,t1,top,low,c,front):
        # Split stone: rough front face, worn top edges, slightly uneven tops.
        j=lambda r:rnd.uniform(-r,r)
        e=.016;sh=(rnd.uniform(0,9),rnd.uniform(0,9));y=[top+j(.0035) for _ in range(4)]
        f=[t0+j(.009) if front else t0 for _ in range(2)]
        A,B=a+gap/2,b-gap/2
        base=[(A,f[0]),(B,f[1]),(B,t1-gap/2),(A,t1-gap/2)]
        inner=[(A+e,f[0]+e),(B-e,f[1]+e),(B-e,t1-gap/2-e*.6),(A+e,t1-gap/2-e*.6)]
        up=[P(*inner[i],y[i]) for i in range(4)]
        mid=[P(*base[i],y[i]-e*.8) for i in range(4)]
        quad(up,c,sh)
        for i in range(4):quad([mid[i],mid[(i+1)%4],up[(i+1)%4],up[i]],[v*.94 for v in c],sh)
        if not front:return
        # Two course split face with a low bulge
        m=(A+B)/2+j(.04);bulge=t0-rnd.uniform(.004,.016);h=top-(top-low)*rnd.uniform(.35,.55)
        foot=[P(A,f[0]+j(.006),low),P(m,t0+j(.006),low),P(B,f[1]+j(.006),low)]
        mids=[P(A,f[0],h),P(m,bulge,h),P(B,f[1],h)]
        tops=[mid[0],tuple((mid[0][k]+mid[1][k])/2 for k in range(3)),mid[1]]
        for i in (0,1):
            quad([foot[i],foot[i+1],mids[i+1],mids[i]],[v*.86 for v in c],sh,.62,i*.15)
            quad([mids[i],mids[i+1],tops[i+1],tops[i]],[v*.95 for v in c],sh,1,i*.15)
        for s,i in ((A,0),(B,1)):
            q=[P(s,f[i],low),P(s,t0+.05,low),P(s,t0+.05,top-.014),P(s,f[i],top-.014)]
            quad(q if i else q[::-1],[v*.6 for v in c],sh)
    for r in range(3):
        t0=-.75+D*r;top=H*(r+1)+.006;low=H*r-.05
        if far:
            s=0
            while s<L:
                b=min(L,s+rnd.uniform(.42,.66));c=rnd.choice(tones);k=rnd.uniform(.86,1.0);c=[v*k for v in c]
                quad([P(s,t0,top),P(b,t0,top),P(b,t0+D,top),P(s,t0+D,top)],c,(s,0))
                quad([P(s,t0,low),P(b,t0,low),P(b,t0,top),P(s,t0,top)],[v*.88 for v in c],(s,0),.7)
                s=b
            continue
        # Mortar under the open joints
        n=round(L/.25)
        for i in range(n):
            a,b=L*i/n,L*(i+1)/n
            quad([P(a,t0+.02,top-.014),P(b,t0+.02,top-.014),P(b,t0+D,top-.014),P(a,t0+D,top-.014)],dark)
            quad([P(a,t0+.02,low),P(b,t0+.02,low),P(b,t0+.02,top-.014),P(a,t0+.02,top-.014)],dark)
        split=t0+rnd.choice([.27,.29,.26])
        for (a0,a1,front) in ((t0,split,True),(split,t0+D,False)):
            s=-rnd.uniform(0,.2)
            while s<L:
                b=s+rnd.uniform(.21,.43);c=rnd.choice(tones);k=rnd.uniform(.88,1.06)
                if s>0 and b<L:block(s,b,a0,a1,top,low,[min(1,v*k) for v in c],front)
                s=b
    me=bpy.data.meshes.new(name);me.from_pydata(verts,[],faces);me.update()
    uv=me.uv_layers.new(name='Metres');col=me.color_attributes.new('Tone','FLOAT_COLOR','POINT')
    for i,c in enumerate(cols):col.data[i].color=c
    for l in me.loops:uv.data[l.index].uv=uvs[l.vertex_index]
    me.color_attributes.active_color=col;me.color_attributes.render_color_index=0
    o=bpy.data.objects.new(name,me);bpy.context.collection.objects.link(o)
    down=sum(1 for p in me.polygons if p.normal.z<-.5)
    box=[(min(v[k] for v in verts),max(v[k] for v in verts)) for k in range(3)]
    print('FLIGHT',name,'triangles',len(faces)*2,'facing down',down,'bounds',[[round(v,3) for v in b] for b in box])
bpy.ops.wm.read_factory_settings(use_empty=True)
build('Flight',False);build('FlightFar',True)
bpy.ops.export_scene.gltf(filepath=out,export_format='GLB',export_yup=True,export_animations=False,export_normals=True,export_materials='NONE',export_vertex_color='ACTIVE',export_all_vertex_colors=True)
