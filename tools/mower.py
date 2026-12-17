import bpy as b, bmesh, os, math, json, struct
from math import sin,cos,pi,tau
from mathutils import Vector as V
b.ops.wm.read_factory_settings(use_empty=True)
b.context.scene.unit_settings.system='METRIC'
def material(name,h,r=.5,m=0):
    a=b.data.materials.new(name)
    a.diffuse_color=tuple((i/255)**2.2 for i in bytes.fromhex(h))+(1,)
    a.roughness=r
    a.metallic=m
    a.use_nodes=True
    bs=a.node_tree.nodes.get('Principled BSDF').inputs
    bs['Base Color'].default_value=a.diffuse_color
    bs['Roughness'].default_value=r
    bs['Metallic'].default_value=m
    return a
paint=material('Baked vermilion','ce3921',.37,.28)
edge=material('Faded lip','dc5835',.49,.27)
dark=material('Graphite','30353a')
black=material('Recess','101417',.75)
rub=material('Rubber','202327',.83)
dust=material('Worn tread','393936',.8)
steel=material('Brushed alloy','acb1ad',.38,.79)
tube=material('Powder coat','454c50',.34,.6)
cloth=material('Canvas','424648',.95)
hem=material('Binding','656966',.9)
gold=material('Safety amber','ffac27',.41)
def mesh(name,v,f,a,smooth=False):
    d=b.data.meshes.new(name)
    d.from_pydata(v,[],f)
    bm=bmesh.new()
    bm.from_mesh(d)
    bmesh.ops.recalc_face_normals(bm,faces=bm.faces[:])
    bm.to_mesh(d)
    bm.free()
    d.materials.append(a)
    for p in d.polygons:p.use_smooth=smooth and len(p.vertices)==4
    o=b.data.objects.new(name,d)
    b.context.collection.objects.link(o)
    return o
def loft(name,rows,a,s=True):
    n=len(rows[0])
    k=n*(len(rows)-1)
    faces=[(i,i-j+(j+1)%n,i-j+(j+1)%n+n,i+n) for i in range(k) for j in [i%n]]
    return mesh(name,sum(rows,[]),faces+[tuple(range(n)),tuple(range(k,k+n))],a,s)
def shell(name,a,levels,n=24,p=.58):
    def powr(x):return math.copysign(abs(x)**p,x)
    return loft(name,[[(w*powr(cos(t)),y+l*powr(sin(t)),z) for t in [tau*i/n for i in range(n)]] for z,w,l,y in levels],a)
def box(name,a,c,size,rot=0):
    x,y,z=c
    w,l,h=[u/2 for u in size]
    return loft(name,[[(x+i,y+j*cos(rot)-k*sin(rot),z+j*sin(rot)+k*cos(rot)) for i,j in [(-w,-l),(w,-l),(w,l),(-w,l)]] for k in [-h,h]],a,False)
def path(name,a,r,pts,n=8):
    pts=list(map(V,pts))
    rows=[]
    for i,c in enumerate(pts):
        d=(pts[min(i+1,len(pts)-1)]-pts[max(i-1,0)]).normalized()
        if not i:u=d.orthogonal().normalized()
        u=(u-u.dot(d)*d).normalized()
        v=d.cross(u)
        rows.append([c+r*(u*cos(tau*j/n)+v*sin(tau*j/n)) for j in range(n)])
    return loft(name,rows,a)
def rod(name,a,r,c,d,n=8):return path(name,a,r,[c,d],n)
shell('Pressed skirt',paint,[(.048,.261,.365,0),(.058,.265,.369,0),(.108,.263,.363,0),(.128,.255,.351,0),(.139,.23,.326,0)],32,.69)
shell('Rolled edge',edge,[(.046,.261,.365,0),(.05,.265,.369,0),(.057,.265,.369,0),(.061,.263,.367,0)],32,.69)
shell('Cutter dome',paint,[(.135,.252,.252,0),(.15,.241,.241,0),(.16,.206,.206,0)],32,1)
shell('Front bumper',dark,[(.065,.16,.028,.346),(.09,.175,.037,.346),(.108,.164,.031,.346)])
for i in range(-6,7):
    box('Bumper rib',rub,(i*.019,.38-.006*abs(i/6)**3,.087),(.009,.009,.022))
for y,R in [(.238,.09),(-.238,.115)]:
    rod('Axle',tube,.014,(-.303,y,R),(.303,y,R))
    for s in [-1,1]:
        def turn(name,a,profile,n=24):
            loft(name,[[(s*x,y+r*sin(tau*i/n),R+r*cos(tau*i/n)) for i in range(n)] for x,r in profile],a)
        turn('Tyre',rub,[(.267,R*.79),(.272,R-.006),(.315,R-.006),(.322,R*.84),(.322,R*.64)])
        for i in range(24):
            t=tau*i/24
            h=.065*R
            radius=R-h/2-.00031
            box('Tread',dust if i%4==0 else dark,(s*.294,y-radius*sin(t),R+radius*cos(t)),(.044,.165*R,h+.00062),t)
        turn('Inset rim',steel,[(.318,R*.64),(.325,R*.66),(.328,R*.60),(.324,R*.54)])
        turn('Wheel well',black,[(.323,R*.55),(.325,R*.55)])
        for i in range(8):
            t=i*pi/4
            box('Spoke',tube,(s*.326,y-.36*R*sin(t),R+.36*R*cos(t)),(.006,.014,.41*R),t)
        turn('Hub',dark,[(.321,.025),(.331,.025),(.335,.021)],16)
        turn('Cap',paint,[(.334,.017),(.338,.014)],16)
        turn('Nut',steel,[(.338,.008),(.342,.008)],6)
shell('Motor base',tube,[(.156,.16,.176,.018),(.173,.171,.184,.018),(.187,.163,.175,.018)])
shell('Motor shroud',dark,[(.18,.154,.17,.02),(.199,.16,.175,.02),(.289,.144,.15,.015),(.31,.132,.14,.015),(.325,.107,.117,.015)])
shell('Cover trim',paint,[(.287,.146,.152,.015),(.303,.141,.146,.015),(.317,.128,.137,.015),(.329,.11,.12,.015)])
shell('Battery hatch',tube,[(.327,.102,.102,.009),(.341,.095,.097,.009),(.346,.084,.089,.009)])
box('Latch',gold,(0,.105,.336),(.058,.017,.014))
for i in range(-4,5):
    box('Intake',black,(i*.016,.011,.346),(.009,.109-.003*i*i,.003))
for s in [-1,1]:
    for i in range(7):
        z=.206+i*.011
        box('Louvre',black,(s*(.159-i*.0019),.017,z),(.005,.125,.005))
    for y in [-.09,.09]:
        rod('Fastener',steel,.006,(s*.17,y,.14),(s*.17,y,.154),6)
# Catcher
box('Chute',rub,(0,-.296,.174),(.337,.143,.13))
levels=[(.082,.139,.137,-.506),(.101,.157,.172,-.497),(.304,.188,.205,-.477),(.344,.185,.196,-.475)]
shell('Collector',cloth,levels,16,.32)
shell('Lid',dark,[(.337,.19,.202,-.475),(.354,.195,.207,-.475),(.374,.183,.196,-.475)],16,.32)
path('Carry loop',tube,.011,[(-.076,-.47,.367),(-.07,-.47,.402),(-.056,-.47,.413),(.056,-.47,.413),(.07,-.47,.402),(.076,-.47,.367)])
for s in [-1,1]:
    for f in [-.6,0,.6]:
        path('Bound seam',hem,.003,[(s*w,y+l*f,z) for z,w,l,y in levels],6)
    path('Rear seam',hem,.003,[(s*w*.54,y-l,z) for z,w,l,y in levels],6)
    x=s*.214
    rod('Bracket',tube,.024,(x,-.177,.116),(x,-.259,.242))
    rod('Pivot',steel,.011,(x,-.245,.221),(s*.247,-.245,.221),6)
    rod('Lower rail',tube,.014,(x,-.245,.221),(x,-.591,.57))
    rod('Collar',rub,.019,(x,-.548,.527),(x,-.586,.565))
    rod('Clamp',gold,.014,(x,-.569,.548),(s*.244,-.569,.548))
path('Handle',tube,.0115,[(-.214,-.57,.55),(-.214,-.953,.933),(-.208,-.974,.954),(-.187,-.988,.968),(-.16,-.99,.97),(.16,-.99,.97),(.187,-.988,.968),(.208,-.974,.954),(.214,-.953,.933),(.214,-.57,.55)],12)
rod('Grip',rub,.019,(-.171,-.99,.97),(.171,-.99,.97),16)
for i in range(-8,9):
    rod('Grip ridge',dark,.0196,(i*.019-.001,-.99,.97),(i*.019+.001,-.99,.97),12)
path('Safety bail',paint,.006,[(-.214,-.843,.823),(-.193,-.846,.866),(-.187,-.913,.972),(-.17,-.926,.991),(-.148,-.928,.995),(.148,-.928,.995),(.17,-.926,.991),(.187,-.913,.972),(.193,-.846,.866),(.214,-.843,.823)])
path('Control cable',black,.0035,[(.124,-.061,.243),(.179,-.114,.318),(.212,-.221,.377),(.232,-.354,.424),(.234,-.49,.481),(.227,-.57,.55),(.222,-.844,.83)])
rod('Height selector',steel,.008,(-.254,-.238,.115),(-.255,-.313,.259))
rod('Selector grip',gold,.016,(-.255,-.298,.23),(-.255,-.328,.284))
for i in range(7):
    box('Index tooth',tube,(-.247,-.237-i*.014,.154),(.018,.007,.023))
out=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','public','assets','mower.glb')
b.ops.export_scene.gltf(filepath=out,export_format='GLB',export_yup=True)
b.ops.wm.read_factory_settings(use_empty=True)
b.ops.import_scene.gltf(filepath=out)
objects=list(b.context.scene.objects)
def bounds(prefix=''):
    pts=[o.matrix_world@v.co for o in objects if o.name.startswith(prefix) for v in o.data.vertices]
    return [(min(q),max(q)) for q in zip(*pts)]
tri=sum(len(p.vertices)-2 for o in objects for p in o.data.polygons)
print('Triangles',tri,'XYZ Blender',bounds(),'grip',bounds('Grip'))
assert tri<16000
assert abs(bounds('Pressed skirt')[0][1]-.265)<1e-5
assert bounds('Front bumper')[1][0]>.3
for o in objects:
    if o.name.startswith('Tyre'):
        c=o.matrix_world@o.data.vertices[0].co
        z=min((a.matrix_world@v.co).z for a in objects if a.name.startswith('Tread') for v in a.data.vertices if v.co.x*c.x>0 and v.co.y*c.y>0)
        assert abs(z)<1e-5
assert abs(bounds()[2][0])<1e-5
assert all(abs(sum(pair)/2-target)<1e-5 for pair,target in zip(bounds('Grip'),(0,-.99,.97)))
