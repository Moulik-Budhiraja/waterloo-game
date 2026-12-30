// Node 24 from source. Supply a fresh sibling directory, or the same directory with --offline.
import {readFileSync,readdirSync} from 'node:fs'
import {read} from '../spec-city-tree-inventory/survey.mjs'
import {insideWorld} from '../../../../src/geo.ts'
import {trunkRadius} from '../../../../src/canopy.ts'

const trees=JSON.parse(readFileSync('public/assets/campus.json')).trees
const legacy=new Map(trees.map(([x,z],i)=>[[x,z].map(v=>Math.round(v*100)).join(),i]))
const count=(rows,key)=>Object.fromEntries(Object.entries(Object.groupBy(rows,key)).sort().map(([k,v])=>[k,v.length]))
const genus=r=>/^sorbus(?:\s|$)/i.test(r.latin?.trim())
const local=r=>r.p&&insideWorld(...r.p.map(n=>n/100))
const cell=r=>r.p.map(v=>Math.floor(v/25600)).join()
const tuple=r=>r.latin+' / '+r.common
const live=[]
function summary(rows){
 const d=rows.map(r=>r.d).filter(v=>v>0)
 const sum=d.reduce((a,b)=>a+b,0),cells=count(rows,cell)
 return {n:rows.length,positive:d.length,sum,mean:sum/d.length,min:Math.min(...d),max:Math.max(...d),
  missing:count(rows.filter(r=>!(r.d>0)),r=>r.d),locations:count(rows,r=>r.TREE_TYPE??r.LOCATION),
  cells:Object.keys(cells).length,peak:Math.max(...Object.values(cells)),
  unique:new Set(rows.map(r=>r.p.join())).size,inside:rows.filter(local).length,
  paired:rows.filter(r=>local(r)&&legacy.has(r.p.join())).length}
}
for(const city of ['w','k']){
 const all=read(city),active=all.filter(r=>r.STATUS===(city==='w'?'Existing':'ACTIVE'))
 const rows=active.filter(genus),others=active.filter(r=>!genus(r)&&(/mountain[ -]?ash/i.test(r.common)||/^sorbus$/i.test(r.SPECIES_GENUS)))
 console.log(city,count(all.filter(genus),r=>r.STATUS),count(rows,tuple),summary(rows))
 console.log('other labels',count(others,tuple),'dated removal',rows.filter(r=>r.REMOVED_DATE!=null).length)
 const occupants=count(active,r=>r.p.join())
 console.log('shared active points',rows.filter(r=>occupants[r.p.join()]>1).map(r=>r.id))
 const controls=new Set()
 for(const r of rows){
  const i=legacy.get(r.p.join())
  if(local(r)||!controls.has(tuple(r))){
   controls.add(tuple(r))
   console.log('control',JSON.stringify([r.id,r.GLOBALID_1,r.p,r.latin,r.common,r.d,i,trees[i],trees[i]&&trunkRadius(trees[i])]))
  }
 }
 live.push(...rows)
}
console.log('combined',summary(live))
console.log('dependents',readdirSync('design/wishlist').flatMap(f=>JSON.parse(readFileSync('design/wishlist/'+f)))
 .filter(item=>item.deps.includes('tree-mountain-ash')).map(item=>item.id))
