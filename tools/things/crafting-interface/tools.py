"""blender -b --factory-startup -P tools/things/crafting-interface/tools.py"""
from pathlib import Path
import bpy

# Use the same primitive builders as the inspection models, in metres.
path = Path(__file__).with_name('solids.py')
exec(compile(path.read_text().split('# Stable opaque')[0], str(path), 'exec'))


def save(name):
    points, faces = parts.pop(0)
    data = bpy.data.meshes.new(name)
    data.from_pydata(points, [], faces)
    data.update()
    bpy.context.collection.objects.link(bpy.data.objects.new(name, data))


box(0,0,-.01,.4,.05,.02)
for x in [-.16,.16]:
    box(x,0,-.016,.014,.075,.044)
save('rail')
for y in [-.012,.012]:
    rod((-.19,y,-.012),(.19,y,-.012),.012,0)
save('rods')
box(0,0,-.012,.24,.17,.024)
save('pad')
disc(0,0,-.03,.12,.012)
hoop(0,0,-.008,.12,.008,.04)
save('vessel')
box(0,0,.033,.21,.003,.054)
for i in range(20):
    x=i*.01-.098
    shell([(x,-.0015,.006),(x+.009,-.0015,.006),(x+.003,-.0015,0)],
          [(x,.0015,.006),(x+.009,.0015,.006),(x+.003,.0015,0)],0)
box(.115,0,.069,.076,.025,.027)
save('saw')
for name, radius, width in [('torch',.005,.015),('needle',.001,.007),('iron',.003,.012),('cutter',.012,.018)]:
    rod((0,0,0),(.03,0,.072),radius,0,radius*1.5)
    rod((.03,0,.072),(.09,0,.145),width,0)
    save(name)
box(0,0,.006,.048,.022,.012)
rod((.01,0,.012),(.12,0,.086),.014,0)
save('chisel')
disc(0,0,.008,.027,.016)
rod((0,0,.012),(.09,0,.14),.009,0)
save('spoon')
# Distinct working ends meet the plane at z=0. The handles converge on
# the dominant grip, 70 mm along the bench and 120 mm over the surface.
for name in ['mallet','file','driver','tongs','glue','wrench','turner','whisk','nozzle','mill','laser','knitting','probe','pliers']:
    if name=='mallet':
        box(0,0,.024,.052,.096,.048)
    elif name=='file':
        box(-.028,0,.004,.12,.024,.008)
        for i in range(12):
            box(-.08+.009*i,0,.009,.003,.024,.002)
    elif name=='driver':
        box(0,0,.009,.012,.003,.018)
    elif name=='glue':
        rod((0,0,0),(.02,0,.038),.003,0,.012)
        rod((.02,0,.038),(.07,0,.127),.024,0,.024)
    elif name=='wrench':
        hoop(0,0,.005,.022,.008,.01,0,16,.76)
        box(0,0,.012,.014,.04,.004)
    elif name=='turner':
        for i in range(4):
            box(-.032,.013*(i-1.5),.003,.08,.008,.006)
        box(.006,0,.005,.02,.056,.01)
    elif name=='whisk':
        for i in range(5):
            y=(i-2)*.009
            rod((0,y,0),(-.014,y,.028),.002,0)
            rod((-.014,y,.028),(.028,0,.073),.002,0)
            rod((0,y,0),(.028,0,.073),.002,0)
    elif name in ['tongs','pliers','knitting']:
        for sign in [-1,1]:
            rod((0,sign*.012,0),(.032,0,.062),.004,0)
            rod((.032,0,.062),(.083,sign*.016,.138),.007,0)
            if name=='tongs':
                box(0,sign*.012,.012,.032,.005,.024)
    elif name in ['mill','laser','nozzle']:
        disc(0,0,.022,.003 if name!='mill' else .009,.044,0,.021 if name=='nozzle' else .009)
        disc(0,0,.061,.023,.04)
        if name=='laser':
            hoop(0,0,.025,.031,.006,.03)
        box(.034,0,.096,.094,.048,.04)
    if name not in ['pliers','tongs','knitting']:
        rod((0,0,.004),(.04,0,.081),.004 if name=='probe' else .007,0)
        rod((.04,0,.081),(.091,0,.148),.014,0)
    save(name)
rod((0,0,.001),(.02,0,.001),.003,0)
save('bead')
box(.001,0,.0005,.002,.05,.001)
save('kerf')
bpy.ops.export_scene.gltf(filepath=str(out/'implements.glb'),export_materials='NONE',
                          export_texcoords=False,export_animations=False,export_vertex_color='NONE')
