// Run with Node 24 from the shared source. Read the active revision only.
import {readFileSync} from 'node:fs'
import {load} from '../../wishlist.mjs'
const read=file=>JSON.parse(readFileSync('public/assets/things/landmark-register/'+file,'utf8'))
const {revision}=read('placements/sites/manifest.json')
const {records}=read(revision+'.json')
const consumers=new Set(load().filter(i=>i.deps.includes('landmark-interior-standard')).map(i=>i.id))
const places=records.filter(p=>p.mentions.some(m=>consumers.has(m.item)))
const mentioned=new Set(places.flatMap(p=>p.mentions.map(m=>m.item)))
const parts=new Map()
for(const p of places)for(const part of p.parts){
 const prior=parts.get(part.id)
 if(prior&&(prior.kind!==part.kind||prior.storeys!==part.storeys))throw Error('Conflicting metadata for '+part.id)
 parts.set(part.id,part)
}
const counts=(rows,key)=>Object.fromEntries(Object.entries(Object.groupBy(rows,key)).map(([k,v])=>[k,v.length]))
console.log(JSON.stringify({revision,consumers:consumers.size,withoutPlace:[...consumers].filter(k=>!mentioned.has(k)),
 places:places.length,cities:counts(places,p=>p.city),parts:parts.size,
 kinds:counts([...parts.values()],p=>p.kind==='grounds'?'grounds':p.storeys>1?'multi':p.storeys===1?'one':'unknown')}))
