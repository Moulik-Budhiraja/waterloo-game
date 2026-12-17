"""Round door control and red wall station on the EIT north entrance pier.

blender --background --factory-startup --python-exit-code 1 --python tools/door-control.py
Metres. Built with the wall at y=0 and the faces toward -Y, so the GLB has the
wall at z=0 and +Z toward the visitor. Sizes come from the museum's 2021 tour.
See tools/world/findings/fix-sector-0_-1-model-1/README.md.
"""
import bpy,bmesh,math,os,sys
from mathutils import Vector

out=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','public','assets','door-control.glb')
if '--' in sys.argv:out=sys.argv[sys.argv.index('--')+1]
bpy.ops.wm.read_factory_settings(use_empty=True)

def paint(name,hexa,rough,metal=0):
    m=bpy.data.materials.new(name);m.use_nodes=True
    s=m.node_tree.nodes['Principled BSDF']
    rgb=[((hexa>>k)&255)/255 for k in (16,8,0)]
    s.inputs['Base Color'].default_value=[*(c/12.92 if c<.04045 else ((c+.055)/1.055)**2.4 for c in rgb),1]
    s.inputs['Roughness'].default_value=rough;s.inputs['Metallic'].default_value=metal
    return m
steel=paint('Stainless',0xbab1a5,.38,.4)
etch=paint('Etched',0x948d84,.7,.2)
line=paint('Line',0x4b4a49,.75)
seal=paint('Seal',0x242526,.85)
red=paint('Red',0xa3222b,.5)
pale=paint('Pale',0xdccfc4,.6)

def obj(name,mats,make,smooth=True):
    bm=bmesh.new();make(bm)
    bmesh.ops.recalc_face_normals(bm,faces=bm.faces)
    me=bpy.data.meshes.new(name);bm.to_mesh(me);bm.free()
    for m in mats:me.materials.append(m)
    o=bpy.data.objects.new(name,me);bpy.context.collection.objects.link(o)
    if smooth:
        bpy.context.view_layer.objects.active=o;o.select_set(True)
        bpy.ops.object.shade_smooth_by_angle(angle=math.radians(35));o.select_set(False)
    return o

def lathe(bm,profile,n=48,mat=0):
    """Profile of (radius, distance from the wall). Radius 0 closes on the axis."""
    rings=[]
    for r,d in profile:
        rings.append([bm.verts.new((0,-d,0))] if r==0 else
            [bm.verts.new((r*math.cos(2*math.pi*i/n),-d,r*math.sin(2*math.pi*i/n))) for i in range(n)])
    for a,b in zip(rings,rings[1:]):
        for i in range(n):
            j=(i+1)%n
            v=[a[i%len(a)],a[j%len(a)],b[j%len(b)],b[i%len(b)]]
            f=bm.faces.new(list(dict.fromkeys(v)));f.material_index=mat

def slab(bm,x,z,w,h,d0,d1,r,mat=0,edge=0):
    """Rounded rectangle standing from d0 to d1, with a small front chamfer."""
    def loop(inset,d):
        p=[]
        for k,(sx,sz) in enumerate([(1,1),(-1,1),(-1,-1),(1,-1)]):
            q=max(r-inset,.0002)
            for i in range(5):
                a=math.pi/2*(k+i/4)
                p.append(bm.verts.new((x+sx*(w/2-inset-q)+q*math.cos(a),-d,z+sz*(h/2-inset-q)+q*math.sin(a))))
        return p
    loops=[loop(0,d0),loop(0,d1-edge)]
    if edge:loops.append(loop(edge,d1))
    for a,b in zip(loops,loops[1:]):
        for i in range(len(a)):
            j=(i+1)%len(a);bm.faces.new((a[i],a[j],b[j],b[i])).material_index=mat
    for l in (loops[0],loops[-1]):bm.faces.new(l).material_index=mat

R=.076          # nominal 6 inch face; the photograph reads 143 to 149 mm
FRONT=.028
# Fixed escutcheon with the rubber seal that the pressed face closes against.
def base(bm):
    lathe(bm,[(0,0),(.066,0),(.066,.0105),(.065,.012),(.058,.012)])
    lathe(bm,[(.058,.012),(.058,.0242),(0,.0242)],mat=1)
obj('ControlBase',[steel,seal],base)
# The moving face is a pressed cup, 1.5 mm sheet with a turned rim.
def face(bm):
    lathe(bm,[(0,FRONT-.0015),(R-.004,FRONT-.0015),(R-.0015,FRONT-.004),(R-.0015,.0185),(R,.0185),
        (R,FRONT-.0035),(R-.0005,FRONT-.0018),(R-.0016,FRONT-.0006),(R-.0035,FRONT),(0,FRONT)])
    # One pale band and one dark line are all that can be read below centre.
    slab(bm,0,-.017,.078,.009,FRONT,FRONT+.00015,.001,1)
    slab(bm,0,-.033,.08,.0022,FRONT,FRONT+.00015,.0008,2)
obj('ControlFace',[steel,etch,line],face)
# Red station above, pale verticals either side of a darker central bar.
def station(bm):
    slab(bm,0,0,.084,.117,0,.034,.005,0,.003)
    slab(bm,0,-.004,.034,.085,.034,.041,.004,0,.002)
    for x in (-.034,-.0215,.0215,.034):slab(bm,x,0,.0032,.107,.034,.0344,.001,1)
obj('Station',[red,pale],station)

bpy.ops.export_scene.gltf(filepath=os.path.abspath(out),export_format='GLB',export_yup=True,export_apply=True)
for o in bpy.data.objects:
    o.data.calc_loop_triangles();print(o.name,len(o.data.loop_triangles),'tris',[round(v*1000,2) for v in o.dimensions],'mm')
