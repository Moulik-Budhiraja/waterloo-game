"""Full-scale door stock. Keep the two ordered rings of every convex cut
alongside the GLB vertices so the fitter can recut without triangle-order IDs."""
import bpy, json, math, sys
from pathlib import Path
from io_scene_gltf2 import get_version_string

recipe, out = map(Path, sys.argv[-2:])
spec = json.loads(recipe.read_text())
(out/'exporter.txt').write_text(get_version_string())
D = 34.925

def xyz(p):
    x,y,z = p
    return x/1000,-z/1000,y/1000

def piece(key, a, b):
    n = len(a)
    i = len(verts)
    verts.extend(xyz(p) for p in a+b)
    faces.extend([list(reversed(range(i,i+n))), list(range(i+n,i+2*n))])
    for j in range(n):
        k = (j+1)%n
        faces.append((i+j,i+k,i+n+k,i+n+j))
    cuts.append([key,a,b])

def box(key,x,y,z,w,h,d):
    def ring(t):
        return [[x,y,t],[x+w,y,t],[x+w,y+h,t],[x,y+h,t]]
    piece(key,ring(z),ring(z+d))

def round_stock(key,x,y,z,r,d,axis='z'):
    def ring(t):
        points=[]
        for i in range(sides):
            a=math.tau*i/sides
            u,v=r*math.cos(a),r*math.sin(a)
            points.append([x+u,y+v,z+t] if axis=='z' else [x+v,y+t,z+u])
        return points
    piece(key,ring(0),ring(d))

def panel(x,w,h,scale):
    stile,centre = 90*scale,70*scale
    field=(w-2*stile-centre)/2
    # Distinct closed shells with <0.02 mm joinery clearance.
    e=.01
    for u,b in [(0,stile),((w-centre)/2,centre),(w-stile,stile)]:
        box('stile',x+u,0,-D,b,h,D)
    for u in [x+stile+e,x+(w+centre)/2+e]:
        y=0
        for rail,ratio in [(180,3),(90,4),(90,1),(100,0)]:
            box('rail',u,y,-D,field-e*2,rail,D)
            y+=rail
            if not ratio: break
            height=(h-460)*ratio/8
            lo,hi=y+e,y+height-e
            # A bevel drops to the field on both faces.
            def edge(t,inset):
                a,b=u+inset,u+field-2*e-inset
                return [[a,lo+inset,t],[b,lo+inset,t],[b,hi-inset,t],[a,hi-inset,t]]
            if level==2:
                piece('field',edge(-D+6,0),edge(-6,0))
            else:
                piece('field',edge(-D+6,0),edge(-6,0))
                for z,sign in [(0,-1),(-D,1)]:
                    outer,inner=edge(z,0),edge(z+sign*6,6)
                    for i in range(4):
                        j=(i+1)%4
                        def wedge(k):
                            a,b=outer[k],inner[k]
                            return [a,[a[0],a[1],b[2]-sign*.01],b]
                        a,b=wedge(i),wedge(j)
                        # Keep convex strips disjoint at shared mitres.
                        def trim(p,q):
                            return [[a+(b-a)*.0001 for a,b in zip(m,n)] for m,n in zip(p,q)]
                        aa,bb=trim(a,b),trim(b,a)
                        if sign>0: aa,bb=bb,aa
                        piece('bead',aa,bb)
            y+=height

def flush():
    x,w,h=900,762,1981.2
    for z in [-D,-3]:
        box('skin',x,0,z,w,h,3)
    for u in [x,x+w-32]:
        box('rim',u,0,-D+3.01,32,h,D-6.02)
    for v in [0,h-32]:
        box('rim',x+32.01,v,-D+3.01,w-64.02,32,D-6.02)
    box('comb',x+32.02,32.02,-D+3.02,w-64.04,h-64.04,D-6.04)
    # Stock for the exposed paper and gypsum edge. Mill from the retained side.
    for i in range(16):
        u=900+25.4*i
        def ring(x,depth):
            return [[x,2000,0],[x,2000-depth,0],[x,2000,-12.7]]
        piece('tear',ring(u,1+(i*17%13)/5),ring(u+25.39,1+(i*7%13)/5))

def hardware():
    # One spindle set laid out at its large leaf position, a hinge pin,
    # strike, track stock and recessed pull. Repeat and cut in the fitter.
    for front in [True,False]:
        def at(a,b): return a if front else -D-b
        key='front' if front else 'back'
        round_stock(key,752.8,955,at(0,4),26,4)
        round_stock(key,752.8,955,at(4,37),9,33)
        def lever_ring(u):
            # A flat-faced lever with eased edges and a 55 mm outer reach.
            return [[u,955+y,at(37,55)+z] for y,z in
                    [(-7,0),(7,0),(9,2),(9,16),(7,18),(-7,18),(-9,16),(-9,2)]]
        piece(key,lever_ring(642.8),lever_ring(752.8))
    round_stock('pin',0,212,0,3,76,'y')
    box('latch',812.8,925,-27.4625,1.8,60,20)
    # Set into the guide's six millimetre recess. Fold leaves are reversed
    # in depth relative to the demonstration panel on the stock rack.
    round_stock('pull',2046.4,955,-6,22.5,1)
    def lip(angle):
        return [[2046.4+r*math.cos(angle),955+r*math.sin(angle),z]
                for r,z in [(22.5,-4.99),(16,-4.99),(18.5,-1),(22.5,-1)]]
    for j in range(sides):
        piece('lip',lip(math.tau*(j+.001)/sides),lip(math.tau*(j+.999)/sides))
    box('track',1750,2010,-20,366.4,25,20)
    round_stock('guide',2116.4,2010,0,5,14,'y')

for level,sides in enumerate([20,12,8]):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.context.scene.unit_settings.system='METRIC'
    for part in spec['parts']:
        name=part['id']
        slot=part['slots'][0]
        mat=bpy.data.materials.get(slot) or bpy.data.materials.new(slot)
        mat.use_nodes=True
        bsdf=mat.node_tree.nodes.get('Principled BSDF')
        tint=spec['variants'][0]['tint'][slot]
        bsdf.inputs['Base Color'].default_value=tuple((v/255)**2.2 for v in bytes.fromhex(tint[1:]))+(1,)
        bsdf.inputs['Metallic'].default_value=float(slot=='steel')
        verts,faces,cuts=[],[],[]
        if name=='panel': panel(0,812.8,2032,1)
        elif name=='flush': flush()
        elif name=='fold': panel(1750,366.4,2010,.5)
        else: hardware()
        mesh=bpy.data.meshes.new(name)
        mesh.from_pydata(verts,[],faces)
        assert not mesh.validate()
        mesh.materials.append(mat)
        obj=bpy.data.objects.new(f'part__{name}__{slot}__l{level}',mesh)
        obj['rings']=json.dumps(cuts,separators=(',',':'))
        bpy.context.collection.objects.link(obj)
    for socket in spec['sockets']:
        obj=bpy.data.objects.new('socket__'+socket['id'],None)
        obj.location=xyz([v*1000 for v in socket['center']])
        bpy.context.collection.objects.link(obj)
    bpy.ops.export_scene.gltf(filepath=str(out/f'stock-l{level}.glb'),export_format='GLB',export_extras=True,export_yup=True)
