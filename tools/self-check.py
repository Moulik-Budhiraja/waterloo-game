"""Porter self-check. blender -b --factory-startup --python-exit-code 1 -P tools/self-check.py

Metres, Blender Z up, user at -Y. Origin sits on the counter under the middle of
the stand. Overall 404 x 246 x 668 mm and the 159 x 216 x 149 mm printer come
from the component table (page 21) in the 3M SelfCheck owner's manual. The
curved stand, its flange and the bowed monitor follow the drawing on page 13.
The scanner sits behind the monitor and points at the pad, as on page 23.
"""
import bpy, math
from pathlib import Path
from mathutils import Vector, Matrix
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.context.scene.unit_settings.system='METRIC'
parts={}
def mat(name,c,rough,metal=0,glow=0):
    m=bpy.data.materials.new(name);m.use_nodes=True
    p=m.node_tree.nodes['Principled BSDF'].inputs
    p['Base Color'].default_value=(*c,1);p['Roughness'].default_value=rough;p['Metallic'].default_value=metal
    if glow:p['Emission Color'].default_value=(*c,1);p['Emission Strength'].default_value=glow
    return m
arm=mat('Stand',(.072,.070,.066),.52)
case=mat('Housing',(.036,.037,.039),.46)
bezel=mat('Bezel',(.17,.172,.176),.42)
dark=mat('Recess',(.008,.009,.011),.6)
glass=mat('Screen',(.012,.135,.20),.25,0,.8)
panel=mat('Panel',(.82,.88,.88),.4,0,.65)
text=mat('Text',(.012,.05,.075),.5)
tape=mat('Outline',(.78,.78,.74),.7)
window=mat('Scanner window',(.035,.004,.006),.12)
alert=mat('Laser label',(.83,.65,.03),.6)
def keep(o,part,m):
    o.data.materials.clear();o.data.materials.append(m);parts.setdefault(part,[]).append(o);return o
def bake(o,M=None):
    bpy.context.view_layer.update()
    o.data.transform((M or Matrix())@o.matrix_world);o.matrix_world=Matrix()
def bevel(o,r,n=3):
    if not r:return
    bpy.context.view_layer.objects.active=o
    q=o.modifiers.new('r','BEVEL');q.width=r;q.segments=n;q.limit_method='ANGLE'
    bpy.ops.object.modifier_apply(modifier=q.name)
def solid(part,m,verts,faces,r=0,M=None,n=3):
    g=bpy.data.meshes.new(part);g.from_pydata(verts,[],faces);g.update()
    o=bpy.data.objects.new(part,g);bpy.context.collection.objects.link(o)
    import bmesh
    b=bmesh.new();b.from_mesh(g);bmesh.ops.recalc_face_normals(b,faces=b.faces);b.to_mesh(g);b.free()
    bevel(o,r,n);bake(o,M);return keep(o,part,m)
def prism(part,m,outline,y0,y1,r=0,M=None,n=3):
    """Extrude an XZ outline from front y0 to back y1."""
    k=len(outline);v=[(x,y,z) for y in (y0,y1) for x,z in outline]
    f=[tuple(range(k)),tuple(range(2*k-1,k-1,-1))]+[(i,(i+1)%k,(i+1)%k+k,i+k) for i in range(k)]
    return solid(part,m,v,f,r,M,n)
def box(part,m,x,y,z,w,d,h,r=0,M=None,n=2):
    return prism(part,m,[(x-w/2,z-h/2),(x+w/2,z-h/2),(x+w/2,z+h/2),(x-w/2,z+h/2)],y-d/2,y+d/2,r,M,n)
def words(part,m,t,x,y,z,size,M,align='CENTER'):
    bpy.ops.object.text_add(location=(x,y,z),rotation=(math.pi/2,0,0))
    o=bpy.context.object;o.data.body=t;o.data.size=size;o.data.align_x=align;o.data.align_y='CENTER';o.data.resolution_u=2
    bpy.ops.object.convert(target='MESH');bake(o,M);return keep(o,part,m)

# Flange and its four counter bolts.
box('Stand',arm,0,.070,.006,.270,.105,.012,.004)
for x in (-.112,.112):
    for y in (.032,.108):
        bpy.ops.mesh.primitive_cylinder_add(vertices=10,radius=.0055,depth=.004,location=(x,y,.0135))
        o=bpy.context.object;bake(o);keep(o,'Stand',dark)
# One broad arm. It leaves the flange upright then bends over the counter.
W=.148;D=.062
path=[(.0875,.010),(.0955,.12),(.0965,.21),(.086,.31),(.061,.39),(.028,.455)]
def spline(t):
    n=len(path)-1;i=min(int(t*n),n-1);u=t*n-i
    p=[Vector(path[max(0,min(n,i+k))]) for k in (-1,0,1,2)]
    return .5*(2*p[1]+(p[2]-p[0])*u+(2*p[0]-5*p[1]+4*p[2]-p[3])*u*u+(3*p[1]-p[0]-3*p[2]+p[3])*u**3)
N=22;v=[];f=[]
for i in range(N+1):
    t=i/N;c=spline(t);e=(spline(min(1,t+.01))-spline(max(0,t-.01))).normalized()
    nrm=Vector((e.y,-e.x));w=W*(1-.12*t);d=D*(1-.1*t)
    for sx,sy in ((-1,-1),(1,-1),(1,1),(-1,1)):
        q=c+nrm*sy*d/2;v.append((sx*w/2,q.x,q.y))
    if i:
        for j in range(4):f.append((4*i+j-4,4*i+(j+1)%4-4,4*i+(j+1)%4,4*i+j))
f+= [(0,1,2,3),tuple(4*N+j for j in (3,2,1,0))]
solid('Stand',arm,v,f,.007,None,3)
# Laser warning label wrapped onto the front of the arm. The front face is
# straight between rings, so a strip with a row at every ring lies flat on it.
front=[Vector(v[4*i]) for i in range(N+1)]
def skin(z):
    i=next(i for i in range(N) if front[i+1].z>=z)
    a,b=front[i],front[i+1];return a.y+(b.y-a.y)*(z-a.z)/(b.z-a.z)
def decal(m,zc,w,h,tip,lift):
    """Arrow outline pointing left. Sunk .4 mm into the arm, lift proud of it."""
    z0,z1=zc-h/2,zc+h/2
    rows=sorted({z0,zc,z1,*(p.z for p in front if z0<p.z<z1)});q=[]
    for z in rows:
        left=-w/2-tip*(1-abs(z-zc)/(h/2))
        for x,y in ((left,-lift),(w/2,-lift),(w/2,.0004),(left,.0004)):q.append((x,skin(z)+y,z))
    g=[(4*i+k,4*i+(k+1)%4,4*i+(k+1)%4+4,4*i+k+4) for i in range(len(rows)-1) for k in range(4)]
    e=4*len(rows)-4
    return solid('Label',m,q,g+[(3,2,1,0),(e,e+1,e+2,e+3)])
LZ=.064
decal(dark,LZ,.046,.027,.012,.0003)
decal(alert,LZ,.043,.0235,.0105,.0005)
lean=math.atan2(skin(LZ+.008)-skin(LZ-.008),.016)
for t,dz,size in (('CAUTION',.0055,.0068),('LASER LIGHT',-.0005,.0046),('DO NOT STARE INTO BEAM',-.0056,.0027)):
    words('Label',dark,t,0,0,0,size,Matrix.Translation((.001,skin(LZ+dz)-.0006,LZ+dz))@Matrix.Rotation(-lean,4,'X'))

# Monitor, leaning back about its hinge.
tilt=math.radians(7.5)
H=Matrix.Translation((0,-.052,.478))@Matrix.Rotation(-tilt,4,'X')
w,top,low,bow=.202,.1905,-.1905,.043
def face(inset):
    a=[(w-inset,top-inset),(-w+inset,top-inset),(-w+inset,low+inset)]
    for i in range(1,12):
        u=-1+i/6;a.append((u*(w-inset),low+inset-bow*(1-u*u)))
    a.append((w-inset,low+inset));return a
prism('Move.Monitor',bezel,face(0),-.034,-.008,.006,H)
prism('Move.Monitor',case,face(.003),-.010,.022,.006,H)
prism('Move.Monitor',case,[(.150,.145),(-.150,.145),(-.150,-.135),(.150,-.135)],.020,.056,.016,H)
# Seam, pivot bracket and vents on the back.
box('Move.Monitor',dark,0,.057,.035,.094,.006,.130,.002,H)
for i in range(7):box('Move.Monitor',dark,0,.0565,.122-.006*i,.20,.0016,.0022,0,H)
for x in (-.037,.037):box('Stand',dark,x,-.001,.470,.010,.060,.078,.003)
# Barcode scanner behind the lower monitor (page 23, item 3; rear view on page
# 13). Its housing follows the bowed chin and the window looks down at the pad.
def chin(x):return low+.004-bow*(1-(x/w)**2)
hw=.118
edge=[(hw*(1-i/5),chin(hw*(1-i/5))) for i in range(11)]
prism('Move.Scanner',case,[(-hw,-.112),(hw,-.112)]+edge,.018,.080,.006,H)
box('Move.Scanner',case,0,.046,low-bow+.006,.088,.040,.012,.0015,H)
box('Move.Scanner',window,0,.046,low-bow+.0012,.072,.026,.004,.0006,H)
for x in (-.070,.070):box('Move.Scanner',dark,x,.0805,-.160,.012,.004,.026,.001,H)
# Recess around the touch glass.
sw,sh,sz=.330,.274,.026
for x,z,a,b in ((0,sz+sh/2+.003,sw+.012,.006),(0,sz-sh/2-.003,sw+.012,.006),(-sw/2-.003,sz,.006,sh),(sw/2+.003,sz,.006,sh)):
    box('Move.Monitor',dark,x,-.0345,z,a,.002,b,0,H)
box('Break.Glass',glass,0,-.0345,sz,sw,.0016,sh,0,H)
words('Break.Glass',panel,'Library self-check',0,-.0357,sz+.103,.024,H)
for i in range(3):box('Move.Monitor',dark,(i-1)*.017,-.0346,low+.004,.008,.0016,.003,0,H)
states=[('Place your card\nunder the scanner','Start'),('Place items\non the pad','Done'),('Items checked out','Finish')]
for i,(a,b) in enumerate(states):
    p='State%d'%i
    words(p,panel,a,0,-.0357,sz+.012,.031,H)
    box(p,panel,0,-.0356,sz-.098,.132,.0012,.044,0,H)
    words(p,text,b,0,-.0366,sz-.098,.024,H)

# Countertop receipt printer, pulled forward to the same reach as the pad.
px,py=.318,.0
box('Printer',case,px,py,.0725,.159,.216,.137,.010,None,3)
box('Printer',dark,px,py-.02,.1435,.118,.112,.011,.003)
box('Printer',dark,px,py-.1085,.1,.104,.002,.006)
box('Printer',bezel,px+.048,py-.109,.048,.014,.002,.008)
for x in (-1,1):
    for y in (-1,1):
        bpy.ops.mesh.primitive_cylinder_add(vertices=10,radius=.008,depth=.006,location=(px+x*.06,py+y*.085,.003))
        o=bpy.context.object;bake(o);keep(o,'Printer',dark)
box('Fuel.Receipt',tape,px,py-.028,.1535,.079,.0006,.018)
# The reader works through the counter. Tape marks where to put a stack, close
# in under the monitor as page 23 draws the pad.
for x,y,a,b in ((0,-.253,.31,.012),(0,-.027,.31,.012),(-.149,-.140,.012,.214),(.149,-.140,.012,.214)):
    box('Pad',tape,x,y,.0004,a,b,.0008)

for name,objs in parts.items():
    bpy.ops.object.select_all(action='DESELECT')
    for o in objs:o.select_set(True)
    bpy.context.view_layer.objects.active=objs[0]
    if len(objs)>1:bpy.ops.object.join()
    o=bpy.context.object;o.name=o.data.name=name
    for p in o.data.polygons:p.use_smooth=True
    bpy.ops.object.shade_smooth_by_angle(angle=math.radians(32))
    for q in list(o.modifiers):bpy.ops.object.modifier_apply(modifier=q.name)
    o['movable']=name.startswith('Move');o['breakable']=name.startswith('Break');o['combustible']=name.startswith('Fuel')
out=Path(__file__).resolve().parents[1]/'public/assets/self-check.glb'
bpy.ops.export_scene.gltf(filepath=str(out),export_extras=True,export_yup=True,export_apply=True)
print('Saved',out.stat().st_size)
