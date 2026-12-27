import {readFileSync} from 'node:fs'
import {load} from '../../wishlist.mjs'
const m=JSON.parse(readFileSync('public/assets/campus.json','utf8'))
const count=rows=>Object.fromEntries(Object.entries(Object.groupBy(rows,r=>r.type)).map(([k,v])=>[k,v.length]))
const fences=m.streets.filter(r=>r.type==='fence')
console.log(m.date,new Set(m.tiles).size,count(m.streets),count(m.areas))
console.log('curbs',m.streetPlan.curbs.length,'patches',m.streetPlan.patches.length)
console.log('Ring 317',m.streetPlan.curbs[317],'first fence',fences[0])
console.log('readers',load().filter(i=>i.deps.includes('weeds-and-volunteer-plants')).map(i=>i.id))
const length=p=>p.slice(1).reduce((sum,[x,z],i)=>sum+Math.hypot(x-p[i][0],z-p[i][1]),0)
for(const [key,runs,sides] of [['curb',m.streetPlan.curbs,1],['fence',fences.map(f=>f.p),2]]){
 const lengths=runs.map(length)
 console.log(key,'raw metres',lengths.reduce((a,b)=>a+b,0),'1 m trials',sides*lengths.reduce((a,b)=>a+Math.floor(b),0))
}
console.log('317 m',length(m.streetPlan.curbs[317]))
