// Run in source with Node 24. Addresses are point observations, not footprint IDs.
import {readFileSync} from 'node:fs'
import {plan,data,phys} from '../../../../tests/world.mjs'
import {homeEntries} from '../../../../src/city-homes.ts'
import {local,insideWorld,inRing} from '../../../../src/geo.ts'
import {load} from '../../wishlist.mjs'
import {parse} from '../../../things/building-classification/pages.mjs'
const read=f=>parse(readFileSync('public/assets/things/building-classification/placements/footprints/'+f))
const rows=[...new Map(read('manifest.json').cells.flatMap(c=>read(c.file).rows.map(r=>[r.id,r]))).values()]
const tally=(a,f)=>Object.fromEntries(Object.entries(Object.groupBy(a,f)).map(([k,v])=>[k,v.length]))
const homes=rows.filter(r=>r.attributes.type==='detached')
const byId=new Map(plan.layouts.map(l=>[l.b.id,l]))
const joined=homes.map(r=>byId.get(r.attributes.legacy)).filter(Boolean)
const wings=joined.filter(l=>l.b.city?.wing)
const garages=joined.filter(l=>l.b.city?.garage)
console.log(data.date,plan.layouts.length,rows.length,tally(rows,r=>r.city),tally(homes,r=>r.attributes.style),
 tally(homes,r=>r.attributes.basis.era.confidence),load().filter(i=>i.deps.includes('house-split-level-raised-ranch')).map(i=>i.id))
for(const a of [joined,wings,garages,wings.filter(l=>l.b.city.garage)])
 console.log(a.length,'front inside',a.filter(l=>l.b.city?.front&&insideWorld(...l.b.city.front)).length,'doors',a.reduce((n,l)=>n+l.doors.length,0))
const f=n=>+n.toFixed(4)
for(const [name,lon,lat] of [['325',-80.54815154681934,43.46131494104743],['347',-80.55069463906223,43.46014258179456],
 ['254',-80.5084418603115,43.48076677435328],['462',-80.53990823188272,43.41855515882203],['121',-80.47172276565092,43.40806639421787],['37',-80.4664358076363,43.41326623134405]]){
 const x=(lon+80.542)*80920,z=(43.47-lat)*111110
 console.log(name,f(x),f(z),insideWorld(x,z),plan.layouts.filter(({b})=>inRing(x,z,b.p)&&!b.holes?.some(h=>inRing(x,z,h))).map(l=>l.b.id))
}
const l=byId.get(555301846),b=l.b
console.log('owner',rows.find(r=>r.attributes.legacy===b.id)?.attributes.style,b.city.wall.toString(16),b.city.roof.toString(16),l.doors.length)
console.log('area',f(Math.abs(b.p.reduce((s,[x,z],i)=>{const [u,v]=b.p[(i+1)%b.p.length];return s+x*v-z*u},0))/2))
for(const e of l.edges)for(const d of homeEntries(b,e)){
 console.log(e.a,e.b,e.length,e.yaw,d)
 for(const v of [0,.5,2,5]){
  const [x,z]=local(e.x,e.z,e.yaw,d.x,v),y=phys.height(x,z)
  console.log(v,...[x,y,z].map(f),phys.blocked(x,y+.2,z),phys.wet(x,z))
 }
}
for(const i of [5509,6408]){
 const s=data.streets[i],[[x,z],[u,v]]=s.p
 console.log(i,s.type,s.w,s.p,f(Math.hypot(x-u,z-v)))
 for(const t of [0,.25,.5,.75,1]){
  const a=x+t*(u-x),c=z+t*(v-z),y=phys.height(a,c)
  console.log(t,f(y),phys.blocked(a,y+.2,c),phys.wet(a,c))
 }
}
