"""Build in forward, right, up coordinates. Blender (-v,-u,h) exports to (-v,h,u)."""
import bpy, json, math, pathlib, sys
from io_scene_gltf2 import get_version_string
from mathutils import Vector, Matrix
recipe, out = map(pathlib.Path, sys.argv[sys.argv.index('--')+1:])
data=json.loads(recipe.read_text())
(out/'exporter.txt').write_text(get_version_string())
model=data['model']
xd,old,ion=model.startswith('xd'),model=='orion',model.endswith('ion')
b,w,h=data['b'],data['w'],data['h']
end=6.12 if xd else b
white,blue,gold,seal,steel='f6f5ec','21529d','c99147','191e24','a9afb2'
yellow,seat,grey='ffca2c','135799','555b5e'
aqua='009c98'
def linear(c):
    return [((int(c[i:i+2],16)/255+.055)/1.055)**2.4 for i in (0,2,4)]+[1]
def solid(group,c,points,faces):
    verts,polys,colors=parts[group]
    start=len(verts)
    verts.extend([(-v,-u,z) for u,v,z in points])
    polys.extend([tuple(start+i for i in reversed(face)) for face in faces])
    colors.extend([linear(c)]*len(points))
def box(u,v,z,l,d,t,c,g='body',angle=0,tilt=0):
    # Micrometre inset keeps touching shell edges distinct after welding.
    e=(1+len(parts[g][0])%23)*.000002
    rot=Matrix.Rotation(angle,3,'Z') @ Matrix.Rotation(tilt,3,'Y')
    points=[Vector((u,v,z))+rot@Vector((i*(l-e)/2,j*(d-e)/2,k*(t-e)/2))
        for k in (-1,1) for i,j in [(-1,-1),(1,-1),(1,1),(-1,1)]]
    solid(g,c,points,[(3,2,1,0),(4,5,6,7)]+[(i,(i+1)%4,4+(i+1)%4,4+i) for i in range(4)])
def disc(u,v,z,r,d,c,g='wheels',n=24,front=False):
    points=[]
    for k in (-1,1):
        for i in range(n):
            x,y=r*math.cos(i*math.tau/n),r*math.sin(i*math.tau/n)
            points.append((u+k*d/2,v+x,z+y) if front else (u+x,v-k*d/2,z+y))
    solid(g,c,points,[list(reversed(range(n))),list(range(n,n*2))]+[(i,(i+1)%n,n+(i+1)%n,n+i) for i in range(n)])
def build(level):
    fine=level==0
    near=level!=2
    # Sprung shell, low and raised deck with continuous sloping centre.
    box(0,0,2.836,end*2-.12,w*2-.025,.16,white)
    box(1.84,0,.311,8.122,2.42,.09,grey)
    box(-2.656,0,.56,1.03,2.4,.09,grey,tilt=.534)
    box(-4.51,0,.825,2.85,2.4,.09,grey)
    for k in [-1,1]:
        v=k*(w-.04)
        spans=[(-end,-2.125),(-.977,4.704),(5.852,end)] if k==1 else [(-end,end)]
        for l,r in spans:
            u,d=(l+r)/2,r-l
            box(u,v,1.155,d,.077,.29,white)
            box(u,k*(w-.004),1.185,d,.008,.14,white if ion else blue)
            if near:box(u,k*(w-.005),1.052,d,.01,.026,gold)
            cut=l
            for axle in sorted(data['axles']):
                if not l<axle<r:continue
                if axle-.55>cut:
                    box((cut+axle-.55)/2,v,.604,axle-.55-cut,.077,.828,white)
                    if near:box((cut+axle-.55)/2,v,.263,axle-.55-cut,.08,.149,steel)
                cut=axle+.55
                if near:
                    for j in range(14):
                        a=(j+.5)*math.pi/14
                        box(axle+.539*math.cos(a),v,.5+.539*math.sin(a),.123,.08,.045,seal,tilt=-math.pi/2-a)
                    # Recessed wheel tub with a curved return behind the arch.
                    box(axle,k*.652,.812,1.11,.16,.48,grey)
                    box(axle,k*.949,1.052,1.10,.519,.06,grey)
                    for j in range(16):
                        offset=(j-7.5)*.068
                        y=.5+math.sqrt(.536**2-offset**2)
                        box(axle+offset,v,(y+1.05)/2,.068,.07,1.05-y,white)
            if r>cut:box((r+cut)/2,v,.604,r-cut,.077,.828,white)
            box(u,v,1.91,d,.018,1.23,'83a2ac','glass')
            box(u,v,2.54,d,.075,.165,seal)
            count=max(1,round(d/1.32))
            for i in range(count+1):
                box(l+.04+(d-.08)*i/count,v,1.9,.075 if old else .051,.078,1.22,seal)
            if near:
                box(u,v,2.265,d,.035,.028,seal)
                for t in [.95,1.05]:
                    box(u,k*1.186,t+(.87 if r< -2 else .356),d,.018,.018,yellow)
        box(0,v,2.68,end*2,.08,.16,blue if ion else white)
        box(-end+.57,v,1.88,1.12,.079,1.15,white)
        if near:
            for i in range(10):box(-end+.55,k*(w-.005),1.53+i*.06,.85,.01,.033,seal)
        if model.endswith('express'):
            for width,col,offset in [(1.36,white,.011),(1.14,blue,.006)]:
                box(-4.61,k*(w-offset),1.46,width,.011,2.24,col,tilt=.39)
        if model=='lfse':
            box(.63,k*(w-.006),.71,2.95,.012,.55,aqua)
            for j in range(4):box(-.34+j*.53,k*(w-.003),.708,.23,.007,.52,'92c83e',tilt=.61)
            box(-4.82,v,.69,.56,.08,.37,seal)
        if model=='hev':box(.7,k*(w-.004),.79,2.64,.008,.265,aqua)
        # Mirror heads, arms, wipers and lamp pods
        box(end-.19,k*1.414,2.23,.051,.39,.047,seal)
        box(end-.19,k*1.527,2.045,.112,.186,.392,seal)
        box(end-.25,k*1.527,2.045,.012,.16,.346,steel)
        box(end-.064,k*1.233,1.88,.127,.12,1.77,seal)
        if not old:
            for j in range(5):
                a=(j+.5)*math.pi/10
                box(end-.035,k*(1.036+.142*math.cos(a)),2.312+.142*math.sin(a),.027,.064,.064,seal)
        box(end-.022,k*1.124,.942,.045,.133,.057,'ef9321','lamps')
        box(end-.015,k*.98,.737,.03,.48,.326,seal,angle=0,tilt=0)
        if xd or old:
            box(end-.008,k*1.02,.74,.014,.34,.144 if old else .091,'fff4cd','lamps')
            if xd:box(end-.009,k*1.16,.813,.016,.075,.12,'ffd88a','lamps')
        else:
            for j in [0,1]:disc(end-.008,k*(.91+.185*j),.74,.08,.016,'fff8df','lamps',16,True)
        for j in range(3):box(-end+.012,k*1.094,.61+.2*j,.023,.172,.124,'ef3834' if j<2 else 'ff9833','lamps')
        if near:
            box(end-.015,k*.62,1.23,.02,.95,.029,seal)
            box(end-.026,k*.47,1.157,.019,.04,.185,seal)
            # Segmented seals follow the windshield and window rails.
            for y in [1.057,2.453]:box(end-.044,k*.601,y,.038,1.201,.044,seal)
            for i in range(5):box(-4.9+i*2.4,v,2.75,.089,.081,.05,'ff9427','lamps')
    # Double-sided anti-slip blade with edge rails and contrast nosing.
    box(5.278,w-.61,.348,.75,1.22,.012,'404950','doors')
    for k in [-1,1]:
        box(5.278+k*.3775,w-.61,.348,.005,1.22,.018,yellow,'doors')
        box(1.064,k*.79,.358,1.65,.76,.004,blue)
        box(1.925,k*.79,.975,.065,.48,1.17,seal)
        box(1.874,k*.79,1.139,.062,.431,.675,seat)
        box(1.54,k*.79,.378,.062,.48,.04,yellow)
        box(1.205,k*.79,.977,.048,.74,.038,seal,'doors')
        box(1.205,k*.634,.977,.055,.094,.061,'cd332a','doors')
    for offset in [.038,1.182]:
        box(5.278,w-offset,.348,.749,.066,.014,yellow,'doors')
    for s in data['sockets']:
        x,z,u=s['center']
        v=-x
        key=s['id']
        if key.startswith('wheel-'):
            disc(u,v,z,.5,.3045,'23262a',n=[40,20,12][level])
            if near:
                sign=1 if v>0 else -1
                disc(u,v+sign*.151,z,.328,.003,steel,n=24)
                disc(u,v+sign*.152,z,.16,.0014,grey,n=16)
                if fine:
                    for j in range(10):
                        a=j*math.tau/10
                        disc(u+.248*math.sin(a),v+sign*.152,z+.248*math.cos(a),.035,.0016,seal,n=8)
        if key.startswith('leaf-'):
            for j in [-1,1]:box(u+j*.266,v,z,.042,.066,2.1,seal,'doors')
            for y in [.432,1.16,2.382]:box(u,v,y,.574,.064,.148,seal,'doors')
            box(u,v,z,.512,.026,1.871,'567583','doors')
            if near and u<0 and u>-1.551:
                if model in ['hev','lfse']:
                    box(u,v-.047,1.411,.14,.038,.12,seal,'doors')
                    box(u,v-.068,1.411,.061,.008,.049,aqua,'doors')
                else:box(u,v-.046,1.411,.047,.028,.71,yellow,'doors')
        if key.startswith('seat-') or key=='driver':
            a=math.pi/2-s['angle'] if key!='driver' else 0
            fold=.08<u<2.04 and abs(v)>.9
            group='doors' if fold else 'body'
            box(u,v,z-.05,.43,.477 if abs(v)>.94 and 0<u<2.1 else .414,.10,seat,group,angle=a)
            box(u-.19*math.cos(a),v-.19*math.sin(a),z+.283,.067,.412,.627,seat,angle=a)
            if near:
                if not fold:box(u,v,z-.24,.17,.114,.398,steel)
                box(u-.19*math.cos(a),v-.19*math.sin(a),z+.594,.074,.41,.042,steel,angle=a)
    # Front windscreen and divided historical face
    box(end-.066,0,1.777,.031,2.42,1.47,'7796a2','glass')
    box(end-.103,0,.69,.16,2.51,.726,white)
    if old or not xd:box(end-.044,0,1.753,.042,.069 if old else .03,1.462,seal)
    box(end-.093,0,2.65,.144,2.477,.427,seal)
    box(-end+.073,0,1.527,.11,2.526,2.61,white)
    box(-end+.092,0,.414,.128,2.49,.26,steel)
    if old:box(-end+.195,0,2.78,.375,2.242,.585,grey)
    if xd:box(-end+.026,0,2.101,.025,2.398,.58,seal)
    box(-end+.019,0,1.78,.032,2.01 if xd else 1.74,1.13,seal)
    if near:
        for i in range(14):box(-end+.009,0,1.29+i*.074,.017,(1.95 if xd else 1.5)-(.013*i if not xd else 0),.026,steel)
    for k in [-1,1]:box(k*(b-.114),0,.33,.228,2.565,.246,seal)
    box(end-.016,0,2.664,.02,2.15,.30,'090d10','display')
    box(2.966,w-.022,2.254,1.55,.034,.27,'090d10','display')
    box(-end+.012,0,2.52,.022,.48,.20,'090d10','display')
    # Ink receivers for enamel numbers and the plain service legend.
    for k in (-1,1):
        box(data['axles'][0],k*(w-.002),2.685,.59,.006,.149,white,'display')
        box(.861,k*(w-.002),1.185,2.31,.007,.149,white,'display')
    box(end-.016,0,.925,.021,.57,.153,white,'display')
    box(-end+.011,0,.91,.021,.57,.153,white,'display')
    box(4.501,-.78,2.12,.012,.275,.072,white,'display')
    for z in [.58,.78,1.17,1.34]:box(b+.12,0,z,.04,2.05,.04,seal)
    for v in [-.99,-.62,.62,.99]:
        box(b+.119,v,.96,.039,.04,.76,seal)
        box(b+.054,v,.58,.154,.043,.044,steel)
    box(-2.32,0,(2.91+h)/2,4.21,1.92,h-2.91,steel)
    if ion:
        for k in [-1,1]:box(0,k*1.17,3.03,11.88,.18,.34,blue)
    if model in ['lfse','hev']:
        for j in range(6 if model=='lfse' else 2):
            box(.13+j*.873,0,(2.91+h)/2,.827,2.041,h-2.91,white)
    else:box(-5.74,-.87,2.94,.124,.105,.3,seal)
    if near:
        for i in range(18):box(-4.04+i*.19,0,h-.008,.076,1.455,.016,grey)
        for k in [-1,1]:
            for u in [-4.78,-3.24,-.19,2.21,4.51]:
                y=.87 if u<-3 else .356
                box(u,k*.376,y+.915,.035,.035,1.83,yellow)
                box(u,k*.376,y+1.1,.065,.067,.078,'c82535')
            box(1.21,k*.376,2.186,6.6,.035,.035,yellow)
            for j in range(6):
                box(-.54+j*.76,k*.376,2.087,.024,.024,.206,seal)
                box(-.54+j*.76,k*.376,1.986,.137,.032,.03,yellow)
            box(1.064,k*.79,.361,1.65,.76,.008,blue)
            box(1.96,k*.79,1.11,.091,.41,.65,seal)
            for left,right,floor in [(-5.44,-3.10,.87),(-.91,4.45,.356)]:
                box((left+right)/2,k*1.186,floor+.95,right-left,.022,.045,yellow)
                box((left+right)/2,k*1.174,floor+1.05,right-left,.013,.013,yellow)
            box(1.83,k*.56,1.156,.045,.109,.104,'c82535')
        # Passenger matrix, cab telltale and exit permission lamp
        box(4.32,0,2.386,.058,1.52,.194,seal)
        box(4.289,0,2.386,.006,1.48,.165,seal,'display')
        box(5.284,-.644,1.322,.035,.127,.061,'ab1427','display')
        box(-1.551,w-.11,2.525,.292,.051,.085,'15884f','display')
        box(4.823,.7045,.922,.14,.15,1.142,seal)
        box(4.823,.7045,1.526,.19,.226,.175,aqua)
        box(5.563,-.682,.808,.478,1.081,.917,grey)
        for i in range(4):
            box(5.461,-.437+i*.071,1.269,.098,.056,.037,['cb3730',yellow,blue,aqua][i])
        for v in [-.868,-.682]:box(5.416,v,.452,.166,.092,.051,seal,tilt=.44)
        for k in [-1,1]:
            box(1.9,k*.788,.843,.042,.514,.047,seal)
            box(.557,k*1.094,.414,.22,.059,.117,steel)
            box(1.923,k*.523,1.176,.058,.052,.08,'ce2939')
        disc(5.364,-.78,1.212,.207,.03,seal,'body',24,True)
        box(4.53,-.78,1.395,.032,.87,1.89,'93bcc7','glass')
        box(5.278,w-.61,.35,.76,1.22,.019,steel)
        # Seated operator silhouette, clear of the shield and validator.
        box(5,-.78,1.104,.32,.443,.649,'263e58')
        box(5.039,-.78,1.586,.223,.211,.295,'aa7659')
        box(5.021,-.78,1.73,.273,.231,.081,seal)
        for k in [-1,1]:
            box(5.19,-.78+k*.23,1.239,.407,.104,.105,'263e58')
            box(5.149,-.78+k*.112,.883,.427,.175,.162,seal)
            box(5.321,-.78+k*.112,.593,.165,.152,.464,seal)
for level,name in enumerate(data['variants'][0]['outputs']):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    parts={p['id']:([],[],[]) for p in data['parts']}
    build(level)
    for key,(vertices,faces,colors) in parts.items():
        mesh=bpy.data.meshes.new(key)
        mesh.from_pydata(vertices,[],faces)
        attr=mesh.color_attributes.new(name='Color',type='FLOAT_COLOR',domain='POINT')
        for i,c in enumerate(colors):attr.data[i].color=c
        mat=bpy.data.materials.new(key)
        mat.use_backface_culling=True
        mesh.materials.append(mat)
        obj=bpy.data.objects.new(f'part__{key}__{key}__l{level}',mesh)
        bpy.context.collection.objects.link(obj)
    for s in data['sockets']:
        x,y,z=s['center']
        obj=bpy.data.objects.new('socket__'+s['id'],None)
        obj.location=(x,-z,y)
        bpy.context.collection.objects.link(obj)
    bpy.ops.export_scene.gltf(filepath=str(out/name),export_format='GLB',export_yup=True,
        export_vertex_color='ACTIVE',export_animations=False)
