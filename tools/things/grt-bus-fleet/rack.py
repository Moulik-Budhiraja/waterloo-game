"""blender -b -t 4 -P tools/things/grt-bus-fleet/rack.py -- /absolute/output.glb"""
import bpy, math, sys
from mathutils import Vector
bpy.ops.wm.read_factory_settings(use_empty=True)
black='191e24'
metal='979fa8'
gold='ffca2c'
# Local coordinates across, up, forward. All parts have their own hinge origin.
def start():
    global points, faces, colours
    points, faces, colours=[],[],[]
def tube(a,b,r=.02,c=black,n=10):
    a,b=Vector(a),Vector(b)
    axis=(b-a).normalized()
    x=axis.orthogonal().normalized()*r
    y=axis.cross(x)
    k=len(points)
    for tip in (a,b):
        for i in range(n):
            t=math.tau*i/n
            u,h,v=tip+x*math.cos(t)+y*math.sin(t)
            points.append((u,-v,h))
            colours.append([((int(c[j:j+2],16)/255+.055)/1.055)**2.4 for j in (0,2,4)]+[1])
    for i in range(n):
        a=k+i
        b=k+(i+1)%n
        faces.append((a,b,b+n,a+n))
    faces.extend([tuple(reversed(range(k,k+n))),tuple(range(k+n,k+2*n))])
def finish(name):
    m=bpy.data.meshes.new(name)
    m.from_pydata(points,[],faces)
    att=m.color_attributes.new(name='Color',type='FLOAT_COLOR',domain='POINT')
    for i,c in enumerate(colours): att.data[i].color=c
    bpy.context.collection.objects.link(bpy.data.objects.new(name,m))
start()
for z in [0,.145,.255,.535,.645,.76]:
    tube((-1.025,0,z),(1.025,0,z))
for x in [-1,-.83,-.29,.29,.83,1]:
    tube((x,0,0),(x,0,.76))
tube((-1.025,.035,.34),(-1.025,.035,.54),.028,gold)
for z in [.2,.59]:
    for x in [-.55,.55]:
        tube((x-.14,0,z),(x+.14,0,z),.018,metal)
finish('Tray')
start()
tube((0,0,0),(.65,0,0),.021)
tube((.65,0,0),(.65,0,.16),.023,gold)
tube((.65,0,.16),(.54,0,.16),.016)
finish('Hook')
start()
tube((0,0,0),(0,.065,0),.033,gold)
finish('Lamp')
start()
for x in [-.55,.55]:
    for i in range(36):
        def rim(j,r=.32):
            t=math.tau*j/36
            return (x+r*math.cos(t),.34+r*math.sin(t),0)
        tube(rim(i),rim(i+1),.02,black,8)
        tube(rim(i,.294),rim(i+1,.294),.008,metal,6)
        if i%2==0:tube((x,.34,0),rim(i,.294),.002,metal,4)
    tube((x,.34,-.05),(x,.34,.05),.028,metal)
for name,colour in [('Cycle','246699')]:
    for a,b in [((-.55,.34),(-.37,.84)),((-.37,.84),(.18,.8)),((.18,.8),(.55,.34)),((.55,.34),(.03,.31)),((.03,.31),(.18,.92)),((.03,.31),(-.4,.74))]:
        tube((*a,0),(*b,0),.024,colour)
    tube((-.37,.84,0),(-.45,1,0),.017,metal)
    tube((-.45,1,-.3),(-.45,1,.3),.018)
    tube((.06,.94,0),(.3,.94,0),.04)
    tube((.03,.31,-.055),(.03,.31,.055),.087)
    for s in [-1,1]:
        tube((.03,.31,s*.06),(.03,.31+s*.15,s*.06),.014,metal)
        tube((.03,.31+s*.15,s*.06),(.03,.31+s*.15,s*.15),.02)
    finish(name)
bpy.ops.export_scene.gltf(filepath=sys.argv[-1],export_format='GLB',export_vertex_color='ACTIVE',export_all_vertex_colors=True)
