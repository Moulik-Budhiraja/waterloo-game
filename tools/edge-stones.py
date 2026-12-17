# Split limestone blocks along the Two Row Path. Each is one metre long on x,
# one deep on z and one high on y, standing on y=0, and is scaled to the stone
# measured in the city aerial.
#   blender --background --factory-startup --python-exit-code 1 --python tools/edge-stones.py -- OUT.glb
# See tools/world/findings/fix-model-campus-table-1/README.md.
import bpy,bmesh,sys,random
from mathutils import Vector,noise
out=sys.argv[sys.argv.index('--')+1] if '--' in sys.argv else 'public/assets/edge-stones.glb'
bpy.ops.wm.read_factory_settings(use_empty=True)
report={}
def stone(k,far):
    rnd=random.Random(411+k*37);me=bpy.data.meshes.new('Stone%d%s'%(k,'Far' if far else ''))
    b=bmesh.new();bmesh.ops.create_cube(b,size=1)
    # Quarried blocks are rough boxes: no two corners are square.
    for v in b.verts:
        top=v.co.z>0
        v.co.x*=1-rnd.uniform(0,.13 if top else .04);v.co.y*=1-rnd.uniform(0,.17 if top else .05)
        if top:v.co.z-=rnd.uniform(0,.11)
    if not far:
        bmesh.ops.bevel(b,geom=b.edges[:],offset=.055,segments=1,affect='EDGES',profile=.5)
        bmesh.ops.subdivide_edges(b,edges=[e for e in b.edges if e.calc_length()>.4],cuts=2,use_grid_fill=True)
        bmesh.ops.triangulate(b,faces=b.faces[:])
        b.normal_update()
        for v in b.verts:
            q=v.co*2.7+Vector((k*9.1,3.3,k*2.7))
            v.co+=v.normal*(noise.noise(q)*.075+noise.noise(q*2.9)*.03)
    else:bmesh.ops.triangulate(b,faces=b.faces[:])
    for v in b.verts:v.co.z+=.5
    # The buried underside is never seen.
    bmesh.ops.delete(b,geom=[f for f in b.faces if f.normal.z<-.8 and f.calc_center_median().z<.1],context='FACES')
    uv=b.loops.layers.uv.new('Metres')
    for f in b.faces:
        n=[abs(c) for c in f.normal];f.smooth=False
        i,j=(0,1) if n[2]==max(n) else (0,2) if n[1]==max(n) else (1,2)
        for l in f.loops:l[uv].uv=(l.vert.co[i]*(.68 if i==1 else 1.05),l.vert.co[j]*(.6 if j==2 else .68))
    b.to_mesh(me);b.free()
    o=bpy.data.objects.new(me.name,me);bpy.context.collection.objects.link(o)
    report[me.name]=len(me.polygons)
for k in range(4):
    for far in(False,True):stone(k,far)
bpy.ops.export_scene.gltf(filepath=out,export_format='GLB',export_yup=True,export_animations=False,export_normals=True,export_materials='NONE')
print('TRIANGLES',report)
