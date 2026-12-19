"""blender -b -t 4 --factory-startup --python-exit-code 1 -P tools/things/canada-geese/adult.py"""
import bpy
from math import pi, sin, cos
from pathlib import Path
from mathutils import Vector

bpy.ops.wm.read_factory_settings(use_empty=True)
root = Path(__file__).resolve().parents[3]
out = root / 'public/assets/things/canada-geese/adult.glb'
out.parent.mkdir(exist_ok=True, parents=True)
bpy.ops.object.armature_add()
rig = bpy.context.object
rig.name = 'Adult'
bpy.ops.object.mode_set(mode='EDIT')
bones = rig.data.edit_bones
bones.remove(bones[0])

def joint(name, p, q, parent=None):
    b = bones.new(name)
    b.head, b.tail = p, q
    if parent:
        b.parent = bones[parent]

joint('Breast', (0,0,.3), (.22,0,.41))
joint('Tail', (-.24,0,.31), (-.49,0,.3), 'Breast')
joint('Neck', (.235,0,.4), (.216,0,.59), 'Breast')
joint('Throat', (.216,0,.59), (.29,0,.735), 'Neck')
joint('Head', (.29,0,.735), (.425,0,.763), 'Throat')
joint('Bill', (.425,0,.763), (.49,0,.738), 'Head')
for side, s in [('L',1), ('R',-1)]:
    joint('Wing'+side,(.2,.13*s,.4),(-.1,.16*s,.38),'Breast')
    joint('Wrist'+side,(-.1,.16*s,.38),(-.45,.07*s,.32),'Wing'+side)
    joint('Leg'+side,(0,.07*s,.25),(-.04,.07*s,.115),'Breast')
    joint('Shank'+side,(-.04,.07*s,.115),(-.025,.07*s,.015),'Leg'+side)
    joint('Foot'+side,(-.025,.07*s,.015),(.075,.07*s,.005),'Shank'+side)
bpy.ops.object.mode_set(mode='OBJECT')
mat = bpy.data.materials.new('Plumage')
mat.use_nodes = True
shader = mat.node_tree.nodes.get('Principled BSDF')
shader.inputs['Roughness'].default_value = .78
color = mat.node_tree.nodes.new('ShaderNodeVertexColor')
color.layer_name = 'Colour'
mat.node_tree.links.new(color.outputs[0], shader.inputs['Base Color'])
black, ivory, brown, edge = '191a1c','eee9da','695747','a79377'

def face(ids, tint, surface=0):
    faces.append(ids)
    paint.append((tint,surface))

def point(p, bone):
    weights.append(bone)
    verts.append(p)
    return len(verts)-1

# Elliptical sections, from tail to breast or from sole to crown.
def loft(rows, n, tint, upright=False, surface=0, contours=None):
    prev = []
    for i,(x,y,z,a,b,bone) in enumerate(rows):
        ring = []
        for j in range(n):
            angle = 2*pi*j/n
            if contours and i in contours:
                # Align rows with the ivory boundary on both cheeks.
                front,back = contours[i]
                t = min(j,n-j)*12/n
                angle = front*t/2 if t<=2 else front+(back-front)*(t-2)/2 if t<=4 else back+(pi-back)*(t-4)/2
                if j>n/2: angle = -angle
            u,v = a*cos(angle), b*sin(angle)
            ring.append(point((x+u,y+v,z) if upright else (x,y+u,z+v),bone))
        if prev:
            for j in range(n):
                k = (j+1)%n
                face([prev[j],prev[k],ring[k],ring[j]],tint(i,cos((2*j+1)*pi/n),sin((2*j+1)*pi/n)) if callable(tint) else tint,surface)
        else:
            face(ring[::-1], tint if isinstance(tint,str) else tint(0,0,0),surface)
        prev = ring
    face(prev,tint if isinstance(tint,str) else tint(len(rows),0,0),surface)

def build(level):
    near = level == 0
    global body_start, body_end
    body_start = body_end = 0
    if level == 3:
        # Closed, tapered breast and neck with a pointed bill and tail.
        loft([(-.49,0,.31,.01,.01,'Tail'),(0,0,.31,.195,.18,'Breast'),(.32,0,.36,.06,.07,'Breast')],3,'917961')
        loft([(.22,0,.37,.08,.07,'Neck'),(.29,0,.79,.08,.075,'Throat'),(.49,0,.77,.01,.01,'Head')],3,black,True)
        return
    far = level == 2
    body = [(-.412,.298,.024,.016),(-.34,.29,.091,.064),(-.24,.294,.145,.112),(-.13,.305,.176,.146),(0,.319,.195,.167),(.105,.322,.185,.162),(.196,.332,.157,.14),(.27,.349,.117,.112),(.317,.36,.072,.073),(.337,.364,.023,.028)]
    body_start = len(verts)
    loft([(x,0,z,a,b,'Breast') for i,(x,z,a,b) in enumerate(body) if not far or i in (0,2,4,7,9)], [24,12,6][level],brown)
    body_end = len(verts)
    loft([(-.49,0,.30,.066,.005,'Tail'),(-.29,0,.323,.115,.03,'Tail')], [12,8,4][level],black)
    neck = [(.236,.397,.083,.081),(.242,.467,.065,.066),(.232,.522,.053,.057),(.214,.59,.045,.048),(.219,.648,.043,.044),(.242,.691,.047,.045),(.272,.718,.054,.049),(.318,.729,.087,.054),(.338,.745,.094,.062),(.34,.766,.093,.066),(.338,.791,.082,.063),(.333,.813,.065,.052),(.329,.83,.044,.035),(.328,.84,.016,.014)]
    def cheek(i,u,v):
        if 7<=i<=8 and u>-.5 or 9<=i<=11 and -.5<u<.5:
            return ivory
        return black
    contour = {6:(.6,1.27),7:(.4,1.75),8:(.92,1.98),9:(1.24,2.04),10:(1.49,2.06),11:(1.73,2.04)}
    loft([(x,0,z,a,b,'Neck' if i<3 else 'Throat' if i<7 else 'Head') for i,(x,z,a,b) in enumerate(neck) if not far or i in (0,3,6,9,13)], [36,12,5][level],cheek,True,contours=None if far else contour)
    loft([(x,0,z,a,b,'Bill') for x,z,a,b in [(.414,.767,.027,.024),(.451,.754,.024,.016),(.48,.745,.021,.011),(.49,.743,.014,.007)] if not far or x in (.414,.49)], [12,6,3][level],black,False,1)
    for side,s in [('L',1),('R',-1)]:
        wing,wrist = 'Wing'+side,'Wrist'+side
        if not far:
            loft([(x,s*.055,.794,a,a,'Head') for x,a in [(.367,.004),(.376,.011),(.385,.004)]],[10,5][level],'090807',False,2)
        if near:
            loft([(.375,s*.065,.798,.001,.001,'Head'),(.378,s*.065,.798,.002,.002,'Head')],6,'c5c1af',False,2)
            loft([(.45,s*.020,.764,.002,.002,'Bill'),(.461,s*.020,.76,.001,.001,'Bill')],5,'070706',False,1)
        profile = [(-.45,.05,.313,.012,.006),(-.32,.108,.337,.036,.031),(-.19,.14,.37,.047,.068),(-.06,.15,.398,.05,.084),(.064,.151,.403,.045,.074),(.154,.136,.406,.032,.05),(.2,.127,.403,.012,.013)]
        loft([(x,s*y,z,a,b,wrist if x<-.1 else wing) for i,(x,y,z,a,b) in enumerate(profile) if not far or i in (0,3,6)],[16,8,4][level],lambda i,u,v:black if i<2 else brown)
        if near:
            # Three overlapping rows of rounded coverts, with paler trailing rims.
            for r in range(3):
                for j in range(8-r):
                    x = .12-j*.044-r*.017
                    y = .198-.57*(x+.008)**2-.011*(r-1)**2
                    z = .366+.043*r-.49*(x-.04)**2
                    bone = wrist if x<-.1 else wing
                    loft([(x+dx,s*(y+dy),z+dx*.28,a,b,bone) for dx,dy,a,b in [(-.066,-.007,.003,.006),(-.059,-.003,.007,.018),(-.03,.001,.009,.026),(.026,-.006,.007,.022)]],6,lambda i,u,v:edge if i<=1 else ['604f43',brown,'73604e'][(r+j)%3])
            for j in range(4):
                loft([(-.45+j*.016,s*(.056+j*.018),.305+j*.009,.008,.004,wrist),(-.31,s*(.107+j*.012),.33+j*.012,.022,.011,wrist),(-.17,s*.15,.363+j*.013,.025,.014,wrist)],6,'292527' if j%2 else black)
        foot = 'Foot'+side
        y = s*.07
        if near:
            loft([(-.034,y,.139,.019,.019,'Leg'+side),(-.025,y,.157,.034,.034,'Leg'+side),(0,y,.209,.046,.047,'Leg'+side)],10,'9b856e',True)
        loft([(x,y,z,a,a,bone) for x,z,a,bone in [(-.025,.009,.014,foot),(-.04,.115,.017,'Shank'+side),(-.024,.154,.026,'Leg'+side),(0,.215,.037,'Leg'+side)] if not far or z in (.009,.215)], [10,6,3][level],black,True)
        if far: continue
        outline = [(-.035,0),(.053,-.043),(.05,-.021),(.075,0),(.05,.021),(.053,.043)]
        sole = [point((x,y+dy,0),foot) for x,dy in outline]
        ankle = point((-.02,y,.022),foot)
        for i in range(6):
            face([sole[i-1],sole[i],ankle],black)
            if i>=2: face([sole[0],sole[i],sole[i-1]],black)
        if near:
            for dx,dy in outline[1::2]:
                loft([(-.022,y,.01,.008,.009,foot),(dx,y+dy,.004,.004,.004,foot)],6,black)

for level,limit in enumerate([5000,1200,180,32]):
    verts,faces,paint,weights = [],[],[],[]
    build(level)
    count = sum(len(f)-2 for f in faces)
    print(level,count,flush=True)
    assert count <= limit
    mesh = bpy.data.meshes.new('Adult'+str(level))
    mesh.from_pydata(verts,[],faces)
    mesh.materials.append(mat)
    obj = bpy.data.objects.new(mesh.name,mesh)
    bpy.context.collection.objects.link(obj)
    obj.parent = rig
    obj.modifiers.new('Skin','ARMATURE').object = rig
    for name in sorted(set(weights)):
        obj.vertex_groups.new(name=name).add([i for i,b in enumerate(weights) if b==name],1,'REPLACE')
    colors = mesh.color_attributes.new(name='Colour',type='BYTE_COLOR',domain='CORNER')
    uv = mesh.uv_layers.new()
    for poly,(tint,surface) in zip(mesh.polygons,paint):
        poly.use_smooth = True
        for k in poly.loop_indices:
            x,y,z = verts[mesh.loops[k].vertex_index]
            rgb = [v/255 for v in bytes.fromhex(tint)]
            if body_start <= mesh.loops[k].vertex_index < body_end:
                # Interpolate the buff flanks into the cream vent and breast.
                def blend(first, second, amount):
                    t = min(1,max(0,amount))
                    return [a*(1-t)+b*t for a,b in zip(first,second)]
                rgb = blend((.56,.455,.37),(.885,.815,.71),(x+.16)*2.1)
                rgb = blend(rgb,(.93,.91,.855),max((-.14-x)*9,(.255-z)*9))
                rgb = blend(rgb,(.41,.34,.28),min((z-.33)*10,(.2-x)*8))
            colors.data[k].color_srgb = rgb+[1]
            uv.data[k].uv = (.5+.96*x, .01+.82*z+.12*y if not surface else .87+.05*surface)
bpy.ops.export_scene.gltf(filepath=str(out),export_format='GLB',export_animations=False,export_all_influences=False)
