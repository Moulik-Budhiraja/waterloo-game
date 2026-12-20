import assert from 'node:assert/strict'
import {dcLocal,davisWorld} from '../../../src/davis-plan.ts'
import {point} from '../../elevation.mjs'
import {compare,json,hash} from '../placement-data/records.mjs'
import indoor from './indoor.json' with {type:'json'}
import campus from '../../../public/assets/campus.json' with {type:'json'}
import inventory from '../../survey/inventory.json' with {type:'json'}
import calendar from './calendar.json' with {type:'json'}
import {readFileSync} from 'node:fs'

export const day='2026-12-20'
export const sources={
 inventory:[day,'tools/survey/inventory.json','Checked-in teaching limits by original code and string key. Includes four later layout changes.'],
 historical:['2018-09-04','https://wolczuk.com/room-capacities.pdf','p1 by building and label. AHS 1689 is the historical expansion teaching space.'],
 cph:[day,'https://uwaterloo.ca/engineering-computing/computer-labs/rooms/multi-media-carl-pollock-hall-1346','Lab description and regular access rule.'],
 b2:[day,'https://uwaterloo.ca/teaching-learning-spaces/b2-350','Flexible classroom redesign explicitly supersedes 70.'],
 pas:[day,'https://uwaterloo.ca/teaching-learning-spaces/pas-1241','Repurposed flexible space. No current limit stated.'],
 chairs:[day,'tools/survey/classroom-audit.mjs','Unique vacant and occupied game positions by zone, including terraces. Zero unmatched is unknown.'],
 hh:[day,'tools/survey/hagey-seats.mjs','SAF horseshoe and two cuts of 1101. REFERENCES.md reports 204 symbols upstairs, not verified game places.'],
 dc:['2016-04','https://www2.cms.math.ca/Events/winter17/DC-floor1.pdf','037 first floor p1, concourse and halls at right, library centre, CIM across bridge at left.'],
 qnc:['2025-09-01','https://uwaterloo.ca/astrophysics-centre/sites/default/files/uploads/documents/qnc_floor_plan_0.pdf','050 p1, four labelled spaces opposite stairs. Schematic only.'],
 booth:[day,'src/davis-halls.ts','vestibules and src/davis-plan.ts dais.rear, davisPit, hallX and hallZ. Game boundary, not a new owner survey.'],
 layout:[day,'src/quantum-classrooms.ts','1501 classroom drawing. Four rows of twelve, no independent published limit.'],
 exam:['2019 winter','https://uwaterloo.ca/software-engineering/sites/default/files/uploads/files/1bmidtermschedule.pdf','p1 MATH 119, ECE 140 and CS 138. Historic seating observations only.'],
 course:['2024 winter','https://student.cs.uwaterloo.ca/~cs350/W24/outline.shtml','Lectures, LEC 003. Destination only.'],
 policy:[day,'https://uwaterloo.ca/lib/about/policies-and-guidelines/bookable-spaces-libraries','Event limits by room heading. No automatic study entitlement.'],
 notice:['2024-09-18','https://uwaterloo.ca/lib/news/new-smudging-locations-libraries','Porter third floor and Davis F. Operator labels only.'],
 DC:[day,'https://libcal.uwaterloo.ca/reserve/spaces/dclibrary','calendar.json by seat. Use explicit Max in title, not generic capacity sentinel.'],
 LIB:[day,'https://libcal.uwaterloo.ca/reserve/spaces/dplibrary','calendar.json by seat. Preserve initial dot and separate notice spelling.'],
 floor:[day,'https://uwaterloo.ca/facilities/floor-plans','Index via campus-building-registry, not authenticated drawings.'],
 map:[campus.date,'public/assets/campus.json','rooms by geometry. tools/map.mjs applies davisWorld(dcLocal(p)) once except CIM.'],
 osm:[indoor.day,indoor.url,indoor.credit+' '+indoor.licence+' — indoor.json by element type, ID and version.'],
 assembly:[day,'public/assets/assembly.json','Game plan barriers and swings only, keyed by layout and level.']
}

// Compare each retained vertex and door to the original feature. Simplification
// removes vertices, so the reverse inclusion is deliberately not required.
export function polygons(rooms=campus.rooms,raw=indoor){
 const nodes=new Map(raw.nodes.map(n=>[n.id,n]))
 const near=([a,b],[x,z])=>Math.hypot(a-x,b-z)<1e-6
 const seen=new Set(),matched=[],other=[]
 for(const w of raw.ways){
  const {tags:t,id}=w
  if(!t.level?.split(';').includes('0')||t.indoor==='corridor'||w.nodes.length<4){
   other.push({id,reason:!t.level?'No level tag':t.indoor==='corridor'?'Corridor outside map importer':'Open wall segment'})
   continue
  }
  const vertices=w.nodes.map(k=>nodes.get(k))
  const candidates=[]
  for(const wing of ['main','cim']){
   const project=n=>{
    const p=point(n.lon,n.lat)
    return wing==='cim'?p:davisWorld(...dcLocal(...p))
   }
   const ring=vertices.map(project),doors=vertices.filter(n=>n.tags?.door)
   for(const r of rooms){
    if(t.ref!==r.ref||t.name!==r.name||t.room!==r.usage||r.entries.length!==doors.length)continue
    if(!r.p.every(p=>ring.some(q=>near(p,q)))||!doors.every((d,i)=>near(project(d),r.entries[i])))continue
    candidates.push({wing,r,doors:doors.map(d=>d.id)})
   }
  }
  assert.equal(candidates.length,1,'Review enclosure '+id)
  const [hit]=candidates
  assert(!seen.has(hit.r),'Duplicate source for '+id)
  seen.add(hit.r)
  // DC OSM 0 is the first floor. Higher circulation levels remain
  // candidates only. In particular level 3 has no supported DC public floor.
  const mapped=[...new Set([t.level,t.repeat_on].filter(Boolean).flatMap(s=>s.split(';')))]
    .map(osm=>({osm,game:({'-1':0,0:1,1:2,2:3})[osm]??null,verified:osm==='0'}))
  matched.push({...hit,id,t,mapped,feature:hash(json(hit.r))})
 }
 assert.equal(seen.size,rooms.length,'Unaccounted game polygon')
 return {matched:matched.sort((a,b)=>a.id-b.id),other:other.sort((a,b)=>a.id-b.id)}
}
export function teaching(rows){
 const expected=new Map(Object.entries(inventory).flatMap(([ref,a])=>Object.entries(a).map(([label,v])=>[ref+' '+label,v])))
 for(const r of rows){
  const key=r.ref+' '+r.id
  assert.deepEqual(expected.get(key),[r.expected,r.type],key)
  assert.equal(r.actual,r.vacant+r.students,key)
  assert(expected.delete(key))
 }
 assert.equal(expected.size,0,'Missing classroom observation')
 return rows.toSorted((a,b)=>compare(a.ref+' '+a.id,b.ref+' '+b.id))
}
export function frozen(){
 const read=name=>JSON.parse(readFileSync(new URL(name,import.meta.url)))
 return {directory:read('directory-rooms.json'),chairs:read('seats.json'),allocations:read('allocations.json'),calendar,rooms:campus.rooms,raw:indoor}
}
