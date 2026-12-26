// Run from the source root with Node 24. Count source records, not inferred garden contents.
import {existsSync,readFileSync} from 'node:fs'
import {load} from '../../wishlist.mjs'
import {pacPoint} from '../../../../src/union-plan.ts'
import {courtSteps} from '../../../../src/life-court.ts'
import {declarations} from '../../../../src/things/seasonal-phenology/catalogue.ts'
import {resolveRecords} from '../../../../src/things/seasonal-phenology/profiles.ts'

const raw=readFileSync('public/assets/campus.json','utf8')
const map=JSON.parse(raw)
const gardens=map.areas.filter(a=>a.type==='garden')
console.log('date, tiles, areas, gardens, fields',map.date,new Set(map.tiles).size,map.areas.length,gardens.length,
  [...new Set(gardens.flatMap(a=>Object.keys(a)))].sort())
console.log('blocks, city',map.blocks.length,map.blocks.filter(b=>b.city).length)
console.log('direct readers',load().filter(x=>x.deps.includes('roses-and-climbers')).map(x=>x.id))
console.log('planting directory',existsSync('public/assets/things/vegetation-placement-rules'))
const profiles=resolveRecords('',declarations(),new Map())
for(const key of ['shrub-rose','climbing-rose','clematis','boston-ivy','virginia-creeper']){
  const {form,flowers,h}=profiles.get(key)
  console.log(key,form,JSON.stringify(flowers),h,'literal map hits',raw.split(key).length-1)
}

// Count the actual pre-adoption draw, including the random draws used by the bank before the ivy.
const p=pacPoint(-56.461,32.46)
const faces=[]
const noop=()=>{}
const batch={frame:(x,y,z,a,fn)=>fn(),face:(...args)=>faces.push(args),tri:noop,quad:noop,slab:noop,tube:noop,box:noop}
courtSteps({physics:{outdoor:{line:noop,circle:noop,box:noop}},plan:{terrain:{at:()=>0}},
  add:(x,z,fn)=>{if(x===p[0]&&z===p[1])fn(batch)},gfx:{}})
const main=faces.filter(f=>f[4]===.33)
console.log('PAC batch, cell, corner',p,Math.floor(p[0]/56)*256+Math.floor(p[1]/56),pacPoint(-54.569,31.373))
console.log('faces, main, starts',faces.length,main.length,main.filter(f=>f[1]===4.961).length)
for(const [i,label] of ['u','height','v','width'].entries()){
  const values=main.map(f=>f[i])
  console.log(label,values.length?[Math.min(...values),Math.max(...values)]:null)
}
