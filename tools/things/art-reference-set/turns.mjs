import {execFileSync} from 'node:child_process'
import {resolve} from 'node:path'
import {mkdirSync,writeFileSync,readFileSync} from 'node:fs'
const dir=resolve(process.argv[2])
const assets=resolve('public/assets/things/art-reference-set')
mkdirSync(dir,{recursive:true})
const ids=JSON.parse(readFileSync(assets+'/manifest.json')).entries.map(e=>e.model)
for(const id of ids){
 if(process.argv[3]&&process.argv[3]!==id)continue
 const config=dir+'/'+id+'.json'
 writeFileSync(config,JSON.stringify({out:dir+'/'+id,file:assets+'/'+id+'.glb',tint:{}}))
 execFileSync('blender',['-b','-t','2','--factory-startup','--python-exit-code','1','-P',
   'tools/things/asset-pipeline/rig.py','--',config],{stdio:'inherit'})
}
