import test from 'node:test'
import assert from 'node:assert/strict'
import {adapter,schedule} from './cases.mjs'
import {anchors,auditAnchor} from './anchors.mjs'
import {courses,required,inventory,coverage,registry} from './routes.mjs'
import {withdrawal,approach} from './check.mjs'
import {progress} from './measure.mjs'
import {walkingGrade,physicsGrade} from './performance.mjs'
import {checkChairs,padEpisode,fieldStops} from './assert-route.mjs'
import {preflight} from '../../../src/things/movement-test-courses/sites.ts'

test('all seven sites retain their controls and distinct conditional schedules',()=>{
  const all=courses(),at=id=>all.find(c=>c.id===id)
  assert.throws(()=>registry([['new-owner','arts-up','dock-rail']]),/family/)
  assert.throws(()=>registry([['new-owner','arts-up','missing','arts-clear']]),/family/)
  assert.equal(all.length,17)
  assert.equal(new Set(inventory).size,22)
  assert.deepEqual(all.slice(4).map(c=>c.id),required.slice(4))
  assert.deepEqual(at('slc-ledge').inputs,at('slc-miss').inputs)
  assert.deepEqual(at('ion-open').inputs,at('ion-shut').inputs)
  assert.deepEqual(at('field-drop').inputs,at('dock-lip').inputs)
  assert.deepEqual(at('slc-ledge').inputs.slice(1,4),[[17,'down','Space'],[17,'up','Space'],[20,'down','Space']])
  assert.deepEqual(at('mc-chair').inputs.map(e=>e[0]),[6,8,48,50])
  assert.equal(at('mc-chair').level,'2')
  const busy=at('mc-occupied')
  assert.deepEqual(busy.pose,at('mc-chair').pose)
  assert.deepEqual(busy.cameras,at('mc-chair').cameras)
  assert.equal(busy.level,'2')
  assert.equal(busy.ticks,90)
  assert.deepEqual(busy.inputs.filter(e=>e[2]==='KeyE'),[...at('mc-chair').inputs,[72,'down','KeyE'],[74,'up','KeyE']])
  assert.deepEqual(busy.inputs.filter(e=>e[2]!=='KeyE'),[[12,'down','Escape'],[14,'up','Escape']])
  assert.notEqual(busy.fixtures[adapter].profile,at('mc-chair').fixtures[adapter].profile)
  for(const tick of [6,7,35,36,48,72,90])assert(schedule(busy,[]).includes(tick))
  assert.equal(at('pac-pad').level,'1')
  assert.equal(at('ion-depart').ticks,1440)
  assert.equal(at('lake-return').ticks,390)
  assert.deepEqual(coverage(required,required,()=>false).integrations.map(r=>r.ticks),[204,480,480,120,162])
  const evidence=anchors(all)
  delete evidence.cases['ion-open']
  assert.throws(()=>anchors(all,evidence),/inventory/)
  at('mc-chair').pose[0]+=.01
  assert.throws(()=>anchors(all),/baseline/)
})

test('coincident vertical pad triangles retain distinct ids in one refusal',()=>{
  const face=(id,y)=>({step:37,contact:{part:'room',fraction:.87,normal:[0,0,1],
    body:{id:'room/43250596/1/lens/'+id},point:[0,y,1]}})
  const hits=[face(1,1.8),face(2,2),face(3,2.3)]
  assert(padEpisode(hits))
  assert(!padEpisode([...hits,hits[0]]))
  hits[2].step++
  assert(!padEpisode(hits))
  hits[2].step--
  hits[2].contact.point[2]+=.00001
  assert(!padEpisode(hits))
})

test('the rejected PAC diagnostic cannot replace the mandatory site',()=>{
  const c=courses().find(c=>c.id==='pac-pad'),diagnostic=approach(c)
  assert(!inventory.includes(diagnostic.id))
  assert.deepEqual(diagnostic.inputs,c.inputs)
  assert.deepEqual(diagnostic.pose,c.pose)
  assert(c.wait.includes(adapter+'/site'))
  assert(!diagnostic.wait.includes(adapter+'/site'))
  assert.throws(()=>approach(courses()[0]))
})

test('withdrawal is a regression, promotion requires a separate review, discovery is reversible',()=>{
  const without=required.filter(id=>id!=='mc-chair')
  const before=coverage(required,required,()=>false)
  assert.deepEqual(coverage(without).lost,['mc-chair'])
  assert.equal(coverage(without).ok,false)
  const installed=id=>['sit-anywhere','smart-object-actions'].includes(id)
  assert(coverage(required,required,installed).ok)
  for(const owner of ['sit-anywhere','smart-object-actions']){
    const result=coverage(required,required,id=>id!==owner&&installed(id))
    assert.deepEqual(result.lost,['mc-occupied'])
    assert(!result.ok)
  }
  assert.deepEqual(coverage(required.filter(id=>id!=='mc-occupied')).lost,['mc-occupied'])
  assert.equal(coverage(required,required,id=>installed(id)||id==='surface-swimming').ok,false)
  assert.equal(coverage(required,[...required,'pac-swim'],()=>false).ok,false)
  assert.deepEqual(coverage(required,required,()=>false),before)
  assert.equal(withdrawal(required).ok,true)
  assert.equal(withdrawal(without).ok,false)
})

test('the next context starts at zero and cannot round away the MC session',()=>{
  const epoch=1781625600000
  preflight(epoch,138)
  assert.throws(()=>preflight(epoch+64*1000/60,138),/stale/)
  assert.throws(()=>preflight(epoch,139),/stale/)
  preflight(epoch,138)
})

test('schedule brackets suspended owners independently of controller ticks',()=>{
  const c=courses().find(c=>c.id==='ion-depart')
  const rows=[{tick:35,observations:{[adapter]:{events:[],owner:'walker'}}},
    {tick:36,observations:{[adapter]:{events:[],owner:'passenger'}}}]
  for(const t of [35,36,96,1320,1440])assert(schedule(c,rows).includes(t))
})

test('loss of carriage or a changed seat fails on the first different boundary',()=>{
  const r={owners:[['seat',7],['walker',49]],checkpoints:[]}
  const actual={owners:[{tick:7,to:'seat'},{tick:49,to:'walker'}]}
  assert.equal(auditAnchor(r,actual).first,null)
  actual.owners[0].to='walker'
  assert.equal(auditAnchor(r,actual).first.step,14)
  assert.equal(auditAnchor({owners:[['passenger',36]],checkpoints:[]},{owners:[]}).first.step,72)
})

test('occupied MC requires the reviewed cast and live lock readback before the first E',()=>{
  const all=courses(),data=anchors(all),prior=data.cases['mc-occupied']
  const summary=structuredClone(prior.review.summary)
  const chairs=summary.facts.chairs
  const failures=[]
  const check=(tick,event,ok)=>{if(!ok)failures.push([tick,event])}
  checkChairs([{chairs}],check)
  assert.deepEqual(failures,[])
  checkChairs([{chairs},{chairs:chairs.slice(1)}],check)
  assert.deepEqual(failures[0],[1,'chair inventory'])
  failures.length=0
  chairs[0].locked=false
  checkChairs([{chairs}],check)
  assert.deepEqual(failures[0],[0,'chair reservation'])
  assert.equal(auditAnchor(prior,summary,prior.review.initial).first.event,'chair inventory')
  prior.replayVerified=false
  assert.throws(()=>anchors(all,data),/mc-occupied/)
})

test('a moving module does not provide progress, the second window catches backtracking',()=>{
  const c={ticks:61,pose:[0,0,0]}
  const rows=Array.from({length:62},(_,i)=>({held:['KeyW'],inputs:[],observations:{[adapter]:{
    owner:'passenger',train:{v:i/600},feet:[0,0,-i],speed:1,events:[]}}}))
  const failures=[],run=()=>progress(c,rows,(...args)=>failures.push(args))
  assert.equal(run().windows,2)
  assert.equal(failures.length,0)
  rows[61].observations[adapter].train.v=.099
  run()
  assert.equal(failures[0][0],122)
  failures.length=0
  for(const row of rows)row.observations[adapter].train.v=0
  run()
  assert.equal(failures[0][0],120)
})

test('the field route counts both braking intervals and cannot hide a missed stop',()=>{
  const stops=[]
  fieldStops((t,_,actual,z)=>{stops.push(t);assert.ok(Math.abs(z-actual)<1e-9)},169.3085,168.44)
  assert.deepEqual(stops,[120,162])
  for(const [a,b] of [[169.3085,168.633],[169.5,168.44]]){
    const failed=[]
    fieldStops((t,_,actual,z)=>{if(Math.abs(z-actual)>.001)failed.push(t)},a,b)
    assert.equal(failed.length,1)
  }
})

function timer(excess=30){
  const samples={legacy:Array(21).fill(2),managed:Array(21).fill(2+excess)}
  const cost={managed:{steps:2520,distance:1.351,p95:2+excess},legacy:{steps:2520,p95:2},paired:{p95:excess/120}}
  const rates=Object.fromEntries([30,60,120,144].map(hz=>[hz,{release:90,step:120,stop:114,distance:1.351,speed:0,launches:0}]))
  const views=Object.fromEntries(['F-player','F-wide','A-player','A-wide'].map(id=>[id,{
    w:640,h:400,lit:256000,max:1,control:0,events:0,reduced:[3,4,5],disabled:[3,4,5]}]))
  const live=structuredClone({samples,cost,rates})
  live.cost.managed.distance=.98
  for(const r of Object.values(live.rates))r.distance=.98
  return {samples,cost,rates,views,live}
}
test('walking checks both p95s, all frame rates and identical instrumented pixels',()=>{
  assert.equal(walkingGrade(timer()).ok,true)
  assert.equal(walkingGrade(timer(30.01)).ok,false)
  const live=timer()
  live.live.rates[60].distance=1.351
  assert.equal(walkingGrade(live).ok,false)
  const swapped=timer()
  swapped.cost.managed.distance=.98
  assert.equal(walkingGrade(swapped).ok,false)
  const counter=timer()
  counter.rates[144].step--
  assert.equal(walkingGrade(counter).ok,false)
  const pixels=timer()
  pixels.views['A-wide'].control=1
  assert.equal(walkingGrade(pixels).ok,false)
  const missing=timer()
  missing.samples.managed.pop()
  assert.throws(()=>walkingGrade(missing))
})

test('a successful owner process cannot mask an awake rig, slow grid or missed palm',()=>{
  const plants=['left palm','right palm','right foot','left foot'].map(name=>({name,part:'low',gap:.005}))
  const data={'bound-empty':{batches:Array(20).fill(1),p95:1,count:0,tick:1260,faults:0},
    'bound-grid':{batches:Array(20).fill(4),p95:4,count:76,tick:1260,faults:0},
    'bound-one-fall':{p95:4,increase:3},'bound-fatal':{fatal:true,incidents:1,parts:15,asleep:15,faults:0,tick:3600},
    'bound-plants-true':plants,'bound-plants-false':structuredClone(plants),'bound-walking-repeat':timer().cost}
  assert.equal(physicsGrade(data,'bound').ok,true)
  data['bound-fatal'].asleep=0
  assert.equal(physicsGrade(data,'bound').ok,false)
  data['bound-fatal'].asleep=15
  plants[0].gap=.142
  assert.equal(physicsGrade(data,'bound').fit,false)
  plants[0].gap=0
  data['bound-grid'].batches.fill(4.0001)
  data['bound-grid'].p95=4.0001
  assert.equal(physicsGrade(data,'bound').budget,false)
  data['bound-fatal'].incidents=0
  delete data['bound-fatal'].fatal
  delete data['bound-walking-repeat']
  delete data['bound-plants-true']
  delete data['bound-plants-false']
  const stopped=physicsGrade(data,'bound')
  assert.equal(stopped.ok,false)
  assert.equal(stopped.sleeping,false)
  assert.equal(stopped.missing.length,3)
})
