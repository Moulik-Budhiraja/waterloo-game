// Node 24 from source with a new sibling cache as argument. Append --offline to replay.
import {read} from '../spec-city-tree-inventory/survey.mjs'
import {insideWorld} from '../../../../src/geo.ts'
import {hash} from '../../../../src/things/material-library/catalog.ts'
import {readFileSync,readdirSync} from 'node:fs'

const old = new Map(JSON.parse(readFileSync('public/assets/campus.json')).trees.map((t,i) =>
  [t.slice(0,2).map(v=>Math.round(v*100)).join(),[i,t]]))
const counts = (a,f) => Object.fromEntries(Object.entries(Object.groupBy(a,f)).map(([k,g])=>[k,g.length]))
const names = ['macrocarpa','alba','bicolor','imbricaria','muehlenbergii'].map(s=>'Quercus '+s)
for(const city of ['w','k']){
  const rows=read(city)
  const active=r=>r.STATUS===(city==='w'?'Existing':'ACTIVE')
  const live=rows.filter(active)
  const oaks=rows.filter(r=>names.includes(r.latin))
  const standing=oaks.filter(active)
  const local=standing.filter(r=>insideWorld(...r.p.map(n=>n/100)))
  const paired=local.filter(r=>old.has(r.p.join()))
  const sizes=standing.filter(r=>r.d>0).map(r=>r.d)
  const cells=counts(standing,r=>r.p.map(n=>Math.floor(n/25600)).join())
  console.log('raw oak tuples',counts(rows.filter(r=>/oak|quercus/i.test([r.latin,r.common].join())),r=>[r.latin,r.common].join('|')))
  for(const name of names)console.log(name,counts(oaks.filter(r=>r.latin===name),r=>r.STATUS))
  console.log({total:oaks.length,status:counts(oaks,r=>r.STATUS),standing:standing.length,
    locations:counts(standing,r=>r.TREE_TYPE??r.LOCATION),positive:sizes.length,zero:standing.filter(r=>r.d===0).length,
    missing:standing.filter(r=>r.d==null).length,min:Math.min(...sizes),max:Math.max(...sizes),
    under3:sizes.filter(n=>n<3).length,above90:sizes.filter(n=>n>90).length,
    cells:Object.keys(cells).length,peak:Math.max(...Object.values(cells)),
    inside:local.length,paired:paired.length})
  const key=r=>city==='w'?'w-'+r.id:'k-'+r.GLOBALID_1.toLowerCase().replace(/[{}]/g,'')
  console.log('before legacy overrides',counts(standing,r=>hash(key(r),'variant')<2**31?'A':'B'))
  for(const r of oaks.filter(r=>!/oak/i.test(r.common)))console.log('check names',key(r),r.latin,r.common,r.STATUS)
  const sites=Object.groupBy(live,r=>r.p.join())
  for(const r of standing){
    const site=sites[r.p.join()]
    if(site.length>1)console.log('coincident',r.p,site.map(a=>[a.id,a.latin]))
    if(local.includes(r)||r.d===Math.max(...sizes)||r===standing[0])
      console.log('sample',JSON.stringify([r.id,r.GLOBALID_1,r.latin,r.d,r.p,old.get(r.p.join())]))
  }
}
const dependents=readdirSync('design/wishlist').flatMap(f=>JSON.parse(readFileSync('design/wishlist/'+f)))
  .filter(i=>i.deps.includes('tree-bur-and-white-oaks'))
console.log('direct consumers',dependents.map(i=>i.id))
