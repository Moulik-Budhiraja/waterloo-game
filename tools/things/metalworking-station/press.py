# blender -b -t 2 -P tools/things/metalworking-station/press.py
import bpy, math, random, os, hashlib, json
from math import cos,sin,pi
random.seed(37)
out=os.path.abspath('public/assets/things/metalworking-station/press')
bpy.ops.wm.read_factory_settings(use_empty=True)
mat=bpy.data.materials.new('workshop')
mat.roughness=.42
mat.metallic=.27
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
    blue='2576a4'; red='cc4834'; gold='eeab36'
    # Rear faces of the outriggers sit below the existing T slots.
    for x in [-.49,.49]:
        block(x,.379,.30,.042,.758,.052,iron)
    block(0,.52,.31,1.09,.022,.35,blue)
    block(0,.55,.48,1.09,.06,.012,iron)
    # Low jaws hold the plate by its edges, 2 mm proud of it, so both holes and
    # the chips stay in view. Two rails carry it clear of the drill.
    block(0,.988,.25,.38,.014,.19,blue)
    for s in [-1,1]:
        z=.25+s*.0337
        block(0,1.0065,z,.264,.023,.042,blue)
        block(0,1.0195,z,.264,.003,.042,nickel)
        block(0,1.005,.25+s*.0105,.22,.02,.004,iron)
    if level<2:
        for x in [-.167,.167]:
            tube(x,1.001,.25,.012,.012,nickel,6)
        for i in range(-12,13):
            block(i*.01,1.008,.3052,.001,.016 if i%4==0 else .008,.002,cream)
    finish('frame')
    block(.55,.768,.52,.56,.024,.36,'797f74')
    block(.55,.785,.69,.56,.01,.02,nickel)
    block(.55,.739,.33,.56,.052,.046,iron)
    finish('shelves')
    block(0,1.012,.542,.44,.04,.32,iron)
    for x,y in [(-.15,1.02),(.15,1.10)]:
        block(x,y,.61,.046,.032,.18,blue)
        rings([[(t,y+.016*cos(i*pi/8),.731+.016*sin(i*pi/8)) for i in range(16)] for t in [x-.045,x+.045]],red if x>0 else nickel)
    finish('control')
    tube(0,1.245,.25,.044,.21,nickel)
    tube(0,1.147,.25,.048,.055,iron)
    tube(0,1.082,.25,.003,.078,nickel)
    if level==0:
        for i in range(24):
            a=i*pi/12
            block(.046*cos(a),1.147,.25+.046*sin(a),.006,.041,.006,'68747b')
    finish('head')
    for x in [-.18,.18]:
        block(x,1.094,.343,.017,.226,.017,iron)
        block(x,1.20,.343,.03,.014,.024,gold)
    block(0,1.201,.343,.36,.012,.012,gold)
    finish('guard')
    # Two annuli with rectangular outer perimeters. Both holes are open.
    n=[32,16,8][level]
    for s in [-1,1]:
        rows=[]
        for outer,y in [(True,-.002),(True,.002),(False,.002),(False,-.002)]:
            row=[]
            for i in range(n):
                a=i*2*pi/n+pi/4
                u,w=cos(a),-sin(a)
                if outer:
                    r=max(abs(u),abs(w))
                    row.append((s*.03+.03*u/r,y,.0125*w/r))
                else:row.append((s*.04+.003*u,y,.003*w))
            rows.append(row)
        start=len(faces)
        rings(rows+[rows[0]],nickel)
        faces.pop();faces.pop(start)
    finish('plate')
    for name,x in [('pilot',-.04),('second',.04)]:
        tube(x,0,0,.003,.004,nickel,n)
        finish(name)
    for i in range(6):
        a=i*pi/3
        rings([[((.012+.006*cos(j*pi/4))*cos(a)+k*sin(a),.009+.006*sin(j*pi/4),(.012+.006*cos(j*pi/4))*sin(a)-k*cos(a)) for k,j in [(-.001,j),(.001,j),(.001,j+.35),(-.001,j+.35)]] for j in range(7)],'d5f1ff')
    finish('chips')
    block(0,0,0,.038,.018,.009,cream)
    finish('lamp')
    block(.55,.80,.52,.18,.04,.09,blue)
    for x in [.51,.59]:
        tube(x,.84,.52,.0025,.04,iron)
        block(x,.86,.53,.005,.005,.024,iron)
    finish('rack')
    if level:
        keys=list(costs)
        for group in [keys[:6],keys[6:]]:
            bpy.ops.object.select_all(action='DESELECT')
            for key in group:
                ob=bpy.data.objects['part__'+key+'__workshop__l'+str(level)]
                ob.select_set(True)
                if key==group[0]:bpy.context.view_layer.objects.active=ob
            bpy.ops.object.join()
            for key in group[1:]:
                ob=bpy.data.objects.new('part__'+key+'__workshop__l'+str(level),None)
                bpy.context.collection.objects.link(ob)
                costs[key]['colourDraws']=costs[key]['shadowDraws']=0
    name='pse-l%d.glb'%level
    path=os.path.join(out,name)
    os.makedirs(out,exist_ok=True)
    bpy.ops.export_scene.gltf(filepath=path,export_format='GLB',export_yup=True,export_vertex_color='ACTIVE',export_all_vertex_colors=True)
    raw=open(path,'rb').read()
    files[name]=dict(bytes=len(raw),sha256=hashlib.sha256(raw).hexdigest(),textureBytes=0,parts=costs)
open('src/things/metalworking-station/files.ts','w').write('export const files='+json.dumps(files,indent=2)+'\n')
