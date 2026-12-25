"""blender -b -t 2 --factory-startup --python-exit-code 1 -P tools/things/patio-and-outdoor-furniture/models.py
Dimensions in mm. Map east/up/south to Blender X/Z/-Y once at export.
"""
import bpy,bmesh,json,sys
from math import pi,sin,cos,radians,sqrt
from mathutils import Vector,Quaternion
from pathlib import Path
out=Path(sys.argv[-1]).resolve()
out.mkdir(exist_ok=True)
models=dict(shell=(810,710,790,6400,4500),sling=(560,850,580,4200,8000),
 pair=(800,755,800,15000,21000),family=(1610,750,930,19000,34000),
 muskoka=(760,1060,920,18000,24000),wicker=(2010,710,1460,34000,79000),
 shade=(2700,2390,2700,29000,18000),gas=(1227,1174,676,42000,59000),
 kettle=(572,1004,635,12000,16000),tower=(541,1860,541,23000,27000))
V=Vector
both=(-1,1)
I=Quaternion()
def rot(a,axis=(1,0,0)):return Quaternion(axis,radians(a))
def metre(v):return [round(x/1000,7) for x in v]
def add(k,m,vs,faces,vol,c,size,q=I,bevel=0):
    p=parts.setdefault(k,dict(slots=[],volume=0,shapes=[],mesh=bmesh.new()))
    if m not in p['slots']:p['slots'].append(m)
    p['volume']+=vol
    if L==0:
        p['shapes'].append(dict(id='piece-'+str(len(p['shapes'])),type='box',center=metre(c),
            size=metre(size),rotation=[q.x,q.y,q.z,q.w]))
    bm=bmesh.new()
    pts=[bm.verts.new(q@V(v)+V(c)) for v in vs]
    if L==0:
        # Convex stock hulls retain the splay of the feet and angled panels.
        vs2=[metre([min(hi,max(lo,v.co[a])) for a,(lo,hi) in enumerate([(-W/2,W/2),(0,H),(-D/2,D/2)])]) for v in pts]
        if len(vs2)<=64:
            p['shapes'][-1]=dict(id=p['shapes'][-1]['id'],type='hull',vertices=vs2,center=[0,0,0],rotation=[0,0,0,1])
    for f in faces:bm.faces.new([pts[j] for j in f])
    bmesh.ops.recalc_face_normals(bm,faces=list(bm.faces))
    if bevel and L==0:
        bmesh.ops.bevel(bm,geom=list(bm.edges),offset=min(bevel,min(size)*.28),segments=1,affect='EDGES')
    tab={v:p['mesh'].verts.new(v.co) for v in bm.verts}
    for f in bm.faces:
        face=p['mesh'].faces.new([tab[v] for v in f.verts])
        face.material_index=p['slots'].index(m)
    bm.free()
def box(k,m,c,size,q=I,b=0):
    x,y,z=[a/2 for a in size]
    add(k,m,[(i*x,j*y,h*z) for h in both for i,j in [(-1,-1),(1,-1),(1,1),(-1,1)]],
        [(0,1,2,3),(4,5,6,7)]+[(i,(i+1)%4,(i+1)%4+4,i+4) for i in range(4)],8*x*y*z,c,size,q,b)
def cone(k,m,c,r,h,r2=None,q=I,n=None):
    n=n or (24,12,8)[L]
    r2=r if r2 is None else r2
    vs=[(w*cos(2*pi*i/n),a,w*sin(2*pi*i/n)) for a,w in [(-h/2,r),(h/2,r2)] for i in range(n)]
    d=2*max(r,r2)
    add(k,m,vs,[list(range(n)),list(range(n,2*n))]+[(i,(i+1)%n,(i+1)%n+n,i+n) for i in range(n)],
        pi*h*(r*r+r*r2+r2*r2)/3,c,[d,h,d],q)
def beam(k,m,a,b,w,d=None):
    v=V(b)-V(a);q=V((0,1,0)).rotation_difference(v.normalized())
    if d or L==2:box(k,m,(V(a)+V(b))/2,(w,v.length,d or w),q)
    else:cone(k,m,(V(a)+V(b))/2,w/2,v.length,q=q,n=8)
def foot(x,z):
    k='leg-'+str(len(feet));feet[k]=[x,0,z];return k
def dot(k,x,y,z,r=5):cone(k,'steel',(x,y,z),r,3,q=rot(90),n=8)
def chair():
    shell=name=='shell';wood=name=='muskoka'
    m='wood' if wood else 'resin' if shell else 'paint'
    h,d,w=(406,540,546) if wood else (370,490,530) if shell else (460,440,460)
    for i in both:
        for j in both:
            x=i*(344 if wood else 389 if shell else 267.5);z=j*(211 if wood else 379 if shell else 277.5)
            k=foot(x,z)
            if wood:
                box(k,m,(x,299.5,z),(22,599,88),b=3)
            elif shell:
                beam(k,m,(x,6,z),(i*297,360,j*224),21,22)
            else:beam(k,m,(x,6,z),(i*245,455,j*216),25)
            if not L:box(k,m,(x,3,z),(21,6,22))
            elif not wood:box(k,m,(x,3,z),(21,6,22))
        if wood:
            beam('frame',m,(i*267,371,265),(i*267,24,-431),22,82)
            box('frame',m,(i*267,19,-432),(24,38,56))
            box('arm-'+str(i+1),m,(i*330,599,45),(100,22,830),b=3)
            box('frame',m,(i*302,353,210),(96,54,40))
            if not L:dot('arm-'+str(i+1),i*330,600,458)
        if shell:
            beam('arm-'+str(i+1),m,(i*281,365,199),(i*337,535,248),18,36)
            beam('arm-'+str(i+1),m,(i*337,535,248),(i*316,563,-281),64,18)
            beam('back',m,(i*258,361,-235),(i*315,568,-289),24,24)
            if not L:box('frame',m,(i*287,350,0),(5,29,470))
        if not shell and not wood:
            beam('frame',m,(i*243,447,-225),(i*243,447,230),25)
            beam('back',m,(i*243,437,-227),(i*243,837,-262),25)
            if L<2:beam('frame',m,(i*257,143,-257),(i*257,342 if form else 143,240),18)
            if form and L<2:beam('frame',m,(i*257,342,-240),(i*257,143,257),18)
    box('frame',m,(0,h-30+(22.5 if wood else 0),d/2-16),(700 if wood else 612 if shell else 510,32,32),b=3)
    if wood:
        for i in both:box('frame',m,(i*264,387,0),(24,31,540),rot(-4.764))
        for a in range(8):
            z=(a-3.5)*67.5
            box('slat-'+str(a),m,(0,395+z/12,z),(546,22,65),rot(-4.764),3)
        for a in range(-3,4):
            height=714-(abs(a)*38 if form else a*a*8)
            q=rot(-20); c=V((a*79,385,-287))+q@V((0,height/2,0))
            box('board-'+str(a+3),m,c,(72,height,22),q,3)
            if not L:dot('board-'+str(a+3),a*79,578,-344)
        box('frame',m,(0,558,-362),(702,55,22),rot(-20))
        box('frame',m,(0,357,-211),(700,32,35))
    elif shell:
        for i in both:box('seat',m,(i*151,361,0),(298,18,490),b=3)
        box('seat',m,(0,361,0),(5,18,420))
        box('frame',m,(0,351,-230),(620,30,29))
        for y in [397,678]:box('back',m,(0,y,-247-(y-370)*.268),(571,65,19),rot(-15),3)
        if form:
            for i in both:beam('back',m,(i*270,400,-255),(i*270,681,-330),32,20)
            for j in range(5):box('back',m,(0,445+j*45,-267-j*12),(520,32,17),rot(-15),3)
        else:
            for j in range(-5,6):beam('back',m,(j*39,410,-258),(j*53,661,-325),33,17)
    else:
        box('seat','cloth',(0,454,0),(466,12,440),b=3)
        box('back','cloth',(0,648,-242),(469,391,13),rot(-5),3)
        box('back',m,(0,837.5,-262),(510,25,25),b=3)
        if not L:
            for i in both:beam('seat','thread',(i*221,460,-220),(i*221,460,220),4)
def table():
    box('top','paint',(0,H-20,0),(W,40,D),b=3)
    for i in both:
        for j in both:
            x=i*(W/2-50);z=j*(D/2-50);k=foot(x,z)
            box(k,'paint',(x,(H-40)/2,z),(40,H-40,40),b=3)
            if not L:box(k,'rubber',(x,3,z),(41,6,41))
        box('frame','paint',(0,H-63,i*(D/2-50)),(W-140,46,26),b=3)
        box('frame','paint',(i*(W/2-50),H-63,0),(26,46,D-140))
        if form:
            for j in both:beam('frame','paint',(j*(W/2-71),H-132,i*(D/2-50)),(j*(W/2-241),H-72,i*(D/2-50)),33,24)
    if not L:
        for x in range(100,W-50,100):box('top','rubber',(x-W/2,H-.3,0),(2,1,D-16))
def wicker():
    for j,(x,z,w,d) in enumerate([(-640,-365,730,730),(45,-365,640,730),(685,-365,640,730),(-640,365,730,730)]):
        k='frame' if not j else 'base-'+str(j)
        box(k,'weave',(x,202 if not j else 170,z),(w-3,374 if not j else 280,d-3),b=3)
        for a in both:
            for b in both:
                u=x+a*(w/2-42);v=z+b*(d/2-42)
                box(foot(u,v),'rubber',(u,16,v),(52,32,52))
        if not j:continue
        side=j==3;q=rot(90,(0,1,0)) if side else I
        def local(y,t):return V((x,y,z))+q@V((0,0,t))
        box('pad-'+str(j),'cloth',local(350,0),(633,80,650),q,12)
        box('back-'+str(j),'weave',local(484,-343),(637,452,42),q,3)
        box('pillow-'+str(j),'cloth',local(540,-281),(619,294,80),q@rot(-5),16)
        if L<2:
            for a in both:box('pad-'+str(j),'thread',local(350+a*29,325),(623,4,4),q)
        if not L:
            for a in range(-30,31):box(k,'weave',V((x,172,z))+q@V((a*10,0,d/2)),(8,247,4),q@rot(12 if form else 0,(0,0,1)))
def shade():
    cone(foot(0,0),'paint',(0,41,0),250,82,213)
    cone('frame','steel',(0,1229,0),20,2302)
    cone('runner','paint',(0,1570,0),36,108)
    box('rail','paint',(0,7.5,656),(40,15,1320))
    box('post','paint',(0,461,1304),(32,893,32))
    box('button','resin',(0,900,1320),(26,25,8),b=3)
    for i in range(8):
        k='rib-'+str(i);a=pi*i/4
        def point(t,r,y):return V((r*cos(t),y,r*sin(t)))
        beam(k,'paint',(0,2378,0),point(a,1343,2038),12)
        if not L:beam(k,'steel',(0,1570,0),point(a,549,2240),10)
        steps=(8,4,1)[L]
        for j in range(steps):
            def tip(u):
                t=u/steps
                return point(a,1350,2050)*(1-t)+point(a+pi/4,1350,2050)*t-V((0,26*sin(pi*t),0))
            v,w=tip(j),tip(j+1)
            def panel(poly):
                n=len(poly)
                add(k,'cloth',poly+[x-(V((0,2,0)) if n==3 else point(a+pi/8,2,0)) for x in poly],[list(range(n)),list(range(n,2*n))]+[(h,(h+1)%n,(h+1)%n+n,h+n) for h in range(n)],(poly[1]-poly[0]).cross(poly[2]-poly[0]).length*(n-2),(0,0,0),(1,1,1))
            panel([V((0,2390,0)),v,w])
            if form:panel([v,w,w-V((0,32+48*sin(pi*(j+1)/steps),0)),v-V((0,32+48*sin(pi*j/steps),0))])
        if L<2:beam(k,'thread',(0,2388,0),point(a,1348,2050),4)
def control(k,x,y):
    z=D/2
    cone(k,'steel',(x,y,z-30),42,13,q=rot(90))
    cone(k,'rubber',(x,y,z-13),29,24,q=rot(90))
    if not L:
        box(k,'thread',(x,y+14,z-1),(5,24,2))
        for a in [0,pi/3]:dot(k,x+35*sin(a),y+35*cos(a),z-23,2.5)
def grill():
    gas=name=='gas';h=900 if gas else 760
    if gas:
        for i in both:
            for j in both:
                x=i*277;z=j*198
                box(foot(x,z),'paint',(x,415,z),(39,830,40),b=3)
            box('shelf-'+str(i+1),'steel',(i*461,873,0),(305,36,453),b=3)
            beam('shelf-'+str(i+1),'paint',(i*289,644,0),(i*551,857,0),25,33)
            control('knob-'+str(i+1),i*130,820)
            box('burner-'+str(i+1),'steel',(i*130,840,0),(78,30,380))
        box('frame','paint',(0,103,0),(581,40,420))
        box('frame','paint',(0,477,-208),(543,711,17))
        box('frame','paint',(0,805,0),(618,173,486),b=3)
        box('frame','steel',(0,820,266),(620,142,77),b=3)
        box('lid','paint',(0,1000,0),(620,183,500),b=32 if form else 3)
        box('lid','paint',(0,1119,0),(552,110,428),b=48 if form else 10)
        box('lid','steel',(0,923,0),(620,18,500))
        for i in both:beam('lid','steel',(i*191,1030,236),(i*191,1030,315),17)
        box('lid','rubber',(0,1030,315),(460,28,28),b=3)
        dot('lid',0,1051,250,33)
        box('socket','steel',(0,477,-185),(91,63,51))
    else:
        for i in both:
            x=i*219;k=foot(x,-156)
            beam(k,'steel',(x,74,-156),(i*128,566,-98),22)
            cone('wheel-'+str(i+1),'rubber',(x,78,-156),78,41,q=rot(90,(0,0,1)))
            if L<2:cone('wheel-'+str(i+1),'steel',(x,78,-156),38,46,q=rot(90,(0,0,1)))
        beam(foot(0,242),'steel',(0,4,242),(0,566,102),23)
        cone('frame','paint',(0,593,0),92,150,251)
        cone('frame','paint',(0,712,0),251,88,282)
        cone('cup','steel',(0,465,0),95,95,122)
        cone('bed','rubber',(0,690,0),230,8)
        cone('lid','paint',(0,826,0),275,120,235)
        cone('lid','paint',(0,927,0),235,82,116)
        cone('lid','steel',(0,769,0),277,8)
        box('lid','rubber',(0,984,0),(171,40,37),b=3)
        cone('disc','steel',(-151,950,0),53,10,q=rot(-34,(0,0,1)),n=4 if L==2 else None)
        if L<2:
            for i in range(-1,2):box('disc','rubber',(-155+i*19,955-i*13,0),(9,6,27 if form else 10),rot(-34,(0,0,1)),3)
        box('frame','steel',(0,620,250),(50,26,94))
        control('vent',0,620)
    r=260 if gas else 250
    for i in range(-r+10,r,(20,40,90)[L]):
        box('grate','steel',(i,h-4,0),(8,8,420 if gas else 2*sqrt(r*r-i*i)))
    z=-250 if gas else -275
    box('pivot','steel',(0,h+6,z),(581 if gas else 463,26,44))
    box('handle','rubber',(328 if gas else 277,h+60,z+200),(40 if gas else 18,38,116),b=3)
def tower():
    cone(foot(0,0),'paint',(0,33,0),249,66,236)
    cone('frame','paint',(0,360,0),225,604,191,n=8 if form else None)
    cone('frame','steel',(0,1031,0),54,762)
    cone('socket','steel',(0,360,205),31,26,q=rot(90))
    box('frame','paint',(0,1000,128),(121,123,218),b=3)
    control('knob',0,1000)
    cone('emitter','rubber',(0,1560,0),152,320)
    for y in [1390,1730]:cone('frame','steel',(0,y,0),179,36)
    for i in range((48,12,0)[L]):
        a=2*pi*i/(48,12,1)[L]
        box('emitter','steel',(156*cos(a),1560,156*sin(a)),(7,326,7))
    if not L:
        for y in range(1420,1720,24):cone('emitter','steel',(0,y,0),160,4)
    cone('cap','steel',(0,1785,0),45,77)
    cone('cap','paint',(0,1830,0),270.5,60,93,n=8 if form else None)
def build():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    {'pair':table,'family':table,'wicker':wicker,'shade':shade,'tower':tower,'gas':grill,'kettle':grill}.get(name,chair)()
    mats={}
    for m,hex in dict(steel='c1c5c8',rubber='252628',paint='725342',resin='386886',wood='aa3937',weave='725342',cloth='c4b99d',thread='eee8d8').items():
        mat=mats[m]=bpy.data.materials.new(m)
        mat.use_nodes=True
        bs=mat.node_tree.nodes.get('Principled BSDF').inputs
        bs['Base Color'].default_value=[(a/255)**2.2 for a in bytes.fromhex(hex)]+[1]
        bs['Metallic'].default_value=float(m=='steel')
        bs['Roughness'].default_value=dict(steel=.33,wood=.57,cloth=.89,resin=.41).get(m,.48)
    # Seat and grip heights stay fixed. Set only extremal rim and foot vertices to the datum.
    verts=[v for p in parts.values() for v in p['mesh'].verts]
    for axis,(lo,hi) in enumerate([(-W/2,W/2),(0,H),(-D/2,D/2)]):
        a,b=[fn(v.co[axis] for v in verts) for fn in (min,max)]
        for v in verts:
            t=v.co[axis]
            v.co[axis]=lo if t==a else hi if t==b else min(hi,max(lo,t))
    cost={}
    for k,p in parts.items():
        bm=p.pop('mesh')
        for v in bm.verts:
            x,y,z=v.co;v.co=V((x,-z,y))*.001
        bmesh.ops.triangulate(bm,faces=list(bm.faces))
        bm.normal_update()
        mesh=bpy.data.meshes.new(k)
        bm.to_mesh(mesh);bm.free()
        for m in p['slots']:mesh.materials.append(mats[m])
        ob=bpy.data.objects.new(f"part__{k}__{p['slots'][0]}__l{L}",mesh)
        bpy.context.collection.objects.link(ob)
        cost[k]=len(mesh.polygons)
    path=out/f'{name}-{form}-{L}'
    print('COST',path.name,sum(cost.values()),flush=True)
    bpy.ops.export_scene.gltf(filepath=str(path)+'.glb',export_format='GLB',export_yup=True,export_cameras=False,export_lights=False)
    path.with_suffix('.json').write_text(json.dumps(dict(parts=parts,feet=feet,model=models[name],cost=cost)))
for name,(W,H,D,grams,cents) in models.items():
    if '--only-muskoka' in sys.argv and name!='muskoka':continue
    for form in range(2):
        for L in range(3):
            parts={};feet={};build()
