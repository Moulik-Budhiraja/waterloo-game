import test from 'node:test'
import assert from 'node:assert/strict'
import town from '../public/assets/population.json' with {type:'json'}
import {home,catalogue} from '../tools/things/exterior-door-family/audit.mjs'
import {start} from '../src/household.ts'
import {fixture} from '../src/things/door-handling/district-fixture.mjs'
import {fit} from '../src/things/exterior-door-family/fit.ts'
import {Mechanism} from '../src/things/exterior-door-family/mechanism.ts'
import {sounds} from '../src/things/exterior-door-family/sound.ts'
import {createHost} from '../src/things/feature-modules/index.ts'
import {createClock} from '../src/things/game-clock/index.ts'
import {links} from '../src/things/game-clock/live.ts'
import {Perception} from '../src/things/perception/index.ts'
import {accepts,createResidents} from '../src/things/resident-model/index.ts'
import residents from '../src/things/resident-model/thing.ts'
import save from '../src/things/save-state/thing.ts'
import {createStore} from '../src/things/save-state/store.ts'

const base={world:'waterloo',revision:0},size=x=>JSON.stringify(x).length
/** Twelve people around a door, all facing it. */
function street(origin=1023){
  const r=createResidents(origin,town),p=new Perception(reason=>assert.fail(reason)),heard=new Map(),ids=town.people.slice(0,12).map(q=>q.id)
  let events=0
  p.attach(r);p.registerScene(()=>({light:()=>1,hits:()=>[]}));p.onEvent(()=>events++)
  ids.forEach((id,i)=>{
    const a=i*2.399,d=4.5*Math.sqrt((i+.5)/12),x=d*Math.cos(a),z=d*Math.sin(a)
    p.track(id,()=>({world:'waterloo',x,y:0,z,yaw:Math.atan2(x,z)}))
    p.listen(id,undefined,n=>{if(n.heard||n.visible)heard.set(id,(heard.get(id)??0)+1)})
  })
  const memories=()=>{const {rows}=r.save();return ids.flatMap(id=>rows[id]?.memories??[])}
  return {r,p,ids,heard,memories,events:()=>events,
    punch:()=>p.prepare({...base,actor:'player',action:'swing',required:['torso','hand'],points:[
      {role:'torso',x:0,y:1.38,z:0},{role:'hand',x:0,y:1.4,z:-.5,detail:'action'}]}).commit()}
}
/** An ordinary building door and a house door, both heard through this street's perception. */
function doors(w){
  const f=fixture({single:true,width:.9}),get=f.ctx.get
  f.ctx.get=id=>id==='perception'?w.p:get(id);f.enter()
  const leaf=f.world.district.find(f.world.audit('Waterloo')[0].key)
  leaf.operator='player'
  const bank=new Mechanism(fit(home({frame:{x:0,y:0,z:0,yaw:0}}),catalogue()),1,[])
  let noise=0
  sounds({get:()=>w.p,player:{elapsed:0},sound:{}},bank,()=>1,()=>++noise,()=>{})
  return {inside:cue=>f.world.cue(leaf,cue),house:cue=>bank.cue(bank.named('main'),cue,'leaf',undefined,'player'),
    close(){f.close();bank.dispose()}}
}
const everyday={inside:['press','release','click','slam','rattle','dry'],
  house:['latch','click','slam','slap','rattle','lock','unlock','button','joint']}

test('using doors beside people adds nothing to the save, and everyone still hears them',()=>{
  const w=street(),d=doors(w),empty=size(w.r.save())
  let sent=0
  for(let i=0;i<10;i++)for(const kind of ['inside','house'])for(const cue of everyday[kind]){d[kind](cue);sent++}
  assert.equal(w.events(),sent)
  assert.deepEqual(w.ids.map(id=>w.heard.get(id)),w.ids.map(()=>sent))
  assert.equal(size(w.r.save())-empty,0,'characters added by '+sent+' door sounds')
  assert.deepEqual(w.memories(),[])
  d.close()
})
test('a punch, a door broken in and a sound nobody can place are still remembered',()=>{
  const w=street(),d=doors(w)
  d.inside('release');d.house('latch')
  assert.equal(w.punch(),true)
  for(const cue of ['impact','torn','shatter'])d.house(cue)
  assert.equal(w.p.emit({...base,owner:'street',serial:1,time:0,actor:'player',points:[],sound:{kind:'gunshot',x:0,y:1,z:0}}).status,'committed')
  const all=w.memories()
  assert.equal(all.length,5*12);assert(all.every(m=>m.retained))
  w.r.advanceTo(1023+366*1440)
  for(const id of w.ids){
    const [shot,glass,strike,keeper,swing]=w.r.recall(id,{kind:'perception'}).map(m=>JSON.parse(m.outcome))
    assert.equal(swing.visible.action,'swing');assert.equal(shot.heard.kind,'gunshot')
    assert.deepEqual([keeper,strike,glass].map(f=>f.heard.subtype),['wood-impact','wood-torn','wood-shatter'])
  }
  d.close()
})
test('an older save loads without its door memories and keeps every other one',async t=>{
  const time=Date.UTC(2026,11,30,19),origin=Math.floor(time/60000),w=street(origin)
  // What doors sent before their everyday sounds were marked.
  let serial=0
  const sound=(actor,kind,subtype,x=0,role='leaf',R)=>assert.equal(w.p.emit({...base,owner:'old',serial:++serial,time:0,actor,action:subtype??'entry',
    points:[{x,y:1,z:0,role,detail:'action'}],sound:{x,y:1,z:0,kind,subtype,R}}).status,'committed')
  const empty=size(w.r.save())
  for(let i=0;i<20;i++){sound('player','latch','release');sound('player','impact','slam');sound(undefined,'latch','wood-click')}
  const grown=size(w.r.save())-empty,first=w.r.save().sequence
  assert.equal(w.memories().length,60*12)
  sound('player','latch',undefined,0,'door');w.punch();sound('player','impact','wood-torn')
  // Nobody near this one can hear, as if its only witness were deaf.
  sound('player','impact','wood-torn',0,'leaf',0)
  sound('player','latch',undefined,9)
  const old=w.r.save(),rest=w.memories().filter(m=>m.sequence>first)
  assert(rest.filter(m=>m.sequence===old.sequence).length>0,'a latch somebody heard without seeing it')
  assert(rest.some(m=>{const {visible,heard}=JSON.parse(m.outcome);return visible?.points.every(p=>p.role==='leaf')&&!heard}),'a door somebody saw broken in and nobody heard')
  assert.ok(accepts(old))

  const records=new Map([['waterloo.thing.1.resident-model',JSON.stringify({version:1,data:old})]])
  const storage={getItem:key=>records.get(key)??null,setItem:(key,value)=>records.set(key,value)}
  const clock=createClock(time),city={workers:town.people,state:{data:{people:{}}},crowd:{}}
  links.set(city,{homes:{town,s:start({year:2026,month:12,day:30,dayOfWeek:3,minute:840},town),actors:[{},{},{},{}],guard:{}}})
  let people
  const host=createHost([{id:'game-clock',setup:()=>({service:clock})},{...save,createStore:entries=>createStore(entries,()=>storage)},
    residents,{id:'reader',requires:['resident-model'],setup(ctx){people=ctx.get('resident-model');return {}}}],
  {city,people:{walks:{paths:[]},seats:{cells:new Map()},riders:[]},clock:{current:()=>({})}})
  t.after(()=>{host.rollback();clock.stop()})
  await host.start()
  const next=people.save()
  assert.deepEqual(w.ids.flatMap(id=>next.rows[id].memories),rest)
  assert.deepEqual([next.sequence,next.marks.perception,next.events.length],[old.sequence,old.marks.perception,old.events.length])
  assert.ok(accepts(next))
  assert(size(old)-size(next)>grown*.85,(size(old)-size(next))+' of '+grown+' characters came back')
  // The feature goes on writing from where the older save stopped.
  const p=new Perception(reason=>assert.fail(reason))
  p.attach(people);p.registerScene(()=>({light:()=>1,hits:()=>[]}));p.track(w.ids[0],()=>({world:'waterloo',x:0,y:0,z:3,yaw:0}))
  p.prepare({...base,actor:'player',action:'swing',required:['torso'],points:[{role:'torso',x:0,y:1.38,z:0}]}).commit()
  assert.equal(people.serial('perception'),old.marks.perception+1)
})
