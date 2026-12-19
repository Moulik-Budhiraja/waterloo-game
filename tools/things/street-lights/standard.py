"""blender -b -t 2 --factory-startup --python-exit-code 1 -P tools/things/street-lights/standard.py"""
import bpy
from math import sin, cos, tau, atan2, asin
from pathlib import Path

bpy.ops.wm.read_factory_settings(use_empty=True)
output = Path(__file__).resolve().parents[3] / 'public/assets/things/street-lights/standard.glb'


def material(name, rgb, roughness, metal=0):
    mat = bpy.data.materials.new(name)
    mat.use_nodes = True
    shader = mat.node_tree.nodes.get('Principled BSDF')
    shader.inputs['Base Color'].default_value = [((v / 255 + .055) / 1.055)**2.4 for v in bytes.fromhex(rgb)] + [1]
    shader.inputs['Roughness'].default_value = roughness
    shader.inputs['Metallic'].default_value = metal
    return mat


concrete = material('Aggregate', 'A09B8E', .86)
steel = material('Zinc', '999F9E', .52, .85)
seal = material('Gasket', '353837', .80)


def sweep(name, mat, rings, lengths, repeat=1, smooth=True):
    n = len(rings[0])
    end = (len(rings)-1)*n
    faces = [(i+j, i+(j+1)%n, i+(j+1)%n+n, i+j+n)
             for i in range(0, end, n) for j in range(n)]
    mesh = bpy.data.meshes.new(name)
    mesh.from_pydata(sum(rings, []), [], faces + [tuple(reversed(range(n))), tuple(range(end, end+n))])
    mesh.materials.append(mat)
    uv = mesh.uv_layers.new()
    for face in mesh.polygons:
        if face.index >= len(faces):
            for loop in face.loop_indices:
                a = tau * (mesh.loops[loop].vertex_index % n) / n
                uv.data[loop].uv = (.5+.1*cos(a), .5+.1*sin(a))
            continue
        face.use_smooth = smooth
        k, j = divmod(face.index, n)
        for loop, u, v in zip(face.loop_indices, [j,j+1,j+1,j], [k,k,k+1,k+1]):
            uv.data[loop].uv = (u*repeat/n, lengths[v])
    bpy.context.collection.objects.link(bpy.data.objects.new(name, mesh))


def radius(z):
    return .1525 - .076*z/8.1


def lathe(name, profile, mat, n=32):
    sweep(name, mat, [[(r*cos(tau*j/n), r*sin(tau*j/n), z) for j in range(n)]
                      for z,r in profile], [z for z,r in profile])


lathe('Shaft', [(z,radius(z)) for z in [-.2,0,.24,.30,8.09]] + [(8.1,.0765)], concrete)
for i, z in enumerate([7.52,7.78]):
    lathe('Band'+str(i), [(h,radius(h)+.005) for h in [z-.0125,z+.0125]], steel)


# Curved covers hug the taper. The rear handhole faces away from the lane.
def cover(name, z, w, h, depth, angle, mat):
    rings = []
    for y in [z-h/2,z+h/2]:
        r = radius(y)
        half = asin(w/(2*r))
        rings.append([((r+d)*cos(angle+half*j/5),(r+d)*sin(angle+half*j/5),y)
                      for d, steps in [(depth,range(-5,6)),(-.006,range(5,-6,-1))] for j in steps])
    sweep(name, mat, rings, [0,h], w*2)


cover('Shoe',7.65,.09,.36,.018,tau/2,steel)
cover('Reveal',.62,.11,.28,.001,0,seal)
cover('Handhole',.62,.104,.274,.002,0,steel)
for i,z in enumerate([.508,.732,7.52,7.78]):
    s = 1 if i < 2 else -1
    sweep('Bolt'+str(i),steel,[[(s*(radius(z)+d),.009*cos(j*tau/6),z+s*.009*sin(j*tau/6))
                                for j in range(6)] for d in [0,.008 if s==1 else .027]], [0,.02], .05, False)

# Blender -X maps to the first head in the post's local frame.
rings, lengths = [], []
for i in range(25):
    t = .026 + .974*i/24
    u = 1-t
    x = 3*u*u*t*.92 + 3*u*t*t*1.90 + t**3*2.916
    z = 3*u*u*t*.58 + (3*u*t*t+t**3)*1.015
    a = atan2(u*u*.58+2*u*t*.435,u*u*.92+2*u*t*.98+t*t*1.016)
    r = .0445-.0145*t
    rings.append([(-x-r*sin(a)*sin(b),r*cos(b),7.65+z-r*cos(a)*sin(b))
                  for b in [j*tau/12 for j in range(12)]])
    lengths.append(x)
sweep('Davit',steel,rings,lengths,.25)
bpy.ops.export_scene.gltf(filepath=str(output),export_format='GLB',export_yup=True,export_extras=False)
