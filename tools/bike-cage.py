"""Timber bicycle enclosure between Environment 3 and Modern Languages.

blender --background --factory-startup --python-exit-code 1 --python tools/bike-cage.py -- [OUT.glb]
Metres. x along the gate wall, y up from the slab, z out through the gate,
origin at the middle of the slab. Cage_near, Cage_far and Gate are separate.
Proportions: tools/world/findings/sector--1_1-model/README.md.
"""
import bpy,bmesh,math,sys
from pathlib import Path
out=sys.argv[sys.argv.index('--')+1] if '--' in sys.argv else str(Path(__file__).resolve().parents[1]/'public/assets/bike-cage.glb')
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.context.scene.unit_settings.system='METRIC'
def mat(name,rgb,metal,rough):
    m=bpy.data.materials.new(name);m.use_nodes=True
    b=m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value=(*rgb,1);b.inputs['Metallic'].default_value=metal;b.inputs['Roughness'].default_value=rough
    return m
# Finish names are mapped onto the game's own surfaces in src/bike-cage.ts.
finishes=[mat('Timber',(.3,.19,.12),0,.85),mat('Galvanized',(.45,.47,.48),.7,.45),mat('Concrete',(.55,.53,.49),0,.9),mat('Painted',(.1,.12,.14),.1,.6)]
TIMBER,ZINC,SLAB,PAINT=range(4)
# Linear colours. Slats have greyed, sheltered beams keep their red brown.
slat=(.42,.325,.23);grey=(.34,.29,.235);beam=(.32,.175,.095);post=(.36,.24,.15);zinc=(.42,.45,.47);sheet=(.045,.06,.068);concrete=(.5,.485,.45)

W,D=3.35,4.14            # faces of the timber walls
SLAB_W,SLAB_D=3.55,4.34
TIP=4.84                 # rafter ends, the mapped outline
FALL=.072                # roof drops this much per metre away from the gate
GATE,GATE_H=.64,2.1      # post faces and head of the gate
PITCH,FACE,THICK=.15,.045,.022
under=lambda z:3.0-FALL*(D-z)    # underside of the cross beams
BEAM,RAFTER=.2,.185
ang=math.atan(FALL)

class Model:
    def __init__(self,name):
        self.name=name;self.bm=bmesh.new()
        self.uv=self.bm.loops.layers.uv.new('UVMap')
        self.col=self.bm.verts.layers.float_color.new('Color')
    def hull(self,pts,faces,c,m):
        vs=[]
        for x,y,z in pts:
            v=self.bm.verts.new((x,-z,y));v[self.col]=(*c,1);vs.append(v)
        new=[self.bm.faces.new([vs[i] for i in f]) for f in faces]
        for f in new:f.material_index=m
        return new
    def box(self,x0,x1,y0,y1,z0,z1,c,m=TIMBER,fold=0,slope=0,skip=''):
        """slope raises y by that much per metre of z."""
        pts=[(x,y+slope*z,z) for x in (x0,x1) for y in (y0,y1) for z in (z0,z1)]
        sides={'l':(0,1,3,2),'r':(4,6,7,5),'d':(0,4,5,1),'u':(2,3,7,6),'b':(0,2,6,4),'f':(1,5,7,3)}
        new=self.hull(pts,[f for k,f in sides.items() if k not in skip],c,m)
        if fold:
            e=list({q for f in new for q in f.edges if len(q.link_faces)==2})
            for f in bmesh.ops.bevel(self.bm,geom=e,offset=fold,segments=1,affect='EDGES',profile=.5)['faces']:f.material_index=m
    def bar(self,a,b,w,t,c,m):
        """Flat bar from a to b in a plane of constant z."""
        dx,dy=b[0]-a[0],b[1]-a[1];l=math.hypot(dx,dy);u,v=-dy/l*w/2,dx/l*w/2;z=a[2]
        pts=[(p[0]+s*u,p[1]+s*v,z+q*t/2) for p in (a,b) for s in (-1,1) for q in (-1,1)]
        self.hull(pts,[(0,1,3,2),(4,6,7,5),(0,4,5,1),(2,3,7,6),(0,2,6,4),(1,5,7,3)],c,m)
    def rafter(self,x,c,t,detail):
        """Both ends taper up to a point, as in the opening photograph."""
        y=under(0)+BEAM;s=FALL;e=.62
        prof=[(-TIP,RAFTER*.72),(-TIP+e*.35,RAFTER*.3),(-TIP+e,0),(TIP-e,0),(TIP-e*.35,RAFTER*.3),(TIP,RAFTER*.72),(TIP,RAFTER),(-TIP,RAFTER)]
        if not detail:prof=[prof[0],prof[2],prof[3],prof[5],prof[6],prof[7]]
        n=len(prof)
        pts=[(x+q*t/2,y+h+s*z,z) for q in (-1,1) for z,h in prof]
        self.hull(pts,[tuple(range(n)),tuple(range(2*n-1,n-1,-1))]+[(i,i+n,(i+1)%n+n,(i+1)%n) for i in range(n)],c,TIMBER)
    def finish(self):
        b=self.bm;b.normal_update()
        bmesh.ops.recalc_face_normals(b,faces=b.faces[:])
        for f in b.faces:
            f.smooth=False
            n=[abs(q) for q in f.normal]
            i,j=(0,1) if n[2]==max(n) else (0,2) if n[1]==max(n) else (1,2)
            for l in f.loops:l[self.uv].uv=(l.vert.co[i],l.vert.co[j])
        me=bpy.data.meshes.new(self.name);b.to_mesh(me);b.free()
        for q in finishes:me.materials.append(q)
        o=bpy.data.objects.new(self.name,me);bpy.context.collection.objects.link(o)
        me.calc_loop_triangles()
        print('CAGE',self.name,len(me.loop_triangles),'triangles',[round(v,3) for v in o.dimensions])
def shade(c,seed,k=.16):
    r=math.sin(seed*127.1+31.7)*43758.5453;r-=math.floor(r)
    return tuple(q*(1+k*(2*r-1)) for q in c)

bays=[-D+i*2*D/3 for i in range(4)]
# Slats stop on the posts and lap past each other on a stud in mid bay. The
# two halves of a bay are half a pitch apart.
def wall(m,at,spans,detail):
    """at(u,y0,y1,half,n0,n1,colour) places a board. n is measured inwards."""
    for k,(a,b,low,phase,top) in enumerate(spans):
        y=low+.07+phase*PITCH;n=0
        while True:
            h=min(top(a),top(b))-.03
            if y+FACE>h:break
            at(a,b,y,y+FACE,0,THICK,shade(slat if (k+n)%4 else grey,k*31+n))
            y+=PITCH;n+=1
def build(name,detail):
    m=Model(name)
    m.box(-SLAB_W,SLAB_W,-.4,0,-SLAB_D,SLAB_D,concrete,SLAB,.012 if detail else 0,skip='' if detail else 'd')
    lap=.1
    # The gate wall at +z and the plain wall at -z
    for s in (1,-1):
        z=s*D;top=lambda u:under(z)
        def at(a,b,y0,y1,n0,n1,c,s=s,z=z):
            m.box(a,b,y0,y1,*sorted((z-s*n0,z-s*n1)),c,skip='' if detail else 'lr')
        stud=(GATE+W)/2
        if s>0:spans=[(-W,-stud+lap,0,0,top),(-stud-lap,-GATE-.0,0,.5,top),(-GATE,GATE,GATE_H+.03,0,top),(GATE,stud+lap,0,.5,top),(stud-lap,W,0,0,top)]
        else:spans=[(-W,-stud+lap,0,0,top),(-stud-lap,lap,0,.5,top),(-lap,stud+lap,0,0,top),(stud-lap,W,0,.5,top)]
        wall(m,at,spans,detail)
        for u in ((-stud,stud) if s>0 else (-stud,0,stud)):
            m.box(u-.045,u+.045,0,under(z)+.01,*sorted((z-s*THICK,z-s*(THICK+.09))),post)
    for s in (1,-1):
        x=s*W
        def at(a,b,y0,y1,n0,n1,c,s=s,x=x):
            m.box(*sorted((x-s*n0,x-s*n1)),y0,y1,a,b,c,skip='' if detail else 'bf')
        spans=[]
        for i in range(3):
            a,b=bays[i],bays[i+1];mid=(a+b)/2
            spans+=[(a+(THICK if i==0 else 0),mid+lap,0,0,under),(mid-lap,b-(THICK if i==2 else 0),0,.5,under)]
            m.box(*sorted((x-s*THICK,x-s*(THICK+.09))),0,under(mid)+BEAM,mid-.045,mid+.045,post)
        wall(m,at,spans,detail)
    # Posts stand just inside the slats on galvanised shoes.
    for z in bays:
        q=max(-D+THICK+.07,min(D-THICK-.07,z))
        xs=[-W+THICK+.07,W-THICK-.07]+([-GATE-.07,GATE+.07] if z==bays[-1] else [])
        for x in xs:
            m.box(x-.07,x+.07,.05,under(q)+.01,q-.07,q+.07,shade(post,x+z),TIMBER,.006 if detail else 0)
            m.box(x-.085,x+.085,0,.09,q-.085,q+.085,zinc,ZINC)
        # A pair of boards either side of the posts carries the rafters.
        m.box(-SLAB_W+.02,SLAB_W-.02,under(q),under(q)+BEAM,q-.075,q+.075,shade(beam,z,.1),TIMBER,.006 if detail else 0)
        for s in (-1,1):m.box(*sorted((s*(SLAB_W-.025),s*SLAB_W)),under(q)-.004,under(q)+BEAM+.004,q-.08,q+.08,zinc,ZINC)
    for i in range(13):
        x=-3.39+i*6.78/12
        m.rafter(x,shade(grey if i in (0,12) else beam,i+3,.12),.045,detail)
    # Battens over the rafters, then four lapped courses of dark sheet.
    y=under(0)+BEAM+RAFTER;R=4.26
    n=15
    if detail:
        for i in range(n):
            z=-R+.06+i*(2*R-.12)/(n-1)
            m.box(-SLAB_W+.01,SLAB_W-.01,y,y+.04,z-.045,z+.045,shade(grey,i),TIMBER,0,FALL)
    for i in range(4):
        a=-R+i*2*R/4;b=a+2*R/4+(.12 if i<3 else 0)
        h=y+.04+(0 if i%2 else .012)
        if detail:
            # Corrugated sheet. Ridges run down the slope.
            k=88;pts=[]
            for j in range(k+1):
                x=-SLAB_W+j*2*SLAB_W/k;r=.018*(j%2)
                for z in (a,b):
                    for t in (0,.006):pts.append((x,h+r+t+FALL*z,z))
            faces=[]
            for j in range(k):
                p=4*j;q=p+4
                faces+=[(p+1,p+3,q+3,q+1),(p,q,q+2,p+2),(p,p+1,q+1,q),(p+2,q+2,q+3,p+3)]
            faces+=[(0,2,3,1),(4*k,4*k+1,4*k+3,4*k+2)]
            m.hull(pts,faces,shade(sheet,i,.05),PAINT)
        else:m.box(-SLAB_W,SLAB_W,h-.03,h+.018,a,b,shade(sheet,i,.05),PAINT,0,FALL)
    # Fixed steel frame for the gate, fastened between its two posts
    for s in (-1,1):m.box(*sorted((s*(GATE-.05),s*GATE)),0,GATE_H+.03,D-.1,D-.04,zinc,ZINC)
    m.box(-GATE,GATE,GATE_H-.02,GATE_H+.03,D-.1,D-.04,zinc,ZINC)
    if detail:
        # Bolts through the gate wall beam, two over each post
        for x in (-W+.09,-GATE-.07,GATE+.07,W-.09):
            for h in (.055,.145):m.box(x-.012,x+.012,under(D)+h-.012,under(D)+h+.012,D-.02,D-.006,zinc,ZINC)
    m.finish()

def gate():
    """Leaf on its own hinge line at the west jamb, closed along +x."""
    m=Model('Gate');w=2*GATE-.11;t=.042
    for x in (0,w-t):m.box(x,x+t,.06,GATE_H-.035,-t/2,t/2,zinc,ZINC,.004)
    for y in (.06,GATE_H-.035-t):m.box(t,w-t,y,y+t,-t/2,t/2,zinc,ZINC)
    box=(w-.31,.83,w-.02,1.12)
    m.bar((t,GATE_H-.1,0),(w-.2,box[3]-.02,0),.04,.03,zinc,ZINC)
    m.bar((w-.2,box[1]+.02,0),(t,.12,0),.04,.03,zinc,ZINC)
    # Lock plate with its reader, and the notice above it without its print
    m.box(box[0],box[2],box[1],box[3],-.03,.034,(.36,.39,.41),ZINC,.004)
    m.box(w-.09,w-.035,.97,1.09,.034,.056,(.02,.022,.025),PAINT,.003)
    m.box(w-.3,w-.09,1.32,1.72,.021,.026,(.74,.74,.71),PAINT)
    m.box(w-.275,w-.115,1.62,1.69,.026,.0275,(.05,.13,.2),PAINT)
    m.box(w-.12,w-.1,.88,1.02,.034,.075,zinc,ZINC,.004)
    for y in (.32,1.75):m.box(-.04,.02,y,y+.09,-.03,.03,(.3,.32,.33),ZINC)
    m.finish()
build('Cage_near',True);build('Cage_far',False);gate()
bpy.ops.export_scene.gltf(filepath=out,export_format='GLB',export_yup=True,export_animations=False,export_normals=True,
    export_vertex_color='NAME',export_vertex_color_name='Color',export_all_vertex_colors=False,export_active_vertex_color_when_no_material=True,export_tangents=False)
