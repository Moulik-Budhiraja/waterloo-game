"""Use the standard studio, replacing only the static turntable loop."""
from pathlib import Path
import sys
from mathutils import Matrix
studio = Path(__file__).resolve().parents[1]/'asset-pipeline'/'rig.py'
setup = studio.read_text().split('for i in range(26):')[0]
setup = setup.replace('gltf(filepath=', 'gltf(disable_bone_shape=True, filepath=')
exec(compile(setup, str(studio), 'exec'))

rig = next(o for o in objects if o.type=='ARMATURE')
# glTF to Blender basis. Apply the measured change relative to each
# imported rest bone, independent of Blender's selected bone roll.
basis = Matrix.Rotation(math.pi/2,4,'X')
def matrix(values):
    return Matrix([values[i:i+4] for i in range(0,16,4)]).transposed()
for frame in config['frames']:
    for b in rig.pose.bones:
        delta = matrix(frame['pose'][b.name]) @ matrix(config['inverse'][b.name])
        b.matrix = basis @ delta @ basis.inverted() @ b.bone.matrix_local
        bpy.context.view_layer.update()
    for view,xyz in [('front',(0,5,0)),('side',(5,0,0))]:
        aim(cam,xyz)
        r.filepath=str(out/f"{frame['id']}-{view}.png")
        bpy.ops.render.render(write_still=True)
