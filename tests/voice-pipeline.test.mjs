import assert from 'node:assert/strict'
import test from 'node:test'
import {createHash} from 'node:crypto'
import {Voices} from '../src/things/voice-pipeline/index.ts'
import {accepts,casting,select,table} from '../src/things/voice-pipeline/cast.ts'
import {checkScore,cursor,weights} from '../src/things/voice-pipeline/timing.ts'
import {align,validateSet,verify} from '../src/things/voice-pipeline/library.ts'
import {ref,resolver} from '../src/things/localized-text-system/index.ts'
import {session} from '../src/things/subtitles-and-captions/session.ts'
import {seed} from '../src/things/resident-model/index.ts'

const nora={id:'p0003',age:28,languages:['en'],personality:{resolve:.097307,interest:.766562}}
test('stable slots, repertoire before gender, exact overrides, immutable missing pin',()=>{
  assert.equal(seed(nora.id),2710638418)
  assert.equal(table.length,576)
  assert.equal(new Set(table.map(r=>r.key)).size,576)
  assert.equal(select(nora).key,'C')
  assert.equal(select(nora,{},table.toReversed()).key,'C')
  assert.equal(select(nora,{voiceKey:'B'}).key,'B')
  assert.equal(select(nora,{voiceKey:'C'},table.filter(r=>r.key!=='C')).reason,'unavailable pin')
  for(const [age,band] of [[0,'child'],[12,'child'],[13,'teen'],[17,'teen'],[18,'adult'],[64,'adult'],[65,'senior']])
    assert.equal(select({...nora,age}).band,band)
  for(const age of [-1,14.5,Infinity])assert.equal(select({...nora,age}).reason,'invalid age')
  assert.equal(select({...nora,personality:{resolve:.5,interest:.5}}).style,'firm-engaged')
  const role=table.find(r=>r.key==='A')
  const roles=[{...role,key:'f',gender:'nonbinary',languages:{en:'local'}},
    {...role,key:'z',languages:{en:'local',cmn:'standard'}},{...role,key:'y',languages:{en:'local',yue:'local'}}]
  const facts={gender:'nonbinary'}
  assert.equal(select(nora,facts,roles).key,'f')
  assert.equal(select({...nora,languages:['en','cmn','yue']},facts,roles).key,'z')
  assert.equal(select({...nora,languages:['en','yue','cmn']},facts,roles).key,'y')
  assert.equal(select(nora,{accentByLanguage:{en:'cmn'}},roles).reason,'unavailable profile')
})
test('world save is sparse, guarded, survives denied persistence and excludes playback',()=>{
  const residents={get:()=>nora,fact:()=>({voiceKey:'B'})}
  let writes=0
  const c=casting(residents,undefined,()=>writes++)
  assert.equal(c.cast(nora.id).key,'B')
  assert.equal(writes,1)
  const saved=c.save()
  assert.deepEqual(saved,{table:1,pins:[['p0003','B']]})
  assert(accepts(saved))
  for(const bad of [null,{table:0,pins:[]},{...saved,table:2},{...saved,sequence:5},
    {table:1,pins:[...saved.pins,...saved.pins]},{table:1,pins:[['p0003','']]}])assert(!accepts(bad))
  residents.fact=()=>({voiceKey:'A'})
  assert.equal(casting(residents,saved,()=>{}).cast(nora.id).key,'B')
  assert.equal(casting(residents,saved,()=>{},table.filter(r=>r.key!=='B')).cast(nora.id).reason,'unavailable pin')
})
const line=ref('neighbours.speech.hello'),original='Hi, nice to see you.'
const score={frames:96000,language:'en',method:'isolated clock probe',revision:1,map:{m:'closed',a:'open'},
  phrases:[{start:4800,end:48000,id:'A',line,original,language:'en'}],
  words:[{start:4800,end:48000,word:'Hi,nicetoseeyou.'}],
  phones:[{start:4800,end:24000,phone:'m'},{start:24000,end:48000,phone:'a'}]}
const hash=s=>createHash('sha256').update(JSON.stringify(s)).digest('hex')
const takes=Array.from({length:4},(_,i)=>({persona:'C',accent:'local',style:'measured-engaged',line,original,
  language:'en',take:String(i),asset:'test-'+i,revision:1,digests:[hash(i)],score,timing:hash(score),rights:{
    author:'test',performer:'test',source:'test',release:'test',licence:'project',terms:'test',expires:'perpetual',
    use:['Waterloo Walk','edit','sync','redistribute','commercial','synthesis'],input:'test',revoked:false,language:'en',
    accent:'local',reviewDate:'2026-09-17',synthesis:{model:'test',version:'1'},purpose:'reference',
    review:{words:'unverified',timing:'unverified',accent:'unverified'}}}))
test('quarantine withdrawn, expired, duplicate, uncredited, mistimed, wrong-channel and stale releases',async()=>{
  validateSet(takes,true)
  assert.throws(()=>validateSet(takes),/release/)
  for(const change of [
    t=>t.rights.revoked=true,t=>t.rights.expires='2020-01-01',t=>delete t.rights.performer,
    t=>t.rights.performer='other',t=>t.rights.use.pop(),t=>t.digests=takes[1].digests,t=>t.take='1',t=>t.score.phones[1].start=23999,
    t=>t.score.phones[0].phone='?',t=>t.score.words[0].end=48001,t=>t.score.words[0].word='other',
    t=>t.line=ref('neighbours.dialogue.hi-nice-to-see-you'),t=>t.line={...line,args:{code:'secret'}}]){
    const rows=structuredClone(takes)
    change(rows[0])
    assert.throws(()=>validateSet(rows,true))
  }
  const t=takes[0]
  assert.throws(()=>verify(t,{lookup:()=>({available:true,credits:[],deliveries:[{}]}),verifyRights:()=>({approved:true})},true),/credit/)
  await assert.rejects(align({...t,timing:hash(9)}),/Stale/)
})
test('half-open samples, seek, one-sample attack and original integer clock',()=>{
  checkScore(score)
  assert.equal(cursor(7.1,7,0,96000),4800)
  assert.equal(cursor(7,7,1.5,96000),72000)
  assert.equal(cursor(8,7,1.5,96000),96000)
  assert.equal(cursor(6,7,1.5,96000),0)
  for(const bad of [Infinity,-1,NaN])assert.throws(()=>cursor(1,1,bad,96000))
  assert.deepEqual(weights(score,4799),{rest:1})
  assert.deepEqual(weights(score,5040),{rest:.5,closed:.5})
  assert.deepEqual(weights(score,24240),{closed:.5,open:.5})
  assert.deepEqual(weights(score,48000),{rest:1})
  assert.deepEqual(weights({...score,phones:[{start:24000,end:24001,phone:'a'}]},24000),{open:1})
})

// A controlled mixer and asset owner surround the real voice instrument,
// producer token, caption session and sample clock. No fixture enters public.
function scenario(){
  const body={},ctx={currentTime:0,createBufferSource(){
    const src={connect(){},disconnect(){},start(){},stop(){}}
    sources.push(src)
    return src
  }}
  const text=resolver(),cc=session({resolve:r=>text.resolve(r,'en-CA'),describe:text.describe,
    read:()=>({locale:'en-CA'})},undefined,()=>ctx.currentTime*1000,()=>{})
  cc.start()
  const listeners=new Set(),sources=[],handles=new Set(),events=[]
  let next=0,enabled=true,fail,valid=true,held,check=()=>{}
  function setup(){
    const controller=new AbortController()
    const assets={
      lookup(id){
        const t=takes.find(t=>t.asset===id)
        const d={assetId:id,revision:1,owner:'voice-pipeline',path:id,areas:['portable:probe'],take:t.take,bus:'speech',category:'speech',
          channels:1,rate:48000,lufs:-20,dbtp:-3,digest:t.digests[0],timing:{digest:t.timing,frames:score.frames}}
        return {available:true,deliveries:[d],credits:[{...d,creator:'test',licence:'test'}]}
      },
      verifyRights:()=>({approved:true}),subscribe:()=>()=>{},
      async prepare(id,area,signal){
        if(fail)throw Error(fail)
        check(signal)
        if(held)await held
        const buffer={length:96000,getChannelData:()=>Float32Array.of(.2)}
        return {assetId:id,first:{index:0,first:0,buffer,release(){}},count:1,check:()=>signal.throwIfAborted(),dispose(){}}
      }
    }
    const audio={muted:()=>!enabled,observe(fn){listeners.add(fn);return ()=>listeners.delete(fn)},
      register(owner,key,description){
        let playing,requested=false
        const sequence=++next
        const send=(phase,interrupted=false)=>{
          const active=phase!=='end'
          const cue={...description,position:description.point,owner,key,sequence,phase,active,gain:+active,time:ctx.currentTime,interrupted}
          cc.receive(cue,interrupted)
          for(const fn of listeners)fn(cue)
        }
        const stop=()=>{
          if(requested){requested=false;send('end',true);playing.stop()}
        }
        const handle={mix:description.mix,get requested(){return requested},move:()=>true,stop,
          start(){
            requested=true
            playing=description.asset.instrument(ctx,{},ctx.currentTime,0)
            playing.ended.then(()=>{if(requested){requested=false;send('end')}})
            send('start')
            return true
          },dispose(){stop();handles.delete(handle)}}
        handles.add(handle)
        return handle
      }}
    const residents={get:()=>({...nora,conditions:[]}),fact(){},forBody:b=>b===body?nora.id:undefined,
      known:()=>undefined,subscribe:()=>()=>{}}
    const v=new Voices({audio,assets,residents,captions:cc.service,enabled:()=>enabled,signal:controller.signal,
      takes,reference:true,checkpoint(){}})
    v.subscribe(()=>{throw Error('observer')})
    v.subscribe(e=>events.push(e))
    return v
  }
  const request=(serial,change={})=>({speaker:nora.id,producer:'p',occurrence:String(serial),exchange:'x',
    body,valid:()=>valid,point:()=>({x:0,y:1,z:0}),line,original,language:'en',priority:30,serial,addressee:'player',...change})
  let v=setup()
  return {get v(){return v},request,events,handles,listeners,
    advance(sample){ctx.currentTime=sample/48000;cc.tick();v.update()},
    caption:()=>cc.service.read().active,cc,finish:()=>sources.at(-1).onended(),enabled:x=>enabled=x,fail:x=>fail=x,
    hold:p=>held=p,invalidate:()=>valid=false,observe:fn=>check=fn,restart(){v.stop();v.stop();v=setup()}}
}
test('one clock drives active captions and the bound mouth through natural end and interruption',async()=>{
  for(const stop of [false,true]){
    const f=scenario(),r=f.request(1)
    assert.equal(await f.v.prepare(r),'ready')
    const token=f.v.speak(r)
    assert.equal(token.state,'started')
    assert.equal(f.v.mouth(token).body,r.body)
    const {mix}=[...f.handles][0]
    assert.equal(mix.address,'player')
    assert.equal(mix.record,undefined)
    assert.equal(mix.spoken.read(0,1).next,.1)
    assert.equal(mix.spoken.read(.1,1).active,true)
    assert.equal(mix.spoken.read(.1,2),undefined)
    assert.equal(mix.spoken.read(1,1).active,false)
    f.advance(4799)
    assert.deepEqual(f.v.mouth(token).weights,{rest:1})
    assert.equal(f.caption().length,0)
    f.advance(4800)
    assert.equal(f.caption().length,1)
    assert(f.caption()[0].runs.some(r=>r.text===original))
    f.advance(24240)
    assert.deepEqual(f.v.mouth(token).weights,{closed:.5,open:.5})
    if(stop){assert(token.interrupt());assert(!token.interrupt());assert.equal(f.caption().length,0)}
    f.advance(48000)
    assert.deepEqual(f.v.mouth(token).weights,{rest:1})
    assert.equal(f.caption().length,0)
    f.advance(96000)
    if(!stop)f.finish()
    await new Promise(resolve=>setImmediate(resolve))
    assert.equal(token.reason,stop?'interrupted':'complete')
    assert.equal(f.events.filter(e=>e.event==='ended').length,1)
    assert.equal(f.handles.size,0)
    f.v.close('x');f.v.stop()
    assert.equal(f.listeners.size,0)
  }
})
test('take rotation counts admissions only, written-only replacement and reused body cancel synchronously',async()=>{
  const f=scenario(),r=f.request
  assert.equal(f.v.speak(r(1)).reason,'pending')
  assert.equal(f.v.speak(r(1)).reason,'stale')
  assert.equal(f.v.speak(r(2,{occurrence:''})).reason,'malformed')
  for(let i=2;i<7;i++){
    await f.v.prepare(r(i))
    const token=f.v.speak(r(i,{replace:true}))
    assert.equal(token.state,'started')
  }
  assert.deepEqual(f.events.filter(e=>e.event==='started').map(e=>e.take),['2','3','0','1','2'])
  assert.equal(f.v.speak(r(7,{replace:true,original:'no such delivery'})).reason,'missing rendition')
  assert.equal(f.handles.size,0)
  await f.v.prepare(r(8))
  const token=f.v.speak(r(8))
  f.invalidate()
  f.advance(24000)
  assert.equal(token.reason,'ineligible')
  assert.deepEqual(f.v.mouth(token).weights,{rest:1})
  f.v.stop()
})
test('disabled, 404, decode failure, timeout and late completion never turn a miss into a start',async t=>{
  for(const fault of ['disabled','404','decode','timeout','late success','late error'])await t.test(fault,async t=>{
    const f=scenario(),r=f.request(1)
    const pending=Promise.withResolvers()
    if(fault==='disabled')f.enabled(false)
    else if(fault==='404'||fault==='decode')f.fail(fault)
    else f.hold(pending.promise)
    if(fault==='timeout')t.mock.timers.enable({apis:['setTimeout']})
    const loading=Promise.withResolvers()
    f.observe(loading.resolve)
    const ready=f.v.prepare(r)
    if(!['disabled','404','decode'].includes(fault)){
      const signal=await loading.promise
      assert.equal(signal.aborted,false)
    }else assert.notEqual(await ready,'ready')
    assert.equal(f.v.speak(r).state,'ended')
    assert.equal(f.caption().length,0)
    if(fault==='timeout'){t.mock.timers.tick(15000);pending.resolve();assert.notEqual(await ready,'ready')}
    f.restart()
    if(fault==='late error')pending.reject(Error('stale'))
    else pending.resolve()
    assert.notEqual(await ready,'ready')
    assert(!f.events.some(e=>e.event==='started'))
    f.hold();f.fail();f.enabled(true)
    assert.equal(await f.v.prepare(r),'ready')
    assert.equal(f.v.speak(r).state,'started')
    assert.equal(f.events.filter(e=>e.event==='started').length,1)
    assert.equal(f.listeners.size,1)
    f.v.stop()
  })
})
test('stale body, duplicate keys and lower priority cannot displace an authorized reply',async()=>{
  const f=scenario(),r=f.request
  await f.v.prepare(r(1))
  const first=f.v.speak(r(1))
  assert.equal(f.v.speak(r(2,{occurrence:'1'})).reason,'duplicate')
  assert.equal(f.v.speak(r(3,{producer:'street',priority:10})).reason,'busy')
  assert.equal(f.v.speak(r(4,{producer:'street',replace:true})).reason,'busy')
  assert.equal(first.state,'started')
  const urgent=f.v.speak(r(5,{producer:'dispatch',priority:40}))
  assert.equal(first.reason,'replaced')
  assert.equal(urgent.state,'started')
  assert(!first.interrupt())
  assert.equal(f.handles.size,1)
  f.v.unload(nora.id)
  assert.equal(urgent.reason,'unloaded')
  assert.equal(f.v.speak(r(6,{body:{}})).reason,'ineligible')
  assert.equal(f.handles.size,0)
  f.v.stop()
})

test('subtitles can be switched off independently of a bound speaker',async()=>{
  const f=scenario(),r=f.request(1)
  await f.v.prepare(r)
  const token=f.v.speak(r)
  f.cc.service.configure({speech:false})
  f.advance(24240)
  assert.equal(f.caption().length,0)
  assert.deepEqual(f.v.mouth(token).weights,{closed:.5,open:.5})
  f.cc.service.configure({speech:true})
  assert.equal(f.caption().length,1)
  f.v.stop()
  assert.equal(f.caption().length,0)
})

test('a fresh attempt does not inherit a prior load failure or revive a missed line',async()=>{
  const f=scenario(),r=f.request
  f.fail('earlier failure')
  assert.match(await f.v.prepare(r(1)),/earlier failure/)
  assert.match(f.v.speak(r(1)).reason,/earlier failure/)
  f.fail()
  const gate=Promise.withResolvers()
  f.hold(gate.promise)
  const ready=f.v.prepare(r(2))
  assert.equal(f.v.speak(r(2)).reason,'pending')
  gate.resolve()
  assert.equal(await ready,'ready')
  assert.equal(f.handles.size,0)
  assert.equal(f.v.speak(r(3)).state,'started')
  assert.equal(f.events.filter(e=>e.event==='started').length,1)
  f.v.stop()
})
