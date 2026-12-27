"""Run Blender from repo root with -b --factory-startup -P tools/things/dog-breeds/build.py"""
import bpy, hashlib, json, math
from math import sin, cos, pi, radians
from mathutils import Vector as V
from pathlib import Path

out = Path('public/assets/things/dog-breeds/companion')
out.mkdir(parents=True, exist_ok=True)
gauge = json.loads((out.parents[1]/'animal-rigs-and-locomotion/dog/manifest.json').read_text())
rows = [s.split('|')[1:-1] for s in Path('design/specs/dog-breeds.md').read_text().splitlines()
        if s.startswith('|') and s.split('|')[1].isdigit()]
for dims, kg in [('34/31/12/7/10', '7'), ('25/23/9/5/8', '3')]:
    rows.append([*rows[4][:2], dims, kg, *rows[4][4:-1], 'quick'])
hair = dict(sleek=(4,0,0), dense=(12,0,0), feather=(16,1,0), ruff=(28,2,0),
            wire=(15,1,18), silk=(40,2,12), wave=(24,4,10), curl=(22,6,14))
tails = dict(otter=(0,-10,-20,.14), brush=(-35,-50,-20,.16), flag=(-10,-15,5,.10),
             whip=(-35,-45,-30,.07), sickle=(30,80,130,.12), high=(40,55,65,.08), curl=(55,140,220,.12), stub=(-35,-35,-35,.10))

def xyz(p):
    return p[0],-p[2],p[1]

def sculpt(row, level):
    number, name, dims, kg, ear, tail, coat, pattern, gait = row
    H,B,W,M,K = [int(v)/100 for v in dims.split('/')]
    length, wave, beard = [v*.001 for v in hair[coat]]
    beard = min(.15*K,beard)
    fur = min(.12*H,length)
    face = min(.15*K,length)
    fringe = min(.12*H,fur+(.03 if coat=='feather' else 0))
    mane = min(.12*H,fur+(.025 if coat=='ruff' else 0))
    points, parents, weights, verts, zones, faces = {}, {}, [], [], [], []
    def joint(key,p,parent=None):
        points[key], parents[key] = V(p), parent
        return points[key]
    def blend(a,b,t):
        return {a:1-t,b:t}
    # Cross sections use a local right/up frame. Keep ring and vertex IDs identical
    # across all targets, including collapsed furnishings on short coats.
    def loft(zone, sections, n=12, grain=0):
        n = max(4,round(n*[1,.73,.48][level]))
        start = len(verts)
        for j,(c,u,v,w) in enumerate(sections):
            for i in range(n):
                a=2*pi*i/n
                k=1+grain*(.65*sin(7*a+j*2.3)+.35*cos(5*a-j*1.7))
                p=V(c)+(V(u)*cos(a)+V(v)*sin(a))*k
                verts.append(xyz(p))
                weights.append({w:1} if isinstance(w,str) else w)
                zones.append(zone)
                if j:
                    b=start+(j-1)*n+i
                    d=start+(j-1)*n+(i+1)%n
                    faces.extend([(b,d,d+n),(b,d+n,b+n)])
        end=len(verts)-n
        for i in range(1,n-1):
            faces.extend([(start,start+i+1,start+i),(end,end+i,end+i+1)])
    def oval(zone,key,c,r,n=10,axis=(0,0,1)):
        q=V((0,0,1)).rotation_difference(V(axis).normalized())
        loft(zone,[(V(c)+q@V((0,0,z*r[2])),q@V((k*r[0],0,0)),q@V((0,k*r[1],0)),key)
                   for z,k in [(-.99,.14),(-.72,.70),(0,1),(.72,.70),(.99,.14)]],n)
    joint('root',(0,0,0))
    hip=joint('pelvis',(0,H,-B/2),'root')
    joint('spine',(0,H,0),'pelvis')
    chest=joint('chest',(0,H,B/2),'spine')
    joint('neck0',chest,'chest')
    head=joint('head',chest+V((0,.24,.34))*H,'neck0')
    stop=head+V((0,-.06,.525))*K
    nose=stop+V((0,0,M))
    joint('jaw',nose+V((0,-.21,-.05))*K,'head')
    # Croup, loin, sprung ribs, brisket. Dorsal and ventral contours are independent.
    rings=[]
    for z,top,under,width in [(-.68,.82,.71,.09),(-.64,.93,.62,.30),(-.57,.986,.56,.42),
            (-.47,1,.56,.455),(-.34,.994,.61,.416),(-.24,.988,.628,.38),(-.14,.99,.59,.396),
            (0,1,.53,.46),(.14,1,.49,.49),(.28,1,.48,.5),(.4,1,.48,.49),(.5,1,.50,.462),
            (.58,.98,.55,.405),(.65,.94,.62,.307),(.70,.89,.70,.19),(.72,.83,.76,.07)]:
        if number in ('28','29'):
            under+=.10*max(0,1-abs(z+.24)/.23)
            width*=1-.20*max(0,1-abs(z+.24)/.29)
        w=blend('spine','pelvis' if z<0 else 'chest',min(1,abs(z)*2))
        rings.append(((0,(top+under)*H/2,z*B),(width*W+fur*.65,0,0),(0,(top-under)*H/2+fur*.65,0),w))
    loft(1,rings,24,wave*6)
    axis=V((0,.83,.56)).normalized()
    dorsal=V((0,axis.z,-axis.y))
    base=chest+V((0,-.23,-.04))*H
    rings=[]
    for t,r in [(0,.39),(.17,.49),(.32,.50),(.46,.45),(.57,.39),(.7,.35),(.86,.32),(1,.26)]:
        c=base.lerp(head,t)
        radius=r*W+(.4*face if t>.57 else mane*.65)
        rings.append((c,(radius,0,0),dorsal*(radius*1.12),'neck0'))
    loft(2,rings,20,wave*7)
    mid=base.lerp(head,.70)
    radius=.35*W+.4*face+.003
    lead=mid+dorsal*(1.12*radius+.025*H)
    loft(14,[(mid+axis*(a*H),(radius*k,0,0),dorsal*(1.12*radius*k),'neck0')
             for a,k in [(-.02,.94),(-.02,1),(.02,1),(.02,.94)]],20)
    ring=[]
    for j in range(17):
        a=j*pi/8
        v=axis*cos(a)+dorsal*sin(a)
        ring.append((lead+v*(.02*H),v*(.005*H),V((.005*H,0,0)),'neck0'))
    loft(15,ring,6)
    # Brow shelf, occiput and cheeks.
    loft(3,[(head+V((0,y,z))*K,(w*K+face*.21,0,0),(0,r*K+face*.22,0),'head')
            for z,y,w,r in [(-.525,0,.1,.1),(-.45,0,.32,.31),(-.29,.01,.46,.405),
            (-.08,0,.5,.43),(.09,-.012,.49,.414),(.23,-.026,.45,.374),(.34,-.044,.388,.325),
            (.43,-.065,.31,.26),(.525,-.10,.205,.175)]],20,wave*3)
    wide=number in ('4','14','20','21','22','34')
    muzzle=(.36 if wide else .27)*K
    loft(4,[(stop+V((0,y*K,t*M)),(muzzle*w,0,0),(0,h*K,0),'head')
            for t,y,w,h in [(-.48,-.06,1.13,.21),(-.18,-.056,1.07,.19),(0,-.06,1,.16),
            (.42,-.072,.94,.15),(.73,-.079,.86,.14),(.91,-.08,.73,.115),(.98,-.08,.52,.082)]],16)
    oval(5,'jaw',stop+V((0,-.212*K,.31*M)),(.84*muzzle,.09*K+beard,.60*M),12)
    oval(10,'jaw',stop+V((0,-.174*K,.39*M)),(.90*muzzle,.035*K,.57*M),12)
    oval(11,'head',nose+V((0,-.028,-.063))*K,(.159*K,.102*K,.083*K),14)
    # Tapered chin locks. Use the same tags and winding even on a sleek face.
    for j in range([17,11,3][level]):
        t=(j+.5)/[17,11,3][level]
        x=2*t-1
        length=max(.0005,beard)*(.69+.31*cos(14*x))
        c=stop+V((x*muzzle*.69,-.254*K-beard*.50,(.60-.32*x*x)*M))
        oval(5,'jaw',c,(.057*K,.045*K,length),5,(x*.24,-1,.34))
    sleeves={}
    for s,side in [(1,'l'),(-1,'r')]:
        oval(10,'head',nose+V((s*.083,-.025,.002))*K,(.036*K,.029*K,.015*K),7)
        eye=head+V((s*.319,.06,.399))*K
        gaze=V((s*.64,.08,.77))
        oval(10,'head',eye,(.091*K,.085*K,.051*K),12,gaze)
        oval(12,'head',eye+gaze*(.024*K),(.067*K,.064*K,.039*K),12,gaze)
        oval(10,'head',eye+gaze*(.055*K),(.037*K,.043*K,.012*K),8,gaze)
        oval(6,'head',eye+V((.006*s,.102,-.045))*K,(.106*K,.05*K+beard*.45,.068*K),9,gaze)
        earroot=joint(side+'ear',head+V((s*.4,.25,-.13))*K,'head')
        floppy=ear in ('drop','spaniel')
        L=K*(1.15 if ear=='spaniel' else .8 if floppy else .72)
        sections=[]
        for j,t in enumerate([0,.14,.32,.5,.667,.79,.90,.97,1]):
            if floppy:
                centre=earroot+V((s*(.26*t*L+.06*K*min(1,t*6)+.002),-.966*t*L,.105*K*sin(pi*t)))
                u=V((0,0,1))*(.23*K+fringe*.36)*[.63,.86,1,1,.95,.86,.67,.41,.12][j]
                v=V((-1,-s*.26,0))*(.074*K+.35*fringe)
            elif ear=='rose':
                fold=max(0,t-.5)
                centre=earroot+V((s*.55*(t-1.5*fold),.835*(t-1.5*fold),-.866*fold))*L
                width=.22*K*[1,1,.97,.92,.83,.70,.53,.32,.10][j]
                u=V((.835,-s*.55,0))*width
                v=V((0,-1,.58) if fold else (0,0,-1))*.065*K
            else:
                fold=max(0,t-2/3) if ear=='tip' else 0
                centre=earroot+V((s*.259*t,.966*(t-1.174*fold),.985*fold))*L
                width=([.8,.93,1,.98,.92,.8,.62,.38,.12] if ear=='bat' else [1,.98,.88,.76,.62,.44,.29,.17,.04])[j]
                u=V((.966,-s*.259,0))*K*(.28 if ear=='bat' else .22)*width
                v=V((0,1,0) if fold else (0,0,-1))*K*.072*max(.22,width)
            sections.append((centre,u,v,side+'ear'))
        loft(7,sections,12,wave*5)
        for fore in [False,True]:
            key=side+('f' if fore else 'h')
            parent='chest' if fore else 'pelvis'
            a=points[parent]+V((s*.35*W,0,0))
            pole=-1 if fore else 1
            if fore:
                joint(key+'scapula',a,parent)
                parent=key+'scapula'
            names=[key+n for n in (['arm','forearm','carpus'] if fore else ['thigh','shin','hock'])]
            for bone,pt in zip(names,[a,a+V((0,-.39,pole*math.sqrt(.25-.39**2)))*H,a+V((0,-.78,0))*H]):
                joint(bone,pt,parent)
                parent=bone
            paw=joint(key+'foot',a-V((0,H,0)),parent)
            joint(key+'toe0',paw+V((0,.024,.032))*H,key+'foot')
            # A continuous envelope over the pole chain. Keep elbow and stifle
            # inside the muscle, with a high tuck behind the last rib.
            sections=[]
            for y,z,r,t in [(1,.015,.03,-1),(.95,0,.065,-.94),(.87,0,.095,-.80),
                   (.77,.022,.109,-.54),(.67,.082,.09,-.1),(.61,.106,.079,.5),
                   (.55,.106,.069,.92),(.48,.078,.056,1),(.36,.036,.044,1),
                   (.27,.002,.036,1.16),(.22,-.018,.041,1.5),(.176,-.015,.033,1.9),
                   (.12,-.007,.029,2),(.067,0,.031,2.4),(.04,0,.021,3)]:
                links=['chest' if fore else 'pelvis',*names,key+'foot']
                j=min(3,math.floor(t+1))
                w=blend(links[j],links[j+1],t+1-j)
                scale=(.83 if fore else 1.22) if y>.46 else 1
                c=paw+V((-s*W*.09*max(0,(y-.62)/.38),y,pole*z*(.78 if fore else 1.24)))*H
                hairline=min(1,max(0,(y-.09)*4))*(fringe if fore else mane)
                sections.append((c-V((0,0,hairline*.26)),(min(r*H,W*.22)+hairline*.24,0,0),
                                 (0,0,r*scale*H*1.19+hairline*.52),w))
            sleeves[s,fore]=sections
            loft(8,sections,12,wave*6)
            oval(8,key+'foot',paw+V((0,.038,.002))*H,(.04*H,.038*H,.055*H),10)
            oval(13,key+'foot',paw+V((0,.011,0))*H,(.036*H,.011*H,.049*H),8)
            for i in [-1,0,1]:
                oval(8,key+'toe0',paw+V((i*.024,.022,.043-abs(i)*.006))*H,(.015*H,.022*H,.024*H),7)
    a=hip+V((0,-.10,-.14))*H
    sections=[]
    angles=tails[tail]
    for i,angle in enumerate(angles[:3]):
        joint('tail'+str(i),a,'tail'+str(i-1) if i else 'pelvis')
        d=V((0,sin(radians(angle)),-cos(radians(angle))))
        if tail=='curl' and i==2:
            d=d*math.sqrt(1-(2/3)**2)+V((2/3,0,0))
        size=H*(.14 if tail=='stub' else .72)/3
        for j in range(5 if i==2 else 4):
            t=(i+j/4)/3
            r=H*angles[3]/2*(1-.75*t)
            f=fringe*(.3+sin(pi*t))*(1.4 if tail=='flag' else .48)
            v=V((0,d.z,-d.y)).normalized()
            c=a+d*(j*size/4)
            sections.append((c+v*f*.38,(r+f*.27,0,0),v*(r+f*.73),'tail'+str(i)))
        a+=d*size
    # Smooth each change of tail direction across the neighbouring rings.
    for i in (4,8):
        a,b,c=sections[i-1:i+2]
        sections[i]=((a[0]+b[0]*2+c[0])/4,b[1],(a[2]+c[2])*.5,b[3])
    loft(9,sections,12,wave*10)
    # Layered locks on the bib, breeches and behind the forelimbs.
    for i in range([66,40,10][level]):
        s=1 if i%2 else -1
        u=(i*.618034)%1
        t=(i*.3721)%1
        # Root each lock inside its own ring, with exactly the same weights.
        if i%3==0:
            centre,right,up,bone=rings[1+int(3*t)]
            angle=2*pi*u
            l=mane
        else:
            fore=i%3==2
            centre,right,up,bone=sleeves[s,fore][(5 if fore else 2)+int(4*t)]
            angle=-pi/2+s*(.12+u*.96)
            l=fringe if fore else mane
        surface=V(right)*cos(angle)+V(up)*sin(angle)
        radial=surface.normalized()
        c=V(centre)+surface*.97
        d=V((0,-1,-.25))+radial*.35
        oval(2 if i%3==0 else 8,bone,c+d*l*.23,(l*.34,l*.34,l*(.7+u*.32)),5,d)
    return verts, faces, weights, zones, points, parents, lead

files,levels={},[]
for level in range(3):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    arm=bpy.data.armatures.new('companion')
    rig=bpy.data.objects.new('companion',arm)
    bpy.context.scene.collection.objects.link(rig)
    bpy.context.view_layer.objects.active=rig
    verts,faces,weights,zones,points,parents,lead=sculpt(rows[0],level)
    bpy.ops.object.mode_set(mode='EDIT')
    for key,p in points.items():
        bone=arm.edit_bones.new(key)
        bone.head=xyz(p)
        bone.tail=bone.head+V((0,0,.03))
        if parents[key]: bone.parent=arm.edit_bones[parents[key]]
    bpy.ops.object.mode_set(mode='OBJECT')
    mesh=bpy.data.meshes.new('companion')
    mesh.from_pydata(verts,[],faces)
    mesh.materials.append(bpy.data.materials.new('fur'))
    for poly in mesh.polygons: poly.use_smooth=True
    # Jaw leather, nostrils and paws need different growth centres from the skull and leg.
    growth=[]
    for zone,(x,z,y),weight in zip(zones,verts,weights):
        paw=zone in (8,13) and len(weight)==1 and next(iter(weight)).endswith(('foot','toe0'))
        if paw: code=3
        elif zone in (4,5,11) or (zone==10 and ('jaw' in weight or -z>points['head'].z+.525*.17)): code=2
        elif zone in (3,6,7,10,12): code=1
        else: code=0
        growth.append(code)
    for name,values in [('_growth',growth),('_zone',zones),('_vid',range(len(zones)))]:
        attr=mesh.attributes.new(name,'FLOAT','POINT')
        for v,value in zip(attr.data,values): v.value=value
    obj=bpy.data.objects.new('part__body__fur__l'+str(level),mesh)
    bpy.context.scene.collection.objects.link(obj)
    obj.parent=rig
    obj.modifiers.new('companion','ARMATURE').object=rig
    groups={key:obj.vertex_groups.new(name=key) for key in points}
    for i,weight in enumerate(weights):
        for key,w in weight.items():
            if w>0: groups[key].add([i],w,'REPLACE')
    fits=[]
    for i,row in enumerate(rows):
        target,topology,_,_,bones,_,lead=sculpt(row,level)
        assert topology==faces
        key=obj.shape_key_add(name='shape'+str(i),from_mix=False)
        key.value=0
        for v,p in zip(key.data,target): v.co=p
        fits.append(dict(joints={k:list(p) for k,p in bones.items()},lead=list(lead)))
    tri=len(faces)
    print(level,tri,flush=True)
    assert tri<=[12000,8000,4000][level]
    filename='companion-l'+str(level)+'.glb'
    bpy.ops.export_scene.gltf(filepath=str(out/filename),export_animations=False,export_attributes=True,
                              export_morph_normal=False,export_yup=True)
    data=(out/filename).read_bytes()
    document=json.loads(data[20:20+int.from_bytes(data[12:16],'little')])
    skin=document['meshes'][0]
    assert len(skin['weights'])==len(rows)-1 and not any(skin['weights'])
    assert len(skin['primitives'])==1 and len(document['skins'][0]['joints'])<=40
    assert document['accessors'][skin['primitives'][0]['indices']]['count']==tri*3
    files[filename]=dict(bytes=len(data),sha256=hashlib.sha256(data).hexdigest(),textureBytes=0,
                         parts=dict(body=dict(triangles=tri,colourDraws=1,shadowDraws=1)))
    bounds=[max(v)-min(v) for v in zip(*[(x,z,-y) for x,y,z in verts])]
    levels.append(dict(bounds=bounds,maxInstances=8,eligible=level==0))
asset=dict(version=1,item='dog-breeds',model='companion',reference='dog',origin='support',seed=138,budget='body',inputs=[],
    sources=[dict(url='https://www.ckc.ca/en/breed/labrador-retriever/',date='2026-12-26',dimensions=levels[0]['bounds'])],
    levels=levels,variants=[dict(id='companion',outputs=list(files),tint={})],parts=gauge['parts'],
    files=files,slots=[dict(id='fur')],sockets=[],clips=[],joints=gauge['joints'],animal=gauge['animal'],fits=fits)
asset['parts'][0]['reason']='Companion skin, solver owns support'
(out/'manifest.json').write_text(json.dumps(asset,indent=2)+'\n')
