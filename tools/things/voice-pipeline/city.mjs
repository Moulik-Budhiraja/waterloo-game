import assert from 'node:assert/strict'
import {existsSync} from 'node:fs'
import town from '../../../public/assets/population.json' with {type:'json'}
import {load} from '../../world/wishlist.mjs'
import {audit} from '../subtitles-and-captions/inventory.mjs'
import {originals} from '../subtitles-and-captions/coverage.mjs'
import {table,select} from '../../../src/things/voice-pipeline/cast.ts'
import {consumers} from '../../../src/things/voice-pipeline/consumers.ts'
import {resolver} from '../../../src/things/localized-text-system/index.ts'
import {session} from '../../../src/things/subtitles-and-captions/session.ts'

function entrances(cities,takes){
  const book=resolver(),probes=[]
  for(const city of ['Waterloo','Kitchener'])for(const {x,z,place,locale} of cities[city].probes){
    const state=session({resolve:r=>book.resolve(r,locale),describe:book.describe,read:()=>({locale})},undefined,()=>0,()=>{})
    state.start()
    for(const take of takes){
      const key=take.asset
      const segments=take.score.phrases.map(p=>{
        const textKey=p.line.key
        return {id:p.id,textKey,fields:p.line.args,language:p.writtenLanguage??p.language,original:p.original,
          onset:p.start/48000,end:p.end/48000}
      })
      const first=segments[0],textKey=first.textKey
      const lease=state.service.attach('voice-pipeline',key,{channel:'speech',role:'resident',segments,programme:()=>first.onset})
      state.receive({owner:'voice-pipeline',key,position:{x,y:1.5,z},gain:1,active:true,time:0,sequence:1,
        textKey,bus:'speech',phase:'start',right:0,forward:1,elevation:0})
      const [entry]=state.service.read().active
      assert(entry&&entry.fallback!=='unavailable')
      const shown=entry.runs.map(r=>r.text).join('')
      assert(entry.original?.text===first.original||shown.includes(first.original)||first.language===locale.slice(0,2),key)
      probes.push({city,place,x,z,locale,key,textKey,language:first.language,fallback:entry.fallback})
      lease.dispose()
    }
    state.stop()
  }
  return probes
}

export function auditCity(pack,save){
  const dependencies=load().filter(i=>i.deps.includes('voice-pipeline')).map(i=>i.id).sort()
  assert.deepEqual([...consumers].sort(),dependencies)
  assert.equal(dependencies.length,33)
  const absent=dependencies.filter(id=>!existsSync('src/things/'+id+'/thing.ts'))
  const slots=table.map(({key,band,languages,style})=>({key,band,style,accent:languages.en,
    reference:pack.takes.filter(t=>t.persona===key).map(t=>t.asset)}))
  assert.equal(new Set(slots.map(s=>s.key)).size,576)
  for(const rows of Object.values(Object.groupBy(slots,r=>[r.band,r.accent,r.style])))assert.equal(rows.length,4)
  let permutations=0
  for(const age of [0,12,13,17,18,64,65,87])for(const resolve of [0,.499,.5,1])for(const interest of [0,.499,.5,1]){
    const band=age<13?'child':age<18?'teen':age<65?'adult':'senior'
    const style=(resolve<.5?'measured':'firm')+(interest<.5?'-reserved':'-engaged')
    const choices=table.filter(r=>r.band===band&&r.languages.en==='local'&&r.style===style)
    for(const gender of ['woman','man','nonbinary','another value',undefined]){
      const p={id:'provider',age,languages:['en'],personality:{resolve,interest}}
      const exact={...choices[0],key:'match',gender:gender??'woman'}
      const a=select(p,{gender},[...choices,exact])
      assert.equal(a.band,band);assert.equal(a.style,style)
      assert.equal(a.key==='match',!!gender)
      assert(choices.some(r=>r.key===select(p,{gender},choices).key))
      permutations++
    }
  }
  const {cities,rows}=audit(originals)
  const typed=rows.find(r=>r.route==='resident')
  for(const take of pack.takes)for(const p of take.score.phrases)assert(typed.textKeys.includes(p.line.key))
  assert.equal(cities.Waterloo.entrances,1886)
  assert.equal(cities.Kitchener.entrances,2867)
  save('city-audit',{slots,permutations,dependencies,absent,cities,rows,probes:entrances(cities,pack.takes)})
  console.log('City audit',permutations,'casting cases,',slots.length,'slots,',absent.length,'fixture providers')
}

const townIds=town.people.map(p=>p.id).sort()
async function roster(page,save){
  const result=await page.evaluate(async ids=>{
    const q=walk.voiceQA,r=walk.residents.service
    const initial=await q.paging(ids),other=await q.paging(ids.toReversed())
    if(initial.some((a,i)=>!a.key||a.reason||a.id!==ids[i]||a.key!==other.at(-1-i)?.key))throw Error('Reordered cast')
    const registered=r.walletOwners()
    const loaded=await q.paging(registered)
    return {town:q.inventory(ids),registered:q.inventory(registered),rows:loaded.map(a=>[a.id,a.key,a.reason])}
  },townIds)
  save('roster',result)
  const t=result.town
  assert.equal(t.people,2493)
  assert.equal(result.rows.filter(([,k,why])=>!k||why).length,0)
  assert.deepEqual(t.bands,{child:304,teen:230,adult:1613,senior:346})
  assert.deepEqual(t.sizes,{1:1421,2:823,3:199,4:50})
  assert.deepEqual(t.memberships,{en:1196,fr:330,es:280,cmn:264,hi:259,ar:323,de:331,ko:276,pa:307,pt:298})
  assert.deepEqual(t.memberships,t.supported)
  assert.deepEqual(t.missing,t.memberships)
  assert.equal(t.reasons['no cleared take'],3864)
  assert.equal(t.clearedVoices+t.clearedTakes+t.reviewedAccents,0)
  console.log('Roster',t.people,'town',result.registered.people,'registered',result.registered.cities)
}

// Add private casting facts to new fixture people. No edits to the town,
// inferred accents from languages, or changes to the four Lester bindings.
async function profiles(page,pair,save){
  const rows=await page.evaluate(()=>{
    const r=walk.residents.service,q=walk.voiceQA,provider='population-synthesis'
    const rows=voiceRehearsal.takes.filter(t=>t.accent!=='local')
    const people=rows.map(t=>{
      const id=JSON.stringify(['rehearsal',t.accent])
      return {id,age:28,name:'Private provider',languages:['en',t.accent,...t.accent==='cmn'?['yue']:[]],
        duty:'office',role:'tenant',work:'offsite',shift:null,appearance:{},household:'home:'+id}
    })
    r.register('voice-fixture',1,{people,households:people.map(p=>({id:p.household,members:[p.id],
      vehicles:[],city:['sr','ro'].includes(p.languages[1])?'Kitchener':'Waterloo',incomeBand:0})),edges:[],fleet:[]})
    return people.map(({id},i)=>{
      const {persona,accent}=rows[i]
      const receipt=r.commit(provider,r.serial(provider)+1,{[id]:0},[{id,provider,kind:'fact',version:1,
        key:'casting',value:{voiceKey:persona,accentByLanguage:{en:accent}}}])
      if(receipt.status!=='committed')throw Error('Provider '+receipt.status)
      return q.service.cast(id)
    })
  })
  assert.deepEqual(rows.find(r=>r.accent==='cmn').languages,['en','cmn','yue'])
  for(const lang of ['sr','ro'])assert(rows.some(r=>r.accent===lang&&r.languages.includes(lang)))
  const plays=[]
  for(const {id,key,accent} of [{id:'p0003',key:'C',accent:'local'},...rows,{id:'p0001',key:'adult/local/firm-engaged/A',accent:'local'}]){
    const result=await page.evaluate(async({id,key})=>{
      const q=walk.voiceQA,r=walk.residents.service
      const take=voiceRehearsal.takes.find(t=>t.persona===key&&(t.single||t.take==='2')&&t.language!=='pt')
      const body=id==='p0003'?walk.homes.actors[2]:id==='p0001'?walk.homes.actors[0]:{}
      const release=id.startsWith('[')?r.bind(id,'voice-check',body):undefined
      const owner=q.service.connect('resident-voice-barks')
      const point=()=>({...walk.sound.service.pose.ear})
      const req={speaker:id,serial:1,occurrence:'reading',exchange:'check',line:take.line,original:take.original,
        pinnedTake:take.take,language:take.language,priority:10,addressee:'other',point,body,valid:()=>true}
      const status=await owner.prepare(req)
      q.reset()
      const t=owner.speak(req)
      window.reading={t,owner,release}
      captionProbe.tick();walk.render()
      return {id,status,expected:{key:take.persona,language:take.language,accent:take.accent,take:take.take,frames:take.score.frames},
        started:q.trace().find(n=>n.event==='started'),state:t.state,reason:t.reason,captions:q.sample().active,
        cue:q.mix().find(c=>c.owner==='voice-pipeline')}
    },{id,key})
    plays.push(result)
    save('profiles',plays)
    assert.equal(result.status,'ready')
    assert.equal(result.state,'started',result.reason)
    const {started:n,expected:e}=result
    assert.deepEqual([n.cast,n.language,n.accent,n.take,n.duration],[key,e.language,accent,e.take,e.frames])
    assert.equal(result.cue.language,e.language)
    assert.equal(result.captions.length,1)
    if(id==='p0003')await pair('city-greeting')
    await page.waitForFunction(()=>reading.t.state==='ended')
    result.end=await page.evaluate(()=>{
      const {t,owner,release}=reading
      owner.dispose();release?.();delete window.reading
      return t.reason
    })
    assert.equal(result.end,'complete')
  }
  assert.equal(plays.length,10)
  save('profiles',plays)
  console.log('Private performances',plays.map(r=>r.started.accent+'/'+r.started.language))
}

export async function city({page,pair,save}){
  await roster(page,save)
  await profiles(page,pair,save)
  await adapters(page,save)
}

export async function street({page,pair,save}){
  const target=await page.evaluate(async()=>{
    const w=walk
    const walkers=w.crowd.selected.filter(r=>!r.seat&&r.actor?.person.group.visible)
    for(const {x,z,y} of walkers)for(const yaw of [Math.PI/2,0,-Math.PI/2,Math.PI]){
      const east=x+1.4*Math.sin(yaw),south=z+1.4*Math.cos(yaw)
      if(w.phys.blocked(east,y+.15,south,.32,1.75)||w.phys.wet(east,south)||Math.abs(w.phys.height(east,south)-y)>.35)continue
      await w.go(east,south,yaw,.17)
      w.chase.place(yaw,.17);w.update(0,true);w.render()
      const prompt=document.querySelector('#act').textContent
      if(/talk/i.test(prompt))return {east,south,yaw,prompt}
    }
  })
  assert(target,'No accessible street conversation')
  await page.keyboard.press('e')
  await page.getByRole('button',{name:/what are you up to/i}).click({timeout:6000})
  await page.evaluate(()=>walk.render())
  await pair('street-answer')
  await page.keyboard.press('Escape')
  const result=await page.evaluate(()=>({closed:!walk.city.open,trace:walk.voiceQA.trace(),
    shots:walk.voiceQA.mix().filter(c=>c.owner==='voice-pipeline')}))
  save('street-result',{target,...result})
  const replies=result.trace.filter(n=>n.event==='requested')
  assert.equal(replies.length,2)
  assert(replies.every(n=>n.speaker===replies[0].speaker&&n.cast===replies[0].cast&&n.cast&&n.line.startsWith('connections.speech.')))
  assert(result.closed&&!result.shots.length&&result.trace.filter(n=>n.reason==='missing rendition').length===2)
}
export async function capacity({page,pair,save}){
  const result=await page.evaluate(async ids=>{
    const q=walk.voiceQA
    await q.paging(ids)
    q.observe(false)
    q.renderPair(true)
    const cast=q.bench(ids)
    const pressure=await rehearsal.streams()
    q.observe(true)
    return {cast,...pressure}
  },townIds)
  save('capacity-results',result)
  console.log(result)
  assert.equal(result.pressure.peak,15360000)
  assert.equal(result.pressure.fading,20)
  assert(result.cast.median<=50&&result.median<250)
  await pair('capacity-after')
}

async function adapters(page,save){
  const result=await page.evaluate(async ids=>{
    const q=walk.voiceQA,v=q.service,r=walk.residents.service,rows=[]
    const wait=ms=>new Promise(done=>setTimeout(done,ms))
    const check=(ok,id)=>{if(!ok)throw Error('Consumer '+id+' '+JSON.stringify(q.trace().slice(-2)))}
    const point=()=>({...walk.sound.service.pose.ear})
    const find=asset=>voiceRehearsal.takes.find(t=>t.asset==='qa-nora-'+asset)
    const greeting=find('hello-2'),station=find('station-0')
    const input=(take,speaker,body,serial=1)=>({speaker,serial,occurrence:'turn-'+serial,exchange:'qa',
      language:take.language,line:take.line,original:take.original,pinnedTake:take.take,body,
      priority:0,addressee:'other',point,valid:()=>true})
    const nora=()=>input(greeting,'p0003',walk.homes.actors[2])
    const otherBody={}
    const old=r.bind('p0021','test',otherBody)
    const a=v.connect('resident-voice-barks'),turn=input(greeting,'p0021',otherBody)
    await a.prepare(turn)
    const t=a.speak(turn)
    check(t.state==='started'&&a.mouth(t)?.body===otherBody,'bound')
    old()
    const current=r.bind('p0076','test',otherBody)
    old();v.update();captionProbe.tick()
    check(r.forBody(otherBody)==='p0076'&&t.state==='ended'&&!a.mouth(t)&&!q.sample().active.length,'rebound')
    current()
    const restored=r.bind('p0021','test',otherBody)
    current()
    check(r.forBody(otherBody)==='p0021'&&a.mouth(t)?.weights.rest===1&&!q.sample().active.length,'restored')
    a.dispose();restored()
    v.clear()
    await wait(50)
    for(const id of ids){
      q.reset()
      const controller=new AbortController(),port=v.connect(id,controller.signal)
      const operations=[],tokens=[],release=[]
      let seen=0
      port.subscribe(n=>{if(n.event==='started')seen++})
      const rig=id==='facial-expression-and-speech',screen=id==='phone-contacts-and-call-screen'
      const source=rig?v.connect('resident-voice-barks'):screen?v.connect('phone-calls'):port
      async function play(req,route,track,clock,expectedRoute=route){
        req={...req,route,recorded:!!track}
        const ready=await source.prepare(req)
        check(ready==='ready',id+' prepare '+ready)
        const token=track?source.programme(req,clock,track.score.phrases):source.speak(req)
        tokens.push(token)
        captionProbe.tick()
        const onset=q.trace().filter(n=>n.event==='started').at(-1)
        check(token.state==='started'&&onset.route===expectedRoute&&onset.language===req.language&&
          onset.speaker===req.speaker&&onset.take===req.pinnedTake&&(!track||!port.mouth(token)),id+' '+token.reason)
        operations.push({route:onset.route,language:onset.language,take:onset.take,sample:onset.sample,sequence:onset.sequence})
        return token
      }
      if(id==='player-voice-efforts'){
        const b=port.prepareBreath({asset:'qa-air',revision:1,voiceKey:'creator',point,valid:()=>true})
        check(await b.ready&&b.play()&&b.requested&&b.speaker==='player'&&!q.sample().active.length&&
          q.mix().some(c=>c.kind==='breath'&&c.bus==='effects'&&!c.textKey),id)
        operations.push({nonverbal:b.voiceKey,bus:'effects'})
      }else if(id==='phone-calls'||screen){
        const call=await play({...nora(),body:undefined},'phone')
        check(!call.mute('microphone')&&call.reroute('speaker',{point})&&call.move()&&call.interrupt('hangup')&&!call.move(),id)
        const outgoing=await play({...nora(),serial:2,occurrence:'out',outgoing:true},'phone')
        check(outgoing.mute('microphone'),id)
        if(!screen)await play({...input(station,'p0993',undefined,3)},'phone',station,()=>1)
      }else if(id==='multilingual-voice-sets'||id==='ambient-resident-conversations'){
        const body={},multi=id==='multilingual-voice-sets',who=multi?'p1251':'p0021'
        release.push(r.bind(who,'qa',body))
        const first=await play(multi?input(greeting,who,body):nora(),'direct')
        if(multi)first.interrupt()
        const next=await play(input(multi?find('pt-0'):greeting,who,body,2),'direct')
        check(next.move()&&(multi||first.move()&&first.interrupt()&&next.state==='started'),id)
      }else if(id==='ambience-hospitals'||id==='transit-onboard-and-stop-audio'){
        const announcement=await play({...nora(),body:undefined},'pa',greeting,()=>0)
        check(announcement.move(),id)
        if(id==='ambience-hospitals')await play({...nora(),occurrence:'crew',serial:2},'walkie')
      }else if(id==='police-radio-and-dispatch'){
        const dispatch=await play({...nora(),body:undefined},'walkie')
        check(dispatch.move()&&dispatch.mute('receiver'),id)
      }else if(id.startsWith('radio-')||id==='sports-broadcasts'||id==='public-address-announcements'){
        const route=id==='public-address-announcements'?'pa':'radio'
        let time=id==='radio-ads'?.5:0,receivers=[{key:'a',point:point()},{key:'b',point:point()}]
        const req={...input(station,'p0993'),point:undefined,receivers:()=>receivers}
        const track=await play(req,route,station,()=>time)
        check(operations[0].sample===time*48000,id+' offset')
        receivers.shift()
        check(track.move(),id+' handover')
        time=1.25
        check(track.seek(1)&&track.current()?.id==='B',id+' seek')
        if(id.startsWith('radio-station-')){
          const second=await play({...nora(),body:undefined,serial:2,occurrence:'host'},'radio',greeting,()=>0)
          check(second.interrupt()&&track.state==='started',id+' cohost')
        }
        receivers=[]
        check(!track.move()&&track.state==='ended',id+' removal')
      }else{
        const live=await play(nora(),'direct')
        if(rig)check(port.mouth(live)?.body===walk.homes.actors[2],id)
        if(id==='crowd-walla')check(port.coverage(['p0003']).supported.en===1,id)
        if(id==='resident-voice-barks')check(live.interrupt('refused'),id)
      }
      check(seen===tokens.length,id+' observer')
      controller.abort()
      if(port!==source)source.dispose()
      for(const fn of release)fn()
      port.dispose()
      await wait(50)
      const status=q.inventory([]),stats=rehearsal.stats()
      check(tokens.every(t=>t.state==='ended'&&!t.dispose())&&status.bindings+status.streams+status.registrations===0&&
        !q.mix().some(c=>c.owner==='voice-pipeline')&&!q.sample().active.length,id+' drainage')
      rows.push({id,operations,starts:seen,pins:stats.pins,jobs:stats.jobs})
    }
    v.clear()
    await wait(80)
    return {rows,stats:rehearsal.stats(),reuse:t.reason}
  },consumers)
  save('adapters',result)
  assert.equal(result.rows.length,33)
  assert.equal(result.stats.leases+result.stats.pins+result.stats.jobs+result.stats.voice,0)
  console.log('Consumer contracts',result.rows.length,'body reuse',result.reuse,'resources',result.stats)
}
