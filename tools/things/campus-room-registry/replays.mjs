import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {join} from 'node:path'
import {hash,json} from '../placement-data/records.mjs'
import {install,pack,readRooms} from './release.mjs'
import {parents,reconcile} from './import.mjs'
import {frozen} from './observations.mjs'
import {consumers,offline} from './consumer-cases.mjs'

// A deliberately separate test transport. These pages have no installer,
// no public pointer and the same digest checks as any other test revision.
export function changes(parent,template){
 const pages={}
 const form=(label,from,until)=>({label,from,until,source:'revision-fixture'})
 const row=(id,label,from,until)=>({...structuredClone(template),id,label,number:label,operator:[],aliases:[],
  names:[],history:[form(label,from,until)],booking:{},evidence:['revision-fixture'],doors:[],geometry:'unknown',polygons:[]})
 const day='2026-12-19',a=row('test-1','X01',null,day)
 const b={...row(a.id,'X02',day,null),history:[...a.history,form('X02',day,null)]}
 b.booking={study:'old-resource'}
 const c={...structuredClone(b),retired:true,successors:['test-2','test-3']}
 c.history[1].until='2026-12-20'
 function revision(date,rows){
  const detail=json({parent:template.parent,rows}),digest=hash(detail)
  const numbered=rows.filter(r=>!r.retired).length
  const index=json([{id:template.parent,count:rows.length,numbered,digest,bytes:Buffer.byteLength(detail)}])
  const manifest=json({schema:1,parent,day:date,complete:false,buildings:1,total:rows.length,numbered,index:hash(index),
   report:hash('private test'),evidence:hash('revision-fixture')})
  const key=hash(manifest)
  pages[key+'/index.json']=index
  pages[key+'/manifest.json']=manifest
  pages[key+'/'+digest+'.json']=detail
  return key
 }
 return {id:template.parent,pages,old:revision('2026-12-18',[a]),now:revision(day,[b]),
  split:revision('2026-12-20',[c,row('test-2','X03','2026-12-20',null),row('test-3','X04','2026-12-20',null)])}
}

export function reverse(input){
 return {...input,chairs:input.chairs.toReversed(),rooms:input.rooms.toReversed(),calendar:input.calendar.toReversed(),
  directory:Object.fromEntries(Object.entries(input.directory).map(([k,v])=>[k,v.toReversed()])),
  raw:{...input.raw,ways:input.raw.ways.toReversed(),nodes:input.raw.nodes.toReversed()}}
}

// Recount the decoded pages independently of the coverage writer. A
// transfer between bins or two floors can leave every total unchanged.
function checkPartitions(reader,parent){
 const r=reader.report,rows=reader.rows(),numbers=rows.filter(x=>x.number!==null)
 const byParent=Object.groupBy(numbers,x=>x.parent)
 const counts=Object.fromEntries(['campus','building','type','pattern','capacity','public','floor'].map(k=>[k,{}]))
 const increment=(k,v)=>counts[k][v]=(counts[k][v]??0)+1
 const ids=list=>list.map(x=>x.id).sort()
 const source=reader.evidence.records
 for(const b of parent.buildings){
  const rooms=byParent[b.id]??[],report=r.buildings.find(o=>o.id===b.id)
  counts.building[b.id]=rooms.length
  assert.deepEqual(ids(rooms.filter(o=>!o.sheets.length)),report.unknown)
  for(const f of b.levels){
   const here=rooms.filter(o=>o.sheets.includes(f.key))
   const original=report.floors.find(o=>o.key===f.key)
   assert.deepEqual(ids(here.filter(o=>o.floor===f.playable)),original.primary)
   assert.deepEqual(ids(here.filter(o=>o.floor!==f.playable)),original.secondary)
  }
  for(const row of rooms){
   increment('campus',b.site)
   increment('public',row.admission)
   increment('floor',row.floor??row.sheets[0]??'unknown')
   increment('type',row.type??'unknown')
   increment('pattern',Array.from(row.number,c=>c>='0'&&c<='9'?'#':c).join(''))
   const keys=row.evidence.map(k=>source[k]).filter(o=>o.source==='inventory'||o.normal!=null)
   if(row.capacity.normal===null)increment('capacity','unknown')
   else {
    const matches=keys.filter(o=>(o.source==='inventory'?o.expected:o.normal)===row.capacity.normal)
    assert(matches.length,row.id+' has no matching normal limit')
    increment('capacity',matches.find(o=>o.source==='inventory')?.source??matches[0].source)
   }
  }
 }
 assert.deepEqual(counts,r.partitions)
 for(const [scope,list] of [['numbered',numbers],['all',rows]])for(const k of ['study','event','teaching'])
  assert.equal(r.booking[scope][k],new Set(ids(list.filter(o=>o.booking[k]))).size)
}

export async function verifyCensus(payload,reader,root){
 const parent=await parents()
 const reversed=reconcile({...parent,buildings:parent.buildings.toReversed(),outdoors:parent.outdoors.toReversed()},reverse(frozen()))
 const rebuilt=pack(reversed)
 assert.equal(rebuilt.revision,reader.revision)
 for(const [file,bytes] of rebuilt.files)assert.equal(readFileSync(join(root,reader.revision,file),'utf8'),bytes,file)
 const dc=reversed.parent.buildings.find(b=>b.code==='DC')
 dc.levels=dc.levels.filter(f=>f.key!=='1')
 assert.throws(()=>install(root,reversed),/DC floors missing \[1\]/)
 assert.throws(()=>install(root,payload),/Incomplete coverage/)
 const previous=JSON.parse(readFileSync(join(root,'release.json'))).revision
 assert.equal(previous,reader.revision)
 const prior=readRooms(previous,root,{test:true})
 assert.deepEqual(prior.rows(),payload.rows)
 checkPartitions(prior,parent)
 const r=prior.report
 assert.equal(r.primary+r.unknown,r.numbered)
 assert.equal(new Set(prior.rows().filter(r=>r.number).map(r=>r.id)).size,r.numbered)
 for(const counts of Object.values(r.partitions))assert.equal(Object.values(counts).reduce((a,b)=>a+b,0),r.numbered)
 const ids=Object.fromEntries(parent.buildings.filter(b=>b.code).map(b=>[b.code,b.id]))
 Object.assign(ids,{STP:ids.UTD,E7:ids.PSE})
 const expected=await consumers(offline(prior,ids),ids)
 const template=payload.rows.find(r=>r.parent===dc.id&&r.label==='1350')
 return {ids,expected,fixture:changes(parent.release,template),audit:{
  revision:rebuilt.revision,previous,files:rebuilt.files.size,buildings:r.buildings.length,levels:r.unreviewed,
  missing:r.audit.missing,extra:r.audit.extra,numbered:r.numbered,primary:r.primary,unknown:r.unknown,
  removed:'DC 1',complete:r.complete}}
}
