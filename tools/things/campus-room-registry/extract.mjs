// Project only the public indoor features used for this review. Never retain
// contributor account data or download the authenticated Facilities sheets.
import {readFileSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {json} from '../placement-data/records.mjs'
const [osm,dc,dp,out]=process.argv.slice(2)
const {elements}=JSON.parse(readFileSync(osm))
const ways=elements.filter(r=>r.type==='way'&&['room','area','wall','corridor'].includes(r.tags?.indoor))
const members=new Set(ways.flatMap(w=>w.nodes))
const nodes=elements.filter(r=>r.type==='node'&&(members.has(r.id)||r.tags?.door))
const relations=elements.filter(r=>r.type==='relation'&&r.members.some(m=>m.type==='way'&&ways.some(w=>w.id===m.ref)))
assert(!relations.length,'Review new relation geometry')
const project=({type,id,timestamp,version,lat,lon,nodes,tags})=>({type,id,timestamp,version,lat,lon,nodes,tags})
const sort=(a,b)=>a.id-b.id
const survey={day:'2026-12-20',url:'https://api.openstreetmap.org/api/0.6/map.json?bbox=-80.5435,43.4716,-80.5409,43.4735',
 credit:'© OpenStreetMap contributors',licence:'https://www.openstreetmap.org/copyright',
 ways:ways.sort(sort).map(project),nodes:nodes.sort(sort).map(project),relations}
writeFileSync(out+'/indoor.json',json(survey))

// Read calendar data literals as data, never evaluate remote JavaScript.
const calendar=[]
for(const [code,file] of [['DC',dc],['LIB',dp]]){
 const text=readFileSync(file,'utf8')
 for(const [,raw,id,eid,seat,gid,lid] of text.matchAll(/title: '([^']+)',\s+url: '\/seat\/(\d+)',\s+eid: (\d+),\s+seatId: (\d+),\s+gid: (\d+),\s+lid: (\d+)/g)){
  const title=JSON.parse('"'+raw+'"')
  const match=/^Room (\.[3][A-F]|[A-FMN]) [–-] (main floor|Floor 3) \(Max (\d+)\)$/.exec(title)
  if(!match)continue
  assert.equal(id,seat)
  calendar.push({code,title,label:match[1],max:Number(match[3]),seat,eid,gid,lid})
 }
}
assert.equal(calendar.length,14)
writeFileSync(out+'/calendar.json',json(calendar.sort((a,b)=>Number(a.seat)-Number(b.seat))))
