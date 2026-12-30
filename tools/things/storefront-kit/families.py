"""blender -b -t 2 --python-exit-code 1 -P tools/things/storefront-kit/families.py
Metric, inferred sections. Assemble separate door/cover modules without rescaling.
"""
import bpy, math, hashlib, json
from pathlib import Path
from mathutils import Matrix, Vector

out = Path(__file__).resolve().parents[3]/'public/assets/things/storefront-kit'
bpy.ops.wm.read_factory_settings(use_empty=True)
palette = dict(frame='b6bbbf', dark='252527', rubber='202024', glass='92aaa7',
               pier='d4c2ac', cloth='08795c', band='c2c8ca', nickel='d5d6cd')
for name, rgb in palette.items():
    mat = bpy.data.materials.new(name)
    mat.use_nodes = True
    inputs = mat.node_tree.nodes.get('Principled BSDF').inputs
    inputs['Base Color'].default_value = [((x/255+.055)/1.055)**2.4 for x in bytes.fromhex(rgb)]+[1]
    inputs['Roughness'].default_value = .33 if name in ('frame','nickel') else .41
    inputs['Metallic'].default_value = float(name in ('frame','nickel'))
    if name=='glass':
        inputs['Alpha'].default_value=.18
        mat.surface_render_method='BLENDED'

parts, objects, recipes = [], [], {}
def part(name,x,y,z,w,h,d,mat='frame',axis='',tilt=0):
    assert min(w,h,d)>0
    if axis:
        rot = [(0,math.pi/2,0),(0,0,0),(math.pi/2,0,0)]['xyz'.index(axis)]
        bpy.ops.mesh.primitive_cylinder_add(vertices=8,radius=.0127,depth=max(w,h,d),rotation=rot)
    elif mat=='glass':
        bpy.ops.mesh.primitive_plane_add(size=1,rotation=(math.pi/2,0,math.pi/2 if d>w else 0))
        bpy.context.object.scale=max(w,d),h,1
    else:
        bpy.ops.mesh.primitive_cube_add(size=1)
        bpy.context.object.scale=w,d,h
    ob=bpy.context.object
    ob.data.materials.append(bpy.data.materials[mat])
    ob.location=x,-z,y
    bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
    if tilt:
        c=Vector((x,-z,y))
        ob.data.transform(Matrix.Translation(c)@Matrix.Rotation(tilt,4,'X')@Matrix.Translation(-c))
    objects.append(ob)
    parts.append(dict(id=name,center=[x,y,z],size=[w,h,d],material=mat,axis=axis,tilt=tilt))

def export(model):
    folder=out/model
    folder.mkdir(exist_ok=True)
    recipes[model]=parts.copy()
    files, records, costs, batches = {}, [], {}, set()
    assert len(set(p['id'] for p in parts))==len(parts)
    for p,ob in zip(parts,objects):
        name,mat=p['id'],p['material']
        a=p['tilt']/2
        shape=dict(id=name,type='box',center=p['center'],size=p['size'],rotation=[math.sin(a),0,0,math.cos(a)])
        records.append(dict(id=name,parent=None,slots=[mat],pivot=[0,0,0],mass=0,anchor='bolted',
                            status='solid',shapes=[shape],intact=name,replacement=None))
        glass=mat=='glass'
        costs[name]=dict(triangles=sum(len(f.vertices)-2 for f in ob.data.polygons),
                         colourDraws=int(glass not in batches),shadowDraws=int(glass not in batches and not glass))
        batches.add(glass)
    for i in range(3):
        for p,ob in zip(parts,objects):
            ob.name=f"part__{p['id']}__{p['material']}__l{i}"
        name=f'stock-l{i}.glb'
        bpy.ops.export_scene.gltf(filepath=str(folder/name),export_format='GLB',export_yup=True)
        content=(folder/name).read_bytes()
        files[name]=dict(sha256=hashlib.sha256(content).hexdigest(),bytes=len(content),textureBytes=0,parts=costs)
    bounds=[max(v)-min(v) for v in zip(*(pt.co for o in objects for pt in o.data.vertices))]
    bounds=[bounds[i] for i in (0,2,1)]
    sockets=[dict(id=p['id'],part=p['id'],size=p['size'],center=p['center'],rotation=[0,0,0,1])
             for p in parts if p['id']=='band' or p['material']=='glass']
    manifest=dict(version=1,item='storefront-kit',model=model,reference='inferred',origin='frontage',seed=37,
        budget='section',inputs=[dict(path='tools/things/storefront-kit/families.py',sha256=hashlib.sha256(Path(__file__).read_bytes()).hexdigest())],
        sources=[dict(date='2026-12-13',url='https://github.com/Moulik-Budhiraja/waterloo-game',dimensions=bounds)],
        variants=[dict(id='stock',tint={},outputs=list(files))],parts=records,files=files,
        levels=[dict(bounds=bounds,maxInstances=1,eligible=i==0) for i in range(3)],
        slots=[dict(id=m) for m in palette],joints=[],clips=[],sockets=sockets)
    (folder/'manifest.json').write_text(json.dumps(manifest,separators=(',',':'))+'\n')
    print('COST',model,sum(p['triangles'] for p in costs.values()))
    for ob in objects:
        bpy.data.objects.remove(ob,do_unlink=True)
    objects.clear()
    parts.clear()

def light(id,x,y,z,w,h,side=False):
    def piece(k,u,v,b,a,m):
        if side: part(id+k,x,y+v,z+u,.024,a,b,m)
        else: part(id+k,x+u,y+v,z,b,a,.024,m)
    piece('',0,0,w-.012,h-.012,'glass')
    for i,s in enumerate([-1,1]):
        piece('-side'+str(i),s*(w-.006)/2,0,.006,h,'rubber')
        piece('-seal'+str(i),0,s*(h-.006)/2,w-.012,.006,'rubber')

for model,w,stile,rail in [('swing',1,.0889,1.05),('slide',1,.0889,1.05),('lazeez',.944,.057,1.03*2.284/2.74)]:
    span=w-.006-stile
    hand=-1 if model=='lazeez' else 1
    for i,s in enumerate([-1,1]):
        x=s*span/2
        part('stile'+str(i),x,1.145,0,stile,2.272,.045,'dark')
        part('stop'+str(i),s*(w-.003)/2,1.145,0,.003,2.272,.022,'rubber')
        if model!='slide':
            part('return'+str(i),x,rail,-.0575,.0254,.0254,.07,'nickel','z')
            part('lug'+str(i),hand*span/2,1.05+s*.1524,.0575,.0254,.0254,.07,'nickel','z')
    part('kick',0,.09155,0,span-stile,.1651,.045,'dark')
    part('top',0,2.23655,0,span-stile,.0889,.045,'dark')
    part('sweep',0,.0045,0,w,.009,.022,'rubber')
    part('head',0,2.2825,0,w,.003,.022,'rubber')
    light('pane',0,1.1831,0,span-stile,2.018)
    if model=='slide':
        part('grip',span/2,1.05,.022,.04,.25,.001,'rubber')
        part('track',0,2.31,0,w,.052,.09)
    else:
        part('push',0,rail,-.0925,span,.0254,.0254,'nickel','x')
        part('pull',hand*span/2,1.05,.0925,.0254,.3048,.0254,'nickel','y')
        for i,y in enumerate([.2,1.1,2.05]):
            part('hinge'+str(i),-hand*(w/2-.013),y,.029,.0254,.11,.0254,'nickel','y')
    export(model)

for cloth in (True,False):
    fall,depth,h,mat=(.45,1.05,.15,'cloth') if cloth else (.06,1.2,.12,'dark')
    slope=math.atan2(fall,depth)
    length=math.hypot(fall,depth)
    part('skin',0,3.05-fall/2,depth/2,5.9,.009,length,mat,tilt=slope)
    part('face',0,3.05-fall-h/2,depth,5.9,h,.012,mat)
    for i,x in enumerate([-2.92,2.92]):
        t=.0254 if cloth else .04
        part('arm'+str(i),x,3.05-fall-.022,depth/2,t,t,depth,'nickel','z' if cloth else '')
    if cloth:
        part('hem',0,2.456,1.059,5.9,.012,.006,'dark')
        for i,x in enumerate([-1.95,-.9,.9,1.95]):
            part('stitch'+str(i),x,2.831,.525,.006,.005,length,'dark',tilt=slope)
    export(mat if cloth else 'metal')

for model,w,top,sill,head,band,cut in [('street',6,4,.45,2.9,3.1,1.8),('plaza',7.5,4.25,.22,3,3.2508,1),('box',12,7,.15,4,4.4,2)]:
    part('band',0,(top+band)/2,0,w,top-band,.15,'band')
    street=model=='street'
    depth=0 if street else 1.8 if model=='plaza' else 2.4
    soffit=head+.0508
    part('soffit',0,(soffit+band)/2,depth/2,w,band-soffit,depth+.1143,'dark')
    for i,s in enumerate([-1,1]):
        k='side'+str(i)
        if street:
            part(k+'-rear',s*.8746,1.45,-.9,.0508,2.9,.1143)
            part(k+'-jamb',s*.5254,1.45,-.9,.0508,2.9,.1143)
            light(k+'-return',s*.9254,1.45,-.45,.7857,2.9,True)
            light(k+'-inset',s*.7,1.45,-.9,.2984,2.9)
        else:
            a,b,c=(3.75,1.5,.24) if model=='plaza' else (5.5,2,.5)
            part(k+'-post',s*a,soffit/2,b,c,soffit,c,'pier')
        n=math.ceil(((w-cut)/2-.0508)/1.5)
        step=((w-cut)/2-.0508)/n
        for j in range(n+1):
            id=k+'-bay'+str(j)
            u=cut/2+.0254+j*step
            part(id+'-bar',s*u,soffit/2,0,.0508,soffit,.1143)
            if j==n:continue
            x=s*(u+step/2)
            b=step-.0508
            for label,y,h,z,d,mat in [('toe',.025,.05,-.01,.0943,'dark'),('base',sill/2,sill-.10,0,.1143,'band'),
                ('cap',sill-.025,.05,.0125,.1393,'frame'),('drip',sill-.055,.01,.077,.01,'dark'),
                ('rail',2.3094,.0508,0,.1143,'frame'),('head',head+.0254,.0508,0,.1143,'frame')]:
                part(id+'-'+label,x,y,z,b,h,d,mat)
            light(id,x,(sill+2.284)/2,0,b,2.284-sill)
            light(id+'-fan',x,(head+2.3348)/2,0,b,head-2.3348)
    z=-.9 if street else 0
    if street:
        part('ceiling',0,2.9254,-.45,1.8,.0508,.9,'band')
        part('threshold',0,-.01,-.45,1.8,.02,.9,'pier')
    part('lintel',0,2.3094,z,1 if street else cut,.0508,.1143)
    part('head',0,head+.0254,0,cut,.0508,.1143)
    light('fan',0,(head+2.3348)/2,z,1 if street else cut,head-2.3348)
    export(model)
(out/'families.json').write_text(json.dumps(recipes,separators=(',',':')).replace('},{','},\n{')+'\n')
