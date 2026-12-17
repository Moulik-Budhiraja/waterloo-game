// Put the court's eight young trees into the built campus.json without a full
// map build. Run again after a merge that replaces the file. Safe to repeat.
//   node tools/world/findings/fix-model-campus-bench-1/plant.mjs --write
import {readFileSync,writeFileSync} from 'node:fs'
import {youngTrees} from '../../../arts-quad.mjs'
import {onPride} from '../../../../src/arts-quad.ts'
const file=new URL('../../../../public/assets/campus.json',import.meta.url),text=readFileSync(file,'utf8'),data=JSON.parse(text)
if(JSON.stringify(data)!==text.trimEnd())throw Error('campus.json is not in its usual form')
// New trees go last, so the colours of the others do not change.
data.trees=data.trees.filter(([x,z,h])=>!(h<5&&onPride(x,z)));data.trees.push(...youngTrees())
const next=JSON.stringify(data)+text.slice(text.trimEnd().length)
console.log(data.trees.length+' trees, '+(next===text?'no change':'changed'))
if(process.argv.includes('--write'))writeFileSync(file,next)
