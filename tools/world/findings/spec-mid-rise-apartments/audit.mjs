// Evidence only. Run with Node 24 from the game root. No assignment or map edits.
import {readFileSync,globSync} from 'node:fs'
import assert from 'node:assert/strict'
import {plan,data,ground} from '../../../../tests/world.mjs'
import {local,winding} from '../../../../src/geo.ts'
import {lobbyDoor} from '../../../../src/city-entries.ts'
import {albertLobbies} from '../../../../src/city-albert-plan.ts'
import {parse} from '../../../things/building-classification/pages.mjs'

const root='public/assets/things/building-classification/placements/footprints/'
const read=f=>parse(readFileSync(root+f,'utf8'))
const manifest=read('manifest.json')
const cells=manifest.cells.flatMap(c=>read(c.file).rows)
const unique=new Map()
for(const row of cells){
  if(unique.has(row.id))assert.deepEqual(row,unique.get(row.id))
  unique.set(row.id,row)
}
const all=[...unique.values()]
const band=n=>n>=4&&n<=12
const layouts=new Map(plan.layouts.map(l=>[l.b.id,l]))
const block=r=>layouts.get(r.attributes.legacy)?.b
const counts=(a,f)=>Object.fromEntries(Object.entries(Object.groupBy(a,f)).map(([k,v])=>[k,v.length]))
const apartments=all.filter(r=>r.attributes.type==='apartment')
const joined=apartments.filter(r=>band(block(r)?.levels))
console.log(data.date,manifest.revision,manifest.coverage.map(c=>c.state))
console.log(cells.length,all.length,counts(all,r=>r.city),apartments.length)
console.log('Classified in band',all.filter(r=>band(r.attributes.storeys)).map(r=>[r.id,r.attributes.type,r.attributes.unitCount]))
console.log('Game in band',plan.layouts.filter(l=>band(l.b.levels)).length)
console.log('Joined',joined.length,counts(joined,r=>block(r).levels),counts(joined,r=>block(r).kind),
  counts(joined,r=>r.attributes.basis.storeys.reason),counts(joined,r=>r.attributes.storeys),
  counts(joined,r=>block(r).city?.style))
for(const [field,f] of Object.entries({
  entrance:r=>r.attributes.entrances.length,retail:r=>block(r).city?.retail?.length??0,
  podium:r=>!!block(r).city?.podium,front:r=>!!block(r).city?.front,
  status:r=>r.attributes.condition,cap:r=>block(r).h===19.59
}))console.log(field,counts(joined,f))
for(const id of [438272087,218039702,553423729]){
  const {b,edges,doors}=layouts.get(id)
  const shops=b.city.retail?.map(k=>layouts.get(k))??[]
  console.log(id,b.p.length,Math.abs(winding(b.p)),b.levels,b.base,b.h,b.city.parts?.map(p=>Math.abs(winding(p.p))),
    'parent doors',doors.length,'shops',shops.length,'shop doors',shops.flatMap(l=>l.doors).length)
  for(const [i,e] of edges.entries()){
    const bank=albertLobbies.get(id)
    const gap=b.city.stores?.rows.find(row=>row.from===13)?.gaps.find(([a,b])=>b-a>=4.995)
    const u=bank?bank[0]===i?bank[1]:undefined:gap?i===13?(gap[0]+gap[1])/2:undefined:lobbyDoor(b,e)?.x
    if(u===undefined)continue
    const pos=v=>local(e.x,e.z,e.yaw,u,v)
    console.log('lobby',i,u,pos(0),'grade at wall',ground.at(...pos(0)),'grade outside',ground.at(...pos(.194)))
  }
  if(id===438272087)console.log('shop cut',shops[0].doors.map(d=>[d.x,d.z,d.w]))
}
const files=globSync(['src/**/*.ts','tools/**/*.mjs','tests/**/*.mjs']).sort()
const match=/\b(citySkin|cityOutline|albertLevel|albertLobbies|albertElevation|lobbyDoor|lobbyOpening|sageLobby|sageElevation|CitySkyline|ALBERT_222|SAGE_FIVE)\b/
console.log('Facade and entry references',files.filter(f=>match.test(readFileSync(f,'utf8'))))
