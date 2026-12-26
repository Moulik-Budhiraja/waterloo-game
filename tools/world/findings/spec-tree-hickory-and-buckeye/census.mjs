// From source, give a fresh absolute sibling directory for the ArcGIS survey.
// Reuse the directory with --offline to verify the same pages again.
import {read} from '../spec-city-tree-inventory/survey.mjs'
import {readFileSync,readdirSync} from 'node:fs'
import {insideWorld} from '../../../../src/geo.ts'
import {hash} from '../../../../src/things/material-library/catalog.ts'
import {trunkRadius} from '../../../../src/canopy.ts'

const trees=JSON.parse(readFileSync('public/assets/campus.json')).trees
const legacy=Map.groupBy(trees.keys(),i=>trees[i].slice(0,2).map(v=>Math.round(100*v)).join())
const items=readdirSync('design/wishlist').flatMap(name=>JSON.parse(readFileSync('design/wishlist/'+name)))
console.log('consumers',items.filter(i=>i.deps.includes('tree-hickory-and-buckeye')).map(i=>i.id))
const counts=(rows,f)=>Object.fromEntries(Object.entries(Object.groupBy(rows,f)).sort().map(([k,g])=>[k,g.length]))
const point=r=>r.p?.join()
const family=r=>/^(Carya|Aesculus)\b/i.test(r.latin)
const allStanding=[],selected=[]
for(const city of ['w','k']){
  const rows=read(city),waterloo=city==='w'
  const standing=rows.filter(r=>r.STATUS===(waterloo?'Existing':'ACTIVE'))
  const living=standing.filter(family)
  const id=r=>waterloo?'w-'+r.id:'k-'+r.GLOBALID_1.toLowerCase().replace(/[{}]/g,'')
  const names=r=>[r.latin,r.common,r.SPECIES_GENUS].join('|')
  const local=living.filter(r=>r.p&&insideWorld(...r.p.map(x=>x/100)))
  console.log('other names',counts(standing.filter(r=>!family(r)&&/carya|aesculus|hickory|buckeye|chestnut/i.test(names(r))),names))
  console.log('statuses',counts(rows.filter(family),r=>r.STATUS))
  console.log('standing',living.length,'unique IDs',new Set(living.map(id)).size,'locations',counts(living,r=>r.TREE_TYPE??r.LOCATION))
  console.log('removal dates',living.filter(r=>r.REMOVED_DATE!=null).map(id))
  for(const [key,g] of Object.entries(Object.groupBy(living,names)).sort()){
    const cm=g.map(r=>r.d).filter(d=>d>0).sort((a,b)=>a-b)
    console.log(key,g.length,counts(g,r=>hash(id(r),'variant')<2**31?'A':'B'),
      'positive, min, max, <3, >90',cm.length,cm[0],cm.at(-1),cm.filter(d=>d<3).length,cm.filter(d=>d>90).length,
      'missing',counts(g.filter(r=>!(r.d>0)),r=>r.d),'sites',counts(g,r=>r.TREE_TYPE??r.LOCATION))
    const example=g.find(r=>r.PARK==='VICTORIA PARK')??g.find(r=>r.LOCATION==='CITY PARK')??g[0]
    console.log('sample',id(example),example.id,example.p,example.d,example.PARK)
  }
  console.log('inside',local.length,'exact inside',local.filter(r=>legacy.has(point(r))).length,'all exact',living.filter(r=>legacy.has(point(r))).length)
  for(const r of local){
    const indices=legacy.get(point(r))??[]
    console.log(id(r),r.latin,r.TREE_TYPE,r.p,r.d,JSON.stringify(indices.map(i=>[i,trees[i],trunkRadius(trees[i])])))
  }
  allStanding.push(...standing)
  selected.push(...living)
}
const anchors=counts(allStanding,point)
console.log('combined',selected.length,'no point',selected.filter(r=>!r.p).length,'shared with standing',selected.filter(r=>anchors[point(r)]>1).length)
for(const r of selected.filter(r=>anchors[point(r)]>1)){
  console.log('review',r.p,allStanding.filter(q=>point(q)===point(r)).map(q=>[q.ASSET_ID??q.GLOBALID_1,q.latin,q.d]))
}
