"""Profiles in mm. Back centre at origin, negative Blender Y faces the reader."""
import bpy
import bmesh
import json
import math
import sys
from pathlib import Path
from io_scene_gltf2 import get_version_string

recipe, out = map(Path, sys.argv[sys.argv.index('--') + 1:])
data = json.loads(recipe.read_text())
(out / 'exporter.txt').write_text(get_version_string())
paper = data['model'] == 'paper'
width, height, depth = [round(v * 1000, 3) for v in data['sources'][0]['dimensions']]
w, h = width / 2, height / 2


def polygon(ids, slot, front=False):
    faces.append(ids)
    surfaces.append((slot, front))


def loop(points, z):
    ids = []
    for x, y in points:
        ids.append(len(vertices))
        d = z(x, y) if callable(z) else z
        vertices.append((x / 1000, -d / 1000, y / 1000))
    return ids


def solid(profiles, slot):
    previous = None
    for points, z in profiles:
        ids = loop(points, z)
        if previous is None:
            polygon(ids[::-1], slot)
        else:
            for i in range(len(ids)):
                polygon((previous[i-1], previous[i], ids[i], ids[i-1]), slot)
        previous = ids
    polygon(ids, slot, slot == 'insert')


def bevel(inset, cut):
    x, y = w - inset, h - inset
    return [(x-cut,y), (-x+cut,y), (-x,y-cut), (-x,-y+cut),
            (-x+cut,-y), (x-cut,-y), (x,-y+cut), (x,y-cut)]


def board(level):
    d = depth - 5
    profiles = [(bevel(1,1.5),0), (bevel(0,2),1), (bevel(0,2),d-1), (bevel(1,1.5),d)]
    if level == 0:
        profiles += [(bevel(8,1),d), (bevel(9,1),d-.5)]
    if level == 2:
        profiles = [(bevel(0,2),0)] + profiles[2:]
    solid(profiles, 'support')
    solid([(bevel(4,2),d), (bevel(4,2),depth-.5), (bevel(4.5,1.7),depth)], 'insert')
    if level < 2:
        for x in (-w+2.5,w-2.5):
            for y in (-h+14,h-14):
                def head(r):
                    return [(x+r*math.cos(i*math.pi/4), y+r*math.sin(i*math.pi/4)) for i in range(8)]
                solid([(head(1.1),d),(head(.95),d+.6)], 'fastener')


def sheet(level):
    # Cut parallel diagonal creases into a single closed skin. No duplicate
    # reverse print. The bottom right rises four mm off the bearing plane.
    cuts = [28,20,13,7,3] if level == 0 else [28,13]
    def curl(x, y):
        return 4 * max(0, 1 - (w-x+y+h)/28)**2
    perimeter = [(-w,h), (-w,-h)] + [(w-t,-h) for t in cuts] + [(w,-h)] + [(w,-h+t) for t in reversed(cuts)] + [(w,h)]
    bottom = loop(perimeter, curl)
    top = loop(perimeter, lambda x,y: curl(x,y)+.25)
    for i in range(len(top)):
        polygon([bottom[i-1],bottom[i],top[i],top[i-1]], 'insert')
    for layer in (bottom, top):
        # Each quad joins matching distances on the lower and right edges.
        regions = [[0,1,2,-2,-1]] + [[i,i+1,-i-1,-i] for i in range(2,len(cuts)+1)]
        regions.append([len(cuts)+1,len(cuts)+2,len(cuts)+3])
        for region in regions:
            polygon([layer[j] for j in region], 'insert', layer is top)
    # Tape runs over the upper edge, nine mm on either side of the fold.
    for x in (-w+38,w-38):
        section = [(h-9,.26),(h,.26),(h+1,.01),(h+9,.01),
                   (h+9,.09),(h+1,.09),(h,.34),(h-9,.34)]
        ends = []
        for u in (x-24,x+24):
            ids = []
            for y,z in section:
                ids.append(len(vertices))
                vertices.append((u/1000,-z/1000,y/1000))
            polygon(ids,'tape')
            ends.append(ids)
        for i in range(len(section)):
            a,b = ends
            polygon([a[i-1],a[i],b[i],b[i-1]],'tape')


for level, name in enumerate(data['variants'][0]['outputs']):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    scene = bpy.context.scene
    scene.unit_settings.system = 'METRIC'
    vertices, faces, surfaces = [], [], []
    if data['model'] == 'rail':
        # Two feet sit on the rectangular steel crossbar below the yellow
        # handrail. Stand clear of its curved surface, outside the stair.
        def bar(x, y, a, b, z, end):
            corners = [(x-a,y+b),(x-a,y-b),(x+a,y-b),(x+a,y+b)]
            solid([(corners,z),(corners,end)],'support')
        for x in [-400,400]:
            bar(x,-421,40,12,0,20)
            bar(x,-316,20,117,20,30)
        bar(0,73,610,360,30,39)
    elif data['model'] == 'shoe':
        foot = [(75,50),(75,-50),(115,-50),(115,50)]
        solid([(foot,0),(foot,5)],'support')
        solid([(bevel(0,2),5),(bevel(0,2),8),(bevel(1,1.5),9)],'support')
    else:
        (sheet if paper else board)(level)
    mesh = bpy.data.meshes.new('assembly')
    mesh.from_pydata(vertices, [], faces)
    root = data['parts'][0]['slots'][0]
    obj = bpy.data.objects.new(f'part__panel__{root}__l{level}', mesh)
    scene.collection.objects.link(obj)
    for slot in data['slots']:
        m = bpy.data.materials.new(slot['id'])
        m.use_nodes = True
        m.use_backface_culling = True
        tint = [((v/255+.055)/1.055)**2.4 for v in bytes.fromhex(slot['colour'][1:])] + [1]
        m.diffuse_color = tint
        bsdf = m.node_tree.nodes.get('Principled BSDF')
        bsdf.inputs['Base Color'].default_value = [1]*4 if level == 2 else tint
        bsdf.inputs['Roughness'].default_value = slot['roughness']
        if slot['id'] == 'tape':
            bsdf.inputs['Alpha'].default_value = .42
            m.surface_render_method = 'BLENDED'
        mesh.materials.append(m)
    uv = mesh.uv_layers.new(name='Face')
    if level == 2:
        colours = mesh.color_attributes.new(name='Finish',type='FLOAT_COLOR',domain='CORNER')
        mesh.color_attributes.active_color = colours
    for f, (slot, front) in zip(mesh.polygons,surfaces):
        actual = root if level == 2 or (level == 1 and slot == 'fastener') else slot
        f.material_index = mesh.materials.find(actual)
        for j in f.loop_indices:
            x,_,y = vertices[mesh.loops[j].vertex_index]
            uv.data[j].uv = (.5+1000*x/width,.5+1000*y/height) if front else (-1,-1)
            if level == 2:
                colours.data[j].color = mesh.materials[slot].diffuse_color
    bm = bmesh.new()
    bm.from_mesh(mesh)
    bmesh.ops.recalc_face_normals(bm,faces=list(bm.faces))
    bm.to_mesh(mesh)
    bm.free()
    mesh.update()
    scene.collection.objects.link(bpy.data.objects.new('socket__mount',None))
    bpy.ops.export_scene.gltf(filepath=str(out/name),export_format='GLB',export_yup=True,
        export_vertex_color='ACTIVE',export_animations=False,export_normals=True,export_tangents=False)
