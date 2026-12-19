"""Mill one stock family for the shared asset pipeline."""
import bpy,math,json,sys
from pathlib import Path
from io_scene_gltf2 import get_version_string
recipe,root=map(Path,sys.argv[-2:])
data=json.loads(recipe.read_text())
era=int(data['model'][-1])
colour=data['variants'][0]['tint']['wood']
(root/'exporter.txt').write_text(get_version_string())
def arc(x,y,r,start,end,n):
    def point(i):
        a = math.radians(start+(end-start)*i/n)
        return (x+r*math.cos(a), y+r*math.sin(a))
    return [point(i) for i in range(n+1)]

# Section coordinates are width, projection in mm. The long axis is X.
def sections(i,n):
    b,d,c,e,h,f = [(184,19,89,19,100,10),(70,12,57,12,38,4),
                   (89,14,64,14,76,0),(114,12,70,12,50,5)][i]
    def edge(w,z):
        if i==0:
            if w==b:
                return [(152,19),(152,15),(168,15),(168,11)]+arc(172,11,4,180,0,n)+arc(180,11,4,180,0,n)
            return [(83,19),(83,16)]+arc(86,16,3,180,0,n)
        if i==2:
            return [(w-8,z),(w-8,z-4),(w-4,z-4),(w-4,z-8),(w,z-8)]
        r = 6 if i==1 else 1
        return arc(w-r,z-r,r,90,0,n)
    curve = arc(h-f,h-f,h-2*f,180,270,n)
    if i==2:
        curve = arc(38,76,38,180,270,n)+arc(38,0,38,90,0,n)
    if i==3:
        curve = [(5,45),(45,5)]
    def clean(points):
        result=[]
        for xy in points:
            p=tuple(round(v,6) for v in xy)
            if not result or result[-1]!=p: result.append(p)
        return result
    return {'stock':[(0,0),(0,100),(100,100),(100,0)],
            'base':clean([(0,0),(0,d)]+edge(b,d)+[(b,0)]),
            'casing':clean([(0,0),(0,e)]+edge(c,e)+[(c,0)]),
            'crown':clean([(0,0),(0,h),(f,h)]+curve+[(h,f),(h,0)])}

for level,n in enumerate([10,5,2]):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    mat=bpy.data.materials.new('wood')
    mat.use_nodes=True
    mat.node_tree.nodes.get("Principled BSDF").inputs["Base Color"].default_value=tuple((v/255)**2.2 for v in bytes.fromhex(colour[1:]))+(1,)
    for k,(name,ring) in enumerate(sections(era,n).items()):
        length=1000
        count=len(ring)
        vertices=[(x/1000,-z/1000,(y+k*220)/1000) for x in [0,length] for y,z in ring]
        faces=[list(range(count)),list(reversed(range(count,count*2)))]
        for j in range(count):
            q=(j+1)%count
            faces.append((j,j+count,q+count,q))
        mesh=bpy.data.meshes.new(name)
        mesh.from_pydata(vertices,[],faces)
        assert not mesh.validate()
        mesh.materials.append(mat)
        obj=bpy.data.objects.new(f'part__{name}__wood__l{level}',mesh)
        obj['ring']=json.dumps(ring)
        obj['ends']='0,1000'
        bpy.context.collection.objects.link(obj)
    bpy.context.collection.objects.link(bpy.data.objects.new('socket__datum',None))
    file=root/f'cut-l{level}.glb'
    bpy.ops.export_scene.gltf(filepath=str(file.absolute()),export_format='GLB',export_extras=True,export_yup=True)
