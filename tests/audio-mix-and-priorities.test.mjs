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
  return {m,a,writes,text}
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

import {fixture as pool} from '../tools/things/audio-mix-and-priorities/fixture.ts'
import {select,audit} from '../src/things/audio-mix-and-priorities/policy.ts'
const addressed={bus:'speech',mix:{address:'player'}}
const duck=f=>f.audio.levels().buses.radio.duck
const cue=(f,key)=>f.audio.activeCues().find(q=>q.key===key)

test('overlap, selective attenuation, hold, late reversal, mute and scene reset',()=>{
  const f=pool(),{audio:a,mix:m,source,at}=f
  const radio=source('radio',{bus:'radio',gain:.75})
  const A=source('a',addressed),B=source('b',addressed)
  for(const h of [radio,source('hall',{bus:'ambience',mix:{crowd:true}}),
    source('other',{bus:'speech',mix:{crowd:true,address:'other'}}),
    source('rain',{bus:'ambience'}),source('danger',{bus:'speech',mix:{role:'danger',address:'public'}})])
    h.start({loop:true})
  assert.equal(duck(f),1)
  at(.1);A.start();at(.14);B.start()
  assert.deepEqual(['radio','hall','other','rain','danger','a','b'].map(k=>cue(f,k).gain),[.1875,.5,.5,1,1,1,1])
  m.sample(factsOf(4));m.configure({master:row(50),radio:row(50)})
  assert.equal(cue(f,'radio').gain,.005859375)
  assert.equal(m.read().receivers[0].gain,.005859375)
  at(.16);A.stop();at(.2);B.stop();at(.319);B.stop()
  assert.equal(duck(f),.25)
  at(.32);assert.equal(duck(f),1)
  at(.33);A.start();at(.35);m.configure({speech:row(0)})
  assert(!cue(f,'a'));assert.equal(duck(f),.25)
  at(.47);assert.equal(duck(f),1)
  m.reset();A.start();A.stop();a.gate(false);assert.equal(duck(f),1)
  at(.55);a.gate(true);assert.equal(duck(f),1)
  A.start();a.travel(true);assert.equal(duck(f),1)
  a.travel(false);assert.equal(duck(f),1)
  A.start();a.commit({...a.pose,ear:{x:50,y:0,z:0}},true)
  assert.equal(duck(f),1)
  f.stop()
})

test('negative controls, provider wake without a tick and stale sequence rejection',()=>{
  const f=pool(),{source,at,now,mix:m}=f
  for(const [key,opts] of Object.entries({public:{bus:'speech',mix:{address:'public'}},
    radio:{...addressed,bus:'radio'},other:{bus:'speech',mix:{address:'other'}},
    unavailable:{...addressed,gain:0},missing:{bus:'speech'},broken:{bus:'speech',
      mix:{address:'player',spoken:{subscribe:()=>()=>{},read(){throw Error('clock')}}}}})){
    source(key,opts).start()
    assert.equal(duck(f),1)
  }
  let cancels=0,revision=0,notify,active=true
  const provider={read:()=>({phrase:'ask',occurrence:1,revision,active:active&&now()>=.1&&now()<1,next:now()<.1?.1:1}),
    subscribe:fn=>{notify=fn;return ()=>cancels++}}
  const remove=m.describe('fixture','timed',{address:'player',spoken:provider})
  const h=source('timed',{bus:'speech'})
  assert.throws(()=>m.describe('fixture','timed',{address:'player'}))
  h.start();at(4799/48000);assert.equal(duck(f),1)
  at(.1);assert.equal(duck(f),.25)
  at(47999/48000);assert.equal(duck(f),.25)
  at(1);at(1.12);assert.equal(duck(f),1)
  const old=notify;h.dispose()
  const fresh=m.describe('fixture','timed',{address:'player'})
  remove();source('timed',{bus:'speech'}).start()
  assert.equal(cancels,1);old();assert.equal(duck(f),.25)
  fresh();at(1.24);assert.equal(duck(f),1)
  f.stop()
})

test('stable order for every bus and clamped priority, invalid declarations, rights and reviewed broadcast',()=>{
  const q=(bus,priority=0,gain=1,owner=bus,key='k',role)=>({bus,priority,gain,id:JSON.stringify([owner,key]),owner,key,role})
  const order=list=>select(list,48).map(id=>JSON.parse(id)[0])
  assert.deepEqual(order(buses.map(b=>q(b))),['interface','radio','ambience','effects','music','vehicles','speech'])
  assert.deepEqual(order([q('effects',-1,1,'b'),q('effects',0,1,'a'),q('effects',9,.1,'z'),
    q('speech',41,1,'high'),q('speech',40,1,'a2'),q('speech',1,.01,'alarm','k','danger')]),
    ['a2','high','alarm','z','a','b'])
  const f=pool()
  for(const mix of [{role:'toString'},{role:'loud'},{crowd:true,address:'player'},{address:'any'},{crowd:1},{spoken:{}}])
    assert.throws(()=>f.source('x',{mix}))
  const record={assetId:'speech',revision:1,lufs:-20,category:'speech'}
  assert.throws(()=>f.source('x',{bus:'speech',mix:{record}}))
  const d={...record,bus:'speech',dbtp:-2}
  const catalogue={lookup:()=>({available:true,deliveries:[d]}),verifyRights:()=>({approved:true})}
  audit(catalogue,'speech',{record})
  assert.throws(()=>audit(catalogue,'radio',{record}))
  audit(catalogue,'radio',{record:{...record,broadcast:true}})
  for(const patch of [{revision:2},{category:'radio'},{lufs:-18},{lufs:NaN}])
    assert.throws(()=>audit(catalogue,'speech',{record:{...record,...patch}}))
  d.dbtp=-1.99;assert.throws(()=>audit(catalogue,'speech',{record}))
  d.dbtp=-2;catalogue.verifyRights=()=>({approved:false});assert.throws(()=>audit(catalogue,'speech',{record}))
  f.stop()
})

import {pressure,paths,steals,travel} from '../tools/things/audio-mix-and-priorities/pressure.ts'
test('production prefixes are stable from both registration orders, including fault fallback',()=>{
  assert.deepEqual(pressure(undefined,true),pressure(undefined))
  assert.deepEqual(paths(),['open','open','a'])
  assert.deepEqual(steals(),{starts:['last'],peak:32,physical:0})
})
test('armed attacks cannot steal before their deadline or cross travel or reset',async()=>{
  for(const mode of ['commit','rollback','revoked','decoder','restart'])await travel(undefined,mode)
})
test('due without movement, expired while waiting, lease invalidation and natural vs failed end',async()=>{
  const f=pool(),{source,at,events,audio:a}=f
  const h=source('early')
  h.start({delay:.5});assert(h.requested);assert(!cue(f,'early'))
  at(.499);assert(!cue(f,'early'))
  at(.5);assert(cue(f,'early'));h.stop();h.stop()
  const late=source('late');late.start({delay:.1,expires:.601});at(.61)
  assert(!late.requested)
  let revision=1
  const moved=source('seek');moved.start({delay:.1,valid:()=>revision===1})
  revision++;at(.72);assert(!moved.requested)
  for(const fail of [false,true]){
    const q=source('end'+fail,{asset:{instrument:()=>({stop(){},ended:fail?Promise.reject():Promise.resolve()})}})
    q.start();await Promise.resolve()
    assert.equal(events.at(-1).phase,'end');assert.equal(!!events.at(-1).interrupted,fail)
  }
  assert.equal(events.filter(q=>q.key==='early'&&q.interrupted).length,1)
  assert.equal(a.stats().sounding,0)
  f.stop()
})

import {phrases} from '../tools/things/audio-mix-and-priorities/phrases.ts'
test('real caption session shares the clock, guards old seeks and sees one early end',()=>{
  const r=resolver(),text={resolve:ref=>r.resolve(ref,'en-CA'),describe:r.describe,read:()=>({locale:'en-CA',subtitle:1})}
  const straight=phrases(text,false)
  assert.deepEqual(straight.samples.map(q=>q.occurrence),[0,1,1,0,0])
  assert.deepEqual(straight.samples.map(q=>q.duck),[1,.25,.25,.25,1])
  const replay=phrases(text,true)
  assert.deepEqual(replay.samples.map(q=>q.occurrence),[0,1,0,0,2])
  assert.equal(replay.commits,1)
  assert.notEqual(...replay.sequences)
  assert(Math.abs(replay.offsets[1]-.2)<.00001)
})

import {consumers} from '../tools/things/audio-mix-and-priorities/consumers.ts'
test('all six consumer contracts, provider failure, duplicate and stale insert leases',()=>{
  const {m:settings,text}=fixture()
  const {rows}=consumers(text)
  settings.stop()
  assert.deepEqual(rows.map(r=>r.mask),[0,8,2,0,2,0])
  assert.deepEqual(rows.map(r=>r.receivers.length),[1,0,1,0,0,0])
  assert.deepEqual(rows.map(r=>r.inserts),[0,0,0,1,0,1])
  assert.equal(rows[2].score,.4)
  assert.equal(rows[3].levels[1],0)
  const f=pool(),{mix:m}=f
  m.sample(factsOf(8),3)
  const provider=m.water('river',()=>{throw Error('sample')})
  assert(m.read().flags.underwater)
  assert.throws(()=>m.water('pond',()=>2))
  provider()
  const clear=m.water('river',()=>3)
  provider();assert(!m.read().flags.underwater)
  clear();assert(m.read().flags.underwater)
  assert.throws(()=>m.insert('bad','world',()=>{throw Error('unavailable')}))
  const factory=(_c,input,out)=>{input.connect(out);return ()=>{}}
  const old=m.insert('stun','world',factory)
  assert.throws(()=>m.insert('other','world',factory))
  old()
  const fresh=m.insert('stun','world',factory)
  old();assert.throws(()=>m.insert('other','world',factory))
  fresh();f.stop()
})

test('the real buffer path wraps phase and checks a revoked grant before a scheduled start',async()=>{
  const f=pool(),{source,at,offsets}=f
  const asset={duration:2}
  const free=source('free',{asset})
  free.start({loop:true});free.setGain(0)
  for(const time of [2,4,5]){
    at(time);free.setGain(1);free.setGain(0)
  }
  assert.deepEqual(offsets,[0,0,0,1])
  const grant=new AbortController()
  const loader=Object.assign(async()=>asset,{grant:grant.signal,approved:()=>!grant.signal.aborted})
  const late=source('optional',{...addressed,asset:loader})
  await late.ready
  late.start({delay:.25});at(5.1);grant.abort();at(5.25)
  assert.equal(offsets.length,4)
  assert(!late.requested);assert.equal(duck(f),1)
  f.stop()
})

test('admission at the boundary under eight previously approved speech streams',()=>{
  for(const n of [32,48]){
    const f=pool(),{mix:m,audio:a,source}=f
    m.setLimit(n)
    assert.equal(a.stats().sounding,0)
    a.batchLevels(()=>{
      for(let i=0;i<8;i++)source('voice'+i,addressed).start({loop:true})
      for(let i=8;i<n-1;i++)source('street'+i).start({loop:true})
    })
    assert.equal(a.stats().sounding,n-1)
    source('y').start({loop:true});assert.equal(a.stats().sounding,n)
    source('z').start({loop:true});assert.equal(a.stats().sounding,n)
    assert.equal(a.stats().virtual,1)
    assert.equal(a.activeCues().filter(q=>q.bus!=='speech').length,n-8)
    assert.equal(duck(f),.25)
    f.stop()
  }
})

test('armed attack expires while a slot fades, never starts or commits a late take',()=>{
  const f=pool(),{mix:m,source,audio:a,at}=f
  m.setLimit(32)
  a.batchLevels(()=>{for(let i=0;i<32;i++)source(String(i)).start({loop:true})})
  const shot=source('short',addressed)
  shot.start({expires:.01})
  assert.equal(a.stats().waiting,1)
  at(.02)
  assert.equal(duck(f),1)
  assert(!shot.requested)
  assert.equal(a.stats().sounding,32)
  assert.equal(a.stats().dropped,1)
  assert(!f.events.some(e=>e.key==='short'))
  f.stop()
})

test('binding to existing voices reconciles them, cleanup restores a standalone service',()=>{
  const f=pool(),{mix:m,audio:a,source}=f
  const h=source('ongoing',addressed)
  h.start({loop:true})
  assert.equal(duck(f),.25)
  m.stop()
  assert.equal(duck(f),1)
  const again=new Mix(a,null,undefined,()=>{},factsOf(0))
  assert.equal(duck(f),.25)
  assert.throws(()=>a.setPolicy(()=>[]))
  h.stop();again.stop();assert.equal(duck(f),1)
  const remove=a.setPolicy(()=>[])
  remove();a.dispose();assert(!f.pending())
})

test('a pre-seek notification cannot shorten the new phrase, even across a long gap',()=>{
  const f=pool()
  let notify,removed=0
  let span={revision:1,occurrence:2,active:true,phrase:'answer',next:.8}
  const spoken={read:()=>span,subscribe(fn){notify=fn;return ()=>{removed++}}}
  const h=f.source('speaker',{bus:'speech',mix:{address:'player',spoken}})
  h.start()
  f.at(.2);span={revision:0,occurrence:1,active:false,next:.3};notify()
  f.at(.4);assert.equal(duck(f),.25)
  f.at(.8);f.at(.92);assert.equal(duck(f),1)
  h.stop();assert.equal(removed,1)
  f.stop()
})

test('unready loop costs no slot or duck and a failed load drains its pending count',async()=>{
  const f=pool()
  const h=f.source('missing',{...addressed,asset:async()=>{throw Error('unavailable')}})
  h.start({loop:true})
  assert.equal(f.audio.stats().pending,1)
  assert.equal(f.audio.stats().sounding,0)
  assert.equal(duck(f),1)
  await assert.rejects(h.ready,/unavailable/)
  assert.equal(f.audio.stats().pending,0)
  assert(!h.requested)
  f.stop()
})
