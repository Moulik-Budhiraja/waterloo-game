// Run with node --expose-gc. Keep each network alive until the second collection.
import {Traffic} from '../../../../src/traffic.ts'
import {readFileSync} from 'node:fs'
const {drives}=JSON.parse(readFileSync('public/assets/campus.json'))
const physics={plan:{data:{drives}}}
const samples=[],held=[]
for(let n=0;n<6;n++){
  global.gc()
  const before=process.memoryUsage(),t=performance.now()
  const traffic=new Traffic(physics,12,6,true)
  const ms=performance.now()-t
  held.push(traffic)
  global.gc()
  const after=process.memoryUsage()
  if(n)samples.push({ms,bytes:after.heapUsed-before.heapUsed+after.arrayBuffers-before.arrayBuffers})
}
const median=k=>samples.map(v=>v[k]).sort((a,b)=>a-b)[2]
console.log({lanes:held[0].lanes.length,hubs:held[0].junctions.hubs.length,source:Buffer.byteLength(JSON.stringify(drives)),ms:median('ms'),bytes:median('bytes'),samples})
