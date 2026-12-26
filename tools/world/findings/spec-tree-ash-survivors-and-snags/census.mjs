// Node 24 from source, with a fresh sibling sample path or the same path and --offline.
// Research only. Counts describe raw source records before any reviewed identity merges.
import {readFileSync,readdirSync} from 'node:fs'
import {read} from '../spec-city-tree-inventory/survey.mjs'
import {insideWorld} from '../../../../src/geo.ts'
const campus=JSON.parse(readFileSync('public/assets/campus.json')).trees
const legacy=new Map(campus.map(([x,z],i)=>[[x,z].map(v=>Math.round(v*100)).join(),i]))
const group=(rows,f)=>Object.fromEntries(Object.entries(Object.groupBy(rows,f)).map(([k,v])=>[k,v.length]).sort())
const local=r=>r.p&&insideWorld(...r.p.map(v=>v/100))
const ash=r=>/^fraxinus(?:\s|$)/i.test(r.latin?.trim())
const cell=r=>r.p.map(n=>Math.floor(n/25600)).join()
const key=r=>r.GLOBALID_1?.toLowerCase().replace(/[{}]/g,'')??String(r.id)
const bucket=r=>{
 let h=2166136261
 for(const b of Buffer.from('ash-v1\0'+(r.GLOBALID_1?'k:':'w:')+key(r)))h=Math.imul(h^b,16777619)
 return h>>>26
}
const combined=[]
for(const city of ['w','k']){
 const all=read(city),w=city==='w',rows=all.filter(ash)
 const live=rows.filter(r=>r.STATUS===(w?'Existing':'ACTIVE'))
 const sizes=live.map(r=>r.d).filter(d=>d>0),sum=sizes.reduce((a,b)=>a+b,0)
 const cells=group(live,cell)
 combined.push(...live)
 const same=Object.groupBy(live,r=>r.p.join())
 for(const members of Object.values(same).filter(group=>group.length>1))
  console.log('same point',members.map(r=>[key(r),r.id,r.p,r.latin,r.d]))
 console.log(city,rows.length,group(rows,r=>r.STATUS),live.length,group(live,r=>r.latin+' / '+r.common))
 console.log({positive:sizes.length,sum,mean:sum/sizes.length,min:Math.min(...sizes),max:Math.max(...sizes),
  missing:group(live.filter(r=>!(r.d>0)),r=>r.d),cells:Object.keys(cells).length,peak:Math.max(...Object.values(cells)),
  local:live.filter(local).length,paired:live.filter(r=>local(r)&&legacy.has(r.p.join())).length,
  sites:new Set(live.map(r=>r.p.join())).size,location:group(live,r=>r.TREE_TYPE??r.LOCATION),
  conflict:live.filter(r=>r.REMOVED_DATE!=null).length,
  other:all.filter(r=>!ash(r)&&(/^ash(?:,|$)/i.test(r.common)||/^fraxinus$/i.test(r.SPECIES_GENUS))).length,
  bands:group(live,r=>bucket(r)<1?'snag':bucket(r)<9?'decline':bucket(r)<17?'treated appearance':'full')})
 if(w){
  const coded=all.filter(r=>r.REMOVED_REASON==='EAB')
  console.log('EAB coded',coded.length,'dated',coded.filter(r=>r.REMOVED_DATE!=null).length,
   'dated ash',group(coded.filter(r=>ash(r)&&r.REMOVED_DATE!=null),r=>r.STATUS))
  console.log('review',all.filter(r=>!ash(r)&&/^ash(?:,|$)/i.test(r.common)).map(r=>[r.id,r.STATUS,r.common,r.latin]))
  const occupants=new Map(all.filter(r=>r.STATUS==='Existing').map(r=>[r.p.join(),r]))
  const overlaps=rows.filter(r=>r.STATUS==='Stumped'&&occupants.has(r.p.join()))
  console.log('same point with existing',overlaps.length,overlaps.slice(0,3).map(r=>{
   const o=occupants.get(r.p.join())
   return [r.id,r.p,r.REMOVED_REASON,r.d,o.id,o.latin,o.d]
  }))
  console.log('local histories',group(rows.filter(local),r=>r.STATUS))
  console.log('reasons',group(rows,r=>r.REMOVED_REASON))
  console.log('EAB',group(all.filter(r=>/EAB/i.test(r.REMOVED_REASON)),r=>r.STATUS+' '+ash(r)))
 }
 for(const r of live.filter(r=>[10305318,10353298,10304078,104373].includes(r.id))){
  const i=legacy.get(r.p.join())
  console.log('control',key(r),r.id,r.latin,r.d,r.p,i,campus[i],bucket(r))
 }
}
console.log('total',combined.length,'cells',Object.keys(group(combined,cell)).length)
console.log('dependents',readdirSync('design/wishlist').flatMap(f=>JSON.parse(readFileSync('design/wishlist/'+f)))
 .filter(row=>row.deps.includes('tree-ash-survivors-and-snags')).map(row=>row.id))
