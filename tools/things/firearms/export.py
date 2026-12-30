"""Blender 5.3 foreground shells. Attribute _piece preserves low-level part ownership."""
import bpy
import bmesh
import json
import runpy
import sys
from pathlib import Path
from io_scene_gltf2 import get_version_string

recipe,stage=map(Path,sys.argv[sys.argv.index('--')+1:])
data=json.loads(recipe.read_text())
art=runpy.run_path(str(recipe.parent.parent/'studio.py'))
(stage/'exporter.txt').write_text(get_version_string())
for level,name in enumerate(data['variants'][0]['outputs']):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    scene=bpy.context.scene
    scene.unit_settings.system='METRIC'
    material=bpy.data.materials.new('finish')
    material.diffuse_color=(1,1,1,1)
    parts,sockets,pieces,xyz=art['design'](data['model'],level)
    ids=[p['id'] for p in data['parts']]
    for socket in sockets:
        obj=bpy.data.objects.new('socket__'+socket['id'],None)
        scene.collection.objects.link(obj)
        x,y,z=socket['center']
        obj.location=(x,-z,y)
    for i,part in enumerate(ids):
        verts,faces,colours,tags=[],[],[],[]
        for owner,colour,outline,width,offset in pieces:
            if (0 if level else ids.index(owner))!=i:
                continue
            n=len(outline)
            j=len(verts)
            rgb=bytes.fromhex(art['COLOURS'][colour])
            for side in (-1,1):
                for a,b in outline:
                    x,y,z=xyz(a,b,offset+side*width/2)
                    verts.append((x,-z,y))
                    colours.append([((v/255+.055)/1.055)**2.4 for v in rgb]+[1])
                    tags.append(ids.index(owner))
            faces.extend([list(range(j,j+n)),list(range(j+n,j+2*n))])
            for k in range(n):
                u,v=j+k,j+(k+1)%n
                faces.append((u,v,v+n,u+n))
        mesh=None
        if verts:
            mesh=bpy.data.meshes.new(part)
            mesh.from_pydata(verts,[],faces)
            bm=bmesh.new()
            bm.from_mesh(mesh)
            bmesh.ops.recalc_face_normals(bm,faces=list(bm.faces))
            bm.to_mesh(mesh)
            bm.free()
            col=mesh.color_attributes.new(name='Color',type='FLOAT_COLOR',domain='POINT')
            for row,value in zip(col.data,colours):
                row.color=value
            attr=mesh.attributes.new('_piece','FLOAT','POINT')
            for row,value in zip(attr.data,tags):
                row.value=value
            mesh.materials.append(material)
        obj=bpy.data.objects.new(f'part__{part}__finish__l{level}',mesh)
        scene.collection.objects.link(obj)
    bpy.ops.export_scene.gltf(filepath=str(stage/name),export_format='GLB',export_yup=True,
        export_animations=False,export_attributes=True,export_vertex_color='ACTIVE',export_all_vertex_colors=True)
