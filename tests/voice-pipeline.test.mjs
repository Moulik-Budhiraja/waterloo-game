import assert from 'node:assert/strict'
import test from 'node:test'
import {createHash} from 'node:crypto'
import {Voices} from '../src/things/voice-pipeline/index.ts'
import {accepts,casting,select,table} from '../src/things/voice-pipeline/cast.ts'
import {checkScore,cursor,weights} from '../src/things/voice-pipeline/timing.ts'
import {align,validateSet,verify} from '../src/things/voice-pipeline/library.ts'
import {ref,resolver} from '../src/things/localized-text-system/index.ts'
import {session} from '../src/things/subtitles-and-captions/session.ts'
import {seed,createResidents} from '../src/things/resident-model/index.ts'
import {AudioService} from '../src/things/audio-system/index.ts'
import {paths,receiver,filter} from '../src/things/voice-pipeline/routes.ts'
import {originals} from '../tools/things/subtitles-and-captions/coverage.mjs'
import {inventory} from '../src/things/voice-pipeline/coverage.ts'
import {consumers} from '../src/things/voice-pipeline/consumers.ts'
import {prepareBreath} from '../src/things/voice-pipeline/effort.ts'
import {streams} from '../tools/things/voice-pipeline/streams.mjs'
import town from '../public/assets/population.json' with {type:'json'}
import {load} from '../tools/world/wishlist.mjs'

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
  const body={},ctx={currentTime:0,sampleRate:48000,
    createBiquadFilter:()=>({Q:{},frequency:{},connect(v){return v},disconnect(){}}),
    createGain:()=>({gain:{cancelScheduledValues(){},setValueAtTime(){}},connect(){},disconnect(){}}),createBufferSource(){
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


const arrival=ref('subtitles-and-captions.speech.arrival')
const at=x=>({x,y:0,z:0})
const A={id:'A',line:arrival,start:0,end:48000,language:'cmn',writtenLanguage:'zh-Hans',original:originals[0][1]}
const B={id:'B',line:arrival,start:48000,end:96000,language:'ar',original:originals[1][1]}
function recording(phrases,frames=96000){
  const first=phrases[0],language=first.language
  const marks={...score,frames,language,phrases,phones:phrases.map(({start,end})=>({start,end,phone:'a'})),
    words:phrases.map(({start,end,original})=>({start,end,word:original.replace(/\s/gu,'')}))}
  return {...takes[2],single:true,line:first.line,original:phrases.map(p=>p.original).join(' '),
    language,score:marks,timing:hash(marks),rights:{...takes[2].rights,language,languages:{ar:'local'}}}
}

// Deterministic device clock with the real mixer, policy-facing sources,
// geometry, transport, caption session and lease identity. Browser tests
// separately render the filters and MP3s on a physical Web Audio graph.
async function device(track=recording([A,B]),change={}){
  const sources=[],notices=[],cues=[],pins=new Set(),audio=new AudioService(()=>()=>{})
  const param=()=>({events:[],setValueAtTime(...args){this.events.push(args)},cancelScheduledValues(){},linearRampToValueAtTime(){}})
  const node=()=>({gain:param(),pan:param(),Q:param(),frequency:param(),connect(v){return v},disconnect(){}})
  const ctx={currentTime:0,sampleRate:48000,createGain:node,createWaveShaper:node,createBiquadFilter:node,
    createConvolver:node,createStereoPanner:node,createBuffer:()=>({getChannelData:()=>({set(){}})}),
    createBufferSource(){
      const source={...node(),connect(v){this.dry=v},start(...args){this.args=args},stop(){this.stopped=true}}
      sources.push(source)
      return source
    }}
  audio.attach(ctx,node());audio.gate(true)
  let locale='en-CA',known,notify,valid=true,body={},revoked
  const book=resolver()
  const cc=session({resolve:r=>book.resolve(r,locale),describe:book.describe,read:()=>({locale})},
    undefined,()=>ctx.currentTime*1000,()=>{})
  cc.start()
  audio.observe(cue=>{cues.push(cue);cc.receive(cue,cue.interrupted)})
  const residents={
    get:()=>({...nora,languages:['en','cmn','ar'],conditions:[]}),fact(){},forBody:b=>b===body?nora.id:undefined,
    known:()=>({name:known}),subscribe(_,fn){notify=fn;return ()=>{}}
  }
  const d={assetId:track.asset,revision:1,owner:'voice-pipeline',path:'private',areas:['portable:probe'],take:track.take,
    bus:'speech',category:'speech',channels:1,rate:48000,lufs:-20,dbtp:-3,digest:track.digests[0],
    timing:{digest:track.timing,frames:track.score.frames}}
  const assets={lookup:()=>({available:true,deliveries:[d],credits:[{...d,creator:'test',licence:'test'}]}),
    verifyRights:()=>({approved:true}),subscribe(fn){revoked=fn;return ()=>{}},
    async prepare(){
      const live=new Set(),frames=track.score.frames
      const chunk=async index=>{
        const first=index*192000,buffer={length:Math.min(frames-first,192000),getChannelData:()=>Float32Array.of(.1)}
        const pin={buffer,index,first,release(){pins.delete(pin);live.delete(pin)}}
        live.add(pin);pins.add(pin)
        assert(live.size<=2)
        return pin
      }
      return {first:await chunk(0),count:Math.ceil(frames/192000),chunk,check(){},dispose(){for(const p of live)p.release()}}
    }}
  const controller=new AbortController()
  const v=new Voices({audio,assets,residents,captions:cc.service,enabled:()=>true,signal:controller.signal,
    takes:[track],reference:true,checkpoint(){}})
  v.subscribe(e=>notices.push(e))
  const r={producer:'programme',serial:1,speaker:nora.id,line:track.line,language:track.language,
    original:track.original,valid:()=>valid,occurrence:'play',exchange:'station',route:'radio',point:()=>at(2),
    addressee:'public',priority:20,recorded:true,pinnedTake:'2',...change}
  if(change.live)Object.assign(r,{recorded:false,body})
  const status=await v.prepare(r)
  if(change.expectMissing){
    assert.equal(status,'missing rendition')
    assert.equal(v.speak(r).reason,'missing rendition')
    assert.equal(sources.length,0)
    v.stop();audio.dispose();cc.stop()
    return
  }
  assert.equal(status,'ready')
  let seconds=0
  const clock=()=>seconds
  const token=change.live?v.speak(r):v.programme(r,clock,track.score.phrases)
  assert.equal(token.state,'started',token.reason)
  return {v,token,notices,sources,cues,audio,cc,r,clock,ctx,
    active:()=>cc.service.read().active,position:x=>seconds=x,
    advance(time,cursor=time){ctx.currentTime=time;seconds=cursor;cc.tick();v.update();audio.refresh()},
    locale:x=>{locale=x;cc.refresh()},name:x=>{known=x;notify({ids:[nora.id],kinds:['observation']})},
    loseBody:()=>{body={}},invalidate:()=>valid=false,revoke:()=>revoked({event:'revoked',assetId:track.asset}),
    async close(){
      v.stop();audio.dispose();cc.stop()
      await new Promise(r=>setImmediate(r))
      assert.equal(v.coverage().registrations+audio.stats().handles+pins.size,0)
    }}
}

test('pinned phone uses one dry source through the ear, speaker, out of range and hangup',async()=>{
  let x=1
  const f=await device(recording([score.phrases[0]]),{live:true,route:'phone',point:()=>at(x),priority:30})
  const {token,notices,audio,v}=f
  assert.equal(audio.activeCues()[0].position,undefined)
  assert.equal(audio.activeCues()[0].gain,.8)
  assert(!token.mute('microphone'))
  f.advance(.5)
  assert(token.reroute('speaker'))
  assert.equal(v.mouth(token).sample,24000)
  assert.equal(f.sources.length,1)
  assert.equal(audio.activeCues()[0].gain,.8)
  x=2;f.advance(.6)
  assert.equal(audio.activeCues()[0].gain,.4)
  f.loseBody();f.advance(.65)
  assert.equal(v.mouth(token),undefined)
  assert.equal(token.state,'started')
  x=8;f.advance(.7)
  assert.equal(audio.activeCues().length+f.active().length,0)
  f.advance(.8);token.interrupt('hangup')
  x=1;assert(!token.move());assert(!token.reroute('phone'))
  assert.equal(notices.filter(e=>e.event==='started').length,1)
  assert.equal(notices.filter(e=>e.event==='ended').length,1)
  await f.close()
})

test('bilingual programme interrupts only an exact occurrence, then seeks on the same registration',async()=>{
  const f=await device(),{token,sources,v}=f
  const first=token.current(),entry=f.active()[0]
  assert.deepEqual(first,{id:'A',occurrence:1})
  assert.equal(v.mouth(token),undefined)
  assert.equal(entry.original.lang,'zh-Hans')
  f.advance(.25);f.locale('fr-CA')
  assert.equal(f.active()[0].token,entry.token)
  assert.equal(f.active()[0].runs.at(-1).text,'L’autobus est là.')
  f.advance(.5)
  assert(!token.interruptPhrase())
  assert(token.interruptPhrase(first))
  assert.equal(f.active().length,0)
  assert.deepEqual(sources[0].dry.gain.events.slice(-3),[[0,.5],[1,1],[0,2]])
  f.advance(1)
  assert.equal(f.active()[0].original.lang,'ar')
  const oldEnd=sources[0].onended
  f.ctx.currentTime=1.25;f.position(.5)
  assert(token.seek(1));assert(!token.seek(1));assert(!token.seek(0))
  assert.deepEqual(token.current(),{id:'A',occurrence:3})
  assert(!token.interruptPhrase(first))
  assert.deepEqual(sources[1].args,[1.25,.5])
  assert(sources[0].stopped)
  oldEnd()
  assert.equal(f.cues.filter(c=>c.phase==='start').length,1)
  f.advance(1.5,.75)
  assert(token.interrupt());f.advance(2.5,1.75)
  assert(!token.seek(2));assert.equal(f.active().length,0)
  assert.equal(f.cc.service.recent().length,3)
  await f.close()
})

test('half-open radio gaps, toggles, disclosure, revocation and advancing past the last frame',async()=>{
  const f=await device(recording([B],144000)),{token,cc}=f
  const counts=[]
  for(const [i,c] of [0,1,1.999,2,1.5].entries()){
    if(i===4){f.position(c);assert(token.seek(1))}
    f.advance(.04*i,c);counts.push(f.active().length)
  }
  assert.deepEqual(counts,[0,1,1,0,1])
  f.name('Alex');assert.equal(f.active()[0].name,'Alex')
  f.name(undefined);assert(!JSON.stringify(cc.service.recent()).includes('Alex'))
  f.advance(.2,1.54);cc.service.configure({speech:false})
  assert.equal(f.active().length,0)
  f.advance(.24,1.58);cc.service.configure({speech:true})
  assert.equal(f.active()[0].original.lang,'ar')
  f.position(3);token.seek(2)
  assert.equal(token.reason,'past end')
  assert.equal(f.active().length,0)
  await f.close()
})

test('strongest eligible receiver has a 0.05 margin, stable ties and one spatial transfer',async()=>{
  const a=new AudioService()
  let strength=.55
  const receivers=()=>[{key:'b',point:at(2/strength)},{key:'a',point:at(4)}]
  assert.equal(receiver(a,'radio',{receivers},'a').key,'a')
  strength=.551;assert.equal(receiver(a,'radio',{receivers},'a').key,'b')
  strength=.5
  const f=await device(undefined,{receivers})
  const first=f.audio.activeCues()[0]
  assert.equal(first.gain,.375)
  assert.equal(f.notices.at(-1).receiver,'a')
  strength=.551;f.advance(.1)
  assert.equal(f.audio.activeCues()[0].sequence,first.sequence)
  assert.equal(f.notices.at(-1).receiver,'b')
  assert.equal(f.sources.length,1)
  assert.throws(()=>filter({sampleRate:800},{},'walkie'),/Empty/)
  assert.equal(paths.walkie.R,12)
  a.dispose();await f.close()
})

test('blur, map, transfer rollback and revoked ownership resume only an owned programme',async()=>{
  for(const exit of ['blur','map','transfer']){
    for(const live of [true,false]){
      const f=await device(undefined,{live}),{token,audio,v}=f
      const gate=away=>exit==='transfer'?audio.travel(away):audio.gate(!away)
      f.advance(.2);gate(true)
      if(exit==='blur')v.suspend()
      assert.equal(f.active().length,0)
      f.advance(.29,1.24)
      f.position(1.25);gate(false)
      assert.equal(f.active().length,live?0:1)
      if(!live){
        assert.equal(f.active()[0].original.lang,'ar')
        assert.equal(f.sources.at(-1).args[1],1.25)
        assert.equal(f.notices.filter(n=>n.event==='started').length,1)
        gate(true);f.invalidate();gate(false)
        f.advance(.4,1.35)
        assert.equal(f.active().length,0)
      }
      assert.equal(token.state,'ended')
      await f.close()
    }
  }
  const f=await device()
  f.revoke()
  assert.equal(f.token.reason,'revoked')
  assert.equal(f.active().length,0)
  await f.close()
})

test('a relay and a physical mouth share one dry buffer, gate and transcript',async()=>{
  const f=await device(undefined,{live:true,mirror:()=>at(-1)})
  assert.equal(f.sources.length,1)
  assert.equal(f.active().length,1)
  assert.deepEqual(f.audio.activeCues().map(c=>c.bus),['radio','speech'])
  assert(f.token.interruptPhrase(f.token.current()))
  f.advance(.5)
  assert.deepEqual(f.v.mouth(f.token).weights,{rest:1})
  assert(f.token.reroute('walkie'))
  assert.equal(f.active().length,0)
  f.advance(1)
  assert.equal(f.active().length,1)
  assert(f.token.mute('receiver'))
  assert.equal(f.audio.activeCues().length,0)
  await f.close()
})

test('extra case: seeks across different chunks and back use only the last request',async()=>{
  const f=await device(recording([A,{...B,start:384000,end:480000}],480000))
  f.position(8.5)
  assert(f.token.seek(1))
  assert.equal(f.active().length,0)
  f.position(.5)
  assert(f.token.seek(2))
  await new Promise(resolve=>setImmediate(resolve))
  assert.equal(f.active()[0]?.original.lang,'zh-Hans')
  assert.deepEqual(f.sources.slice(-2).map(n=>n.args),[[0,.5],[3.5,0]])
  f.position(8.25)
  assert(f.token.seek(3))
  await new Promise(resolve=>setImmediate(resolve))
  assert.equal(f.active()[0]?.original.lang,'ar')
  assert.equal(f.sources.at(-1).args[1],.25)
  f.position(.5)
  assert(f.token.seek(4));f.token.dispose()
  await new Promise(resolve=>setImmediate(resolve))
  assert.equal(f.active().length,0)
  await f.close()
})

test('a multilingual score requires grants per language, approved wording and immutable segment boundaries',async()=>{
  const mixed=recording([A,B])
  validateSet([mixed],true)
  assert.throws(()=>validateSet([{...mixed,rights:{...mixed.rights,languages:{}}}],true),/release/)
  await device({...mixed,rights:{...mixed.rights,languages:{ar:'different'}}},{expectMissing:true})
  const f=await device()
  f.token.dispose()
  assert.equal(await f.v.prepare(f.r),'ready')
  const bad=f.v.programme({...f.r,serial:2},f.clock,[A,{...B,start:48001}])
  assert.equal(bad.reason,'mismatched programme')
  assert.equal(f.active().length,0)
  await f.close()
})

test('a virtual programme crossing the decode window rejoins only at current words',async()=>{
  const f=await device(recording([A,{...B,start:384000,end:480000}],480000))
  f.audio.gate(false)
  f.advance(.3,8.5)
  f.audio.gate(true)
  assert.equal(f.active().length,0)
  await new Promise(done=>setImmediate(done))
  assert.equal(f.active()[0]?.original.lang,'ar')
  assert.equal(f.sources.at(-1).args[1],.5)
  assert.equal(f.notices.filter(n=>n.event==='started').length,1)
  await f.close()
})

test('a stale phrase from a retired receiver cannot interrupt the same numbered occurrence',async()=>{
  const f=await device()
  const stale=f.token.current()
  assert(f.token.reroute('pa'))
  assert.deepEqual(stale,f.token.current())
  assert(!f.token.interruptPhrase(stale))
  assert(f.token.interruptPhrase(f.token.current()))
  f.audio.gate(false)
  f.position(.2)
  assert(f.token.seek(1))
  f.audio.gate(true)
  assert.equal(f.active()[0].original.lang,'zh-Hans')
  assert(f.sources.at(-1).dry.gain.events.some(([v,t])=>v===1&&t===0))
  await f.close()
})

test('handing over through glass ranks the dry path once and preserves the caption',async()=>{
  const receivers=()=>[{key:'east',point:at(2)},{key:'west',point:at(-3)}]
  const f=await device(undefined,{receivers})
  const first=f.active()[0].token
  const wall=f.audio.surface('probe','glass',{a:{...at(1),z:-1},b:{...at(1),z:1},radius:.01,base:-1,top:1},{kind:'glass'})
  f.advance(.1)
  assert.equal(f.notices.at(-1).receiver,'west')
  assert.equal(f.audio.activeCues()[0].gain,.5)
  assert.equal(f.active()[0].token,first)
  wall.remove();f.advance(.2)
  assert.equal(f.notices.at(-1).receiver,'east')
  assert.equal(f.audio.activeCues()[0].gain,.75)
  assert.equal(f.sources.length,1)
  await f.close()
})

test('pinned repetitions leave the next live variation untouched and recordings can coexist',async()=>{
  const f=scenario()
  const r=f.request(1,{pinnedTake:'0',recorded:true})
  await f.v.prepare(r)
  const track=f.v.programme(r,()=>.25)
  assert.equal(track.state,'started')
  assert.equal(f.v.mouth(track),undefined)
  const live=f.request(2)
  await f.v.prepare(live)
  const reply=f.v.speak(live)
  assert.equal(reply.state,'started')
  f.advance(4800)
  assert.equal(f.caption().length,2)
  assert.deepEqual(f.events.filter(e=>e.event==='started').map(e=>e.take),['0','2'])
  f.v.unload(nora.id,true)
  assert.equal(reply.state,'ended')
  assert.equal(track.state,'started')
  assert.equal(f.caption().length,1)
  f.v.stop()
  assert.equal(f.caption().length,0)
})


test('town and additional providers retain one cast each without inferring identity or a clearance',()=>{
  const residents=createResidents(1023,structuredClone(town)),ids=town.people.map(p=>p.id)
  const c=casting(residents,undefined,()=>{}),reversed=casting(residents,undefined,()=>{},table.toReversed())
  const expected=inventory(residents,c.cast,[...ids,...ids],takes,true)
  assert.equal(expected.people,2493)
  assert.deepEqual(expected.bands,{child:304,teen:230,adult:1613,senior:346})
  assert.deepEqual(expected.memberships,expected.supported)
  assert.equal(expected.reasons['no cleared take'],3864)
  assert.equal(expected.clearedVoices+expected.reviewedAccents+expected.clearedPairs,0)
  assert.equal(expected.inferred['gender unspecified'],2493)
  for(const id of ids.toReversed())assert.deepEqual(reversed.cast(id),c.cast(id))
  residents.range('Kitchener',5)
  const legacy=residents.role('Kitchener',1),walk=residents.role('courier',7)
  assert.deepEqual(c.cast(walk).languages,['en'])
  const stats=inventory(residents,c.cast,[walk,legacy],[],false)
  assert.deepEqual(stats.cities,{Waterloo:1,Kitchener:1})
  assert.deepEqual(stats.sources,{Kitchener:1,courier:1})
  assert.equal(stats.inferred.age,2)
  assert.equal(c.save().pins.length,0)
  residents.stop()
})

test('direction, preferred gender, script and provider variants stay independent',()=>{
  for(const age of [0,12,13,17,18,64,65,87])for(const resolve of [0,.499,.5,1])for(const interest of [0,.499,.5,1]){
    const band=age<13?'child':age<18?'teen':age<65?'adult':'senior'
    const style=(resolve<.5?'measured':'firm')+(interest<.5?'-reserved':'-engaged')
    const p={...nora,age,personality:{resolve,interest},languages:['en','pt','sr-Cyrl','sr-Latn','ro','pa-Guru','cmn','yue']}
    const choices=table.filter(r=>r.band===band&&r.languages.en==='local'&&r.style===style)
    assert.equal(choices.length,4)
    for(const gender of ['woman','man','nonbinary','other label',undefined]){
      const row=select(p,{gender},[...choices,{...choices[0],key:'matched',gender:gender??'woman'}])
      assert.equal(row.key==='matched',!!gender)
      assert.equal(row.band,band)
      assert.equal(row.style,style)
      assert.deepEqual(row.languages,p.languages)
    }
    for(const en of ['local','cmn','ar','hi','es','pa','sr','ro','fr']){
      const chosen=select(p,{accentByLanguage:{en}})
      assert.equal(chosen.accent,en)
      assert.equal(chosen.band,band)
      assert.equal(chosen.style,style)
    }
  }
})

test('producer teardown cancels only its interest in a shared preparation, including a held load',async()=>{
  assert.deepEqual([...consumers].sort(),load().filter(i=>i.deps.includes('voice-pipeline')).map(i=>i.id).sort())
  const f=scenario(),pending=Promise.withResolvers()
  f.hold(pending.promise)
  const abort=new AbortController(),a=f.v.connect('resident-voice-barks',abort.signal),b=f.v.connect('ambient-resident-conversations')
  const one=a.prepare(f.request(1)),two=b.prepare(f.request(1))
  abort.abort()
  assert.equal(await one,'cancelled')
  assert.throws(()=>a.speak(f.request(1)))
  pending.resolve()
  assert.equal(await two,'ready')
  const t=b.speak(f.request(1))
  assert.equal(t.state,'started')
  a.dispose()
  assert.equal(t.state,'started')
  b.dispose()
  assert.equal(t.reason,'removed')
  const stats=f.v.coverage()
  assert.equal(stats.bindings+stats.registrations+stats.ready+stats.streams,0)
  assert.equal(f.caption().length,0)
  assert.throws(()=>f.v.connect('unknown'))
  const screen=f.v.connect('phone-contacts-and-call-screen')
  assert.throws(()=>screen.speak(f.request(1)))
  f.v.stop()
  assert.throws(()=>screen.subscribe(()=>{}))
})

test('20 retained chunks include fading pins, displacement has no hold and a withheld successor publishes no words',async()=>{
  const {pressure,samples}=await streams(takes[0])
  assert.equal(pressure.peak,15360000)
  assert.equal(pressure.fading,20)
  assert.deepEqual(pressure.admitted,['01','02','03','04','05','06','07','08','10'])
  assert.equal(samples.length,5)
  assert(samples.every(s=>s.visits===8000&&s.peak===12288000))
})

test('a private, uncredited or withdrawn player breath never reaches the production mixer',async()=>{
  const row={assetId:'test',revision:1,owner:'player-voice-efforts',path:'test',set:'breath.creator',
    status:'reviewed',bus:'effects',category:'effects',chunk:[0,48000],channels:1,rate:48000,lufs:-24}
  const credit={...row,creator:'fixture',licence:'fixture'}
  let approved=true,delivery=row,credits=[credit],loads=0,plays=0,releases=0
  const assets={lookup:()=>({available:true,deliveries:[delivery],credits}),verifyRights:()=>({approved}),loader(){loads++}}
  const audio={register:()=>({ready:Promise.resolve(),move:()=>true,start(){plays++;return true},dispose(){}})}
  const input={asset:'test',revision:1,voiceKey:'creator',point:()=>({x:0,y:1,z:0}),valid:()=>true}
  const prepare=()=>prepareBreath(audio,assets,'1',input,false,()=>true,()=>releases++)
  for(const bad of [{status:'reference'},{owner:'other'},{set:'breath.other'},{bus:'speech'},{channels:2}]){
    delivery={...row,...bad}
    assert.throws(prepare,/release/)
  }
  delivery=row;credits=[]
  assert.throws(prepare,/release/)
  credits=[credit];approved=false
  assert.throws(prepare,/release/)
  assert.equal(loads,0)
  approved=true
  const handle=prepare()
  assert(await handle.ready)
  approved=false
  assert(!handle.play()&&!handle.dispose())
  assert.deepEqual([loads,plays,releases],[1,0,1])
})

test('two programmes can admit the same pinned asset on independent clocks in the same tick',async()=>{
  const f=scenario()
  const a=f.v.connect('radio-station-hits'),b=f.v.connect('sports-broadcasts')
  const req=f.request(1,{route:'radio',recorded:true,pinnedTake:'2'})
  assert.deepEqual(await Promise.all([a.prepare(req),b.prepare(req)]),['ready','ready'])
  const first=a.programme(req,()=>.25),second=b.programme(req,()=>.75)
  assert.deepEqual([first.state,second.state],['started','started'])
  assert.deepEqual(f.events.filter(e=>e.event==='started').map(n=>n.sample),[12000,36000])
  a.dispose()
  assert.equal(first.state,'ended')
  assert.equal(second.state,'started')
  assert.equal(f.caption().length,1)
  b.dispose()
  assert.equal(f.v.coverage().registrations,0)
  f.v.stop()
})

test('an unregistered person stays unavailable, and a cancelled identity page cannot warm dialogue',async()=>{
  const residents=createResidents(1023)
  const pending=Promise.withResolvers()
  residents.loadIdentity=async id=>{
    if(id==='missing')throw Error('missing page')
    await pending.promise
    residents.role('Kitchener',1)
    return residents.get(id)
  }
  const controller=new AbortController()
  const v=new Voices({audio:{observe:()=>()=>{}},assets:{subscribe:()=>()=>{}},residents,
    captions:{read:()=>({ready:true})},enabled:()=>true,signal:controller.signal,takes:[],checkpoint(){}})
  const id='["Kitchener",1]',cancel=new AbortController()
  const page=v.page([id],cancel.signal)
  cancel.abort()
  pending.resolve()
  assert.deepEqual(await page,[])
  assert.equal(v.coverage().cached,0)
  const [miss,role]=await v.page(['missing',id,id])
  assert.equal(miss.reason,'unknown resident')
  assert.deepEqual(role.languages,['en'])
  assert.equal(v.coverage().people,1)
  controller.abort();residents.stop()
})

test('offscreen service announcements require a recording and have no personal or mouth binding',async()=>{
  const track=recording([A,B])
  const f=await device({...track,persona:'service:platform',style:'announcement'},
    {speaker:'service:platform',namespace:'service',route:'pa'})
  assert.equal(f.notices.find(n=>n.event==='started').cast,'service:platform')
  f.name('Private')
  assert(!JSON.stringify(f.active()).includes('Private'))
  assert.equal(f.v.mouth(f.token),undefined)
  assert.equal(f.v.speak({...f.r,recorded:false,serial:2,occurrence:'live'}).reason,'ineligible')
  await f.close()
})

test('unloading a local body leaves another producer’s prepared recording ready',async()=>{
  const f=scenario(),r=f.request(1,{pinnedTake:'2',recorded:true,route:'radio'})
  const remote=f.v.connect('radio-ads')
  await f.v.prepare(f.request(1))
  await remote.prepare(r)
  f.v.unload(nora.id,true)
  assert.equal(f.v.coverage().ready,1)
  assert.equal(remote.programme(r,()=>.5).state,'started')
  remote.dispose()
  assert.equal(f.v.coverage().registrations,0)
  f.v.stop()
})
