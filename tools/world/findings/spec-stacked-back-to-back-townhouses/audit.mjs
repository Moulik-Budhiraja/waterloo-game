// Run with Node 24 from source. Count placement owners, not cell references.
import {readFileSync} from 'node:fs'
import {data,plan,phys,ground} from '../../../../tests/world.mjs'
import {insideWorld} from '../../../../src/geo.ts'
import {passageFrame} from '../../../../src/city-passages.ts'
import {load} from '../../wishlist.mjs'

const read=file=>parse(readFileSync('public/assets/things/building-classification/placements/footprints/'+file))
const refs=read('manifest.json').cells.flatMap(c=>read(c.file).rows)
const rows=[...new Map(refs.map(r=>[r.id,r])).values()]
const counts=(a,key)=>Object.fromEntries(Object.entries(Object.groupBy(a,key)).map(([k,v])=>[k,v.length]))
console.log(data.date,plan.layouts.length,refs.length,rows.length,counts(rows,r=>r.city))
console.log('consumers',load().filter(i=>i.deps.includes('stacked-back-to-back-townhouses')).map(i=>i.id))
console.log(counts(rows,r=>r.attributes.type))
console.log('terrace',counts(rows.filter(r=>r.attributes.cityStyle==='terrace'),r=>r.attributes.type))
console.log('explicit',rows.filter(r=>/stacked|back.to.back/i.test([r.attributes.type,r.attributes.style,r.attributes.subtype].join(' '))).length)
for(const id of [741767829,741767828,627465175]){
 const l=plan.layouts.find(l=>l.b.id===id),b=l.b
 const r=rows.find(r=>r.attributes.legacy===id),a=r.attributes
 console.log(r.id,a.type,a.style,a.storeys,a.unitCount,a.businessUnits,a.addresses,a.entrances,b.base,b.h,b.levels,l.doors.length)
 const q=b.city.ground
 if(!q)continue
 const {at,length}=passageFrame(q.p)
 let samples=0,fail=0
 for(const v of [-1.08,0,1.08])for(let u=-2;u<length+2;u+=.2){
   const [x,z]=at(u,v),y=ground.at(x,z)
   samples++
   if(!insideWorld(x,z)||plan.at(x,z)||phys.blocked(x,y+.061,z,.389,2.073)||ground.surface(x,z)===1||
     Math.abs(y-ground.at(...at(u+.2,v)))>=.036)fail++
 }
 console.log('passage',q.p,length,q.half*2,q.h,samples,fail)
}
// Complement the door family's broader movement and panel reader audit.
import {globSync} from 'node:fs'
import {parse} from '../../../things/building-classification/pages.mjs'
const files=globSync('{src,tools,tests}/**/*.{ts,mjs,js,py}').sort()
for(const [group,pattern] of Object.entries({
  passages:/74176782[89]|city-passages|passageFrame|passageWall|\bportico\(/,
  envelope:/\b(citySkin|cityOutline|CitySkyline|homeFacade|homeEntries|lobbyOpening|Aerial|Architecture)\b|city-(skin|skyline|homes|portico)|roofOffsets/,
  active:/\b(arch|architecture)\??\.live\b|\.viewCast\(|\.replaceWorld\(|exterior-door-family\/streets/
})){
 const found=files.filter(p=>!p.includes('/spec-stacked-back-to-back-townhouses/')&&pattern.test(readFileSync(p,'utf8')))
 console.log(group,found.length,found.join(' '))
}
