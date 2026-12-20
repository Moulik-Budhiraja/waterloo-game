import {mkdirSync,writeFileSync} from 'node:fs'
import {join} from 'node:path'
import {compile,crossings,owner} from '../../../src/things/junction-control-and-signal-timing/plan.ts'
export function packSignals(root,campus){
 const plan=compile(campus)
 const dir=join(root,'assets/things',owner)
 mkdirSync(dir,{recursive:true})
 writeFileSync(join(dir,'plans.json'),JSON.stringify(plan))
 return crossings
}
