import {readFileSync} from 'node:fs'
import {listings} from '../../../../src/things/phone-network-and-numbers/directory.ts'
import {fromRows} from '../../../../src/things/uw-course-timetable/source.ts'
import {edition} from '../../../../src/things/events-calendar/catalogue.ts'
import {load} from '../../wishlist.mjs'
const data=f=>JSON.parse(readFileSync(f))
const tally=(rows,key)=>Object.fromEntries(Object.entries(Object.groupBy(rows,key)).map(([k,v])=>[k,v.length]))
console.log('Consumers',load().filter(i=>i.deps.includes('in-game-web')).map(i=>i.id))
console.log('Directory',listings.size,tally([...listings.keys()],k=>JSON.parse(k)[0]))
const {networks,sites}=data('public/assets/things/banking-and-cards/coverage.json')
console.log('Banking',tally(networks,n=>n.kind),new Set(sites.map(s=>s.network)).size,tally(sites,s=>s.city),
  sites.filter(s=>s.counter).length,sites.reduce((n,s)=>n+(s.machines??0),0))
const path='src/things/uw-course-timetable/data/'
for(const term of ['1265','1269','1271','1275']){
  const rows=fromRows(term,data(path+term+'.json'),data(path+'manifest.json').pages)
  console.log(term,rows.length,tally(rows,r=>r.site),new Set(rows.map(r=>[r.level,r.subject,r.catalogue].join('/'))).size)
  if(term==='1269')console.log(rows[0])
}
const t=Date.parse('2026-09-17T21:03Z')
const events=edition(2026).filter(e=>e.public&&e.open>=t&&e.open<t+7*86400000)
console.log('Public starts in seven days',tally(events,e=>e.city),events.map(e=>e.id))
const {venues,interior}=await import('../../../../tests/world.mjs')
const shops=venues.filter(l=>l.b.shop)
const products=shops.flatMap(l=>{
  const r=interior(l,1)
  return [...new Set([...r.activity.points.cells.values()].flat())].filter(p=>p.product)
    .map(p=>({branch:l.b.id,product:p.product,till:p.till}))
})
console.log('Level 1 shops, serving shops, products by counter',shops.length,new Set(products.map(p=>p.branch)).size,products.length,tally(products,p=>p.product))
console.log('Shared kitchen',products.filter(p=>p.branch===39606010))
