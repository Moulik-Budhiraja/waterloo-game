"""blender -b -t 4 --factory-startup --python-exit-code 1 -P tools/things/animal-rigs-and-locomotion/build.py"""
import bpy, math, json, hashlib
from pathlib import Path
from mathutils import Vector as V

item = 'animal-rigs-and-locomotion'
out = Path.cwd()/'public/assets/things'/item
profiles = dict(dog=(.50,.48,.22,20,1.5), cat=(.25,.30,.13,4,1.1),
                small=(.11,.19,.08,.5,1), hoof=(1.50,1.35,.55,450,1.6), bird=(.25,.40,.20,3,.9))
def xyz(p):
    x,y,z=p
    return x,-z,y

def build(name, H,B,W,mass,walk):
    bird,hoof = name=='bird',name=='hoof'
    bpy.ops.wm.read_factory_settings(use_empty=True)
    scene=bpy.context.scene
    arm=bpy.data.armatures.new('companion' if name in ('dog','cat') else name)
    rig=bpy.data.objects.new(arm.name,arm)
    scene.collection.objects.link(rig)
    bpy.context.view_layer.objects.active=rig
    bpy.ops.object.mode_set(mode='EDIT')
    points,verts,faces,colors,groups=({},[],[],[],{})
    def joint(key,p,parent=None):
        bone=arm.edit_bones.new(key)
        points[key]=V(p)
        bone.head=xyz(p)
        bone.tail=bone.head+V((0,0,H*.06))
        if parent: bone.parent=arm.edit_bones[parent]
        return points[key]
    coat=dict(dog='bf6932',cat='737588',small='a97753',hoof='944627',bird='645c51')[name]
    ink,cream='251f24','f6dfbb'
    def shape(key,c,r,color=coat,axis=(0,0,1),n=6):
        # Closed tapered rings, long axis along the segment.
        rot=V((0,0,1)).rotation_difference(V(axis).normalized())
        base=len(verts)
        for j,(z,k) in enumerate([(-1,0),(-.59,.81),(0,1),(.59,.81),(1,0)]):
            for i in range(n if k else 1):
                a=2*math.pi*i/n
                p=V(c)+rot@V((math.cos(a)*k*r[0],math.sin(a)*k*r[1],z*r[2]))
                groups.setdefault(key,[]).append(len(verts))
                verts.append(xyz(p))
                colors.append(tuple(bytes.fromhex(color)[i]/255 for i in range(3))+(1,))
        for i in range(n):
            a,b=base+1+i,base+1+(i+1)%n
            faces.extend([(base,b,a),(a,b,b+n,a+n),(a+n,b+n,b+2*n,a+2*n),(a+2*n,b+2*n,base+3*n+1)])
    def link(key,a,b,r,color=coat):
        shape(key,(a+b)/2,(r,r,(a-b).length*.5+r*.63),color,b-a)
    joint('root',(0,0,0))
    hip=joint('pelvis',(0,H,0 if bird else -B/2),'root')
    spine=joint('spine',(0,H,0),'pelvis')
    if name=='small': joint('gather',(0,H,.25*B),'spine')
    breast=joint('chest',(0,H,B/2),'gather' if name=='small' else 'spine')
    shape('spine',(0,H*.94,0),(W*.5,W*.59,B*.57 if bird else B*.72),coat,n=10)
    if not bird: shape('pelvis',hip,(W*.47,W*.58,W*.54))
    shape('chest',breast-V((0,.05*H,.07*B)),(.49*W,.62*W,.56*W),cream if not hoof else coat)
    head=breast+V((0,(1.08 if bird else .47 if hoof else .32)*H,.65*W))
    prev=breast
    for j in range(3 if bird else 1):
        key='neck'+str(j)
        joint(key,prev,'chest' if not j else 'neck'+str(j-1))
        end=breast.lerp(head,(j+1)/(3 if bird else 1))
        link(key,prev,end,W*(.14 if bird else .39),ink if bird else coat)
        prev=end
    joint('head',head,key)
    size=W*(.24 if bird else .42)
    shape('head',head,(size,size,size*1.1),ink if bird else coat,n=9)
    muzzle=head+V((0,-size*(.77 if hoof else .23),size*(1.32 if hoof else .93)))
    joint('jaw',muzzle,'head')
    shape('jaw',muzzle,(size*.66,size*(.21 if bird else .6),size*(1.18 if hoof or bird else .75)),ink if bird else cream,(0,-.65 if hoof else 0,1))
    if not bird: shape('jaw',muzzle+V((0,-size*.46 if hoof else .09*size,.65*size)),(.34*size,.23*size,.22*size),ink)
    if not bird:
        a=hip
        for j in range(3):
            key='tail'+str(j)
            joint(key,a,'pelvis' if not j else 'tail'+str(j-1))
            b=a+V((0,(-.23 if hoof else .15 if name=='cat' else .07)*H,-B*(.08 if hoof else .23)))
            link(key,a,b,(.18-.035*j)*W,ink if hoof else cream if j==2 else coat)
            a=b
    legs=[]
    for sign,side in [(1,'l'),(-1,'r')]:
        shape('head',head+V((sign*.81,.19,.53))*size,(size*.136,)*3,'100f10',n=5)
        if bird:
            joint(side+'tail',(sign*.04,H,-B*.4),'pelvis')
            shape(side+'tail',(sign*.04,H,-B*.55),(.054,.024,.105),ink)
            # Extended chain in bind space. Fold about the shoulder in the ground pose.
            for j,(part,x) in enumerate(zip(['wing','forewing','wrist','fan'],[.1,.35,.55,.8])):
                key=side+part
                a=joint(key,(sign*x,H,.02),'chest' if not j else parent)
                if j<3: shape(key,a+V((sign*[.125,.1,.125][j],0,0)),([.15,.13,.15][j],.023,.114-.027*j),ink if j==2 else coat)
                parent=key
        else:
            a=joint(side+'ear',head+V((sign*.62,.55,-.28))*size,'head')
            link(side+'ear',a,a+V((sign*.26,1.8 if name=='small' else .8,-.25))*size,.31*size,ink)
        for fore in ([False] if bird else [False,True]):
            k=side+('f' if fore else 'h')
            parent='chest' if fore else 'pelvis'
            a=points[parent]+V((sign*.35*W,0,0))
            if fore:
                joint(k+'scapula',a,parent)
                parent=k+'scapula'
            pole=-1 if fore else 1
            b=a+V((0,-.39,pole*math.sqrt(.25-.39**2)))*H
            c=a+V((0,-.78*H,0))
            d=a-V((0,H,0))
            names=['arm','forearm','carpus'] if fore else ['thigh','shin','hock']
            if hoof: names[2]='pastern'
            for j,(start,end) in enumerate([(a,b),(b,c),(c,d)]):
                key=k+names[j]
                joint(key,start,parent)
                radius=min(H*[.112,.075,.052][j],W*.24)
                link(key,start,end+V((0,radius*.8 if j==2 else 0,0)),radius,ink if bird or (hoof and j>0) else coat)
                parent=key
            sole=k+('hoof' if hoof else 'foot')
            joint(sole,d,parent)
            shape(sole,d+V((0,.052,.025))*H,(.065*H,.06004*H,.102*H),ink if hoof or bird else cream)
            for j in range(4 if bird else 1):
                toe=joint(k+'toe'+str(j),d+V(((j-1)*.035 if bird and j<3 else 0,.024,.055))*H,sole)
                if not hoof: shape(k+'toe'+str(j),toe+V((0,0,-.11 if j==3 else .055))*H,(.019*H if bird else .052*H,.02523*H,.09*H if bird else .05*H),ink if bird else cream,n=5)
            legs.append(dict(id=k,chain=[k+x for x in names]+[sole],pole=pole,reach=1.22*H))
    bpy.ops.object.mode_set(mode='OBJECT')
    mesh=bpy.data.meshes.new('calibration')
    mesh.from_pydata(verts,[],faces)
    obj=bpy.data.objects.new('skin',mesh)
    scene.collection.objects.link(obj)
    attr=mesh.color_attributes.new(name='coat',type='BYTE_COLOR',domain='POINT')
    for v,col in zip(attr.data,colors): v.color_srgb=col
    mat=bpy.data.materials.new('fur')
    mat.roughness=.86
    mesh.materials.append(mat)
    for p in mesh.polygons: p.use_smooth=True
    for key,indices in groups.items(): obj.vertex_groups.new(name=key).add(indices,1,'REPLACE')
    obj.parent=rig
    obj.modifiers.new('bones','ARMATURE').object=rig
    mesh.calc_loop_triangles()
    tri=len(mesh.loop_triangles)
    print(name,tri,flush=True)
    assert tri<=2000
    folder=out/name
    folder.mkdir(exist_ok=True,parents=True)
    outputs,files=[],{}
    for level in range(3):
        obj.name='part__body__fur__l'+str(level)
        filename=name+'-l'+str(level)+'.glb'
        outputs.append(filename)
        bpy.ops.export_scene.gltf(filepath=str(folder/filename),export_animations=False,export_vertex_color='ACTIVE',export_all_vertex_colors=True)
        data=(folder/filename).read_bytes()
        files[filename]=dict(bytes=len(data),sha256=hashlib.sha256(data).hexdigest(),textureBytes=0,parts=dict(body=dict(triangles=tri,colourDraws=1,shadowDraws=1)))
    bounds=[max(v)-min(v) for v in zip(*[(x,z,-y) for x,y,z in verts])]
    asset=dict(version=1,item=item,model=name,reference='dog',origin='support',seed=138,budget='body',inputs=[],
        sources=[dict(url='https://media1.tenor.com/m/RfsbEvg-OEEAAAAC/walk-walking-dog.gif',date='2022-08-09',dimensions=bounds)],
        levels=[dict(bounds=bounds,maxInstances=1,eligible=True)]*3,variants=[dict(id=name,outputs=outputs,tint={})],
        parts=[dict(id='body',parent=None,slots=['fur'],pivot=[0]*3,mass=0,anchor='rigid',status='decorative',reason='QA skin, solver owns support',shapes=[],intact='body',replacement=None)],
        files=files,slots=[dict(id='fur')],sockets=[],clips=[],joints=[dict(id=k) for k in points],
        animal=dict(version=1,topology=arm.name,H=H,B=B,W=W,mass=mass,walk=walk,legs=legs,
            scores=dict(waddle=[[0,.5],.55,.36]) if bird else dict(walk=[[0,.25,.5,.75],.6,.7],trot=[[0,.5,.5,0],.4,.48],canter=[[0,.3,.3,.56],.32,.6],gallop=[[0,.38,.14,.54],.21,.55])))
    (folder/'manifest.json').write_text(json.dumps(asset,indent=2)+'\n')
for name,params in profiles.items(): build(name,*params)

# Pitch fixture. Origin on the upper surface.
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.mesh.primitive_cube_add(size=1,location=(0,0,-.05))
deck=bpy.context.object
deck.dimensions=(12,7,.1)
mat=bpy.data.materials.new('slate')
mat.diffuse_color=(.19,.245,.26,1)
mat.roughness=.9
deck.data.materials.append(mat)
bpy.ops.export_scene.gltf(filepath=str(out/'deck.glb'),export_animations=False)
