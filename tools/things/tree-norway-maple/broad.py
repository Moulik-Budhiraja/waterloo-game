"""Run from repo root with blender -b -t 2 --factory-startup --python-exit-code 1 -P tools/things/tree-norway-maple/broad.py"""
import bpy
import json
import subprocess
from math import cos, sin, tau, radians, sqrt, tan
from mathutils import Vector
from pathlib import Path

OUT = Path('public/assets/things/tree-norway-maple').resolve()
OUT.mkdir(parents=True, exist_ok=True)
# Use the same size curve and PRNG as the game.
profiles = json.loads(subprocess.check_output(['node', '--input-type=module', '-e', """
import {norwayMaple as m} from './src/things/tree-norway-maple/profile.ts'
import {random} from './src/geo.ts'
console.log(JSON.stringify(m.diameters.map(d=>({...m.sampleTree(d),
  draws:Array.from({length:512},random(m.seed))}))))
"""]))


def polar(angle, radius, height):
    return Vector((radius*cos(angle), -radius*sin(angle), height))


def tube(path, sides):
    # Transport a radial axis along the centreline so bends share their rings.
    start = len(vertices)
    axis = Vector((1, 0, 0))
    for i, (centre, radius) in enumerate(path):
        direction = (path[min(i+1, len(path)-1)][0]-path[max(i-1, 0)][0]).normalized()
        axis = direction.cross(axis).cross(direction).normalized()
        other = direction.cross(axis)
        for j in range(sides):
            a = tau*j/sides
            k = len(vertices)
            vertices.append(centre + radius*(cos(a)*axis + sin(a)*other))
            if i:
                n = k+1 if j+1 < sides else k+1-sides
                faces.append((k-sides, n-sides, n, k))
    faces.append(tuple(reversed(range(start, start+sides))))
    faces.append(tuple(range(len(vertices)-sides, len(vertices))))


def part(name):
    mesh = bpy.data.meshes.new(name)
    mesh.from_pydata(vertices, [], faces)
    mesh.update()
    for polygon in mesh.polygons:
        polygon.use_smooth = len(polygon.vertices) == 4
    obj = bpy.data.objects.new(name, mesh)
    bpy.context.collection.objects.link(obj)
    mesh.materials.append(bark)
    vertices.clear()
    faces.clear()
    return obj


def grow(p):
    global bark
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bark = bpy.data.materials.new('Bark')
    age = min(1, max(0, (p['dbh']-14)/27))
    bark.diffuse_color = [((a+(b-a)*age)/255)**2.2 for a,b in zip((120,109,96),(98,93,86))]+[1]
    bark.use_nodes = True
    shader = bark.node_tree.nodes.get('Principled BSDF')
    shader.inputs['Base Color'].default_value = bark.diffuse_color
    shader.inputs['Roughness'].default_value = .83
    rand = iter(p['draws']).__next__
    r, span, fork, height = p['dbh']/200, p['width']/2, p['fork'], p['height']
    depth, count = height-fork, p['limbs']
    angle = tau*rand()
    minor = [.9,.94,.98,1][int(rand()*4)]
    def trunk(y):
        return r*(1-.94*((y-1.3)/(height-1.3))**1.2)
    stem = [(-.1,1.45*r),(0,1.45*r),(.37,1.15*r),(1.3,r)]
    stem += [(y,trunk(y)) for y in [fork]+[fork+depth*i/8 for i in range(1,9)]]
    def leader(y):
        t = max(0, (y-fork)/depth)
        return polar(angle+sin(t*12)*.8, span*t*(.11+.05*sin(t*18)), y)
    tube([(leader(y),radius) for y,radius in stem], 16)
    part('Stem')
    for i in range(5):
        a = angle+i*tau/5
        tube([(polar(a,.7*r,1.5*r),.35*r),(polar(a,1.35*r,.12*r),.32*r),
              (polar(a,1.45*r+.30,-.1),min(.07,.2*r))], 7)
    part('Roots')
    radius = p['stem']['radius']
    tube([(Vector((0,0,y)),radius) for y in (0,height)], 12)
    part('Collision')['radius'] = radius

    for i in range(count):
        if i and i%2 == 0:
            angle += radians(90+24*rand()-12)
        a = angle+(i%2)*tau/2
        t = i/(count-1)
        pair = (i//2)/(count//2-1)
        y = fork+pair*depth*.61+.06*(i%2)
        base = leader(y)
        thick = trunk(y)*.32
        # Lowest opposing tips establish the long axis. Upper pairs rise inward.
        length = span*(1-.57*pair**2)
        elbow = base+polar(a,.19*length,.19*length/tan(radians(60-30*t)))
        split = polar(a+.32*(rand()-.5),.39*length,y+depth*(.17-.06*t))
        knee = elbow.lerp(split,.52)+polar(a+1.57,.045*length*(2*rand()-1),-.013*depth)
        tube([(base,thick),(elbow,thick*.78),(knee,thick*.62),(split,thick*.35)], 9)
        part(f'Limb{i+1:02}')
        for side in (-1,1):
            b = a+side*(.16+.27*rand())
            branch = polar(b,length*(.53+.12*rand()),split.z+depth*(.085+.07*rand()))
            size = thick*.55
            tube([(split,size),(split.lerp(branch,.48)+polar(b+1.57,.045*length,0),size*.66),
                  (branch,size*.35)], 6)
            for sign in (-1,1):
                c = b+sign*(.10+.19*rand())
                level = .36+.49*pair+.14*rand()
                reach = span*sqrt(1-((level-.52)/.52)**2)*(.82+.18*rand())
                if i < 2 and side == -1 and sign == 1:
                    c, reach, level = a, span-size*.55*.35*.8, .52
                else:
                    reach *= minor
                tip = polar(c,reach,fork+level*depth)
                bend = branch.lerp(tip,.53)+polar(c+1.57,.06*length*(2*rand()-1),-.014*depth)
                size3 = size*.55
                tube([(branch,size3),(bend,size3*.71),(tip,size3*.35)], 5)
        part(f'Twigs{i+1:02}')
    bpy.ops.export_scene.gltf(filepath=str(OUT/f"broad-{p['dbh']}.glb"), export_extras=True)


vertices, faces = [], []
for profile in profiles:
    grow(profile)
