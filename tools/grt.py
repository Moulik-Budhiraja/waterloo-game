"""Low-floor Waterloo bus, in metres. Front +X, curb side +Z after export.
Body proportions estimated from commons.wikimedia.org/wiki/File:GRT_iXpress_21002.jpg
Door and axle stations match the walkable game chassis.
"""
from pathlib import Path
import bpy, bmesh
from math import pi, sin, cos, sqrt
from mathutils import Vector
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.context.scene.unit_settings.system='METRIC'
def finish(name,h,r=.43,m=.0):
    a=bpy.data.materials.new(name)
    a.use_nodes=True
    a.use_backface_culling=False
    bs=a.node_tree.nodes.get('Principled BSDF').inputs
    bs['Base Color'].default_value=tuple((v/255)**2.2 for v in bytes.fromhex(h))+(1,)
    bs['Roughness'].default_value=r
    bs['Metallic'].default_value=m
    return a
paint=finish('Porcelain enamel','f6f5ec',.32,.09)
grey=finish('Skirt','a9afb2',.48,.24)
seal=finish('Rubber trim','191e24',.72)
ink=finish('Recess','090f17',.45)
alloy=finish('Brushed metal','bdc8d1',.32,.48)
blue=finish('Transit blue','21529d',.39)
amber=finish('Amber reflector','f69525',.22)
red=finish('Stop light','b62018',.23)
lamp=finish('Headlamp','ffe5af',.2)
group='Body'
def xyz(p):return Vector((p[0],-p[2],p[1]))
def mesh(v,f,m,smooth=False):
    d=bpy.data.meshes.new(group)
    d.from_pydata([xyz(a) for a in v],[],f)
    bm=bmesh.new();bm.from_mesh(d)
    bmesh.ops.recalc_face_normals(bm,faces=bm.faces[:])
    bm.to_mesh(d);bm.free()
    if smooth:
        for poly in d.polygons:poly.use_smooth=True
    o=bpy.data.objects.new(group,d)
    bpy.context.collection.objects.link(o);d.materials.append(m)
    return o
def box(m,x,y,z,w,h,d,b=.0):
    o=mesh([(x+i*w/2,y+j*h/2,z+k*d/2) for k in (-1,1) for j in (-1,1) for i in (-1,1)],
      [(0,1,3,2),(4,6,7,5),(0,4,5,1),(2,3,7,6),(0,2,6,4),(1,5,7,3)],m)
    if b:
        mod=o.modifiers.new('Radius','BEVEL');mod.width=b;mod.segments=4 if b>.035 else 2;mod.harden_normals=True
        o.modifiers.new('Panel normals','WEIGHTED_NORMAL')
def rod(m,r,*pts,n=9):
    for a,b in zip(pts,pts[1:]):
        v=xyz(b)-xyz(a)
        bpy.ops.mesh.primitive_cylinder_add(vertices=n,radius=r,depth=v.length+r*.35,location=(xyz(a)+xyz(b))/2)
        o=bpy.context.object;o.name=group;o.rotation_euler=v.to_track_quat('Z','Y').to_euler();o.data.materials.append(m)
        for p in o.data.polygons:p.use_smooth=len(p.vertices)==4
def sheet(m,rows):
    mesh([p for row in rows for p in row],[(i,i+1,i+3,i+2) for i in range(0,2*len(rows)-2,2)],m,True)
def text(s,m,x,y,z,width,h,k,shear=0):
    bpy.ops.object.text_add(location=xyz((x,y,z)),rotation=(pi/2,0,0 if k>0 else pi))
    o=bpy.context.object;o.name=group;o.data.body=s;o.data.align_x='CENTER';o.data.align_y='CENTER'
    o.data.materials.append(m);o.data.resolution_u=5
    o.data.shear=shear
    bpy.context.view_layer.update()
    o.scale.x=width/o.dimensions.x;o.scale.y=h/o.dimensions.y
def assemble():
    bpy.ops.object.select_all(action='DESELECT')
    parts=[o for o in bpy.context.scene.objects if o.name.startswith(group)]
    for o in parts:o.select_set(True)
    bpy.context.view_layer.objects.active=parts[0]
    bpy.ops.object.convert(target='MESH');bpy.ops.object.join()
    o=bpy.context.object;o.name=group
    bpy.ops.object.transform_apply(location=True,rotation=True,scale=True)
    o.data.calc_loop_triangles()
    print(group,len(o.data.loop_triangles),tuple(o.dimensions))
# Rounded crown, roof equipment and end caps.
box(paint,-.116,2.927,0,11.91,.29,2.575,.136)
box(grey,-2.24,3.142,0,4.94,.23,2.012,.109)
for k in [-1,1]:
    box(paint,-.113,2.731,1.244*k,11.92,.472,.117,.052)
    box(seal,-.135,2.547,1.302*k,11.761,.041,.021,.009)
    box(grey,-2.24,3.203,.994*k,4.748,.038,.038,.009)
    for x in [-5.71,-3.44,-.05,3.14,5.42]:
        box(seal,x,2.909,1.298*k,.127,.066,.02,.009)
        box(amber,x,2.91,1.309*k,.108,.047,.019,.008)
    for i in range(11):box(seal,-5.439,1.53+.067*i,1.299*k,.941,.032,.022,.008)
    # Meniscus around each wheel. Build only the sheet above the cutout.
    for x in [-2.754,3.462]:
        angles=[pi*i/24 for i in range(25)]
        sheet(paint,[[(x+.55*cos(a),.50+.55*sin(a),k*1.289),(x+.55*cos(a),1.286,k*1.289)] for a in angles])
        sheet(seal,[[(x+.55*cos(a),.50+.55*sin(a),k*z) for z in (1.145,1.293)] for a in angles])
    for a,b in [(-6.016,-3.304),(-2.204,2.912),(4.012,5.964)]:
        cuts=[(a,b)]
        if k>0:
            for q in [-1.551,5.278]:
                cuts=[(l,r) for lo,hi in cuts for l,r in [(lo,min(hi,q-.574)),(max(lo,q+.574),hi)] if r-l>.001]
        for l,r in cuts:
            u=(l+r)/2;w=r-l
            box(paint,u,.899,k*1.241,w,.78,.096,.009)
            box(grey,u,.345,k*1.242,w,.36,.095,.012)
            box(seal,u,.543,k*1.291,w,.048,.024,.007)
            box(alloy,u,.556,k*1.305,w,.01,.009)
            for i in range(1,round(w/1.08)):
                q=l+i*w/round(w/1.08)
                box(seal,q,.35,k*1.291,.009,.31,.008)
                box(alloy,q+.065,.469,k*1.296,.082,.021,.009)
    for x in [2.719,4.296,-3.513]:
        box(amber,x,1.151,k*1.302,.099,.042,.018,.008)
    box(paint,-5.365,1.88,k*1.233,1.332,1.34,.106,.033)
    # Wrap the forward pillars around the windshield.
    levels=[(.944,6.097,1.182),(1.126,6.099,1.186),(2.40,5.966,1.157),(2.898,5.825,1.109),(2.99,5.77,1.071)]
    for (lo,a,w),(hi,b,v) in zip(levels,levels[1:]):
        sheet(paint,[[(a-.169*(1-cos(t)),lo,k*(w+(1.294-w)*sin(t))),(b-.169*(1-cos(t)),hi,k*(v+(1.294-v)*sin(t)))] for t in [j*pi/16 for j in range(9)]])
        sheet(paint,[[(a-.169,lo,k*1.294),(b-.169,hi,k*1.294)],[(5.838,lo,k*1.294),(5.838,hi,k*1.294)]])
    rod(seal,.038,*[(a+.003,y,k*w) for y,a,w in levels])
    mirror=2.157 if k>0 else 1.468
    mount=2.46 if k>0 else 1.195
    rod(seal,.024,(5.83,mount,k*1.28),(5.993,mount+.03,k*1.48),(6.089,mirror+k*.113,k*1.519))
    box(seal,6.069,mirror,k*1.515,.136,.322,.213,.055)
    box(alloy,6.002,mirror+.002,k*1.515,.014,.268,.174,.006)
    box(amber,6.136,mirror-.085,k*1.515,.01,.053,.147,.004)
    # Fairing, chrome bezels and recessed lenses.
    box(grey,6.09,.732,k*1.027,.074,.502,.373,.036)
    for y,r,col in [(.643,.113,lamp),(.862,.06,amber)]:
        for dx,rad,mat in [(0,r,seal),(.012,r*.9,alloy),(.022,r*.75,col)]:
            rod(mat,rad,(6.105+dx,y,k*1.046),(6.125+dx,y,k*1.046),n=24)
    rod(seal,.014,(6.156,1.011,k*.83),(6.14,1.179,k*.499),(6.115,1.284,k*.169))
    rod(ink,.019,(6.135,1.114,k*1.059),(6.102,1.31,k*.077))
    rod(seal,.019,(6.197,.279,k*.409),(6.34,.528,k*.47),(6.348,.972,k*.49),(6.357,.985,k*.628))
    rod(seal,.022,(6.283,.509,k*.88),(6.288,.636,k*.869),(6.293,.733,k*.741),(6.288,.742,k*.305))
    for i in range(3):rod(amber if i==2 else red,.082,(-6.113,.62+i*.202,k*1.121),(-6.156,.62+i*.202,k*1.121),n=18)
box(paint,5.918,.714,0,.39,.647,2.566,.118)
box(seal,5.982,.32,0,.353,.326,2.646,.083)
for y in [.24,.365]:box(ink,6.157,y,0,.017,.027,2.511,.007)
box(ink,5.842,2.671,0,.241,.632,2.32,.102)
box(seal,6.074,1.02,0,.117,.089,2.373,.038)
for v in [-.986,-.294,0,.294,.986]:box(amber,5.927,2.951,v,.048,.041,.109,.016)
for y in [.32,.525,.61,.757]:rod(seal,.021,(6.296,y,-.845),(6.296,y,.845))
box(alloy,6.12,.812,.636,.021,.169,.328,.01)
box(paint,-6.017,1.648,0,.189,2.785,2.554,.092)
box(seal,-6.11,2.17,0,.067,.88,2.226,.032)
box(seal,-6.099,.34,0,.179,.252,2.581,.061)
for i in range(8):box(grey,-6.12,.559+i*.059,0,.034,.029,1.547)
assemble()
group='Express'
for k in (-1,1):
    # In reading order the short stroke ends at the window sill. Only
    # the tapered tail descends onto the panel beside the lettering.
    waist=1.615 if k>0 else 1.46
    for s in (-1,1):
        for z,border,m in [(1.319,.024,paint),(1.324,0,blue)]:
            rows=[]
            for i in range(41):
                t=i/40
                y=.63+1.89*t
                if s<0 and y<1.27:continue
                bend=(y-1.86)/.66
                x=waist+s*(.084+.228*(1-cos(pi*bend/2)))+.071*bend
                width=.119+.033*min(1,abs(bend))+border
                if y<1.27:
                    # Sweep back towards the wordmark below the sill.
                    tail=(1.27-y)/.64
                    x-=.21*tail**2
                    width*=.25+.75*cos(pi/2*tail)
                rows.append([(k*(x+j*width),y,z*k) for j in [-1,1]])
            sheet(m,rows)
    # Leave room for the sliding door leaf on the curb side.
    text('iXpress',blue,.249 if k>0 else .124,.927,k*1.328,1.56 if k>0 else 1.94,.505,k,.18)
    text('GRT',blue,-3.695,2.739,1.315*k,.68,.203,k)
assemble()
bpy.ops.object.select_all(action='SELECT')
bpy.ops.export_scene.gltf(filepath=str(Path(__file__).resolve().parents[1]/'public/assets/grt.glb'),export_format='GLB',export_yup=True,export_animations=False)
