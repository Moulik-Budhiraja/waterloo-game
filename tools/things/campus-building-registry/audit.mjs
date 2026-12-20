import assert from 'node:assert/strict'
import field from './field.json' with {type:'json'}
import access from './access.json' with {type:'json'}
import campus from '../../../public/assets/campus.json' with {type:'json'}
import {filled,ring} from '../../../src/things/placement-data/spatial.ts'
import {frozen} from './survey.mjs'
import {id} from './census.mjs'
import {postings} from '../../../src/things/campus-building-registry/identity.ts'

const count=(values)=>Object.fromEntries(Object.entries(Object.groupBy(values,String)).map(([k,v])=>[k,v.length]).sort())
const key=r=>r.properties.key
export const footprintKey=(source,feature,part='')=>JSON.stringify([source,String(feature),part])
export function auditInventory(data){
 const {directory,places,entrances,audit}=data
 const byId=new Map(directory.map(r=>[r.id,r]))
 const wanted=[...Object.keys(field.crosswalk).map(Number),128,131,191].map(oid=>{
  const guid=frozen.rows.find(row=>row[0]===oid)[5]
  return id('uw-'+guid)
 }).concat(['arts-quad',...Object.keys(field.shapes)].map(id)).sort()
 const physical=directory.filter(r=>['building','outdoor'].includes(r.kind)&&r.status!=='excluded'&&!r.fixture)
 const published=new Set(places.map(p=>id(key(p))))
 const ids=physical.map(r=>r.id).sort()
 for(const k of wanted)assert(published.has(k)&&ids.includes(k),'missing physical place '+k)
 for(const k of ids)assert(wanted.includes(k),'unexpected physical place '+k)
 assert.equal(published.size,places.length,'duplicate physical placement')
 for(const k of published)assert(byId.get(k)?.fixture||ids.includes(k),'orphan placement '+k)
 assert.equal(new Set(ids).size,wanted.length)
 // Compare independent source IDs, not just the lengths of generated arrays.
 assert.deepEqual(audit.field.perimeter,field.perimeter)
 assert.deepEqual(audit.field.zones,field.zones)
 for(const [i,a] of campus.areas.entries())if(a.name)assert(audit.field.areas[i],'unreviewed area '+i+' '+a.name)
 for(const [k,v] of Object.entries(field.perimeter)){
  assert.equal(v.count,{campus:2391,waterloo:2165,kit:13}[k])
  for(const [feature,note] of Object.entries(v.reviewed))assert(note,'undisposed '+k+'/'+feature)
 }
 const lotIds=Object.values(field.shapes).filter(v=>v.source==='lots').flatMap(v=>v.feature).sort((a,b)=>a-b)
 assert.deepEqual(lotIds,Array.from({length:75},(_,i)=>i+1).filter(i=>i!==3&&i!==5))
 const blocks=new Map(campus.blocks.map(b=>[b.id,b]))
 const placed=new Map(places.map(p=>[id(key(p)),p]))
 const footprint=new Map()
 for(const r of physical){
  assert(r.owner&&r.site&&r.responsibility&&r.name&&(r.code||r.reason),r.id)
  for(const a of r.footprints??[]){
   const name=footprintKey(a.source,a.feature,a.part)
   assert(!footprint.has(name),'conflicting footprint '+name)
   footprint.set(name,r.id)
  }
  assert.deepEqual(r.levelIds,r.levels.map(l=>l.key))
  if(r.kind==='outdoor')assert.equal(r.floorCount,0)
  assert.deepEqual(placed.get(r.id).anchor,r.anchor)
  if(r.status==='construction')assert.equal(r.floorCount,null)
 }
 for(const b of campus.blocks)if(b.ref){
  const owner=physical.find(r=>r.block===b.id||r.parts?.some(p=>p.block===b.id))
  assert(owner||field.perimeter.campus.reviewed[b.id]?.startsWith('Separate civic'),'unbound reference '+b.ref)
 }
 for(const [way,w] of Object.entries(access.buildings)){
  for(const parent of w.parents)assert(published.has(id(parent)),'missing map way '+way+' '+parent)
  for(const [node,parent] of Object.entries(w.entries)){
   assert(entrances.some(e=>e.properties.attributes.osm?.node===node&&e.properties.attributes.parent===id(parent)),'missing node '+node)
  }
 }
 for(const [node,parent] of Object.entries(access.gates))if(parent){
  assert(entrances.some(e=>e.id==='gate-'+node&&e.properties.attributes.parent===id(parent)),'missing gate '+node)
 }
 const surveyed={}
 for(const [name,vertices] of Object.entries(field.zones)){
  const polygon=[...vertices,vertices[0]]
  const inside=physical.filter(r=>ring(polygon,r.anchor)>=0).map(r=>r.id).sort()
  assert(inside.length,'empty survey '+name)
  surveyed[name]=inside.length
 }
 const doors=new Map(entrances.map(e=>['campus-building-registry/entrances/'+key(e),e.properties]))
 assert.equal(doors.size,entrances.length)
 for(const [door,e] of doors){
  if(e.fixture)continue
  const a=e.attributes,r=byId.get(a.parent)
  assert(r?.entranceIds.some(d=>d.id===door&&d.level===a.level),'unowned opening '+door)
  assert(a.part==='main'||r.parts?.some(p=>p.key===a.part),'wrong part '+door)
  if(e.support.kind==='parent'){
   assert.equal(e.support.parent,r.id)
   assert.equal(String(e.support.level),a.level)
  }else assert(!a.portal&&a.level===(r.kind==='outdoor'?'ground':'unknown'))
  if(a.portal){
   assert(a.wallGap<=.02&&r.status==='open'&&r.levels.some(l=>l.key===a.level&&l.playable!==null),'unverified door '+door)
   assert(a.layout===(a.part==='main'?r.block:r.parts.find(p=>p.key===a.part).block),'wrong wall '+door)
   const b=blocks.get(a.layout),shape=[b.p,...b.holes??[]].map(p=>[...p,p[0]])
   assert(filled(shape,a.inside)&&!filled(shape,a.outside),'wrong side '+door)
   assert.deepEqual(a.threshold,entrances.find(r=>r.properties===e).geometry.coordinates,'wrong threshold '+door)
   const label=e.variant==='bridge'?a.layout+'/link/'+a.edge+'/'+a.level:a.layout+'/edge/'+a.edge+'/level/'+a.level
   assert.equal(a.portal,label,'wrong portal '+door)
  }
  if(a.connects)assert.equal(doors.get(a.connects)?.attributes.connects,door)
 }
 for(const r of physical)for(const e of r.entranceIds)assert(doors.has(e.id),'missing door '+e.id)
 for(const r of directory){
  if(r.kind==='part')assert(byId.get(r.building)?.kind==='building'&&byId.get(r.building)?.parent===r.parent)
  if(r.status==='excluded')assert(r.reason)
 }
 for(const row of audit.lots)if(row.decision==='section')assert(published.has(row.place),row.place)
 assert.equal(audit.lots.length,94)
 const totals={physical:ids.length,surveyed,groups:directory.filter(r=>r.kind==='group').length,parts:directory.filter(r=>r.kind==='part').length,
  excluded:directory.filter(r=>r.status==='excluded').map(r=>[r.oid,r.reason]).sort((a,b)=>a[0]-b[0]),keys:postings(directory).size,
  affiliation:count(physical.flatMap(r=>r.affiliations.length?r.affiliations:['shared-or-unconfirmed'])),
  entrances:count(entrances.map(e=>e.properties.variant)),verifiedGamePortals:entrances.filter(e=>e.properties.attributes.portal).length,
  confidence:count(places.map(p=>p.properties.confidence??'interpreted')),levels:count(physical.flatMap(r=>r.levels.map(l=>l.use)))}
 for(const name of ['city','site','kind','owner','status','entranceSurvey'])totals[name]=count(physical.map(r=>r[name]))
 totals.code=count(physical.map(r=>r.code?'coded':'uncoded'))
 return {ids,totals}
}
