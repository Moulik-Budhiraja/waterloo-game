import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Matrix4} from 'three'
import {Walker,Bounds} from '../../physics.ts'
import {PhysicsService} from '../physics-and-ragdoll/service.ts'
import {liveWorld} from '../physics-and-ragdoll/world.ts'
import {PlayerController} from '../player-controller/controller.ts'
import {JumpFlight} from '../jump-and-landing/flight.ts'
import {TraversalService} from '../traversal-markup/service.ts'
import {extract,slab} from '../traversal-markup/index.ts'
import {journal} from './events.ts'
import {select} from './select.ts'

function run({g=.4,H=1.6,yaw=0,panel=false,ceiling=false,departure=0,forward=0,deny=-1,travel=-1}={}){
  const p=new Walker(),plan={floor:()=>0,terrain:{},blocks:{around:()=>[]}}
  const physics={plan,wet:()=>false,swimmable:()=>false,roof:()=>Infinity,height:()=>0,furniture:new Bounds()}
  const s=physics.bodies=new PhysicsService(liveWorld({physics,ground:{},plan,rooms:{live:new Map()},sound:{}}))
  const c=new PlayerController(p,physics,s,()=>{}),flight=new JumpFlight(c,p,physics)
  const marks=new TraversalService(s),events=[],rows=[]
  function box(id,position,half){
    const b=s.registerBody({owner:'lab',id,mode:'static',position,parts:[{id,shape:{kind:'box',half}}]})
    assert(b.ok)
    return b.handle
  }
  box('plate',[0,.35,-5],[5,.05,9])
  const body=box('lip',[0,.4+H/2,-g-1],[1.5,H/2,1])
  if(panel)box('panel',[0,1.85,-.35],[1.5,1.45,.01])
  if(ceiling)box('ceiling',[0,3.82,-1],[1.5,.05,.35])
  const profile={version:1,owner:'lab',model:'box',variant:'plain',part:'lip',surface:'front',
    material:'concrete',date:'2026-12-25',reason:'field gauge',source:'test',floor:-H/2,triangles:slab(-1.5,1.5,1,2,H/2)}
  marks.bind({body,instance:'lip',owner:'lab',variant:'plain',revision:'test',level:0,pose:new Matrix4(),
    parts:['lip'],patches:[{profile,marks:extract(profile,'test')}]})
  p.teleport(0,.9,0,yaw)
  p.launchY=.9+departure;p.grounded=false;p.lastGround=-1
  flight.onFlight(e=>events.push(e.kind))
  const log=journal(p,c,marks),records=[],late=[]
  let allowed=true
  log.api.onMantle(e=>{
    assert(Object.isFrozen(e)&&Object.isFrozen(e.contacts[0]))
    records.push(e)
    if(e.kind==='supported')log.api.onMantle(r=>late.push(r))
  })
  const off=flight.registerGrip(q=>select(marks,q,undefined,()=>allowed),true)
  for(let i=0;i<90;i++){
    allowed=i!==deny
    if(i===travel)p.teleport(0,.4,3,0)
    c.frame();c.collect(1/120,{forward,jumpHeld:deny>=0,right:0,jump:i===0||i===20&&!!forward&&deny<0,run:false},0)
    s.advance(1/120)
    rows.push([p.y,p.z,p.heading,p.grounded])
  }
  log.stop();log.stop();off();marks.stop();flight.stop();s.dispose()
  return {events,rows,records,late}
}
test('inclusive limits and ordinary return to support',()=>{
  for(const options of [{},{H:2.8},{g:.56},{yaw:Math.PI/3},{departure:11.999}]){
    const {events,rows}=run(options)
    assert.deepEqual(events,['gripAccepted'],JSON.stringify({options,events,first:rows[0]}))
    const top=.4+(options.H??1.6)
    assert(Math.abs(rows[11][0]-Math.max(.9,top-1.75))<1e-8)
    assert(Math.abs(rows[23][0]-top+.9)<1e-8)
    assert(Math.abs(rows[37][0]-top-.085)<1e-8)
    assert(Math.abs(rows[11][2])<1e-8)
    assert(!rows[61][3]&&rows[62][3]&&rows[89][3])
    assert(Math.abs(rows[89][1]+(options.g??.4)+.3)<1e-8)
  }
})
test('outside limits, blocked hands and crest-only ceiling keep the fall',()=>{
  for(const options of [{H:2.801},{g:.561},{yaw:Math.PI/3+.001},{panel:true},{ceiling:true},{departure:12}]){
    const {events,rows}=run(options)
    assert(!events.includes('gripAccepted'),JSON.stringify(options))
    assert(Math.abs(rows[0][0]-.9+7.9/14400)<1e-8)
  }
})
test('continued forward input exits without a queued jump',()=>{
  const {events,rows}=run({forward:1})
  assert.deepEqual(events,['gripAccepted'])
  assert(rows[89][1]<-.8)
})
test('committed plant and finish lose ties to denial, without recycling held input',()=>{
  for(const deny of [11,24,62]){
    const {records,events}=run({deny,forward:.2})
    assert.equal(records.at(-1).kind,'aborted')
    assert.equal(records.at(-1).step,deny+1)
    assert.equal(records.filter(e=>e.kind==='planted').length,Number(deny>=12))
    assert.equal(events.filter(e=>e==='gripAccepted').length,1)
  }
})
test('teleport retires once and listener changes wait for the next solve',()=>{
  const {records,rows}=run({travel:24})
  assert.deepEqual(records.map(e=>e.kind),['reserved','planted','aborted'])
  assert.equal(rows.at(-1)[1],3)
  const done=run()
  assert.deepEqual(done.late,[])
  assert.deepEqual(done.records.map(e=>e.step),[1,12,32,63,63])
  assert(Math.abs(done.records.at(-1).fraction-.4)<1e-8)
})
