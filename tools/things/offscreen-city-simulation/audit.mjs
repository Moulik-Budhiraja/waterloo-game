import assert from 'node:assert/strict'
import {execFileSync} from 'node:child_process'
import {readFileSync,writeFileSync} from 'node:fs'
import {resolve} from 'node:path'

export const pose=([x,z],support='survey:level0')=>({x,z,support})
export function road(id,row,start,a,b,limit=10){
 return {id,row,start,end:start+Math.hypot(a[0]-b[0],a[1]-b[1]),a,b,limit,support:'survey:level0',
  kind:'drive',surface:'asphalt',width:3.2,oneWay:true,y0:0,y1:0}
}
export function survey(out){
 const path=resolve(out,'survey')
 const report=execFileSync(process.execPath,['tools/world/findings/spec-offscreen-city-simulation/audit.mjs',path],{encoding:'utf8'})
 writeFileSync(resolve(out,'survey.log'),report)
 const read=name=>JSON.parse(readFileSync(resolve(path,name+'.json')))
 const segments=read('route'),south=read('south').features,north=read('north').features
 assert.equal(south.length,19);assert.equal(north.length,12)
 const origin=segments[0].p[0],radial=p=>Math.hypot(p[0]-origin[0],p[1]-origin[1])
 const edges=[],via=[]
 let goal
 outer:for(const [index,{id,p,start,speed}] of segments.entries()){
  if(!index)continue // station address anchor, no assumed driveway
  const k=south.find(f=>f.attributes.ROADSEGMENTID===id)?.attributes
  const w=north.find(f=>f.attributes.SEGMENT_ID===id)?.attributes
  assert(k||w)
  let s=start
  for(let i=1;i<p.length;i++){
   const a=p[i-1],b=p[i]
   const edge=road(id+'.'+i,id,s,a,b,Math.min(speed/3.6,10))
   Object.assign(edge,{municipal:[id],name:k?.STREET??w.STREET_NAME,sourceSpeed:speed,
    owner:k?.OWNERSHIP??w.OWNED_BY,city:k?'Kitchener':'Waterloo',
    direction:index<5||index>=south.length&&index<south.length+8?-1:1})
   edges.push(edge);s=edge.end
   if(radial(b)>=3000){
    const at=t=>a.map((v,j)=>v+t*(b[j]-v))
    let lo=0,hi=1
    for(let j=0;j<54;j++){const m=(lo+hi)/2;if(radial(at(m))<3000)lo=m;else hi=m}
    goal=pose(at(hi));break outer
   }
  }
  via.push(pose(p.at(-1)))
 }
 assert(goal)
 assert.deepEqual(origin,[4755.91,1896.27])
 assert(Math.abs(goal.x-2409.942989)<.001&&Math.abs(goal.z-26.393324)<.001)
 return {start:pose(origin),edges,goal,via,pace:10}
}
export function avenue([a,b,c],gated=true){
 const support='lane:9'
 return {start:pose(a,support),goal:pose(c,support),pace:5,edges:[
  {...road('approach',9,850,a,b,5),support},
  {...road('exit',9,860,b,c,5),support,...gated?{gate:'signal'}:{}}
 ]}
}

// Reconcile the source manifest against the runtime index, by stable ID.
// An operator working in both cities counts once physically and in both
// coverage totals. No government or contractor is inferred from locality.
export function reconcile({sources,units}){
 const totals=new Map(),unavailable=[]
 const actual=new Map(units.map(u=>[u.unit,u]))
 assert.equal(actual.size,units.length,'Duplicate service ID')
 const vehicles=new Set()
 for(const {owner,manifest:m,orders} of sources){
  const byID=new Map(orders.map(o=>[o.id,o]))
  for(const unit of m.units){
   const q=actual.get(unit.id)
   assert(q,'Missing '+unit.id);actual.delete(unit.id)
   const id=unit.vehicle??unit.id
   assert(!vehicles.has(id));vehicles.add(id)
   assert.deepEqual([q.owner,q.source,q.generation,q.coverage,q.vehicle,q.kind,q.depot,q.shift,q.support],
    [owner,m.source,m.generation,m.coverage,unit.vehicle,unit.kind,unit.depot,unit.shift,unit.pose.support])
   const order=byID.get(q.order)
   if(q.order)assert(order&&order.unit===unit.id&&order.owner===owner)
   assert.deepEqual(q.stops.map(c=>[c.id,c.support,c.direction]),
    order?.calls.map(c=>[c.id,c.pose.support,c.blade&&Math.sign(c.blade.to-c.blade.from)])??[])
   if(q.reason)unavailable.push({owner,id,reason:q.reason})
   for(const city of m.coverage){
    const key=[owner,city,unit.kind,q.status].join('/')
    totals.set(key,(totals.get(key)??0)+1)
   }
  }
 }
 assert.equal(actual.size,0,'Unexpected service ID')
 return {physical:vehicles.size,totals:Object.fromEntries([...totals].sort()),unavailable}
}
