// Node 24 from the shared source. Count actual placements, including the non-shop rooms.
import {globSync,readFileSync} from 'node:fs'
import {load} from '../../wishlist.mjs'
import {venues,interior,data,navigation} from '../../../../tests/world.mjs'
import {storeys} from '../../../../src/levels.ts'
import {actions} from '../../../../tests/activity.mjs'
const rooms=[]
for(const l of venues)for(const level of storeys(l)){
  const r=interior(l,level)
  const registers=(r.items.entries.get('register')??[]).map(({elements:m})=>[m[12],m[13],m[14],Math.atan2(m[8],m[10])])
  const products=actions(r).filter(q=>q.product).map(q=>[q.label,q.product,...r.toRoom([q.x,q.z]),q.radius])
  const record={id:l.b.id,name:l.b.shop||l.b.name,shop:!!l.b.shop,level,registers,products}
  if([555850424,225058918].includes(l.b.id)){
    const nav=navigation(r,.1)
    const points=l.b.id===225058918?[1,4,7].flatMap(i=>[9.54,8.64,7.74].map(v=>[-30.21+i*2.181-.98,v])):
      [[-2.876,13.83],[-3.2895,13.647],[-5.2725,13.647],[-3.2895,14.547],[-3.2895,15.447]]
    record.navigation={doors:nav.doors,components:nav.doors.map(q=>nav.component(q,.28)),
      probes:points.map(q=>[q,nav.component(q),...r.world(...q)])}
    record.patrons=r.patrons.filter(s=>s.type==='counter').map(s=>r.toRoom(s.p))
  }
  rooms.push(record)
}
const histogram=counts=>Object.fromEntries(Object.entries(Object.groupBy(counts,x=>x)).map(([key,values])=>[key,values.length]))
function counts(a){
  return {floors:a.length,registers:histogram(a.map(r=>r.registers.length)),
    placements:a.flatMap(r=>r.registers).length,withProducts:a.filter(r=>r.products.length).length,
    products:a.flatMap(r=>r.products).length,
    noTill:a.filter(r=>r.products.length&&!r.registers.length).length,
    noOffer:a.filter(r=>!r.products.length&&r.registers.length).length}
}
const patterns={
  model:/['"]register['"]|\bcheckstand\(/,service:/\b(?:serveHere|serveShop|counterLabel|atTill)\b|\.counter\(|\.till\b/,
  consumption:/\.items\.entries|\.items\.(?:render|place|populate|add)|\bFurnishings\b|\bRoom\.prop\b|\bbuildInterior\b|\.purchase\(|\.charge\b/,
  probes:/\b(?:555850424|39606026|39606058|225058918|Waterloo Central Supermarket|Nuri Village)\b|#act\b|\.life\.offer\b|shops-(?:nuri|seats)/,
  data:/waterloo\.city\.1|\b(?:releaseRoom|clearGroup|ItemBatch)\b|(?:counter\.webp|self-check\.glb|signs\.json)/
}
const callers=Object.fromEntries(Object.keys(patterns).map(k=>[k,[]]))
for(const f of globSync(['src/**/*.ts','tests/**/*.mjs','tools/**/*.mjs','tools/**/*.py']).sort()){
  if(f.includes('/spec-checkout-counters-and-tills/'))continue
  const body=readFileSync(f,'utf8')
  for(const [k,re] of Object.entries(patterns))if(re.test(body))callers[k].push(f)
}
console.log(JSON.stringify({date:data.date,shopRows:data.shops.length,all:counts(rooms),shops:counts(rooms.filter(r=>r.shop)),
  consumers:load().filter(i=>i.deps.includes('checkout-counters-and-tills')).map(i=>i.id).sort(),
  callers,rooms:rooms.filter(r=>r.registers.length||r.products.length)},null,2))
