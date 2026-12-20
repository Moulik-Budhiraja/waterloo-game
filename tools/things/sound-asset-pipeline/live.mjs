import assert from 'node:assert/strict'
import {writeFileSync} from 'node:fs'
import {join} from 'node:path'
import {core} from './migration.mjs'

async function ready(page){
  await page.evaluate(()=>walk.sound.engine.ready)
  await page.waitForFunction(()=>walk.sound.engine?.ctx.state==='running')
  const state=await page.evaluate(()=>{
    const e=walk.sound.engine
    return {frames:e.steps.length,rate:e.steps.sampleRate,beds:[...e.layers].filter(([,v])=>v.started).map(([k])=>k).sort(),
      stats:walk.sound.assets.stats(),captions:document.querySelectorAll('#cc-band').length}
  })
  assert.deepEqual(state.beds,['creek','hall','park','road'])
  assert.equal(state.frames,288000)
  assert.equal(state.rate,48000)
  assert.equal(state.captions,1)
  assert.equal(state.stats.resident,34368000)
  assert(state.stats.maxPCM<=36000000&&state.stats.maxFetch<=4&&state.stats.maxDecode<=2)
  return state
}

function intercept(fault){
  const Context=window.AudioContext,Decoder=window.OfflineAudioContext,request=window.fetch,timer=window.setTimeout
  const qa=window.soundAssetQA={fault,time:0,contexts:[],decodes:[],restore(){
    Object.assign(window,{AudioContext:Context,OfflineAudioContext:Decoder,fetch:request,setTimeout:timer})
  }}
  window.AudioContext=class extends Context{
    constructor(...args){super(...args);qa.contexts.push(this)}
    resume(){return fault==='denied'?Promise.reject(Error('Denied resume')):super.resume()}
  }
  window.OfflineAudioContext=class extends Decoder{
    decodeAudioData(bytes){
      qa.decodes.push(bytes.byteLength)
      if(fault==='decode'&&bytes.byteLength===85220)return Promise.reject(Error('Rejected feet'))
      return super.decodeAudioData(bytes)
    }
  }
  if(fault==='stall')window.setTimeout=(fn,ms,...args)=>{
    if(ms===15000){qa.deadline=()=>fn(...args);return 0}
    return timer(fn,ms,...args)
  }
  window.fetch=async(url,...args)=>{
    if(!String(url).endsWith('hall.mp3'))return request(url,...args)
    if(fault==='404')return new Response('',{status:404})
    const response=await request(url,...args)
    const payload=new Uint8Array(await response.arrayBuffer())
    if(fault==='digest')payload[203]^=1
    if(fault==='overflow')return new Response(new Blob([payload,new Uint8Array([1])]).stream())
    if(fault.startsWith('late')||fault==='stall')return new Promise((resolve,reject)=>{
      qa.finish=()=>fault==='late rejection'?reject(Error('Late hall')):resolve(new Response(payload))
    })
    return new Response(payload)
  }
}

export async function failures({page,requests,errors},at,save){
  const log=[]
  for(const fault of ['404','decode','denied','digest','stall','late success','late rejection','overflow']){
    if(log.length){
      await page.evaluate(async at=>{
        // Fresh Stage and device on every attempt. Audio-system's separate
        // host-rebind replay also tears down and restarts the entire world.
        walk.sound.enable(false)
        walk.sound.reset()
        walk.audioQA.fixture(true)
        await walk.audioQA.pose(...at)
      },at)
    }
    assert.deepEqual(requests,[])
    await page.evaluate(intercept,fault)
    await page.click('#audio')
    if(fault==='stall'||fault.startsWith('late')){
      await page.waitForFunction(()=>!!soundAssetQA.finish)
      if(fault==='stall')await page.evaluate(()=>{
        soundAssetQA.time=15001
        soundAssetQA.deadline()
        soundAssetQA.finish()
      })
      else{
        await page.evaluate(()=>soundAssetQA.time=100)
        await page.click('#audio')
      }
    }
    await page.waitForFunction(()=>!walk.sound.engine&&!walk.sound.enabled&&
      document.querySelector('#audio').getAttribute('aria-pressed')==='false'&&soundAssetQA.contexts.every(c=>c.state==='closed'))
    const failed=await page.evaluate(()=>{
      soundAssetQA.restore()
      walk.audioQA.step(1/30)
      return {reason:walk.sound.failure,decodes:soundAssetQA.decodes,live:walk.sound.service.stats(),time:soundAssetQA.time}
    })
    assert.deepEqual(failed.live.active,[])
    if(fault==='digest'||fault==='overflow')assert(!failed.decodes.includes(280844))
    if(fault==='decode')assert(failed.decodes.includes(85220))
    if(fault==='digest')assert.match(failed.reason,/Integrity/)
    if(fault==='stall')assert.match(failed.reason,/timeout/)
    if(fault==='overflow')assert.match(failed.reason,/Excess/)
    const initial=requests.splice(0)
    if(fault.startsWith('late'))await page.evaluate(()=>soundAssetQA.time=200)
    await page.click('#audio')
    if(fault.startsWith('late'))await page.evaluate(()=>{
      window.replacement=walk.sound.engine
      soundAssetQA.time=400
      soundAssetQA.finish()
    })
    const state=await ready(page)
    if(fault.startsWith('late'))assert(await page.evaluate(()=>replacement===walk.sound.engine))
    assert.deepEqual(requests.slice().sort(),core)
    log.push({fault,initial,failed,retry:requests.splice(0),state})
    console.log('recovered',fault)
    save('03-faults',log)
    assert.deepEqual(errors,[])
  }
}

export async function traversal({page,requests,errors},poses,out,save){
  const click=()=>page.click('#audio')
  assert.deepEqual(requests,[])
  await click()
  const bank=await ready(page)
  await page.evaluate(()=>{
    const initial=walk.sound.engine,events=[],slots=[],descriptions=[]
    const qa=window.soundAssetQA={initial,events,slots,descriptions,frame:0}
    const source=AudioBufferSourceNode.prototype.start
    AudioBufferSourceNode.prototype.start=function(...args){
      if(this.buffer===initial.steps)slots.push([qa.frame,...args])
      return source.apply(this,args)
    }
    const contact=walk.sound.captions.contact
    walk.sound.captions.contact=(key,event)=>{
      descriptions.push([qa.frame,key,event.category])
      return contact(key,event)
    }
    walk.sound.service.observe(e=>{
      if(['foot','tone-184'].includes(e.kind))events.push({frame:qa.frame,...e})
    })
  })
  const rows=[],movie=[]
  for(let i=0;i<=105;i++){
    await page.evaluate(i=>soundAssetQA.frame=i,i)
    if(i===1||i===63)await page.keyboard.down('w')
    if(i===48||i===91)await page.keyboard.up('w')
    if(i===57||i===94){
      await page.evaluate(()=>document.exitPointerLock())
      await page.waitForFunction(()=>!document.pointerLockElement)
    }
    if(i===58||i===95)await page.locator('#audio').hover()
    if(i===59||i===96)await page.mouse.down()
    if(i===61||i===98)await page.mouse.up()
    if(i===62){
      await page.waitForFunction(()=>walk.sound.engine.ctx.state==='suspended')
      await page.evaluate(at=>walk.audioQA.pose(...at),poses.O)
    }
    if(i===98)await ready(page)
    rows.push(await page.evaluate(async i=>{
      if(i){walk.audioQA.step(1/30);await walk.rooms.active?.ready;walk.render()}
      const {sound,rooms,p}=walk
      return {i,x:p.x,z:p.z,level:rooms.active?.level,enabled:sound.enabled,state:sound.engine.ctx.state,
        count:sound.engine.footsteps,caption:document.querySelector('#cc-band').textContent}
    },i))
    movie.push(await page.screenshot({type:'jpeg',quality:68}))
  }
  for(let i=0;i<2;i++)await page.evaluate(at=>walk.audioQA.pose(...at),poses.P)
  const proof=await page.evaluate(()=>{
    const {initial,events,slots,descriptions}=soundAssetQA
    return {events,slots,descriptions,same:initial===walk.sound.engine,footsteps:initial.footsteps,
      log:[...document.querySelectorAll('.cc-log>div')].map(d=>d.textContent),stats:walk.sound.assets.stats()}
  })
  save('04-porter',{bank,requests,rows,proof})
  writeFileSync(join(out,'porter.mjpeg'),Buffer.concat(movie))
  for(const i of [0,15,17,28,41,61,79,98,105])writeFileSync(join(out,'frame-'+i+'.jpg'),movie[i])
  assert.deepEqual(proof.events.filter(e=>e.phase==='start').map(e=>[e.frame,e.kind]),[[15,'foot'],[17,'tone-184'],[28,'foot'],[41,'foot']])
  assert.deepEqual(proof.descriptions.map(([i,,category])=>[i,category]),[[17,'door']])
  assert.deepEqual(proof.slots.map(([i])=>i),[15,28,41])
  assert.equal(proof.log.length,1)
  assert.match(rows[17].caption,/door/i)
  assert(!rows[16].level&&rows[17].level===2&&!rows[78].level&&rows[79].level===2)
  assert(rows[60].enabled&&!rows[61].enabled&&!rows[97].enabled&&rows[98].state==='running')
  assert(proof.same&&proof.footsteps===3)
  assert.deepEqual(requests.slice().sort(),core)
  assert.deepEqual(errors,[])
  console.log('Porter',proof.slots,proof.log)
}

export async function shortMove({page,errors},save){
  await page.click('#audio')
  await ready(page)
  await page.evaluate(()=>walk.audioQA.record())
  await page.keyboard.down('w')
  await page.evaluate(()=>walk.audioQA.step(1/30))
  await page.keyboard.up('w')
  await page.evaluate(()=>{for(let i=0;i<15;i++)walk.audioQA.step(1/30);document.exitPointerLock()})
  await page.waitForFunction(()=>!document.pointerLockElement)
  await page.locator('#audio').hover()
  await page.mouse.down()
  await page.mouse.move(480,270)
  await page.mouse.up()
  const result=await page.evaluate(()=>({enabled:walk.sound.enabled,events:walk.audioQA.trace().filter(e=>e.phase==='start')}))
  save('04-short',result)
  assert(result.enabled&&!result.events.some(e=>e.kind==='tone-184'||e.kind==='foot'))
  assert.deepEqual(errors,[])
}

export async function contacts({page,requests},save){
  await page.click('#audio')
  await ready(page)
  const traces=await page.evaluate(async()=>{
    const e=walk.sound.engine,a=walk.sound.service,assets=walk.sound.assets,c=e.ctx
    const original=e.rng,start=AudioBufferSourceNode.prototype.start
    const traces={sprites:[],fixtures:[],events:[],replacement:[]}
    const until=async at=>{
      while(c.currentTime<at)await new Promise(r=>setTimeout(r,Math.max(2,(at-c.currentTime)*1000)))
    }
    const remove=a.observe(event=>{
      if(event.kind==='foot'||event.owner==='qa-sets')traces.events.push(event)
    })
    const {ear}=a.pose
    let slot
    AudioBufferSourceNode.prototype.start=function(...args){
      if(this.buffer===e.steps)slot={time:args[0],index:args[1]*2,length:args[2],rate:this.playbackRate.value}
      return start.apply(this,args)
    }
    try{
      for(const mode of ['hard','soft','same side']){
        const origin=c.currentTime,rows=[]
        let initial=true
        e.rng=()=>{const value=original();if(initial){initial=false;return 0}return value}
        for(let i=0;i<12;i++){
          await until(origin+i)
          const side=mode==='same side'?0:i%2
          slot=undefined
          e.foot(side,mode==='soft'?'grass':'paving',0,0,{...ear,x:ear.x+(side?.15:-.15)})
          rows.push({i,side,slot})
          e.prune()
        }
        traces.sprites.push({mode,rows})
      }
      // The skipped contact is never replayed when the replacement ends.
      const reset=a.replace('footsteps')
      const count=()=>traces.replacement.push(e.footsteps)
      count();e.foot(1,'paving',0);count()
      const at=c.currentTime
      await until(at+.245);reset();count()
      await until(at+.49);e.foot(0,'paving',0);count()
      for(const [n,seed,total] of [[4,2,5],[8,7,2]]){
        const origin=c.currentTime,handles=[],indices=[],occurrences=[]
        const set={id:'qa-'+n,revision:1,ready:Array.from({length:n},(_,i)=>({id:String(i)})),missing:[]}
        const owner='qa-sets',off=a.observe(event=>{if(event.owner===owner)assets.observe(event)})
        function fire(i,mirror){
          const key=n+'-'+i,occurrence=mirror??{owner,key}
          const handle=a.register(owner,key,{point:ear,send:0,gain:1,priority:0,bus:'effects',asset:{
            instrument:(context,input,time)=>{
              const take=assets.select(set,'qa',occurrence,seed)
              if(!take)throw Error('Missed take')
              const osc=context.createOscillator(),level=context.createGain()
              osc.frequency.value=500+50*Number(take.id)
              level.gain.value=.1
              osc.connect(level).connect(input)
              const ended=new Promise(resolve=>osc.onended=resolve)
              osc.start(time);osc.stop(time+1)
              indices.push(Number(take.id))
              return {stop:()=>osc.stop(),ended}
            }
          }})
          handles.push(handle);occurrences.push(occurrence)
          return handle.start()
        }
        for(let i=0;i<total;i++){
          await until(origin+i)
          if(!fire(i))throw Error('Fixture missed '+i)
          if(n===4&&i===1){
            await until(origin+1.1);handles.at(-1).stop()
            await until(origin+1.5);a.setBus('effects',0)
            if(fire('muted'))throw Error('Muted fixture started')
            a.setBus('effects',1)
          }
        }
        const last=occurrences.at(-1)
        fire('mirror',last)
        const duplicate=assets.admit(last,999999)
        const next={owner,key:'next'}
        const future=assets.select(set,'qa',next,seed)
        assets.cancel(next)
        off()
        for(const h of handles)h.dispose()
        traces.fixtures.push({n,indices,duplicate,future:future?.id})
      }
    }finally{remove();e.rng=original;AudioBufferSourceNode.prototype.start=start}
    return traces
  })
  save('06-admissions',traces)
  const expected=[0,3,1,4,2,5,0,3,1,4,2,5]
  for(const {mode,rows} of traces.sprites){
    assert.deepEqual(rows.map(r=>r.slot?.index),expected.map(i=>i+(mode==='soft'?6:0)))
    assert(rows.every(r=>r.slot.length===.49))
  }
  const positions=traces.events.filter(e=>e.phase==='start'&&e.kind==='foot').map(e=>e.position.x)
  assert.equal(positions.length,37)
  assert.equal(new Set(positions.slice(0,12)).size,2)
  assert.equal(new Set(positions.slice(24,36)).size,1)
  assert.deepEqual(traces.fixtures,[{n:4,indices:[2,3,0,1,2,2],duplicate:false,future:'3'},
    {n:8,indices:[7,0,0],duplicate:false,future:'1'}])
  assert.deepEqual(traces.replacement,[36,36,36,37])
  assert.deepEqual(requests.slice().sort(),core)
  console.log('Admission and interruption passed')
}
