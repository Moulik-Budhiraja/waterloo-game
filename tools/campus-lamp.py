# Pedestrian lights on the main campus. Run from the repo root with
#   blender --background --factory-startup --python-exit-code 1 --python tools/campus-lamp.py
# Sizes come from three photographs. See tools/world/findings/model-campus-lamp.
import bpy,bmesh,math
from pathlib import Path
from mathutils import Vector
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.context.scene.unit_settings.system='METRIC'
tau=math.tau
def mat(name,rgb,metal,rough):
    m=bpy.data.materials.new(name)
    m.use_nodes=True
    b=m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value=(*rgb,1)
    b.inputs['Metallic'].default_value=metal
    b.inputs['Roughness'].default_value=rough
    return m
# The game maps each finish by name onto its own surface shader.
finishes=[mat('Powder coat',(.021,.020,.019),.2,.44),mat('Cast concrete',(.6,.57,.5),0,.9),
    mat('Lens',(.9,.87,.78),0,.3),mat('Painted metal',(.62,.63,.6),.1,.5),mat('Reflector',(.62,.6,.52),0,.6)]
COAT,STONE,LENS,PAINT,GLOW=range(5)
class Model:
    def __init__(self,name):
        self.name=name
        self.bm=bmesh.new()
        self.uv=self.bm.loops.layers.uv.new('UVMap')
        self.col=self.bm.verts.layers.float_color.new('Color')
        self.dx=self.dy=0
    def vert(self,x,y,z,c):
        # Game axes are x east, y up, z south.
        v=self.bm.verts.new((x+self.dx,-z,y+self.dy))
        v[self.col]=(*c,1)
        return v
    def face(self,vs,uvs,m):
        f=self.bm.faces.new(vs)
        f.material_index=m;f.smooth=True
        for l,p in zip(f.loops,uvs):l[self.uv].uv=p
    def lathe(self,profile,n,m,c,cap=False):
        """Revolve (radius, height[, shade]) pairs listed bottom to top on an outside face."""
        rings=[]
        for p in profile:
            r,y=p[:2];k=p[2] if len(p)>2 else 1
            rings.append([self.vert(r*math.cos(tau*i/n),y,r*math.sin(tau*i/n),[v*k for v in c]) for i in range(n)])
        run=0
        for j in range(len(rings)-1):
            a,b=profile[j],profile[j+1]
            step=math.hypot(a[0]-b[0],a[1]-b[1])
            w=max(a[0],b[0])*tau/n
            for i in range(n):
                k=(i+1)%n
                self.face([rings[j][k],rings[j][i],rings[j+1][i],rings[j+1][k]],
                    [((i+1)*w,run),(i*w,run),(i*w,run+step),((i+1)*w,run+step)],m)
            run+=step
        if cap:
            r=profile[-1][0]
            self.face(rings[-1][::-1],[(r*math.cos(tau*i/n),r*math.sin(tau*i/n)) for i in range(n)][::-1],m)
    def tube(self,a,b,r,end,n,m,c):
        a,b=Vector(a),Vector(b);axis=(b-a).normalized()
        e=Vector((0,1,0)).cross(axis).normalized();f=axis.cross(e)
        rows=[[self.vert(*(p+q*(e*math.cos(tau*i/n)+f*math.sin(tau*i/n))),c) for i in range(n)] for p,q in ((a,r),(b,end))]
        L=(b-a).length
        for i in range(n):
            k=(i+1)%n;w=tau*r/n
            self.face([rows[0][k],rows[0][i],rows[1][i],rows[1][k]][::-1],[(i*w+w,0),(i*w,0),(i*w,L),(i*w+w,L)][::-1],m)
    def box(self,x,y,z,w,h,d,m,c,low=1,bottom=False,taper=1):
        p=[(-1,-1),(1,-1),(1,1),(-1,1)]
        lo=[self.vert(x+w*u/2,y-h/2,z+d*v/2,[q*low for q in c]) for u,v in p]
        hi=[self.vert(x+w*u/2*taper,y+h/2,z+d*v/2*taper,c) for u,v in p]
        for i in range(4):
            k=(i+1)%4;s=d if i%2 else w
            self.face([lo[k],lo[i],hi[i],hi[k]],[(s,0),(0,0),(0,h),(s,h)],m)
        self.face(hi[::-1],[(0,d),(w,d),(w,0),(0,0)],m)
        if bottom:self.face(lo,[(0,0),(w,0),(w,d),(0,d)],m)
    def finish(self):
        me=bpy.data.meshes.new(self.name)
        self.bm.to_mesh(me);self.bm.free()
        o=bpy.data.objects.new(self.name,me)
        bpy.context.collection.objects.link(o)
        for q in finishes:me.materials.append(q)
        bpy.context.view_layer.objects.active=o;o.select_set(True)
        e=o.modifiers.new('Crisp folds','EDGE_SPLIT');e.split_angle=math.radians(37)
        bpy.ops.object.modifier_apply(modifier=e.name)
        o.select_set(False)
        me.calc_loop_triangles()
        print('LAMP',self.name,len(me.loop_triangles),'triangles',[round(v,3) for v in o.dimensions])
coat=(.021,.0195,.0185);dust=(.041,.038,.034);cement=(.604,.561,.478);lens=(.94,.9,.79);inner=(.47,.46,.42)
pale=(.57,.585,.565)
def pier(m,near):
    # 24 inch round form. The lip and the mid-height form joint show in the photo.
    # Splash and mower staining fade over the first hand's width of height.
    n=28 if near else 10
    rows=[(.298,-.25,.5),(.298,.0,.56),(.3,.055,.76),(.3,.078,.86),(.291,.083,.55),(.291,.094,.58),
        (.3,.099,.9),(.3,.213,.98),(.284,.226,1.04),(.28,.246,1.02),(.268,.26,1.06)]
    m.lathe(rows if near else [rows[0],rows[2],rows[7],rows[-1]],n,STONE,cement,True)
    m.box(0,.322,0,.292,.126,.292,COAT,dust if near else coat,.78)
    if near:
        for s in (-1,1):
            for q in (-1,1):m.tube((s*.146,.318,q*.083),(s*.1515,.318,q*.083),.0085,.0085,6,COAT,dust)
def pole(m,near,top):
    n=18 if near else 7
    m.lathe([(.0585,.375,1.6),(.0575,.47,1.1),(.0575,1.1),(.0575,top)] if near else [(.0575,.37),(.0575,top)],n,COAT,coat)
    if near:
        m.lathe([(.066,.383),(.066,.4),(.0585,.404)],n,COAT,coat)
        m.box(.0665,.985,0,.026,.128,.062,COAT,dust,1,True) # hand-hole cover
def shade(m,near):
    n=18 if near else 7
    # Slip collar and cast throat.
    m.lathe([(.0575,3.925),(.063,3.928),(.063,3.952),(.0595,3.957),(.0595,4.005),(.066,4.06),(.079,4.11),(.091,4.142)] if near
        else [(.06,3.925),(.06,4.02),(.091,4.142)],n,COAT,coat,True)
    for i in range(4):
        a=tau*(i+.5)/4
        u,v=math.cos(a),math.sin(a)
        m.tube((.076*u,4.1,.076*v),(.297*u,4.398,.297*v),.0155,.0125,6 if near else 3,COAT,coat)
    n=36 if near else 12
    # Spun shade. Its open mouth faces down between the struts.
    if near:
        m.lathe([(.259,4.372),(.266,4.366),(.277,4.372),(.336,4.424),(.388,4.474),(.408,4.498),(.413,4.511),(.409,4.522),(.396,4.529,1.5),
            (.3,4.541,2.1),(.16,4.551,2.3),(.03,4.555,2.3)],n,COAT,coat,True)
        m.lathe([(.236,4.404),(.259,4.372)],n,GLOW,inner) # inside face, listed top down
        m.disc(.236,4.404,n,GLOW,inner)
        m.box(0,4.395,0,.262,.022,.152,PAINT,(.34,.335,.31),1,True)
        m.plate(0,4.3825,0,.232,.122,LENS,lens)
    else:
        m.lathe([(.266,4.37),(.4,4.49),(.411,4.515),(.39,4.53,1.6),(.03,4.554,2.2)],n,COAT,coat,True)
        m.disc(.262,4.373,n,GLOW,inner)
        m.plate(0,4.371,0,.232,.122,LENS,lens)
def disc(self,r,y,n,m,c):
    vs=[self.vert(r*math.cos(tau*i/n),y,r*math.sin(tau*i/n),c) for i in range(n)]
    self.face(vs,[(r*math.cos(tau*i/n),r*math.sin(tau*i/n)) for i in range(n)],m)
def plate(self,x,y,z,w,d,m,c):
    p=[(-1,-1),(1,-1),(1,1),(-1,1)]
    self.face([self.vert(x+w*u/2,y,z+d*v/2,c) for u,v in p],[(u*w/2,v*d/2) for u,v in p],m)
Model.disc=disc;Model.plate=plate
def saucer(m,near):
    n=18 if near else 7
    m.box(0,-.055,0,.378,.35,.378,STONE,cement,.52)
    if near:m.lathe([(.0535,.12,1.5),(.0535,.505),(.0465,.514)],n,COAT,coat)
    m.lathe([(.0465,.12),(.0465,5.31)],n,COAT,coat)
    n=32 if near else 10
    m.lathe([(.05,5.286),(.088,5.29),(.094,5.306),(.129,5.632),(.14,5.638),(.14,5.66),(.126,5.664)] if near
        else [(.088,5.29),(.135,5.66)],n,PAINT,pale)
    if not near:m.disc(.088,5.29,n,PAINT,pale)
    # Clear ring between the ballast can and the reflector.
    m.lathe([(.126,5.66),(.158,5.752)],n,LENS,lens)
    if near:
        m.lathe([(.153,5.75),(.29,5.764),(.398,5.787),(.429,5.8)],n,GLOW,pale)
        m.lathe([(.429,5.8),(.433,5.807),(.427,5.815),(.35,5.834),(.21,5.846),(.118,5.848),
            (.1,5.862),(.062,5.918),(.04,5.934),(.012,5.938)],n,PAINT,pale,True)
    else:m.lathe([(.15,5.75),(.431,5.804)],n,GLOW,pale);m.lathe([(.431,5.804),(.115,5.848),(.03,5.936)],n,PAINT,pale,True)
def compact(m,near):
    # The 2025 replacement for a saucer by Physics. Its pier, round outline and
    # height come from aerial shadows. The low drum profile is inferred.
    n=18 if near else 7
    m.lathe([(.0575,6.4),(.064,6.403),(.064,6.45),(.05,6.456),(.05,6.5),(.075,6.535)] if near
        else [(.0575,6.4),(.075,6.53)],n,COAT,coat,True)
    for i in range(3):
        a=tau*(i+.5)/3;u,v=math.cos(a),math.sin(a)
        m.tube((.058*u,6.44,.058*v),(.245*u,6.577,.245*v),.014,.012,6 if near else 3,COAT,coat)
    n=32 if near else 12
    if near:
        m.lathe([(.262,6.571),(.27,6.565),(.292,6.571),(.3,6.583),(.3,6.625),(.292,6.64,1.4),(.2,6.668,2),(.03,6.68,2.2)],n,COAT,coat,True)
        m.lathe([(.244,6.592),(.262,6.571)],n,GLOW,inner)
        m.disc(.244,6.592,n,GLOW,inner)
    else:
        m.lathe([(.27,6.565),(.3,6.583),(.3,6.625),(.03,6.68,2)],n,COAT,coat,True)
        m.disc(.268,6.568,n,GLOW,inner)
    m.plate(0,6.578 if near else 6.566,0,.232,.122,LENS,lens)
for near in (True,False):
    tag='' if near else ' far'
    m=Model('Single'+tag);pier(m,near);pole(m,near,3.94);shade(m,near);m.finish()
    m=Model('Twin'+tag);pier(m,near);pole(m,near,5.14)
    if near:
        m.lathe([(.064,5.02),(.064,5.142),(.056,5.156)],18,COAT,coat,True)
        for s in (-1,1):
            m.box(s*.261,5.082,0,.42,.066,.05,COAT,coat,1,True)
    else:m.box(0,5.082,0,.94,.066,.05,COAT,coat,1,True)
    for s in (-1,1):
        m.dx=s*.5;m.dy=1.096
        shade(m,near)
        if near:m.disc(.0575,3.925,18,COAT,coat)
    m.finish()
    m=Model('Saucer'+tag);saucer(m,near);m.finish()
    m=Model('Compact'+tag);pier(m,near);pole(m,near,6.41);compact(m,near);m.finish()
bpy.ops.export_scene.gltf(filepath=str(Path(__file__).resolve().parents[1]/'public/assets/campus-lamp.glb'),export_format='GLB',
    export_yup=True,export_animations=False,export_normals=True,export_vertex_color='NAME',export_vertex_color_name='Color',export_all_vertex_colors=False,export_active_vertex_color_when_no_material=True,export_tangents=False)
