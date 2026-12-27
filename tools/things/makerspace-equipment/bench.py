# blender -b -t 2 -P tools/things/makerspace-equipment/bench.py
import bpy, math, random, os, hashlib, json
from math import cos,sin,pi
random.seed(37)
out=os.path.abspath('public/assets/things/makerspace-equipment/bench')
bpy.ops.wm.read_factory_settings(use_empty=True)
mat=bpy.data.materials.new('workshop')
mat.roughness=.56
cream='e1ded3'; iron='292e33'; nickel='c1c5c8'; wood='cda776'; red='b94121'
files={}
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
        rings([[(x+r*cos(i*2*pi/n),t,z-r*sin(i*2*pi/n)) for i in range(n)] for t in [y-h/2,y+h/2]],c)
    def finish(key):
        mesh=bpy.data.meshes.new(key)
        mesh.from_pydata(v,[],faces);mesh.update()
        attr=mesh.color_attributes.new(name='Tint',type='BYTE_COLOR',domain='POINT')
        for i,c in enumerate(colors):attr.data[i].color_srgb=(*[int(c[k:k+2],16)/255 for k in (0,2,4)],1)
        ob=bpy.data.objects.new('part__'+key+'__workshop__l'+str(level),mesh)
        bpy.context.collection.objects.link(ob);mesh.materials.append(mat)
        costs[key]=dict(triangles=sum(len(f)-2 for f in faces),colourDraws=1,shadowDraws=1)
        v.clear();colors.clear();faces.clear()
    v=[];faces=[];colors=[]
    for x in [-.85,.85]:
        for z in [-.35,.35]:
            block(x,.425,z,.086,.85,.086,iron)
            if level<2:block(x,.035,z,.1,.07,.1,'474e52')
        block(x,.24,0,.075,.1,.7,iron)
    block(0,.24,-.32,1.7,.09,.06,iron)
    block(0,.79,.275,1.72,.12,.055,iron)
    block(0,1.05,-.37,1.68,.3,.045,cream)
    if level==0:
        for i in range(9):
            x=-.7+i*.081
            block(x,1.076,-.34,.021,.17,.015,nickel)
            tube(x,1.02,-.321,.018,.104+i*.007,red if i%2 else iron)
        for j in range(6):
            for i in range(15):block(.1+i*.046,.956+j*.04,-.346,.009,.009,.004,iron)
    finish('frame')
    N=[20,6,1][level]
    for i in range(N):block(0,.875,-.4+(i+.5)*.71/N,1.8,.05,.71/N,random.choice([wood,'dbb787','c99f70','e1bb87']))
    if level<2:
        for i in range(17):tube(-.8+.1*i,.9002,.184,.011,.0004,iron,10 if not level else 5)
    block(0,.874,.314,1.8,.048,.008,'b68654')
    finish('deck')
    block(0,.97,.25,.31,.13,.05,red)
    block(0,1.028,.267,.32,.035,.033,nickel)
    block(0,.936,.32,.12,.06,.16,iron)
    finish('control')
    block(0,.974,.377,.32,.118,.046,red)
    block(0,1.026,.356,.32,.038,.022,nickel)
    tube(.08,.919,.388,.011,.158,nickel,8)
    finish('jaw')
    for x in [-.47,.47]:
        block(x,.51,.13,.54,.03,.47,cream)
        for dx in [-.26,.26]:block(x+dx,.615,.13,.02,.21,.47,iron)
        block(x,.61,-.1,.52,.2,.02,iron)
        block(x,.54,.36,.54,.03,.01,red)
    finish('shelves')
    block(0,1.065,.314,.3,.04,.056,'f1ce93')
    finish('blank')
    block(.06,1.102,.314,.013,.034,.029,nickel)
    block(.096,1.13,.314,.086,.026,.034,iron)
    finish('head')
    n=[28,12,6][level]
    rings([[(.385+.05*s*cos(2*pi*i/n),.525+h,.2-.036*s*sin(2*pi*i/n)) for i in range(n)] for s,h in [(.24,0),(.7,.006),(1,.022),(.92,.024),(.68,.013),(.26,.006)]],wood)
    rings([[(x,.54+r*cos(i*2*pi/n),.2+r*sin(i*2*pi/n)) for i in range(n)] for x,r in [(.42,.009),(.596,.012),(.608,.006)]],'dab07e')
    finish('spoon')
    if level:
        groups=[['frame','deck','control','shelves'],['jaw'],['head','blank']] if level==1 else [['frame','deck','control','shelves','jaw','head','blank']]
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
    name='sedra-l%d.glb'%level
    path=os.path.join(out,name)
    bpy.ops.export_scene.gltf(filepath=path,export_format='GLB',export_yup=True,export_vertex_color='ACTIVE',export_all_vertex_colors=True)
    raw=open(path,'rb').read()
    files[name]=dict(bytes=len(raw),sha256=hashlib.sha256(raw).hexdigest(),textureBytes=0,parts=costs)
open('src/things/makerspace-equipment/files.ts','w').write('export const files='+json.dumps(files,indent=2)+'\n')
