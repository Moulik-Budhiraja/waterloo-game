import test from 'node:test'
import assert from 'node:assert/strict'
import {home,catalogue,close,twice} from '../../../tools/things/exterior-door-family/audit.mjs'
import {local} from '../../geo.ts'
import {fit,select,gap,point} from './fit.ts'
import {accepts,Mechanism} from './mechanism.ts'
import {samples,sounds} from './sound.ts'
import {PhysicsService} from '../physics-and-ragdoll/service.ts'
import {Bodies} from './bodies.ts'
import {cast} from '../player-controller/cast.ts'

const assets=catalogue()
function make(input={}){
  const a=fit(home(input),assets),bank=new Mechanism(a,1)
  const main=bank.named('main'),passive=bank.named('passive'),storm=bank.named('storm')
  const log=[],cues=[]
  bank.listener=n=>log.push(n.event)
  bank.cue=(p,c)=>cues.push(c)
  let serial=0
  const send=(p=main,part='lever',phase='contact',side=1,target)=>bank.request(p.m.key,p.revision,'qa',++serial,
    {generation:1,phase,side,part,target})
  return {a,bank,main,passive,storm,log,cues,send}
}
test('both builds of all 720 combinations retain metric sockets and probes',()=>console.log(twice()))
test('no cut without the host, trim, sweep and connected route',()=>{
  for(const patch of [{ready:false},{floor:''},{route:''},{width:.90},{height:NaN},{trim:0},{storm:true,recess:.1},{clear:()=>false}])
    assert.throws(()=>fit(home(patch),assets))
  assert.equal(select(home({hand:undefined,clear:s=>s<0})).hand,-1)
  assert.match(select(home({storm:undefined,recess:0}),0).exclusion,/recess/)
  for(const [year,n,stock] of [[1960,69,'wood'],[1960,70,'steel'],[1961,29,'wood'],[1961,30,'steel']])
    assert.equal(select(home({stock:undefined,year}),n).stock,stock)
  for(const type of ['french','patio'])for(const bucket of [0,74,75,99]){
    const cut=home({stock:type})
    assert.equal(select({...cut,stock:undefined},bucket).stock,type)
  }
  for(const insert of ['rectangle','diamond'])assert(make({insert}).main.m.pieces.some(p=>p.name==='pane'))
  assert(make({screen:true,storm:true}).storm.m.pieces.some(p=>p.name==='net'))
})
test('one latch per release, no double advance, saved stop and stale serial rejection',()=>{
  const {bank,main,log,cues}=make()
  const intent={generation:1,phase:'contact',side:1,part:'lever'}
  const retry=()=>bank.request(main.m.key,1,'A',1,intent)
  assert.equal(retry().status,'committed');assert.deepEqual(retry(),retry())
  assert.equal(bank.request(main.m.key,2,'A',1,{...intent,side:-1}).reason,'serial conflict')
  bank.advance(0);close(main.q,0)
  bank.advance(.24);close(main.q,.5);bank.advance(.24);close(main.q,1)
  assert.deepEqual(log,['contact','commit','changed','stopped'])
  assert.deepEqual(cues,['latch','motion','stop'])
  assert(accepts(bank.save()))
  assert(!accepts([{...bank.save()[0],q:2}]))
  const next=new Mechanism(bank.assembly,2,bank.save())
  close(next.named('main').q,1)
  assert.equal(next.request(main.m.key,main.revision,'A',3,intent).status,'refused')
  bank.dispose();bank.dispose()
})
test('outside lock requires permission, inside thumb turn retracts only while seated',()=>{
  const {bank,main,send,cues}=make({stock:'steel',locked:true})
  assert.equal(send().reason,'locked')
  bank.advance(.25);close(main.q,0);assert.deepEqual(cues,['rattle'])
  assert.equal(send(main,'bolt').status,'refused')
  send(main,'bolt','contact',-1);close(main.q,0);assert(!main.locked)
  send();bank.advance(.48);close(main.q,1)
  assert.equal(send(main,'bolt','contact',-1).status,'refused')
})
test('storm blocks the inner lock, seats at 5.2, or restarts a full hold on clearance',()=>{
  for(const hand of [1,-1])for(const blocked of [false,true]){
    const {bank,main,storm,send,cues}=make({storm:true,hand})
    assert.equal(send(main,'bolt').reason,'outer cover')
    send(storm);bank.advance(.48);send(storm,'lever','hold');bank.advance(1.52);send(storm,'lever','release')
    const f=bank.frame,[x,z]=local(f.x,f.z,f.yaw,0,.64),body={x,y:f.y,z,id:'walker',r:.30,h:1.70}
    if(blocked)bank.occupants=()=>[body]
    bank.advance(2);close(storm.q,1)
    if(blocked){
      bank.advance(1);assert(storm.blocked);assert(gap(body,f,storm.m,storm.q)>=-1e-9)
      const q=storm.q;bank.occupants=()=>[];bank.advance(2);close(storm.q,q)
    }
    bank.advance(1.2);close(storm.q,0);assert.equal(cues.filter(c=>c==='slap').length,1)
  }
})
test('French meeting order and opposite sliding tracks, both hands',()=>{
  for(const hand of [1,-1]){
    const {bank,main,passive,send}=make({stock:'french',hand,grid:true})
    send();bank.advance(1);close(main.q,1)
    assert.equal(send(passive,'frame').reason,'locked')
    bank.advance(1);send(passive,'edge');assert(!passive.locked)
    bank.advance(1);send(passive,'frame');bank.advance(.48);close(passive.q,1)
    bank.advance(.52);assert.equal(send().reason,'meeting edge')
    send(passive,'frame');bank.advance(.64);send();bank.advance(.64);close(main.q,0)
    const s=make({stock:'patio',hand}),fixed=s.bank.named('surround')
    const prior=point(s.bank.frame,fixed.m,0,[0,0,0])
    s.send(s.main,'pull');s.bank.advance(.42);close(s.main.q*s.main.m.track,.42*hand)
    s.bank.advance(.42);close(s.main.q*s.main.m.track,.84*hand)
    close(prior.distanceTo(point(s.bank.frame,fixed.m,fixed.q,[0,0,0])),0)
  }
})
test('extra case: a crossing prop stalls a long manual stroke until a fresh request',()=>{
  const {bank,main,send}=make(),f=bank.frame
  const [x,z]=local(f.x,f.z,f.yaw,.12,-.45)
  bank.occupants=()=>[{x,y:f.y,z,r:.09,h:1.5,id:'prop'}]
  send();bank.advance(10);const q=main.q
  assert(q>0&&q<1);assert.equal(main.blocked,'prop')
  bank.occupants=()=>[];bank.advance(2);close(main.q,q)
  send(main,'lever','drive',1,1);bank.advance(.48);close(main.q,1)
})
test('driven physics stays aligned with a changing aperture and removes every shape',()=>{
  const solver=new PhysicsService(),{bank,send,main}=make(),f=bank.frame
  const bodies=new Bodies(bank,solver,false)
  const release=solver.beforeStep((_,tick)=>bodies.step(tick))
  function ray(){
    const a=local(f.x,f.z,f.yaw,0,.3),b=local(f.x,f.z,f.yaw,0,-.3)
    return solver.ray([a[0],f.y+1,a[1]],[b[0],f.y+1,b[1]])
  }
  const through=v=>{
    const [x,z]=local(f.x,f.z,f.yaw,0,v)
    return [x,f.y,z]
  }
  const crossing=()=>cast(solver,through(.65),through(-.65))
  assert(crossing().length>0)
  assert(ray().length);send();solver.advance(.24)
  // 0.24 s straddles ticks. Physics publishes only complete 120 Hz steps.
  close(main.q,(28/120)/.48)
  const actual=solver.read(bodies.handle(main))
  const expected=point(f,main.m,main.q,actual.center).toArray()
  actual.position.forEach((v,i)=>close(v,expected[i]))
  close(solver.remaining,.24-28/120)
  solver.advance(.26);close(main.q,1);assert.equal(ray().length,0)
  assert.equal(crossing().length,0)
  release();bodies.dispose();bodies.dispose();assert.equal(solver.states().length,0)
  solver.dispose()
})
test('five separate dry signatures and bounded movement beds',()=>{
  const signatures=new Set()
  for(const model of ['wood','steel','storm','french','patio']){
    const bed=samples(model,'motion',16000)
    assert.equal(bed.length,16000);assert.equal(samples(model,'rattle',16000).length,1920)
    assert.equal(samples(model,'click',16000).length,4000)
    assert(bed.every(n=>Math.abs(n)<=1))
    signatures.add(bed[510])
  }
  assert.equal(signatures.size,5)
})

test('DoorHandling hands off one command per actor serial and drops the provider on unload',async()=>{
  const {fixture}=await import('../door-handling/district-fixture.mjs')
  const host=fixture(),{bank,main,cues}=make()
  const key=main.m.key
  const binding=host.world.bind('home',1,[{key,exterior:bank}])
  try{
    await binding.ready;assert(bank.bound)
    const run=()=>host.world.request(key,1,'player',7,{phase:'contact',generation:1,side:1,part:'lever'})
    assert.equal(run().status,'committed')
    assert.equal(run().status,'committed')
    bank.advance(.24)
    close(host.world.read(key).q,.5)
    assert.deepEqual(cues,['latch','motion'])
    assert.throws(()=>host.world.bind('home',1,[{key,exterior:bank}]))
    binding.release();binding.release()
    assert(!bank.bound)
    assert.equal(host.world.read(key),undefined)
  }finally{binding.release();host.close()}
})

test('a stale control, inaccessible part or simultaneous meeting command cannot move the bank',()=>{
  const {bank,main,passive,send}=make({stock:'french'})
  assert.equal(send(main,'hinges').reason,'invalid control')
  assert.equal(send(main,'bolt','hold').reason,'invalid control')
  assert.equal(send().status,'committed')
  bank.advance(.48)
  assert.equal(send(passive,'edge').status,'committed')
  assert.equal(send(passive,'frame').status,'committed')
  assert.equal(send().reason,'meeting edge')
  bank.advance(.48)
  close(main.q,1);close(passive.q,1)
  assert.equal(send(passive,'frame').status,'committed')
  bank.advance(.64)
  assert.equal(send().status,'committed')
  assert.equal(send(passive,'frame').reason,'meeting edge')
  bank.advance(.64);close(main.q,0);close(passive.q,0)
})

test('registered effects move with the grip and dispose once, even on a mid-stroke unload',()=>{
  const {bank,send}=make(),log=[],voices=[],incidents=[]
  let n=0
  const service={register(owner,key,source){
    const voice={owner,key,source,points:[],stops:0}
    voices.push(voice)
    return {start:({loop})=>{voice.loop=loop;return true},
      move:p=>voice.points.push(p),dispose:()=>voice.stops++}
  }}
  const ctx={player:{elapsed:0},sound:{service},get:()=>({emit:e=>incidents.push(e)})}
  const audio=sounds(ctx,bank,()=>++n,()=>++n,(_,cue)=>log.push(cue))
  send()
  for(let i=0;i<6;i++){bank.advance(.1);audio.update()}
  assert.deepEqual(log,['latch','motion','stop'])
  assert.equal(incidents.length,1)
  assert.equal(incidents[0].actor,'qa')
  assert.equal(voices[0].source.gain,.35)
  assert.equal(voices[1].source.gain,.4)
  assert(voices[1].loop)
  assert(voices[1].points[0].distanceTo(voices[1].points.at(-1))>.3)
  assert.equal(audio.stats().active,0)
  send();bank.advance(.1);audio.update();bank.dispose();audio.dispose();audio.dispose()
  assert.equal(voices.length,3)
  assert(voices.every(v=>v.stops===1&&v.source.bus==='effects'&&v.source.r===2&&v.source.R===32))
})
