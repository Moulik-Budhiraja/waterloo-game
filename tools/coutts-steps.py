# The three flight outdoor stair below the upper entrance of J.R. Coutts.
#   blender --background --factory-startup --python-exit-code 1 --python tools/coutts-steps.py -- OUT.glb
# Plan sizes come from city aerials and the rail shape from a May 2025 photograph.
# See tools/world/findings/sector-1_0-model/README.md. Keep the numbers in step
# with src/coutts-steps.ts. tests/coutts-steps.test.mjs compares them.
import bpy,bmesh,sys,math,random
from mathutils import Vector
out=sys.argv[sys.argv.index('--')+1] if '--' in sys.argv else 'public/assets/coutts-steps.glb'
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.context.scene.unit_settings.system='METRIC'
# Metres. u runs down the stair from the first nosing, v toward the lawn from
# the middle of the treads, y up from the top landing.
RISE=.1675
FLIGHTS=[(0,1.8,7),(3.26,5.10,7),(6.56,8.10,6)] # first nosing, last nosing, risers
HEAD,TOE,TOELIFT=-1.42,8.43,.015
HALF,CHEEK=2.475,.28
RAILS=[1.475,-2.615];TALL=.95;RAILU=(-.32,8.37)
POSTS=[-.29,1.97,3.10,5.28,6.42,8.34]
def mat(name,rgb,rough,metal=0):
    m=bpy.data.materials.new(name);m.use_nodes=True
    b=m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value=(*rgb,1);b.inputs['Roughness'].default_value=rough;b.inputs['Metallic'].default_value=metal
    return m
finishes=[mat('Concrete',(.4,.37,.32),.9),mat('Traffic paint',(.7,.36,.02),.75),mat('Dark steel',(.02,.018,.016),.45,.2)]
CONCRETE,PAINT,STEEL=range(3)
tread=(.44,.405,.345);riser=(.27,.245,.205);cheek=(.50,.465,.40);yellow=(.72,.375,.022);worn=(.31,.23,.11)
dark=(.020,.0165,.0145);top=(.058,.055,.053);bolt=(.12,.11,.1)
mul=lambda c,k:tuple(q*k for q in c)
class Model:
    def __init__(s,name):
        s.name=name;s.bm=bmesh.new();s.uv=s.bm.loops.layers.uv.new('Metres');s.col=s.bm.loops.layers.float_color.new('Color')
    def face(s,pts,n,m,c,uv):
        """Points are (u,y,v). Wind the face so that it looks along n."""
        ps=[Vector((u,-v,y)) for u,y,v in pts];cs=c if isinstance(c,list) else [c]*len(ps)
        a=Vector((0,0,0))
        for i in range(1,len(ps)-1):a+=(ps[i]-ps[0]).cross(ps[i+1]-ps[0])
        if a.length<1e-9:return
        q=list(zip(ps,cs,uv))
        if a.dot(Vector((n[0],-n[2],n[1])))<0:q.reverse()
        f=s.bm.faces.new([s.bm.verts.new(p) for p,_,_ in q]);f.material_index=m
        for l,(_,k,t) in zip(f.loops,q):l[s.uv].uv=t;l[s.col]=(*k,1)
    def box(s,u,y,v,w,h,d,m,c,faces='uUvVy'):
        a,b,e,f,g,i=u-w/2,u+w/2,y-h/2,y+h/2,v-d/2,v+d/2
        side=dict(u=([(a,e,g),(a,f,g),(a,f,i),(a,e,i)],(-1,0,0)),U=([(b,e,g),(b,f,g),(b,f,i),(b,e,i)],(1,0,0)),
            v=([(a,e,g),(a,f,g),(b,f,g),(b,e,g)],(0,0,-1)),V=([(a,e,i),(a,f,i),(b,f,i),(b,e,i)],(0,0,1)),
            y=([(a,f,g),(b,f,g),(b,f,i),(a,f,i)],(0,1,0)))
        for k in faces:
            p,n=side[k];s.face(p,n,m,c,[(q[0] if k in 'vVy' else q[2],q[2] if k=='y' else q[1]) for q in p])
    def finish(s):
        bmesh.ops.remove_doubles(s.bm,verts=s.bm.verts[:],dist=1e-5)
        me=bpy.data.meshes.new(s.name);s.bm.to_mesh(me);s.bm.free()
        for q in finishes:me.materials.append(q)
        o=bpy.data.objects.new(s.name,me);bpy.context.collection.objects.link(o)
        me.calc_loop_triangles();print('STAIR',s.name,len(me.loop_triangles),'triangles',[round(v,3) for v in o.dimensions])
# Every level surface: back edge, front nosing, height
levels=[];y=0;back=HEAD
for a,b,n in FLIGHTS:
    p=(b-a)/(n-1)
    for k in range(n):levels.append((back,a+k*p,y));back=a+k*p;y-=RISE
low=y
levels.append((back,TOE,low+TOELIFT))
def concrete(near):
    m=Model('Stair'+('' if near else ' far'));rnd=random.Random(310);c=.008
    for j,(a,b,h) in enumerate(levels):
        down=levels[j+1][2] if j+1<len(levels) else low-.3
        # Each node is a place across the step with the depth of paint left on
        # the riser and on the tread. Flakes have short steep ends, and feet wear
        # more of them along the two walking lines.
        nodes=[(-HALF,.055,.051),(HALF,.055,.051)]
        if near:
            flakes=[];n=rnd.randint(9,14)
            for _ in range(60):
                v=rnd.uniform(-HALF+.1,HALF-.1);w=rnd.uniform(.02,.13)
                busy=max(math.exp(-((v+.5)/.8)**2),.8*math.exp(-((v-2)/.3)**2))
                if rnd.random()>.3+.7*busy or any(abs(v-q)<(w+r)/2+.03 for q,r,_,_ in flakes):continue
                on=rnd.random()
                flakes.append((v,w,rnd.uniform(.008,.05) if on<.75 else .06,rnd.uniform(.01,.045) if on>.45 else .053))
                if len(flakes)==n:break
            def rest(v):return (v,.06+rnd.uniform(-.004,.004),.053+rnd.uniform(-.003,.003))
            nodes=[rest(-HALF),rest(HALF)]
            for v,w,p,q in flakes:nodes+=[rest(v-w/2),(v-w*.36,p,q),(v+w*.33,p+rnd.uniform(-.004,.006),q+rnd.uniform(-.004,.006)),rest(v+w/2)]
            for i in range(1,12):
                v=-HALF+2*HALF*i/12
                if all(abs(v-q)>r/2+.05 for q,r,_,_ in flakes):nodes.append(rest(v))
            nodes.sort()
        vs=[n[0] for n in nodes];front=[n[1] for n in nodes];deep=[n[2] for n in nodes];N=len(vs)-1
        tone=rnd.uniform(.94,1.05);f=rnd.uniform(0,3)
        scuff=[rnd.uniform(.72,1) if near else .95 for _ in vs]
        paint=[tuple(p*k+w*(1-k) for p,w in zip(mul(yellow,rnd.uniform(.9,1.05)),worn)) for k in scuff]
        for i in range(N):
            s,t=vs[i],vs[i+1]
            rows=[(a,h,mul(tread,.66),a),(min(a+.05,b-.1),h,tread,a+.05)] if near else [(a,h,mul(tread,.95),a)]
            for (u0,y0,k0,_),(u1,y1,k1,_) in zip(rows,rows[1:]):
                m.face([(u0,h,s),(u1,h,s),(u1,h,t),(u0,h,t)],(0,1,0),CONCRETE,[mul(k0,tone),mul(k1,tone),mul(k1,tone),mul(k0,tone)],[(s,u0),(s,u1),(t,u1),(t,u0)])
            u=rows[-1][0];e=b-c;A,B=e-deep[i],e-deep[i+1];k=mul(rows[-1][2],tone)
            m.face([(u,h,s),(A,h,s),(B,h,t),(u,h,t)],(0,1,0),CONCRETE,k,[(s,u),(s,A),(t,B),(t,u)])
            q=[paint[i],paint[i],paint[i+1],paint[i+1]]
            m.face([(A,h,s),(e,h,s),(e,h,t),(B,h,t)],(0,1,0),PAINT,q,[(s,A),(s,e),(t,e),(t,B)])
            m.face([(e,h,s),(b,h-c,s),(b,h-c,t),(e,h,t)],(1,1,0),PAINT,[mul(z,1.06) for z in q],[(s,0),(s,c),(t,c),(t,0)])
            C,D=max(h-c-front[i],down),max(h-c-front[i+1],down)
            m.face([(b,h-c,s),(b,C,s),(b,D,t),(b,h-c,t)],(1,0,0),PAINT,[mul(z,.92) for z in q],[(s,h),(s,C),(t,D),(t,h)])
            g=mul(riser,tone)
            m.face([(b,C,s),(b,down,s),(b,down,t),(b,D,t)],(1,0,0),CONCRETE,[g,mul(g,.7),mul(g,.7),g],[(s,C+f),(s,down+f),(t,down+f),(t,D+f)])
    # Smooth cheeks run flush with the nosings and stop a riser above each landing.
    for side in (-1,1):
        x,w=side*HALF,side*(HALF+CHEEK)
        def strip(a,b,h,k,face):
            """Top, both flanks and, below a flight, the square end."""
            m.face([(a,h,x),(b,k,x),(b,k,w),(a,h,w)],(0,1,0),CONCRETE,tread if h==k else cheek,[(x,a),(x,b),(w,b),(w,a)])
            for v,drop,n in ((w,.75,side),(x,.22,-side)):
                m.face([(a,h,v),(b,k,v),(b,k-drop,v),(a,h-drop,v)],(0,0,n),CONCRETE,[mul(cheek,.86)]*2+[mul(cheek,.6)]*2,[(a,h),(b,k),(b,k-drop),(a,h-drop)])
            if face:m.face([(b,k,x),(b,k,w),(b,k-face,w),(b,k-face,x)],(1,0,0),CONCRETE,mul(cheek,.8),[(x,k),(w,k),(w,k-face),(x,k-face)])
        back,h=HEAD,0
        for a,b,n in FLIGHTS:
            strip(back,a,h,h,0);strip(a,b,h+.006,h-RISE*(n-1)+.006,RISE+.02)
            back=b;h-=RISE*n
        strip(back,TOE,h+TOELIFT,h+TOELIFT,.3)
    # Upstream edge of the top slab, mostly under the paving
    m.face([(HEAD,0,-HALF-CHEEK),(HEAD,0,HALF+CHEEK),(HEAD,-.2,HALF+CHEEK),(HEAD,-.2,-HALF-CHEEK)],(-1,0,0),CONCRETE,cheek,[(0,0),(5.5,0),(5.5,.2),(0,.2)])
    m.finish()
# Slope and level returns of the handrail, as heights of the walking line
line=[(RAILU[0],0)];h=0
for a,b,n in FLIGHTS:
    p=(b-a)/(n-1);line.append((a,h));h-=RISE*n;line.append((min(b+p,RAILU[1]),h if b+p<=RAILU[1] else h+RISE*(b+p-RAILU[1])/p))
def at(u):
    for (a,h),(b,k) in zip(line,line[1:]):
        if u<=b+1e-9:return h+(k-h)*(u-a)/(b-a)
    return line[-1][1]
def floor(u):
    for a,b,h in levels:
        if a-1e-9<=u<=b:return h
def rails(near):
    m=Model('Rail'+('' if near else ' far'))
    for v in RAILS:
        def bar(hi,w,t,c,cap):
            for (a,h),(b,k) in zip(line,line[1:]):
                A,B=h+hi,k+hi;g,i=v-w/2,v+w/2
                m.face([(a,A,g),(b,B,g),(b,B,i),(a,A,i)],(0,1,0),STEEL,cap,[(a,0),(b,0),(b,w),(a,w)])
                m.face([(a,A-t,g),(b,B-t,g),(b,B-t,i),(a,A-t,i)],(0,-1,0),STEEL,c,[(a,0),(b,0),(b,w),(a,w)])
                for q,n in ((g,-1),(i,1)):m.face([(a,A,q),(b,B,q),(b,B-t,q),(a,A-t,q)],(0,0,n),STEEL,c,[(a,0),(b,0),(b,t),(a,t)])
            for (a,h),n in ((line[0],-1),(line[-1],1)):
                m.face([(a,h+hi,v-w/2),(a,h+hi,v+w/2),(a,h+hi-t,v+w/2),(a,h+hi-t,v-w/2)],(n,0,0),STEEL,c,[(0,0),(w,0),(w,t),(0,t)])
        bar(TALL,.05,.028,dark,top);bar(.125,.03,.03,dark,dark)
        for u in POSTS:
            f=floor(u);hi=at(u)+TALL-.02
            m.box(u,(f+hi)/2,v,.045,hi-f,.045,STEEL,dark,'uUvV')
            if near:
                m.box(u,f+.005,v,.11,.01,.11,STEEL,mul(dark,1.6))
                for s in (-1,1):
                    for t in (-1,1):m.box(u+s*.04,f+.015,v+t*.04,.016,.012,.016,STEEL,bolt)
        n=round((RAILU[1]-RAILU[0])/.13);gap=(RAILU[1]-RAILU[0])/n
        for i in range(1,n):
            u=RAILU[0]+gap*i
            if any(abs(u-p)<.045 for p in POSTS):continue
            a,b=at(u)+.11,at(u)+TALL-.014;m.box(u,(a+b)/2,v,.016,b-a,.016,STEEL,dark,'uUvV' if near else 'UvV')
    m.finish()
for near in (True,False):concrete(near);rails(near)
bpy.ops.export_scene.gltf(filepath=out,export_format='GLB',export_yup=True,export_animations=False,export_normals=True,
    export_vertex_color='NAME',export_vertex_color_name='Color',export_all_vertex_colors=False,export_active_vertex_color_when_no_material=True,export_tangents=False)
