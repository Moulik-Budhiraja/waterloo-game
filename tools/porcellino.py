"""Il Porcellino at the Arts Quad, sculpted in metres in Y-up coordinates.
Run from the project root with blender -b -P tools/porcellino.py.
"""
import sys, math, random
from pathlib import Path
sys.path.insert(0,str(Path(__file__).parent))
import bpy, bmesh
from mathutils import Vector as V, Matrix, noise
from math import cos,sin,tau,pi
from models import export,linear,reset,xyz

reset()
rnd=random.Random(148)
vertices=[]
faces=[]
def shell(points,n):
    first=len(vertices)
    for ring in points: vertices.extend(xyz(p) for p in ring)
    for j in range(len(points)-1):
        for i in range(n):
            a=first+n*j+i
            b=first+n*j+(i+1)%n
            faces.append((a,b,b+n,a+n))
    faces.extend([tuple(range(first,first+n)),tuple(range(len(vertices)-1,len(vertices)-1-n,-1))])
def sweep(path,n=12,axis=(1,0,0)):
    rings=[]
    prev=V(axis)
    for j,p in enumerate(path):
        u=V(path[max(j-1,0)][:3])
        v=V(path[min(len(path)-1,j+1)][:3])
        d=(v-u).normalized()
        ax=d.cross(prev).normalized()
        prev=ax.cross(d).normalized()
        a,b=p[3],p[-1]
        rings.append([V(p[:3])+a*cos(i*tau/n)*prev+b*sin(i*tau/n)*ax for i in range(n)])
    shell(rings,n)
def ellipse(x,y,z,a,b,c,t=0,n=16):
    rings=[]
    for j in range(13):
        k=-pi/2+.002+j*(pi-.004)/12
        mat=Matrix.Rotation(t,3,'Y')
        rings.append([V((x,y,z))+mat@V((cos(i*tau/n)*a*cos(k),b*sin(k),sin(i*tau/n)*c*cos(k))) for i in range(n)])
    shell(rings,n)
def make(name,metal,rough,base,union=False):
    mesh=bpy.data.meshes.new(name)
    mesh.from_pydata(vertices,[],faces)
    bm=bmesh.new()
    bm.from_mesh(mesh)
    bmesh.ops.recalc_face_normals(bm,faces=list(bm.faces))
    bm.to_mesh(mesh)
    bm.free()
    ob=bpy.data.objects.new(name,mesh)
    bpy.context.scene.collection.objects.link(ob)
    bpy.context.view_layer.objects.active=ob
    ob.select_set(True)
    if union:
        mesh.remesh_voxel_size=.0096
        bpy.ops.object.voxel_remesh()
        mod=ob.modifiers.new('Blend anatomy','SMOOTH')
        mod.iterations=5
        mod.factor=.58
        bpy.ops.object.modifier_apply(modifier=mod.name)
        mod=ob.modifiers.new('Bronze','DECIMATE')
        mod.ratio=min(1,13440/(len(ob.data.polygons)*2))
        bpy.ops.object.modifier_apply(modifier=mod.name)
        mesh=ob.data
    material=bpy.data.materials.new(name)
    material.use_nodes=True
    bs=material.node_tree.nodes.get('Principled BSDF')
    bs.inputs['Metallic'].default_value=metal
    bs.inputs['Roughness'].default_value=rough
    mesh.materials.append(material)
    attr=mesh.color_attributes.new(name='Patina',type='BYTE_COLOR',domain='POINT')
    col=V(linear(base))
    for vert in mesh.vertices:
        x,mz,y=vert.co
        v=vert.co.copy()
        nascent=noise.noise(v*4.7)
        grain=noise.noise(v*47.2)
        wash=noise.noise(v*12.1)+.43*nascent+.33*grain
        h=max(0,min(1,(.64-abs(x)*.43+.11*grain) if y<.092 else .144))
        if union:
            d=(.0019+.0035*max(0,min(1,2*(y-.32))))*grain
            vert.co+=vert.normal*d
        if base==0x696454:
            tint=col.lerp(V(linear(0x48776b)),max(.007,min(1,h+.54*wash)))
            tint*=max(.15,.833+.42*grain+.24*wash+.23*nascent)
        else:tint=col*(1+.139*grain+.083*nascent)
        attr.data[vert.index].color=tuple(tint)+(1,)
    for p in mesh.polygons:p.use_smooth=True
    mesh.update()
    ob.select_set(False)
    vertices.clear()
    faces.clear()
    print(name,len(mesh.polygons),len(mesh.vertices))

# Seated on the left haunch, right hind leg tucked beneath the flank.
sweep([(-.088,.256,-.756,.104,.12),(-.068,.289,-.633,.243,.259),(-.041,.327,-.454,.312,.319),(-.018,.382,-.246,.282,.335),(.008,.479,-.059,.295,.36),(.018,.584,.172,.31,.399),(.032,.724,.298,.261,.32),(.067,.895,.347,.199,.204)],26)
for s in [-1,1]:
    x=s*.196
    ellipse(x,.56,.177,.142,.246,.192)
    sweep([(x,.523,.129,.125),(s*.235,.38,.21,.094),(s*.24,.283,.338,.066),(s*.288,.149,.483,.05),(s*.307,.086,.549,.051),(s*.311,.072,.646,.042,.032)])
    ellipse(s*.26,.315,.283,.059,.08,.082)
    ellipse(s*.306,.111,.505,.057,.054,.056)
    for i in [-1,1]:
        sweep([(s*.305+i*.018,.098,.564,.031,.036),(s*.309+i*.024,.059,.637,.031,.052),(s*.31+i*.031,.041,.703,.025,.035)])
ellipse(-.24,.231,-.491,.196,.205,.225)
sweep([(-.274,.248,-.539,.142),(-.411,.275,-.375,.115),(-.469,.296,-.277,.104),(-.483,.211,-.368,.077),(-.535,.118,-.553,.061),(-.481,.077,-.586,.05),(-.303,.068,-.538,.044)])
sweep([(-.536,.078,-.542,.061),(-.533,.064,-.401,.06),(-.481,.054,-.27,.039)])
ellipse(.143,.213,-.557,.199,.178,.237)
sweep([(.19,.256,-.481,.164),(.306,.204,-.281,.113),(.341,.117,-.45,.068),(.383,.072,-.643,.056),(.286,.059,-.698,.053),(.061,.065,-.539,.044)])
sweep([(-.118,.247,-.698,.031),(-.154,.157,-.802,.019),(-.168,.057,-.779,.018),(-.24,.051,-.712,.027),(-.249,.044,-.657,.007)])
# Tilted head. The long taper ends in a flared, raised nose disc.
angle=.486
def head(p):
    x,y,z,*tail=p
    return (.061+x*cos(angle)+z*sin(angle),y,.32+z*cos(angle)-x*sin(angle),*tail)
def snout(path,n=14):
    sweep([head(v) for v in path],n,(cos(angle),0,-sin(angle)))
snout([(0,.861,-.135,.162,.197),(0,.951,.021,.221,.236),(0,.966,.168,.209,.218),(0,.955,.26,.17,.161),(0,.913,.394,.112,.112),(0,.886,.51,.077,.069),(0,.883,.589,.063,.051),(0,.897,.644,.075,.059)],24)
snout([(0,.819,.179,.135,.101),(0,.788,.316,.119,.076),(0,.761,.413,.081,.039),(0,.761,.516,.058,.029),(0,.782,.56,.041,.019)])
for s in [-1,1]:
    ellipse(*head((s*.128,.864,.165)),.092,.13,.133,angle)
    snout([(s*.158,.979,.188,.047),(s*.16,1.069,.232,.041),(s*.122,1.051,.318,.022),(s*.066,.985,.399,.016)])
    snout([(s*.16,1.061,.036,.068,.075),(s*.212,1.167,.048,.085,.063),(s*.241,1.252,.069,.062,.039),(s*.247,1.351,.09,.007,.009)])
    snout([(s*.069,.837,.324,.049),(s*.095,.794,.403,.052),(s*.084,.775,.467,.018)])
# Ground plate with moss, small stones and leaf scatter.
ellipse(0,.023,-.04,.734,.043,.892,0,36)
for i in range(88):
    a=rnd.random()*tau
    r=math.sqrt(rnd.random())
    x,z=.69*r*cos(a),.846*r*sin(a)
    if (abs(x)<.42 and abs(z)<.64):continue
    ellipse(x,.03,z,rnd.uniform(.028,.077),rnd.uniform(.011,.069),rnd.uniform(.026,.082),a,8)
make('Cast bronze',.53,.534,0x696454,True)

for s in [-1,1]:
    snout([(s*.071,.786,.447,.019),(s*.085,.802,.485,.0163),(s*.097,.858,.478,.011),(s*.104,.884,.462,.0015)],8)
    snout([(s*.094,.793,.455,.013),(s*.102,.821,.466,.009),(s*.111,.861,.459,.0015)],8)
make('Tusks',.48,.31,0xb7ac84)
# Stylized curls cut in relief, swept backward over cheeks and spine.
for s in [-1,1]:
    for i in range(102):
        q=rnd.uniform(.13,.85)
        a=rnd.uniform(.448,1.973)
        u=cos(q)*.236
        w=rnd.uniform(.011,.032)
        snout([(s*(u*.77),.938+.194*cos(a),.337-q*.318,w*.7),(s*u,.932+.194*cos(a),.264-q*.324,w),(s*(u+.036),.935+.205*cos(a),.179-q*.32,.003)],5)
    for i in range(65):
        t=rnd.uniform(0,.96)
        x=rnd.uniform(.025,.193)*s
        z=.21-t*.782
        y=.998-.462*t-.757*x*x
        w=rnd.uniform(.012,.028)
        sweep([(x,y-.097,z,w*.96),(x*.99,y+.028,z-.028,w),(x*1.109,y+.032,z-.113,.002)],5)
    for i in range(23):
        a=rnd.random()*tau
        x=s*(.41+rnd.random()*.241)
        z=rnd.uniform(-.54,.51)
        p=V((x,.043,z))
        d=V((cos(a),.048,sin(a)))
        sweep([(*p,.004),(*(p+d*.055+V((0,.013,0))),.027,.007),(*(p+d*.099),.001)],5,(0,0,1))
make('Mane and leaves',.484,.489,0x696454)
ellipse(*head((0,.897,.641)),.086,.073,.038,angle,24)
snout([(0,.876,.555,.061,.039),(0,.891,.628,.078,.059)],18)
make('Polished snout',.67,.279,0xc38b4e)
for s in [-1,1]:
    ellipse(*head((s*.033,.91,.673)),.014,.021,.007,angle)
    ellipse(*head((s*.158,1.013,.288)),.018,.018,.023,angle)
    snout([(s*.18,1.145,.104,.012,.009),(s*.221,1.202,.117,.044,.016),(s*.244,1.298,.125,.003,.003)],10)
    snout([(s*.063,.832,.368,.013),(s*.054,.805,.447,.017),(s*.034,.793,.527,.008)],8)
make('Recesses',.4,.326,0x2b2b26)
export('porcellino')
