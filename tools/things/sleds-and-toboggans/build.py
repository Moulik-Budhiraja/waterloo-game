"""Run blender -b -t 2 -P tools/things/sleds-and-toboggans/build.py from source."""
import bpy, bmesh, hashlib, json, re
from pathlib import Path
from math import sin, cos, pi
item='sleds-and-toboggans'
sources=re.findall(r'\((https://[^)]+)\)',Path('design/specs/'+item+'.md').read_text())
models={'saucer':(.61,.105,.61,.85,.245,.087,0,.008),
        'toboggan':(.54,.145,1.17,1.9,.235,.095,.285,.03),
        'carpet':(.44,.08,.94,.32,.195,.004,.17,.001),
        'wood':(.5207,.1651,1.0668,4.99,.195,.132,.2334,.1651)}
identity=[0,0,0,1]
def digest(f):return hashlib.sha256(Path(f).read_bytes()).hexdigest()
def part(name,slot='plastics'):
    global points,faces,shapes
    points,faces,shapes=[],[],[]
    groups[name]=(slot,points,faces,shapes)
def strips(rows,loop=False):
    n=len(rows[0])
    start=len(points)
    for row in rows:points.extend(row)
    for j in range(len(rows)-1):
        for i in range(n if loop else n-1):
            a=start+j*n+i;b=start+j*n+(i+1)%n
            faces.append((a,b,b+n,a+n))
def shape(x,y,z,w,h,d,rot=identity):
    shapes.append(dict(id='piece-'+str(len(shapes)),type='box',center=[x,y,z],size=[w,h,d],rotation=rot))
def block(x,y,z,w,h,d,solid=True,bevel=0):
    if solid:shape(x,y,z,w,h,d)
    a=w/2;b=d/2;c=bevel if level<2 else 0
    outline=[(-a,-b),(a,-b),(a,b),(-a,b)] if not c else [(-a+c,-b),(a-c,-b),(a,-b+c),(a,b-c),(a-c,b),(-a+c,b),(-a,b-c),(-a,-b+c)]
    ring(x,y,z,h,outline)
def ring(x,y,z,h,outline):
    n=len(outline);i=len(points)
    strips([[(x+a,y+j*h/2,z+b) for a,b in outline] for j in [-1,1]],True)
    faces.extend([tuple(range(i,i+n)),tuple(range(i+n,i+2*n))])
def sheet(x,w,path,t,solid=True):
    i=len(points)
    strips([[(x+s*w/2,y+u*t,z) for s,u in [(-1,0),(1,0),(1,1),(-1,1)]] for z,y in path],True)
    faces.extend([tuple(range(i,i+4)),tuple(range(len(points)-4,len(points)))])
    if solid:
        for (z,y),(zz,yy) in zip(path,path[1:]):
            from math import atan2,hypot
            angle=-atan2(yy-y,zz-z)/2
            shape(x,(y+yy+t)/2,(z+zz)/2,w,max(.004,t),hypot(yy-y,zz-z),[sin(angle),0,0,cos(angle)])
def generate():
    part('body','wood' if model=='wood' else 'plastics')
    if model=='saucer':
        n=[64,32,16][level]
        profile=[(.18,0),(.21,.006),(.26,.034),(.293,.093),(.305,.096),(.305,.103),(.30,.105),(.291,.102),(.287,.091),(.257,.037),(.207,.009),(.18,.003)]
        if level==2:profile=[profile[i] for i in (0,2,3,4,6,8,9,11)]
        circle=[(cos(2*pi*i/n),sin(2*pi*i/n)) for i in range(n)]
        strips([[(a*r,y,b*r) for a,b in circle] for r,y in profile],True)
        faces.extend([tuple(range(n)),tuple(range(len(points)-n,len(points)))])
        shapes.append(dict(id='base',type='hull',center=[0]*3,rotation=identity,vertices=[[a*.18,y,b*.18] for a,b in circle[::max(1,n//24)] for y in (0,.003)]))
        for j in range(16):
            v=j*pi/8
            shapes.append(dict(id='rim-'+str(j),type='hull',center=[0]*3,rotation=identity,vertices=[[r*cos(v+t),y,r*sin(v+t)] for t in (0,pi/8) for r,y in [(.18,0),(.26,.034),(.305,.105),(.29,.105),(.18,.005)]]))
    if model=='toboggan':
        path=[(.585,.012),(-.395,.012)]+[(-.395-.19*sin(i*pi/16),.012+.121*(1-cos(i*pi/16))) for i in range(1,9)]
        sheet(0,.50,path,.012)
        block(0,.079,.575,.5,.132,.02,bevel=.008)
        for z in [.245,-.215]:block(0,.027,z,.37,.006,.39,bevel=.04)
        for s in [-1,1]:
            block(s*.15,.006,.075,.018,.012,.98,bevel=.007)
            block(s*.26,.083,0,.02,.124,1.17,bevel=.009)
            block(s*.254,.14,0,.032,.01,1.165,False,.012)
    if model=='carpet':
        # At L1 the rolled side reinforcements cover the thin sheet's
        # longitudinal faces. Preserve both broad surfaces and their UVs.
        n=24 if level<2 else 1
        sheet(0,.44,[(.47-i*.8/n,0) for i in range(n+1)],.000762)
        if level==1:
            faces[:]=[face for i,face in enumerate(faces) if i>=4*n or i%2==0]
        def path(i,j):return [(-.33-.14*k/12,.079238*(k/12)**2) for k in range(i,j+1)]
        for a,b in [(0,5),(8,12)]:sheet(0,.44,path(a,b),.000762)
        for x,w in [(-.19,.06),(0,.14),(.19,.06)]:sheet(x,w,path(5,8),.000762)
        for s in [-1,1]:
            for i in [5,8]:
                z,y=path(i,i)[0];block(s*.115,y+.002,z,.103,.004,.005,False)
            block(.216*s,.002,.07,.008,.004,.8,False)
    if model=='wood':
        for x in [-.114,0,.114]:block(x,.1576,.075,.105,.015,.9168,bevel=.012)
        for z in [.38,-.25]:block(0,.136,z,.402,.028,.05,bevel=.009)
        part('runners','metals')
        for s in [-1,1]:
            path=[(.52,0),(-.3534,0)]+[(-.3534-.18*sin(i*pi/16),.116*(1-cos(i*pi/16))) for i in range(1,9)]
            sheet(s*.16,.012,path,.016)
            for z in [.38,-.25]:
                block(.16*s,.069,z,.014,.106,.032)
            if level<2:
                block(.16*s,.002,.08,.013,.003,.87,False)
        if level<2:
            for x in [-.114,0,.114]:
                for z in [.38,-.25]:ring(x,.1653,z,.0004,[(.006*cos(i*pi/6),.006*sin(i*pi/6)) for i in range(12)])
        if level<2:part('yoke','paint')
        block(0,.135,-.505,.5207,.024,.052,bevel=.023)
    if level!=2:part('handles','wood' if model=='wood' else 'plastics')
    for s in [-1,1]:
        if model=="carpet":
            block(s*gx,.002,gz,.042,.004,.14,bevel=.012)
            continue
        block(s*gx,gy-.004,gz,.016,.008,.132,bevel=.007)
        for t in [-1,1]:
            x=.265 if model=='saucer' else .248 if model=='toboggan' else gx
            block(s*x,gy-.007,gz+t*.058,2*abs(x-gx)+.016,.014,.016,bevel=.006)
        if model=='wood':block(s*gx,.124,.052,.02,.016,.74,bevel=.009)
for index,(model,(w,h,d,mass,gx,gy,gz,seat)) in enumerate(models.items()):
    out=Path('public/assets/things')/item/model
    out.mkdir(exist_ok=True,parents=True)
    files={};outputs=[]
    for level in range(3):
        bpy.ops.wm.read_factory_settings(use_empty=True)
        groups={};generate()
        costs={}
        for name,(slot,vertices,polys,volumes) in groups.items():
            mesh=bpy.data.meshes.new(name)
            mesh.from_pydata([(x,-z,y) for x,y,z in vertices],[],polys)
            bm=bmesh.new();bm.from_mesh(mesh);bmesh.ops.recalc_face_normals(bm,faces=list(bm.faces));bm.to_mesh(mesh);bm.free()
            uv=mesh.uv_layers.new()
            for loop in mesh.loops:
                x,y,z=mesh.vertices[loop.vertex_index].co
                uv.data[loop.index].uv=(y+.3*z,x+.7*z)
            obj=bpy.data.objects.new(f'part__{name}__{slot}__l{level}',mesh)
            bpy.context.collection.objects.link(obj)
            mat=bpy.data.materials.get(slot) or bpy.data.materials.new(slot)
            mat.diffuse_color=(*{'plastics':(.47,.04,.02),'paint':(.47,.04,.02),'wood':(.54,.29,.1),'metals':(.49,.52,.56)}[slot],1)
            mat.use_nodes=True
            shader=mat.node_tree.nodes.get('Principled BSDF')
            shader.inputs['Base Color'].default_value=mat.diffuse_color
            shader.inputs['Metallic'].default_value=1 if slot=='metals' else 0
            shader.inputs['Roughness'].default_value={'metals':.33,'wood':.57}.get(slot,.41)
            mesh.materials.append(mat)
            costs[name]=dict(triangles=sum(len(f)-2 for f in polys),colourDraws=1,shadowDraws=1)
        if not level:
            parts=[dict(id=k,parent=None,slots=[v[0]],pivot=[0]*3,mass=mass*(.8 if k=='body' else .2/(len(groups)-1)),anchor='free',status='solid',shapes=v[3],intact=k,replacement=None) for k,v in groups.items()]
        else:
            for p in parts:
                if p['id'] not in groups:
                    empty=bpy.data.objects.new("part__%s__%s__l2"%(p['id'],p['slots'][0]),None)
                    bpy.context.collection.objects.link(empty)
                    costs[p['id']]=dict(triangles=0,colourDraws=0,shadowDraws=0)
        file=out/f'stock-l{level}.glb'
        bpy.ops.export_scene.gltf(filepath=str(file.resolve()),export_format='GLB',export_yup=True,export_animations=False,export_cameras=False)
        outputs.append(file.name)
        files[file.name]=dict(sha256=digest(file),bytes=file.stat().st_size,textureBytes=0,parts=costs)
        print('cost',model,level,sum(v['triangles'] for v in costs.values()))
    sockets=[dict(id='grip-'+side,part='handles',size=[.016,.008,.1],center=[s*gx,gy,gz],rotation=identity) for side,s in [('left',-1),('right',1)]]
    for j,z in enumerate([.245,-.215] if index==1 else [0]):
        sockets.append(dict(id='seat-'+str(j),part='body',size=[.32,.001,.42],center=[0,seat,z],rotation=identity))
    recipe=dict(version=1,item=item,model=model,reference='bench',origin='ground',seed=138,budget='prop',
        inputs=[dict(path='tools/things/'+item+'/build.py',sha256=digest(__file__))],sources=[dict(url=sources[index],date='2026-12-26',dimensions=[w,h,d])],
        variants=[dict(id='stock',tint={},outputs=outputs)],levels=[dict(bounds=[w,h,d],maxInstances=106,eligible=i==0 or model=='carpet' and i==1) for i in range(3)],parts=parts,slots=[dict(id=k) for k in sorted(set(p['slots'][0] for p in parts))],sockets=sockets,clips=[],joints=[],files=files)
    (out/'manifest.json').write_text(json.dumps(recipe,indent=2)+'\n')
