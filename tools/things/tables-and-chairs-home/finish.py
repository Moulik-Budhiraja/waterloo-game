"""Set explicit glTF PBR factors after Blender exports the shared slot names."""
from pathlib import Path
import json,struct,hashlib
root=Path('public/assets/things/tables-and-chairs-home')
recipes={'wood':('996d45',.57),'metals':('c1c5c8',.33),'plastics':('536477',.41),'fabric':('556474',.89),'glass':('c2d8db',.11),'band':('b9956f',.54)}
room={'floor':'c6ae90','wall':'ebe6dc','pane':'c2d8db','cabinet':'73513c','computer':'3f4a50','counter':'b9aaa0','counterbase':'596d70','sofa':'576e77','joint':'a99178'}
def finish(path):
    data=path.read_bytes()
    end=20+struct.unpack_from('<I',data,12)[0]
    doc=json.loads(data[20:end])
    for mat in doc['materials']:
        name=mat['name'].split('.')[0]
        if name=='kitchen':
            index=int(mat['name'].split('.')[1]) if '.' in mat['name'] else 0
            rgb='e4e1d6' if index==20 else 'c1c5c8' if index%2 else '596d70'
            r=.55
        elif name in room:rgb,r=room[name],.64
        else:rgb,r=recipes[name]
        glass=name in ['glass','pane']
        if glass:mat['alphaMode']='BLEND'
        mat['pbrMetallicRoughness']=dict(baseColorFactor=[((v/255+.055)/1.055)**2.4 for v in bytes.fromhex(rgb)]+[.18 if glass else 1],roughnessFactor=r,metallicFactor=int(name=='metals'))
    encoded=json.dumps(doc,separators=(',',':')).encode()
    encoded+=b' '*(-len(encoded)%4)
    result=data[:8]+struct.pack('<II',20+len(encoded)+len(data)-end,len(encoded))+b'JSON'+encoded+data[end:]
    path.write_bytes(result)
    return dict(sha256=hashlib.sha256(result).hexdigest(),bytes=len(result))
for file in root.glob('*/parts.json'):
    d=json.loads(file.read_text())
    for name,f in d['files'].items():f.update(finish(file.parent/name))
    file.write_text(json.dumps(d,separators=(',',':')))
if (root/'room.glb').exists():finish(root/'room.glb')
