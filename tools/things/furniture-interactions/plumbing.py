"""blender -b -t 2 -P tools/things/furniture-interactions/plumbing.py"""
import bpy, pathlib
out=pathlib.Path(__file__).resolve().parents[3]/'public/assets/things/furniture-interactions'
for kind in ('shower','toilet','sink'):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    def material(name,color):
        m=bpy.data.materials.new(name)
        m.diffuse_color=(*color,1)
        m.use_nodes=True
        s=m.node_tree.nodes.get('Principled BSDF')
        s.inputs['Base Color'].default_value=(*color,1)
        s.inputs['Roughness'].default_value=.32
        return m
    white=material('Enamel',(.72,.76,.71) if kind not in ('drawer','cupboard') else (.45,.24,.105))
    dark=material('Graphite',(.044,.059,.068))
    def shape(name,x,y,z,w,h,d,m=white,round=False):
        if round:bpy.ops.mesh.primitive_cylinder_add(vertices=20,radius=.5,depth=1)
        else:bpy.ops.mesh.primitive_cube_add(size=1)
        o=bpy.context.object
        o.name=name
        o.location=(x,-z,y)
        o.scale=(w,d,h)
        bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
        o.data.materials.append(m)
        if not round:
            b=o.modifiers.new('Edge','BEVEL')
            b.width=min(.009,w/5,h/5,d/5)
            b.segments=1
            bpy.ops.object.modifier_apply(modifier=b.name)
    aqua=material('Water',(.16,.57,.81))
    if kind=='toilet':
        shape('Pedestal',0,.18,.25,.28,.36,.38,white,True)
        shape('Bowl',0,.35,.26,.39,.18,.51,white,True)
        shape('Seat',0,.45,.26,.404,.022,.52,white,True)
        shape('Water',0,.462,.26,.27,.01,.346,aqua,True)
        shape('Soil',.055,.469,.203,.07,.005,.09,dark,True)
        shape('Swirl',.06,.47,.26,.023,.007,.134,white,True)
        shape('Tank',0,.61,-.083,.43,.61,.2)
        shape('Cap',0,.93,-.083,.45,.03,.217)
        shape('RailPost',.265,.515,.025,.04,1.03,.04,dark)
        shape('Rail',.265,1.01,.188,.045,.046,.364,dark)
        shape('Control',.265,1.035,.347,.074,.055,.079,aqua)
    else:
        if kind=='sink':
            shape('Base',0,.44,-.23,.78,.88,.55)
            shape('Basin',0,.916,-.23,.82,.072,.57)
            shape('Drain',0,.954,-.16,.55,.009,.342,dark)
            shape('Tap',0,1.067,-.35,.045,.30,.045,dark)
            shape('Spout',0,1.2,-.235,.044,.045,.264,dark)
            shape('Control',.14,1.105,-.02,.055,.073,.168,dark)
            shape('Stream',0,1.07,-.118,.019,.224,.019,aqua,True)
        else:
            shape('Tile',0,1.11,-.05,1.04,2.22,.087)
            shape('Rail',0,2.16,.43,.995,.036,.04,dark)
            shape('Pipe',0,1.58,.033,.028,1.04,.028,dark)
            shape('Arm',0,2.09,.236,.035,.037,.442,dark)
            shape('Rose',0,2.046,.45,.224,.052,.224,dark,True)
            shape('Control',.15,1.27,.036,.102,.09,.076,dark)
            for i in range(8):
                import math
                a=i*math.pi/4
                shape('Jet'+str(i),.095*math.cos(a),1.01,.45+.095*math.sin(a),.009,2.02,.009,aqua,True)
            for i in range(2):
                shape('Screen'+str(i),(-1 if i==0 else 1)*.485,1.066,.447,.034,2.132,.882)
            shape('Curtain',0,1.084,.89,.94,2.08,.022)
            shape('Grate',0,.006,.45,.2,.012,.2,dark,True)
    bpy.ops.export_scene.gltf(filepath=str(out/(kind+'.glb')),export_format='GLB')
