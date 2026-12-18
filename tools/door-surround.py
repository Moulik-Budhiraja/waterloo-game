"""Charcoal metal surround at the SLC's first-floor doors onto BMH Green.

blender --background --factory-startup --python-exit-code 1 --python tools/door-surround.py -- [OUT.glb]
Metres. x along the wall, y up from the sill, z out from the glass, origin at
the middle of the threshold. Proportions come from photographs of November 2025.
See tools/world/findings/sector--1_-1-model/README.md.
"""
import bpy,bmesh,math,sys
from pathlib import Path
out=sys.argv[sys.argv.index('--')+1] if '--' in sys.argv else str(Path(__file__).resolve().parents[1]/'public/assets/door-surround.glb')
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.context.scene.unit_settings.system='METRIC'
def mat(name,rgb,metal,rough):
    m=bpy.data.materials.new(name);m.use_nodes=True
    b=m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value=(*rgb,1);b.inputs['Metallic'].default_value=metal;b.inputs['Roughness'].default_value=rough
    return m
# The game maps these names onto its own surfaces, as for the campus lamps.
finishes=[mat('Painted metal',(.07,.071,.079),.1,.5),mat('Powder coat',(.3,.3,.29),.5,.4),mat('Cast concrete',(.01,.01,.011),0,.9)]
# The last finish is the game's matt one. Joints must not mirror the sky.
PAINT,HINGE,MATT=0,1,2
charcoal=(.066,.067,.075);frame=(.054,.055,.062);gap=(.006,.006,.007);pale=(.62,.62,.59);hinge=(.2,.2,.2)

HALF,CHEEK,TOP,DEPTH=1.675,.14,3.10,.90
INNER=HALF-CHEEK
FASCIA=.30
JOINT=.010
HEAD=2.740           # surveyed clear opening. The shared leaves stop at 2.693
PIVOT=(1.0285,.012)  # each shared leaf turns about the end of its centre line
FOOT=-.066           # paving lies 77 mm below the sill at both cheeks
SEAMS=(.93,2.44)     # 68 and 21 per cent of the way down in both photographs

class Model:
    def __init__(self,name):
        self.name=name;self.bm=bmesh.new()
        self.uv=self.bm.loops.layers.uv.new('UVMap')
        self.col=self.bm.verts.layers.float_color.new('Color')
    def box(self,x0,x1,y0,y1,z0,z1,c,fold=0,m=PAINT,low=None,skip=''):
        """Closed box. fold softens every edge, skip drops faces nobody can see."""
        b=self.bm;vs=[]
        for x in (x0,x1):
            for y in (y0,y1):
                for z in (z0,z1):
                    v=b.verts.new((x,-z,y));v[self.col]=(*(low if low and y==y0 else c),1);vs.append(v)
        sides={'l':(0,1,3,2),'r':(4,6,7,5),'d':(0,4,5,1),'u':(2,3,7,6),'b':(0,2,6,4),'f':(1,5,7,3)}
        new=[b.faces.new([vs[i] for i in f]) for k,f in sides.items() if k not in skip]
        for f in new:f.material_index=m
        if fold:
            e=list({q for f in new for q in f.edges if len(q.link_faces)==2})
            r=bmesh.ops.bevel(b,geom=e,offset=fold,segments=1,affect='EDGES',profile=.5)
            for f in r['faces']:f.material_index=m
    def post(self,x,y,z,h,r,c,m=HINGE,n=8):
        rows=[]
        for q in (y,y+h):
            row=[]
            for i in range(n):
                v=self.bm.verts.new((x+r*math.cos(math.tau*i/n),-(z+r*math.sin(math.tau*i/n)),q));v[self.col]=(*c,1);row.append(v)
            rows.append(row)
        for i in range(n):
            k=(i+1)%n;self.bm.faces.new((rows[0][k],rows[0][i],rows[1][i],rows[1][k])).material_index=m
        self.bm.faces.new(rows[1][::-1]).material_index=m;self.bm.faces.new(rows[0]).material_index=m
    def finish(self):
        b=self.bm;b.normal_update()
        bmesh.ops.recalc_face_normals(b,faces=b.faces[:])
        for f in b.faces:
            f.smooth=False
            n=[abs(q) for q in f.normal]
            i,j=(0,1) if n[2]==max(n) else (0,2) if n[1]==max(n) else (1,2)
            for l in f.loops:l[self.uv].uv=(l.vert.co[i],l.vert.co[j])
        me=bpy.data.meshes.new(self.name);b.to_mesh(me);b.free()
        for q in finishes:me.materials.append(q)
        o=bpy.data.objects.new(self.name,me);bpy.context.collection.objects.link(o)
        me.calc_loop_triangles()
        print('SURROUND',self.name,len(me.loop_triangles),'triangles',[round(v,3) for v in o.dimensions])

def sill(m):
    # Paving stops 77 mm below the shared threshold, which left a slit into the
    # room under it. This closes the drop, just behind the threshold's nose.
    m.box(-1.091,1.091,-.3,0,.004,.222,(.2,.195,.185),m=MATT)
def near():
    m=Model('Surround');core=.004
    for s in (-1,1):
        a,b=sorted((s*INNER,s*HALF))
        # Dark framing seen through the joints, then three folded casings.
        m.box(a+core,b-core,-.3,TOP-core,.012,DEPTH-core,gap,m=MATT)
        rows=(FOOT,*SEAMS,TOP)
        for i in range(3):
            y0=rows[i]+(JOINT/2 if i else 0);y1=rows[i+1]-(JOINT/2 if i<2 else 0)
            # Splashed grit pales the first casing toward the paving.
            # Open at each joint, where the dark framing closes it.
            m.box(a,b,y0,y1,.004,DEPTH,charcoal,.0025,low=(.092,.088,.083) if i==0 else None,skip=('u','ud','d')[i])
        # Fixed frame around the narrow sidelight. Open leaves and their pulls
        # reach 1.080 m from the centre, so the jamb stands just outside that.
        m.box(*sorted((s*1.09,s*1.168)),FOOT,HEAD,.0,.13,frame,.002)
        m.box(*sorted((s*1.489,s*(INNER-.001))),FOOT,HEAD,.0,.118,frame,.002)
        for y0,y1 in ((FOOT,.192),(2.64,HEAD)):m.box(*sorted((s*1.167,s*1.49)),y0,y1,.02,.112,frame,.002)
        # Frame rebate behind the hinge edge. It closes the 59 mm slot between
        # leaf and jamb. The leaf turns away from it: nothing moving passes
        # x = 1.031 at z below 0.009.
        m.box(*sorted((s*1.034,s*1.091)),FOOT,HEAD,-.06,.0,frame,skip='ud')
        # Hinges in the seam beside each leaf, level with its pivot. The open
        # leaf's face stands 37.5 mm to the side of the pivot, so a 9 mm barrel
        # clears it by 3 mm at 49.5 mm. A flat plate ties each one to the jamb.
        for y in (.23,.79,1.35,1.91,2.46):
            x=PIVOT[0]+.0495
            m.post(s*x,y,PIVOT[1],.1,.009,hinge)
            m.box(*sorted((s*x,s*1.092)),y+.004,y+.096,PIVOT[1]-.002,PIVOT[1]+.002,hinge,m=HINGE)
    # Recessed head between the cheeks, in two pieces meeting over the doors.
    for a,b in ((-INNER+.001,-JOINT/4),(JOINT/4,INNER-.001)):m.box(a,b,HEAD,TOP-FASCIA+.04,-.145,.122,charcoal,.002)
    # Canopy carcass with a dark soffit, 20 mm up behind the fascia's lower fold.
    m.box(-INNER-.004,INNER+.004,TOP-FASCIA+.02,TOP-.018,.0,DEPTH-core,gap,m=MATT)
    # Matt backing, so no daylight shows through the head and fascia joints.
    m.box(-.02,.02,HEAD+.004,TOP-FASCIA+.03,-.13,.114,gap,m=MATT)
    m.box(-INNER-.004,INNER+.004,TOP-FASCIA+.004,TOP-.03,DEPTH-.043,DEPTH-core,gap,m=MATT)
    sill(m)
    w=2*INNER/3
    for i in range(3):
        a=-INNER+i*w
        m.box(a+JOINT/2,a+w-JOINT/2,TOP-FASCIA,TOP,DEPTH-.045,DEPTH,charcoal,.0025,skip='lr')
        # Top sheets run back to the glass, with the same seams.
        m.box(a+JOINT/2,a+w-JOINT/2,TOP-.018,TOP-.004,.004,DEPTH-.05,charcoal)
    # Small pale plate on the south cheek in both photographs. Use unknown.
    m.box(-HALF+.045,-HALF+.095,2.2,2.255,DEPTH-.002,DEPTH+.012,pale,.002)
    m.finish()
def far():
    m=Model('Surround far')
    for s in (-1,1):
        a,b=sorted((s*INNER,s*HALF))
        m.box(a,b,-.3,TOP,.004,DEPTH,charcoal)
        m.box(*sorted((s*1.09,s*1.168)),FOOT,HEAD,.0,.13,frame)
        m.box(*sorted((s*1.167,s*1.53)),FOOT,.192,.02,.112,frame)
    m.box(-INNER,INNER,TOP-FASCIA,TOP-.004,.004,DEPTH-.002,charcoal)
    m.box(-INNER,INNER,HEAD,TOP-FASCIA+.02,-.145,.122,charcoal)
    sill(m)
    m.finish()
near();far()
bpy.ops.export_scene.gltf(filepath=out,export_format='GLB',export_yup=True,export_animations=False,export_normals=True,
    export_vertex_color='NAME',export_vertex_color_name='Color',export_all_vertex_colors=False,export_active_vertex_color_when_no_material=True,export_tangents=False)
