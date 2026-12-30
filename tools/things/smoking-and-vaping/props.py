"""Blender -b --factory-startup -P tools/things/smoking-and-vaping/props.py"""
import bpy, math
from pathlib import Path
from math import pi, sin, cos
bpy.ops.wm.read_factory_settings(use_empty=True)
out = Path('public/assets/things/smoking-and-vaping')
materials = {}
def finish(name, colour, rough=.41, metal=0):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    p = m.node_tree.nodes.get('Principled BSDF')
    p.inputs['Base Color'].default_value = [((v/255+.055)/1.055)**2.4 for v in bytes.fromhex(colour)]+[1]
    p.inputs['Metallic'].default_value = metal
    p.inputs['Roughness'].default_value = rough
    materials[name] = m

def part(name, material, rings, n=12, teeth=0):
    # Elliptical sections, dimensions in millimetres. Leave the UV seam at the back.
    verts, faces = [], []
    for z,w,d in rings:
        for i in range(n):
            a = 2*pi*i/n
            k = 1-teeth*(i%2)
            verts.append((.0005*w*cos(a)*k,.0005*d*sin(a)*k,.001*z))
    for j in range(len(rings)-1):
        for i in range(n):
            a,b = j*n+i,j*n+(i+1)%n
            faces.append((a,b,b+n,a+n))
    faces.extend([tuple(reversed(range(n))),tuple(range(len(verts)-n,len(verts)))])
    mesh = bpy.data.meshes.new(name)
    mesh.from_pydata(verts,[],faces)
    uv = mesh.uv_layers.new()
    for j,f in enumerate(mesh.polygons):
        if len(f.vertices)==4:
            f.use_smooth=True
            for ix,(u,v) in zip(f.loop_indices,[(0,0),(1,0),(1,1),(0,1)]):
                uv.data[ix].uv=((j%n+u)/n,(j//n+v)/(len(rings)-1))
    obj=bpy.data.objects.new(name,mesh)
    bpy.context.scene.collection.objects.link(obj)
    mesh.materials.append(materials[material])
    return obj

finish('paper','EEECE5',.78)
finish('white','FAFAF8',.78)
finish('ash','77736F',.91)
finish('ember','B04726')
finish('shell','445260')
finish('steel','BDC1C4',.33,.85)
finish('dark','212632',.22)
finish('blue','6BB9FE')
finish('warm','FFD48B')
part('tipping','white',[(18,8,8),(42,8,8)],16)
part('wrapper','paper',[(-38.5,8,8),(18,8,8)],16)
part('coal','ember',[(-40,8,8),(-38.5,8,8)],16)
part('ash','ash',[(-42,7.6,7.6),(-40,8,8)],16,.07)
part('battery','shell',[(-49.6,21,11),(-48.3,23.6,13.8),(32,23.6,13.8),(33.6,22,13)],16)
part('outlet','dark',[(33.6,22,13),(40,21,12),(48.8,14,7),(49.6,12,6)],12)
part('led','white',[(-40,1,1),(-39,1,1)],6).location.y=-.00685
part('tank','shell',[(-41,22,12),(-39.5,25,15),(25,25,15),(26,24,14)],16)
part('guard','steel',[(26,24,14),(39.8,23,14),(41,21,12)],12)
part('wheel','dark',[(-3,10,10),(3,10,10)],24,.13)
wheel=bpy.data.objects['wheel']
wheel.rotation_euler.x=pi/2
wheel.location=(-.0075,0,.035)
part('valve','dark',[(40.7,6,6),(41,6,6)],10)
part('base','blue',[(41,3,3),(44,6,6)],8)
part('flame','warm',[(44,6,6),(48,4,4),(53,.2,.2)],8)
for i in range(3):
    part('spark'+str(i),'warm',[(42+i,1,1),(45+i,.1,.1)],3).location.x=(i-1)*.004
bpy.ops.export_scene.gltf(filepath=str(out/'kit.glb'),export_format='GLB',export_yup=True)
