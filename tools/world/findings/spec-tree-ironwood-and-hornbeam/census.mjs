// From source, give a fresh absolute sibling directory for the municipal pages.
// Repeat with the same directory and --offline for a disconnected replay.
import {read} from '../spec-city-tree-inventory/survey.mjs'
import {readFileSync,readdirSync} from 'node:fs'
import {insideWorld} from '../../../../src/geo.ts'
import {hash} from '../../../../src/things/material-library/catalog.ts'
import {canopy,trunkRadius} from '../../../../src/canopy.ts'
const trees=JSON.parse(readFileSync('public/assets/campus.json')).trees
const index=new Map(trees.map(([x,z],i)=>[[x,z].map(v=>Math.round(v*100)).join(),i]))
const dependents=readdirSync('design/wishlist').flatMap(f=>JSON.parse(readFileSync('design/wishlist/'+f))).filter(x=>x.deps.includes('tree-ironwood-and-hornbeam'))
console.log('direct dependents',dependents.map(x=>x.id))
const count=(rows,key)=>Object.fromEntries(Object.entries(Object.groupBy(rows,key)).map(([k,v])=>[k,v.length]))
const point=r=>r.p.join()
for(const city of ['w','k']){
 const all=read(city),live=all.filter(r=>r.STATUS===(city==='w'?'Existing':'ACTIVE'))
 const names=r=>[r.latin,r.common,r.SPECIES_GENUS].join('|')
 const select=r=>/ostrya|carpinus|hornbea|hop.horn|ironwood|musclewood|blue.beech/i.test(names(r))
 const family=r=>/^(Carpinus|Ostrya) /.test(r.latin)
 const rows=live.filter(family),anchors=count(live,point)
 console.log('other live matches',count(live.filter(r=>select(r)&&!family(r)),names))
 console.log('all family by status',count(all.filter(family),r=>r.STATUS))
 console.log('standing',rows.length,'distinct',new Set(rows.map(point)).size,'shared with live',rows.filter(r=>anchors[point(r)]>1).length)
 for(const [name,group] of Object.entries(Object.groupBy(rows,names)).sort()){
  const cm=group.map(r=>r.d).filter(d=>d>0).sort((a,b)=>a-b)
  console.log(name,group.length,'positive, min, lower median, max, <3, >90',cm.length,cm[0],cm[Math.floor((cm.length-1)/2)],cm.at(-1),cm.filter(n=>n<3).length,cm.filter(n=>n>90).length,'missing',count(group.filter(r=>!(r.d>0)),r=>r.d),count(group,r=>r.TREE_TYPE??r.LOCATION))
  const example=group[0]
  console.log('example',example.ASSET_ID??example.GLOBALID_1,example.p,example.d)
 }
 const id=r=>city==='w'?'w-'+r.id:'k-'+r.GLOBALID_1.toLowerCase().replace(/[{}]/g,'')
 console.log('no legacy override',count(rows,r=>r.latin+(hash(id(r),'variant')<2**31?' A':' B')))
 console.log('removal dates',rows.filter(r=>r.REMOVED_DATE!=null).map(r=>[id(r),new Date(r.REMOVED_DATE).toISOString(),r.REMOVED_REASON]))
 const local=rows.filter(r=>insideWorld(...r.p.map(n=>n/100)))
 console.log('inside',local.length,'same centimetre',local.filter(r=>index.has(point(r))).length)
 console.log('local by name',count(local,r=>r.latin),'matched',count(local.filter(r=>index.has(point(r))),r=>r.latin))
 for(const r of local){
  const i=index.get(point(r)),t=trees[i]
  console.log(r.id,r.latin,r.p,r.d,i,t,t&&canopy(t),t&&trunkRadius(t))
 }
}
