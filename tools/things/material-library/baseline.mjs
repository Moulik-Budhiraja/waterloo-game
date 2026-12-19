import {record,replay} from '../capture-harness/run.mjs'
import {resolve} from 'node:path'
const out=resolve(process.argv[2])
const data={version:1,id:'material-library',device:'desktop',viewport:[1440,900],
 pose:[57.8,58.1,1.438,.35],level:'ground',when:'2026-10-06T13:00:00-04:00',sky:'Clear',seed:713,
 wait:['game','fonts','terrain','pose','material-library/ground'],fixtures:{'material-library':process.argv[3]==='city'?{city:true}:{family:'pavers',wear:'used'}},
 ticks:2,inputs:[],cameras:[{id:'chase',type:'player'}],stills:[0],video:false}
const manifest=await record(data,out+'/record')
const result=await replay(manifest,out+'/replay')
console.log(result)
if(!result.exact)process.exitCode=1
