"""blender -b -t 2 -P tools/things/3d-printing/parts.py"""
import bpy, bmesh, math, random, os
from math import cos, sin, pi
random.seed(37)
bpy.ops.wm.read_factory_settings(use_empty=True)
material = bpy.data.materials.new('PETG')
material.roughness = .48
v, f, tint = [], [], []
grey, carbon, steel = '929aa1', '303338', 'c1c5c8'

def loft(rows, color=grey, closed=False):
    n = len(rows[0])
    start = len(v)
    for row in rows:
        for x, y, z in row:
            v.append((x*.001, -z*.001, y*.001))
            tint.append(color)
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
    obj = bpy.data.objects.new(name,mesh)
    bpy.context.collection.objects.link(obj)
    mesh.materials.append(material)
    print(name, sum(len(face)-2 for face in f))
    v.clear()
    f.clear()
    tint.clear()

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
box(0,380,358,420,2,2,steel)
part('bracket')

for j in range(3):
    rows = []
    for i in range(23):
        a = i*pi/10+j
        rows.append([((6+.9*cos(b))*cos(a)+16*(j-1),1.6+i*.24+.9*sin(b),
                      (6+.9*cos(b))*sin(a)+3*j-3) for b in [k*pi/3 for k in range(6)]])
    loft(rows)
loft([[(x,h+y,z) for x,y,z in [(-26,0,-10),(26,0,-10),(26,0,2),(26,4,10),(19,0,10),(-26,0,10)]] for h in (0,1)])
part('curls')
bpy.ops.export_scene.gltf(filepath=os.path.abspath('public/assets/things/3d-printing/filament.glb'),
                          export_format='GLB',export_yup=True,export_vertex_color='ACTIVE',export_all_vertex_colors=True)
