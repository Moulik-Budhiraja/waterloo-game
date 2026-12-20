import assert from 'node:assert/strict'
import {frozen} from './observations.mjs'
import {compare,hash,json} from '../placement-data/records.mjs'
import {channels,indexDetail} from '../../../src/things/campus-room-registry/model.ts'

const group=(rows,key)=>Object.fromEntries(Object.entries(Object.groupBy(rows,key))
 .sort(([a],[b])=>compare(a,b)).map(([k,v])=>[k,v.length]))
// Recheck against the source observations after joins. A duplicated or
// misdirected row can otherwise leave every aggregate count unchanged.
function auditLinks({inventory,indoor,rows,evidence}){
 const source=frozen()
 const seen=new Map(rows.map(r=>[r.id,r]))
 const chairs=new Map(source.chairs.map(r=>[r.ref+' '+r.id,r]))
 for(const o of inventory){
  const r=seen.get(o.roomId),s=chairs.get(o.name)
  assert(s&&r?.evidence.includes(o.key)&&o.key==='inventory:'+o.name,'Classroom join '+o.name)
  assert.deepEqual([r.number,o.expected,o.physical,o.match],
   [s.id,s.expected,s.actual||null,!s.actual?'unmatched':s.actual===s.expected?'equal':'different'],o.name)
  chairs.delete(o.name)
 }
 assert.equal(chairs.size,0,'Incomplete classroom dispositions')
 const shapes=new Map(source.rooms.map(r=>[hash(json(r)),r]))
 const ways=new Map(source.raw.ways.map(w=>['osm:way/'+w.id,w]))
 for(const o of indoor){
  const shape=shapes.get(o.feature),way=ways.get(o.key)
  assert(shape&&way&&evidence[o.key]?.feature===o.feature,'Polygon join '+o.key)
  assert.deepEqual([o.ref,o.entries.length,way.tags],[shape.ref??null,shape.entries.length,evidence[o.key].tags])
  if(o.kind==='room'){
   const r=seen.get(o.roomId)
   assert(r?.evidence.includes(o.key)&&r.number===o.ref&&r.wing===o.wing,'Room join '+o.key)
   assert.deepEqual(r.doors.map(d=>d.id),o.entries.map(id=>'osm:node/'+id))
  }else assert(!o.roomId&&o.reason&&['unresolved','feature'].includes(o.kind),'Missing exclusion '+o.key)
  shapes.delete(o.feature)
  ways.delete(o.key)
 }
 assert.equal(shapes.size,0,'Incomplete polygon dispositions')
 const study=rows.filter(r=>r.booking.study)
 assert.deepEqual(study.map(r=>[r.label,r.booking.study,r.capacity.normal]).sort(),
  source.calendar.map(r=>[r.label,r.seat,r.max]).sort(),'Calendar drift')
}

export function coverage(data){
 auditLinks(data)
 const {rows,day,inventory,indoor,evidence,parent}=data
 const numbered=rows.filter(r=>!r.retired&&r.number!==null)
 const ids=new Set(rows.map(r=>r.id))
 assert.equal(ids.size,rows.length,'Duplicate identity')
 assert.deepEqual(new Set(data.allocations.map(([id])=>id)),ids,'Allocation drift')
 const observed=[...inventory,...indoor]
 assert.equal(new Set(observed.map(r=>r.key)).size,observed.length)
 for(const o of observed){
  assert(evidence[o.key]&&(o.roomId?ids.has(o.roomId):o.reason),'No disposition '+o.key)
 }
 for(const r of rows){
  assert(r.evidence.every(k=>evidence[k]&&data.sources[evidence[k].source]),'Missing provenance '+r.id)
 }
 const buildings=parent.buildings.map(b=>{
  const local=rows.filter(r=>r.parent===b.id)
  indexDetail({parent:b.id,rows:local},b.id,local.length,day)
  const counted=numbered.filter(r=>r.parent===b.id)
  const floors=b.levels.map(({key,label,part,playable,url})=>{
   const matches=playable===null?[]:counted.filter(r=>r.levels.includes(playable))
   const primary=matches.filter(r=>r.floor===playable).map(r=>r.id)
   const secondary=matches.filter(r=>r.floor!==playable).map(r=>r.id)
   return {key,label,part,playable,url,primary,secondary,
    gap:url?'Sheet listed, room census incomplete':'No complete owner sheet'}
  })
  const unknown=counted.filter(r=>r.floor===null).map(r=>r.id)
  assert.equal(floors.reduce((n,f)=>n+f.primary.length,0)+unknown.length,counted.length,b.id)
  return {id:b.id,site:b.site,code:b.code,name:b.name,number:b.number,entry:b.entryLevel??null,
   parts:b.parts??[],floors,unknown,numbered:counted.length,total:local.length,
   gap:floors.length?'Incomplete floor evidence':'Level inventory unavailable'}
 })
 assert.equal(buildings.reduce((n,b)=>n+b.total,0),rows.length,'Unbound parent')
 const byId=new Map(buildings.map(b=>[b.id,b]))
 const partitions={
  campus:group(numbered,r=>byId.get(r.parent).site),
  building:Object.fromEntries(buildings.map(b=>[b.id,b.numbered])),
  floor:group(numbered,r=>r.floor??'unknown'),type:group(numbered,r=>r.type??'unknown'),
  pattern:group(numbered,r=>r.number.replace(/[0-9]/g,'#')),
  capacity:group(numbered,r=>r.capacity.normal===null?'unknown':r.evidence[0].split(':')[0]),
  public:group(numbered,r=>r.admission)
 }
 for(const [key,groups] of Object.entries(partitions))
  assert.equal(Object.values(groups).reduce((a,b)=>a+b,0),numbered.length,key)
 const booking=list=>Object.fromEntries(channels.map(k=>[k,list.filter(r=>r.booking[k]).length]))
 const withRef=indoor.filter(o=>o.ref)
 // This draft never promotes an unreviewed floor, including a zero-row floor.
 const gaps=rows.filter(r=>r.gaps.length).map(r=>({id:r.id,gaps:r.gaps}))
 const unreviewed=buildings.flatMap(b=>b.floors.map(f=>[b.id,f.key]))
 const incomplete=buildings.filter(b=>b.gap).map(b=>b.id)
 return {complete:!incomplete.length&&!gaps.length&&!indoor.some(o=>o.kind==='unresolved'),
  day,parent:parent.release,numbered:numbered.length,total:rows.length,operatorOnly:rows.length-numbered.length,
  partitions,booking:{numbered:booking(numbered),all:booking(rows)},gaps,buildings,
  incomplete,unreviewed:unreviewed.length,outdoors:parent.outdoors,
  observations:{classrooms:inventory.length,places:inventory.reduce((n,o)=>n+o.expected,0),
   matches:group(inventory,o=>o.match),indoor:indoor.length,withRef:withRef.length,
   distinct:new Set(withRef.map(o=>o.ref)).size,marked:withRef.filter(o=>o.entries.length).length,
   decisions:group(indoor,o=>o.kind),verifiedDoors:rows.flatMap(r=>r.doors).filter(d=>d.verified).length},
  mismatches:inventory.filter(o=>o.match!=='equal'),inventory,indoor,other:data.other}
}
