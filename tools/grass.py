"""One reusable clump of bent blades in metres, with darker lower leaves."""
import bpy
from math import cos, sin, tau
from random import Random
from pathlib import Path
bpy.ops.wm.read_factory_settings(use_empty=True)
r=Random(412)
verts=[]; faces=[]; shade=[]
for j in range(12):
    angle=tau*j/12+r.uniform(-.22,.22)
    a,b=cos(angle),sin(angle)
    x,y=a*r.uniform(.01,.14),b*r.uniform(.01,.14)
    h=r.uniform(.05,.13)
    w=r.uniform(.005,.012)
    bend=r.uniform(.012,.061)
    n=len(verts)
    for t,width in [(0,w),(.59,w*.71),(1,0)]:
        for k in ([-1,1] if width else [0]):
            verts.append((x-b*width*k+a*bend*t*t,y+a*width*k+b*bend*t*t,h*t-.012))
            shade.append((.36+.86*t)*r.uniform(.89,1.13))
    faces.extend([(n,n+1,n+3,n+2),(n+2,n+3,n+4)])
mesh=bpy.data.meshes.new('Meadow');mesh.from_pydata(verts,[],faces)
colors=mesh.color_attributes.new(name='Color',domain='POINT',type='FLOAT_COLOR')
for item,k in zip(colors.data,shade):item.color=(k,k,k,1)
bpy.context.collection.objects.link(bpy.data.objects.new('Grass',mesh))
bpy.ops.export_scene.gltf(filepath=str(Path(__file__).resolve().parents[1]/'public/assets/grass.glb'),export_format='GLB',export_materials='NONE',export_vertex_color='ACTIVE')
