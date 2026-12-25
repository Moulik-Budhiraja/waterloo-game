"""blender -b -t 2 -P tools/things/storage-and-shelving-home/goods.py"""
import bpy, math
from pathlib import Path
bpy.ops.wm.read_factory_settings(use_empty=True)
palette=['214c62','cb653b','487769','ab3e4b','d4a645','54446c','657894','924d39']
materials={}
def paint(rgb):
    if rgb not in materials:
        m=materials[rgb]=bpy.data.materials.new(rgb)
        m.diffuse_color=[(int(rgb[i:i+2],16)/255)**2.2 for i in (0,2,4)]+[1]
    return materials[rgb]
def piece(pos,size,color,round=False):
    if round:bpy.ops.mesh.primitive_cylinder_add(vertices=24,radius=.5,depth=1,rotation=(math.pi/2,0,0))
    else:bpy.ops.mesh.primitive_cube_add(size=1)
    o=bpy.context.object
    o.location=(pos[0]/1000,-pos[2]/1000,pos[1]/1000)
    if round:bpy.ops.object.transform_apply(location=False,rotation=True,scale=False)
    o.dimensions=(size[0]/1000,size[2]/1000,size[1]/1000)
    o.data.materials.append(paint(color))
    parts.append(o)
def finish(name):
    bpy.ops.object.select_all(action='DESELECT')
    for o in parts:o.select_set(True)
    bpy.context.view_layer.objects.active=parts[0]
    bpy.ops.object.join()
    obj=bpy.context.object
    obj.name=name
    bpy.ops.object.transform_apply(location=True,rotation=True,scale=True)
    parts.clear()
parts=[]
for kind,w,h,d in [('media',190,15,135),('paperback',180,25,110),('hobby',220,80,160),('game',280,65,270),('keepsake',100,120,100),('book',25,180,110)]:
    for i,col in enumerate(palette[:4 if kind in ('game','keepsake') else 8]):
        edge='efe1bd' if i!=4 else '27374a'
        if kind=='book':
            piece((0,0,-1),(w-3,h-4,d-2),'e3d7bd')
            for s in [-1,1]:piece((s*(w/2-.75),0,-1),(1.5,h,d-2),col)
            piece((0,0,d/2-1.5),(w,h,1),col)
            for j in range(i%3+1):piece((0,55-j*7,d/2-.5),(w,3,1),edge)
            piece((0,-54+i*5,d/2-.5),(10,10+i*2,1),edge,i%2)
        elif kind=='keepsake':
            piece((0,-50,0),(100,20,100),'634331')
            piece((0,0,0),(12,80,12),'bf9946')
            piece((0,28,0),(64,64,30),col,i%2)
            piece((0,28,16),(22,22,2),edge,i<2)
        else:
            piece((0,-1,-.5),(w-2,h-2,d-1),'eadfc7' if kind=='paperback' else col)
            piece((0,h/2-1,-.5),(w,2,d-1),col)
            piece((0,0,d/2-1),(w,h,1),col)
            for j in range(1+i%3):piece((-w*.4+j*9,0,d/2-.25),(5,h*.85,.5),edge)
            piece((w*.22,0,d/2-.25),(h*.62,h*.62,.5),edge,i%2)
            if kind in ('game','hobby'):piece((0,0,d/2-.25),(18+i*9,h*.55,.5),palette[(i+4)%8],i>=2)
        finish(kind+str(i))
piece((0,50,0),(3,100,90),'484344')
finish('stop')
piece((0,-89,0),(200,12,200),'634331')
for x in (-55,55):piece((x,-39,-12),(12,88,18),'926a42')
piece((0,5,4),(180,180,10),'e4d4ac',True)
piece((0,5,10),(158,158,2),'37688a',True)
piece((0,5,12),(146,146,2),'faf1d6',True)
piece((0,5,14),(52,52,2),'37688a',True)
finish('saucer0')
out=Path('public/assets/things/storage-and-shelving-home/goods.glb').resolve()
bpy.ops.export_scene.gltf(filepath=str(out),export_format='GLB',export_yup=True)

# Blender's viewport diffuse tint can export as neutral grey on node materials.
# Use the original sRGB swatch for every PBR factor, independent of that default.
import json, struct
data=out.read_bytes()
end=20+struct.unpack_from('<I',data,12)[0]
doc=json.loads(data[20:end])
for material in doc['materials']:
    rgb=bytes.fromhex(material['name'])
    material['pbrMetallicRoughness']['baseColorFactor']=[
        c/3294.6 if c<=10 else ((c/255+.055)/1.055)**2.4 for c in rgb]+[1]
raw=json.dumps(doc,separators=(',',':')).encode()
raw+=b' '*(-len(raw)%4)
out.write_bytes(data[:8]+struct.pack('<II',20+len(raw)+len(data)-end,len(raw))+data[16:20]+raw+data[end:])
