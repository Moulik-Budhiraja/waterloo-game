import {crossings} from '../../../src/things/junction-control-and-signal-timing/plan.ts'
import assert from 'node:assert/strict'
import {readFileSync,writeFileSync} from 'node:fs'
import {join} from 'node:path'
import {execFileSync} from 'node:child_process'
import {partition} from './pack.mjs'
import {lanes,ports} from './lanes.mjs'
import {reconcile} from './municipal.mjs'
import {node,graphOf} from '../../../src/things/navigation/search.ts'
const pose=(p,support)=>({x:p[0],z:p[1],support})
const order=(a,b)=>{const [x,y]=a.split('_').map(Number),[u,v]=b.split('_').map(Number);return x-u||y-v}
export function coverage(out,root){
 const audit=JSON.parse(execFileSync(process.execPath,['tools/world/findings/spec-navigation/audit.mjs']))
 assert.deepEqual(audit.types,{foot:2976,steps:191,approach:1658,bike:151,road:633,service:604,aisle:477,driveway:516,fence:68,stream:27,rail:33,hedge:5,retaining_wall:5})
 for(const [k,v] of Object.entries({tiles:141,streets:7344,footCross:412,footSky:15,drives:41,points:22659,from:16,next:16,loops:2,signals:71,venues:211,doors:377,levels:346,stairs:2492,elevators:255,served:181,passages:13,busLegs:7}))assert.equal(audit[k],v,k)
 assert.deepEqual(audit.stops,{0:86,1:39,'-1':25,'-2':17})
 const data=JSON.parse(readFileSync('public/assets/campus.json')),pages=partition(data.streets,data.streetPlan.signals,crossings)
 lanes(data,pages)
 const keys=data.tiles.slice().sort(order),links=ports(pages,keys)
 const collect=keys=>keys.flatMap(k=>pages.get(k)??[]).sort((a,b)=>a.id.localeCompare(b.id))
 if(root){
  for(const k of [...keys,...keys.slice().reverse()]){
   const page=JSON.parse(readFileSync(join(root,'assets/things/world-streaming',k+'.json')))
   assert.equal(page.key,k)
   assert.deepEqual(page.navigation,JSON.parse(JSON.stringify(pages.get(k)??[])))
   assert.deepEqual(page.navigationPorts,links.get(k)??{})
   const names=Object.keys(page.navigationPorts)
   for(const [start,paths] of Object.entries(page.navigationCosts))for(const [end,metres,path] of paths){
    let v=start,d=0
    for(const i of path){
     const edge=page.navigation[Math.abs(i)-1],a=node(edge.a,edge.support),b=node(edge.b,edge.to??edge.support)
     assert(i>0||!edge.oneWay);assert.equal(v,i>0?a:b);v=i>0?b:a
     d+=Math.hypot(edge.a[0]-edge.b[0],edge.a[1]-edge.b[1])
    }
    assert.equal(v,names[end]);assert.equal(d,metres)
   }
  }
 }
 const edges=collect(keys)
 assert.deepEqual(edges,collect([...keys].reverse()))
 assert.equal(new Set(edges.map(e=>e.id)).size,edges.length)
 const municipal=reconcile(data),byRow=new Map(municipal.map(s=>[s.row,s]))
 const used=new Set(edges.filter(e=>e.id.startsWith('streets:')).map(e=>e.row))
 for(const e of edges)if(e.sourceRow!==undefined)used.add(e.sourceRow)
 const excluded=data.streets.flatMap((s,i)=>used.has(i)?[]:[{row:i,type:s.type,reason:s.sky?'passage owner':s.access==='private'||s.foot==='no'?'restricted':['road','service','aisle','driveway'].includes(s.type)?byRow.get(i).reason:['foot','steps','bike','approach'].includes(s.type)?'outside coverage or degenerate':'barrier'}])
 let directions=0,forbidden=0,pairs=0,closures=0
 for(const e of edges){
  const a=pose(e.a,e.support),b=pose(e.b,e.to??e.support)
  const profile={mode:e.support.startsWith('lane:')?'drive':'walk',radius:.01}
  const {graph}=graphOf([e],a,b,profile)
  const x=node(e.a,e.support),y=node(e.b,e.to??e.support)
  if(x===y)continue
  assert(graph.get(x)?.some(q=>node(q.b,q.to)===y),e.id)
  assert.equal(!!graph.get(y)?.some(q=>node(q.b,q.to)===x),!e.oneWay,e.id)
  directions+=e.oneWay?1:2;forbidden+=Number(!!e.oneWay)
 }
 for(const k of keys){
  const list=pages.get(k)??[],ports=links.get(k)??{}
  for(const [id,targets] of Object.entries(ports))for(const target of targets)assert(links.get(target)?.[id].includes(k))
  for(const mode of ['walk','drive']){
   const profile={mode},dummy=pose([0,0],'none'),{graph}=graphOf(list,dummy,dummy,profile)
   const ids=Object.keys(ports).filter(id=>id.startsWith('lane:')===(mode==='drive'))
   // Compare a label-correcting queue with a settled shortest-path traversal, including signal waits.
   function solve(start,closed,ordered){
    const labels=new Map(),queue=[{id:start,seconds:0,first:null,gate:null}]
    while(queue.length){
     if(ordered)queue.sort((a,b)=>b.seconds-a.seconds)
     const q=queue.pop(),name=q.id+'/'+q.gate
     if((labels.get(name)?.seconds??Infinity)<=q.seconds)continue
     labels.set(name,q)
     for(const e of graph.get(q.id)??[]){
      if(e.id===closed)continue
      let wait=0
      if(e.signal&&e.signal[0]>=0&&e.gate!==q.gate){
       const phase=(q.seconds+e.signal[0]*33+e.signal[1])%66
       if(phase>=27.5)wait=66-phase
      }
      queue.push({id:node(e.b,e.to),seconds:q.seconds+wait+e.seconds,gate:e.gate,first:q.first??e.id})
     }
    }
    const result=new Map()
    for(const q of labels.values())if((result.get(q.id)?.seconds??Infinity)>q.seconds)result.set(q.id,q)
    return result
   }
   for(const start of ids){
    const bans=new Set([null])
    for(const closed of bans){
     const a=solve(start,closed,true),b=solve(start,closed,false)
     for(const end of ids){
      assert(a.get(end)?.seconds===b.get(end)?.seconds||Math.abs(a.get(end)?.seconds-b.get(end)?.seconds)<1e-8)
      if(!closed){pairs++;if(a.get(end)?.first)bans.add(a.get(end).first)}
      else closures++
     }
    }
   }
  }
 }
 const result={audit,municipal,directions,forbidden,pairs,closures,splits:edges.length,excluded}
 writeFileSync(join(out,'coverage.json'),JSON.stringify(result))
 return {...result,municipal:municipal.length,excluded:excluded.length}
}
