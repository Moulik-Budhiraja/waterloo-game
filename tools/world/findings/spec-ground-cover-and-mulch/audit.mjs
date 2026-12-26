// Read the shipped survey only. Run at the source root with Node 24.
import {readFileSync} from 'node:fs'
import {load} from '../../wishlist.mjs'
import {Atlas} from '../../../../src/things/ground-surfaces/atlas.ts'
import {Ground} from '../../../../src/height.ts'
import {lotAt,lotRings} from '../../../../src/tatham-lot.ts'
import {driveRings} from '../../../../src/tatham-drive.ts'

const asset=name=>readFileSync('public/assets/'+name)
const map=JSON.parse(asset('campus.json'))
const gardens=map.areas.filter(a=>a.type==='garden')
const ground=new Ground(asset('ground.bin').buffer,asset('cover.bin').buffer)
const atlas=new Atlas('0_0',asset('things/ground-surfaces/0_0.bin').buffer)
const readers=load().filter(t=>t.deps.includes('ground-cover-and-mulch'))
console.log(map.date,new Set(map.tiles).size,'tiles',map.trees.length,'trees',gardens.length,'gardens')
console.log('garden fields', [...new Set(gardens.flatMap(a=>Object.keys(a)))].sort())
console.log('readers',readers.map(t=>t.id))
console.log('input rings',lotRings.beds.length,lotRings.turfBeds.length,driveRings.beds.length)
const area=ring=>Math.abs(ring.reduce((sum,[x,z],i)=>{
 const [u,v]=ring[(i+1)%ring.length]
 return sum+x*v-z*u
},0))/2
for(const p of atlas.parts.filter(p=>/^(lot-bed-|lot-verge-|drive-beds-)/.test(p.id))){
 console.log('plan',p.id,p.code,(area(p.ring)-p.holes.reduce((n,h)=>n+area(h),0)).toFixed(4))
}
for(const [x,z] of [[106.69,150.48],[107.87,152.91],[93.45,136.56],[100.39,153.53],[109.35,156.23],[112.8,163.3],[112.4,152.5],[113.4,150.3]]){
 const {id,code}=atlas.resolve(x,z)
 console.log('probe',x,z,ground.baseSurface(x,z),id,code,'trees',map.trees.filter(([a,b])=>a===x&&b===z).length)
}
// One square metre inside the south bed, sampled at cell centres in lot coordinates.
const winners=new Map()
for(let i=0;i<100;i++)for(let j=0;j<100;j++){
 const {id}=atlas.resolve(...lotAt(9.5+(i+.5)/100,29+(j+.5)/100))
 winners.set(id,(winners.get(id)??0)+1)
}
console.log('one metre square',Object.fromEntries(winners))

const {active}=JSON.parse(readFileSync(new URL('../spec-vegetation-placement-rules/gardens.json',import.meta.url)))
console.log('Kitchener garden sites',new Set(active.map(row=>row[1])).size,'rings',active.reduce((n,r)=>n+r[3],0))

// Supply the public layer 43 query response as an optional local file.
// These totals are raw source measurements, before overlap or access cuts.
if(process.argv[2]){
 const data=JSON.parse(readFileSync(process.argv[2]))
 const rows=data.features
 if(data.exceededTransferLimit||data.spatialReference?.wkid!==26917||!rows?.length||
    new Set(rows.map(f=>f.attributes.OBJECTID)).size!==rows.length)throw Error('Check the municipal selection')
 const sum=r=>r.slice(1).reduce((n,[x,y],i)=>n+
   (x-r[0][0])*(r[i][1]-r[0][1])-(y-r[0][1])*(r[i][0]-r[0][0]),0)/2
 for(const [kind,group] of Object.entries(Object.groupBy(rows,f=>f.attributes.BEDTYPE))){
  const rings=group.flatMap(f=>f.geometry.rings)
  const edits=group.map(f=>f.attributes.UPDATE_DATE).filter(Number.isFinite)
  console.log(kind,group.length,'rings',rings.length,'signed square metres (clockwise positive)',
   rings.reduce((n,r)=>n+sum(r),0).toFixed(6),'dated updates',edits.length,
   edits.length?new Date(Math.max(...edits)).toISOString():null)
  for(const {attributes:{OBJECTID:id},geometry:{rings}} of group){
   if(id===17||rings.length>1)console.log(id,rings.map(r=>sum(r).toFixed(6)))
  }
 }
}
