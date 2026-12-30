// Run in a fresh Node process. Observe the actual site filters before counting lines.
import {CampusProps} from '../../../../src/site.ts'
import {local,segments,nearLine} from '../../../../src/geo.ts'
import {porterPoint} from '../../../../src/porter-plan.ts'
import {pride,hedge,courtTrees,beds} from '../../../../src/arts-quad.ts'
import {load} from '../../wishlist.mjs'

const accepted=[],seen=[]
const proto=CampusProps.prototype,{streetSpan,add}=proto
let active
proto.streetSpan=function(s){
  if(s.line.type==='hedge'){active=s;seen.push(s)}
  try{return streetSpan.call(this,s)}finally{active=undefined}
}
proto.add=function(...args){
  if(active)accepted.push(active)
  return add.apply(this,args)
}
const {data,phys,plan}=await import('../../../../tests/world.mjs').finally(()=>{
  Object.assign(proto,{streetSpan,add})
})
const runs=data.streets.filter(s=>s.type==='hedge')
console.log(data.date,'hedges',runs.length,'shrub points',data.props.filter(p=>p[2]==='shrub').length)
let length=0
for(const {p,w} of runs){
  const legs=[...segments(p)],d=legs.reduce((n,s)=>n+s[2],0)
  console.log(p[0],{legs:legs.length,height:w,length:d.toFixed(4)})
  length+=d
}
console.log('total m',length.toFixed(4),'offered spans',seen.length,'accepted',accepted.length,
  'accepted m',accepted.reduce((n,s)=>n+s.len,0).toFixed(4),'rejected midpoints',
  seen.filter(s=>!accepted.includes(s)).map(({x,z})=>[x,z,plan.nearEntrance(x,z,2)?"entrance":plan.roads.at(x,z)?.some(a=>nearLine(x,z,a.p,a.w*.5+1))?"road":"other"]))
const at=(u,v)=>porterPoint(...local(...pride.p,pride.a,u,v))
const point=(u,v)=>at(u,v).map(x=>Number(x.toFixed(2)))
let plants=0,lines=0
for(let v=hedge.from;v<=hedge.to;v+=.46)plants+=2
for(let v=hedge.from;v<hedge.to;v+=2.3)lines++
console.log('Quad',beds.length,courtTrees.length,point(hedge.u,hedge.from),point(hedge.u,hedge.to),
  'legacy shrubs and lines',plants,lines,'north',point(-3.3,-9.3),point(-3.55,-5.6))
for(const v of [-3,0,5,10,15]){
  const [x,z]=at(hedge.u,v)
  console.log('u = -4.5, v =',v,point(hedge.u,v),'blocked',phys.blocked(x,plan.terrain.at(x,z),z))
}
console.log('readers',load().filter(i=>i.deps.includes('formal-hedges')).map(i=>i.id))
console.log('north m',Math.hypot(3.7,.25).toFixed(4))
for(const s of seen)console.log('span',s.x,s.z,s.len,accepted.includes(s))
