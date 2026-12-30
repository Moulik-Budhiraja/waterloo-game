// Build private field decisions for source observations before approving any
// physical ID. Keep separate populations. A proposal is never an extra home.
import {createReadStream,createWriteStream,readFileSync,writeFileSync,renameSync,statfsSync} from 'node:fs'
import {createInterface} from 'node:readline'
import {createGzip,createGunzip} from 'node:zlib'
import {pipeline} from 'node:stream/promises'
import {join} from 'node:path'
import assert from 'node:assert/strict'
import {candidate,estimate} from './candidates.mjs'
import {comparables} from './comparables.mjs'
const [, ,root,stage]=process.argv
const lines=file=>createInterface({input:createReadStream(file),crlfDelay:Infinity})
const read=file=>JSON.parse(readFileSync(file))
const dates=Object.fromEntries(['waterloo','kitchener'].map(city=>[city,read(join(root,city+'.json')).start.slice(0,10)]))
const evidence=new Map(),links=new Map(),municipal=new Map()
const counts={},tables={}
const approved=new Map(),absorbed=new Map(),groups=new Map()
const compressed=file=>createInterface({input:createReadStream(join(stage,file)).pipe(createGunzip()),crlfDelay:Infinity})
for await(const line of compressed('groups.ndjson.gz')){
 const {review,members}=JSON.parse(line)
 if(members.length>1)for(const k of members)groups.set(k,review)
}
for await(const line of compressed('civic.ndjson.gz')){
 const {source,target,merge,flags,ratios}=JSON.parse(line)
 if(!merge)continue
 assert(!approved.has(target)&&!absorbed.has(source)&&flags.length===0&&ratios.every(n=>n>=.8&&n<=1))
 approved.set(target,merge)
 absorbed.set(source,target)
}
const singles=read(join(stage,'singles.json')).decisions
for(const [id,e] of Object.entries(singles)){
 assert(!approved.has(id)&&!groups.has(id))
 approved.set(id,e)
}
const topo=read(join(stage,'topology.json'))
for(const [id,part] of Object.entries(topo.parts))if(part.parent){
 assert(!absorbed.has(id))
 absorbed.set(id,part.parent)
}
const accessories=read(join(stage,'accessories.json')).decisions
for(const [id,v] of Object.entries(read(join(stage,'history.json')).absorbed)){
 assert(!absorbed.has(id))
 absorbed.set(id,v.parent)
}
for(const {source,target,basis} of read(join(stage,'lineage.json'))){
 if(basis.startsWith('tools/map.mjs'))continue // lineage alone cannot prove generation
 const [alias,parent]=source.startsWith('building-classification/')?[target,source]:[source,target]
 assert(!absorbed.has(alias))
 absorbed.set(alias,parent)
}
const rowsById=new Map()
for(const [source,group] of Object.entries(read(join(stage,'rowhouses.json')).decisions)){
 assert(!absorbed.has(source))
 absorbed.set(source,'row-group/'+source)
 for(const [id,e] of Object.entries(group.parts)){
  assert(!approved.has(id)&&!accessories[id])
  approved.set(id,e)
  rowsById.set(id,source)
 }
}
const owner=new Map()
for(const item of read(join(stage,'owner-decisions.json'))){
 assert(!approved.has(item.id)&&!absorbed.has(item.alias))
 owner.set(item.id,item)
 absorbed.set(item.alias,item.id)
}
const support=new Map()
for await(const line of lines(join(root,'ontario.ndjson'))){
 const row=JSON.parse(line),target=absorbed.get(row.id)
 if(approved.has(target)){
  const c=candidate(row)
  assert(c&&!support.has(target))
  support.set(target,c)
 }
}
assert.equal(support.size+Object.keys(singles).length+rowsById.size,approved.size)
console.log('Evidence decisions',approved.size,owner.size)
const add=(col,v)=>{col[v]=(col[v]??0)+1}
for await(const line of lines(join(stage,'ontario-decisions.ndjson'))){
 const {key,reason,links:matches}=JSON.parse(line)
 assert(!links.has(key))
 links.set(key,{reason,aliases:matches.map(([id])=>id)})
 for(const [id] of matches){
  if(!municipal.has(id))municipal.set(id,[])
  municipal.get(id).push(key)
 }
}
async function* sources(){
 for(const file of [join(stage,'observations.ndjson'),join(root,'ontario.ndjson')]){
  for await(const line of lines(file))yield JSON.parse(line)
 }
}
function prepare(row){
 const id=row.id,osm=!!row.tags,decision=links.get(id)
 if(osm)assert(decision,id)
 const aliases=osm?decision.aliases:municipal.get(id)??[]
 if(absorbed.has(id))return {id,review:'alias',aliases:[absorbed.get(id)]}
 if(!row.geometry)return {id,review:row.excluded??(row.pending?row.attributes.STATUS:row.error)}
 if(osm&&row.tags['building:part'])return {id,review:'part requires parent'}
 if(osm&&row.cities.length!==1)row={...row,cities:[topo.crossings[id].city]}
 let r
 try{r=candidate(row,osm?null:dates[row.city.toLowerCase()])}
 catch(e){if(e.code==='ERR_ASSERTION')return {id,review:'degenerate geometry'};throw e}
 if(!r)return {id,review:'status or structure requires review'}
 const accessory=accessories[id]
 if(accessory){
  assert(r.type===accessory.type&&row.oid===accessory.oid&&row.file===accessory.file&&!r.unitCount)
  r.proof.type.reason=accessory.reason
  r.proof.type.survey=accessory.survey
  r.proof.type.registerDate=accessory.registerDate
 }
 const permit=approved.get(id)
 if(permit){
  assert.equal(row.attributes.SOURCE,permit.number)
  r.type=permit.type
  const o=support.get(id)
  if(o)for(const f of ['storeys','roof','cladding','unitCount']){
   if(o[f]==null)continue
   if(r[f]==null){
    r[f]=o[f]
    r.proof[f]={...o.proof[f],source:o.id,date:o.date}
   }else if(r[f]!==o[f]){
    r.proof[f].alternatives=[{source:o.id,date:o.date,value:o[f],reason:'Conflicting mapped value requires inspection'}]
   }
  }
  r.proof.type={source:'Building_Permits/'+permit.permit,date:permit.completed,meaning:'completion',
   attribute:'SUB_WORK_TYPE',value:permit.subtype,confidence:'interpreted',reason:permit.reason,
   alternatives:[{source:id,value:r.subtype}]}
 }
 return {...r,reviewGroup:groups.get(id),aliases,rowGroup:rowsById.get(id),identity:rowsById.has(id)?'independent row bay':accessory?'dated accessory':singles[id]?'single survey with permit':permit||owner.has(id)?'evidence merge':decision?.reason??(aliases.length?'overlaps OSM':'municipal only')}
}
for await(const row of sources()){
 const r=prepare(row)
 if(r.review||r.mixed||owner.has(r.id))continue
 // Don't double a vote across overlapping sources. Keep unmerged evidence
 // available for inspection on each source, never borrow from a possible alias.
 if(row.tags&&(r.aliases.length||r.reviewGroup))continue
 const {proof,...d}=r
 if(d.type||d.year||d.storeys||d.cladding||d.roof)evidence.set(d.id,d)
}
console.log('Independent candidate pool',evidence.size)
const donors=comparables(evidence.values())
const fields=['type','era','style','storeys','roof','cladding','unitCount']
async function* generate(){
 const seen=new Set()
 for await(const row of sources()){
  const r=prepare(row)
  assert(!seen.has(r.id));seen.add(r.id)
  const result=r.review?{review:r.review}:owner.get(r.id)?.attributes??estimate(r,donors)
  if(seen.size%5000===0){
   const {bavail,bsize}=statfsSync(stage)
   assert(bavail*bsize>3500000000,'low disk space')
  }
  const group=(row.tags?'osm':'municipal')+'/'+(row.city??topo.crossings[row.id]?.city??row.cities.join('+'))
  const stats=counts[group]??={}
  add(stats,result.review??'estimated')
  if(!result.review){
   const t=tables[group]??={}
   for(const f of fields){
    const b=result.basis[f]
    assert(b.date&&b.source&&b.reason&&b.decision===result[f],r.id+' '+f)
    for(const d of b.donors??[])assert(evidence.has(d)||d.startsWith('building-classification/footprints/campus-'))
    for(const [k,v] of [[f,result[f]],[f+'.confidence',b.confidence],[f+'.source',b.source]])add(t[k]??={},v)
   }
  }
  yield JSON.stringify({key:r.id,sourceFile:row.file,oid:row.oid,version:row.version,identity:r.identity,
    status:'review',rowGroup:r.rowGroup,aliases:r.aliases,subtype:r.subtype,area:r.area,aspect:r.aspect,...result})+'\n'
  if(seen.size%25000===0)console.log(seen.size)
 }
 assert.equal(seen.size,links.size+Object.keys(dates).reduce((s,k)=>s+read(join(root,k+'.json')).count,0))
}
await pipeline(generate(),createGzip({level:2}),createWriteStream(join(stage,'review.pending.gz')))
for(const [group,t] of Object.entries(tables))for(const col of Object.values(t)){
 assert.equal(Object.values(col).reduce((s,n)=>s+n,0),counts[group].estimated)
}
renameSync(join(stage,'review.pending.gz'),join(stage,'review.ndjson.gz'))
writeFileSync(join(stage,'frequencies.json'),JSON.stringify({counts,tables}))
console.log(counts)
