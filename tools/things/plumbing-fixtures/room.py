"""Build the isolated acceptance room and a scale plate for the standard rig."""
from pathlib import Path
import sys
exec(Path(__file__).with_name('build.py').read_text().split('records={}')[0])
lod=1
for name in ['room','counter','returns']:
 bpy.ops.wm.read_factory_settings(use_empty=True);parts={}
 wall=material('Sage','91AAA4',.75);tile=material('Stone','D6CDBD',.66);wood=material('Oak','9C6743',.48)
 steel=material('Steel','BAC7CB',.3,.7);white=material('Glaze','F3F1EB',.22);dark=material('Grout','A39E93',.8)
 if name=='room':
  box('floor',0,-12,3000,6000,24,6000,tile)
  box('north',0,1500,-25,6000,3000,50,wall)
  box('ceiling',0,3025,3000,6000,50,6000,white)
  for i in [-1,1]:
   box('side',3025*i,1500,3000,50,3000,6000,wall)
   box('south',1800*i,1500,6025,2400,3000,50,wall)
  for i in range(1,20):
   box('joint',0,.05,i*300,6000,.1,2,dark)
   box('joint',i*300-3000,.05,3000,2,.1,6000,dark)
   box('joint',i*300-3000,1500,.1,2,3000,.2,tile)
  for i in range(1,10):box('joint',0,i*300,.1,6000,2,.2,tile)
  for a in [-1,1]:box('trim',a*2000,42,6,2000,84,12,white)
 if name=='returns':
  box('scribe',762,266.7,379.41,6.35,533.4,758.825,white)
  box('scribe',0,266.7,-1.5875,1517.65,533.4,3.175,white)
  for i in [-1,1]:box('wall',i*784+3.175,1175,379,44,2350,762,wall)
 if name=='counter':
  for a in [-1,1]:
   box('slab',a*262.5,885,300,75,30,600,tile)
   box('door',a*149,488,590,295,758,20,wood)
   box('pull',a*48,770,610,76,14,20,steel)
   box('side',a*290,475,285,20,790,570,wood)
  box('plinth',0,50,285,570,100,530,dark)
  for lo,hi in [(0,105),(475,600)]:box('slab',0,885,(lo+hi)/2,450,30,hi-lo,tile)
  box('board',-600,885,300,600,30,600,tile)
  box('cabinet',-600,472,286,594,796,565,wood)
  box('plinth',-600,50,285,560,100,530,dark)
  for i in range(4):loft('plate',-465,310,[(900+i*20,160,160),(917+i*20,200,200),(920+i*20,194,194),(905+i*20,154,154)],white)
  box('sponge',-685,918,430,95,36,62,wall)
 bpy.ops.export_scene.gltf(filepath=str(out/(name+'.glb')),export_format='GLB')
 if name!='room':
  # Reflect the host in X, preserving front, cutout and outward normals.
  for ob in bpy.context.scene.objects:
   for v in ob.data.vertices:v.co.x=-v.co.x
   ob.data.flip_normals()
  bpy.ops.export_scene.gltf(filepath=str(out/(name+'-right.glb')),export_format='GLB')
folder=Path(sys.argv[-1]).resolve()
bpy.ops.wm.read_factory_settings(use_empty=True)
for i,file in enumerate([root/'public/assets/things/asset-pipeline/court-bench/yellow-l0.glb']+[out/(k+'-left')/'stock-l0.glb' for k in stock]):
 bpy.ops.object.select_all(action='DESELECT');bpy.ops.import_scene.gltf(filepath=str(file))
 for o in bpy.context.selected_objects:
  if not o.parent:o.location.x+=(i%4)*2.2;o.location.y-=(i//4)*2.3
bpy.ops.export_scene.gltf(filepath=str(folder/'scale.glb'),export_format='GLB')
(folder/'rig.json').write_text(json.dumps(dict(file=str(folder/'scale.glb'),out=str(folder/'rig'),tint={})))
