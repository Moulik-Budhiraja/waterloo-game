"""blender -b -t 4 -P tools/things/sofas-and-armchairs/build.py"""
import bpy, json, hashlib, math
from pathlib import Path
root=Path(__file__).resolve().parents[3]
family='sofas-and-armchairs'
records={}
# main width, depth, height, pitch, count, lip height, usable depth, grams, cents
track=(2200,950,830,660,3,450,620)
for name,params in dict(floral=(2337,889,889,670,3,455,600,72000,90000),
    track=(*track,69000,110000),left=(*track,106000,175000),right=(*track,106000,175000),
    loveseat=(1524,889,838,620,2,450,580,48000,55000),compact=(1800,800,820,750,2,450,540,45000,49000),
    futon=(2000,970,900,1000,2,310,730,42000,39000),wing=(850,900,1020,600,1,470,560,28000,48000),
    recliner=(1156,1118,1194,610,1,546,597,62596,145000)).items():
    w,d,h,p,n,y,u,g,c=params
    side={'left':-1,'right':1}.get(name,0)
    fold=name=='futon'
    high=name=='recliner'
    skirt=name in ('loveseat','floral')
    out=root/'public/assets/things'/family/name
    out.mkdir(exist_ok=True)
    rec=records[name]=dict(params=params,parts={},files={})
    for level in range(3):
        bpy.ops.wm.read_factory_settings(use_empty=True)
        mats={k:bpy.data.materials.new(k) for k in ('wood','steel','upholstery')}
        costs={}
        def make(key,x,z,b,W,D,H,r=0,slot='upholstery',tube=False):
            if tube and level<2:
                bpy.ops.mesh.primitive_cylinder_add(vertices=[20,10][level],radius=1,depth=2)
                o=bpy.context.object
                o.rotation_euler[0 if W<D else 1]=math.pi/2
                bpy.ops.object.transform_apply(rotation=True)
            else:
                bpy.ops.mesh.primitive_cube_add(size=1)
                o=bpy.context.object
            o.location=(x/1000,-z/1000,(b+H/2)/1000)
            o.dimensions=(W/1000,D/1000,H/1000)
            bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
            if r and level<2 and not tube:
                bevel=o.modifiers.new('Welt','BEVEL')
                bevel.width=min(r,min(W,D,H)*.48)/1000
                bevel.segments=2-level
                bevel.harden_normals=True
                bpy.ops.object.modifier_apply(modifier=bevel.name)
                if level==0:
                    for f in o.data.polygons:f.use_smooth=True
                    norm=o.modifiers.new('Panel','WEIGHTED_NORMAL')
                    norm.keep_sharp=True
                    bpy.ops.object.modifier_apply(modifier=norm.name)
            if key.startswith('pad') and level==0 and not fold:
                # Seat crown with a flat contact zone across the bearing surface.
                for v in o.data.vertices:
                    if v.co.z>0:
                        edge=max((abs(v.co.x)-W/2000+.028)/.028,(abs(v.co.y)-D/2000+.028)/.028)
                        v.co.z-=.015*max(0,edge)**2
            if fold and key=='back0':
                for v in o.data.vertices:
                    v.co.y=v.co.y*.43+v.co.z*.195
                fac=.120/max(v.co.y for v in o.data.vertices)
                for v in o.data.vertices:v.co.y*=fac
            o.name=f'part__{key}__{slot}__l{level}'
            o.data.materials.append(mats[slot])
            costs[key]=sum(len(f.vertices)-2 for f in o.data.polygons)
            rec['parts'][key]=[slot,x,b+H/2,z,W,H,D]
        def module(prefix,X,Z,W,D):
            make(prefix+'frame',X,Z,65,W-20,D-(60 if fold else 20),y-190,0 if fold else 16,'steel' if fold else 'wood')
            make(prefix+'deck',X,Z,y-125,W-12,D-12,15,0,'steel' if fold else 'wood')
            if not skirt and not fold:
                make(prefix+'apron',X,Z-(8 if high else 0),79,W,D-(16 if high else 0),y-189,19)
            for i in range(4):
                make(prefix+'foot'+str(i),X+(1 if i&1 else -1)*(W/2-65),Z+(1 if i&2 else -1)*(D/2-65),0,76,76,65,0,'steel' if fold else 'wood')
        def pad(key,x,width,depth,lip):
            z=lip-depth/2
            make('pad'+key,x,z,y-110,width-6,depth-4,110,28)
            make('welt'+key,x,z,y-34,width-4,depth,4,1)
            back=lip-depth
            H=h-y+(110 if not high else -145)
            make('back'+key,x,(back-d/2)/2,y-110,width-6,back+d/2,H,48)
        module('',0,0,w,d)
        if side:
            module('long-',side*1550,340,900,1630)
            pad('long',side*1550,900,1240,1155)
        if skirt:
            make('skirt',0,0,10,w,d-10,y-120,12)
            for i in (-1,1):
                make('pleat'+str(i+1),i*(w/2-112),d/2-6,10,58,12,y-135,4)
        if fold:
            make('pad0',0,120,200,w-6,730,110,28)
            make('back0',0,-365,200,w,240,700,36)
            make('rail',0,485-14,115,w,28,28,0,'steel',True)
            make('slide',0,408,85,w-30,90,30,0,'steel')
            make('release',978,-285,235,44,90,90,10,'steel')
            for i in range(9):
                make('tuft'+str(i),(i-4)*215,-315,526,22,17,18,6)
        else:
            for i in range(n):pad(str(i),(i-(n-1)/2)*p,p,u,d/2)
            a=(w-n*p)/2
            for sign,k in [(-1,'west'),(1,'east')]:
                x=sign*(w-a)/2
                top= y+(90 if sign==side else 230)
                make(k,x,0,y-110,a,d-(10 if skirt or high else 0),top-y+110,34)
                if skirt:make(k+'-roll',x,0,top-80,min(150,a),d,150,0,'upholstery',True)
                if name=='wing':make(k+'-cheek',x,-100,top-30,a,700,h-top+30,38)
                if high:
                    make(k+'-stitch',x,d/2-5,y-60,5,10,220)
                    make(k+'-link',sign*265,525,90,40,68,265,0,'steel')
            if high:
                make('head',0,-305,h-255,705,508,255,60)
                make('calf',0,522,96,480,74,305,24)
                make('release',563,0,641,30,90,90,10,'steel')
        file=out/f'home-l{level}.glb'
        bpy.ops.export_scene.gltf(filepath=str(file),export_format='GLB',export_yup=True)
        rec['files'][file.name]=dict(bytes=file.stat().st_size,sha256=hashlib.sha256(file.read_bytes()).hexdigest(),triangles=costs)
        print('TOTAL',name,level,sum(costs.values()))
(root/'src/things'/family/'generated.ts').write_text('// Generated by build.py. Part boxes in millimetres, Y up.\nexport const records = '+json.dumps(records,indent=1)+'\n')
