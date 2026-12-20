import {test} from 'node:test'
import assert from 'node:assert/strict'
import {mkdtempSync,rmSync,readFileSync,readdirSync,writeFileSync} from 'node:fs'
import {resolve,join} from 'node:path'
import {indexDetail,assignable,normalize} from '../../../src/things/campus-room-registry/model.ts'
import {directory,loadHeader} from '../../../src/things/campus-building-registry/directory.ts'
import {register} from '../../../src/things/campus-room-registry/index.ts'
import {parents,reconcile} from './import.mjs'
import {registerSheet} from './fit.mjs'
import {frozen} from './observations.mjs'
import {snapshot} from './snapshot.mjs'
import {pack,install,readRooms} from './release.mjs'

const parent=await parents(),inputs=frozen(),data=reconcile(parent,inputs)
const {manifest,files,revision,report}=pack(data)
const code=k=>parent.buildings.find(b=>b.code===k).id
const dc=code('DC')
const room=(k,n)=>data.rows.find(r=>r.parent===code(k)&&r.label===n)
const get=async key=>{
 const raw=key==='release.json'?JSON.stringify({revision}):files.get(key.slice(revision.length+1))
 assert(raw,'Unexpected key '+key)
 return new TextEncoder().encode(raw).buffer
}
const disk=async url=>new Response(readFileSync(join('public',url)))
const header=await loadHeader(new AbortController().signal,disk)
function runtime(t,load=get,version=parent.release,test=true){
 const ctrl=new AbortController()
 const service=directory(header,ctrl.signal,disk)
 const run=register(service,version,load,test)
 t.after(()=>{ctrl.abort();run.stop()})
 return run
}
test('all classroom, polygon and wing dispositions. Reordered sources produce identical files',()=>{
 const {observations:o}=report
 assert.equal(snapshot({revision,manifest,report}),readFileSync(new URL('coverage.md',import.meta.url),'utf8'),'Review changed survey')
 assert.deepEqual([o.classrooms,o.places,o.indoor,o.withRef,o.distinct,o.marked],[133,12656,127,70,70,54])
 assert.deepEqual(o.matches,{equal:104,different:11,unmatched:18})
 assert.equal(report.inventory.filter(o=>o.name.startsWith('HH ')&&o.physical===null).length,18)
 assert.equal(report.indoor.filter(o=>o.wing==='cim').length,19)
 assert.equal(report.indoor.filter(o=>['1818','1821','1826'].includes(o.ref)&&o.kind==='feature').length,3)
 assert.equal(report.indoor.filter(o=>o.roomId).length,69)
 assert.equal(report.numbered,996)
 assert.equal(report.venues,2)
 assert.equal(report.primary,677)
 assert.equal(report.unknown,319)
 assert.equal(report.operatorOnly,14)
 assert.equal(report.complete,false)
 assert.equal(report.buildings.length,207)
 assert.equal(report.outdoors.length,149)
 assert.deepEqual(inputs.allocations,data.allocations)
 const reversed={...inputs,chairs:inputs.chairs.toReversed(),rooms:inputs.rooms.toReversed(),calendar:inputs.calendar.toReversed(),
  raw:{...inputs.raw,ways:inputs.raw.ways.toReversed(),nodes:inputs.raw.nodes.toReversed()}}
 const rebuilt=pack(reconcile(parent,reversed))
 assert.equal(rebuilt.revision,revision)
 assert.deepEqual(rebuilt.files,files)
 assert.throws(()=>reconcile(parent,{...inputs,chairs:inputs.chairs.slice(1)}),/Missing classroom/)
 assert.throws(()=>reconcile(parent,{...inputs,rooms:inputs.rooms.slice(1)}),/enclosure/)
})
test('missing observations and redirected links fail the final audit even at equal row counts',()=>{
 const changed=structuredClone(data)
 changed.inventory.pop()
 assert.throws(()=>pack(changed),/Incomplete classroom dispositions/)
 changed.inventory=data.inventory
 const polygons=changed.indoor.filter(o=>o.kind==='room')
 polygons[0].roomId=polygons[1].roomId
 assert.throws(()=>pack(changed),/Room join/)
 changed.indoor=data.indoor.slice(1)
 assert.throws(()=>pack(changed),/Incomplete polygon dispositions/)
})

test('offline test revision, interruption, refused incomplete publication and rollback',t=>{
 const root=mkdtempSync(join(resolve(process.env.ROOM_OUT??'..'),'rooms-'))
 t.after(()=>rmSync(root,{recursive:true,force:true}))
 const opts={test:true},a=install(root,data,opts)
 const h=a.open(dc)
 assert.equal(h.find('1350').record.capacity.normal,252)
 h.release()
 assert.throws(()=>h.find('1350'),/Released/)
 assert.throws(()=>install(root,data),/Incomplete coverage/)
 const changed=structuredClone(data)
 changed.rows[0].capacity.normal=-1
 assert.throws(()=>install(root,changed,opts),/Invalid room/)
 changed.rows[0].capacity.normal=data.rows[0].capacity.normal
 changed.rows[0].gaps.push('Interrupted review')
 assert.throws(()=>install(root,changed,{...opts,beforeSwitch(){throw Error('interrupted')}}),/interrupted/)
 assert.deepEqual(readdirSync(root).sort(),[revision,'release.json'].sort())
 assert.equal(JSON.parse(readFileSync(join(root,'release.json'))).revision,revision)
 assert.deepEqual(readRooms(revision,root,opts).rows(),data.rows)
 assert.throws(()=>readRooms(revision,root),/Incomplete/)
 assert.equal(install(root,data,opts).revision,revision)
 writeFileSync(join(root,revision,'index.json'),'[]')
 assert.throws(()=>readRooms(revision,root,opts),/Integrity/)
})
test('independent registration checks include 0.50 metres but reject 0.51 and singular fits',()=>{
 const controls=[[[0,0],[3,4]],[[2,0],[5,4]],[[0,2],[3,6]]]
 for(const d of [0,.5,.51]){
  const fit=registerSheet(controls,[[[2,2],[5+d,6]],[[4,4],[7,8]]])
  assert.equal(!!fit.transform,d<=.5)
  if(fit.transform)assert.deepEqual(fit.transform([1,1]),[4,5])
 }
 assert.throws(()=>registerSheet([...controls.slice(0,2),[[1,0],[4,4]]],[[[3,2],[6,6]],[[4,4],[7,8]]]),/Singular/)
})
test('real directory, classroom limits, survey positions and detached results',async t=>{
 const run=runtime(t),q=run.service
 await run.started
 assert.equal(q.status,'ready')
 const h=await q.open(dc)
 const a=h.find('1350').record,b=h.find('1351').record,c=h.find('1350A').record
 const repeated=h.find('1350')
 assert(Object.isFrozen(repeated))
 for(let i=0;i<120;i++)assert.equal(h.find('1350'),repeated)
 assert.equal(h.find('1350',2).status,'missing')
 assert.equal(h.find('1350',1,'cim').status,'missing')
 assert.equal(h.find('1350',1,'main').record,a)
 assert.equal(h.find('1350A').record,c)
 assert.equal(h.find('1350').record,a)
 assert.equal(new Set([a.id,b.id,c.id]).size,3)
 assert.equal(a.capacity.normal+b.capacity.normal,502)
 assert.deepEqual([a.doors.length,b.doors.length,c.type],[4,6,'mechanical'])
 assert.equal(h.at(1,-3.501784542,-332.446846123).record.id,a.id)
 assert.equal(h.at(2,-3.501784542,-332.446846123).status,'missing')
 assert.equal(h.byDoor(a.doors[0].id).length,0)
 assert.deepEqual([1,252,253].map(people=>h.select({people}).includes(a)),[true,true,false])
 assert.equal(h.select({level:new Set()}).length,0)
 for(const people of [0,-1,.5,NaN,Infinity,Number.MAX_SAFE_INTEGER+1])assert.throws(()=>h.select({people}),/group size/)
 const hit=await q.locate('dc 1350')
 assert.notEqual(hit.record,a)
 assert.deepEqual(hit.record,a)
 assert.throws(()=>{hit.record.capacity.normal=42},TypeError)
 h.release();h.release()
 assert.throws(()=>h.get(a.id),/Released/)
 assert.throws(()=>h.find('1350'),/Released/)
 for(const [code,label,primary,limit,count] of [
  ['MC','4020',4,126,126],['RCH','101',1,352,352],['QNC','1501',1,null,48],
  ['QNC','1502',1,123,123],['STC','0050',-1,155,152],['DWE','3522A',3,48,48],
  ['HLTH','1689',1,344,340],['STP','105',1,250,250],['REV','200',2,100,90]
 ]){
  const {record:r}=await q.locate(' '+code.toLowerCase(),' '+label.toLowerCase()+' ')
  assert.deepEqual([r.label,r.floor,r.capacity.normal,r.physical.normal],[label,primary,limit,count])
 }
 assert.equal((await q.locate('STC','50')).status,'missing')
 assert.notEqual((await q.locate('DWE','3522')).record.id,(await q.locate('DWE','3522A')).record.id)
 await assert.rejects(q.locate('1350'),/missing-parent/)
 assert.deepEqual((await q.locate('RCH','101')).record.levels,[1,2])
 assert.deepEqual([room('QNC','1501'),room('MC','4021'),room('AL','208'),room('STC','0050')].map(r=>assignable(r)),[null,112,104,152])
 assert.equal(assignable({...a,physical:{...a.physical,normal:0}}),0)
 assert.equal(run.inspect().pages,0)
})
test('calendar keys do not imply another booking or admission. Event limits are separate',async t=>{
 const run=runtime(t)
 await run.started
 const study=await run.service.search([dc,code('LIB'),dc],{channel:new Set(['study'])})
 assert.equal(study.length,14)
 assert.equal(study.filter(r=>r.parent===code('LIB')).length,6)
 assert(study.every(r=>!r.number&&r.admission==='conditional'))
 assert.equal(study.find(r=>r.label==='F').booking.study,'33689')
 assert.equal((await run.service.locate('LIB','3a')).record.label,'.3A')
 for(const [k,n,size] of [['LIB','323',35],['DC','1568',45]]){
  const r=(await run.service.locate(k,n)).record
  assert.deepEqual([r.capacity.event,r.capacity.normal,r.booking.study],[size,null,undefined])
 }
 assert.equal(run.inspect().peakPages,1)
 assert.equal(run.inspect().pages,0)
})
test('two levels, holes, suite, shared door, boundary and exact display before normalized alias',()=>{
 const base=room('DWE','3522')
 const square=(x,y)=>[[x,x],[y,x],[y,y],[x,y],[x,x]]
 function make(id,level,label='XY'){
  const r=structuredClone(base)
  return {...r,id,levels:[level],floor:level,number:label,label,history:[{...r.history[0],label}],
   geometry:'verified',polygons:[{level,rings:[square(0,4)]}],doors:[{...room('DC','1350').doors[0],level,verified:true}]}
 }
 const a=make('a',1),b=make('b',2),c=make('c',1,'xy')
 const index=(...rows)=>indexDetail({parent:base.parent,rows},base.parent,rows.length,manifest.day)
 assert.throws(()=>index(a,make('b',1)),/Duplicate room/)
 for(const n of [-1,.2,Infinity,NaN,Number.MAX_SAFE_INTEGER+1])
  assert.throws(()=>index({...a,physical:{...a.physical,normal:n}}),/Invalid room/)
 const view=index(a,b)
 assert.deepEqual(view.find('XY').candidates,['a','b'])
 assert.equal(view.find('XY',1).record.id,'a')
 assert.equal(view.at(1,2,2).record.id,'a')
 assert.equal(view.at(2,2,2).record.id,'b')
 assert.equal(view.at(2,5,2).status,'missing')
 assert.deepEqual(view.at(1,0,2).candidates,['a'])
 const child={...c,suite:'a',polygons:[{level:1,rings:[square(1,3),square(1.5,2.5)]}]}
 const suite=index(a,child)
 assert.equal(suite.at(1,1.2,1.2).record.id,'c')
 assert.equal(suite.at(1,2,2).record.id,'a')
 assert.equal(suite.find('xy').record.id,'c')
 assert.deepEqual(suite.find(' xy ').candidates,['a','c'])
 assert.equal(suite.byDoor(a.doors[0].id).length,2)
 assert.equal(normalize('  e\u0301  aZß  '),'é AZß')
})

test('cancellation, stale completion, corruption, retry, double release and aborting all readers',async t=>{
 let hold,fail=false,aborts=0
 const load=async(k,signal)=>{
  const bytes=await get(k)
  if(hold&&k.endsWith(hold.suffix)){
   const current=hold
   hold=null
   current.begin.resolve()
   signal.addEventListener('abort',()=>aborts++,{once:true})
   await current.delivery.promise
  }
  if(fail)new Uint8Array(bytes)[5]^=1
  return bytes
 }
 const pause=suffix=>hold={suffix,begin:Promise.withResolvers(),delivery:Promise.withResolvers()}
 const first=runtime(t,load)
 await first.started
 const suffix=first.service.coverage().buildings.find(b=>b.id===dc).digest+'.json'
 for(const all of [true,false]){
  const job=pause(suffix),ctrl=new AbortController(),other=new AbortController()
  const a=assert.rejects(first.service.open(dc,ctrl.signal),{name:'AbortError'})
  const b=assert.rejects(first.service.open(dc,other.signal),{name:'AbortError'})
  await job.begin.promise
  assert.equal(first.inspect().reads,1)
  ctrl.abort()
  await a
  assert.equal(first.inspect().reads,1)
  if(all)other.abort()
  else first.stop()
  await b
  assert.equal(first.inspect().reads,0)
  job.delivery.resolve()
 }
 assert.equal(aborts,2)
 const next=runtime(t,load)
 await next.started
 fail=true
 await assert.rejects(next.service.open(dc),/Integrity/)
 assert.equal(next.inspect().failures,1)
 assert.equal(next.inspect().publications+first.inspect().publications,0)
 fail=false
 const one=await next.service.open(dc),two=await next.service.open(dc)
 assert.equal(one.find('1350').record.id,room('DC','1350').id)
 one.release();one.release()
 assert.equal(next.inspect().handles,1)
 assert.equal(next.inspect().publications,1)
 next.stop();next.stop()
 assert.throws(()=>two.select(),/Released/)
 assert.equal(next.inspect().pages+next.inspect().handles+next.inspect().reads,0)
 const index=pause('index.json')
 const stale=runtime(t,load)
 await index.begin.promise
 stale.stop()
 const active=runtime(t,load)
 await active.started
 index.delivery.resolve()
 await stale.started
 assert.deepEqual([stale.inspect().ready,active.inspect().ready],[0,1])
})
test('a failed index, mismatched parent or production draft is unavailable without publication',async t=>{
 for(const run of [runtime(t,get,'0'.repeat(64)),runtime(t,get,parent.release,false),runtime(t,async k=>{
  const bytes=await get(k)
  if(k.endsWith('index.json'))new Uint8Array(bytes)[0]=0
  return bytes
 })]){
  await run.started
  assert.equal(run.service.status,'unavailable')
  assert.match(run.service.reason,/parent|Incomplete|index/)
  await assert.rejects(run.service.open(dc))
  assert.equal(run.inspect().publications,0)
 }
})
test('the booth and aisle share the actual projection wall on both sides of the concourse',async t=>{
 const {davisWorld,hallZ,hallX,dais}=await import('../../../src/davis-plan.ts')
 const run=runtime(t)
 await run.started
 const h=await run.service.open(dc)
 for(const side of [1,-1]){
  const at=x=>h.at(1,...davisWorld(hallX(x,side),hallZ))
  const name=side===1?'1350':'1351'
  assert.equal(at(dais.rear+.454).record.number,name)
  assert.equal(at(dais.rear-.45).record.number,name+'A')
 }
 h.release()
})

test('operator workstation limit, scope, and historical configuration differences',async t=>{
 const run=runtime(t)
 await run.started
 const cph=await run.service.open(code('CPH'))
 const room=cph.find('1346').record
 assert.equal(room.capacity.normal,160)
 assert.equal(room.capacity.workstations,120)
 assert.equal(room.admission,'conditional')
 assert.equal(cph.select({configuration:'workstations',people:120}).length,1)
 assert.equal(cph.select({configuration:'workstations',people:121}).length,0)
 assert.equal(cph.select({configuration:'workstations',people:1,assign:true}).length,0)
 cph.release()
 assert.equal(data.evidence['historical:B2 350'].old,70)
 assert.equal(data.evidence['inventory:B2 350'].expected,48)
})
test('the last cancellation aborts transport, a surviving caller retains a single shared page',async t=>{
 const ctrl=new AbortController(),gate=Promise.withResolvers()
 let detail=0
 const run=runtime(t,async k=>{
  if(k.split('/').at(-1).length===69){detail++;await gate.promise}
  return get(k)
 })
 await run.started
 const a=run.service.open(dc,ctrl.signal),b=run.service.open(dc)
 ctrl.abort()
 await assert.rejects(a,{name:'AbortError'})
 gate.resolve()
 const h=await b
 assert.equal(h.find('1350').record.number,'1350')
 assert.equal(detail,1)
 h.release()
 assert.equal(run.inspect().pages,0)
})
test('previous forms expire at midnight, retired IDs keep history and cannot transfer a booking',()=>{
 const a=structuredClone(room('LIB','.3A')),day='2026-12-19'
 const form=(label,from,until)=>({label,from,until,source:'fixture'})
 a.history=[form('X01',null,day),form('X02',day,null)]
 const at=(date,label,retired=false)=>{
  const r={...a,label,retired,successors:retired?['new-a','new-b']:[]}
  return indexDetail({parent:r.parent,rows:[r]},r.parent,1,date)
 }
 const before=at('2026-12-18','X01'),now=at(day,'X02')
 assert.equal(before.find('X01').record.id,now.find('X02').record.id)
 assert.equal(now.find('X01').status,'missing')
 const split=at('2026-12-20','X02',true)
 assert.equal(split.get(a.id).status,'retired')
 assert.equal(split.find('X02').status,'missing')
 assert.equal(split.select({channel:new Set(['study'])}).length,0)
})

test('match every floor witness and its binding independently, including a removal from an empty floor',async t=>{
 const {verifyCensus}=await import('./replays.mjs')
 const root=mkdtempSync(join(resolve(process.env.ROOM_OUT??'..'),'rooms-'))
 t.after(()=>rmSync(root,{recursive:true,force:true}))
 const reader=install(root,data,{test:true})
 const {audit,expected}=await verifyCensus(data,reader,root)
 assert.equal(audit.numbered,996)
 assert.equal(audit.files,files.size)
 assert.equal(expected.rooms.length,1012)
 assert.equal(expected.doors.length,4)
 const features=reader.features(dc,'1')
 assert.deepEqual(features.filter(f=>f.doors.length).map(f=>f.label),['1841E','1841F','1842E','1842F'])
 assert.equal(features.find(f=>f.label==='1818').kind,'lift')
 assert.equal(features.find(f=>f.label==='1826').kind,'corridor')
 assert.equal(reader.features(code('MC'),'6').find(f=>f.label==='6811').kind,'lift')
 assert.throws(()=>reader.features('missing'),/Unknown building/)
 assert.equal(expected.booking.length,14)
 assert.deepEqual(report.audit.missing,[])
 assert.deepEqual(report.audit.extra,[])
 assert.equal(report.audit.observations,910)
 assert.equal(report.unreviewed,618)
 assert.equal(report.audit.facilities.sheets.length,488)
 assert.equal(report.audit.facilities.linked,389)
 assert.equal(Object.keys(report.audit.osm.tiles).length,207)
 assert.equal(report.audit.osm.zones.length,10)
 assert.equal(report.audit.osm.relations.length,2)
 assert.equal(report.audit.osm.doorNodes,142)
 assert.equal(report.buildings.filter(b=>!b.floors.length).length,41)
 for(const field of ['north','main','college','east','health-sciences'])
  assert.equal(report.partitionsBySite[field].numbered,report.partitions.campus[field])
 const corrupt=structuredClone(data)
 const b=corrupt.parent.buildings.find(b=>b.code==='PHR')
 b.levels=b.levels.filter(f=>f.key!=='9')
 assert.throws(()=>pack(corrupt),/PHR floors missing \[9\]/)
 corrupt.parent=data.parent
 const bad=corrupt.owners.find(o=>o.key.startsWith('pharmacy:'))
 bad.roomId=room('PHR','0013').id
 assert.throws(()=>pack(corrupt),/Bad witness pharmacy/)
 corrupt.owners=data.owners
 corrupt.rows.find(r=>r.id===room('ERC','2901').id).sheets=['1']
 assert.throws(()=>pack(corrupt),/levels missing \[2\]/)
 assert.equal(readRooms(revision,root,{test:true}).rows().length,1012)
})

test('all nine consumer patterns, labelled PAC groups, residence scopes and owner-only floors',async t=>{
 const {consumers,offline}=await import('./consumer-cases.mjs')
 const run=runtime(t)
 await run.started
 const root=mkdtempSync(join(resolve(process.env.ROOM_OUT??'..'),'rooms-'))
 t.after(()=>rmSync(root,{recursive:true,force:true}))
 const ids=Object.fromEntries(parent.buildings.filter(b=>b.code).map(b=>[b.code,b.id]))
 Object.assign(ids,{STP:ids.UTD,E7:ids.PSE})
 const disk=install(root,data,{test:true})
 const expected=await consumers(offline(disk,ids),ids)
 const live=await consumers(run.service,ids)
 assert.deepEqual(live,expected)
 assert.deepEqual(live.undergraduate,['1350',1,[true,true,false]])
 assert.equal(live.operations.length,1)
 assert.equal(live.notice.length,7)
 assert.equal(live.doors.length,4)
 assert.deepEqual(new Set(live.doors.map(d=>d[4])),new Set(['1841E','1841F','1842E','1842F']))
 assert.equal(run.inspect().peakPages,1)
 assert.equal(run.inspect().handles+run.inspect().pages+run.inspect().reads,0)
 const h=await run.service.open(ids.PAC)
 assert.equal(h.select({category:new Set(['venue'])}).length,2)
 assert.equal(h.select({category:new Set()}).length,0)
 const gym=h.find('PAC Gym').record
 assert.equal(gym.number,null)
 assert.deepEqual(gym.members.map(id=>h.get(id).record.label),['1105','1106'])
 assert.equal(h.select({people:1,configuration:'exam'}).length,0)
 h.release()
 const phr=await run.service.open(ids.PHR)
 const cellar=phr.find('0013').record
 assert.deepEqual([cellar.sheets,cellar.levels,cellar.floor,cellar.admission],[['0'],[],null,'conditional'])
 assert.deepEqual(phr.sheet('0'),[cellar])
 assert.equal(phr.floor(0).length,0)
 assert.equal(phr.find('13').status,'missing')
 phr.release()
 assert.throws(()=>phr.sheet('0'),/Released/)
 assert.equal(room('CGR','3409').floor,3)
 assert.equal(room('REN','2106').capacity.event,10)
 assert.equal(room('REN','2107').capacity.event,null)
 assert.equal(room('IA','2020').booking.event,undefined)
 assert.equal(room('BMH','1016').capacity.normal,61)
 assert.equal(room('LHI','1633').capacity.normal,null)
 assert.equal(room('MC','3004').capacity.normal,null)
 assert.equal(room('HH','227').id,'room-000147')
 assert.equal(room('HH','227').floor,2)
})

test('every MC-6 trace has a valid registration, a matching label and a unique interior',async t=>{
 const {traceMath}=await import('./mc-six.mjs')
 const {paths,errors,transform}=traceMath()
 assert.equal(errors.length,5)
 assert(Math.max(...errors)<.5)
 assert.equal(paths.size,196)
 const run=runtime(t)
 await run.started
 const h=await run.service.open(code('MC'))
 assert.equal(h.floor(6).filter(r=>r.polygons.length).length,paths.size)
 for(const [label,ring] of paths){
  const row=h.find(label,6).record
  const [a,b,c]=ring
  // 6046 wraps the south end of 6044. Its second vertex is concave.
  const point=transform(label==='6046'?[671,889]:a.map((n,i)=>.7*b[i]+.15*c[i]+.15*n))
  assert.equal(h.at(6,...point).record?.id,row.id,label)
  assert.equal(h.at(5,...point).status,'missing')
  assert.equal(h.at(6,...transform(a)).status,'ambiguous')
 }
 assert.equal(h.find('6444A').record.suite,h.find('6444').record.id)
 assert.equal(h.find('6811').status,'missing')
 h.release()
})

test('a verified door cannot follow an unrelated OSM mark or survive an evicted page',async t=>{
 const run=runtime(t)
 await run.started
 const h=await run.service.open(dc)
 for(const label of ['1350','1351']){
  const r=h.find(label).record
  const raw=data.evidence['threshold:'+label].raw
  const verified=r.doors.filter(d=>d.verified)
  assert.equal(verified.length,2)
  for(const d of verified){
   const original=raw.find(mark=>mark.id===d.id)
   assert(original&&!original.verified)
   assert.deepEqual(h.byDoor(d.id),[r])
   assert.equal(d.accessible,null)
   assert.equal(d.height,0)
   assert.equal(h.at(1,d.east-.3*Math.sin(d.facing),d.south-.3*Math.cos(d.facing)).record?.id,r.id)
   assert.notEqual(h.at(1,d.east+.3*Math.sin(d.facing),d.south+.3*Math.cos(d.facing)).record?.id,r.id)
  }
  for(const d of r.doors.filter(d=>!d.verified))assert.deepEqual(h.byDoor(d.id),[])
 }
 h.release()
 assert.throws(()=>h.byDoor('any'),/Released/)
})

test('a reviewed zero needs explicit evidence and a second pass cannot silently omit a room',async()=>{
 const {verifyFloor}=await import('./census.mjs')
 const b=parent.buildings.find(b=>b.code==='DC'),level=b.levels.find(l=>l.key==='1')
 const evidence={parent:b.id,sheet:level.key,part:level.part,source:'owner',revision:'test only',page:1,
  locator:'test panel',buildingNumber:b.number,day:manifest.day,exclusions:[],labels:[],traces:[]}
 const check=rows=>verifyFloor(b,level,rows,{owner:true},[evidence])
 assert.equal(verifyFloor(b,level,[],{}),null)
 assert.throws(()=>check([]),/Unwitnessed zero/)
 evidence.emptyReason='No numbered spaces in synthetic panel'
 assert.equal(check([]),evidence)
 evidence.labels=[['main','1350']]
 assert.throws(()=>check([]),/trace pass/)
 evidence.traces=[['main','1350']]
 assert.throws(()=>check([]),/room export/)
 assert.equal(check([room('DC','1350')]),evidence)
})
