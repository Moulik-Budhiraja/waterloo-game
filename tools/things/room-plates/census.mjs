import assert from 'node:assert/strict'
import {readFileSync,writeFileSync,mkdirSync,realpathSync} from 'node:fs'
import {join,resolve,sep} from 'node:path'
import {MeshBasicMaterial} from 'three'
import {venues,where,interior,labels,plan} from '../../../tests/world.mjs'
import {storeys} from '../../../src/room.ts'
import {fieldwork,enabled,previewFloor,surveyed,separate,fallback,frames,westFrames,resolveDoor,openings} from '../../../src/things/room-plates/inventory.ts'
import {sheetFor,sheets,signId,standardFor} from '../../../src/things/room-plates/campus.ts'
import {floorSurvey,site} from '../../../src/things/room-plates/floor.ts'
import {bearing} from '../../../src/things/room-plates/support.ts'
import {load} from '../../world/wishlist.mjs'
import {readRooms} from '../campus-room-registry/release.mjs'
import {parents} from '../campus-room-registry/import.mjs'
import {model,fit,davisExpected,checkRoute} from './survey.mjs'
import {compare,faultTests} from './reconcile.mjs'

const [draft,folder]=process.argv.slice(2)
const out=resolve(folder)
mkdirSync(out,{recursive:true})
assert(!realpathSync(out).startsWith(process.cwd()+sep))
function save(file,data){writeFileSync(join(out,file+'.json'),JSON.stringify(data)+'\n')}
const {revision}=JSON.parse(readFileSync(join(draft,'release.json')))
const directory=await parents()
const index=readRooms(revision,draft,{test:true,parent:directory.release})
const contracts=load().filter(i=>i.deps.includes('room-plates')).map(i=>({id:i.id,contract:i.want}))
assert(contracts.length>=66)
const expected=new Map(),actual=new Map(),floors=[],survey=[],material=new MeshBasicMaterial()
const missing=[],pointHits=[],pins=[]
const frameTypes={},use={},gaps={}
const count=(object,key)=>object[key]=(object[key]??0)+1
const stats={buildings:0,sheets:0,blocks:0,models:0,frames:0,flightRecords:0,unassigned:0,physical:0,consumers:contracts.length}
const ordered=[...index.report.buildings].sort((a,b)=>a.id.localeCompare(b.id))
fieldwork.add(labels);enabled.add(labels);previewFloor.add(labels)
const byKey=new Map()
sheets.set(labels,byKey)
const route=checkRoute((code,n)=>interior(where(code),n))
assert(!plan.paths.some(p=>['MC','DC'].every(code=>p.ends.some(e=>e.owner.b.ref===code))))
for(const b of ordered){
  const owner=directory.buildings.find(r=>r.id===b.id)
  const layouts=venues.filter(l=>[owner.block,...b.parts.map(p=>p.block)].includes(l.b.id))
  const h=index.open(b.id),colours={},groups=[],parts=[],usedRooms=new Set()
  const sheets=b.floors.map(f=>({sheet:f.key,level:f.playable,part:f.part,gap:f.gap,
    registry:[...f.primary,...f.secondary],circulation:index.features(b.id,f.key).map(x=>x.id),models:[]}))
  stats.buildings++;stats.sheets+=sheets.length;stats.blocks+=layouts.length
  try{
    for(const l of layouts)for(const level of storeys(l)){
      const r=interior(l,level),block=l.b.id,ref=l.b.ref
      const id=block+'/'+level,source=model(r),dc=surveyed(r)
      stats.models++;stats.flightRecords+=r.stairs.length
      const flights=r.stairs.map(f=>[f.lower,f.level,r.toRoom(f.bottom),r.toRoom(f.top)])
      for(const e of source.labels)if(e.role==='plate')count(colours,[e.bg,e.fg].map(k=>k.toString(16).padStart(6,'0')).join('/'))
      // Do the model pass before cutting any replacement ranges. Recheck
      // the exported placements against the remaining structure below.
      if(dc)separate(r,material)
      r.body=r.m.geometry()
      if(r.glass.indices.length)r.glazing=r.glass.geometry()
      const key=k=>id+'/'+k+'/corridor'
      let pieces,errors,wanted
      const page=sheets.filter(f=>f.level===level)
      if(page.length!==1){
        wanted=source.records.map(o=>o.key)
        pieces=[]
        errors=wanted.map(k=>[k,'missing or ambiguous floor'])
      }else if(dc){
        wanted=davisExpected(r)
        const result=floorSurvey(r,h)
        assert.deepEqual(result.gaps,[])
        const halls=[...frames,...westFrames].map(f=>({key:f.opening,kind:'room',room:resolveDoor(r,h,f).id,
          text:resolveDoor(r,h,f).number,site:site(f.x,f.z,f.normal*Math.PI/2)}))
        pieces=[...halls,...result.marks]
        errors=[]
      }else{
        wanted=source.records.map(o=>o.key)
        const result=fit(r,b,h,source)
        pieces=result.faces;errors=result.errors
        if(pieces.length){
          const sheet={block,level,code:b.code||ref||'',parent:b.id,faces:pieces}
          byKey.set(id,sheet)
          groups.push(sheet)
          separate(r,material)
          assert(fallback.has(r),'Unmatched legacy '+id)
        }
      }
      const record=pieces.map(f=>{
        const mount=bearing(r,f.site)
        assert(mount,'Missing support '+key(f.key))
        pointHits.push(...mount.hits.map(Math.abs))
        const room=f.room??(f.numbered?h.find(f.text,level).record.id:null)
        if(room){
          usedRooms.add(room)
          // Export only model text and transforms. Resolve private IDs from
          // the caller's current registry handle at query time.
          const found=h.find(f.text,level)
          if(found.status==='found'&&found.record.id===room&&found.record.number===f.text){
            const sign=dc?b.id+'/1/'+f.key+'/corridor':signId(byKey.get(id),f)
            pins.push({floor:id,id:sign,parent:b.id,level,header:b.code||ref||'',number:f.text,opening:f.key,
              side:f.side??'corridor',position:mount.position,yaw:mount.yaw,reader:mount.reader})
          }
        }
        count(use,f.kind)
        return {id:key(f.key),room,kind:f.kind,text:f.text,site:f.site,reader:mount.reader,
          source:f.link?'link':room?'room join':'model',maxGap:Math.max(...mount.hits.map(Math.abs))}
      })
      for(const o of source.records)count(frameTypes,o.t.origin??o.kind)
      for(const [,reason] of errors)count(gaps,reason)
      stats.frames+=source.records.length
      stats.unassigned+=source.unassigned.length
      stats.physical+=record.length
      const ids=record.map(p=>p.id)
      const diff=compare(wanted.map(key),ids)
      assert(!diff.orphans.length&&!diff.duplicate.length,id+' '+JSON.stringify(diff.orphans.concat(diff.duplicate)))
      assert.equal(diff.missing.length,errors.length,id)
      const row={id,ref,level,flights,openings:source.records.map(o=>[o.key,o.caption,o.t.x,o.t.z,o.t.a,o.t.width]),
        surveyedContacts:openings.get(r)?.length,unassigned:source.unassigned,expected:wanted.map(key),actual:ids,diff,errors,record}
      if(page.length===1)page[0].models.push(id)
      else missing.push(id)
      parts.push(row)
      expected.set(id,wanted.filter(k=>!errors.some(([v])=>v===k)).map(key))
      actual.set(id,ids)
      r.body.dispose();r.glazing?.dispose();fallback.get(r)?.geometry.dispose()
      if(stats.models%10===0)console.log(stats.models,ref,level,stats.physical,Math.round(process.memoryUsage().rss/2**20))
    }
    const [bg,fg]=b.code==='DC'?[0x263548,0xfffaf0]:(Object.keys(colours).sort((a,b)=>colours[b]-colours[a]||a.localeCompare(b))[0]??'182126/fffcf3').split('/').map(s=>parseInt(s,16))
    for(const f of groups){f.bg=bg;f.fg=fg;floors.push(f)}
    const faces=parts.flatMap(p=>p.record)
    const partition=field=>Object.fromEntries([...new Set(faces.map(v=>v[field]))].map(k=>[k,faces.filter(f=>f[field]===k).length]))
    for(const f of sheets){
      const models=parts.filter(p=>f.models.includes(p.id))
      f.expected=models.flatMap(p=>p.expected);f.actual=models.flatMap(p=>p.actual)
      f.diff=compare(f.expected,f.actual)
      const assigned=models.flatMap(p=>p.record.map(x=>x.room)).filter(Boolean)
      f.roomDifference=compare(f.registry,[...new Set(assigned)])
      f.circulationWithoutVerifiedJoin=f.circulation
      if(!models.length){expected.set(b.id+'/'+f.sheet,[]);actual.set(b.id+'/'+f.sheet,[])}
    }
    survey.push({id:b.id,code:b.code,site:b.site,gap:b.gap,standard:standardFor({code:b.code??b.name,bg,fg}),samples:colours,
      total:faces.length,use:partition('kind'),style:{standard:faces.length},tactile:{unknown:faces.length},wear:{used:faces.length},
      provenance:partition('source'),sheets,parts,unmatchedRooms:h.select().filter(r=>!usedRooms.has(r.id)).map(r=>r.id)})
  }finally{h.release()}
}
const faults=faultTests(expected,actual)
const summary={...stats,complete:index.manifest.complete,revision,missing,frameTypes,use,gaps,contacts:pointHits.length,
  maxGap:Math.max(...pointHits),compiled:floors.length,pins:pins.length,unmatchedRooms:survey.reduce((n,b)=>n+b.unmatchedRooms.length,0),
  missingApproaches:survey.flatMap(b=>b.parts).reduce((n,f)=>n+f.diff.missing.length,0),faults}
save('census',{summary,route,contracts,survey})
save('sites',{revision,floors,pins})
console.log(summary)
