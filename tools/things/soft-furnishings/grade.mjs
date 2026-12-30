import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {join} from 'node:path'
const data=JSON.parse(readFileSync(join(process.argv[2],'survey.json')))
for(const time of ['day','night']){
 let reduced=0
 for(const kind of ['control','lined','lace','vertical','venetian','roller','flag','foil']){
  const poses=['H','HW','HD','HF']
  if(kind!=='control')for(let i=0;i<42;i++)poses.push('flight'+i)
  for(const pose of poses){
   const key=[time,kind,pose].join('-'),r=data[key]
   assert(r&&r.prepared&&r.peak<=2&&!r.flips,key)
   if(kind==='control')for(const cost of r.costs)assert.deepEqual(cost,r.full,key)
   else{
    if(['HW','HD'].includes(pose))assert(r.mask>0,key)
    if(pose==='HF')assert.equal(r.mask,0,key)
    if(r.mask&&r.costs.every(cost=>cost[1]<r.full[1]))reduced++
   }
  }
 }
 assert(reduced)
 console.log(time,reduced,'visible reduced poses')
}
for(const kind of ['plain','double','cushion-500','folded'])for(const pose of ['follow','wide'])assert(data[kind+'-'+pose].equal)
const s=data.stress
assert(s.pieces===504&&s.bytes===0&&s.ledger.length<=128&&s.triangles<=201984)
assert(s.before===s.after&&s.stats.bytes<=27962000&&s.stats.peak<=55924000)
