"""blender -b -t 4 -P tools/things/home-electronics/rack.py -- /absolute/scratch"""
from pathlib import Path
# Use the same physical dimensions, export and switch as the original panel stand.
exec(Path(__file__).with_name('sets.py').read_text().split('def face():')[0])
start()
oak=material('oak','ae7950',.65)
for side in [-1,1]:
    box(4+side*.63,.33,.20,.042,.66,.34,.003,oak)
    box(4+side*.605,.364,.20,.014,.048,.29,.002,metal)
box(4,.68,.20,1.44,.04,.4,.004,oak)
box(4,.386,.20,1.2,.028,.35,.003,oak)
box(4,.73,.368,.042,.06,.034,.002,shell)
box(4,.799,.371,.095,.088,.048,.004,shell)
button(4,.799,.3994,metal)
box(4,.808,.39975,.002,.011,.0005,m=shell)
export(root/'rack.glb')
b.ops.import_scene.gltf(filepath=str(Path('public/assets/campus-bench.glb').resolve()))
for o in b.context.selected_objects:
    if not o.parent:
        o.location.x+=6.1
export(scratch/'rack-bench.glb')
config=scratch/'rig.json'
config.write_text(json.dumps(dict(out=str(scratch/'rig'),file=str(scratch/'rack-bench.glb'),tint={})))
sys.argv[-1]=str(config)
exec(Path('tools/things/asset-pipeline/rig.py').read_text().replace('range(26)','[2,22]'))
