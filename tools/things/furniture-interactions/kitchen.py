"""blender -b -t 2 -P tools/things/furniture-interactions/kitchen.py"""
import bpy, pathlib
out=pathlib.Path(__file__).resolve().parents[3]/'public/assets/things/furniture-interactions'
for kind in ('fridge','cupboard','drawer','switch','stove'):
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
    if kind=='switch':
        shape('Panel',0,1.28,-.068,.46,2.56,.115)
        shape('Plate',0,1.27,0,.132,.21,.021)
        shape('Rocker',0,1.27,.022,.074,.103,.028,dark)
        shape('Shade',0,2.31,.24,.39,.10,.39,white,True)
        shape('Stem',0,2.48,.24,.03,.3,.03,dark)
    elif kind=='stove':
        shape('Range',0,.46,-.28,.66,.92,.56)
        shape('Oven',0,.42,.009,.57,.536,.03,dark)
        shape('Rail',0,.67,.037,.52,.033,.054)
        shape('Top',0,.93,-.28,.664,.026,.57,dark)
        shape('Knob',.15,.84,.027,.083,.069,.061,dark)
        for x in [-.15,.15]:shape('Ring',x,.95,-.405,.213,.018,.213,white,True)
        shape('Element',0,.956,-.147,.29,.024,.29,white,True)
        shape('Pan',0,.997,-.147,.264,.063,.264,dark,True)
        shape('Handle',-.192,1.006,-.147,.195,.031,.04,dark)
        for i in range(4):shape('Steam'+str(i),0,1.2,0,.012,.065,.012,white,True)
    else:
        h={'fridge':1.86,'drawer':1.32,'cupboard':1.58}[kind]
        shape('Back',0,h/2,-.43,.50,h,.036)
        for x in [-.234,.234]:shape('Wall',x,h/2,-.215,.032,h,.41)
        for y in [.02,.66,1.044,h-.02]:shape('Shelf',0,y,-.216,.44,.028,.40)
        shape('Base',0,.512,0,.494,1.024,.034)
        shape('Leaf',0,(1.035+h)/2,0,.494,h-1.035,.037)
        shape('Grip',.163,1.19,.048,.028,.147,.061,dark)
        if kind=='drawer':
            shape('Tray',0,1.078,-.209,.418,.029,.39)
            for x in [-.20,.20]:shape('Runner',x,1.152,-.209,.016,.141,.39)
    if kind!='switch':
        shape('Dish',0,1.135,-.137,.209,.084,.209,white,True)
        shape('Lid',0,1.183,-.137,.219,.019,.219,dark,True)
        shape('Food',0,1.178,-.137,.184,.022,.184,dark,True)
    bpy.ops.export_scene.gltf(filepath=str(out/(kind+'.glb')),export_format='GLB')
