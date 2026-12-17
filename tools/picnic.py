"""Blender -b --factory-startup -P tools/picnic.py"""
import bpy
from pathlib import Path
bpy.ops.object.select_all(action='SELECT')
bpy.ops.object.delete()
def block(name,x,z,h,w,d,t,color):
    bpy.ops.mesh.primitive_cube_add(size=1,location=(x,-z,h+t/2))
    obj=bpy.context.object
    obj.name=name
    obj.scale=(w,d,t)
    mat=bpy.data.materials.new(name)
    mat.use_nodes=True
    shader=mat.node_tree.nodes.get('Principled BSDF')
    shader.inputs['Base Color'].default_value=(*color,1)
    shader.inputs['Roughness'].default_value=.78
    obj.data.materials.append(mat)
    return obj
paper=(.98,.87,.63)
block('Pad',0,0,0,.44,.31,.019,(.1,.26,.44))
block('Sheet',0,0,.019,.422,.29,.006,paper)
block('Tin',.38,0,0,.17,.25,.026,(.04,.07,.12))
for i,c in enumerate([(.8,.1,.04),(.95,.52,.04),(.07,.46,.33),(.03,.32,.67)]):
    block('Paint',.38,i*.058-.087,.026,.14,.048,.009,c)
    block('Swatch',-.13+i*.075,.02,.025,.056,.108,.002,c).rotation_euler.z=.3
block('Brush',-.34,0,0,.016,.28,.015,(.44,.18,.03))
block('Liner',-.69,0,0,.21,.11,.094,(.035,.2,.16))
block('Band',-.69,0,.094,.063,.111,.003,paper)
block('Scrap',0,0,0,.155,.111,.006,paper)
# The neck sits at the hand. Rings taper into a gathered, uneven liner.
import math
verts=[]
faces=[]
for h,r in [(-.36,.083),(-.32,.126),(-.21,.132),(-.09,.073),(-.05,.023),(-.018,.028)]:
    for i in range(12):
        angle=i*math.pi/6
        radius=r*(1+.09*(-1)**i)
        verts.append((radius*math.cos(angle),radius*.82*math.sin(angle),h))
        k=len(verts)-1
        if k>=12:
            j=k+1 if i<11 else k-11
            faces.append((k-12,j-12,j,k))
faces.append(tuple(reversed(range(12))))
mesh=bpy.data.meshes.new('Bag')
mesh.from_pydata(verts,[],faces)
bag=bpy.data.objects.new('Bag',mesh)
bpy.context.collection.objects.link(bag)
bag.data.materials.append(bpy.data.materials['Liner'])
bpy.ops.export_scene.gltf(filepath=str(Path(__file__).resolve().parents[1]/'public/assets/picnic.glb'),export_format='GLB')
