import {readFileSync,mkdirSync,writeFileSync,realpathSync} from 'node:fs'
import {resolve,join,sep} from 'node:path'
import {pathToFileURL} from 'node:url'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'
import {parents,reconcile} from '../campus-room-registry/import.mjs'
import {frozen} from '../campus-room-registry/observations.mjs'
import {install,readRooms} from '../campus-room-registry/release.mjs'
import {createClock} from '../../../src/things/game-clock/index.ts'
import {fromRows,terms,disposition,standard} from '../../../src/things/uw-course-timetable/source.ts'
import {catalogue,allocate,AllocationError,expand,use,venue,resolveLabels} from '../../../src/things/uw-course-timetable/allocate.ts'
import {calendar} from '../../../src/things/uw-course-timetable/calendar.ts'
import {query} from './pages.mjs'

const dir='src/things/uw-course-timetable'
const sha=bytes=>createHash('sha256').update(bytes).digest('hex')
const source=file=>readFileSync(join(dir,'data',file+'.json'))
const json=value=>JSON.stringify(value)+'\n'
const tally=values=>Object.fromEntries(Object.entries(Object.groupBy(values,x=>x)).map(([k,a])=>[k,a.length]))

export function readTerm(term){
  const manifest=JSON.parse(source('manifest')),info=manifest.terms[term]
  const pages=manifest.pages.filter(p=>p.term===term),raw=source(term),rows=JSON.parse(raw)
  assert.equal(manifest.schema,1)
  assert.equal(sha(raw),info.sha256)
  assert.equal(info.provisional,terms[term].provisional)
  assert.equal(rows.length,info.sections)
  const counts=tally(rows.map(([level,subject])=>query(level,term,subject)))
  assert.equal(new Set(pages.map(p=>p.url)).size,334)
  assert.equal(pages.length,334)
  for(const p of pages){
    assert.equal(query(p.level,term,p.subject),p.url)
    assert.equal(p.sections,counts[p.url]??0)
    assert.equal(p.date===null,p.sections===0)
    assert.match(p.sha256,/^[a-f0-9]{64}$/)
  }
  const sections=catalogue(term,fromRows(term,rows,pages))
  return {revision:info.sha256,rows,pages,sections}
}

export async function draft(out){
  const parent=await parents()
  const root=join(out,'draft')
  const {revision}=install(root,reconcile(parent,frozen()),{test:true})
  const reader=readRooms(revision,root,{test:true,parent:parent.release})
  const buildings=new Map(parent.buildings.map(b=>[b.id,b]))
  const rows=reader.rows()
  const venues=rows.map(r=>{
    const b=buildings.get(r.parent)
    assert(b,r.parent)
    return venue(r,b.code==='PHR'?'Kitchener':['main','college'].includes(b.site)?'Waterloo':null,b.code)
  })
  return {root,reader,buildings,venues}
}

export async function audit(out){
  mkdirSync(out,{recursive:true})
  assert(!(realpathSync(out)+sep).startsWith(realpathSync('.')+sep))
  const {reader,venues}=await draft(out)
  const registry=reader.revision
  const report={registry,complete:reader.manifest.complete,venues:venues.length,
    teaching:venues.filter(v=>v.teaching).length,terms:{}}
  const inputs={},clock=createClock(Date.UTC(2026,9,6,13,50))
  let ready=reader.manifest.complete
  try{
    for(const [term,{year,provisional}] of Object.entries(terms)){
      const {revision,rows,pages,sections}=readTerm(term)
      const book=calendar(clock,term,year)
      const groups=expand(resolveLabels(sections,venues),book)
      const sets=sections.flatMap(s=>s.patterns)
      const clarifications=sections.flatMap(s=>s.patterns.filter(p=>p.clarification).map(p=>({
        section:s.key,cell:p.clarification,start:p.start,end:p.end,source:s.source,date:s.sourceDate
      })))
      if(clarifications.length)ready=false
      const dates={},times={},byType={},occupancy={},rooms={}
      let occurrences=0,standardCount=0
      for(const g of groups)for(const d of g.slots){
        dates[d.date]=(dates[d.date]??0)+1
        const k=d.date+'/'+d.start
        times[k]=(times[k]??0)+1
        const type=use(g)
        byType[type]=(byType[type]??0)+1
        occupancy[d.date]=(occupancy[d.date]??0)+g.count
        occurrences++
        standardCount+=Number(standard(d.weekday).some(p=>p.start===d.start&&p.end===d.end))
      }
      const conflicts=[]
      try{
        for(const {v,g} of allocate(groups,venues))rooms[v.id]=(rooms[v.id]??0)+g.slots.length
      }catch(e){
        if(!(e instanceof AllocationError))throw e
        ready=false
        conflicts.push(...e.conflicts)
      }
      const unresolved=conflicts.reduce((sum,c)=>sum+c.occurrences,0)
      const dispositionByClass=rows.map(r=>[r[3],r[5],disposition(r)])
      const stats={revision,provisional,headers:rows.length,pages:tally(pages.map(p=>p.date??'empty')),
        dispositions:tally(dispositionByClass.map(r=>r[2])),locations:tally(rows.map(r=>r[5])),
        timed:sections.length,level:tally(sections.map(s=>s.level)),kind:tally(sections.map(s=>s.component)),
        ranges:sets.length,suppliedRooms:sets.filter(p=>p.roomLabel).length,zero:sections.filter(s=>s.total===0).length,
        estimatedTotals:sections.filter(s=>s.total===null).length,reserves:rows.reduce((n,r)=>n+r[16],0),
        clarifications:clarifications.length,jointPatterns:groups.filter(g=>g.members.length>1).length,exclusions:book.exclusions.length,
        occurrences,byType,standardCount,exceptional:occurrences-standardCount,unresolved,
        busiestStart:Object.entries(times).sort(([a,n],[b,m])=>m-n||a.localeCompare(b))[0]??null}
      report.terms[term]=stats
      writeFileSync(join(out,term+'.json'),json({stats,dates,occupancy,rooms,clarifications,dispositionByClass,exclusions:book.exclusions,conflicts}))
      inputs[term]={term,registry,revision,sections,venues}
    }
  }finally{clock.stop()}
  writeFileSync(join(out,'audit.json'),JSON.stringify(report,null,2)+'\n')
  const value=ready?{ready,registry,reason:'',terms:inputs}:
    {ready,registry,reason:'Teaching coverage, assignments or time clarifications incomplete'}
  const code="// Generated by tools/things/uw-course-timetable/audit.mjs. Never bundle an incomplete join.\n"+
    "import type {Release} from './thing.ts'\nexport const release:Release="+json(value)
  writeFileSync(join(out,'release.ts'),code)
  return {report,ready}
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const out=resolve(process.argv[2])
  const {report,ready}=await audit(out)
  console.log(JSON.stringify(report,null,2))
  if(!ready){console.error('Publication refused. See the dated exclusions and conflicts in '+out);process.exitCode=1}
}
