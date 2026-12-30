"""Porter training stand and unbranded fittings. Dimensions in millimetres."""
import bpy, json, math, pathlib, sys
from io_scene_gltf2 import get_version_string
recipe, out = map(pathlib.Path,sys.argv[sys.argv.index('--')+1:])
data=json.loads(recipe.read_text())
model=data['model']
bpy.ops.wm.read_factory_settings(use_empty=True)
scene=bpy.context.scene
scene.unit_settings.system='METRIC'
(out/'exporter.txt').write_text(get_version_string())
red='b92121'
ivory='ece9df'
dark='383b40'
steel='93979c'
black='161a1c'
def linear(hexcode):
    return tuple(((int(hexcode[i:i+2],16)/255+.055)/1.055)**2.4 for i in (0,2,4))+(1,)
def vertex(x,y,z):
    return (x/1000,-z/1000,y/1000)
def shell(points,faces,c):
    n=len(vertices)
    vertices.extend(vertex(*p) for p in points)
    colours.extend([linear(c)]*len(points))
    polygons.extend([tuple(n+i for i in face) for face in faces])
def box(x,y,z,w,h,d,c):
    shell([(x+a*w/2,y+b*h/2,z+t*d/2) for t in (-1,1) for a,b in [(-1,-1),(1,-1),(1,1),(-1,1)]],
          [(3,2,1,0),(4,5,6,7),(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7)],c)
def lathe(x,y,rings,c,n=24):
    pts=[(x+r*math.cos(i*math.tau/n),y+r*math.sin(i*math.tau/n),z) for z,r in rings for i in range(n)]
    faces=[tuple(reversed(range(n))),tuple(range(len(pts)-n,len(pts)))]
    for j in range(len(rings)-1):
        for i in range(n):
            a,b=j*n+i,j*n+(i+1)%n
            faces.append((a,b,b+n,a+n))
    shell(pts,faces,c)
def draw(part):
    if model=='stand':
        box(0,1249,0,64,2482,48,dark)
        box(0,4,0,900,8,500,dark)
        box(0,1150,32,165,226,16,steel)
        box(0,2300,32,900,211,16,steel)
        box(0,2466,131,148,12,210,steel)
    elif model in ('single','double'):
        if part=='housing':
            box(0,0,14,95,145,28,red)
            box(0,0,30,89,140,4,'941c1b')
            box(0,-15,33,76,86,2,black)
            for x in [-38,38]:
                lathe(x,62,[(32,3),(34,2)],steel,8)
            if model=='double':
                box(0,48,33,16,15,2,ivory)
                for i in range(4):
                    box(-6+i*4,58,33,2.9,6+i%3*2,2,ivory)
                box(0,34,33,4,11,2,ivory)
                for i in range(4):
                    box(0,28-i*2,33,17-4*i,1.8,2,ivory)
            else:
                font={'F':'111100110100100','I':'111010010010111','R':'110101110101101','E':'111100110100111',
                      'P':'110101110100100','U':'101101101101111','L':'100100100100111'}
                for text,y in [('FIRE',57),('PULL',39)]:
                    for k,ch in enumerate(text):
                        for j,v in enumerate(font[ch]):
                            if v=='1':box(-13+k*8+1.8*(j%3),y-1.8*(j//3),33,1.75,1.75,2,ivory)
        elif part=='guard':
            box(0,2,47,49,15,16,ivory)
            for x in [-12,0,12]:box(x,2,56,2,9,2,dark)
        else:
            for x in [-30,30]:box(x,-6,44,9,43,14,red)
            box(0,-33,50,69,12,20,red)
            box(0,-33,59,49,3,2,ivory)
    elif model in ('bell','large'):
        r=76.2 if model=='bell' else 127
        if part=='housing':lathe(0,0,[(0,47),(20,47)],dark)
        else:
            lathe(0,0,[(19,r-3),(21,r),(32,r),(49,r*.94),(62,r*.72),(68,r*.41),(69,11)],red,32)
            lathe(0,0,[(69,9),(72,9),(75,6)],steel,12)
            box(0,0,74.9,8,2,.2,black)
    elif model in ('horn','strobe'):
        horn=model=='horn'
        w,h,d,y=(135,165,60,-43) if horn else (115,90,50,0)
        if part=='housing':
            box(0,0,12,w,h,24,red)
            box(0,y,27,105,61,6,ivory)
            if horn:
                for j in range(6):
                    for i in range(5):box((i-2)*20,1+j*12,25,16,5,2,black)
        else:
            box(0,y,(d+26)/2,94,47,d-34,'c2d1d8')
            for i in range(-5,6):box(i*8,y,d-2,3,45,4,'f7f6f0')
    else:
        if part=='housing':
            lathe(0,0,[(0,62.5),(11,62.5),(17,58),(20,54)],ivory,32)
            lathe(0,0,[(20,49),(35,49)],dark)
            lathe(0,0,[(35,53),(42,46),(45,24)],ivory,32)
            lathe(0,0,[(45,14),(48,12)],steel)
            for i in range(16):
                a=i*math.tau/16
                lathe(50*math.cos(a),50*math.sin(a),[(19,2),(36,2)],ivory,6)
        else:lathe(29,0,[(43,3),(46,3)],'54ba79',8)
for part in data['parts']:
    vertices,polygons,colours=[],[],[]
    name=part['id']
    draw(name)
    mesh=bpy.data.meshes.new(name)
    mesh.from_pydata(vertices,[],polygons)
    colour=mesh.color_attributes.new(name='Color',type='FLOAT_COLOR',domain='POINT')
    for row,c in zip(colour.data,colours):row.color=c
    mat=bpy.data.materials.new(name)
    mat.diffuse_color=(1,1,1,1)
    mat.roughness=.36
    mesh.materials.append(mat)
    obj=bpy.data.objects.new(name,mesh)
    scene.collection.objects.link(obj)
for socket in data['sockets']:
    obj=bpy.data.objects.new('socket__'+socket['id'],None)
    x,y,z=socket['center']
    obj.location=(x,-z,y)
    scene.collection.objects.link(obj)
for level,filename in enumerate(data['variants'][0]['outputs']):
    for obj in scene.objects:
        if obj.type=='MESH':obj.name=f'part__{obj.data.name}__{obj.data.name}__l{level}'
    bpy.ops.export_scene.gltf(filepath=str(out/filename),export_format='GLB',export_yup=True,
        export_animations=False,export_vertex_color='ACTIVE',export_normals=True)
