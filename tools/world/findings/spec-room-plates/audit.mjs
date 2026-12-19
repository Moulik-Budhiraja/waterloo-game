// Run in its own Node process from the synchronized game root.
import {data,venues,interior} from '../../../../tests/world.mjs'
import {Room,storeys} from '../../../../src/room.ts'
import {load} from '../../wishlist.mjs'
import {readFileSync,readdirSync} from 'node:fs'
const consumers=load().filter(i=>i.deps.includes('room-plates'))
const sites={}
for(const root of ['src','tools','tests']){
 for(const f of readdirSync(root,{recursive:true}).sort()){
  if(!/\.(ts|mjs)$/.test(f)||f.includes('spec-room-plates/'))continue
  const hits=[]
  const lines=readFileSync(root+'/'+f,'utf8').split('\n')
  lines.forEach((line,i)=>{
   if(/\.(?:plate|label|divider)\s*\(|\b(?:buildInterior|Signs|SimulatedRooms)\b|signs\.(?:json|webp)|\.poster\.sign\(|\bnew Room\(|\binterior\(|\bfloor\(where\(|\bnew Interiors\(/.test(line))hits.push(i+1)
  })
  if(hits.length)sites[root+'/'+f]=hits
 }
}
const chosen=venues.filter(({b})=>b.ref?!['CCGG','WMRC','PI','WPAV'].includes(b.ref):[170097694,382872689,731803685].includes(b.id))
const rows=[]
let row
for(const method of ['label','plate','divider']){
 const original=Room.prototype[method]
 Room.prototype[method]=function(...args){
  row[method]++
  if(method==='plate')row.text.push(args[0])
  if(method==='label'&&/^(?:[A-Z][A-Z0-9]{0,5} )?\d{3,5}[A-Z]?$/i.test(args[0])&&args[4]<=.41)row.narrow++
  return original.apply(this,args)
 }
}
for(const l of chosen)for(const level of storeys(l)){
 row={id:l.b.id,ref:l.b.ref||l.b.name,level,plate:0,label:0,divider:0,narrow:0,text:[]}
 const r=interior(l,level)
 Object.assign(row,{lifts:r.elevators.length,stairs:r.stairs.length,doors:r.ground?l.doors.length:0})
 rows.push(row)
}
const totals=Object.fromEntries(['plate','label','divider','narrow','lifts','stairs','doors'].map(k=>[k,rows.reduce((n,r)=>n+r[k],0)]))
const summary={consumers:consumers.length,venues:venues.length,layouts:chosen.length,floors:rows.length,totals,
 surveyed:data.rooms.length,withRef:data.rooms.filter(r=>r.ref).length,entries:data.rooms.reduce((n,r)=>n+r.entries.length,0),
 dc:rows.filter(r=>r.ref==='DC').map(({text,...r})=>({...r,dc1350:text.filter(t=>t==='DC 1350').length})),files:Object.keys(sites).length}
console.log(JSON.stringify(process.argv.includes('--detail')?{summary,rows,sites,consumers:consumers.map(c=>[c.id,c.want])}:summary,null,2))
