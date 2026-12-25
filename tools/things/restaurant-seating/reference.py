"""Single matched angle in the unmodified pipeline lighting and camera."""
from pathlib import Path
import sys,json
here=Path(__file__).resolve().parent
base=here.parents[2]/'public/assets/things'
target=Path(sys.argv[-1]).resolve()
target.mkdir(parents=True,exist_ok=True)
recipe=json.loads((here/'recipe.json').read_text())
rig=(here.parent/'asset-pipeline/rig.py').read_text().replace('range(26)','[3]')
for model in (sys.argv[sys.argv.index('--')+1:-1] or ['yellow',*recipe['models']]):
    ref=model=='yellow'
    file=base/'asset-pipeline/court-bench/yellow-l0.glb' if ref else base/'restaurant-seating'/model/'cafe-l0.glb'
    configfile=target/(model+'.json')
    configfile.write_text(json.dumps(dict(file=str(file),out=str(target/model),radius=1.75,tint={'paint':'#f2c80f'} if ref else recipe['finishes']['cafe'])))
    sys.argv[-1]=str(configfile)
    exec(compile(rig,'rig.py','exec'),{})
