import {node,distance} from '../../../src/things/navigation/search.ts'
import {carriageways} from './municipal.mjs'
import {Traffic,Lane} from '../../../src/traffic.ts'
import {key} from '../../../src/things/world-streaming/index.ts'

// Use the same fitted junction entries, arc lengths and bend speed limits as Traffic.
export function lanes(data,pages){
 const roads=new Traffic({plan:{data}},undefined,3,true).lanes
 for(const road of carriageways(data))roads.push(new Lane(road,roads.length))
 const cuts=roads.map(l=>new Set(l.dist))
 const add=(e,k)=>{
  const list=pages.get(k)??[]
  list.push(e);pages.set(k,list)
 }
 for(const l of roads){
  const row=l.index,support='lane:'+row
  for(const t of [...l.turns,...l.tail?[l.tail]:[]]){
   if(t.at>l.length&&l.tail?.to===t.to)continue
   cuts[row].add(t.at);cuts[t.to].add(t.enter)
   const a=l.at(t.at),b=roads[t.to].at(t.enter)
   add({id:'turn:'+row+':'+t.at+':'+t.to,row,kind:'turn',surface:'asphalt',support,to:'lane:'+t.to,
    a,b,start:t.at,end:t.enter,oneWay:true,width:3.2,limit:Math.min(l.line.speed,roads[t.to].line.speed)},key(...a))
  }
 }
 for(const l of roads){
  const row=l.index,split=cuts[row],stops=new Map(),points=new Map()
  for(const [i,[s,g,o]] of l.line.stops.entries()){
   const hold=Math.max(0,Math.min(s-2.368-.59,(l.entries[i]??Infinity)-.8))
   split.add(hold);split.add(s)
   stops.set(hold,{gate:'stop:'+row+':'+i,signal:[g,o],line:s,entry:l.entries[i]})
  }
  for(let i=1;i<l.dist.length;i++){
   const a=l.line.p[i-1],b=l.line.p[i]
   for(let j=0;j<2;j++){
    const low=Math.min(a[j],b[j]),high=Math.max(a[j],b[j])
    for(let n=(Math.floor(low/256)+1)*256;n<high;n+=256){
     const s=l.dist[i-1]+(n-a[j])/(b[j]-a[j])*(l.dist[i]-l.dist[i-1])
     const p=l.at(s);p[j]=n;points.set(s,p);split.add(s)
    }
   }
  }
  const ordered=[...split].sort((a,b)=>a-b)
  for(let i=1;i<ordered.length;i++){
   const start=ordered[i-1],end=ordered[i],a=points.get(start)??l.at(start),b=points.get(end)??l.at(end)
   if(end-start<1e-9)continue
   const mid=(start+end)/2,j=l.find(mid)
   add({id:'drive:'+row+':'+Math.round(start*1000)+':'+i,row,start,end,a,b,support:'lane:'+row,
    name:l.line.name,municipal:l.line.municipal,sourceRow:l.line.sourceRow,direction:l.line.direction,kind:'drive',surface:'asphalt',width:l.line.width??3.2,oneWay:true,limit:l.speeds[j],...stops.get(start)},key(...l.at(mid)))
  }
 }
 return roads
}
export function ports(pages,tiles){
 const links=new Map(),out=new Map()
 for(const k of tiles)for(const e of pages.get(k)??[]){
  for(const [p,s] of [[e.a,e.support],[e.b,e.to??e.support]]){
   const id=s+'@'+p.map(n=>n.toFixed(8)).join(',')
   const set=links.get(id)??new Set()
   set.add(k);links.set(id,set)
  }
 }
 for(const [id,set] of links)if(set.size>1)for(const k of set){
  const list=out.get(k)??{}
  list[id]=[...set].filter(q=>q!==k).sort();out.set(k,list)
 }
 return out
}

// For each incoming port, store shortest unconstrained distances and the local
// edge indices that witness them. Live restrictions can only increase these
// distances. Turns remain explicit even when the join is zero metres.
export function shortcuts(edges,links){
 const graph=new Map(),targets=Object.keys(links),result={}
 const add=(a,b,i,d)=>{
  const list=graph.get(a)??[]
  list.push([b,i,d]);graph.set(a,list)
 }
 edges.forEach((e,i)=>{
  const a=node(e.a,e.support),b=node(e.b,e.to??e.support),d=distance(e.a,e.b)
  add(a,b,i+1,d)
  if(!e.oneWay)add(b,a,-i-1,d)
 })
 for(const start of targets){
  const queue=[{id:start,d:0}],seen=new Map(),paths=[]
  while(queue.length){
   const q=queue.pop()
   if(seen.has(q.id))continue
   seen.set(q.id,q)
   if(q.id!==start&&links[q.id]){
    const path=[]
    for(let p=q;p.prev;p=p.prev)path.push(p.i)
    paths.push([targets.indexOf(q.id),q.d,path.reverse()])
   }
   for(const [id,i,cost] of graph.get(q.id)??[]){
    if(seen.has(id))continue
    const d=q.d+cost
    let lo=0,hi=queue.length
    while(lo<hi){const m=(lo+hi)>>1;if(queue[m].d>d)lo=m+1;else hi=m}
    queue.splice(lo,0,{id,d,i,prev:q})
   }
  }
  result[start]=paths
 }
 return result
}
