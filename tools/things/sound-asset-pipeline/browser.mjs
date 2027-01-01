// Bundled by the M3 runner into an isolated page. These synthetic records,
// the clock, network controls and all probes stay out of the game bundle.
import {Leases} from '../../../src/things/sound-asset-pipeline/leases.ts'
import {Residency} from '../../../src/things/sound-asset-pipeline/residency.ts'
import {programme} from '../../../src/things/sound-asset-pipeline/programme.ts'
import {ScopeIndex,resolveScopes,roomScope} from '../../../src/things/sound-asset-pipeline/scopes.ts'
import {session} from '../../../src/things/subtitles-and-captions/session.ts'
import {resolver} from '../../../src/things/localized-text-system/index.ts'

const wait=ms=>new Promise(done=>setTimeout(done,ms))
const require=(value,message)=>{if(!value)throw Error(message)}
async function until(test){
  const limit=performance.now()+10000
  while(!test()){
    if(performance.now()>limit)throw Error('Timed out '+test)
    await wait(4)
  }
}
const same=(a,b)=>require(JSON.stringify(a)===JSON.stringify(b),JSON.stringify({actual:a,expected:b}))

function fixture(rows){
  const host=new AbortController(),events=[],withdrawn=new Set()
  const index=new ScopeIndex(['-1_0'],rows)
  const bank=new Leases(host.signal,index,d=>{
    require(d.status==='reviewed'&&d.assetId.startsWith('qa-')&&!withdrawn.has(d.assetId),'Isolated grant')
  },(row,reason)=>{withdrawn.add(row.assetId);bank.withdraw(row.assetId,reason)})
  const scope=new Residency(bank,host.signal)
  bank.subscribe(()=>{throw Error('Subscriber isolation')})
  bank.subscribe(({event,assetId,token,chunk,reason})=>events.push([event,assetId,token.owner,chunk,reason]))
  let generation=0
  function token(name,owner='01',offset=0){
    const row=index.active.get('qa-'+name)
    return {owner,offset,scope:row.areas[0],generation:++generation,revision:1,timing:row.timing}
  }
  const prepare=(name,owner,offset)=>bank.prepare('qa-'+name,token(name,owner,offset))
  const stats=()=>({...bank.store.stats(),leases:bank.active})
  const idle=async()=>{await Promise.resolve();await until(()=>!stats().jobs)}
  const close=async()=>{
    host.abort()
    await idle()
    const s=stats()
    same([s.jobs,s.fetches,s.decodes,s.pins,s.leases,s.resident,s.reserved,s.encoded],[0,0,0,0,0,0,0,0])
    return s
  }
  return {bank,scope,events,token,prepare,stats,idle,close}
}

export function benchmark(place){
  const w=walk,a=w.sound.assets
  const draw=()=>{
    w.render()
    const {calls,triangles}=w.info(),gl=w.renderer.getContext()
    const pixels=new Uint8Array(960*540*4)
    gl.readPixels(0,0,960,540,gl.RGBA,gl.UNSIGNED_BYTE,pixels)
    return {calls,triangles,pixels}
  }
  const before=a.stats(),field=w.audioQA.bench(),times=[]
  require(before.covered>=141&&before.pages>=1,'Live coverage missing')
  const left=draw()
  for(let i=0;i<6;i++){
    const start=performance.now()
    let changes=0
    for(let j=0;j<10000;j++)if(a.update())changes++
    times.push(performance.now()-start)
    same(changes,0)
  }
  w.sound.service.setMaster(0)
  const right=draw()
  w.sound.service.setMaster(1)
  const {calls,triangles}=left,median=times.slice(1).sort((a,b)=>a-b)[2]
  same([right.calls,right.triangles],[calls,triangles])
  const max=left.pixels.reduce((m,x,i)=>Math.max(m,Math.abs(x-right.pixels[i])),0)
  require(field.median<10&&median<=10&&max<=1,'Frozen render or scope budget '+JSON.stringify({field,times,max}))
  for(const sum of field.sums)require(Math.abs(sum-(place==='O'?1190:104.72))<.00001,'Field sum')
  same(a.stats(),before)
  return {field,times,median,max,calls,triangles,bank:before}
}

export async function areas({rows,poses}){
  const f=fixture(rows),a=walk.sound.service,positions=[]
  const update=async()=>{
    const r=walk.rooms.active
    f.scope.update(walk.p.x,walk.p.z,r?.l.b.ref,r?.level)
    await f.idle()
    positions.push({live:walk.sound.assets.stats().signature,...f.scope.snapshot(),stats:f.stats()})
  }
  await update()
  const loaded=()=>f.events.filter(e=>e[0]==='ready').map(e=>e[1]).sort()
  same(loaded(),['qa-east','qa-outside'])
  const clip=await f.prepare('outside')
  const h=a.register('qa','outside',{asset:clip.buffer,bed:true,send:0})
  await h.ready
  const starts=[]
  const remove=a.observe(e=>{if(e.owner==='qa'&&e.phase==='start')starts.push(e.key)})
  h.start({loop:true})
  // The scope and the producer each receive ready. Their bytes are shared.
  const initial=f.stats().wire
  same(initial,positions[0].stats.wire)
  const roomBytes=rows.find(r=>r.assetId==='qa-room').bytes
  const c=walk.chase.camera,copy=c.clone()
  c.position.x=257;c.updateMatrixWorld();walk.render()
  same(f.scope.update(walk.p.x,walk.p.z),false)
  same(walk.sound.assets.update(),false)
  c.copy(copy);c.updateMatrixWorld();walk.render()
  same(f.stats().wire,initial)
  await walk.audioQA.pose(...poses.P)
  await update()
  same(loaded(),['qa-east','qa-outside','qa-outside','qa-room'])
  same(f.stats().wire,initial+roomBytes)
  await walk.audioQA.pose(...poses.O)
  await update()
  same(f.events.filter(e=>e[0]==='released').map(e=>e[1]),['qa-room'])
  same(positions.map(p=>p.stats.pins),[1,3,2])
  same(f.stats().wire,initial+roomBytes)
  same(starts,['outside'])
  const edges=[-256.001,-256,-.001,0,32,32.001,128,223.999,224,255.999,256].map(x=>resolveScopes(x,128))
  same(edges.map(e=>e.current),[-2,-1,-1,0,0,0,0,0,0,0,1].map(i=>i+'_0'))
  same(edges.map(e=>e.neighbours.length),[1,1,1,1,1,0,0,0,1,1,1])
  same(resolveScopes(0,0),{current:'0_0',neighbours:['-1_0','0_-1','-1_-1']})
  // An owner crosses a scope boundary while the same exterior remains audible.
  f.scope.owners(['portable:qa']);await update()
  f.scope.owners([]);await update()
  same(starts,['outside'])
  h.dispose();remove();await wait(25);clip.dispose()
  return {edges,positions,starts,events:f.events,drained:await f.close()}
}

export async function cancellation({rows,mode}){
  const f=fixture(rows),events=[],native=OfflineAudioContext.prototype.decodeAudioData
  const owner1=f.token('shared','01'),owner2=f.token('shared','02')
  let settle,decodes=0,time=0
  const a=walk.sound.service,handles=[]
  const remove=a.observe(cue=>{
    if(cue.phase==='start'&&cue.owner==='qa-shared')events.push([time,cue.key])
  })
  const start=token=>f.bank.prepare('qa-shared',token).then(lease=>{
    const h=a.register('qa-shared',token.owner,{asset:lease.buffer,bed:true})
    handles.push(h);h.start({loop:true})
    return lease
  },()=>null)
  try{
    OfflineAudioContext.prototype.decodeAudioData=function(bytes){
      decodes++
      return new Promise((resolve,reject)=>{settle=()=>mode==='reject'?reject(Error('late decode')):resolve(native.call(this,bytes))})
    }
    const first=start(owner1),second=start(owner2)
    await until(()=>!!settle)
    time=.1
    f.bank.release('qa-shared',owner1)
    if(mode!=='survive')f.bank.release('qa-shared',owner2)
    const pending=f.stats()
    require(pending.reserved===192000&&pending.encoded>0,'Lost decode reservation')
    time=.2
    settle()
    const leases=await Promise.all([first,second])
    await f.idle()
    const completed=f.stats()
    same(events,mode==='survive'?[[.2,'02']]:[])
    same(completed.pins,mode==='survive'?1:0)
    same(decodes,1)
    same(completed.wire,rows.find(d=>d.assetId==='qa-shared').bytes)
    time=.3
    for(const h of handles)h.dispose()
    await wait(25)
    for(const lease of leases)lease?.dispose()
    return {mode,pending,completed,events,decodes,drained:await f.close()}
  }finally{remove();OfflineAudioContext.prototype.decodeAudioData=native}
}

export async function travel({rows,commit,poses}){
  const f=fixture(rows),a=walk.sound.service,events=[]
  const remove=a.observe(e=>{if(e.owner==='qa')events.push([e.phase,e.key,e.sequence])})
  const from=await f.prepare('room'),to=await f.prepare('outside')
  const loop=a.register('qa','origin',{asset:from.buffer,bed:true,send:0})
  const shot=a.register('qa','attack',{asset:from.buffer,bed:true,send:0})
  const target=a.register('qa','destination',{asset:to.buffer,bed:true,send:0})
  loop.start({loop:true})
  const t=walk.sound.engine.ctx.currentTime
  const untilTime=ms=>until(()=>walk.sound.engine.ctx.currentTime-t>=ms/1000)
  await untilTime(1000)
  shot.start({delay:.5})
  walk.sound.travel(true)
  await untilTime(2000)
  if(commit){
    loop.dispose()
    await walk.audioQA.pose(...poses.O)
    target.start({loop:true})
  }
  walk.sound.travel(false)
  await wait(35)
  const alive=a.activeCues().filter(e=>e.owner==='qa').map(e=>e.key)
  same(alive,[commit?'destination':'origin'])
  same(events.some(e=>e[1]==='attack'),false)
  for(const h of [loop,shot,target])h.dispose()
  remove();await wait(25)
  return {commit,events,alive,drained:await f.close()}
}

export async function faults(rows){
  const f=fixture(rows),native=OfflineAudioContext.prototype.decodeAudioData
  const attempts=[]
  try{
    OfflineAudioContext.prototype.decodeAudioData=function(bytes){
      attempts.push(bytes.byteLength)
      if(attempts.length<=2)return Promise.reject(Error('unsupported'))
      return native.call(this,bytes)
    }
    await f.prepare('failure').then(()=>{throw Error('Expected failure')},e=>require(/encoding/.test(e),'Decode reason'))
    const fallback=await f.prepare('fallback')
    const sizes=rows.filter(d=>d.assetId==='qa-fallback').map(r=>r.bytes).sort((a,b)=>a-b)
    same(attempts.slice(1),sizes)
    fallback.dispose()
  }finally{OfflineAudioContext.prototype.decodeAudioData=native}
  const lease=await f.prepare('withdraw'),a=walk.sound.service
  const h=a.register('qa','withdraw',{asset:lease.buffer,bed:true})
  const notices=[]
  f.bank.subscribe(n=>{
    if(n.event==='revoked'){notices.push(n.reason);h.dispose()}
  })
  h.start({loop:true})
  require(a.activeCues().some(e=>e.key==='withdraw'),'No loop')
  f.bank.withdraw('qa-withdraw','isolated withdrawal')
  const fading=f.stats()
  require(fading.pins===1&&!a.activeCues().some(e=>e.key==='withdraw'),'Withdrawal fade')
  await wait(30)
  same([f.stats().pins,notices],[0,['isolated withdrawal']])
  // Exercise the mixer's actual loader cache as well as the direct lease path.
  const grant=new AbortController()
  let calls=0
  const loader=async(_ctx,signal)=>{
    calls++
    const token=f.token('shared','grant')
    return (await f.bank.prepare('qa-shared',token,signal)).buffer
  }
  loader.grant=grant.signal
  const cached=['01','02'].map(name=>a.register('qa-cache',name,{asset:loader,bed:true}))
  await Promise.all(cached.map(h=>h.ready))
  for(const h of cached)h.start({loop:true})
  same(a.activeCues().filter(e=>e.owner==='qa-cache').length,2)
  grant.abort()
  same([calls,a.activeCues().filter(e=>e.owner==='qa-cache').length],[1,0])
  for(const h of cached){same(h.start(),false);h.dispose()}
  const z=walk.p.z
  dispatchEvent(new KeyboardEvent('keydown',{code:'KeyW',key:'w',bubbles:true}))
  for(let i=0;i<4;i++)walk.audioQA.step(1/30)
  dispatchEvent(new KeyboardEvent('keyup',{code:'KeyW',key:'w',bubbles:true}))
  require(walk.p.z!==z&&walk.sound.engine.active,'Walking unavailable')
  return {attempts,notices,fading,events:f.events,drained:await f.close()}
}

export async function render({rows,mode}){
  const f=fixture(rows),seek=mode==='recover'?432000:0
  const lease=await f.prepare('show','01',seek)
  const original=window.fetch,native=AudioBufferSourceNode.prototype.start
  const starts=[],ends=[],phrases=[],mouth=[],seeks=[],held=[]
  const frames=mode==='recover'?144000:mode==='stall'?432000:576000
  const ctx=new OfflineAudioContext(1,frames,48000)
  const expected=new Float32Array(frames)
  let seconds=seek?12:0
  const book=resolver(),text={resolve:r=>book.resolve(r,'en-CA'),describe:book.describe,read:()=>({locale:'en-CA',subtitle:1})}
  const captions=session(text,undefined,()=>seconds*1000,()=>{})
  captions.start()
  const caption=captions.service.attach('qa','show',{programme:()=>seconds,channel:'speech',
    segments:[0,1,2].map(i=>({id:'phrase-'+i,onset:i*4,end:(i+1)*4,language:'en-CA',
      original:'Synthetic phrase '+i,textKey:'subtitles-and-captions.speech.arrival'}))})
  const cue=phase=>captions.receive({owner:'qa',key:'show',sequence:1,phase,time:phase==='start'?0:seconds,
    bus:'speech',active:phase==='start',gain:phase==='start'?1:0})
  try{
    if(mode==='stall')window.fetch=(url,opts)=>{
      if(!String(url).includes('qa-show-2'))return original(url,opts)
      held.push(url)
      return new Promise((_done,reject)=>opts.signal.addEventListener('abort',()=>reject(opts.signal.reason),{once:true}))
    }
    AudioBufferSourceNode.prototype.start=function(time,offset){
      if(this.context===ctx){
        const frame=Math.round(time*48000),skip=Math.round(offset*48000)
        starts.push({frame,skip,length:this.buffer.length-skip})
        expected.set(this.buffer.getChannelData(0).subarray(skip),frame)
      }
      return native.call(this,time,offset)
    }
    const source=await programme(lease,{onEnd:(reason,frame)=>ends.push({reason,frame})})
    const output=source.instrument(ctx,ctx.destination,0,seek/48000)
    const suspend=seek?null:ctx.suspend(4.01)
    const rendering=ctx.startRendering()
    if(suspend){
      await suspend
      await until(()=>mode==='stall'?held.length:starts.length===3)
      await ctx.resume()
    }
    const actual=(await rendering).getChannelData(0)
    await until(()=>ends.length)
    await output.ended
    const error=actual.reduce((n,v,i)=>Math.max(n,Math.abs(v-expected[i])),0)
    require(error<=.00001,'Render differs '+error)
    const boundary=mode==='stall'?384000:576000
    same(ends,[{reason:mode==='stall'?'underrun':'complete',frame:boundary}])
    same(starts.map(s=>s.frame),seek?[0]:mode==='stall'?[0,192000]:[0,192000,384000])
    same(starts[0].skip,seek?48000:0)
    if(mode==='stall')require(actual.subarray(384000).every(v=>v===0),'Late output')
    // Isolated producer clock: poll both sides of every half-open boundary,
    // only while a scheduled span owns the sample. No real speech or mouth.
    cue('start')
    if(seek){
      seconds=seek/48000
      require(caption.seek(1,1)&&!caption.seek(1,1),'Seek revision')
      seeks.push({sample:seek,revision:1})
    }
    let previous
    for(const i of [0,191999,192000,383999,384000,431999,432000,575999,576000]){
      if(i<seek)continue
      seconds=i/48000
      if(i===boundary)cue('end')
      captions.tick()
      const line=caption.current(1)
      if(line&&previous!==line.occurrence)phrases.push([line.id,i])
      if(line)mouth.push(i)
      previous=line?.occurrence
    }
    caption.dispose();captions.stop()
    same(phrases.map(p=>p[1]),seek?[432000]:mode==='stall'?[0,192000]:[0,192000,384000])
    require(mouth.every(frame=>frame<boundary),'Mouth overrun')
    if(mode==='complete'){
      const data=new Uint8Array(actual.buffer)
      for(let i=0;i<data.length;i+=16384)await window.qaChunkPCM(btoa(String.fromCharCode(...data.subarray(i,i+16384))))
    }
    output.stop();lease.dispose()
    return {mode,starts,ends,phrases,mouth,seeks,held,error,events:f.events,drained:await f.close()}
  }finally{window.fetch=original;AudioBufferSourceNode.prototype.start=native}
}

export async function pressure({rows,pool}){
  const f=fixture(rows)
  const a=walk.sound.service,before=a.stats().handles
  const leases=await Promise.all(Array.from({length:8},(_,i)=>f.prepare(pool+'-'+i,'0'+i)))
  const instruments=await Promise.all(leases.map(l=>programme(l)))
  const voices=instruments.map((asset,i)=>a.register('qa-stream','0'+i,{asset,bed:true,send:0,bus:pool==='voice'?'speech':'music'}))
  for(const voice of voices){await voice.ready;voice.start()}
  const active=a.activeCues().filter(e=>e.owner==='qa-stream').length
  same(active,8)
  const sixteen=f.stats()
  const extras=await Promise.all([16,17,18,19].map(i=>f.prepare(pool+'-'+i,String(i))))
  const twenty=f.stats()
  same(twenty[pool],pool==='voice'?15360000:30720000)
  same(twenty.pins,20)
  const refused=await f.prepare(pool+'-20','20').then(()=>'',e=>e.code)
  same(refused,'budget')
  same(f.stats().wire,twenty.wire)
  extras[0].dispose()
  await f.prepare(pool+'-20','21')
  const afterRetry=f.stats()
  same(afterRetry[pool],twenty[pool])
  require(afterRetry.maxFetch<=4&&afterRetry.maxDecode<=2&&afterRetry.maxEncoded<=6000000,'Concurrency')
  for(const voice of voices)voice.dispose()
  await wait(30)
  same(a.stats().handles,before)
  return {pool,active,sixteen,twenty,refused,afterRetry,drained:await f.close()}
}

export async function contracts({rows,examples}){
  const a=walk.sound.service,before=a.stats().handles,results=[]
  const clips=examples.map(({owner,tags,scope},i)=>{
    const voice=tags.includes('voice')
    const base=rows.find(d=>d.assetId===(voice?'qa-voice-16':'qa-shared'))
    return {...base,assetId:'qa-contract-'+i,owner,conditions:tags,areas:[scope],sources:['qa-sine'],
      set:tags.includes('incidental')?'qa-incidental':'single',caption:voice?'speech':'excluded: synthetic contract'}
  })
  const f=fixture(clips)
  for(const [i,{owner,tags,scope}] of examples.entries()){
    const d=clips[i],operations=[]
    const lease=await f.prepare('contract-'+i,owner)
    require(lease.buffer&&lease.frames===d.trimmed&&lease.lufs===d.lufs,'Metadata '+owner)
    let remove
    if(tags.includes('levels')){
      const old=a.levels()
      a.setBus('effects',.5);same(a.levels().buses.effects.user,.5);a.setBus('effects',old.buses.effects.user)
      operations.push('level')
    }
    if(tags.includes('credits')){
      const credits=walk.sound.assets.credits()
      same(new Set(credits.map(c=>c.path).filter(p=>p.startsWith('assets/sound/'))).size,5)
      operations.push('six linked rows across five core paths')
    }
    for(const family of ['beds','footsteps'])if(tags.includes(family)){
      remove=a.replace(family);operations.push('replace '+family)
    }
    if(!tags.includes('credits')&&!tags.includes('levels')){
      const accepted=[]
      const off=a.observe(e=>{if(e.phase==='start'&&e.owner===owner)accepted.push(e.key)})
      const point={...a.pose.ear}
      const bed=tags.includes('bed')||tags.includes('stems')
      const clip=key=>a.register(owner,key,{asset:lease.buffer,point:bed?undefined:point,bed,
        bus:tags.includes('voice')?'speech':tags.includes('stems')?'music':tags.includes('ui')?'interface':'effects',send:0})
      const keys=tags.includes('stems')?['mix-a','mix-b']:tags.includes('start')?['start','loop','stop']:
        tags.includes('incidental')?['bed','incidental']:tags.includes('scrape')?['contact','roll','scrape']:['cue']
      for(const key of keys){
        const h=clip(key)
        await h.ready
        h.start({loop:tags.includes('loop')||key==='bed',programme:()=>0})
        if(tags.includes('moving')||key==='roll')require(h.move({...point,x:point.x+1}),'Moving emitter')
        h.setGain(.5);h.stop();h.dispose()
      }
      same(accepted,keys);off()
      operations.push(...accepted)
    }
    remove?.()
    await wait(24);lease.dispose()
    results.push({owner,scope,tags,operations,asset:d.assetId,source:d.sources[0],caption:d.caption})
  }
  same(a.stats().handles,before)
  return {results,installed:examples.filter(e=>e.installed).map(e=>e.owner),fixtures:results.length,drained:await f.close()}
}

export async function bellRepetitions(){
  const a=walk.sound.service,e=walk.sound.engine,rows=[]
  const at={...a.pose.ear,x:a.pose.ear.x+4}
  for(let pass=0;pass<3;pass++){
    const events=[]
    const off=a.observe(cue=>{if(cue.kind==='bell')events.push([cue.phase,cue.time])})
    const stop=e.ring(at)
    const started=events[0]?.[1]
    require(Number.isFinite(started),'Missing bell start')
    await until(()=>e.ctx.currentTime-started>=.1)
    const requested=e.ctx.currentTime
    stop()
    const ended=events.at(-1)
    off()
    require(ended[0]==='end','Missing bell end')
    rows.push({start:started,requested,ended:ended[1],elapsed:ended[1]-started,afterRequest:ended[1]-requested})
    await wait(30)
  }
  return rows
}
