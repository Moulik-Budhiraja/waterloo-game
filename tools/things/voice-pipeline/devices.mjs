import assert from 'node:assert/strict'
import {writeFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {originals} from '../subtitles-and-captions/coverage.mjs'

async function measurements({page,path,save}){
  const expected={direct:[1,1,1],phone:[.0883,.794,.1215],radio:[.6317,.75,.7115],
    pa:[.2654,.8993,.472],walkie:[.0345,.679,.0618]}
  const rows=[]
  async function render(route,hz,mode){
    const bytes=Buffer.from(await page.evaluate(args=>rehearsal.measure(...args),[route,hz,mode]),'base64')
    writeFileSync(path((mode||route+'-'+hz)+'.f32le'),bytes)
    return new Float32Array(bytes.buffer,bytes.byteOffset,bytes.length/4)
  }
  for(const [route,targets] of Object.entries(expected)){
    for(const [index,hz] of [100,1000,8000].entries()){
      const pcm=await render(route,hz)
      let sin=0,cos=0
      for(let i=4800;i<9600;i++){
        const angle=2*Math.PI*hz*i/48000
        sin+=pcm[i]*Math.sin(angle);cos+=pcm[i]*Math.cos(angle)
      }
      const ratio=Math.hypot(sin,cos)/240
      rows.push({route,hz,ratio,target:targets[index]})
      assert(Math.abs(ratio-targets[index])<.002,JSON.stringify(rows.at(-1)))
    }
  }
  const skip=await render('direct',0,'interrupt')
  assert(skip.slice(0,19200).every(x=>x>.099))
  assert(skip.slice(19200,48000).every(x=>x===0))
  assert(skip.slice(48000).every(x=>x<-.199))
  const jump=await render('direct',0,'seek')
  assert(jump.slice(0,19200).every(x=>x>.099))
  assert(jump.slice(19200,43200).every(x=>x<-.199))
  assert(jump.slice(43200).every(x=>x===0))
  save('transfer',{rows,interrupted:[19200,48000],seek:[19200,72000],end:43200})
  console.log('Offline',rows.map(r=>r.ratio.toFixed(4)).join(' '))
}

async function routes(opts){
  const {page,pack,pair,save}=opts
  await measurements(opts)
  const index=pack.takes.findIndex(t=>t.asset==='qa-nora-hello-2'),take=pack.takes[index]
  const results=[]
  for(const [i,route] of ['direct','phone','direct'].entries()){
    const dry=Buffer.from(await page.evaluate(n=>rehearsal.dry(n),index),'base64')
    const play=await page.evaluate(async({index,i,route})=>{
      const take=voiceRehearsal.takes[index],q=walk.voiceQA,body=walk.homes.actors[2]
      const r={producer:'replay',serial:i+1,occurrence:String(i),exchange:'pinned',speaker:'p0003',
        line:take.line,original:take.original,language:'en',pinnedTake:take.take,route,
        addressee:i?'player':'other',priority:i?30:10,body,point:()=>({...body.group.position,y:body.group.position.y+1.5}),
        valid:()=>true}
      const ready=await q.service.prepare(r)
      q.reset()
      const token=window.playing=q.inject(r)
      await new Promise(done=>setTimeout(done,55))
      q.service.update();captionProbe.tick();walk.render()
      const m=q.service.mouth(token)
      return {ready,state:token.state,reason:token.reason,trace:q.trace(),sample:q.sample().active,
        mouth:m&&{bound:m.body===body,weights:m.weights},cue:q.mix().find(c=>c.owner==='voice-pipeline')}
    },{index,i,route})
    assert.equal(play.ready,'ready')
    assert.equal(play.state,'started',play.reason)
    assert.equal(play.sample.length,1)
    assert.equal(play.cue.kind,route==='phone'?'phone':'resident')
    assert(play.mouth.bound)
    if(i===0)await pair('bark')
    if(i===1)await pair('phone')
    await page.waitForFunction(()=>playing.state==='ended')
    assert.equal(await page.evaluate(()=>playing.reason),'complete')
    const starts=play.trace.filter(e=>e.event==='started')
    assert.equal(starts.length,1)
    const {speaker,cast,duration,take:id}=starts[0]
    const signature={digest:createHash('sha256').update(dry).digest('hex'),timing:take.timing,speaker,cast,duration,id}
    assert.equal(signature.duration,dry.length/4)
    if(i)assert.deepEqual(signature,results[0].signature)
    results.push({route,signature,play})
  }
  save('pinned',results)
  // The scripted clock and exact offset are checked separately in Node.
  // This pass follows the running device clock and logs its actual sample.
  const call=await page.evaluate(async()=>{
    const q=walk.voiceQA,take=voiceRehearsal.takes.find(t=>t.asset==='qa-nora-walk-2')
    const ear=walk.sound.service.pose.ear
    let x=1
    const point=()=>({...ear,x:ear.x+x})
    const r={producer:'call',serial:1,occurrence:'1',exchange:'call',speaker:'p0003',route:'phone',
      line:take.line,original:take.original,language:'en',pinnedTake:take.take,addressee:'player',
      priority:30,valid:()=>true,point}
    await q.service.prepare(r)
    q.reset()
    const token=q.inject(r),start=walk.sound.engine.ctx.currentTime
    const rows=[]
    const until=async s=>{while(walk.sound.engine.ctx.currentTime-start<s)await new Promise(done=>setTimeout(done,2))}
    function sample(){
      const cue=q.mix().find(c=>c.owner==='voice-pipeline')
      rows.push({time:walk.sound.engine.ctx.currentTime-start,state:token.state,reason:token.reason,
        gain:cue?.gain??0,point:cue?.position,spoken:q.sample().active.length,mouth:!!q.service.mouth(token)})
    }
    sample();await until(.5);q.route(token,'speaker');sample()
    await until(.6);x=2;token.move();sample()
    await until(.7);x=8;token.move();sample()
    await until(.8);token.interrupt('hangup');x=1
    return {rows,trace:q.trace(),revived:token.move()}
  })
  save('call',call)
  assert.equal(call.trace.filter(e=>e.event==='started').length,1)
  assert.equal(call.trace.find(e=>e.event==='changed'&&e.route==='speaker').sample>=24000,true)
  assert(call.rows.every(r=>!r.mouth))
  assert(!call.rows[0].point&&call.rows[1].point)
  assert.equal(call.rows[3].gain,0)
  assert.equal(call.revived,false)
  console.log('Pinned',results[0].signature,'phone',call.rows.map(r=>r.gain))
}

async function programme({page,save,pair}){
  await page.evaluate(()=>{
    const q=walk.voiceQA,ear=walk.sound.service.pose.ear
    window.tune=async(id,serial)=>{
      const t=voiceRehearsal.takes.find(t=>t.asset==='qa-nora-'+id+'-0')
      const r={producer:'station',serial,occurrence:String(serial),exchange:'arrival',speaker:'p0993',
        pinnedTake:t.take,line:t.line,language:t.language,original:t.original,route:'radio',
        point:()=>({...ear,x:ear.x+1}),addressee:'public',priority:20,valid:()=>true,recorded:true}
      const ready=await q.service.prepare(r)
      if(ready!=='ready')throw Error(ready)
      window.seconds=0
      q.reset()
      window.radio=q.programme(r,()=>seconds,t.score.phrases)
    }
    window.readRadio=()=>{
      captionProbe.tick();q.service.update()
      return {state:radio.state,reason:radio.reason,current:radio.current(),active:q.sample().active,
        trace:q.trace(),cue:q.mix().find(c=>c.owner==='voice-pipeline')}
    }
  })
  const replay=await page.evaluate(async()=>{
    await tune('station',1)
    const a=readRadio(),first=radio.current()
    seconds=.25;captionProbe.clock(250);textProbe.configure({locale:'fr-CA'})
    const french=readRadio()
    seconds=.5;captionProbe.clock(500)
    const noId=radio.interruptPhrase(),skip=radio.interruptPhrase(first),after=readRadio()
    seconds=1;captionProbe.clock(1000)
    const b=readRadio()
    seconds=.5;captionProbe.clock(1250)
    const seek=radio.seek(1),repeat=radio.seek(1),stale=radio.interruptPhrase(first),back=readRadio()
    walk.render()
    return {a,french,noId,skip,after,b,seek,repeat,stale,back}
  })
  save('seek',replay)
  const {a,french,noId,skip,after,b,seek,repeat,stale,back}=replay
  assert.equal(a.cue.bus,'radio')
  assert.equal(french.active[0].token,a.active[0].token)
  assert.equal(french.active[0].runs.at(-1).text,'L’autobus est là.')
  assert.deepEqual(french.active[0].original,a.active[0].original)
  assert(skip&&!noId&&!after.active.length)
  assert.equal(b.active[0].original.lang,'ar')
  assert(seek&&!repeat&&!stale)
  assert.equal(back.cue.sequence,a.cue.sequence)
  assert.deepEqual(back.current,{id:'A',occurrence:3})
  assert.deepEqual(back.trace.filter(n=>n.event==='phrase').map(n=>n.phrase),['A','B','A'])
  await pair('radio')
  const gap=await page.evaluate(async()=>{
    captionProbe.clock(1500);radio.dispose()
    seconds=1.5;captionProbe.clock(2500)
    const stopped=readRadio()
    await tune('gap',2)
    const counts=[0,1,1.999,2,1.5].map((c,i)=>{
      seconds=c
      captionProbe.clock(2500+i*40)
      if(i===4)radio.seek(1)
      return readRadio().active.length
    })
    captionProbe.clock(2700);captionProbe.configure({speech:false})
    const off=readRadio()
    captionProbe.clock(2740);captionProbe.configure({speech:true})
    const on=readRadio()
    radio.dispose()
    return {counts,off,on,stopped}
  })
  save('gap',gap)
  assert.equal(gap.stopped.active.length,0)
  assert.deepEqual(gap.counts,[0,1,1,0,1])
  assert.equal(gap.off.active.length,0)
  assert.equal(gap.on.active[0].original.lang,'ar')
  // Take the real free-roam map path with a programme that remains owned.
  // The station advances across A while there is no audible registration.
  const before=await page.evaluate(async()=>{await tune('station',3);return readRadio()})
  await page.keyboard.press('m')
  await page.waitForFunction(()=>walk.ui.read().owner==='map'&&!walk.sound.engine.active)
  const away=await page.evaluate(()=>{seconds=1.5;return readRadio()})
  await page.keyboard.press('Escape')
  await page.waitForFunction(()=>walk.sound.engine.active&&radio.state==='started')
  const resumed=await page.evaluate(()=>{const state=readRadio();radio.dispose();return state})
  save('owned',{before,away,resumed})
  assert.equal(before.current.id,'A')
  assert.equal(away.active.length,0)
  assert.equal(resumed.current.id,'B')
  assert.equal(resumed.active[0].original.lang,'ar')
  assert.notEqual(resumed.cue.sequence,before.cue.sequence)
  assert.equal(resumed.trace.at(-1).sample,72000)
  assert.deepEqual(resumed.trace.filter(n=>n.event==='phrase').map(n=>n.phrase),['A','B'])
  assert.equal(resumed.trace.filter(n=>n.event==='started').length,1)
  console.log('Track',back.current,gap.counts,'map resume',resumed.trace.at(-1).sample)
}

async function languages({page,save,pair}){
  const scripts=[...originals,['fr','L’autobus est là.'],['pt','O ônibus chegou.'],['en','The bus is here.']]
  const captions=await page.evaluate(scripts=>{
    const p=captionProbe,rows=[]
    for(const [language,original] of scripts)for(const locale of ['en-CA','fr-CA']){
      p.reset();textProbe.configure({locale})
      p.describe('sample',{language,original});p.emit('sample')
      const onset=p.snapshot().active[0]
      p.clock(100);p.knowledge('sample','Alex')
      const disclosed=p.snapshot().active[0]
      p.clock(200);p.knowledge('sample',undefined)
      const hidden=p.snapshot().active[0]
      p.clock(300);p.emit('sample','end')
      const history=p.snapshot().recent
      rows.push({language,original,locale,onset,disclosed,hidden,history,starts:p.trace().filter(e=>e.type==='start').length})
    }
    const failures=[]
    for(const kind of ['later','bad key','arguments','missing']){
      p.reset();textProbe.configure({locale:'fr-CA'})
      if(kind==='later')p.fault('later')
      const original=kind==='later'?'I’m expecting Ivo later.':kind==='missing'?undefined:scripts[1][1]
      p.describe('fault',{language:kind==='later'?'en':'ar',original,fields:kind==='arguments'?{unknown:77}:{}})
      p.emit('fault','start',{textKey:kind==='later'?'neighbours.speech.later':
        kind==='arguments'?'subtitles-and-captions.speech.arrival':undefined})
      failures.push({kind,entry:p.snapshot().active[0]})
      p.emit('fault','end')
    }
    p.reset()
    return {rows,failures}
  },scripts)
  save('translations',captions)
  for(const {locale,language,original,onset,disclosed,hidden,history,starts} of captions.rows){
    assert.equal(starts,1)
    assert.equal(onset.runs.at(-1).text,locale==='fr-CA'?'L’autobus est là.':'The bus is here.')
    if(language===locale.split('-')[0])assert.equal(onset.original,undefined)
    else assert.deepEqual(onset.original,{lang:language,text:original,isolate:true})
    assert.equal(disclosed.name,'Alex')
    assert.equal(disclosed.token,hidden.token)
    assert.equal(hidden.name,onset.name)
    assert.equal(history.length,1)
    assert(!JSON.stringify(history).match(/Alex|private-sample/))
  }
  for(const {kind,entry} of captions.failures){
    assert.equal(entry.fallback,kind==='later'?'translation':'unavailable')
    assert.equal(entry.runs.at(-1).text,kind==='later'?'I’m expecting Ivo later.':'Paroles indisponibles')
    assert.equal(entry.original?.text,['missing','later'].includes(kind)?undefined:originals[1][1])
  }

  // Three real instruments, a neighbour, a remote caller and a recording.
  // Gate the running game at its actual Sound/AudioService boundaries.
  const runs=[]
  for(const [i,gate] of ['blur','map','transfer'].entries()){
    const before=await page.evaluate(async i=>{
      const q=walk.voiceQA,ear=walk.sound.service.pose.ear
      const records=[['hello','p0003',2],['fr','p0001'],['station','p0993']]
      const requests=records.map(([id,speaker,index],j)=>{
        const t=voiceRehearsal.takes.find(t=>t.asset==='qa-nora-'+id+'-0')
        const body=index===undefined?undefined:walk.homes.actors[index]
        return {producer:'overlap',serial:i*3+j+1,occurrence:String(i*3+j+1),exchange:'meet',speaker,
          pinnedTake:t.take,line:t.line,language:t.language,original:t.original,
          route:body?'direct':id==='fr'?'phone':'pa',priority:body?10:id==='fr'?30:20,
          addressee:body?'other':id==='fr'?'player':'public',body,
          point:()=>body?{...body.group.position,y:body.group.position.y+1.5}:{...ear,x:ear.x+1},
          valid:()=>true,recorded:id==='station'}
      })
      const ready=await Promise.all(requests.map(r=>q.service.prepare(r)))
      q.reset();window.overlap=requests.map(r=>q.inject(r));captionProbe.tick();walk.render()
      return {ready,active:q.sample().active,trace:q.trace(),reasons:overlap.map(t=>t.reason)}
    },i)
    assert.equal(before.active.length,3,JSON.stringify(before))
    if(!i)await pair('overlap')
    const outcome=await page.evaluate(({gate,i})=>{
      const q=walk.voiceQA,base=i*400
      captionProbe.clock(base+100)
      overlap[0].interrupt()
      const two=q.sample().active
      captionProbe.clock(base+200)
      const set=away=>{
        if(gate==='blur')window.dispatchEvent(new Event(away?'blur':'focus'))
        if(gate==='map')walk.sound.pause(away)
        if(gate==='transfer')walk.sound.travel(away)
      }
      set(true)
      const muted=q.sample().active
      captionProbe.clock(base+300);set(false)
      return {two,muted,resumed:q.sample().active,reasons:overlap.map(t=>t.reason),trace:q.trace()}
    },{gate,i})
    runs.push({gate,before,outcome})
    save('competing',runs)
    assert.equal(outcome.two.length,2)
    assert.equal(outcome.muted.length+outcome.resumed.length,0)
    assert.equal(outcome.trace.filter(n=>n.event==='started').length,3)
    await page.waitForFunction(()=>walk.sound.engine.active&&walk.sound.engine.ctx.state==='running')
  }
  console.log('Language/locale samples',captions.rows.length,'gate replays',runs.map(r=>r.outcome.resumed.length))
}

export async function devices(opts){
  await ({routes,programme,languages})[opts.variant](opts)
  const drained=await opts.page.evaluate(async()=>{
    walk.voiceQA.service.clear()
    await new Promise(done=>setTimeout(done,80))
    return {stats:rehearsal.stats(),service:walk.voiceQA.inventory()}
  })
  opts.save(opts.variant+'-drained',drained)
  assert.equal(drained.stats.leases+drained.stats.pins+drained.stats.jobs+drained.stats.voice,0)
  assert.equal(drained.service.live+drained.service.registrations,0)
}
