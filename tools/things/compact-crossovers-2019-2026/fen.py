"""Run from the repo root with blender -b -t 4 --factory-startup -P tools/things/compact-crossovers-2019-2026/fen.py"""
import bpy, bmesh, math
from pathlib import Path
from mathutils import Vector
from math import sin, cos, pi

bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
scene.unit_settings.system = 'METRIC'

def material(name, rgb, roughness, metallic=0, alpha=1):
    m = bpy.data.materials.new(name)
    colour = [((int(rgb[i:i+2],16)/255+.055)/1.055)**2.4 for i in (0,2,4)]
    m.diffuse_color = (*colour,alpha)
    m.metallic, m.roughness = metallic, roughness
    m.use_nodes = True
    shader = m.node_tree.nodes.get('Principled BSDF')
    for key, val in [('Base Color',m.diffuse_color),('Metallic',metallic),('Roughness',roughness),('Alpha',alpha)]:
        shader.inputs[key].default_value = val
    return m

paint = material('Pearl','E7E9E6',.24,.24)
glass = material('Glass','ACC3CE',.08,0,.24)
rubber = material('Rubber','212124',.78)
cloth = material('Cloth','414347',.9)
metal = material('Satin','A7AAAC',.32,.52)
trim = material('Cladding','343639',.64)
dark = material('Recess','101319',.52)
lens = material('Lens','BFCFDC',.16,.4)
red = material('Garnet','AC1524',.19,.3)
amber = material('Reflector','E88125',.24)

def xyz(p):
    x,y,z = p
    return Vector((x,-z,y))

def node(name, at, parent=None, data=None):
    ob = bpy.data.objects.new(name,data)
    scene.collection.objects.link(ob)
    ob.parent = parent
    ob.location = xyz(at)
    return ob

def mesh(name, mat, verts, faces, bevel=0, parent=None, smooth=False):
    data = bpy.data.meshes.new(name)
    data.from_pydata([xyz(v) for v in verts],[],faces)
    data.materials.append(mat)
    bm = bmesh.new()
    bm.from_mesh(data)
    bmesh.ops.recalc_face_normals(bm,faces=list(bm.faces))
    bm.normal_update()
    if bevel:
        bmesh.ops.bevel(bm,geom=list(bm.edges),offset=bevel,segments=2,clamp_overlap=True,profile=.5)
    bm.to_mesh(data)
    bm.free()
    for f in data.polygons:
        f.use_smooth = smooth
    return node(name,(0,0,0),parent,data)

def loft(name, mat, rings, bevel=0, parent=None, loop=False, smooth=False):
    n = len(rings[0])
    length = len(rings)*n
    faces = [] if loop else [list(range(n)),list(range(length-n,length))]
    for i in range(0,length if loop else length-n,n):
        for j in range(n):
            a,b = i+j,i+(j+1)%n
            faces.append((a,b,(b+n)%length,(a+n)%length))
    return mesh(name,mat,sum(rings,[]),faces,bevel,parent,smooth)

def box(name, mat, x,y,z, w,h,d, bevel=0, parent=None):
    return loft(name,mat,[[(x+i*w/2,y+j*h/2,z+k*d/2) for i,j in [(-1,-1),(1,-1),(1,1),(-1,1)]] for k in (-1,1)],bevel,parent)

def bar(name,mat,a,b,r,parent=None,n=8):
    v = (Vector(b)-Vector(a)).normalized()
    u = v.orthogonal().normalized()
    w = v.cross(u)
    return loft(name,mat,[[Vector(p)+r*(cos(2*pi*i/n)*u+sin(2*pi*i/n)*w) for i in range(n)] for p in (a,b)],parent=parent)

def revolve(name,mat,profile,side,parent,n=32):
    loft(name,mat,[[(side*x,r*cos(2*pi*i/n),r*sin(2*pi*i/n)) for x,r in profile] for i in range(n)],parent=parent,loop=True,smooth=True)

def wheel(side,z,label):
    hub = node('Hub_'+label,(side*.8,.365,z))
    node('Contact_'+label,(0,-.365,0),hub)
    revolve('Tyre',rubber,[(-.097,.21),(-.1125,.29),(-.102,.345),(-.08,.365),(.08,.365),(.102,.345),(.1125,.29),(.10,.21)],side,hub)
    revolve('Rim',metal,[(-.095,.216),(.107,.216),(.107,.201),(-.095,.201)],side,hub)
    revolve('Bead',trim,[(.105,.224),(.108,.23),(.105,.234)],side,hub,16)
    bar('Rotor',trim,(-.06,0,0),(.06,0,0),.166,hub,24)
    bar('Cap',metal,(0,0,0),(side*.11,0,0),.055,hub,16)
    for j in range(5):
        a = j*2*pi/5
        for k in (-1,1):
            loft('Fork',metal,[[(side*x,r*cos(t+w),r*sin(t+w)) for x,w in [(.068,-b),(.103,-b),(.103,b),(.068,b)]]
                for r,t,b in [(.04,a,.38),(.115,a+k*.06,.13),(.207,a+k*.27,.055)]],parent=hub)
        y,v = .038*cos(a),.038*sin(a)
        bar('Nut',dark,(side*.11,y,v),(side*.114,y,v),.008,hub,6)

# Stations along each flank follow the wheel openings. The inner return
# closes the wheel well without filling the space between road and floor.
arch = [(-.46,.24),(-.435,.54),(-.36,.7),(-.23,.83),(.23,.83),(.36,.7),(.435,.54),(.46,.24)]
stations = [(-2.24,.32),(-2.13,.26),(-1.95,.24)]
for axle in (-1.35,1.35):
    stations.extend((axle+z,y) for z,y in arch)
    if axle<0: stations.extend([(-.886,.24),(.138,.24),(.142,.24)])
stations.insert(18,(1.124,.83))
stations.extend([(1.97,.24),(2.13,.28),(2.24,.34)])

def shoulder(z):
    return 1.047+.027*z-.105*max(0,abs(z)-1.9)
def inset(z):
    return max(0,abs(z)-1.94)**2*1.55

box('Floor',dark,0,.282,0,1.10,.164,4.18,.035)
box('CabinTub',trim,0,.525,0,1.13,.36,4.15,.05)
for side,tag in [(-1,'L'),(1,'R')]:
    for axle,end in [(-1.35,'F'),(1.35,'R')]:
        wheel(side,axle,tag+end)
        rings=[]
        for dz,y in arch:
            z=axle+dz
            rings.append([(side*x,h,z+dz*f) for x,h,f in [(.535,y,0),(.93,y,0),(.93,y+.034,.075),(.54,y+.034,.075)]])
        loft('Arch_'+tag+end,trim,rings)
    for name,start,stop in [('Wing',0,11),('FrontDoor',11,13),('RearDoor',13,18),('Quarter',18,len(stations))]:
        rings=[]
        for z,y in stations[start:stop]:
            h=shoulder(z)
            if .889<abs(z)<1.811:
                y+=.021
                if .90<abs(z)<1.80 and not 1.11<abs(z)<1.13:
                    z+=(z-math.copysign(1.35,z))*.029
            w=.923-inset(z)
            rings.append([(side*x,b,z) for x,b in [(.54,y),(w-.055,y),(w-.019,y+.072),(w-.009,y+.55*(h-y)),(w,h-.105),(w-.006,h-.064),(w-.055,h),(.54,h)]])
        loft(name+'_'+tag,paint,rings)
    for z,base in [(-.888,.32),(.14,.32),(1.12,.865)]:
        for a,b in [(base,shoulder(z)-.105),(shoulder(z)-.105,shoulder(z)-.064),(shoulder(z)-.064,shoulder(z))]:
            def edge(y):
                dy=shoulder(z)-y
                x=.868+min(.049,dy*.766)+min(.006,max(0,dy-.064)*.146)-max(0,dy-.105)*.024
                return (side*(x+.001),y,z)
            bar('ShutLine',rubber,edge(a),edge(b),.0025,n=5)
    box('Rocker',trim,.875*side,.276,0,.094,.125,1.79,.025)
    box('SillBlade',metal,.924*side,.292,0,.009,.024,1.63)
    for z in (.033,1.07):
        box('Pocket',trim,.92*side,.965,z,.013,.043,.18,.006)
        box('Pull',paint,.922*side,.965,z,.016,.029,.169,.007)
    bar('MirrorStem',trim,(side*.853,1.07,-.745),(side*.97,1.137,-.72),.035)
    loft('Mirror_'+tag,paint,[[(side*(.987+u*w),1.166+v*h,z)
        for u,v in [(-1,-.48),(-.69,-1),(.68,-1),(1,-.38),(1,.4),(.61,1),(-.66,1),(-1,.46)]]
        for z,w,h in [(-.808,.034,.018),(-.766,.082,.048),(-.68,.093,.055),(-.65,.086,.049)]],smooth=True)
    box('MirrorGlass',metal,side*.987,1.165,-.649,.144,.079,.012,.005)
    for row,z,y,x in [('Front',-.32,.61,.37),('Rear',.69,.64,.46)]:
        node('Entry_'+tag+row,(side*1.61,0,z))
        node('Seat_'+tag+row,(side*x,y,z))
    if side<0:
        box('FuelSeal',trim,-.923,.953,1.714,.008,.142,.157,.004)
        box('FuelDoor',paint,-.9275,.953,1.714,.005,.134,.149,.002)

# Curved bonnet, rising belt line and flat roof with a rolled rain edge.
loft('Bonnet',paint,[[(x*(.867-inset(z)),shoulder(z)+dy,z) for x,dy in
    [(-1,-.104),(-1,0),(-.84,.022),(-.69,.018),(0,.045),(.69,.018),(.84,.022),(1,0),(1,-.104)]]
    for z in [-2.24,-2.13,-1.95,-1.4,-1.02]])
loft('Roof',paint,[[(x*w,h,z) for x,h in [(-1,1.59),(-1,1.626),(-.94,1.66),(-.72,1.676),(0,1.68),(.72,1.676),(.94,1.66),(1,1.626),(1,1.59)]]
    for z,w in [(-.37,.718),(-.24,.747),(1.56,.747),(1.97,.726),(2.045,.697)]],.009)
box('SpoilerLip',trim,0,1.592,1.987,1.38,.035,.13,.015)
box('StopStrip',red,0,1.597,2.05,.42,.023,.014)

def panel(name,mat,points,offset):
    loft(name,mat,[points,[Vector(p)+Vector(offset) for p in points]])
def flank(side,z,y):
    return (side*(.866-.244*(y-1.02)),y,z)
for side,tag in [(-1,'L'),(1,'R')]:
    def sidepanel(name,mat,points):
        panel(name+'_'+tag,mat,[flank(side,z,y) for z,y in points],(-side*.042,0,0))
    sidepanel('Apost',paint,[(-1.087,1.013),(-.956,1.019),(-.268,1.60),(-.382,1.60)])
    sidepanel('Bpost',dark,[(.071,1.04),(.202,1.04),(.202,1.60),(.071,1.60)])
    sidepanel('Cpost',dark,[(1.144,1.07),(1.234,1.07),(1.198,1.60),(1.103,1.60)])
    sidepanel('Dpost',paint,[(1.61,1.083),(2.167,1.075),(1.987,1.60),(1.389,1.60)])
    for name,points in [('FrontPane',[(-.96,1.029),(.075,1.056),(.075,1.6),(-.272,1.6)]),
                        ('RearPane',[(.196,1.056),(1.151,1.082),(1.111,1.6),(.196,1.6)]),
                        ('QuarterPane',[(1.22,1.082),(1.666,1.092),(1.406,1.6),(1.19,1.6)])]:
        outline=[flank(side,z,y) for z,y in points]
        mesh(name+'_'+tag,glass,outline,[(0,1,2,3)])
        for a,b in zip(outline,outline[1:]+outline[:1]): bar('Seal',rubber,a,b,.019)
for name,z0,z1,y in [('Windscreen',-1.074,-.365,1.035),('RearGlass',2.16,2.16-.51*math.tan(math.radians(19)),1.09)]:
    points=[(-.85,y,z0),(.85,y,z0),(.72,1.60,z1),(-.72,1.60,z1)]
    mesh(name,glass,points,[(0,1,2,3)])
    for a,b in zip(points,points[1:]+points[:1]): bar('Gasket',rubber,a,b,.024)

for row,xs,z,y in [('Front',[-.37,.37],-.32,.61),('Rear',[-.46,0,.46],.69,.64)]:
    for i,x in enumerate(xs):
        if x==0: node('Seat_Centre',(x,y,z))
        width=.48 if row=='Front' else .45
        box('Cushion',cloth,x,y-.045,z,width,.156,.47,.046)
        box('Back',cloth,x,y+.226,z+.21,width,.55,.154,.055)
        for dx in (-.065,.065): bar('Post',metal,(x+dx,y+.48,z+.21),(x+dx,y+.59,z+.21),.009)
        box('Headrest_'+row+str(i),cloth,x,y+.613,z+.217,.265,.195,.135,.043)
box('TailCap',paint,0,1.021,2.135,1.56,.146,.215,.041)
box('ParcelShelf',cloth,0,1.062,1.574,1.585,.049,1.04,.019)
box('Dash',trim,0,.898,-.935,1.65,.261,.381,.06)
bar('Column',rubber,(-.37,.892,-.847),(-.37,.957,-.616),.049)
for i in range(20):
    def grip(a): return (-.37+.17*cos(a),.957+.16*sin(a),-.616-.05*sin(a))
    bar('Steering',rubber,grip(i*pi/10),grip((i+1)*pi/10),.019)
for a in (0,pi,1.5*pi): bar('SteeringArm',trim,(-.37,.957,-.616),grip(a),.022)

for end in (-1,1):
    front=end<0
    h=shoulder(2.24*end)
    for side in (-1,1):
        box('BumperReturn',trim,side*.744,.372,end*2.092,.205,.229,.327,.05)
    box('BumperFront' if front else 'BumperRear',trim,0,.397,end*2.112,1.637,.282,.376,.09)
    box('Fascia' if front else 'Liftgate',paint,0,(h+.45)/2,end*2.166,1.575,h-.45,.205,.073)
    box('Skid',metal,0,.318,end*2.291,1.073,.054,.016,.007)
    if front:
        box('Intake',dark,0,.611,-2.269,1.107,.315,.046,.022)
        for i in range(5): box('Louvre',trim,0,.5+.053*i,-2.293,1.03,.015,.011)
        box('Grille',rubber,0,.857,-2.269,.763,.112,.044,.02)
    else:
        box('HatchPull',dark,0,.892,2.272,.28,.062,.029,.012)
        bar('Exhaust',metal,(-.58,.276,2.116),(-.58,.276,2.297),.057,n=20)
        bar('Outlet',dark,(-.58,.276,2.297),(-.58,.276,2.30),.045,n=20)
    for side in (-1,1):
        box('Housing',dark,side*.541,.868,end*2.246,.475,.142,.08,.03)
        # Wrap around the radiused corner to meet the side character line.
        loft('SideLens',lens if front else red,[[(side*(x+u),y,end*z) for u,y in [(-.029,.832),(.004,.832),(.004,top),(-.029,top)]]
            for z,x,top in [(2.027,.916,.856),(2.13,.876,.902),(2.235,.796,.921),(2.271,.747,.922)]])
        box('Headlamp' if front else 'Tail',lens if front else red,side*.541,.874,end*2.279,.446,.095,.031,.014)
        box('Signature',metal if front else red,side*.548,.918,end*2.294,.417,.014,.01)
        box('Marker',amber if front else red,side*.754,.85,end*2.27,.04,.037,.035,.009)
        box('Vent' if front else 'RearReflector',dark if front else red,side*.675,.532,end*2.268,.154,.097 if front else .034,.035,.014)
    box('Badge',metal,0,.859 if front else .996,end*2.292 if front else end*2.27,.09,.032,.005,.002)
    box('PlateMount',trim,0,.602,end*2.294,.305,.152,.012,.004)

# Raised strokes on the badge and tailgate, in metres.
letters={'S':[[(1,1),(0,1),(0,.5),(1,.5),(1,0),(0,0)]],
         'E':[[(1,1),(0,1),(0,0),(1,0)],[(0,.5),(.8,.5)]],
         'F':[[(1,1),(0,1),(0,0)],[(0,.5),(.8,.5)]],
         'N':[[(0,0),(0,1),(1,0),(1,1)]]}
for word,y,z,h,mat in [('SE',.859,-2.2945,.021,dark),('SE',.996,2.2725,.021,dark),('FEN',.766,2.2685,.025,metal)]:
    side=math.copysign(1,z)
    for i,char in enumerate(word):
        for line in letters[char]:
            for a,b in zip(line,line[1:]):
                def stroke(p):
                    return (side*h*((i-(len(word)-1)/2)*1.14+.65*(p[0]-.5)),y+h*(p[1]-.5),z+side*.001)
                bar('Letter',mat,stroke(a),stroke(b),.0014,n=4)

path=Path('public/assets/things')/Path(__file__).parent.name/'fen.glb'
bpy.ops.export_scene.gltf(filepath=str(path.resolve()),export_format='GLB',export_yup=True,export_texcoords=False)
