"""blender -b -t 4 --factory-startup --python tools/things/melee-punching/hands.py"""
import bpy, json, struct
from pathlib import Path
from mathutils import Vector
raw = Path('public/assets/student.glb').read_bytes()
end = 20 + struct.unpack_from('<I',raw,12)[0]
g = json.loads(raw[20:end])
buf = bytearray(raw[end+8:])
def read(i,fmt):
    a=g['accessors'][i]
    offset=g['bufferViews'][a['bufferView']].get('byteOffset',0)
    return [v for v in struct.iter_unpack(fmt,buf[offset:offset+a['count']*struct.calcsize(fmt)])]
positions=read(1,'<fff')
joints=read(4,'4B')
indices=[i for i, in read(6,'<H')]
mesh=bpy.data.meshes.new('Student')
mesh.from_pydata(positions,[],list(zip(*[iter(indices)]*3)))
student=bpy.data.objects.new('Student',mesh)
bpy.context.collection.objects.link(student)
student.shape_key_add(name='Basis')
out=bytearray()
doc=dict(asset=dict(version="2.0"),buffers=[],bufferViews=[],accessors=[],meshes=[],nodes=[],scenes=[dict(nodes=[0,1])],scene=0)
def data(values,fmt="fff"):
    n=len(doc["accessors"])
    b=b"".join(struct.pack("<"+fmt,*v) for v in values)
    doc["bufferViews"].append(dict(buffer=0,byteOffset=len(out),byteLength=len(b)))
    out.extend(b)
    a=dict(bufferView=n,count=len(values),type="SCALAR" if fmt=="H" else "VEC3",componentType=5123 if fmt=="H" else 5126)
    if fmt!="H":a.update(min=list(map(min,zip(*values))),max=list(map(max,zip(*values))))
    doc["accessors"].append(a)
    return n

for side,sign in [('L',-1),('R',1)]:
    joint=g['skins'][0]['joints'].index(next(i for i,n in enumerate(g['nodes']) if n['name']=='Hand'+side))
    ids=[i for i,j in enumerate(joints) if j[0]==joint]
    key=student.shape_key_add(name='Fist'+side)
    # Each digit consists of two capped tubes from models.py. Rotate each
    # around its own base, keeping the shared knuckle at the same point.
    for j in range(5):
        z=-.088+j*.023
        l=[.069,.083,.08,.066,0][j]
        if j==4:
            start=[(.248,.844,-.068),(.238,.80,-.109),(.23,.768,-.117)]
            finish=[start[0],(.216,.8,-.092),(.205,.786,-.061)]
        else:
            start=[(.262,.791,z),(.261,.788-l*.6,z-.005),(.243,.788-l,z)]
            finish=[(.274,.779,z),(.232,.761,z-.003),(.223,.8,z)]
        a,b=[[Vector((x*sign,y,z)) for x,y,z in points] for points in (start,finish)]
        for k in range(2):
            d=a[k+1]-a[k]
            r=d.rotation_difference(b[k+1]-b[k])
            first=72+j*64+k*32
            for i in ids[first:first+32]:
                p=Vector(positions[i])-a[k]
                t=p.dot(d)/d.length_squared
                key.data[i].co=b[k].lerp(b[k+1],t)+r@(p-t*d)
    normals=key.normals_vertex_get()
    pos=[positions[i] for i in ids]
    delta=[key.data[i].co-Vector(positions[i]) for i in ids]
    dn=[Vector(normals[i*3:i*3+3])-mesh.vertices[i].normal for i in ids]
    attrs=dict(POSITION=data(pos),NORMAL=data([mesh.vertices[i].normal for i in ids]),_INDEX=data([(i,) for i in ids],"H"))
    target=dict(POSITION=data(delta),NORMAL=data(dn))
    doc['meshes'].append(dict(name=key.name,primitives=[dict(mode=0,attributes=attrs,targets=[target])],
        extras=dict(leading=[i for i in ids if key.data[i].co.y<.778])))
    doc['nodes'].append(dict(mesh=len(doc['nodes'])))
doc['buffers']=[dict(byteLength=len(out))]
h=2166136261
for i in indices:h=((h^i)*16777619)&0xffffffff
doc['extras']=dict(indexHash=h)
header=json.dumps(doc,separators=(',',':')).encode()
header+=b' '*(-len(header)%4)
Path('public/assets/things/melee-punching/fists.glb').write_bytes(struct.pack('<4sIII4s',b'glTF',2,28+len(header)+len(out),len(header),b'JSON')+header+struct.pack('<I4s',len(out),b'BIN\0')+out)
