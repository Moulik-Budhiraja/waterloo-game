// Node 24, from source. Pass a new sibling directory or a saved city inventory directory and --offline.
import {readFileSync,readdirSync} from 'node:fs'
import {read} from '../spec-city-tree-inventory/survey.mjs'
import {distSq,segments} from '../../../../src/geo.ts'
import {canopy,trunkRadius} from '../../../../src/canopy.ts'

const {trees,streets}=JSON.parse(readFileSync('public/assets/campus.json'))
const at=new Map(trees.map(([x,z],i)=>[[x,z].map(v=>Math.round(100*v)).join(),i]))
const groups=(rows,key)=>Object.entries(Object.groupBy(rows,key)).map(([k,v])=>[k,v.length]).sort((a,b)=>b[1]-a[1])
const sums=rows=>{
 const sizes=rows.map(r=>r.d).filter(d=>d>0)
 return {total:rows.length,positive:sizes.length,sum:sizes.reduce((a,b)=>a+b,0),
  nulls:rows.filter(r=>r.d===null).length,zero:rows.filter(r=>r.d===0).length,
  range:[Math.min(...sizes),Math.max(...sizes)]}
}
for(const city of ['w','k']){
 const waterloo=city==='w'
 const rows=read(city).filter(r=>r.STATUS===(waterloo?'Existing':'ACTIVE'))
 const named=rows.filter(r=>/^Acer platanoides(?: |$)/i.test(r.latin))
 const keys=new Set(named.map(r=>waterloo?r.id:r.GLOBALID_1.toLowerCase()))
 console.log('individuals',keys.size,sums(named))
 console.log('labels',groups(named,r=>[r.latin,r.common].join(' | ')))
 console.log('site',groups(named,r=>r.TREE_TYPE??r.LOCATION))
 const street=rows.filter(r=>waterloo?r.TREE_TYPE==='Street':r.LOCATION==='BOULEVARD')
 console.log('leaders',groups(street,r=>r.latin?.trim().toLowerCase().split(/\s+/).slice(0,2).join(' ')).slice(0,3))
 console.log('unique cm positions',groups(named,r=>r.p.join()).length,'exact tuple candidates',named.filter(r=>at.has(r.p.join())).length)
 if(!waterloo)continue
 console.log('ordinary',sums(named.filter(r=>r.common==='Maple, norway')))
 console.log('conflicts',named.filter(r=>!/^Maple, norway/.test(r.common)).map(r=>r.id))
 const site=named.find(r=>r.id===10300857)
 if(!site){console.log('Lester record changed');continue}
 const i=at.get(site.p.join()),t=trees[i]
 console.log('Lester',site.id,site.p,site.d,site.latin,site.common,i,t)
 if(!t)continue
 const [x,z]=t
 const edges=streets.flatMap(s=>[...segments(s.p)].map(([a,b])=>[Math.sqrt(distSq(x,z,a,b))-s.w/2,s.type,s.w,a,b]))
 console.log('fit',canopy(t),trunkRadius(t),'nearest street edges',edges.sort((a,b)=>a[0]-b[0]).slice(0,3))
}
const items=readdirSync('design/wishlist').flatMap(n=>JSON.parse(readFileSync('design/wishlist/'+n)))
console.log('trees',trees.length,'direct dependents',items.filter(i=>i.deps.includes('tree-norway-maple')).map(i=>i.id))
