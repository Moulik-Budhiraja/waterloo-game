"""Synthetic working contacts, parcels and surface samples. Run Blender from the repo root."""
import bpy
from pathlib import Path
from math import sin,cos,tau
bpy.ops.wm.read_factory_settings(use_empty=True)
def mesh(name,colour,verts,faces):
    data=bpy.data.meshes.new(name)
    data.from_pydata([(x,-z,y) for x,y,z in verts],[],faces)
    mat=bpy.data.materials.new(name)
    mat.diffuse_color=tuple((v/255)**2.2 for v in bytes.fromhex(colour))+(1,)
    data.materials.append(mat)
    obj=bpy.data.objects.new(name,data)
    bpy.context.collection.objects.link(obj)
def block(name,colour,w,h,d):
    mesh(name,colour,[(x*w/2,y*h,z*d/2) for y in [0,1] for x,z in [(-1,-1),(1,-1),(1,1),(-1,1)]],
        [(0,1,2,3),(7,6,5,4),(0,4,5,1),(1,5,6,2),(2,6,7,3),(3,7,4,0)])
block('workpiece','a16c43',.38,.22,.09)
block('parcel','9b8247',.45,.18,.54)
block('wall','a56d4b',2,.95,.08)
block('soil','744829',.05,.05,.05)
block('leaves','bd6423',.05,.05,.05)
block('snowbank','e5eef4',.05,.1,.05)
block('bed','986b49',.48,.04,.48)
for name,r,h,c in [('fastener',.014,.067,'a4b4be'),('wet',.1,.002,'563523')]:
    mesh(name,c,[(r*cos(i*tau/16),y,r*sin(i*tau/16)) for y in [0,h] for i in range(16)],
        [tuple(reversed(range(16,32)))]+[(i,i+16,16+(i+1)%16,(i+1)%16) for i in range(16)])
verts=[];faces=[]
for i in range(5):
    x=(i%3-1)*.014;z=((i*5)%7-3)*.006;k=len(verts)
    verts.extend([(x-.006,0,z),(x+.006,0,z),(x+.008,.09-i*.004,z+.01)])
    faces.append((k,k+1,k+2))
mesh('grass','739944',verts,faces)
bpy.ops.export_scene.gltf(filepath=str(Path('public/assets/things/tools-and-yard-equipment/work-fixture.glb').resolve()),export_format='GLB')
