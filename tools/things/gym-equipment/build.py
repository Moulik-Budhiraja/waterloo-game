"""Build the gym's articulated rest models in Blender. See authoring.md."""
import argparse
from functools import lru_cache
from math import cos, sin, tau
from pathlib import Path
import runpy
import sys

import bmesh
import bpy
from mathutils import Vector

HERE = Path(__file__).resolve().parent
DEST = HERE.parents[2] / 'public/assets/things/gym-equipment'
# sRGB paint, roughness, metallic. One palette across all eight stations.
PALETTE = {
    'frame': ('181c1e', .43, .18), 'pad': ('27282a', .78, 0),
    'rubber': ('101214', .78, 0), 'yellow': ('e2aa14', .43, .12),
    'grey': ('484f56', .43, .18), 'blue': ('4382a0', .43, .08),
    'steel': ('a4adb3', .32, .78), 'chrome': ('d7dfe1', .22, .86),
    'maple': ('c7945b', .52, 0), 'screen': ('0c1720', .19, .08),
    'red': ('bf352b', .43, 0), 'white': ('e3e6de', .43, 0),
}


def material(name):
    if name in bpy.data.materials:
        return bpy.data.materials[name]
    colour, roughness, metal = PALETTE[name]
    mat = bpy.data.materials.new(name)
    mat.use_nodes = True
    inputs = mat.node_tree.nodes['Principled BSDF'].inputs
    rgb = [v / 255 for v in bytes.fromhex(colour)]
    inputs['Base Color'].default_value = [v / 12.92 if v <= .04045 else ((v + .055) / 1.055) ** 2.4 for v in rgb] + [1]
    inputs['Roughness'].default_value = roughness
    inputs['Metallic'].default_value = metal
    return mat


def blender_space(point):
    x, y, z = point
    return Vector((x, -z, y)) * .001


@lru_cache(None)
def block(size, bevel):
    if min(size) <= 0 or bevel < 0:
        raise ValueError((size, bevel))
    bm = bmesh.new()
    bmesh.ops.create_cube(bm, size=1)
    bmesh.ops.scale(bm, vec=size, verts=bm.verts[:])
    if bevel:
        bmesh.ops.bevel(bm, geom=bm.edges[:], offset=min(bevel, .49 * min(size)), segments=1)
    bm.verts.index_update()
    verts = [v.co.copy() for v in bm.verts]
    faces = [tuple(v.index for v in f.verts) for f in bm.faces]
    bm.free()
    return verts, faces


class Part:
    def __init__(self, pivot):
        self.pivot = blender_space(pivot)
        self.points, self.faces, self.paint, self.smooth = [], [], [], []
        self.sockets = {}

    def link(self, name):
        mesh = bpy.data.meshes.new(name)
        mesh.from_pydata(self.points, [], self.faces)
        if mesh.validate() or not self.faces:
            raise ValueError(f'Invalid mesh: {name}')
        slots = list(dict.fromkeys(self.paint))
        for key in slots:
            mesh.materials.append(material(key))
        for face, key, smooth in zip(mesh.polygons, self.paint, self.smooth, strict=True):
            face.material_index = slots.index(key)
            face.use_smooth = smooth
        mesh.update()
        obj = bpy.data.objects.new(name, mesh)
        obj.location = self.pivot
        bpy.context.collection.objects.link(obj)
        for key, position in self.sockets.items():
            marker = bpy.data.objects.new('socket__' + key, None)
            marker.parent = obj
            marker.location = position - self.pivot
            bpy.context.collection.objects.link(marker)
        return len(mesh.loop_triangles)


class Station:
    def __init__(self):
        self.parts = {}
        self.part('frame')

    def part(self, name, pivot=None):
        if name not in self.parts:
            self.parts[name] = Part(pivot if pivot is not None else (0, 0, 0))
        self.current = self.parts[name]
        if pivot is not None and (self.current.pivot - blender_space(pivot)).length > 1e-6:
            raise ValueError('Conflicting pivots: ' + name)

    def socket(self, name, point):
        if any(name in part.sockets for part in self.parts.values()):
            raise ValueError('Duplicate socket: ' + name)
        self.current.sockets[name] = blender_space(point)

    def mesh(self, points, faces, paint, smooth=0):
        part = self.current
        start = len(part.points)
        part.points.extend(blender_space(v) - part.pivot for v in points)
        for i, face in enumerate(faces):
            part.faces.append(tuple(start + n for n in face))
            part.paint.append(paint)
            part.smooth.append(i < smooth)

    def box(self, center, size, paint, bevel=0):
        points, faces = block(tuple(size), bevel)
        origin = Vector(center)
        self.mesh([origin + v for v in points], faces, paint)

    def beam(self, a, b, width, thickness, paint, bevel=0):
        delta = Vector(b) - Vector(a)
        axis = delta.normalized()
        guide = Vector((1, 0, 0)) if abs(axis.x) < .999999 else Vector((0, 0, 1))
        up = axis.cross(guide).normalized()
        side = up.cross(axis)
        center = Vector(a) + delta / 2
        points, faces = block((width, thickness, delta.length), bevel)
        self.mesh([center + x * side + y * up + z * axis for x, y, z in points], faces, paint)

    def rod(self, a, b, radius, paint, sides=10):
        delta = Vector(b) - Vector(a)
        if radius <= 0 or sides < 3 or not delta.length:
            raise ValueError((a, b, radius, sides))
        axis = delta.normalized()
        guide = Vector((0, 1, 0)) if abs(axis.y) < .999999 else Vector((1, 0, 0))
        v = axis.cross(guide).normalized() * radius
        u = v.cross(axis)
        ring = [u * cos(tau * i / sides) + v * sin(tau * i / sides) for i in range(sides)]
        faces = [(i, j, j + sides, i + sides) for i in range(sides) for j in [(i + 1) % sides]]
        faces.extend([tuple(reversed(range(sides))), tuple(range(sides, 2 * sides))])
        self.mesh([Vector(end) + p for end in (a, b) for p in ring], faces, paint, sides)


def export(name):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    station = Station()
    runpy.run_path(str(HERE / 'models' / (name + '.py')))['build'](station)
    triangles = sum(part.link(key) for key, part in station.parts.items())
    if not 0 < triangles <= 6000:
        raise ValueError(f'{name}: {triangles} triangles (maximum 6000)')
    DEST.mkdir(parents=True, exist_ok=True)
    path = DEST / (name + '.glb')
    bpy.ops.export_scene.gltf(filepath=str(path), export_format='GLB', export_yup=True,
                              export_animations=False, export_texcoords=False, export_normals=True)
    print(f'{name}: {len(station.parts)} parts, {triangles} triangles, {path.stat().st_size} bytes')
    return path


def preview(path, out):
    # Read back the delivered asset, not the in-memory authoring scene.
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.gltf(filepath=str(path))
    scene = bpy.context.scene
    points = [o.matrix_world @ v.co for o in scene.objects if o.type == 'MESH' for v in o.data.vertices]
    lo, hi = (Vector(f(s) for s in zip(*points)) for f in (min, max))
    focus = (lo + hi) / 2
    scale = max(hi - lo)
    bpy.ops.mesh.primitive_plane_add(size=scale * 12)
    scene.world = bpy.data.worlds.new('Studio')
    scene.world.use_nodes = True
    scene.world.node_tree.nodes['Background'].inputs[0].default_value = (.6, .65, .7, 1)
    for xyz, power in [((-2, -3, 4), 280), ((2, 2, 3), 210)]:
        bpy.ops.object.light_add(type='AREA', location=Vector(xyz) * scale)
        obj = bpy.context.object
        obj.rotation_euler = (focus - obj.location).to_track_quat('-Z', 'Y').to_euler()
        obj.data.size, obj.data.energy = scale * 3, power * scale ** 2
    bpy.ops.object.camera_add()
    scene.camera = camera = bpy.context.object
    camera.data.type = 'ORTHO'
    scene.render.engine = 'CYCLES'
    scene.cycles.device = 'CPU'
    scene.cycles.samples = 6
    scene.cycles.max_bounces = 3
    scene.cycles.use_denoising = False
    scene.render.resolution_x = scene.render.resolution_y = 512
    scene.render.resolution_percentage = 100
    out.mkdir(parents=True, exist_ok=True)
    for side, xyz in [('front', (3, -4, 2)), ('back', (-4, 3, 1.5))]:
        camera.location = focus + Vector(xyz) * scale
        camera.rotation_euler = (focus - camera.location).to_track_quat('-Z', 'Y').to_euler()
        inverse = camera.rotation_euler.to_matrix().transposed()
        extent = max(max(abs(q.x), abs(q.y)) for q in (inverse @ (p - focus) for p in points))
        camera.data.ortho_scale = 2.22 * extent
        scene.render.filepath = str(out / f'{path.stem}-{side}.png')
        bpy.ops.render.render(write_still=True)


if __name__ == '__main__':
    parser = argparse.ArgumentParser()
    parser.add_argument('models', nargs='+', choices=sorted(f.stem for f in (HERE / 'models').glob('*.py')))
    parser.add_argument('--preview', type=Path)
    args = parser.parse_args(sys.argv[sys.argv.index('--') + 1:])
    for model in args.models:
        glb = export(model)
        if args.preview:
            preview(glb, args.preview.resolve())
