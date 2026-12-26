// Run from source with a new sibling directory, or a completed city survey and --offline.
// These are audit candidates. Only the inventory can approve a placement or alias.
import {read} from '../spec-city-tree-inventory/survey.mjs'
import {readFileSync,readdirSync} from 'node:fs'
import {insideWorld,distSq,segments} from '../../../../src/geo.ts'
import {canopy,trunkRadius} from '../../../../src/canopy.ts'

const {trees,streets}=JSON.parse(readFileSync('public/assets/campus.json'))
const aliases=Map.groupBy(trees.keys(),i=>trees[i].slice(0,2).map(m=>Math.round(100*m)).join())
const counts=(rows,f)=>Object.entries(Object.groupBy(rows,f)).map(([k,v])=>[k,v.length]).sort()
const cells=[]
for(const city of ['w','k']){
  const rows=read(city)
  const live=rows.filter(r=>r.STATUS===(city==='w'?'Existing':'ACTIVE'))
  const candidates=rows.filter(r=>[r.latin,r.common,r.SPECIES_GENUS].some(n=>/amelanch|amelanche|serviceberry|juneberry|shadbush|saskatoon/i.test(n)))
  const named=live.filter(r=>/^Amelan(chier|cheir)\b/i.test(r.latin)&&/serviceberry/i.test(r.common))
  const sizes=named.map(r=>r.d).filter(d=>d>0).sort((a,b)=>a-b)
  const local=named.filter(r=>insideWorld(...r.p.map(n=>n/100)))
  const paired=r=>aliases.has(r.p.join())
  const bySite=Map.groupBy(live,r=>r.p.join())
  const cell=r=>r.p.map(cm=>Math.floor(cm/25600)).join()
  cells.push(...named.map(cell))
  console.log(city,JSON.stringify({
    status:counts(candidates,r=>r.STATUS),
    review:candidates.filter(r=>bySite.get(r.p.join())?.includes(r)&&!named.includes(r)).map(r=>[r.id,r.latin,r.common]),
    named:named.length,labels:counts(named,r=>[r.latin,r.common].join(' / ')),
    locations:counts(named,r=>r.TREE_TYPE??r.LOCATION),sites:counts(named,r=>r.p.join()).length,
    coincident:named.filter(r=>bySite.get(r.p.join()).length>1).map(r=>r.id),
    sizes:[sizes.length,sizes[0],sizes.at(-1)],zero:named.filter(r=>r.d===0).length,missing:named.filter(r=>r.d===null).length,
    cells:new Set(named.map(cell)).size,inside:local.length,matched:named.filter(paired).length,insideMatched:local.filter(paired).length
  }))
  if(city==='k'){
    const r=named.find(r=>r.id===197199)
    if(r)console.log('Kitchener control',r.GLOBALID_1,r.p,r.latin,r.d,cell(r))
    continue
  }
  const walks=streets.flatMap((s,i)=>[...segments(s.p)].map(([a,b])=>({i,a,b,w:s.w,type:s.type,surface:s.surface})))
  for(const r of local.filter(paired))for(const i of aliases.get(r.p.join())){
    const t=trees[i],[x,z]=t
    const near=walks.map(s=>({...s,edge:Math.sqrt(distSq(x,z,s.a,s.b))-s.w/2})).sort((a,b)=>a.edge-b.edge)
    console.log('control',JSON.stringify({id:r.id,i,t,d:r.d,latin:r.latin,fit:canopy(t),radius:trunkRadius(t),near:near.slice(0,2)}))
  }
}
const items=readdirSync('design/wishlist').flatMap(f=>JSON.parse(readFileSync('design/wishlist/'+f)))
console.log('total',cells.length,'cells',new Set(cells).size,'peak',Math.max(...counts(cells,k=>k).map(([,n])=>n)),
  'legacy',trees.length,'direct readers',items.filter(r=>r.deps.includes('tree-serviceberry')).map(r=>r.id))
