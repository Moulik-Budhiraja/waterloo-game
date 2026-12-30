"""One welded, opaque shell in Blender. All construction coordinates are millimetres."""
import bpy
import json
import math
import sys
from pathlib import Path
from mathutils import Vector
from mathutils.geometry import delaunay_2d_cdt
from io_scene_gltf2 import get_version_string

recipe, out = map(Path, sys.argv[sys.argv.index('--')+1:])
data = json.loads(recipe.read_text())
layouts = json.loads((recipe.parent/'curves.json').read_text())
(out/'exporter.txt').write_text(get_version_string())
METAL, STRIPE, GREEN, INK, RED = range(5)
palette = ['939c9d','fffdf3','176b42','fffdf3','b31c19']


def flatten(pts, result):
    # Convex hull bound on the entire quadratic/cubic, including inflections.
    a, b = pts[0], pts[-1]
    d = b-a
    def deviation(p):
        t = max(0, min(1, (p-a).dot(d)/d.length_squared)) if d.length_squared else 0
        return (p-a-t*d).length
    if all(deviation(p) <= .247 for p in pts[1:-1]):
        if (b-result[-1]).length > .0001:
            result.append(b)
        return
    rows = [pts]
    while len(rows[-1]) > 1:
        row = rows[-1]
        rows.append([(p+q)/2 for p,q in zip(row,row[1:])])
    flatten([row[0] for row in rows], result)
    flatten([row[-1] for row in reversed(rows)], result)


def contour(run, path, sign):
    def transform(x,y):
        k = run.get('scale', 1)
        return Vector((sign*(x*k+run.get('offset', 0)), y*k+(run['baseline'] if 'scale' in run else 0)))
    points = [transform(*path[0])]
    for segment in path[1:]:
        flatten([points[-1]]+[transform(x,y) for x,y in zip(segment[::2],segment[1::2])], points)
    if (points[0]-points[-1]).length < .0001:
        points.pop()
    return points


def reduce_curves(loops, budget):
    # Only for unqualified L1/L2 candidates. Remove the least-area corners first.
    def cost(loop, i):
        p = loop[i]
        return abs((loop[i-1]-p).cross(loop[(i+1)%len(loop)]-p))
    for _ in range(sum(map(len,loops))-budget):
        _, j, i = min((cost(loop,i),j,i) for j,loop in enumerate(loops) if len(loop)>3 for i in range(len(loop)))
        del loops[j][i]


def add(points, colour=METAL, side=0):
    # Fan triangulation is used only for convex strips and caps.
    for i in range(1,len(points)-1):
        faces.append(([points[0],points[i],points[i+1]],colour,side))


def octagon(flat):
    r = flat/2/math.cos(math.pi/8)
    return [(r*math.cos((i+.5)*math.pi/4),r*math.sin((i+.5)*math.pi/4)) for i in range(8)]


def triangulate(rings):
    verts, polygons = [], []
    for loop in rings:
        indices = list(range(len(verts),len(verts)+len(loop)))
        # Blender only assigns face ownership inside positively wound paths.
        if sum(p[0]*q[1]-q[0]*p[1] for p,q in zip(loop,loop[1:]+loop[:1])) < 0:
            indices.reverse()
        polygons.append(indices)
        verts.extend(Vector(p) for p in loop)
    v,_,tri,_,_,owners = delaunay_2d_cdt(verts,[],polygons,0,.00001)
    for indices, group in zip(tri,owners):
        if 0 in group:
            yield [tuple(v[i]) for i in indices], group


def skin(side, outer, z, level, road=False):
    sign = side['normal']
    loops = [contour(run,path,sign) for run in side['runs'] for path in run['rings']]
    if level:
        reduce_curves(loops, ((315,196) if road else (468,94))[level-1])
    for points, owners in triangulate([outer]+loops):
        colour = INK if len(owners)%2==0 else RED if road else GREEN
        if sign<0:
            points.reverse()
        add([(x,y,z) for x,y in points],colour,sign)



def wind(loop, positive=True):
    if (sum(p.cross(q) for p,q in zip(loop,loop[1:]+loop[:1]))>0)!=positive:
        loop.reverse()
    return loop


def inset(loop,distance):
    # Offset the adjacent lines, so segment counts match around the bevel.
    def normal(a,b):
        d=(b-a).normalized()
        return Vector((-d.y,d.x))
    result=[]
    for j,p in enumerate(loop):
        a=normal(loop[j-1],p)
        b=normal(p,loop[(j+1)%len(loop)])
        result.append(p+(a+b)*(distance/max(.05,1+a.dot(b))))
    return result


def trim(layers, target, keep_bounds=False):
    # Visvalingam reduction on the unqualified drafts. Keep an entire
    # separation together if a low budget cannot represent its counters.
    import heapq
    rings=[loop for key,group in layers for loop in group]
    count=sum(map(len,rings))
    if count<=target:return
    preserve=set()
    if keep_bounds:
        for r in rings:
            for axis in range(2):
                for fn in [min,max]:
                    preserve.add(tuple(fn(r,key=lambda p:p[axis])))
    neighbours={}
    costs=[]
    def queue(j,i):
        a,b=neighbours[j,i]
        r=rings[j]
        if tuple(r[i]) in preserve:return
        cost=abs((r[a]-r[i]).cross(r[b]-r[i]))
        heapq.heappush(costs,(cost,j,i,a,b))
    for j,r in enumerate(rings):
        for i in range(len(r)):
            neighbours[j,i]=((i-1)%len(r),(i+1)%len(r))
            queue(j,i)
    while count>target and costs:
        _,j,i,a,b=heapq.heappop(costs)
        if neighbours.get((j,i))!=(a,b) or neighbours[j,a][0]==b:continue
        del neighbours[j,i]
        neighbours[j,a]=(neighbours[j,a][0],b)
        neighbours[j,b]=(a,neighbours[j,b][1])
        queue(j,a)
        queue(j,b)
        count-=1
    for j,r in enumerate(rings):
        r[:]=[p for i,p in enumerate(r) if (j,i) in neighbours]
    while count>target and layers:
        count-=sum(map(len,layers.pop()[1]))


def formed(layout,level):
    colours={p['key']:i+5 for i,p in enumerate(layout['colours'])}
    palette[5:]=[p['rgb'] for p in layout['colours']]
    sides=layout['sides']
    cap=([2000,500,100] if data['budget']=='small' else [8000,2000,500])[level]-12
    def path(r):return contour({},r,1)
    def draw(part,side,frame,loops,z,budget):
        sign=1 if z else -1
        base=colours[part['colour']] if side else METAL
        layers=[]
        if side:
            for layer in part['layers']:
                layers.append((colours[layer['key']],[[*contour({},r,sign)] for r in layer['rings']]))
            bottom=min(v.y for v in frame)
            top=max(v.y for v in frame)
            for run in side['runs']:
                if bottom<run['baseline']<top:
                    layers.append((colours[run['channel']],[contour(run,r,sign) for r in run['rings']]))
        if level:trim(layers,budget)
        owners=[None]*len(loops)
        paths=loops.copy()
        for i,(_,group) in enumerate(layers):
            owners.extend([i]*len(group))
            paths.extend(group)
        for triangle,indices in triangulate(paths):
            # An even number of contours from one region denotes a counter.
            # Later separations win. Each point gets just one opaque surface.
            if any(0<k<len(loops) for k in indices):continue
            inside=set()
            for k in indices:
                layer=owners[k]
                if layer!=None:inside.symmetric_difference_update([layer])
            c=layers[max(inside)][0] if inside else base
            if sign<0:triangle.reverse()
            add([(x,y,z) for x,y in triangle],c,sign if side else 0)
    for j,part in enumerate(sides[0]['parts']):
        outer=wind(path(part['outline']))
        cuts=[wind(path(h),False) for h in part['holes']]
        if level:
            # Very small candidates can afford only the actual perimeter.
            trim([(0,[outer])],max(8,(cap//(12 if not cuts else 16))),True)
            for loop in cuts:trim([(0,[loop])],6)
        loops=[outer,*cuts]
        bevel=.5 if not level else 0
        skin=[inset(loop,bevel) for loop in loops]
        for loop,edge in zip(loops,skin):
            back=[(v.x,v.y,0) for v in edge]
            for ring,z in ([(loop,.5),(loop,2.5),(edge,3)] if bevel else [(edge,3)]):
                front=[(v.x,v.y,z) for v in ring]
                for i in range(len(ring)):
                    add([back[i-1],back[i],front[i],front[i-1]])
                back=front
        available=cap//len(sides[0]['parts'])-sum(map(len,loops))*4-16
        for i in range(2):
            side=sides[i] if i<len(sides) else None
            current=side['parts'][j] if side else part
            draw(current,side,outer,skin,0 if i else 3,max(0,int(available*.84)//(2*len(sides))))


def plate(layout, level):
    if 'colours' in layout:
        return formed(layout,level)
    w = layout['width']
    if len(layout['sides'])==1:
        # Positive outward winding on the front. The film edge is part of the bevel.
        def ring(flat,z):
            return [(x,y,z) for x,y in octagon(flat)]
        back = ring(w-1,0)
        add(back[::-1])
        for rim,c in [(ring(w,.5),METAL),(ring(w,2.5),METAL),(ring(w-.6,2.8),METAL),
                      (ring(w-1,3),STRIPE),(ring(layout['field'],3),STRIPE)]:
            for i in range(8):
                add([back[i-1],back[i],rim[i],rim[i-1]],c,int(c==STRIPE))
            back = rim
        skin(layout['sides'][0],octagon(layout['field']),3,level,True)
        return
    x = w/2
    # The 2 mm web returns to a 6 mm lip. Profile winds CCW in (height, depth).
    profile = [(-101.5,-1.5),(-101,-2),(-99.5,-2),(-99,-1.5),(-99,-.5),(-98.5,0),
               (-76.5,0),(76.5,0),(98.5,0),(99,-.5),(99,-1.5),(99.5,-2),(101,-2),(101.5,-1.5)]
    section = profile+[(h,2-z) for h,z in reversed(profile)]
    for i,(y,z) in enumerate(section):
        yy,zz = section[(i+1)%len(section)]
        if abs(y-yy)==153:
            side = layout['sides'][int(z==0)]
            skin(side,[(-x,-76.5),(x,-76.5),(x,76.5),(-x,76.5)],z,level)
        else:
            s = 0 if yy==y else 1 if yy<y else -1
            add([(-x,y,z),(-x,yy,zz),(x,yy,zz),(x,y,z)],STRIPE if s else METAL,s)
    for points,_ in triangulate([section]):
        add([(x,y,z) for y,z in points])
        add([(-x,y,z) for y,z in points[::-1]])


def clamp():
    for z in [-17,1]:
        r = [(x,y,z) for x,y in [(-54,-22),(54,-22),(54,22),(-54,22)]]
        if z<0:
            add(r[::-1])
            back = r
        else:
            add(r)
            for i in range(4):
                add([back[i-1],back[i],r[i],r[i-1]])


def export(level, name):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    scene = bpy.context.scene
    scene.unit_settings.system = 'METRIC'
    scene.unit_settings.scale_length = 1
    vertex, polygons = {}, []
    for points,c,s in faces:
        polygons.append([vertex.setdefault((x*.001,-z*.001,y*.001),len(vertex)) for x,y,z in points])
    mesh = bpy.data.meshes.new('panel')
    mesh.from_pydata(list(vertex),[],polygons)
    uv = mesh.uv_layers.new(name='metric')
    channel = mesh.uv_layers.new(name='regions')
    colours = mesh.color_attributes.new(name='Color',domain='CORNER',type='BYTE_COLOR')
    for f,(points,c,s) in zip(mesh.polygons,faces):
        rgb = tuple(v/255 for v in bytes.fromhex(palette[c]))
        a,b,d = map(Vector,points)
        normal = (b-a).cross(d-a).normalized()
        axis = Vector((1,0,0)) if abs(normal.x)<.9 else Vector((0,1,0))
        vertical = normal.cross(axis).normalized()
        for i,p in zip(f.loop_indices,points):
            colours.data[i].color_srgb = (*rgb,1)
            uv.data[i].uv = (axis.dot(Vector(p))*.001,1-vertical.dot(Vector(p))*.001)
            channel.data[i].uv = (c,1-s)
    m = bpy.data.materials.new('sheet')
    m.use_nodes = True
    m.use_backface_culling = True
    shader = m.node_tree.nodes.get('Principled BSDF')
    shader.inputs['Base Color'].default_value = (1,1,1,1)
    shader.inputs['Roughness'].default_value = .33
    mesh.materials.append(m)
    scene.collection.objects.link(bpy.data.objects.new(f'part__panel__sheet__l{level}',mesh))
    scene.collection.objects.link(bpy.data.objects.new('socket__mount',None))
    bpy.ops.export_scene.gltf(filepath=str(out/name),export_format='GLB',export_vertex_color='ACTIVE',
        export_yup=True,export_animations=False,export_normals=True,export_tangents=False)


for variant in data['variants']:
    for level, filename in enumerate(variant['outputs']):
        faces = []
        if variant['id']=='clamp':
            clamp()
        else:
            plate(layouts[variant['id']],level)
        export(level,filename)
