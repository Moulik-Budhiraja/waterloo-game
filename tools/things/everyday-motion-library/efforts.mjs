// Technical spot checks on the full studio rig, in addition to the complete
// decoded sequences in sheets.mjs. No publication or approval side effects.
import {resolve} from 'node:path'
import {mkdirSync} from 'node:fs'
import {execFileSync} from 'node:child_process'
import {compare} from './compare.mjs'
import {checked,read,write} from './manifest.mjs'
const out=resolve(process.argv[2])
if(out.startsWith(process.cwd()+'/'))throw Error('output must be external')
mkdirSync(out)
const report={}
for(const family of ['hug','mowing','shovelling','walk-text','washing']){
  const path='public/assets/things/everyday-motion-library/'+family
  const entries=await checked(read(path+'/manifest.json'),path)
  const clip=entries.find(e=>e.variant.id==='adult-regular-a').row.key
  const dir=out+'/'+family
  mkdirSync(dir)
  report[clip]=await compare(entries,{clip,effort:true},dir,(script,args)=>{
    execFileSync('blender',['-b','-t','4','--factory-startup','--offline-mode','--python-exit-code','1','-P',resolve(script),'--',...args],{stdio:'inherit'})
  })
}
write(out+'/report.json',{approved:false,report})
