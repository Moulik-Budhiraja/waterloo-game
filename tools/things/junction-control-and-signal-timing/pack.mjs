import {mkdirSync,writeFileSync} from 'node:fs'
import {join} from 'node:path'
import {compile,owner,west,revision,crossings} from '../../../src/things/junction-control-and-signal-timing/plan.ts'
export function packSignals(root,campus){
 const plans=[compile(campus),compile(campus,west)]
 const dir=join(root,'assets/things',owner)
 mkdirSync(dir,{recursive:true})
 writeFileSync(join(dir,'plans.json'),JSON.stringify({revision,plans}))
 return crossings
}
