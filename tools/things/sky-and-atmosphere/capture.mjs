// node tools/things/sky-and-atmosphere/capture.mjs ../sky-take
import {record,replay} from '../capture-harness/run.mjs'
import {resolve} from 'node:path'
import {mkdirSync} from 'node:fs'
const out=resolve(process.argv[2])
mkdirSync(out)
const id='sky-and-atmosphere'
const data={version:1,id,device:'desktop',viewport:[1280,720],
  pose:[57.8,58.1,1.438,-.18],level:'ground',when:'2026-10-06T13:00:00-04:00',sky:'Clear',seed:17,
  wait:['game','fonts','terrain','pose',id+'/sky-ready'],
  fixtures:{[id]:{weather:{sky:'Clear',minute:780},pose:'near',mode:'automatic'}},
  ticks:2,inputs:[],cameras:[{id:'chase',type:'player'}],stills:[0],video:false}
const path=await record(data,out+'/record')
const result=await replay(path,out+'/replay')
console.log(result)
if(!result.exact)process.exitCode=1
