// Offline counts only. Read the same near city meshes as tests/city.test.mjs.
import {readFileSync,existsSync} from 'node:fs'
import {plan,data,labels,phys} from '../../../../tests/world.mjs'
import {Batch,STONE} from '../../../../src/mesh.ts'
import {local} from '../../../../src/geo.ts'
import {citySkin} from '../../../../src/city-skin.ts'
import {load} from '../../wishlist.mjs'
import {parse} from '../../../things/building-classification/pages.mjs'
const decks=[]
class Count extends Batch {
  box(x,y,z,w,h,d,col,kind,...args){
    if(kind===STONE&&h===.181&&Math.abs(z-d*.483/1.034)<1e-8&&new Error().stack.includes('at balconies (')){
      decks.push({id:this.id,x,y,w,depth:d/1.034})
    }
    super.box(x,y,z,w,h,d,col,kind,...args)
  }
}
const city=plan.layouts.filter(l=>l.b.city)
for(const l of city){
  const m=new Count()
  m.id=l.b.id
  citySkin(m,l,plan,labels,true)
}
const hosts=new Set(decks.map(d=>d.id))
const built=city.filter(l=>hosts.has(l.b.id))
const count=(a,f)=>Object.fromEntries(Object.entries(Object.groupBy(a,f)).map(([k,v])=>[k,v.length]))
console.log(data.date,city.length,hosts.size,decks.length,count(built,l=>l.b.kind),count(built,l=>!!l.b.visit),count(built,l=>l.doors.length))
for(const id of [438272087,553423729]){
  const l=built.find(l=>l.b.id===id), rows=decks.filter(d=>d.id===id)
  console.log(id,l.b.base,l.b.h,l.b.levels,l.b.city.retail?.length,rows.length,count(rows,d=>d.depth.toFixed(3)),rows[0])
}
const dir='public/assets/things/building-classification/placements/footprints/'
const read=f=>parse(readFileSync(dir+f,'utf8'))
const manifest=read('manifest.json'),raw=manifest.cells.flatMap(c=>read(c.file).rows)
const all=[...new Map(raw.map(r=>[r.id,r])).values()]
const apt=all.filter(r=>r.attributes.type==='apartment')
console.log(manifest.revision,manifest.coverage.map(c=>c.state),raw.length,all.length,count(all,r=>r.city),count(apt,r=>r.city),count(apt.filter(r=>hosts.has(r.attributes.legacy)),r=>r.city),apt.filter(r=>r.city==='Kitchener').map(r=>[r.id,r.attributes.storeys,r.attributes.unitCount]))
const id='balconies-and-balcony-life',items=load()
console.log('consumers',items.filter(i=>i.deps.includes(id)).map(i=>i.id))
for(const key of [id,...items.find(i=>i.id===id).deps])console.log(key,existsSync('src/things/'+key+'/thing.ts'))
const draws=Array.from({length:100},(_,i)=>i)
console.log('forced demands',draws.reduce((s,i)=>s+(i<45?1:i<65?2:i<85?3:0),0),[36,18,12,10,8,3,1].map(n=>draws.filter(i=>i<n).length))
const sage=built.find(l=>l.b.id===553423729)
const e=sage.edges[13],u=(38.516+45.727-e.length)/2
const at=d=>local(e.x,e.z,e.yaw,u,d)
const v=decks.find(d=>d.id===sage.b.id&&Math.abs(d.depth-1.287)<1e-6)
const y=sage.b.base+v.y+.181/2
console.log('S',e.length,e.yaw,u,at(0),v,y,at(.60),phys.height(...at(.60)))
for(const d of [-.60,0,.60,1.20]){
  const [x,z]=at(d)
  console.log('at offset',d,phys.blocked(x,y+.01,z))
}
