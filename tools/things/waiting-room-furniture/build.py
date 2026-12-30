"""blender -b -t 2 -P tools/things/waiting-room-furniture/build.py -- OUT"""
import bpy, math, sys, json
from pathlib import Path
out = Path(sys.argv[-1])
bpy.ops.wm.read_factory_settings(use_empty=True)
models = {}
steel, teal, blue = '343c43','218080','266989'
def part(name, grams, profile):
    global key
    key=name
    recipe[name]=dict(grams=grams,profile=profile,shapes=[])
def solid(x,y,z,w,h,d,color,bevel=0,n=0,collision=True):
    location=(x/1000,-z/1000,y/1000)
    if n:
        bpy.ops.mesh.primitive_cylinder_add(vertices=n,radius=w/2000,depth=h/1000,location=location)
    else:
        bpy.ops.mesh.primitive_cube_add(size=1,location=location)
    obj=bpy.context.object
    obj.name=key+'_'+color+'_'
    obj.parent=root
    obj.dimensions=(w/1000,d/1000,h/1000)
    bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
    if bevel and not level:
        b=obj.modifiers.new('Edge','BEVEL')
        b.width=bevel/1000
        b.segments=3 if bevel>5 else 1
        bpy.ops.object.modifier_apply(modifier=b.name)
    if collision and not level:
        shape=dict(id=key+'-'+str(len(recipe[key]['shapes'])),center=list(location[:1])+[y/1000,z/1000],rotation=[0,0,0,1])
        if n:
            shape.update(type='hull',vertices=[[w/2000*math.cos(i*math.tau/n),v*h/2000,d/2000*math.sin(i*math.tau/n)] for v in (-1,1) for i in range(n)])
        else:
            shape.update(type='box',size=[w/1000,h/1000,d/1000])
        recipe[key]['shapes'].append(shape)
for level in range(3):
    bpy.ops.object.select_all(action='SELECT')
    bpy.ops.object.delete()
    for model in ('beam','chair','round','table','magazine'):
        recipe={}
        if not level: models[model]=recipe
        root=bpy.data.objects.new(model,None)
        bpy.context.collection.objects.link(root)
        if model in ('beam','chair'):
            beam=model=='beam'
            part('frame',17900 if beam else 3000,'steel')
            if beam:
                solid(0,330,-50,1980,80,80,steel,3)
                for x in (-700,700):
                    solid(x,153,0,80,274,80,steel,3)
                    solid(x,8,0,110,16,530,steel,3)
            else:
                for x in (-215,215):
                    solid(x,390,0,30,30,460,steel,3)
                    for z in (-205,205):
                        solid(x,195,z,24,360,24,steel,3)
                        solid(x,7.5,z,30,15,30,'1c2125',2)
            for i,x in enumerate((-700,0,700) if beam else (0,)):
                key='frame'
                if beam: solid(x,387.5,-18,90,35,410,steel,3)
                for s in (-1,1):
                    u=x+s*(148 if beam else 215)
                    solid(u,439,-236,24,106,24,steel,3)
                    if beam: solid(u,392,-118,24,26,236,steel,3)
                c=blue if i==1 else teal
                part('pan-'+str(i),4700 if beam else 4000,'upholstery')
                solid(x,432.5,0,457 if beam else 500,55,445,c,20)
                part('back-'+str(i),3000 if beam else 2000,'plastic')
                solid(x,663,-245,457 if beam else 500,394,40,c,12)
        elif model in ('table','round'):
            part('frame',6000,'wood')
            if model=='round': solid(0,243,0,552,486,552,'655343',0,12)
            else:
                for x in (-245,245):
                    for z in (-195,195): solid(x,225,z,30,450,30,steel,3)
            part('top',6000,'wood')
            if model=='round': solid(0,519.5,0,980,67,980,'f1ece2',0,16)
            else: solid(0,465,0,600,30,500,'e3d9c3',3)
        else:
            part('paper',180,'wood')
            solid(0,3,0,200,6,270,'f8edd7',1)
    bpy.ops.export_scene.gltf(filepath=str(out/f'waiting{level}.glb'),export_format='GLB',export_yup=True)
(out/'shapes.json').write_text(json.dumps(models))
