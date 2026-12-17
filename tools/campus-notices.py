"""blender -b --factory-startup -P tools/campus-notices.py (Blender 5.3)."""
import bpy, blf, imbuf, numpy as np
from pathlib import Path
from math import sin, cos, pi
from random import Random

bpy.ops.wm.read_factory_settings(use_empty=True)
# Original, undated student prints. Work in top-down pixel coordinates.
W,H=1536,1792
buf=imbuf.new((W,H))
atlas=np.full((H,W,4),255,np.uint8)
fontdir=Path('/System/Library/Fonts/Supplemental')
bold,body=[blf.load(str(fontdir/f)) if (fontdir/f).exists() else 0
           for f in ('Arial Black.ttf','Arial Bold.ttf')]
def rgb(s): return list(bytes.fromhex(s))
def rect(x,y,w,h,col): atlas[Y+y:Y+y+h,X+x:X+x+w,:3]=rgb(col)
def disc(x,y,r,col):
    v,u=np.ogrid[-r:r+1,-r:r+1]
    atlas[Y+y-r:Y+y+r+1,X+x-r:X+x+r+1,:3][u*u+v*v<=r*r]=rgb(col)
labels=[]
def label(y,s,size,color,font=bold):
    labels.append((X+8,Y+y,s,size,color,font))
cream,ink,gold='fff3d9','152337','ffbe29'
prints=[
 ('NIGHT','SKIES','Columbia Lake','Bring binoculars','172444','daddff','fc8052'),
 ('BIKE','CO-OP','Bike Centre','Learn to fix a flat','e85734',cream,ink),
 ('PRINT','SWAP','Fine Arts • ECH','Bring a small edition','ffcecc','282055','d44229'),
 ('FIELD','NOTES','Laurel Creek','Sketch the shoreline','12594c','f2f3c2','f8ac44'),
 ('JAZZ','JAM','Waterloo musicians','All instruments welcome',gold,ink,'d84a31'),
 ('PLAY','CHESS','Student Life Centre','Drop in for a game',cream,ink,'3e709b'),
 ('FILM','CLUB','Campus cinema','Shorts & discussion','532759','ffd6aa','e77375'),
 ('GROW','LOCAL','Campus gardens','Seed exchange','dceba7','104848','fa7349'),
 ('MATH','CIRCLE','MC • Waterloo','Puzzles for everyone','ed7097',ink,cream),
 ('LAKE','LOOP','Columbia Lake','Run or walk together','124cc1',cream,'85dbc6'),
 ('POETRY','OPEN MIC','Student readings','Bring a poem','743229','ffd3ac','e89e37'),
 ('VINYL','SWAP','Waterloo sound','Records & tapes','82ddda',ink,'ef4a2b')]
for i,(a,b,c,d,bg,fg,accent) in enumerate(prints):
    X,Y=i%4*384,i//4*480
    rect(0,0,384,480,bg)
    label(36,'WATERLOO   /   CAMPUS',17,fg,body)
    rect(24,47,336,3,fg)
    label(119,a,84,fg);label(188,b,84,fg)
    if i in (0,3,9):
        disc(247,276,64,accent)
        for j in range(11):
            disc(47+j*13,222+(j*37)%70,2+j%3,fg)
        for j in range(13):
            rect(23+j*26,312-int(18*sin(j*.58)),27,53+int(18*sin(j*.58)),fg)
        for j in range(5): rect(58+j*25,329+j*6,119-j*11,3,bg)
    elif i==1:
        for x in (107,277):
            disc(x,298,68,fg);disc(x,298,54,bg);disc(x,298,12,accent)
        for j in range(90):
            for x,k in [(107,1),(277,-1),(192,-1)]:
                rect(x+int(k*j*.73)-5,294-j,12,12,accent)
        rect(166,205,54,11,accent);rect(107,292,85,12,accent)
    elif i in (4,6,11):
        for x in (115,261):
            disc(x,286,82,fg)
            for r in (70,62,54,46):
                disc(x,286,r,bg);disc(x,286,r-2,fg)
            disc(x,286,33,accent);disc(x,286,6,bg)
    elif i in (2,5,8):
        for u in range(8):
            for v in range(4):
                rect(32+40*u,208+40*v,40,40,fg if (u+v)%2 else accent)
                if (u+v+i)%5==0: disc(52+40*u,228+40*v,16,bg)
    else:
        for j in range(8):
            disc(192+int(57*cos(j*pi/4)),286+int(52*sin(j*pi/4)),30,fg)
        disc(192,286,39,accent)
    label(411,c,32,fg);label(450,d,24,fg,body)
# Cork, trim, pins and edge shadows share the same opaque atlas.
X,Y=0,1440
noise=np.random.default_rng(8).normal(0,14,(96,768,1))
atlas[Y:Y+96,:768,:3]=np.clip(noise+[164,112,70],0,255)
for j,col in enumerate([ink,cream,gold,'c64230','60412e','928675','353433','f3dbae']):
    rect(768+j*96,0,96,96,col)
for i,(title,sub) in enumerate([('LOST KEYS','Found near DC'),('STUDY PAIR','Meet at Porter'),
                                ('BOOK SWAP','Used course texts'),('RIDE SHARE','Waterloo to Toronto')]):
    X,Y=i*384,1536
    rect(0,0,384,256,[cream,'fff396','e5f2ed','ffddd2'][i])
    label(63,title,44,ink)
    label(112,sub,30,ink,body)
    rect(24,131,336,3,ink)
    label(165,'TAKE A REMINDER',18,ink,body)
    for j in range(8):
        rect(32+j*42,186,25,4,ink)
        rect(32+j*42,196,23,3,ink)
        rect(32+j*42,204,16,3,ink)
        rect(32+j*42,212,21,3,ink)
with buf.with_buffer(write=True) as mem: np.asarray(mem)[:]=atlas[::-1]
for x,y,s,size,color,f in labels:
    blf.size(f,size)
    while blf.dimensions(f,s)[0]>323:
        size-=1
        blf.size(f,size)
    blf.position(f,x+16,H-y,0)
    blf.color(f,*[v/255 for v in rgb(color)],1)
    with blf.bind_imbuf(f,buf): blf.draw_buffer(f,s)
image=bpy.data.images.new('Campus print stock',W,H,alpha=False)
with buf.with_buffer() as mem: image.pixels.foreach_set((np.asarray(mem).astype('f')/255).ravel())
image.pack()
mat=bpy.data.materials.new('Matte lithographs')
mat.use_nodes=True
tex=mat.node_tree.nodes.new('ShaderNodeTexImage')
tex.image=image
shader=mat.node_tree.nodes.get('Principled BSDF')
shader.inputs['Roughness'].default_value=.9
mat.node_tree.links.new(tex.outputs[0],shader.inputs[0])
def swatch(j): return (816+j*96,1488,0,0)
def face(points,region):
    x,y,w,h=region
    n=len(verts)
    verts.extend((u,-d,v) for u,v,d in points)
    faces.append(tuple(range(n,n+len(points))))
    uv.extend([((x+s*w)/W,1-(y+t*h)/H) for s,t in [(0,1),(1,1),(1,0),(0,0)][:len(points)]])
def panel(x,y,w,h,z,color):
    face([(x-w/2,y-h/2,z),(x+w/2,y-h/2,z),(x+w/2,y+h/2,z),(x-w/2,y+h/2,z)],color)
for variant in range(4):
    rng=Random(511+variant)
    verts,faces,uv=[],[],[]
    for j in range(4):
        for k in range(8):
            panel((j-1.5)*1.125,(k-3.5)*.16,1.125,.16,0,(4,1444,756,86))
    for s in (-1,1):
        panel(0,s*.627,4.5,.026,.002,swatch(6))
        panel(0,s*.632,4.5,.009,.003,swatch(5))
        panel(s*2.237,0,.026,1.228,.002,swatch(6))
    order=list(range(12))
    rng.shuffle(order)
    for row in range(2):
        for j,i in enumerate(order[row*6:(row+1)*6]):
            j=j*2+(row+variant)%2
            x=(j-5.5)*.343+rng.uniform(-.023,.023)
            y=(row-.5)*.523+rng.uniform(-.08,.08)
            a=rng.uniform(-.133,.133)
            w=rng.uniform(.324,.49)
            h=rng.uniform(.399,.485)
            # Stagger overlapping sheets. Pin heads stay clear of neighbouring edges.
            z=.002+row*.007+j%2*.0034
            def point(u,v,d=0):
                return x+u*cos(a)-v*sin(a),y+v*cos(a)+u*sin(a),z+d
            def sheet(dx,dy,d,region):
                face([point(u+dx,v+dy,d+curl) for u,v,curl in
                      [(-w/2,-h/2,.002),(w/2,-h/2,.0007),(w/2,h/2,0),(-w/2,h/2,0)]],region)
            sheet(.005,-.007,-.0008,swatch(4))
            sheet(0,0,0,(i%4*384+7,i//4*480+7,370,466))
            pin=rng.randrange(4)
            def rim(k,r,d): return point(-w*.17+r*cos(k*pi/4),h/2-(.119 if row==0 else .043)+r*sin(k*pi/4),d)
            for k in range(8):
                face([rim(k,.012,-.001),rim(k+1,.012,-.001),rim(k+1,.008,.011),rim(k,.008,.011)],swatch(pin))
                face([rim(k,.008,.011),rim(k+1,.008,.011),rim(0,0,.013)],swatch(1 if k==2 else pin))
    # Small overlapping handbills with individually cut, missing tabs.
    for j in range(4):
        i=(j+variant)%4
        x=(-4.5+j*3)*.365
        y=rng.uniform(-.055,.055)
        z=.017
        a=rng.uniform(-.14,.14)
        def scrap(l,r,b,t,region):
            face([point(l,b,.001-.01*b),point(r,b,.001-.01*b),point(r,t,.001-.01*t),point(l,t,.001-.01*t)],region)
        scrap(-.126,.126,-.038,.084,(384*i+4,1540,376,170))
        for k in range(8):
            if k==(i*3)%8: continue
            l=-.112+.028*k
            scrap(l,l+.026,-.087,-.038,(384*i+24+42*k,1710,40,72))
        z+=.0006
        scrap(-.031,.031,.066,.097,swatch(7))
    mesh=bpy.data.meshes.new('Prints')
    mesh.from_pydata(verts,[],faces)
    mesh.uv_layers.new().data.foreach_set('uv',np.array(uv,dtype='f').ravel())
    mesh.materials.append(mat)
    bpy.context.collection.objects.link(bpy.data.objects.new(f'Notices{variant}',mesh))
out=Path(__file__).resolve().parents[1]/'public/assets/campus-notices.glb'
bpy.ops.export_scene.gltf(filepath=str(out),export_format='GLB',export_image_format='AUTO')
