"""Rebuild static legacy models from editable Blender-space mesh snapshots.

Each object has local TRS (metres, Z up, quaternion WXYZ) and a named parent.
Faces are triangle vertex indices followed by the material slot. UVs and split
normals are per corner. No published model is read during the build.
"""
import gzip
import json
from pathlib import Path
import bpy

source = Path(__file__).resolve().parent / 'scenes'
public = Path.cwd() / 'public'


def material(name, values):
    mat = bpy.data.materials.new(name)
    mat.use_nodes = True
    nodes = mat.node_tree.nodes
    shader = nodes['Principled BSDF']
    for key, value in values.items():
        shader.inputs[key].default_value = value
    if values.get('Alpha', 1) < 1:
        mat.surface_render_method = 'BLENDED'
    if name == 'Weathered honey oak':
        data = (source / 'oak.jpg').read_bytes()
        image = bpy.data.images.new('oak', width=1, height=1)
        image.filepath_raw = '//oak.jpg'
        image.source = 'FILE'
        image.pack(data=data, data_len=len(data))
        texture = nodes.new('ShaderNodeTexImage')
        texture.image = image
        mat.node_tree.links.new(texture.outputs['Color'], shader.inputs['Base Color'])
    return mat


def geometry(row, materials):
    mesh = bpy.data.meshes.new(row['mesh'])
    mesh.from_pydata(row['vertices'], [], [f[:3] for f in row['faces']], shade_flat=False)
    for key in row['materials']:
        mesh.materials.append(materials[key])
    for poly, face in zip(mesh.polygons, row['faces'], strict=True):
        poly.material_index = face[3]
    if 'uv' in row:
        layer = mesh.uv_layers.new()
        for dst, uv in zip(layer.data, row['uv'], strict=True):
            dst.uv = uv
    if 'colors' in row:
        colors = mesh.color_attributes.new('Color', 'FLOAT_COLOR', row['domain'])
        for dst, color in zip(colors.data, row['colors'], strict=True):
            dst.color = color
    mesh.normals_split_custom_set(row['normals'])
    mesh.update()
    return mesh


for name in ('bench', 'cycles', 'exchange', 'practice', 'trail', 'watcard'):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    with gzip.open(source / (name + '.json.gz'), 'rt') as file:
        scene = json.load(file)
    materials = {key: material(key, values) for key, values in scene['materials'].items()}
    objects = {}
    for key, row in scene['objects'].items():
        data = geometry(row, materials) if 'mesh' in row else None
        obj = objects[key] = bpy.data.objects.new(key, data)
        bpy.context.collection.objects.link(obj)
        obj.location = row['position']
        obj.rotation_mode = 'QUATERNION'
        obj.rotation_quaternion = row['rotation']
        obj.scale = row['scale']
    for key, row in scene['objects'].items():
        if row['parent']:
            objects[key].parent = objects[row['parent']]
    dest = public if name == 'cycles' else public / 'assets'
    bpy.ops.export_scene.gltf(
        filepath=str(dest / (name + '.glb')), export_format='GLB',
        export_animations=False, export_yup=True, export_vertex_color='ACTIVE',
        export_active_vertex_color_when_no_material=True,
        export_materials='NONE' if name == 'trail' else 'EXPORT')
