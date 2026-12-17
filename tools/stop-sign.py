"""Bake the lettering, border and hardware into a single instanced mesh."""
import bpy
from pathlib import Path
from math import pi,cos,sin
bpy.ops.wm.read_factory_settings(use_empty=True)
verts=[];faces=[];colors=[]
red=0xb31c19;white=0xfffdf3;alloy=0x939c9d
def add(v,f,c):
    k=len(verts);verts.extend(v)
    for face in f:
        faces.append(tuple(k+j for j in face));colors.append(c)
def disc(flat,z,c,back=False):
    r=flat*.5/cos(pi/8)
    pts=[(r*cos((i+.5)*pi/4),-z,2.405+r*sin((i+.5)*pi/4)) for i in range(8)]
    add(pts,[tuple(reversed(range(8))) if back else tuple(range(8))],c)
    return pts
a=disc(.758,.041,alloy,True);b=disc(.758,.046,white)
add(a+b,[(j,(j+1)%8,8+(j+1)%8,8+j) for j in range(8)],alloy)
disc(.709,.0468,red)
# Ontario Reg. 615 s.6, https://www.ontario.ca/laws/images/en/900615_e_files/image036.jpg
# Approximate the drawing in image coordinates. The straight capitals span
# 85 units. Preserve the S and O overshoot and scale from the shortest cap.
from mathutils import Vector
from mathutils.geometry import tessellate_polygon

def contour(start,*segments):
    points=[start]
    for segment in segments:
        if len(segment)==2:
            points.append(segment)
            continue
        a=points[-1]
        b,c,d=segment[:2],segment[2:4],segment[4:]
        for i in range(1,9):
            t=i/8;s=1-t
            points.append(tuple(s**3*a[j]+3*s*s*t*b[j]+3*s*t*t*c[j]+t**3*d[j] for j in (0,1)))
    if points[-1]==start:points.pop()
    return points

def letter(*loops,faces=None):
    scale=.203/85
    rings=[[Vector(((x-183)*scale,(189-y)*scale,0)) for x,y in loop] for loop in loops]
    points=[p for ring in rings for p in ring]
    triangles=[]
    for i,j,k in faces or tessellate_polygon(rings):
        if (points[j]-points[i]).cross(points[k]-points[i]).z<0:j,k=k,j
        triangles.append((i,j,k))
    add([(p.x,-.0477,2.405+p.y) for p in points],triangles,white)

letter(contour((121.5,166.5),(120,154,112,145.5,100,145.5),
    (88,145.5,78.5,155,78.5,167),(78.5,179,85,184,98,190),
    (107,194,111.5,201,111.5,209),(111.5,216,107,221.5,100,221.5),
    (93,221.5,88.5,216,88.5,208),(76.5,208),
    (76.5,223,86,233.5,100,233.5),(113,233.5,123.5,223,123.5,209),
    (123.5,195,116,185,103,179),(95,175,90.5,173,90.5,167),
    (90.5,161,94.5,157.5,100,157.5),(105,157.5,108,161,109.5,166.5)))
# Split the crossbar at both stem corners to avoid collinear triangles.
letter(contour((129.5,146.5),(172.5,146.5),(172.5,157.5),(157,157.5),
    (157,231.5),(145,231.5),(145,157.5),(129.5,157.5)),
    faces=[(0,1,3),(1,2,3),(0,3,6),(0,6,7),(6,3,4),(6,4,5)])
def oval(w,h):
    x,y=203,189
    return contour((x,y-h),(x+.74*w,y-h,x+w,y-.7*h,x+w,y),
        (x+w,y+.7*h,x+.74*w,y+h,x,y+h),(x-.74*w,y+h,x-w,y+.7*h,x-w,y),
        (x-w,y-.7*h,x-.74*w,y-h,x,y-h))
letter(oval(25,44.5),oval(13,32.5)[::-1])
letter(contour((242.5,146.5),(267,146.5),(281,146.5,289.5,156,289.5,170.5),
    (289.5,185,280,194.5,267,194.5),(254.5,194.5),(254.5,231.5),(242.5,231.5)),
    contour((254.5,158.5),(254.5,182.5),(267,182.5),
    (274,182.5,277.5,178,277.5,170.5),(277.5,163,274,158.5,267,158.5)))
for z in [2.145,2.665]:
    # Rear clamp connects the two visible bolts to the 68 mm post.
    add([(x,-d,z+h) for h in [-.022,.022] for d in [.024,.042] for x in [-.054,.054]],
        [(0,2,3,1),(4,5,7,6),(0,1,5,4),(2,6,7,3),(1,3,7,5),(0,4,6,2)],alloy)
    for radius,d,c in [(.014,.048,0x737879),(.009,.049,0xc5c7c3)]:
        add([(radius*cos(i*pi/5),-d,z+radius*sin(i*pi/5)) for i in range(10)],[range(10)],c)
mesh=bpy.data.meshes.new('Reflective face');mesh.from_pydata(verts,[],faces)
attr=mesh.color_attributes.new(name='Color',domain='CORNER',type='BYTE_COLOR')
for f,c in zip(mesh.polygons,colors):
    for i in f.loop_indices:attr.data[i].color=tuple(((c>>s&255)/255)**2.2 for s in (16,8,0))+(1,)
bpy.context.collection.objects.link(bpy.data.objects.new('Stop',mesh))
bpy.ops.export_scene.gltf(filepath=str(Path(__file__).resolve().parents[1]/'public/assets/stop.glb'),export_format='GLB',export_materials='NONE',export_vertex_color='ACTIVE')
