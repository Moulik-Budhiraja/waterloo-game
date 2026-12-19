import assert from 'node:assert/strict'
import {plan,data} from '../../../tests/world.mjs'
import {itinerary} from '../../../src/shift.ts'
import {distance,search,node} from '../../../src/things/navigation/search.ts'
import {paged} from '../../../src/things/navigation/paged.ts'
import {key} from '../../../src/things/world-streaming/index.ts'
import {ports} from './lanes.mjs'

export async function portals(){
 const results=[]
 const legs=itinerary(data.drives)
 const shapes=[...plan.paths.map((p,i)=>({name:'passage:'+i,points:p.points,width:p.width,mode:'walk'})),
  ...legs.map((leg,i)=>({name:'bus:'+i,points:leg.points.map(p=>[p.x,p.z]),mode:'drive',width:3.2}))]
 for(const {name,points,width,mode} of shapes){
  const pages=new Map(),edges=[]
  const split=[points[0]]
  for(let i=1;i<points.length;i++){
   const a=points[i-1],b=points[i],cuts=new Set()
   for(let j=0;j<2;j++)for(let n=(Math.floor(Math.min(a[j],b[j])/256)+1)*256;n<Math.max(a[j],b[j]);n+=256)cuts.add((n-a[j])/(b[j]-a[j]))
   for(const t of [...cuts].sort((x,y)=>x-y))split.push(a.map((x,j)=>x+t*(b[j]-x)))
   split.push(b)
  }
  const pose=([x,z])=>({x,z,support:name})
  for(let i=1;i<split.length;i++){
   const a=split[i-1],b=split[i],d=distance(a,b)
   if(!d)continue
   const e={id:name+':'+i,a,b,row:i,start:0,end:d,support:name,width,oneWay:mode==='drive',kind:mode==='drive'?'drive':'passage',limit:mode==='drive'?8:1.33,surface:name}
   edges.push(e)
   const k=key((a[0]+b[0])/2,(a[1]+b[1])/2),list=pages.get(k)??[]
   list.push(e);pages.set(k,list)
  }
  const ids=ports(pages,[...pages.keys()])
  for(const reverse of [false,true]){
   const start=pose(reverse?points.at(-1):points[0]),goal=pose(reverse?points[0]:points.at(-1))
   const r={start,goal,actor:'audit',trip:name,profile:{mode,width:2.6},departure:0}
   for(const closed of [false,true]){
    const banned=closed?(reverse?edges.at(-1):edges[0]).id:null
    const filter=e=>e.id!==banned
    const expected=search(edges.filter(filter),r)
    const actual=await paged(r,async k=>({edges:pages.get(k).filter(filter),ports:ids.get(k)??{}}))
    assert.equal(!!expected,!!actual,name+' '+reverse+' '+closed)
    assert.equal(!!expected,!closed&&(!reverse||mode==='walk'),name)
    if(actual){
     assert.equal(actual.seconds,expected.seconds)
     assert.deepEqual(actual.sections.map(e=>e.id),expected.sections.map(e=>e.id))
    }
    results.push({name,reverse,closed,metres:actual?.metres})
   }
  }
 }
 return results
}
