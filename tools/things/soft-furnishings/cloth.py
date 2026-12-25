"""blender -b -t 2 -P tools/things/soft-furnishings/cloth.py"""
import bpy, json, hashlib, math
from math import pi, sin, cos, hypot
from pathlib import Path
root=Path(__file__).resolve().parents[3]
out=root/'public/assets/things/soft-furnishings'
records={}
def begin():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    global verts,faces,uv,keys,mat
    verts,faces,uv,keys=[],[],[],{}
    mat=bpy.data.materials.new('fabric')
    mat.use_nodes=True
    node=mat.node_tree.nodes.get('Principled BSDF')
    node.inputs['Roughness'].default_value=.89
    node.inputs['Base Color'].default_value=(.7,.61,.48,1)
def xyz(x,y,z):
    return (x*.001,-z*.001,y*.001)
def grid(nx,nz,point,reverse=False):
    start=len(verts)
    for j in range(nz+1):
        for i in range(nx+1):
            x,y,z,u,v=point(i,j)
            verts.append(xyz(x,y,z));uv.append((u*.001,1-v*.001))
            if i and j:
                k=len(verts)-1
                q=(k-nx-2,k-1,k,k-nx-1)
                faces.append(q[::-1] if reverse else q)
    return start
def shell(w,d,rings):
    # inset and height, outside base through the turned rim
    def loop(i,j):
        a,y=rings[j]
        x=(-1,1,1,-1,-1)[i]*(w/2-a)
        z=(-1,-1,1,1,-1)[i]*(d/2-a)
        return x,y,z,x+w/2,z+d/2
    grid(4,len(rings)-1,loop)
    a,h=rings[-1]
    grid(1,1,lambda i,j:loop(((0,1),(3,2))[j][i],len(rings)-1))
    grid(1,1,lambda i,j:loop(((0,1),(3,2))[j][i],0),True)
def panel(w,d,l):
    nx,nz=[(6,30),(2,24),(1,8)][l]
    # Solve each fold along its neutral curve, resampling at equal cloth distances.
    def profile(e):
        run=min(720,d-e)
        def path(h):
            return [(d-run+run*i/256,h*sin(2*pi*i/256)**2) for i in range(257)]
        def length(p):
            return sum(hypot(x-z,y-a) for (x,y),(z,a) in zip(p,p[1:]))
        lo,hi=0,400
        for _ in range(32):
            h=(lo+hi)/2
            if length(path(h))<run+e:lo=h
            else:hi=h
        p=[(e,0)]+path(lo)
        dist=[0]
        for a,b in zip(p,p[1:]):dist.append(dist[-1]+math.dist(a,b))
        def at(j):
            s=d*j/nz
            k=next((k for k,x in enumerate(dist) if x>s),len(p)-1)
            t=(s-dist[k-1])/(dist[k]-dist[k-1])
            return tuple(a+(b-a)*t for a,b in zip(p[k-1],p[k]))
        return [at(j) for j in range(nz+1)]
    for e in (0,250,600):
        p=profile(e)
        def point(i,j,bottom=False):
            x=w*i/nx
            z,y=p[j]
            return x-w/2,y+(0 if bottom else 20 if nx==1 else 16+4*sin(pi*i/nx)),z-d/2,x,d*j/nz
        start=len(verts)
        grid(nx,nz,point)
        for side in [0,nx]:
            grid(1,nz,lambda i,j:point(side,j,i==0),side==0)
        for end in [0,nz]:
            grid(nx,1,lambda i,j:point(i,end,j==0),end==nz)
        if e:
            keys['fold'+str(e)]=verts[start:]
            del verts[start:];del uv[start:]
            del faces[len(faces)//2:]
def pillow(w,d,l):
    n=[8,4,2][l]
    def surface(i,j,sign):
        a,b=2*i/n-1,2*j/n-1
        r=(1-a*a)*(1-b*b)
        return w*a/2,70+sign*(17.5+52.5*r**.68),d*b/2,w*(a+1)/2,d*(b+1)/2
    for s in (-1,1):grid(n,n,lambda i,j:surface(i,j,s),s<0)
    rings=[(2,52.5),(2,68),(0,70),(2,72),(2,87.5)] if l<2 else [(0,52.5),(0,87.5)]
    def rim(i,j):
        a,y=rings[j]
        x=(-1,1,1,-1,-1)[i]*(w/2-a)
        z=(-1,-1,1,1,-1)[i]*(d/2-a)
        return x,y,z,x+w/2,z+d/2
    grid(4,len(rings)-1,rim)
def drape(l):
    n=[32,12,2][l]
    # Radii 20 and 50, neutral radius 35. Origin on the rail crown.
    def pt(i,j,r):
        t=pi*(max(0,min(n,j-1))/n-.5)
        end=(400-35*pi/2) if j in (0,n+2) else 0
        v=0 if j==0 else 800 if j==n+2 else 400+35*t
        return (i-.5)*400,r*cos(t)-20-end,r*sin(t),i*400,v
    for r in (20,50):grid(1,n+2,lambda i,j:pt(i,j,r),r==20)
    for side in (0,1):grid(1,n+2,lambda i,j:pt(side,j,20+30*i),side==0)
    for end in (0,n+2):grid(1,1,lambda i,j:pt(i,end,20+30*j),end==n+2)
def export(name,l):
    m=bpy.data.meshes.new('weave')
    m.from_pydata(verts,[],faces)
    m.materials.append(mat)
    layer=m.uv_layers.new()
    for v in m.loops:layer.data[v.index].uv=uv[v.vertex_index]
    ob=bpy.data.objects.new('part__cloth__fabric__l'+str(l),m)
    bpy.context.collection.objects.link(ob)
    if keys:
        ob.shape_key_add(name='Basis')
        for k,points in keys.items():
            key=ob.shape_key_add(name=k)
            key.value=0
            for v,p in zip(key.data,points):v.co=p
    m.calc_loop_triangles()
    folder=out/name
    folder.mkdir(exist_ok=True,parents=True)
    file=folder/('stock-l%d.glb'%l)
    bpy.ops.export_scene.gltf(filepath=str(file),export_format='GLB',export_yup=True,export_animations=False,export_morph=True)
    data=file.read_bytes()
    b=[round(float(ob.dimensions[i]),6) for i in (0,2,1)]
    rec=records.setdefault(name,dict(files={},bounds=[]))
    rec['bounds'].append(b)
    rec['files'][file.name]=dict(bytes=len(data),sha256=hashlib.sha256(data).hexdigest(),textureBytes=0,
        parts=dict(cloth=dict(triangles=len(m.loop_triangles),colourDraws=1,shadowDraws=1)))
for l in range(3):
    for w,d in [(762,1143),(1168,1829),(1600,2300),(2000,3000)]:
        begin();shell(w,d,[(0,0),(0,2),(20,8)] if l<2 else [(0,0),(20,8)]);export('rug-'+str(w),l)
    for w,d in [(420,420),(500,300)]:
        begin();pillow(w,d,l);export('cushion-'+str(w),l)
    begin();shell(400,400,[(0,0),(0,18),(4,20),(0,22),(0,38),(4,40),(0,42),(0,56),(4,60)] if l==0 else [(0,0),(0,60)]);export('folded',l)
    begin();drape(l);export('drape',l)
    for w,d,h in [(914,1981,152),(914,1930,152),(1350,1890,220),(1520,2020,220),(1930,2020,220),(820,1820,160),(700,1320,100)]:
        tag=str(w)+'-'+str(d)
        begin();shell(w,d,[(25,-h),(0,-h),(0,-2),(2,0)] if l<2 else [(0,-h),(0,0)]);export('sheet-'+tag,l)
        if w!=700:
            begin();panel(w//2 if w>=1350 else w,d-(300 if w==820 else 380),l);export('panel-'+tag,l)
(out/'catalogue.json').write_text(json.dumps(records,sort_keys=True,separators=(',',':'))+'\n')

# R-only support fixtures in kit coordinates. The kit itself is never edited.
for name in ('rail','shelf','single','double'):
    begin()
    def box(x,y,z,w,h,d,colour):
        bpy.ops.mesh.primitive_cube_add(size=1,location=xyz(x,y,z))
        o=bpy.context.object
        o.dimensions=(w*.001,d*.001,h*.001)
        bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
        b=o.modifiers.new('Soft edges','BEVEL')
        b.width=min(.026,h*.0003,w*.0003,d*.0003)
        b.segments=3
        bpy.ops.object.modifier_apply(modifier=b.name)
        m=mat.copy()
        m.node_tree.nodes.get('Principled BSDF').inputs['Base Color'].default_value=(*colour,1)
        o.data.materials.append(m)
    oak=(.29,.14,.065)
    if name=='rail':
        bpy.ops.mesh.primitive_cylinder_add(vertices=32,radius=.020,depth=.4,location=xyz(0,880,0),rotation=(pi/2,0,0))
        bpy.context.object.data.materials.append(mat)
        for z in (-220,220):box(0,450,z,40,900,40,oak)
    elif name=='shelf':
        box(0,630,0,600,40,600,oak)
        box(0,570,-320,600,1000,40,oak)
        for x in (-280,280):box(x,305,0,40,610,600,oak)
    else:
        w,d=(914,1981) if name=='single' else (1350,1890)
        box(0,147,0,d,294,w,oak)
        box(-d/2-30,370,0,60,740,w,oak)
        for z in ([0] if name=='single' else [-337.5,337.5]):
            box(-d/2+190,511,z,380,100,600,(.89,.82,.69))
    # Collapse supports to a single ordered mesh before serialization.
    bpy.context.view_layer.update()
    objects=sorted(bpy.context.scene.objects,key=lambda o:o.name)
    vs,fs,indices=[],[],[]
    for o in objects:
        offset=len(vs)
        vs.extend(o.matrix_world @ v.co for v in o.data.vertices)
        fs.extend([i+offset for i in p.vertices] for p in o.data.polygons)
        indices.extend([0 if o.data.materials[0].node_tree.nodes.get('Principled BSDF').inputs['Base Color'].default_value[0]<.4 else 1]*len(o.data.polygons))
    m=bpy.data.meshes.new('support')
    m.from_pydata(vs,[],fs)
    m.materials.append(next(o.data.materials[0] for o in objects if o.type=='MESH' and o.name.startswith('Cube')))
    m.materials.append(mat)
    for face,i in zip(m.polygons,indices):face.material_index=i
    for o in objects:bpy.data.objects.remove(o,do_unlink=True)
    bpy.context.collection.objects.link(bpy.data.objects.new(name,m))
    bpy.ops.export_scene.gltf(filepath=str(out/(name+'.glb')),export_format='GLB',export_yup=True)
