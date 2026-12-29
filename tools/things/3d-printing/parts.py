"""blender -b -t 2 -P tools/things/3d-printing/parts.py"""
import bpy, bmesh, math, random, os
from math import cos, sin, pi
random.seed(37)
bpy.ops.wm.read_factory_settings(use_empty=True)
material = bpy.data.materials.new('PETG')
material.roughness = .48
v, f, tint, floors = [], [], [], []
grey, carbon, steel = '929aa1', '303338', 'c1c5c8'

def loft(rows, color=grey, closed=False):
    n = len(rows[0])
    start = len(v)
    floor = min(y for row in rows for x,y,z in row)
    for row in rows:
        for x, y, z in row:
            v.append((x*.001, -z*.001, y*.001))
            tint.append(color)
            floors.append(floor*.001)
    for j in range(len(rows) if closed else len(rows)-1):
        for i in range(n):
            a, b = start+j*n, start+((j+1)%len(rows))*n
            k = (i+1)%n
            f.append((a+i, a+k, b+k, b+i))
    if not closed:
        f.extend([list(reversed(range(start,start+n))), list(range(len(v)-n,len(v)))])

def part(name):
    mesh = bpy.data.meshes.new(name)
    mesh.from_pydata(v, [], f)
    bm = bmesh.new()
    bm.from_mesh(mesh)
    bmesh.ops.recalc_face_normals(bm, faces=list(bm.faces))
    bm.to_mesh(mesh)
    bm.free()
    mesh.update()
    attr = mesh.color_attributes.new(name='Tint', type='BYTE_COLOR', domain='POINT')
    for i,c in enumerate(tint):
        attr.data[i].color_srgb = (*[int(c[k:k+2],16)/255 for k in (0,2,4)],1)
    base = mesh.attributes.new(name="_BASE", type="FLOAT", domain="POINT")
    for i,y in enumerate(floors):
        base.data[i].value = y
    obj = bpy.data.objects.new(name,mesh)
    bpy.context.collection.objects.link(obj)
    mesh.materials.append(material)
    print(name, sum(len(face)-2 for face in f))
    v.clear()
    f.clear()
    tint.clear()
    floors.clear()

# A sprung C with flared lips and two chamfered mounting ears.
outline = [(30,-12),(27,-15),(-27,-15),(-30,-12),(-30,-8),(-27,-6),(-14,-6)]
# Opening faces the operator. Trace the outside and inside arcs in reverse.
outer = [(15*cos(i*pi/24),15*sin(i*pi/24)) for i in range(-3,10)]
inner = [(10*cos(i*pi/24),10*sin(i*pi/24)) for i in range(8,-33,-1)]
outline = outline[:6]+[(-outer[0][0],-6)]+[(-x,z) for x,z in outer]+[(-5,15),(-3.8,12)]
outline += [(-x,z) for x,z in inner]+[(3.8,12),(5,15)]+outer[::-1]+[(outer[0][0],-6),(27,-6)]
loft([[(x,y,z) for x,z in outline] for y in (0,15)])
part('clip')

def ring(a,b,z,t,color,n=20):
    loft([[(r*cos(i*2*pi/n),r*sin(i*2*pi/n),h) for r,h in
          [(a,z-t/2),(b,z-t/2),(b,z+t/2),(a,z+t/2)]] for i in range(n)],color,True)
ring(9,25,0,17,carbon)
ring(25,55,0,14,grey)
for z in [-9,9]:
    ring(56,60,z,2,carbon)
    ring(9,12,z,1.6,steel)
    for j in range(6):
        a = j*pi/3
        loft([[(x*cos(a)-y*sin(a),x*sin(a)+y*cos(a),h) for x,y in
               [(21,-5),(57,-2),(57,2),(21,5)]] for h in (z-.8,z+.8)],steel if j==0 else carbon)
part('reel')

# Folded steel bracket bolts through the rear of the pedestal and carries
# the axle. Its origin, unlike the rotating reel, is the machine origin.
def box(x,y,z,w,h,d,c):
    loft([[(x+a*w/2,y+b*h/2,z+t*d/2) for a,b in
           [(-1,-1),(1,-1),(1,1),(-1,1)]] for t in [-1,1]], c)
box(207,1196,9,34,8,60,carbon)
box(210,1274,9,12,148,24,steel)
box(241,1357,9,74,18,24,carbon)
loft([[(271+8.9*cos(i*pi/8),1357+8.9*sin(i*pi/8),z) for i in range(16)]
      for z in (21,46)],steel)
# Recessed charcoal liner contrasts with pale PLA under the shelf.
box(0,385,195,418,.4,312,carbon)
box(0,380,358,420,2,2,steel)
part('bracket')

# The pedestal top below is 1078 mm. Rails surround the 312 x 332
# opening, with 6 mm clearance to the twin plate on all four sides.
for sign in [-1,1]:
    box(sign*190.5,1135,0,69,114,430,'424952')
    box(0,1135,sign*190.5,312,114,49,'424952')
    box(sign*158,1192,0,4,1,328,steel)
# Timing belt, tensioners and individual teeth behind the carriage.
box(0,1532,-46,340,9,3,carbon)
for i in range(41):
    box(-160+i*8,1532,-43,4,8,3,carbon)
for x in (-171,171):
    loft([[(x+8*cos(i*pi/8),y,-46+8*sin(i*pi/8)) for i in range(16)]
          for y in (1526,1538)],steel)
part('well')

box(289,1357,0,18,26,32,carbon)
loft([[(x,1357+8.9*cos(i*pi/8),8.9*sin(i*pi/8)) for i in range(16)]
      for x in (298,325)],steel)
box(0,385,195,418,.4,312,carbon)
box(0,380,358,420,2,2,steel)
part('side-bracket')
box(0,1419,0,300,20,320,'71787d')
part('wide-plate')

for j in range(3):
    rows = []
    for i in range(23):
        a = i*pi/10+j
        rows.append([((6+.9*cos(b))*cos(a)+16*(j-1),1.6+i*.24+.9*sin(b),
                      (6+.9*cos(b))*sin(a)+3*j-3) for b in [k*pi/3 for k in range(6)]])
    loft(rows)
loft([[(x,h+y,z) for x,y,z in [(-26,0,-10),(26,0,-10),(26,0,2),(26,4,10),(19,0,10),(-26,0,10)]] for h in (0,1)])
part('curls')
# Product geometry in catalogue millimetres. The slicer caps each separate
# vertical extrusion at its actual start height (including elevated shoes).
white = 'e6e3d9'
def slab(points, low, high, c=white):
    loft([[(x,y,z) for x,z in points] for y in (low,high)], c)

def rect(x,z,w,d,low,high,c=white,bevel=0):
    a,b = w/2,d/2
    outline = [(-a,-b),(a,-b),(a,b),(-a,b)]
    if bevel:
        outline = [(-a+bevel,-b),(a-bevel,-b),(a,-b+bevel),(a,b-bevel),
                   (a-bevel,b),(-a+bevel,b),(-a,b-bevel),(-a,-b+bevel)]
    slab([(x+i,z+j) for i,j in outline],low,high,c)

def circle(r,x=0,z=0,n=32):
    return [(x+r*cos(i*2*pi/n),z+r*sin(i*2*pi/n)) for i in range(n)]

def wall(outside,inside,low,high,c=white):
    loft([[(x,low,z),(x,high,z),(u,high,w),(u,low,w)]
          for (x,z),(u,w) in zip(outside,inside)],c,True)

def bore(x,z,w,d,r,low,high):
    outline = [(x+w/2*cos(a)/max(abs(cos(a)),abs(sin(a))),
                z+d/2*sin(a)/max(abs(cos(a)),abs(sin(a)))) for a in [i*pi/8 for i in range(16)]]
    wall(outline,circle(r,x,z,16),low,high)

def tray(w,d,h,cols=1,rows=1):
    rect(0,0,w,d,0,2)
    for j in range(rows+1):
        rect(0,(d-2)*(j/rows-.5),w,2,2,h)
    for i in range(cols+1):
        rect((w-2)*(i/cols-.5),0,2,d-4,2,h)

# Feet share a single rail. The pivot lies on the underside of the shoe.
def web(name,top,z,base=0):
    part(name)
    for x in [-12,-4,4,12]:
        rect(x,z,2,6,base+2,top,grey)
    rect(0,z,26,6,base,base+2,grey)
    part(name+'-web')
    for x in [-12,-4,4,12]:
        rect(x,z,2,2,top-.15,top,'fff9e8')
    part(name+'-scars')

for x in [-30,30]:
    bore(x,0,30,60,4,0,5)
rect(0,-20,30,20,0,5)
rect(0,-23,40,14,5,43,bevel=3)
rect(0,4,40,52,43,48,bevel=4)
for x in [-17,17]:
    rect(x,5,6,48,48,50)
web('camera-mount',43,23)

# Two shallow shells with a recessed lip, hinge barrels and a thumb catch.
def rounded(r,c):
    return [(u*c+r*cos(a),v*c+r*sin(a)) for i,(u,v) in enumerate([(1,1),(-1,1),(-1,-1),(1,-1)])
            for a in [(i+j/5)*pi/2 for j in range(6)]]
slab(rounded(8,25),0,2)
wall(rounded(10,25),rounded(6,25),2,18)
wall(rounded(7,25),rounded(6,25),18,20)
wall(rounded(10,25),rounded(6,25),20,23)
slab(rounded(9,25),23,25)
for x in [-17,17]:
    rect(x,-32,16,6,16,22,grey,1)
rect(0,33,18,4,15,21,grey,1)
part('earbud-case')
for sign in [-1,1]:
    x=z=sign*26
    # Cardinal tips at exact catalogue bounds.
    teeth = [(x+r*cos(a),z+r*sin(a)) for i in range(12)
             for a,r in [(i*pi/6+j*pi/24,r) for j,r in enumerate([34,34,29,29])]]
    wall(teeth,circle(23,x,z,48),0,10)
    wall(circle(10,x,z,16),circle(5,x,z,16),0,15)
    for i in range(6):
        a=i*pi/3
        slab([(x+u*cos(a)-b*sin(a),z+u*sin(a)+b*cos(a))
              for u,b in [(9,-3),(24,-3),(24,3),(9,3)]],0,8)
part('gear-set')
for sign in [-1,1]:
    for z in [-15,15]:
        bore(sign*25,z,40,30,3,0,4)
    for i in range(2):
        z=-22.5+30*i+(15 if sign==1 else 0)
        rect(sign*4,z,8,14,0,6)
        loft([[(6*cos(a),6+6*sin(a),t) for a in [j*pi/8 for j in range(16)]]
              for t in (z-7,z+7)])
loft([[(2*cos(a),6+2*sin(a),t) for a in [j*pi/8 for j in range(16)]] for t in (-30,30)],steel)
part('hinge-pair')
rect(0,0,70,40,0,4,bevel=5)
rect(0,-15,32,10,4,30)
rect(0,0,32,38,30,35,bevel=3)
rect(0,16,30,6,35,40)
web('desk-hook',30,12,4)
rect(0,0,110,80,0,6,bevel=8)
rect(0,-16,88,10,6,90,bevel=3)
rect(0,7,86,36,25,30)
for x in [-31,31]:
    rect(x,21,22,8,30,39)
web('phone-stand',25,17,6)
slab(circle(45),0,6)
wall(circle(12,0,-18),circle(8,0,-18),6,90)
rect(0,0,44,60,90,100,bevel=8)
web('watch-stand',90,21,6)
rect(0,0,60,30,0,8,bevel=7)
for i in range(4):
    slab(circle(13-i),8+i*5.5,13.5+i*5.5)
part('bottle-stopper')
slab([(-45,-7),(-42,-10),(45,-10),(45,-4),(-38,-4),(-38,4),(40,4),(43,1),(45,3),(45,10),(-42,10),(-45,7)],0,12)
part('bag-clip')
star=[((45 if i%2==0 else 27)*cos(i*pi/8),(45 if i%2==0 else 27)*sin(i*pi/8)) for i in range(16)]
for a,b,y,h in [(1,.89,0,3),(.97,.94,3,20)]:
    wall([(x*a,z*a) for x,z in star],[(x*b,z*b) for x,z in star],y,h)
part('cookie-cutter')
wall(circle(12),circle(9),0,40)
loft([[(r*cos(a),y,r*sin(a)) for r,y in [(12,40),(65,120),(62,120),(9,40)]]
      for a in [j*pi/16 for j in range(32)]],white,True)
part('funnel')
wall(circle(10),circle(4),0,14)
slab([((20 if i%2==0 else 17)*cos(i*pi/16),(20 if i%2==0 else 17)*sin(i*pi/16)) for i in range(32)],14,30)
part('knob')
slab(circle(45),0,4)
wall(circle(45),circle(42),4,110)
part('pen-cup')
tray(180,60,30,7)
part('pill-organizer')
slab(circle(80),0,3)
wall(circle(80),circle(76),3,20)
part('plant-saucer')
slab([(35,6)]+[(35*cos(i*pi/16),20*sin(i*pi/16)) for i in range(2,31)]+[(35,-6),(35,-3)]+
     [(29*cos(i*pi/16),14*sin(i*pi/16)) for i in range(30,1,-1)]+[(35,3)],0,10)
part('shower-hook')
rect(0,0,60,25,0,3,bevel=3)
for z in [-11,11]:
    rect(0,z,60,3,3,17)
rect(-28,0,4,19,3,17)
rect(-14,0,32,25,17,20)
rect(20,0,20,25,17,20)
part('whistle')
tray(150,90,25,6,2)
part('battery-tray')
tray(180,180,20)
for x in [-75,75]:
    for z in [-75,75]:
        rect(x,z,10,10,2,180)
for j in range(5):
    rect(0,0,180-22*j,180-22*j,180+j*4,184+j*4)
part('bird-feeder')

rect(0,0,60,40,0,8,carbon,3)
for x in [-20,0,20]:
    for z in [-10,10]:
        wall(circle(6,x,z,12),circle(3,x,z,12),8,15,'c99950')
part('inserts')

# Moving control samples. Local origin is the motion pivot.
ring(31,40,0,7,carbon,24)
ring(3,10,0,9,steel)
for i in range(6):
    a=i*pi/3
    loft([[(x*cos(a)-y*sin(a),x*sin(a)+y*cos(a),h) for x,y in
          [(9,-4),(33,-2),(33,2),(9,4)]] for h in (-3,3)],'e57830' if i==0 else grey)
part('wheel')
box(0,0,0,74,42,22,carbon)
box(-17,22,0,18,8,16,grey)
ring(11,16,15,10,steel)
ring(3,11,15,7,'397bbc')
part('cradle')
rect(0,20,40,40,0,4,grey,2)
rect(0,36,12,5,4,7,carbon)
part('lid')

bpy.ops.export_scene.gltf(filepath=os.path.abspath('public/assets/things/3d-printing/filament.glb'),
                          export_format='GLB',export_attributes=True,export_yup=True,export_vertex_color='ACTIVE',export_all_vertex_colors=True)
