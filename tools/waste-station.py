# Three-stream outdoor waste station XS35-3, as installed across the University of Waterloo.
# Overall size: 62.00 x 19.00 in, 47.75 in at the front and 41.75 in at the back, from
# https://uwaterloo.ca/plant-operations/sites/default/files/uploads/documents/waste-receptacle-models-aug-2026.pdf
# Other dimensions are scaled from dated photos (tools/world/findings/model-campus-bin).
# Run from the repo root: blender --background --factory-startup --python-exit-code 1 --python tools/waste-station.py
# Game axes: x right when facing the station, y up, z out of the front. Origin on the ground at the centre.
import bpy,math,subprocess,tempfile
from pathlib import Path
IN=.0254
W,D,HF,HB=62*IN,19*IN,47.75*IN,41.75*IN
POST,CAP=.052,.061
PITCH=(W-CAP)/3
ZF,ZB=D/2-CAP/2,-D/2+CAP/2
DOOR=PITCH-POST-.009
DOOR_Y=(.131,1.112)
AP=dict(w=.310,y0=.936,y1=1.082)          # clear deposit opening
PLATE=dict(w=.266,y0=.796,y1=.891)        # stream name
POSTER=dict(w=.323,y0=.206,y1=.703)       # sorting pictures
tmp=tempfile.TemporaryDirectory()
bpy.ops.wm.read_factory_settings(use_empty=True)
scene=bpy.context.scene;scene.unit_settings.system='METRIC'
def mat(name,hexa,rough,metal=0):
    m=bpy.data.materials.new(name);m.use_nodes=True
    c=[int(hexa[i:i+2],16)/255 for i in (0,2,4)]
    c=[v/12.92 if v<=.04045 else ((v+.055)/1.055)**2.4 for v in c]
    b=m.node_tree.nodes['Principled BSDF'];b.inputs['Base Color'].default_value=(*c,1)
    b.inputs['Roughness'].default_value=rough;b.inputs['Metallic'].default_value=metal
    return m
board=mat('Board','2b2c2e',.62);face=mat('Door','303133',.6);hollow=mat('Hollow','0c0d0e',.9)
zinc=mat('Zinc','8e9290',.45,.7);disc=mat('Disc','d3d5d2',.5);liner=mat('Liner','ffffff',.35)
art=mat('Labels','ffffff',.5)
far=[mat('Far'+n,c,.6) for n,c in (('Garbage','252423'),('Recycling','1f66a6'),('Papers','686a6d'))]
png=Path(tmp.name)/'labels.png'
subprocess.run(['node','tools/waste-labels.mjs',str(png)],check=True)
t=art.node_tree.nodes.new('ShaderNodeTexImage');t.image=bpy.data.images.load(str(png));t.image.pack()
art.node_tree.links.new(t.outputs['Color'],art.node_tree.nodes['Principled BSDF'].inputs['Base Color'])
AW,AH=t.image.size
def mesh(name,verts,faces,m,bevel=0,uv=None):
    me=bpy.data.meshes.new(name);me.from_pydata([(x,-z,y) for x,y,z in verts],[],faces)
    o=bpy.data.objects.new(name,me);bpy.context.collection.objects.link(o);me.materials.append(m)
    layer=me.uv_layers.new()
    if uv:
        for l in me.loops:layer.data[l.index].uv=uv[l.vertex_index]
    if bevel:
        b=o.modifiers.new('Edge','BEVEL');b.width=bevel;b.segments=1;b.limit_method='ANGLE'
    return o
def prism(name,pts,a,b,axis,m,bevel=0):
    # Extrude a counter-clockwise outline. axis z: pts are x,y. axis x: pts are z,y.
    n=len(pts);v=[]
    for t in (a,b):v+=[(p,q,t) if axis=='z' else (t,q,p) for p,q in pts]
    f=[tuple(range(n))[::-1],tuple(range(n,2*n))]+[(i,(i+1)%n,n+(i+1)%n,n+i) for i in range(n)]
    if axis=='x':f=[q[::-1] for q in f]
    return mesh(name,v,f,m,bevel)
def box(name,x0,x1,y0,y1,z0,z1,m,bevel=0):
    return prism(name,[(x0,y0),(x1,y0),(x1,y1),(x0,y1)],z0,z1,'z',m,bevel)
def join(name,parts,origin=(0,0,0)):
    bpy.ops.object.select_all(action='DESELECT')
    for p in parts:p.select_set(True)
    bpy.context.view_layer.objects.active=parts[0]
    bpy.ops.object.convert(target='MESH')
    if len(parts)>1:bpy.ops.object.join()
    o=bpy.context.object;o.name=o.data.name=name
    scene.cursor.location=(origin[0],-origin[2],origin[1]);bpy.ops.object.origin_set(type='ORIGIN_CURSOR')
    o.data.calc_loop_triangles();print(name,len(o.data.loop_triangles))
    return o
def parent(o,p):
    w=o.matrix_world.copy();o.parent=p;o.matrix_parent_inverse.identity()
    o.matrix_basis=p.matrix_world.inverted()@w
def empty(name,x,y,z,p):
    o=bpy.data.objects.new(name,None);bpy.context.collection.objects.link(o);o.location=(x,-z,y)
    bpy.context.view_layer.update();parent(o,p);return o
slope=lambda z:HF-.046+(HB-HF)*(ZF-z)/(ZF-ZB)      # top line of the end rails
bays=[-PITCH,0,PITCH]
# Frame. Square posts stand above the rails and end in chamfered caps.
parts=[]
for i in range(4):
    x=(i-1.5)*PITCH
    for z,h in ((ZF,HF),(ZB,HB)):
        parts.append(box('Post',x-POST/2,x+POST/2,0,h-.024,z-POST/2,z+POST/2,board,.003))
        a=CAP/2;parts.append(box('Cap',x-a,x+a,h-.022,h,z-a,z+a,board,.006))
for x in bays:
    w=PITCH/2-POST/2
    parts.append(box('Front head',x-w,x+w,1.116,1.167,ZF-.018,ZF+.018,board,.002))
    parts.append(box('Front sill',x-w,x+w,.057,.125,ZF-.018,ZF+.018,board,.002))
    parts.append(box('Back head',x-w,x+w,.965,1.014,ZB-.018,ZB+.018,board,.002))
    parts.append(box('Back sill',x-w,x+w,.057,.125,ZB-.018,ZB+.018,board,.002))
    for k in range(4):
        a=x-w+k*2*w/4;parts.append(box('Back board',a+.0015,a+2*w/4-.0015,.125,.965,ZB-.008,ZB+.008,board,.0025))
    parts.append(box('Back lining',x-w,x+w,.082,.99,ZB+.0085,ZB+.0135,hollow))
    parts.append(box('Floor',x-w,x+w,.066,.082,ZB+.018,ZF-.018,hollow))
for s in (-1,1):
    x=s*1.5*PITCH;u,v=ZB+POST/2,ZF-POST/2
    parts.append(prism('End rail',[(u,slope(u)-.052),(v,slope(v)-.052),(v,slope(v)),(u,slope(u))],x-.018,x+.018,'x',board,.002))
    parts.append(box('End sill',x-.018,x+.018,.057,.125,u,v,board,.002))
    for k in range(5):
        a,b=u+k*(v-u)/5+.0015,u+(k+1)*(v-u)/5-.0015
        parts.append(prism('End board',[(a,.125),(b,.125),(b,slope(b)-.052),(a,slope(a)-.052)],x-.008,x+.008,'x',board,.0025))
    i=sorted((x-s*.0085,x-s*.0135));parts.append(prism('End lining',[(u,.082),(v,.082),(v,slope(v)-.04),(u,slope(u)-.04)],*i,'x',hollow))
    # Bolted angle at each corner, seen in the photos at ground level.
    for z in (ZF,ZB):
        a=s*(1.5*PITCH+POST/2);q=sorted((a,a+s*.004));r=sorted((a,a+s*.036))
        parts.append(box('Anchor',*q,0,.048,z-.019,z+.019,zinc));parts.append(box('Anchor',*r,0,.004,z-.019,z+.019,zinc))
        r=sorted((a+s*.014,a+s*.026));parts.append(box('Bolt',*r,.004,.011,z-.006,z+.006,zinc,.002))
for x in (-PITCH/2,PITCH/2):
    parts.append(prism('Divider',[(ZB+.02,.082),(ZF-.03,.082),(ZF-.03,slope(ZF-.03)-.03),(ZB+.02,slope(ZB+.02)-.03)],x-.006,x+.006,'x',hollow))
# Pale disc on the right end and blank maker's plate on the left end.
x=1.5*PITCH+.008;cz,cy=ZB+.083,slope(ZB+.083)-.086
parts.append(prism('Disc',[(cz+.027*math.cos(a*math.pi/8),cy+.027*math.sin(a*math.pi/8)) for a in range(16)],x,x+.006,'x',disc))
parts.append(box('Disc slot',x+.006,x+.0075,cy-.011,cy+.011,cz-.004,cz+.004,hollow))
parts.append(box('Plate',-x-.002,-x,slope(0)-.083,slope(0)-.062,-.026,.026,disc))
station=join('Station',parts)
# Sloping lid between the rails, on its own hinge along the back.
u,v=ZB+.019,ZF-.019;e=1.5*PITCH-.019
lid=join('Lid',[prism('Lid board',[(u,slope(u)-.034),(v,slope(v)-.034),(v,slope(v)-.014),(u,slope(u)-.014)],-e,e,'x',board,.002)],(0,slope(u)-.014,u))
parent(lid,station)
def ring(w,y0,y1,r,n=3):
    p=[]
    for cx,cy,a in ((w/2-r,y0+r,-90),(w/2-r,y1-r,0),(-w/2+r,y1-r,90),(-w/2+r,y0+r,180)):
        for k in range(n+1):
            t=math.radians(a+k*90/n);p.append((cx+r*math.cos(t),cy+r*math.sin(t)))
    return p
def door(x,name,i):
    zf,zb=ZF+.014,ZF-.010;hw=DOOR/2
    inner=ring(AP['w'],AP['y0'],AP['y1'],.011);n=len(inner)
    # Fans from each door corner to its rounded aperture corner.
    v=[];f=[]
    uniq=[(hw,DOOR_Y[0]),(hw,DOOR_Y[1]),(-hw,DOOR_Y[1]),(-hw,DOOR_Y[0])]
    for z in (zf,zb):v+=[(a,b,z) for a,b in inner]+[(a,b,z) for a,b in uniq]
    s=n+4
    for c in range(4):
        for k in range(3):
            a,b=c*4+k,c*4+k+1
            f.append((n+c,b,a));f.append((s+n+c,s+a,s+b))
        a,b=c*4+3,(c*4+4)%n;d=(c+1)%4
        f.append((n+c,n+d,b,a));f.append((s+n+d,s+n+c,s+a,s+b))
        f.append((n+c,s+n+c,s+n+d,n+d))
    for k in range(n):q=(k+1)%n;f.append((k,q,s+q,s+k))
    v=[(a+x,b,z) for a,b,z in v]
    o=mesh('Door board',v,f,face,0)
    ps=[o]
    # A lip behind the opening carries the bag.
    ps.append(box('Shelf',x-AP['w']/2-.02,x+AP['w']/2+.02,AP['y0']-.03,AP['y0']-.018,zb-.04,zb,hollow))
    hinge=(x-hw,DOOR_Y[0],zb)
    d=join('Door'+name,ps,hinge);parent(d,station)
    labels=[]
    for q,top,h in ((POSTER,0,524),(PLATE,532,116)):
        a,b=i*342/AW,(i*342+340)/AW;t0,t1=1-top/AH,1-(top+h)/AH;hw2=q['w']/2
        # Flush panels, 1.5 mm proud of the door. A modelled rim this thin breaks up at distance.
        labels.append(mesh('Print',[(x-hw2,q['y0'],zf+.0015),(x+hw2,q['y0'],zf+.0015),(x+hw2,q['y1'],zf+.0015),(x-hw2,q['y1'],zf+.0015)],[(0,1,2,3)],art,0,[(a,t1),(b,t1),(b,t0),(a,t0)]))
    l=join('Label'+name,labels,hinge);parent(l,d)
for i,(x,name) in enumerate(zip(bays,('Garbage','Recycling','Papers'))):door(x,name,i)
# One open bag, pleated and folded over its rim, shared by all three bays.
n=24;v=[];f=[]
rows=[(.887,1.06,.0),(.905,1.07,0),(.905,1.0,.0),(.74,.97,.5),(.40,1.0,1),(.15,.93,1),(.095,.72,.6)]
for y,s,w in rows:
    for k in range(n):
        a=2*math.pi*k/n;c,q=math.cos(a),math.sin(a);e=.35
        r=s*(1+w*.035*math.sin(k*2.4+y*9))
        v.append((.188*r*math.copysign(abs(c)**e,c),y+(.006*math.sin(k*1.9) if y>.8 else 0),-.012+.150*r*math.copysign(abs(q)**e,q)))
for j in range(len(rows)-1):
    for k in range(n):
        a,b=j*n+k,j*n+(k+1)%n;f.append((a,b,b+n,a+n))
f.append(tuple((len(rows)-1)*n+k for k in range(n)))
inside=[q[::-1] for q in f[2*n:]]
bag=join('Liner',[mesh('Bag',v,f,liner),mesh('Bag inside',v,inside,liner)])
parent(bag,station)
for x,name in zip(bays,('Garbage','Recycling','Papers')):
    y=(AP['y0']+AP['y1'])/2
    empty('Deposit'+name,x,y,ZF+.014,station)      # centre of the opening, on the door face
    empty('Drop'+name,x,.55,-.012,station)         # inside the bag
    empty('Bag'+name,x,0,0,station)                # where the liner hangs
    empty('Service'+name,x,0,ZF+.75,station)       # clear standing point to change the bag
# Distant model: silhouette, openings and colour panels only.
fp=[]
fp.append(prism('Mass',[(ZB-.02,.06),(ZF+.014,.06),(ZF+.014,1.167),(ZB-.02,1.014)],-1.5*PITCH-.018,1.5*PITCH+.018,'x',board))
for i in range(4):
    x=(i-1.5)*PITCH
    for z,h in ((ZF,HF),(ZB,HB)):
        fp.append(box('Post',x-CAP/2,x+CAP/2,h-.07,h,z-CAP/2,z+CAP/2,board));fp.append(box('Foot',x-POST/2,x+POST/2,0,.06,z-POST/2,z+POST/2,board))
for x,m in zip(bays,far):
    for q,mm in ((AP,hollow),(PLATE,m),(POSTER,m)):
        a=q['w']/2;z=ZF+.018;fp.append(mesh('Panel',[(x-a,q['y0'],z),(x+a,q['y0'],z),(x+a,q['y1'],z),(x-a,q['y1'],z)],[(0,1,2,3)],mm))
join('StationFar',fp)
for o in bpy.data.objects:
    if o.type=='MESH':print(o.name,[round(v,4) for v in o.dimensions])
bpy.ops.object.select_all(action='SELECT')
bpy.ops.export_scene.gltf(filepath=str(Path('public/assets/waste-station.glb').resolve()),export_format='GLB',export_image_format='JPEG',export_jpeg_quality=86,export_yup=True,export_animations=False,export_normals=True)
