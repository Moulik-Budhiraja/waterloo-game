# Concrete patio column with an outlet box on top, outside Pho Anh Vu.
# Coordinates are the game's: x right, y up, z out of the latched face, in
# metres. The origin is the centre of the base on the finished paving.
#   blender --background --factory-startup --python-exit-code 1 --python tools/patio-post.py -- OUT.glb
# Sizes are estimates from photographs and city aerials.
# See tools/world/findings/sector-1_-1-model/README.md.
import bpy,bmesh,sys,random,math as m
from mathutils import Vector
out=sys.argv[sys.argv.index('--')+1] if '--' in sys.argv else 'public/assets/patio-post.glb'
bpy.ops.wm.read_factory_settings(use_empty=True)
R=.18;H=1.46;BED=.03 # the base runs on below the paving so no gap shows
rnd=random.Random(170)
def linear(h):
    c=[(h>>s&255)/255 for s in(16,8,0)]
    return tuple(v/12.92 if v<.04045 else((v+.055)/1.055)**2.4 for v in c)+(1,)
paint,pit,worn,chip=map(linear,(0x3b3b3d,0x1a1a1b,0x4a494b,0x8d8b86))
scuff=tuple(.65*p+.35*q for p,q in zip(worn,chip))
resin,shade,latch,residue=map(linear,(0xc3c8cb,0xa3a9ad,0x9aa1a6,0x8fb3a6))
mats={}
def mat(name,rgb,rough):
    a=bpy.data.materials.new(name);a.use_nodes=True
    n=a.node_tree;b=n.nodes['Principled BSDF'];b.inputs['Roughness'].default_value=rough
    v=n.nodes.new('ShaderNodeVertexColor');v.layer_name='Color';n.links.new(v.outputs['Color'],b.inputs['Base Color'])
    mats[name]=a
mat('Painted concrete',paint,.85);mat('Outlet box',resin,.5)
report={}
class Part:
    def __init__(s,name,material):
        s.name,s.material=name,material;s.b=bmesh.new()
        s.col=s.b.verts.layers.float_color.new('Color')
    def v(s,p,c):
        q=s.b.verts.new((p[0],-p[2],p[1]));q[s.col]=c;return q
    def face(s,vs,smooth=False):
        vs=list(dict.fromkeys(vs))
        if len(vs)<3:return
        f=s.b.faces.new(vs);f.smooth=smooth;return f
    def box(s,x,y,z,w,h,d,c,top=(1,1),bevel=0,under=None):
        # top scales the upper face, for moulded draft.
        q=[s.v((x+i*w/2*(top[0] if t else 1),y+t*h,z+j*d/2*(top[1] if t else 1)),c if t else(under or c)) for t in(0,1) for i,j in((-1,1),(1,1),(1,-1),(-1,-1))]
        fs=[s.face(q[4:]),s.face(q[3::-1])]+[s.face([q[i],q[(i+1)%4],q[(i+1)%4+4],q[i+4]]) for i in range(4)]
        if bevel:
            es=list({e for f in fs for e in f.edges})
            bmesh.ops.bevel(s.b,geom=es,offset=bevel,segments=1,affect='EDGES',profile=.6)
    def finish(s,origin=(0,0,0)):
        b=s.b
        # Open pits in the column are wound by hand.
        if s.name!='Column':bmesh.ops.recalc_face_normals(b,faces=b.faces[:])
        bmesh.ops.triangulate(b,faces=b.faces[:])
        uv=b.loops.layers.uv.new('Metres')
        for f in b.faces:
            n=f.normal;c=f.calc_center_median();a0=m.atan2(c.y,c.x)
            for l in f.loops:
                p=l.vert.co
                if abs(n.z)>.8:l[uv].uv=(p.x,p.y)
                elif s.name.startswith('Column'):
                    a=m.atan2(p.y,p.x);a+=m.tau*round((a0-a)/m.tau);l[uv].uv=(a*R,p.z)
                else:l[uv].uv=((p.x if abs(n.y)>abs(n.x) else p.y),p.z)
        o0=Vector((origin[0],-origin[2],origin[1]))
        for v in b.verts:v.co-=o0
        me=bpy.data.meshes.new(s.name);b.to_mesh(me);b.free();me.materials.append(mats[s.material])
        o=bpy.data.objects.new(s.name,me);o.location=o0;bpy.context.collection.objects.link(o)
        report[s.name]=len(me.polygons)

def column(far):
    s=Part('Column'+('Far' if far else ''),'Painted concrete')
    n=14 if far else 32
    if far:
        rings=[[s.v((R*m.cos(i*m.tau/n),y,R*m.sin(i*m.tau/n)),paint) for i in range(n)] for y in(-BED,H)]
        for i in range(n):s.face([rings[0][i],rings[1][i],rings[1][(i+1)%n],rings[0][(i+1)%n]],True)
        s.face(rings[1][::-1]);s.finish();return
    # The spiral cardboard form leaves one fine ridge winding up the concrete.
    # The mesh winds with it, so each ridge stays one unbroken line.
    pitch=.205;edge=H-.012;profile=((-.011,0),(0,.0021),(.011,0))
    strands=[]
    turns=range(-1,int(H/pitch)+2)
    for i in range(n+1):
        a=i*m.tau/n;row=[]
        for t in turns:
            for dy,dr in profile:
                y=(t+i/n)*pitch+dy;k=min(edge,max(-BED,y))
                row.append((k,R+(dr if k==y else 0)))
        strands.append(row)
    cache={}
    def at(i,j):
        y,r=strands[i][j];i%=n;key=(i,round(y,5))
        if key not in cache:
            a=i*m.tau/n
            c=tuple(p+(q-p)*max(0,.16*m.sin(a*3+y*5)+.1) for p,q in zip(paint,worn))
            cache[key]=s.v((r*m.cos(a),y,r*m.sin(a)),c)
        return cache[key]
    for i in range(n):
        for j in range(len(strands[0])-1):s.face([at(i,j),at(i,j+1),at(i+1,j+1),at(i+1,j)],True)
    # Worn arris and a hand-trowelled top
    def ring(r,y,c,rough=0):
        o=[]
        for i in range(n):
            a=i*m.tau/n;q=r-rough*rnd.random();o.append(s.v((q*m.cos(a),y-rough*.5*rnd.random(),q*m.sin(a)),scuff if rough and rnd.random()<.06 else c))
        return o
    rim=[at(i,len(strands[0])-1) for i in range(n)]
    rings=[rim,ring(R-.007,H-.002,worn,.004),ring(R-.028,H,paint,.002),ring(.11,H+.0005,paint)]
    for p,q in zip(rings,rings[1:]):
        for i in range(n):s.face([p[i],q[i],q[(i+1)%n],p[(i+1)%n]],True)
    s.face(rings[-1][::-1])
    # Air holes in the cast face, cut into the surface
    bmesh.ops.recalc_face_normals(s.b,faces=s.b.faces[:]);s.b.normal_update()
    sides=[f for f in s.b.faces if len(f.verts)==4 and abs(f.normal.z)<.1 and .05<f.calc_center_median().z<H-.06 and max(v.co.z for v in f.verts)-min(v.co.z for v in f.verts)>.1]
    for f in rnd.sample(sides,18):
        c=f.calc_center_median();nrm=f.normal.copy();c.z+=rnd.uniform(-.06,.06);t=Vector((-nrm.y,nrm.x,0)).normalized();r=rnd.uniform(.0028,.006);e=rnd.uniform(.7,1.3)
        def put(u,v,col,back=0):
            q=s.b.verts.new(c+t*u+Vector((0,0,v))-nrm*back);q[s.col]=col;return q
        tone=tuple(f.verts[0][s.col]);turn=lambda p:m.atan2((p.co-c).z,(p.co-c).dot(t))
        outer=sorted(f.verts,key=turn);s.b.faces.remove(f)
        # A small square keeps the cut away from the long edges of the face.
        g=.0095;sq=[put(u*g,v*g,tone) for u,v in((-1,-1),(1,-1),(1,1),(-1,1))]
        hole=[(r*e*m.cos((k-3.5)*m.tau/8),r*m.sin((k-3.5)*m.tau/8)) for k in range(8)]
        lip=[put(*q,tone) for q in hole];cut=[put(*q,pit) for q in hole];deep=put(0,0,pit,r*.75)
        for k in range(4):
            j=(k+1)%4
            s.b.faces.new((outer[k],outer[j],sq[j],sq[k])).smooth=True
            # Lip corners at -157, -112, -67 degrees and so on, two to a corner
            s.b.faces.new((sq[k],lip[2*k+1],lip[2*k])).smooth=True
            s.b.faces.new((sq[k],sq[j],lip[(2*k+2)%8],lip[2*k+1])).smooth=True
        for k in range(8):s.b.faces.new((cut[k],cut[(k+1)%8],deep))
    s.finish()
# Outlet box. Pale resin with moulded draft, two draw latches on the front and
# feet at the corners. The lid hinges along the back.
W,D=.15,.13;base=H-.002;split=H+.082;top=H+.112
def outlet():
    s=Part('Outlet','Outlet box')
    s.box(0,base,0,W-.016,split-base,D-.014,resin,(1.1,1.1),.003,shade)
    for i in(-1,1):
        for j in(-1,1):s.box(i*(W/2-.004),base,j*(D/2-.02),.018,.009,.02,shade,(1,1),.002)
        s.box(i*.044,split-.034,D/2+.003,.026,.03,.012,resin,(1,1),.002)
        s.box(i*.044,split-.05,D/2-.001,.02,.018,.008,shade)
    # Sealant left around the base by an earlier fitting
    n=18;inner=[];edge=[]
    for i in range(n):
        a=i*m.tau/n;front=m.sin(a)>-.1;q=1+rnd.uniform(-.06,.24)*(1 if front else .2);tone=residue if front else paint
        for o,r,y in((inner,.9,H+.003),(edge,1,H-.001)):o.append(s.v((.088*q*r*m.cos(a),y,.084*q*r*m.sin(a)),tone))
    for i in range(n):s.face([edge[i],inner[i],inner[(i+1)%n],edge[(i+1)%n]])
    s.face(inner[::-1])
    s.finish()
def lid():
    s=Part('Lid','Outlet box')
    s.box(0,split+.002,0,W+.006,.013,D+.006,resin,(1,1),.0025,shade)
    s.box(0,split+.014,0,W-.002,top-split-.014,D-.002,resin,(.93,.9),.003)
    for i in(-1,1):
        s.box(i*.044,split-.006,D/2+.009,.034,.016,.009,latch,(.94,1),.002)
        s.box(i*.044,split-.004,-D/2-.004,.03,.014,.01,shade,(1,1),.002)
    s.finish((0,split,-D/2-.004))
def distant():
    s=Part('OutletFar','Outlet box');s.box(0,H,0,W-.01,split-H,D-.01,resin,(1.06,1.06),0,shade);s.box(0,split,0,W+.006,top-split,D+.006,resin,(.95,.93));s.finish()
column(False);outlet();lid();column(True);distant()
bpy.ops.export_scene.gltf(filepath=out,export_format='GLB',export_yup=True,export_animations=False,export_normals=True,export_vertex_color='NAME',export_vertex_color_name='Color',export_all_vertex_colors=False,export_active_vertex_color_when_no_material=True,export_tangents=False)
print('TRIANGLES',report)
