"""Blender -b -t 2 --factory-startup -P tools/things/patio-and-outdoor-furniture/storage.py
Remove pads before fitting. A sleeve has no underside across the feet.
"""
from pathlib import Path
from math import sin,cos,pi
import bpy,json
folder=Path(__file__).resolve().parents[3]/'public/assets/things/patio-and-outdoor-furniture'
for path in sorted(folder.glob('*-0/manifest.json')):
    name=path.parent.name[:-2]
    if name=='shell':continue
    w,h,d=json.loads(path.read_text())['data']['size']
    bpy.ops.wm.read_factory_settings(use_empty=True)
    def material(key,colour):
        m=bpy.data.materials.new(key)
        m.use_nodes=True
        s=m.node_tree.nodes.get('Principled BSDF').inputs
        s['Base Color'].default_value=(*colour,1)
        s['Roughness'].default_value=.89
        return m
    dark=material('cover',(.055,.069,.082))
    cloth=material('cloth',(.554,.485,.335))
    thread=material('thread',(.26,.236,.192))
    def sleeve(key,m,rings,closed=True):
        n=len(rings[0]);verts=[];faces=[]
        for j,ring in enumerate(rings):
            verts.extend((x*.001,-z*.001,y*.001) for x,y,z in ring)
            if j:
                for i in range(n):
                    a=(j-1)*n+i;b=(j-1)*n+(i+1)%n
                    faces.append((a,a+n,b+n,b))
        if closed:faces.append(tuple(range(len(verts)-1,len(verts)-1-n,-1)))
        mesh=bpy.data.meshes.new(key)
        mesh.from_pydata(verts,[],faces);mesh.materials.append(m)
        ob=bpy.data.objects.new(key,mesh);bpy.context.collection.objects.link(ob)
    def circle(y,r,pleat=0):
        return [((r+pleat*(i%2))*cos(i*pi/16),y,(r+pleat*(i%2))*sin(i*pi/16)) for i in range(32)]
    if name=='shade':
        sleeve('bundle',cloth,[circle(y,r,t) for y,r,t in [(1003,121,-40),(1230,99,-35),(1440,66,-14),(1710,87,-24),(2110,56,-22),(2390,16,-6)]])
        for y,r in [(1440,68),(2110,58)]:sleeve('tie',thread,[circle(y-17,r+3),circle(y+17,r+3)],False)
    else:
        def ring(y,p):
            if name=='tower':return circle(y,w/2+p,2)
            x=w/2+p;z=d/2+p
            points=[(-x,-z),(-x,z),(x,z),(x,-z)]
            if name=='wicker':points=[(-x,-z),(-x,z),(-275+p,z),(-275+p,p),(x,p),(x,-z)]
            return [(u+(2 if j%2 else 0),y,v) for j,(u,v) in enumerate(points)]
        sleeve('cover',dark,[ring(60,15),ring(95,10),ring(h-22,15),ring(h+15,12)])
        sleeve('hem',thread,[ring(68,16),ring(74,16)],False)
    bpy.ops.export_scene.gltf(filepath=str(folder/(name+'-stored.glb')),export_format='GLB')
