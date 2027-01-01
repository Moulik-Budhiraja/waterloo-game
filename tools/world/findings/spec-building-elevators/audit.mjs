// Run with Node 24 from source. Counts registrations, not successful rides.
import {readFileSync,readdirSync} from 'node:fs'
import {venues,interior,data} from '../../../../tests/world.mjs'
import {storeys} from '../../../../src/levels.ts'
import {calls} from '../../../../src/things/reach-and-press/surfaces.ts'
import {parts} from '../../../../src/things/reach-and-press/fit.ts'
import {parse} from '../../../things/building-classification/pages.mjs'
const root='public/assets/things/building-classification/placements/footprints/'
const read=p=>parse(readFileSync(root+p))
const rows=readdirSync(root+'pages').sort().flatMap(f=>{
  const c=read('pages/'+f).payload.cell
  return c?read(c.file).rows:[]
})
const unique=[...new Map(rows.map(r=>[r.id,r])).values()]
const counts=(a,key)=>Object.fromEntries(Object.entries(Object.groupBy(a,key)).map(([k,v])=>[k,v.length]))
const lookup=new Map(data.blocks.map(b=>[String(b.id),b]))
const ids=r=>r.aliases.filter(a=>a.source==='campus').map(a=>a.feature)
const height=r=>Math.max(r.attributes.storeys,...ids(r).map(i=>lookup.get(i)?.levels??0))
const tall=unique.filter(r=>height(r)>3)
const floors=[],list=[]
for(const l of venues)for(const n of storeys(l)){
  const r=interior(l,n),id=String(l.b.id)
  floors.push({id,n,count:r.elevators.length})
  for(const e of r.elevators){
    const points=calls.get(e)??[]
    list.push({id,n,code:l.b.ref,name:e.name,stops:e.stops,peer:e.peer?.stops,
      buttons:points.map(p=>parts.get(p)?.center.toArray()),anchor:[e.x,r.y,e.z,e.angle]})
  }
}
const has=r=>ids(r).some(i=>list.some(q=>q.id===i))
const existing=tall.filter(has),add=tall.filter(r=>!has(r))
const pending=r=>ids(r).some(i=>['roof','construction'].includes(lookup.get(i)?.kind))
const now=add.filter(r=>!pending(r))
// Join the through car, retain Arts' extra side and split the PSE twin
// from its single. Four controls in the Museum are on opposite jambs.
const banks=Object.groupBy(list,e=>e.name==='Museum'?'Museum':
  [e.id,e.name,e.code==='PSE'?e.buttons.length:''].join('/'))
const twins=Object.keys(banks).filter(k=>k!=='Museum'&&banks[k].some(q=>q.buttons.length===4))
const summary={banks:Object.keys(banks).length,twins,pending:add.filter(pending).map(r=>[r.id,height(r)]),current:now.length,
  nowStops:now.reduce((n,r)=>n+height(r),0),nowVariants:counts(now,r=>height(r)>=9?'pair':'single'),
  nowUse:counts(now,r=>r.attributes.type),currentCity:counts(tall.filter(r=>!pending(r)),r=>r.city),
  existingTall:tall.filter(has).map(r=>r.attributes.name),existingButtons:list.reduce((n,q)=>n+q.buttons.length,0),
  cellReferences:rows.length,unique:unique.length,classified:unique.filter(r=>r.attributes.storeys>3).length,
  blocks:data.blocks.length,legacy:data.blocks.filter(b=>b.levels>3).length,
  missing:data.blocks.filter(b=>!unique.some(r=>ids(r).includes(String(b.id)))).length,
  tall:tall.length,city:counts(tall,r=>r.city),use:counts(tall,r=>r.attributes.type),
  basis:counts(tall,r=>r.attributes.basis.storeys.confidence),maximum:Math.max(...tall.map(height)),
  venues:venues.length,floors:floors.length,served:floors.filter(q=>q.count).length,entries:list.length,
  ids:new Set(list.map(q=>q.id)).size,peer:list.filter(q=>q.peer).length,buttons:counts(list,q=>q.buttons.length),
  existing:existing.length,extra:unique.filter(r=>has(r)&&height(r)<=3).length,
  add:add.length,addStops:add.reduce((n,r)=>n+height(r),0),variants:counts(add,r=>height(r)>=9?'pair':'single'),
  sample:add.filter(r=>r.attributes.type==='apartment').slice(0,1).map(r=>[r.id,r.attributes.name,height(r)]),
  lib:list.find(e=>e.code==='LIB'&&e.n===2)}
console.log(JSON.stringify(summary,null,2))
if(process.argv.includes('--details'))console.log(JSON.stringify({list,add:add.map(r=>[r.id,height(r),r.attributes.type])}))
const paths=['src','tools','tests','public'].flatMap(d=>readdirSync(d,{recursive:true}).map(p=>d+'/'+p))
 .filter(p=>/\.(ts|mjs|py|css|html)$/.test(p)&&!p.includes('/spec-building-elevators/')).sort()
const match=/\belevators?\b|\blift(?:At|Available|Path|Calls|Name|Panel|Id|ing|s)?\b|selectedLift|onLiftTransfer|closeLift|callButtons|data-stop|#stops|\.choose\(level/i
console.log(["index.html","package.json","tools/build.mjs","tools/signage.mjs",...paths.filter(p=>match.test(readFileSync(p,'utf8')))].join('\n'))
