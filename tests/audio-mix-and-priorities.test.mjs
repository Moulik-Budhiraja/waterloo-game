import test from 'node:test'
import {mapSettings,settingsCommand} from '../src/map-settings.ts'
import assert from 'node:assert/strict'
import thing from '../src/things/audio-mix-and-priorities/thing.ts'
import {Mix,defaults,accepts,channels,gain,factsOf,submerged,resolve} from '../src/things/audio-mix-and-priorities/index.ts'
import {AudioService,buses} from '../src/things/audio-system/index.ts'
import {routing} from '../src/things/phone-network-and-numbers/routing.ts'
import {resolver} from '../src/things/localized-text-system/index.ts'
import {checkpoints} from '../src/things/feature-modules/storage.ts'

const row=(percent,muted=false)=>({percent,muted})
function fixture(saved,locale='en-CA'){
  const a=new AudioService(),writes=[],r=resolver()
  const text={resolve:m=>r.resolve(m,locale),format:(p,n)=>new Intl.NumberFormat(locale,{style:p}).format(n)}
  const m=new Mix(a,text,saved,()=>writes.push(m.save()),factsOf(0))
  return {m,a,writes}
}
test('the device record has eight complete rows, no extra data or inherited fields',()=>{
  assert.equal(thing.version,1);assert.equal(thing.scope,'device')
  const s=defaults()
  assert.deepEqual(Object.keys(s),['master','speech','effects','ambience','music','radio','interface','vehicles'])
  assert(accepts(s))
  const {m,writes}=fixture(s)
  s.radio.percent=0
  assert.equal(m.read().committed.radio.percent,100)
  const bad=[null,[],{...s,junk:1},Object.create(s),{...s,[Symbol()]:2},
    ...[row(-1),row(101),row(.5),row(NaN),row(Infinity),row(5,1),{percent:1},{...row(1),duck:1},undefined]
      .map(radio=>({...s,master:row(1),radio}))]
  for(const record of bad){
    assert(!accepts(record))
    assert.equal(m.configure(record),'rejected')
  }
  assert.deepEqual(m.save(),defaults())
  assert.equal(writes.length,0)
  delete s.speech
  assert(!accepts(s))
  assert.deepEqual(fixture(s).m.save(),defaults())
})
test('percent taper, independent switches, reset, preview supersession and stale commits',()=>{
  for(const [p,g] of [[0,0],[1,.0001],[25,.0625],[50,.25],[75,.5625],[99,.9801],[100,1]]){
    assert(Math.abs(gain(row(p))-g)<1e-10);assert.equal(gain(row(p,true)),0)
  }
  const {a,m,writes}=fixture()
  assert.equal(m.configure({master:row(50),radio:row(25)}),'applied')
  assert.equal(a.levels().master,.25)
  const stale=m.preview({radio:row(66)})
  const p=m.preview({radio:row(80)})
  assert.equal(stale.confirm(),'rejected')
  assert.equal(stale.cancel(),'rejected')
  assert(Math.abs(a.levels().buses.radio.user-.64)<1e-10)
  assert.equal(m.save().radio.percent,25)
  p.cancel();assert.equal(a.levels().buses.radio.user,.0625)
  const next=m.preview({radio:row(0,true)})
  next.confirm();assert.equal(next.confirm(),'rejected')
  assert.equal(m.configure({radio:row(44)},1),'rejected')
  const radio=()=>m.settings().rows[5]
  radio().commit(50);assert.deepEqual(m.save().radio,row(50,true))
  radio().toggle();assert.equal(a.levels().buses.radio.user,.25)
  assert.equal(m.reset(),'applied');assert.equal(m.reset(),'unchanged')
  assert.deepEqual(m.save(),defaults());assert.equal(writes.length,5)
  assert.deepEqual(fixture(undefined,'fr-CA').m.settings().rows.map(r=>r.name),
    ['Général','Voix','Effets','Ambiance','Musique','Radio','Interface','Véhicules'])
})
test('delivery is ordered and isolated even under a failed subscriber and nested edits',()=>{
  const {m,writes,a}=fixture(),events=[]
  m.subscribe(()=>{throw Error('broken')})
  m.subscribe(s=>{
    s.committed.master.percent=-1
    if(s.revision===1)m.configure({effects:row(30)})
  })
  const off=m.subscribe(s=>events.push([s.revision,s.committed.master.percent,m.read().revision]))
  m.configure({master:row(10)})
  assert.deepEqual(events,[[1,10,1],[2,10,2]])
  off();off()
  const p=m.preview({radio:row(8)})
  m.sample(factsOf(63))
  m.stop();m.stop()
  assert.equal(p.confirm(),'rejected')
  assert.equal(m.reset(),'rejected')
  assert.deepEqual(a.levels(),new AudioService().levels())
  assert.equal(writes.length,2)
})
test('a nested pause and resume both arrive and an old lease cannot cancel a queued preview',()=>{
  const {m}=fixture(),seen=[]
  const old=m.preview({radio:row(40)})
  let first=true
  m.subscribe(s=>{
    seen.push([s.mask,s.preview.radio.percent])
    if(!first)return
    first=false
    m.sample(factsOf(33));m.sample(factsOf(1))
    m.preview({radio:row(55)})
    old.cancel()
  })
  m.sample(factsOf(1))
  assert.deepEqual(seen,[[1,40],[33,40],[1,40],[1,55]])
  assert.equal(old.confirm(),'rejected')
  assert.equal(m.save().radio.percent,100)
})
test('a rejected write keeps the session edit, retry saves it and protected records survive',()=>{
  const initial={version:9,data:{future:1}}
  let disk=initial,fail=false
  const open=checkpoints({read:()=>disk,write:(_,v)=>{if(fail)throw Error('denied');disk=v}})
  const load=()=>open(thing,()=>{})
  const protectedSlot=load()
  protectedSlot.write(defaults())
  assert.equal(disk,initial)
  disk=undefined
  const slot=load(),{m}=fixture(slot.saved)
  m.configure({ambience:row(27)})
  fail=true
  assert.throws(()=>slot.write(m.save()))
  assert.deepEqual(load().saved.ambience,row(27))
  fail=false;slot.write(m.save())
  assert.deepEqual(disk,{version:1,data:m.save()})
})
test('all six bits are independent, menu under pause, changed settings during pause and recovery',()=>{
  const {a,m,writes}=fixture()
  const rows=[[1,1,1,1,1,1,.5],[1,.8,.4,1,1,1,1],[1,.8,.6,.5,.5,1,.6],
    [.5,.5,.4,.5,.25,1,.25],[1,.6,.5,.6,.6,1,.5],[0,0,0,0,0,0,0]]
  for(let mask=0;mask<64;mask++){
    const f=factsOf(mask);m.sample(f)
    const levels=a.levels()
    assert.equal(m.read().mask,mask)
    buses.forEach((key,i)=>{
      const policy=Math.min(1,...rows.filter((_,j)=>mask>>j&1).map(r=>r[i]))
      assert.deepEqual(levels.buses[key],{user:1,policy,duck:1})
      assert.equal(resolve(f)[key],policy)
    })
  }
  assert.equal(writes.length,0)
  m.configure({radio:row(50)})
  m.sample(factsOf(4))
  assert.deepEqual(a.levels().buses.radio,{user:.25,policy:.5,duck:1})
  assert.deepEqual([-6.268,-6.267,-6.266].map(y=>submerged(true,y)),[true,false,false])
  assert(!submerged(false,-8))
})
test('batchLevels publishes one fully resolved selection and retains the outer pose batch',()=>{
  const a=new AudioService(),calls=[]
  const param=()=>({cancelScheduledValues(){},setValueAtTime(){},linearRampToValueAtTime(){}})
  const node=()=>({gain:param(),connect:t=>t,disconnect(){}})
  a.attach({currentTime:0,createGain:node,createWaveShaper:node},node())
  const remove=a.setPolicy(()=>{calls.push(a.levels());return []})
  calls.length=0
  a.batchLevels(()=>{
    a.setMaster(.5)
    a.batchLevels(()=>{for(const b of buses)a.setBus(b,.75,.25)})
    assert(!a.setBus('radio',NaN))
    assert.equal(calls.length,0)
  })
  assert.deepEqual(calls,[a.levels()])
  a.batching=true
  a.batchLevels(()=>a.setMaster(1));assert(a.batching)
  assert.equal(calls.length,1)
  a.commit(a.pose);assert.equal(calls.length,2)
  assert.throws(()=>a.batchLevels(()=>{throw Error('abort')}));assert(!a.batching)
  remove();a.dispose()
})
test('only completed player calls and emergencies publish, including internal drops and teardown',()=>{
  const phone={subscribe:()=>()=>{},can:()=> 'ok',activity(){},admit:()=>({}),release:()=>true,reception(){}}
  const directory={subscribe:()=>()=>{},open:()=>true,contact:()=>true}
  const route=routing(phone,directory,()=> 'outside')
  const events=[]
  route.listenAnswered(()=>{throw Error('bad reader')})
  route.listenAnswered(event=>events.push(event))
  const dial=(event,channel='call',target='test')=>route.admit({actor:'player',target,event,channel,device:'one'})
  const first=dial('one')
  assert(route.busy('player'));assert.deepEqual(events,[{connected:false,session:null}])
  route.release(first);assert(!route.complete(first))
  const second=dial('two')
  assert(route.complete(second));assert(!route.complete(second))
  const late=[]
  const off=route.listenAnswered(e=>late.push(e.connected))
  route.endpoint('test',{powered:false});route.endpoint('test',{powered:true})
  assert(!route.complete(second))
  off();assert.deepEqual(late,[true,false])
  const third=dial('three')
  assert(route.complete(third))
  const emergency=dial('emergency','emergency','911')
  assert(route.complete(emergency));route.stop();route.stop()
  assert.deepEqual(events.map(e=>e.session),[null,1,null,2,null,3,null])
  assert.deepEqual(events.map(e=>e.connected),[false,true,false,true,false,true,false])
  assert(events.every(e=>Object.keys(e).length===2))
})

test('map entry works in both binding orders, returns focus and yields to a permanent screen',()=>{
  for(const first of [false,true]){
    const ui={},settings=mapSettings(ui),mounts=new Set(),log=[]
    const element=()=>({hidden:false,append:n=>mounts.add(n),remove(){mounts.delete(this)},
      getClientRects(){return [1]},focus(){log.push('focus')}})
    const section={entry:element(),page:element(),cancel:()=>log.push('cancel'),open:()=>log.push('open'),
      command:(c,p)=>log.push([c,p])}
    const host={card:element(),controls:element(),refresh(){}}
    let remove,leave
    if(first)remove=settings.section(section)
    leave=mapSettings(ui).host(host)
    if(!first)remove=settings.section(section)
    assert.equal(mounts.size,2)
    section.entry.onclick()
    assert.equal(settings.current(),section)
    settingsCommand(ui,'left','down')
    assert(settings.back());assert(!settings.back())
    assert.deepEqual(log,['open',['left','down'],'cancel','focus'])
    const release=settings.takeSection()
    assert.equal(mounts.size,0)
    release()
    const fresh=settings.takeSection()
    release();assert.equal(mounts.size,0)
    fresh();assert.equal(mounts.size,2)
    leave();leave();remove();remove()
    assert.equal(mounts.size,0);assert.equal(section.entry.onclick,null)
  }
})
test('a changed context never commits a preview or destroys a mute',()=>{
  const {a,m,writes}=fixture()
  const edit=m.settings().rows.find(r=>r.key==='radio')
  const lease=edit.preview(50)
  m.sample(factsOf(2|4|16))
  assert.deepEqual(a.levels().buses.radio,{user:.25,policy:.5,duck:1})
  assert.equal(writes.length,0)
  m.configure({radio:row(25,true)})
  assert.equal(lease.confirm(),'rejected')
  assert.equal(edit.commit(75),'rejected')
  assert.deepEqual(m.save().radio,row(25,true))
  assert.equal(writes.length,1)
})
