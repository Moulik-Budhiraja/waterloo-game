# blender -b -t 2 -P tools/things/makerspace-equipment/machines.py
import bpy, math, random, os, hashlib, json
from math import cos,sin,pi
random.seed(37)
root='public/assets/things/makerspace-equipment'
bpy.ops.wm.read_factory_settings(use_empty=True)
mat=bpy.data.materials.new('workshop')
mat.roughness=.56
cream='e1ded3'; iron='292e33'; nickel='c1c5c8'; wood='cda776'; red='b94121'
exports={}
for kind,w,d,h in [("printer",.7,.75,1.65),("laser",1.6,1.1,1.35),("router",2.1,1.75,1.75),("solder",1.2,.75,1.35),("sewing",1.1,.7,1.35),("wall",1.4,.7,2),("grey",.7,.75,1.65),("twin",.7,.75,1.65),("specialty",.7,.75,1.65),("long",1.6,1.1,1.35),("kwartz",1.6,1.1,1.35)]:
   out=os.path.join(root,kind);os.makedirs(out,exist_ok=True)
   files=exports[kind]={}
   for level in range(3):
    bpy.ops.object.select_all(action='SELECT')
    bpy.ops.object.delete()
    costs={}
    def block(x,y,z,w,h,d,c):
        rings([[(x+a*w/2,y+b*h/2,z+t*d/2) for a,b in [(-1,-1),(1,-1),(1,1),(-1,1)]] for t in [-1,1]],c)
    def rings(rows,c):
        n=len(rows[0]); start=len(v)
        for row in rows:
            for x,y,z in row:
                v.append((x,-z,y)); colors.append(c)
        faces.append(list(reversed(range(start,start+n))))
        for j in range(len(rows)-1):
            for i in range(n):
                a=start+j*n+i;b=start+j*n+(i+1)%n
                faces.append([a,b,b+n,a+n])
        faces.append(list(range(len(v)-n,len(v))))
    def tube(x,y,z,r,h,c,n=12):
        if level==2:n=5
        rings([[(x+r*cos(i*2*pi/n),t,z-r*sin(i*2*pi/n)) for i in range(n)] for t in [y-h/2,y+h/2]],c)
    def finish(key):
        if printer and kind!='printer' and key in ('frame','guard','head','bed'):
            width,depth,height=(.56,.52,.62) if kind=='twin' else (.42,.42,.49)
            for i,(x,y,z) in enumerate(v):
                if key=='frame' and (z<1.19 or abs(x)>.2):continue
                if key in ('guard','frame'):v[i]=(x*width/.389,y*depth/.389,1.65-(1.65-z)*height/.458)
                if colors[i]==iron:colors[i]='929aa1' if kind=='grey' else blue if kind=='twin' else cream
        if manual and key=='head':
            for i,(x,y,z) in enumerate(v):v[i]=(x,y,z+1)
        mesh=bpy.data.meshes.new(key)
        mesh.from_pydata(v,[],faces);mesh.update()
        attr=mesh.color_attributes.new(name='Tint',type='BYTE_COLOR',domain='POINT')
        for i,c in enumerate(colors):attr.data[i].color_srgb=(*[int(c[k:k+2],16)/255 for k in (0,2,4)],1)
        ob=bpy.data.objects.new('part__'+key+'__workshop__l'+str(level),mesh)
        bpy.context.collection.objects.link(ob);mesh.materials.append(mat)
        costs[key]=dict(triangles=sum(len(f)-2 for f in faces),colourDraws=1,shadowDraws=1)
        v.clear();colors.clear();faces.clear()
    v=[];faces=[];colors=[]
    printer=kind in ('printer','grey','twin','specialty'); laser=kind in ('laser','long','kwartz')
    manual=kind in ('solder','sewing','wall')
    blue='238493'; orange='ff8328'; f=d/2
    def disc(x,y,z,r,d,c):
        n=[24,10,5][level]
        rings([[(x+r*cos(i*2*pi/n),y+r*sin(i*2*pi/n),t) for i in range(n)] for t in [z-d/2,z+d/2]],c)
    for x in [-w/2+.05,w/2-.05]:
        for z in [-f+.05,f-.05]:
            block(x,.43,z,.08,.86,.08,iron)
            if not level:block(x,.03,z,.098,.06,.098,nickel)
    block(0,.85,0 if level else -.001,w,.1 if kind!="wall" else .035,d if level else d-.002,iron)
    if not level:
        block(0,.787,0,w-.04,.026,d-.02,blue)
        block(0,.825,f-.003,w-.12,.018,.006,nickel)
        for x in [-w/2+.05,w/2-.05]:
            block(x,.17,0,.07,.075,d-.11,iron)
        block(0,.17,-f+.05,w-.1,.075,.06,iron)
    if manual:
        exec(open(os.path.join(os.path.dirname(__file__),'hand.py')).read())
    elif printer:
        block(0,1.046,0,.45,.292,.43,'424952')
        block(0,1.421,-.182,.389,.458,.025,iron)
        block(0,1.622,0,.389,.056,.389,iron)
        for x in [-.18,.18]:
            block(x,1.4,.18,.029,.416,.029,iron)
            if not level:tube(x,1.41,0,.006,.36,nickel)
        for z in [-.03,.03]:block(0,1.522,z,.36,.012,.012,nickel)
        if not level:
            for i in range(12):block(-.14+i*.014,1.086,.216,.006,.08,.003,iron)
    else:
        block(0,.931,0,w-.08,.062,d-.08,cream)
        block(0,.966,0,.94 if laser else 1.52,.012,.64 if laser else 1.22,iron)
        if laser:
            if kind=='long':block(0,.968,0,1.016,.01,.711,iron)
            if kind=='kwartz':block(0,.97,0,.9144,.008,.6096,blue)
            for x in [-.62,.62]:block(x,1.1,0,.22,.32,.9,blue)
            block(0,1.31,-.38,1.46,.08,.15,iron)
            block(0,1.186,.4,1.46,.04,.05,iron)
            if not level:
                for j in range(12):
                    for i in range(17):
                        x=-.43+i*.052+(j%2)*.026
                        tube(x,.973,-.26+j*.046,.027,.005,'616969',6)
                for i in range(10):block(.63,1.08+i*.013,.451,.13,.005,.003,iron)
        else:
            for x in [-.86,.86]:
                block(x,1.135,0,.12,.47,.22,blue)
                block(x,.989,0,.09,.04,1.48,nickel)
            block(0,1.31,0,1.83,.21,.14,blue)
            for y in [1.25,1.37]:block(0,y,.079,1.65,.022,.021,nickel)
            if not level:
                for i in range(21):block(-.7+i*.07,.974,0,.064,.004,1.19,'83898b')
                for x in [-.49,.49]:
                    for z in [-.27,.27]:
                        block(x,.998,z,.13,.027,.06,red)
                        tube(x*1.09,1.013,z,.014,.07,nickel)
    finish('frame')
    for y,width,depth in [(.37,.44,.32),(.61,min(w-.14,1.14),min(.68,d-.04))]:
        block(0,y,f-depth/2-.02,width,.03,depth,cream)
        if not level:
            for x in [-width/2,width/2]:block(x,y+.08,f-depth/2-.02,.015,.16,depth,iron)
            block(0,y,f-.019,width,.022,.004,blue)
    finish('shelves')
    block(0,.974,f-.047,.29,.148,.086,iron)
    if not level:
        block(-.026,.982,f-.004,.185,.09,.005,'152029')
        disc(.104,.98,f-.004,.027,.006,red)
        for i in range(10):block(-.1+.015*i,.969,f-.005,.011,.018,.01,'379ad1')
        block(.052,1.005,f-.005,.016,.016,.01,'64b884')
        for j in range(5):block(.077+.012*j,1.04,f-.002,.008,.008,.004,nickel)
        for i in range(2):
            for x,y in [(0,.004),(.002,.002),(.002,-.002),(0,-.004),(-.002,-.002),(-.002,.002),(0,0)]:
                block(-.105+.007*i+x,1.008+y,f-.001,.001 if x else .004,.004 if x else .001,.002,nickel)
    finish('control')
    if manual:block(-.24,.829,f-.01,.104,.034,.016,orange)
    elif printer:block(0,1.397,.191,.327,.38,.005,'96c6ce')
    elif laser:
        block(0,1.262,0,1.03,.009,.81,'82c5c2')
        for i,(x,yy,z) in enumerate(v):
            v[i]=(x,yy,z+yy*.15)
    else:block(0,1.08,.57,1.55,.12,.015,'a8bfcc')
    finish('guard')
    if manual:
        exec(open(os.path.join(os.path.dirname(__file__),'tracks.py')).read())
    else:
        if printer:
            block(0,1.495,0,.067,.084,.091,iron)
            tube(0,1.441,0,.009,.024,'d5973f')
            if kind=='twin':block(.066,1.495,0,.062,.084,.091,blue)
            if not level:disc(0,1.497,.048,.024,.01,'596066')
        elif laser:
            block(0,1.112,0,.055,.047,.06,iron)
            tube(0,1.043,0,.016,.09,nickel)
            tube(0,.981,0,.0015,.005,orange)
        else:
            tube(0,1.208,.16,.064,.316,nickel)
            tube(0,1.04,.16,.086,.082,iron)
            tube(0,.997,.16,.005,.018,nickel)
            tube(0,1.5,.16,.042,.41,'474d51')
            if not level:
                for j in range(19):tube(0,1.39+j*.019,.16,.046,.008,iron)
                for j in range(24):tube(.08*cos(j*pi/12),1.007,.16+.08*sin(j*pi/12),.008,.035,'393429',6)
            tube(0,1.72,.16,.05,.06,blue)
        finish('head')
        if printer:
            block(0,1.419,0,.256,.02,.256,'71787d')
        elif laser:block(0,1.119,-.035,.98,.033,.03,nickel)
        else:block(0,1.306,.105,.185,.224,.05,iron)
        finish('bed')
        if printer:
            disc(.271,1.357,.036,.076,.054,orange)
            if not level:
                for z in [.006,.066]:
                    disc(.271,1.357,z,.079,.005,iron)
                    for j in range(6):disc(.271+.05*cos(j*pi/3),1.357+.05*sin(j*pi/3),z+.003,.015,.002,orange)
                disc(.271,1.357,.076,.018,.02,nickel)
        else:
            block(0,.977 if laser else .982,0 if laser else .16,.6 if laser else 1,.003 if laser else .012,.4 if laser else .6,'66b7ca' if laser else wood)
            if not level:
                if laser:
                    for j in range(4):
                        for i in range(12):
                            k=(i-5.5)/12*(-1 if j>=2 else 1)
                            block([.15*k,.075,.15*k,-.075][j],.979,[-.055,.11*k,.055,.11*k][j],.013 if j%2==0 else .002,.001,.002 if j%2==0 else .01,iron)
                else:
                    for x,z in [(.08,.1),(-.08,.1),(.08,.22),(-.08,.22)]:tube(x,.989,z,.008,.002,iron)
        finish('stock')
        if printer:
            n=[18,8,3][level]
            for i in range(n):
                a,b=[-.25*pi+1.5*pi*j/n for j in (i,i+1)]
                rings([[(r*cos(t),y,r*sin(t)) for t,r in [(a,.011),(b,.011),(b,.015),(a,.015)]] for y in [0,.015]],orange)
            for x in [-.02,.02]:block(x,.0075,-.01,.02,.015,.008,orange)
        elif laser:
            block(0,.002,0,.15,.004,.11,'66b7ca')
            block(0,.012,-.048,.15,.016,.014,blue)
        else:
            block(0,.003,0,.20,.006,.15,wood)
            for x in [-.08,.08]:
                for z in [-.06,.06]:tube(x,.006,z,.008,.001,iron,8)
    finish('product')
    if level:
        groups=[['frame','shelves','control','guard'],['head','bed']] if level==1 else [['frame','shelves','control','guard','head','bed','stock']]
        for keys in groups:
            bpy.ops.object.select_all(action='DESELECT')
            for key in keys:
                ob=bpy.data.objects['part__'+key+'__workshop__l'+str(level)]
                ob.select_set(True)
                if key==keys[0]:bpy.context.view_layer.objects.active=ob
            bpy.ops.object.join()
            for key in keys[1:]:
                ob=bpy.data.objects.new('part__'+key+'__workshop__l'+str(level),None)
                bpy.context.collection.objects.link(ob)
                costs[key]['colourDraws']=costs[key]['shadowDraws']=0
    name=kind+'-l%d.glb'%level
    path=os.path.join(out,name)
    bpy.ops.export_scene.gltf(filepath=path,export_format='GLB',export_yup=True,export_vertex_color='ACTIVE',export_all_vertex_colors=True)
    raw=open(path,'rb').read()
    files[name]=dict(bytes=len(raw),sha256=hashlib.sha256(raw).hexdigest(),textureBytes=0,parts=costs)
open('src/things/makerspace-equipment/exports.ts','w').write('export const exportsByKind='+json.dumps(exports,indent=2)+chr(10))
