// Read only the shipped plan, active landmark revision and wishlist.
import {readFileSync} from 'node:fs'
import {load} from '../../wishlist.mjs'

const id='knox-presbyterian-church',way=43250652
const read=file=>JSON.parse(readFileSync(file,'utf8'))
const root='public/assets/things/landmark-register/'
const {revision}=read(root+'placements/sites/manifest.json')
const places=read(root+revision+'.json').records.filter(r=>r.mentions.some(m=>m.item===id))
const consumers=load().filter(i=>i.deps.includes(id)).map(i=>i.id).sort()
const {blocks,date}=read('public/assets/campus.json')
const hosts=blocks.filter(b=>b.id===way)
const parts=new Set(places.flatMap(r=>r.parts.map(p=>p.id)))
console.log({date,revision,consumers,blocks:hosts.length,places:places.length,parts:parts.size})
for(const r of places)console.log(r.id,r.city,r.address,r.hours.week,r.parts,r.inferred)
for(const b of hosts){
 const p=b.p,edges=p.map((v,i)=>[v,p[(i+1)%p.length]])
 const area=Math.abs(edges.reduce((s,[[x,z],[u,v]])=>s+x*v-z*u,0))/2
 const lengths=edges.map(([[x,z],[u,v]])=>Math.hypot(u-x,v-z))
 console.log({name:b.name,front:b.city?.front,base:b.base,h:b.h,levels:b.levels,
  vertices:p.length,area,perimeter:lengths.reduce((a,b)=>a+b,0),lengths})
 console.log('Lot edge midpoint',p[2].map((v,i)=>(v+p[3][i])/2))
}
for(const key of [43251385,-4009933,109829660])console.log(key,blocks.filter(b=>b.id===key).map(b=>b.name))
