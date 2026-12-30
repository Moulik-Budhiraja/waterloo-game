"""Build full and reduced inspection candidates. No gameplay placements.
blender -b --factory-startup --python-exit-code 1 -P tools/things/art-reference-set/studies.py -- OUT
"""
import bpy, json, sys
from math import atan2, cos, hypot, pi, radians, sin
from mathutils import Vector, Matrix
from pathlib import Path

out = Path(sys.argv[sys.argv.index('--')+1]).resolve()
out.mkdir(exist_ok=True, parents=True)


def start(name, budget='prop'):
    global proxies, model, kind, slots, parts, vertices, faces, labels, groups
    bpy.ops.wm.read_factory_settings(use_empty=True)
    proxies = {}
    model, kind = name, budget
    slots, parts, vertices, faces, labels, groups = {}, {}, [], [], [], {}


def finish(name, colour, roughness, metal=0, alpha=1):
    mat = bpy.data.materials.new(name)
    srgb = [int(colour[i:i+2], 16)/255 for i in (0,2,4)]
    rgba = [v/12.92 if v <= .04045 else ((v+.055)/1.055)**2.4 for v in srgb]+[alpha]
    mat.diffuse_color = rgba
    mat.use_nodes = True
    shader = mat.node_tree.nodes.get('Principled BSDF')
    for key, value in [('Base Color',rgba),('Roughness',roughness),('Metallic',metal),('Alpha',alpha)]:
        shader.inputs[key].default_value = value
    mat.use_backface_culling = True
    slots[name] = mat
    return name


def add(name, slot, points, polygons, joint=None):
    # One range per named part. The exporter groups the faces by slot.
    assert name not in parts, name
    coords = [[v[0],v[2],-v[1]] for v in points]
    limits = [(min(a),max(a)) for a in zip(*coords)]
    proxies[name] = dict(id=name,type='box',center=[(a+b)/2 for a,b in limits],
                         size=[b-a for a,b in limits],rotation=[0,0,0,1])
    base = len(vertices)
    labels.extend([len(parts)]*len(points))
    if joint:
        groups.setdefault(joint, []).extend(range(base, base+len(points)))
    parts[name] = slot
    vertices.extend(points)
    faces.extend((slot, [base+i for i in face]) for face in polygons)


def loft(name, slot, rings, joint=None):
    n, k = len(rings[0]), len(rings)
    sides = [(i*n+j,i*n+(j+1)%n,(i+1)*n+(j+1)%n,(i+1)*n+j) for i in range(k-1) for j in range(n)]
    add(name,slot,sum(rings,[]),[list(reversed(range(n))),*sides,list(range((k-1)*n,k*n))],joint)


def box(name,slot,center,size,joint=None,tilt=0):
    x,y,z = (v/2 for v in size)
    rot = Matrix.Rotation(tilt,3,'X')
    loft(name,slot,[[Vector(center)+rot@Vector((u,v,h)) for u,v in [(-x,-y),(x,-y),(x,y),(-x,y)]] for h in (-z,z)],joint)


def tube(name,slot,a,b,r,n=12,top=None,joint=None,phase=0):
    axis = (Vector(b)-Vector(a)).normalized()
    u = Vector((1,0,0)) if abs(axis.x)<.99 else Vector((0,1,0))
    v = axis.cross(u).normalized()
    u = v.cross(axis)
    angles = [i*2*pi/n+phase for i in range(n)]
    profile = [(a,r),(b,top or r)]
    # The buried ends of fasteners and axles have a turned lead-in.
    if not reduced and name.startswith(('bolt-', 'screw-', 'axle-', 'anchor-', 'peg-')):
        profile = [(a,r*.72),(Vector(a)+axis*.002,r),*profile[1:]]
    loft(name,slot,[[Vector(p)+radius*(cos(t)*u+sin(t)*v) for t in angles] for p,radius in profile],joint)


def oval(name,slot,center,radii,joint=None,n=12):
    x,y,z = radii
    loft(name,slot,[[Vector(center)+Vector((x*cos(t)*cos(a),y*sin(t)*cos(a),z*sin(a))) for t in [i*2*pi/n for i in range(n)]] for a in [radians(j) for j in (-85,-60,-30,0,30,60,85)]],joint)


def export(bones=None):
    stem = model + ('-reduced' if reduced else '')
    mesh = bpy.data.meshes.new(model)
    mesh.from_pydata(vertices,[],[f for _,f in faces])
    for mat in slots.values():
        mesh.materials.append(mat)
    names=list(parts)
    for p,(slot,_) in zip(mesh.polygons,faces):
        part=names[labels[p.vertices[0]]]
        if len(p.vertices)==4 and (model=='person' and not part.startswith(('strap','zip','pocket')) or
                part.startswith(('pole','arm-','tyre-','mirror-','housing','headlight-','tail-','curtain-'))):
            p.use_smooth=True
        p.material_index = list(slots).index(slot)
    attr = mesh.attributes.new('_PART','FLOAT','POINT')
    attr.data.foreach_set('value',labels)
    mesh.update()
    obj = bpy.data.objects.new('batch__study__l0',mesh)
    bpy.context.collection.objects.link(obj)
    if bones:
        arm = bpy.data.armatures.new('rest')
        rig = bpy.data.objects.new('skeleton',arm)
        bpy.context.collection.objects.link(rig)
        bpy.context.view_layer.objects.active = rig
        bpy.ops.object.mode_set(mode='EDIT')
        for key,(parent,head,tail) in bones.items():
            bone = arm.edit_bones.new('joint__'+key)
            bone.head, bone.tail = head, tail
            if parent:
                bone.parent = arm.edit_bones['joint__'+parent]
        bpy.ops.object.mode_set(mode='OBJECT')
        assert sum(map(len,groups.values())) == len(vertices)
        for joint,ids in groups.items():
            obj.vertex_groups.new(name='joint__'+joint).add(ids,1,'REPLACE')
        obj.parent = rig
        obj.modifiers.new('rest','ARMATURE').object = rig
    bpy.context.view_layer.update()
    bpy.ops.export_scene.gltf(filepath=str(out/(stem+'.glb')),export_format='GLB',export_yup=True,
                              export_attributes=True,export_animations=False,export_skins=bool(bones))
    bounds = [max(v[i] for v in vertices)-min(v[i] for v in vertices) for i in (0,2,1)]
    spec = dict(item='art-reference-set',model=model,budget=kind,levels=[dict(bounds=bounds)],
                slots=[dict(id=s) for s in slots],joints=[dict(id=b) for b in bones or {}],
                parts=[dict(id=p,slots=[slot],shapes=[proxies[p]],pivot=proxies[p]["center"],status="solid",anchor="rigid",mass=0,parent=None,intact=p,replacement=None) for p,slot in parts.items()],
                batches=[dict(id='study',parts=list(parts))],sockets=[])
    (out/(stem+'.json')).write_text(json.dumps(spec,indent=2)+'\n')


def bench():
    start('bench')
    wood = finish('ash','948C82',.74)
    frame = finish('yellow','F2C80F',.38)
    steel = finish('steel','777976',.4,1)
    def plank(name,y,z,d,h):
        profile=[]
        for k,(sy,sz) in enumerate(((1,1),(-1,1),(-1,-1),(1,-1))):
            for j in range(4):
                a=(k+j/3)*pi/2
                profile.append((y+sy*(d/2-.003)+.003*cos(a),z+sz*(h/2-.003)+.003*sin(a)))
        loft(name,wood,[[(x,v,w) for v,w in profile] for x in (-1.2065,1.2065)])
    for i in range(5):
        plank(f'seat-{i}',-.2589+i*.0983,.436,.0918,.042)
    for i in range(3):
        plank(f'back-{i}',.211+i*.026,.5742+i*.107,.042,.10)
    for s,x in enumerate((-.81,.81)):
        for i,sign in enumerate((-1,1)):
            box(f'foot-{s}-{i}',frame,(x+sign*.084,-.035,.009),(.010,.397,.018))
            loft(f'leg-{s}-{i}',frame,[[(x+a,sign*y-.035+b,z) for a,b in
                ((-.089,-.009),(.089,-.009),(.089,.009),(-.089,.009))]
                for y,z in ((.19,.01),(.202,.046),(.183,.25),(.19,.39),(.18,.415))])
        box(f'rail-{s}',frame,(x,-.035,.404),(.178,.44,.022))
        loft(f'loop-{s}',frame,[[(x+a,y,z+.020*(1-(a/.089)**2)) for y,z in
            ((-.233,.0),(.163,.0),(.163,.014),(-.233,.014))]
            for a in [i*.089/8 for i in range(-8,9)]])
    for s,x in enumerate((-.81,.81,0)):
        w=.064 if s==2 else .158
        loft('plate' if s==2 else f'upright-{s}',frame,
             [[(x+a,y+b,z) for a,b in ((-w/2,-.012),(w/2,-.012),(w/2,.006),(-w/2,.006))]
              for y,z in ((.157,.39),(.217,.49),(.293,.803),(.296,.817))])
        for i in range(3):
            y=.236+i*.026
            for j,dx in enumerate((0,) if s==2 else (-.045,.045)):
                z=.5742+i*.107
                tube(f'bolt-{s}-{i}-{j}',steel,(x+dx,y-.014,z),(x+dx,y+.0168,z),.008,12)
    export()


def light():
    start('light')
    cement = finish('aggregate','ABA89F',.85)
    paint = finish('alloy','92999C',.42)
    trim = finish('hardware','575C61',.41,1)
    lens = finish('optics','F5ECD5',.12)
    tube('pole',cement,(0,0,0),(0,0,8.10),.15,32,.08)
    box('access-lip',trim,(0,-.14,.75),(.135,.018,.32))
    box('cover',paint,(0,-.15,.75),(.12,.01,.30))
    for i in range(2):
        tube(f'screw-{i}',trim,(0,-.149,.63+i*.24),(0,-.16,.63+i*.24),.006,8)
        h=7.33+i*.42
        tube(f'band-{i}',trim,(0,0,h),(0,0,h+.08),.098,32)
    points=[(.07,0,7.37),(.43,0,7.79),(.64,0,7.93),(.94,0,7.99),(1.61,0,8)]
    for i,(a,b) in enumerate(zip(points,points[1:])):
        tube(f'arm-{i}',paint,a,b,.03)
    tube('brace',paint,(.06,0,7.79),(.62,0,7.91),.022)
    loft('housing',paint,[[(1.8+w*cos(t),d*sin(t),z) for t in [i*pi/16 for i in range(32)]]
        for w,d,z in ((.222,.109,7.967),(.233,.1215,7.985),(.225,.119,8.013),(.172,.088,8.052),(.147,.072,8.06))])
    tube('neck',paint,(1.55,0,8),(1.71,0,8),.045,16,.058)
    tube('lens',lens,(1.887,0,7.9395),(1.887,0,7.978),.076,24,.091)
    for i in range(8):
        box(f'rib-{i}',trim,(1.678+i*.018,0,8.057),(.009,.146,.014))
    tube('control',trim,(1.91,0,8.06),(1.91,0,8.11),.035,16)
    export()


def stop():
    start('stop')
    metal=finish('aluminium','939C9D',.56,1)
    white=finish('white','FFFDF3',.33)
    red=finish('red','B31C19',.33)
    steel=finish('channel','575C61',.56,1)
    # Stitch annular webs at the pitch lines. No coplanar caps between holes.
    points,polys=[],[]
    for row in range(79):
        z=.035+.025*row
        lo=z-.0125 if row else 0
        hi=z+.0125 if row<78 else 2.7
        web=[(.0325,z),(.0325,hi),(0,hi),(-.0325,hi),(-.0325,z),(-.0325,lo),(0,lo),(.0325,lo)]
        hole=[(.0055*cos(k*pi/4),z+.0055*sin(k*pi/4)) for k in range(8)]
        base=len(points)
        points.extend((u,y,h) for y in (-.003,.003) for ring in [web,hole] for u,h in ring)
        for k in range(8):
            a,b=base+k,base+(k+1)%8
            polys.extend([(a,b,b+8,a+8),(a+16,a+24,b+24,b+16),(a+8,b+8,b+24,a+24)])
            if (k not in (1,2) or row==78) and (k not in (5,6) or not row):
                polys.append((a,a+16,b+16,b))
    add('post',metal,points,polys)
    for i,x in enumerate((-.03,.03)):
        box(f'flange-{i}',metal,(x,.012,1.35),(.005,.025,2.70))
    for i in range(4):
        box(f'scuff-{i}',steel,(-.016+.008*i,-.0032,.009+.003*i),(.006,.0006,.002))
    for i,(r,mat) in enumerate(((.379,metal),(.379,white),(.3545,red))):
        y=-.003-i*.001
        tube(f'panel-{i}',mat,(0,y,2.405),(0,y-.001,2.405),r/cos(pi/8),8,phase=pi/8)
    # Front-only lettering in a 580 x 200 mm cap box.
    # Use Blender's bundled outlines, welded to the edge loops of the cut film.
    font=bpy.data.curves.new('sheeting','FONT')
    font.body='STOP'
    font.extrude=.001
    font.resolution_u=6
    letters=bpy.data.objects.new('cut',font)
    bpy.context.collection.objects.link(letters)
    bpy.context.view_layer.update()
    mesh=bpy.data.meshes.new_from_object(letters.evaluated_get(bpy.context.evaluated_depsgraph_get()))
    coords=[v.co.copy() for v in mesh.vertices]
    lo,hi=[Vector(fn(a) for a in zip(*coords)) for fn in (min,max)]
    add('lettering',white,[((v.x-lo.x)/(hi.x-lo.x)*.58-.29,-.0061-v.z*.15,
                            2.305+(v.y-lo.y)/(hi.y-lo.y)*.2) for v in coords],
        [list(p.vertices) for p in mesh.polygons])
    bpy.data.objects.remove(letters,do_unlink=True)
    for i,z in enumerate((2.165,2.645)):
        tube(f'washer-{i}',metal,(0,-.006,z),(0,-.008,z),.013)
        tube(f'bolt-{i}',steel,(0,-.001,z),(0,-.012,z),.007,6)
    export()


def bay():
    start('bay','section')
    brick=finish('brick','994F39',.81)
    mortar=finish('mortar','BCAC96',.91)
    plaster=finish('plaster','D8CDB7',.88)
    trim=finish('trim','E2DBCA',.52)
    glass=finish('glass','9DB7BF',.07,alpha=.24)
    linen=finish('linen','D5B282',.94)
    for i,(x,z,w,h) in enumerate(((-.9,1.5,.6,3),(.9,1.5,.6,3),(0,.375,1.2,.75),(0,2.625,1.2,.75))):
        box(f'wall-{i}',mortar,(x,.118,z),(w,.224,h))
    for row in range(40):
        for col in range(13):
            left=-1.2+.2*col-.1*(row%2)
            for k,(lo,hi) in enumerate([(-1.2,-.6),(.6,1.2)] if 10<=row<30 else [(-1.2,1.2)]):
                a,b=max(lo,left+.005),min(hi,left+.195)
                if b-a>.01:
                    box(f'brick-{row}-{col}-{k}',brick,((a+b)/2,.044,.0375+.075*row),(b-a,.088,.065))
    loft('sill',trim,[[(x,y,z) for y,z in [(-.055,.67),(-.036,.67),(-.036,.68),
        (-.029,.68),(-.029,.67),(.15,.67),(.15,.75),(-.055,.743)]] for x in (-.66,.66)])
    box('lintel',trim,(0,.07,2.29),(1.32,.16,.08))
    for k,z in enumerate((1.125,1.875)):
        y=.09+.032*k
        for i,s in enumerate((-1,1)):
            box(f'stile-{k}-{i}',trim,(s*.5725,y,z),(.055,.045,.75))
            box(f'rail-{k}-{i}',trim,(0,y,z+s*.3525),(1.09,.045,.045))
        box(f'pane-{k}',glass,(0,y,z),(1.09,.004,.66))
    for i,x in enumerate((-.5,.5)):
        tube(f'anchor-{i}',trim,(x,.04,.71),(x,.195,.71),.01)
    box('lining',plaster,(0,1.2,1.5),(2.4,.02,3))
    for i,s in enumerate((-1,1)):
        box(f'return-{i}',plaster,(s*1.19,.71,1.5),(.02,.96,3))
        box(f'deck-{i}',plaster,(0,.71,1.5+s*1.49),(2.4,.96,.02))
    for i in range(9):
        oval(f'curtain-{i}',linen,(-.58+i*.045,.25,1.5),(.03,.028,.85))
    export()


def sedan():
    start('sedan','body')
    paint=finish('paint','31586C',.14)
    rubber=finish('rubber','252628',.82)
    metal=finish('rims','A2A7A8',.27,1)
    glass=finish('glass','7798A8',.06,alpha=.27)
    seat=finish('seat','413C3D',.81)
    lamps=finish('lamps','FFF4CC',.14)
    tail=finish('signal','9D2D24',.24)
    dust=finish('road-film','465D64',.69)
    box('underbody',rubber,(0,0,.29),(1.32,4.38,.16))
    # Chamfer the corners and tuck the top into the glasshouse.
    def outline(w,l,c,z):
        return [(x,y,z) for x,y in [(-w+c,-l),(w-c,-l),(w,-l+c),(w,l-c),
                                     (w-c,l),(-w+c,l),(-w,l-c),(-w,-l+c)]]
    loft('belt',paint,[outline(.9,2.315,.19,.663),outline(.90,2.30,.21,.765),outline(.835,2.175,.24,.888)])
    box('intake',rubber,(0,-2.345,.49),(1.12,.0042,.164))
    for k in range(3):
        box(f'grille-{k}',metal,(0,-2.3467,.435+.055*k),(1.05,.0012,.009))
    for k in range(16):
        a,b=k*pi/8,(k+1)*pi/8
        def rim(t):
            return (-.4+.16*cos(t),-.62+.045*sin(t),1.012+.14*sin(t))
        tube(f'steering-{k}',rubber,rim(a),rim(b),.014,8)
    tube('column',rubber,(-.4,-.62,1.012),(-.4,-.82,.92),.036)
    tube('wheel-bar',rubber,rim(0),rim(pi),.021)
    box('bonnet',paint,(0,-1.62,.868),(1.73,1.23,.09),tilt=.065)
    box('boot',paint,(0,1.942,.90),(1.74,.67,.1))
    loft('roof',paint,[[(x,y+.205,z) for x,y,z in outline(w,l,c,z)]
                       for w,l,c,z in [(.755,.852,.073,1.354),(.725,.812,.084,1.396),(.61,.696,.114,1.41497)]])
    box('screen',glass,(0,-.82,1.125),(1.46,.012,.684),tilt=-.81)
    box('rear-glass',glass,(0,1.35,1.13),(1.46,.012,.80),tilt=.92)
    box('dashboard',rubber,(0,-.865,.89),(1.62,.4,.16))
    box('rear-seat',seat,(0,.88,.842),(1.36,.30,.55),tilt=-.16)
    for i,s in enumerate((-1,1)):
        loft(f'bumper-{i}',paint,[[(x,y+s*2.128,z) for x,y,z in outline(w,l,c,z)]
                                  for w,l,c,z in [(.795,.185,.11,.28),(.85,.2191 if s>0 else .216,.13,.405),(.865,.210,.115,.695)]])
        tube(f'stalk-{i}',rubber,(s*.79,-.85,.896),(s*.957,-.85,.97),.021)
        oval(f'mirror-{i}',paint,(s*.943,-.85,.978),(.067,.061,.044))
        tube(f'a-pillar-{i}',paint,(s*.77,-1.09,.881),(s*.711,-.608,1.369),.039)
        tube(f'c-pillar-{i}',paint,(s*.77,1.643,.89),(s*.711,1.005,1.347),.067)
        tube(f'trim-{i}',metal,(s*.794,-1.093,.89),(s*.794,1.615,.89),.014)
        box(f'sill-{i}',dust,(s*.841,.05,.305),(.108,1.95,.09))
        box(f'pillar-{i}',paint,(s*.77,.15,1.13),(.086,.072,.55),tilt=-.05)
        box(f'front-seat-{i}',seat,(s*.4,.025,.842),(.52,.23,.574),tilt=-.18)
        for j in range(2):
            box(f'door-{i}-{j}',paint,(s*.854,-.561+j*1.003,.577),(.09,.999,.553))
            box(f'handle-{i}-{j}',metal,(s*.894,-.211+j*.987,.73),(.012,.153,.024))
            lower,upper = [((-1.084,.116),(-.61,.116)),((.184,1.605),(.184,1.018))][j]
            loft(f'window-{i}-{j}',glass,[[(s*x+dx,y,h) for dx,y in [(-.004,a),(.004,a),(.004,b),(-.004,b)]]
                 for x,(a,b),h in [(.789,lower,.888),(.722,upper,1.366)]])
            box(f'rest-{i}-{j}',seat,(s*.40,.1+j*.84,1.174),(.254,.14,.193))
            oval(f'headlight-{i}-{j}',lamps,(s*(.54+.186*j),-2.29,.749),(.084,.051,.055))
            oval(f'tail-{i}-{j}',tail,(s*(.54+.186*j),2.29,.754),(.084,.051,.055))
            y=-1.4471+j*2.735
            x=s*(.773 if not j else .7875)
            # Curved wheel opening, inner return and lips over the tyre.
            section=[(y+.355*cos(k*pi/16),.32+.355*sin(k*pi/16)) for k in range(16,-1,-1)]
            section.extend([(y+.355,.714),(y-.355,.714)])
            loft(f'fender-{i}-{j}',paint,[[(u,v,h) for v,h in section] for u in sorted([s*.694,s*.889])])
            for k in range(16):
                a,b=k*pi/16,(k+1)*pi/16
                def arch(t):
                    return (s*.882,y+.355*cos(t),.32+.355*sin(t))
                tube(f'arch-{i}-{j}-{k}',paint,arch(a),arch(b),.018,8)
            tube(f'axle-{i}-{j}',metal,(0,y,.32),(x,y,.32),.052)
            tube(f'tyre-{i}-{j}',rubber,(x-.1025,y,.32),(x+.1025,y,.32),.32,40)
            tube(f'disc-{i}-{j}',rubber,(x+s*.1,y,.32),(x+s*.105,y,.32),.203,32)
            tube(f'hub-{i}-{j}',metal,(x+s*.104,y,.32),(x+s*.112,y,.32),.046,20)
            for k in range(32):
                t=k*pi/16
                tube(f'rim-{i}-{j}-{k}',metal,(x+s*.106,y+.194*cos(t),.32+.194*sin(t)),
                     (x+s*.106,y+.194*cos(t+pi/16),.32+.194*sin(t+pi/16)),.008,8)
                box(f'tread-{i}-{j}-{k}',rubber,(x,y+.318*sin(t),.32+.318*cos(t)),(.184,.025,.003),tilt=-t)
            for k in range(5):
                for d in (-1,1):
                    t=(k+d*.12)*2*pi/5
                    tube(f'spoke-{i}-{j}-{k}-{d+1}',metal,(x+s*.11,y,.32),(x+s*.11,y+.195*cos(t),.32+.195*sin(t)),.012,6)
    export()


def person():
    start('person','body')
    skin=finish('skin','965E45',.52)
    hair=finish('hair','302521',.63)
    knit=finish('knit','AB502D',.84)
    denim=finish('denim','37465B',.78)
    bag=finish('canvas','293338',.76)
    sole=finish('sole','DED9C9',.76)
    bones={'hips':(None,(0,0,.93),(0,0,1.44)),'head':('hips',(0,0,1.44),(0,0,1.73))}
    oval('pelvis',denim,(0,0,.91),(.184,.127,.14),'hips')
    loft('pullover',knit,[[(w*cos(t),d*sin(t),h) for t in [k*pi/12 for k in range(24)]]
        for h,w,d in [(.924,.163,.125),(.96,.17,.142),(.986,.178,.15),(1.003,.171,.144),
         (1.055,.181,.155),(1.16,.166,.14),(1.32,.19,.152),(1.412,.194,.155),(1.46,.17,.116)]],'hips')
    for i in range(5):
        tube(f'collar-{i}',knit,(0,0,1.492+.004*i),(0,0,1.496+.004*i),.09-.003*i,24,joint='hips')
    oval('shoulders',knit,(0,0,1.41),(.243,.185,.11),'hips')
    tube('neck',skin,(0,0,1.45),(0,0,1.61),.065,joint='head')
    oval('face',skin,(0,-.024,1.622),(.091,.108,.121),'head',20)
    loft('hair',hair,[[(w*cos(t),.002+d*sin(t),h-drop*max(0,sin(t))-.003*cos(t*4))
        for t in [k*pi/16 for k in range(32)]] for w,d,h,drop in
        [(.094,.12,1.674,.098),(.101,.127,1.705,.065),(.085,.111,1.739,.017),(.041,.066,1.757,0)]],'head')
    oval('nose',skin,(0,-.13,1.61),(.019,.022,.026),'head')
    oval('lips',hair,(0,-.121,1.578),(.026,.006,.004),'head')
    loft('bag',bag,[[(w*cos(t),.239+d*sin(t),z) for t in [i*pi/10 for i in range(20)]]
        for w,d,z in ((.12,.05,1.019),(.15,.075,1.048),(.15,.075,1.36),(.137,.066,1.41),(.104,.05,1.439))],'hips')
    box('pocket',bag,(0,.306,1.153),(.207,.027,.133),'hips')
    box('zip',sole,(0,.321,1.204),(.196,.003,.004),'hips')
    for i,s in enumerate((-1,1)):
        x=s*.11
        hip,knee,ankle=(x,0,.93),(x,-.016,.49),(x,0,.09)
        shoulder,elbow,wrist=(s*.21,0,1.44),(s*.256,.024,1.164),(s*.27,-.058,.937)
        for key,parent,a,b,r,top,slot in [('thigh','hips',hip,knee,.086,.068,denim),('shin','thigh',knee,ankle,.068,.05,denim),
            ('arm','hips',shoulder,elbow,.077,.06,knit),('sleeve','arm',elbow,wrist,.061,.044,knit)]:
            joint=f'{key}-{i}'
            bones[joint]=(parent if parent=='hips' else f'{parent}-{i}',a,b)
            tube(joint,slot,a,b,r,16,top,joint)
        oval(f'eye-{i}',sole,(s*.036,-.124,1.64),(.012,.007,.006),'head')
        oval(f'iris-{i}',hair,(s*.036,-.130,1.64),(.005,.003,.006),'head')
        tube(f'brow-{i}',hair,(s*.02,-.127,1.658),(s*.052,-.114,1.66),.003,8,joint='head')
        oval(f'deltoid-{i}',knit,shoulder,(.078,.078,.078),'hips',16)
        tube(f'peg-{i}',bag,(s*.09,.206,1.251),(s*.09,.304,1.251),.008,joint='hips')
        oval(f'lid-{i}',skin,(s*.036,-.122,1.648),(.016,.011,.005),'head')
        oval(f'nostril-{i}',hair,(s*.008,-.145,1.596),(.004,.004,.003),'head')
        oval(f'elbow-{i}',knit,elbow,(.061,.061,.061),f'arm-{i}')
        oval(f'knee-{i}',denim,knee,(.068,.068,.068),f'thigh-{i}')
        for k in range(5):
            tube(f'cuff-{i}-{k}',knit,(s*.27,-.058+k*.002,.938+k*.006),
                 (s*.27,-.056+k*.002,.944+k*.006),.047,16,joint=f'sleeve-{i}')
        oval(f'ear-{i}',skin,(s*.088,-.01,1.612),(.016,.014,.029),'head')
        loft(f'sole-{i}',sole,[[(x+.062*cos(t),-.06+.135*sin(t),h) for t in [k*pi/12 for k in range(24)]]
            for h in (0,.028)],f'shin-{i}')
        oval(f'shoe-{i}',bag,(x,-.06,.067),(.062,.135,.062),f'shin-{i}')
        for k in range(4):
            tube(f'lace-{i}-{k}',sole,(x-.036,-.077-.014*k,.113),(x+.036,-.077-.014*k,.113),.003,6,joint=f'shin-{i}')
        oval(f'palm-{i}',skin,(s*.27,-.06,.897),(.024,.043,.06),f'sleeve-{i}')
        for k in range(4):
            y=-.087+.018*k
            tube(f'finger-{i}-{k}',skin,(s*.27,y,.88),(s*.264,y,.814+k*.003),.008,8,joint=f'sleeve-{i}')
        tube(f'thumb-{i}',skin,(s*.26,-.082,.918),(s*.246,-.116,.867),.011,joint=f'sleeve-{i}')
        path=[(.22,1.4),(.114,1.474),(.018,1.502),(-.082,1.486),(-.155,1.424),(-.156,1.223),(-.135,1.149),(.194,1.076)]
        for k,((y,z),(v,h)) in enumerate(zip(path,path[1:])):
            box(f'strap-{i}-{k}',bag,(s*.134,(y+v)/2,(z+h)/2),(.045,hypot(v-y,h-z)+.006,.018),'hips',atan2(h-z,v-y))
    export(bones)


for reduced in (False, True):
    for build in (bench,light,stop,bay,sedan,person):
        build()
