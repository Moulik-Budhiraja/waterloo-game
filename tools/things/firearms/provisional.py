"""Provisional selected-angle review. The standard rig, with only its frame list restricted."""
from pathlib import Path
import json
import sys

out,*keys=sys.argv[sys.argv.index('--')+1:]
out=Path(out).resolve()
out.mkdir(parents=True,exist_ok=False)
rig=Path('tools/things/asset-pipeline/rig.py')
source=rig.read_text()
assert 'for i in range(26):' in source
for key in keys:
    bench=key=='campus-bench'
    asset=Path('public/assets/campus-bench.glb' if bench else f'public/assets/things/firearms/{key}/base-l0.glb')
    config=out/(key+'.json')
    config.write_text(json.dumps(dict(file=str(asset.resolve()),out=str(out/key),tint={})))
    sys.argv=['blender',str(config)]
    frames=[0] if bench else [6,18]
    exec(compile(source.replace('for i in range(26):',f'for i in {frames}:'),str(rig),'exec'),{})
