// Private controlled-clock fixture. Synthetic pulses measure scheduling and
// retention only. No generated delivery here can pass the production importer.
import {Voices} from '../../../src/things/voice-pipeline/index.ts'
import {AudioService} from '../../../src/things/audio-system/index.ts'
import {session} from '../../../src/things/subtitles-and-captions/session.ts'
import {resolver} from '../../../src/things/localized-text-system/index.ts'
import {chunkFrames} from '../../../src/things/sound-asset-pipeline/index.ts'
const check=(ok,message)=>{if(!ok)throw Error('Streams: '+message)}
async function hash(value){
  const bytes=await crypto.subtle.digest('SHA-256',value)
  return Array.from(new Uint8Array(bytes),n=>n.toString(16).padStart(2,'0')).join('')
}

async function run(reference,bench){
  const count=bench?8:10,parts=bench?5:3,frames=parts*chunkFrames
  const control=new AbortController(),signal=control.signal,assets=new Map(),bodies=new Map()
  const pins=new Set(),pool=[],nodes=new Set(),admitted=[],finished=[]
  let peak=0,jobs=0,now=0
  const param=()=>({setValueAtTime(){},cancelScheduledValues(){},linearRampToValueAtTime(){}})
  const node=()=>({gain:param(),pan:param(),Q:param(),frequency:param(),connect(v){return v},disconnect(){}})
  const ctx={get currentTime(){return now},sampleRate:48000,createGain:node,createBiquadFilter:node,
    createConvolver:node,createWaveShaper:node,createStereoPanner:node,createBuffer:()=>({getChannelData:()=>({set(){}})}),
    createBufferSource(){
      return {...node(),start(time,offset){this.end=time+this.buffer.length/48000-offset;nodes.add(this)},
        stop(){nodes.delete(this)}}
    }}
  const audio=new AudioService(()=>()=>{})
  audio.attach(ctx,node());audio.gate(true)
  const book=resolver(),cc=session({resolve:r=>book.resolve(r,'en-CA'),describe:book.describe,read:()=>({locale:'en-CA'})},
    undefined,()=>now*1000,()=>{})
  cc.start()
  audio.observe(c=>cc.receive(c,c.interrupted))
  const ids=Array.from({length:count},(_,i)=>String(i+1).padStart(2,'0'))
  const line=reference.line,original=reference.original
  const phrases=Array.from({length:parts},(_,i)=>({start:i*chunkFrames,end:(i+1)*chunkFrames,
    id:'part-'+i,language:i%2?'fr':'en',line,original:i%2?'Salut, ça fait plaisir de te voir.':original}))
  const score={revision:1,method:'WW timing pulses only',frames,language:'en',map:{a:'open',m:'closed'},phrases,
    words:phrases.map(({start,end,original})=>({start,end,word:original.replace(/\s/g,'')})),
    phones:Array.from({length:frames/4800},(_,i)=>({start:i*4800,end:(i+1)*4800,phone:i%2?'a':'m'}))}
  const timing=await hash(new TextEncoder().encode(JSON.stringify(score)))
  // Reuse the same twenty storage slots after explicit release. No decoder,
  // rendering or payload hashing is included in the pose benchmark.
  const pulse=new Float32Array(chunkFrames)
  for(const id of ids){
    const digests=[]
    for(let i=0;i<parts;i++){
      pulse[0]=(+id*10+i)/512
      digests.push(await hash(pulse))
    }
    const persona='signal-'+id
    assets.set(id,{...reference,persona,asset:id,score,timing,digests,single:true,original:phrases.map(p=>p.original).join(' '),
      rights:{...reference.rights,languages:{fr:'local'},review:{accent:'unverified',timing:'unverified',words:'unverified'}}})
  }
  const provider={
    subscribe:()=>()=>{},verifyRights:()=>({approved:true}),
    lookup(id){
      const t=assets.get(id)
      const deliveries=t.digests.map((digest,i)=>({digest,assetId:id,path:id+'-'+i,revision:1,owner:'voice-pipeline',
        take:t.take,bus:'speech',category:'speech',channels:1,rate:48000,lufs:-20,dbtp:-5,timing:{digest:timing,frames},areas:['portable:test']}))
      return {available:true,deliveries,credits:deliveries.map(d=>({...d,creator:'test',licence:'private'}))}
    },
    async prepare(id,area,abort){
      const owned=new Set()
      const chunk=async(index,cancel)=>{
        abort.throwIfAborted()
        if(!bench&&id==='01'&&index===2){
          jobs++
          return new Promise((_,reject)=>cancel.addEventListener('abort',()=>{jobs--;reject(Error('withheld'))},{once:true}))
        }
        check(owned.size<2,'lookahead exceeded')
        const bytes=(pins.size+1)*chunkFrames*4
        check(bytes<=16000000,'budget exceeded')
        peak=Math.max(peak,bytes)
        const data=pool.pop()??new Float32Array(chunkFrames)
        data[0]=(+id*10+index)/512
        const part={index,first:index*chunkFrames,buffer:{length:chunkFrames,getChannelData:()=>data},
          release(){if(owned.delete(part)){pool.push(data);pins.delete(part)}}}
        owned.add(part);pins.add(part)
        return part
      }
      return {first:await chunk(0),chunk,count:parts,check:()=>abort.throwIfAborted(),dispose(){for(const p of owned)p.release()}}
    }
  }
  const roles=ids.map(id=>({key:assets.get(id).persona,band:'adult',style:reference.style,languages:{en:'local',fr:'local'}}))
  const residents={get:id=>({id,age:28,personality:{resolve:.25,interest:.75},languages:['en','fr'],conditions:[]}),
    forBody:body=>bodies.get(body),fact:id=>({voiceKey:assets.get(id).persona}),subscribe:()=>()=>{},known(){}}
  const voices=new Voices({audio,captions:cc.service,assets:provider,takes:[...assets.values()],reference:true,
    roles,residents,signal,enabled:()=>true,checkpoint(){}})
  voices.subscribe(n=>{
    if(n.event==='started')admitted.push(n.speaker)
    if(n.event==='ended')finished.push([n.speaker,n.reason,n.sample,n.missingChunk])
  })
  const requests=ids.map(id=>{
    const body={}
    bodies.set(body,id)
    return {serial:1,producer:id,speaker:id,body,valid:()=>true,priority:id==='10'?40:0,occurrence:id,
      exchange:'room',point:()=>({x:1,y:0,z:0}),line,original:assets.get(id).original,language:'en',addressee:'other'}
  })
  const flush=async()=>{
    for(const source of nodes)if(source.end<=now){
      nodes.delete(source);source.onended?.()
    }
    for(let i=0;i<6;i++)await Promise.resolve()
  }
  try{
    for(const request of requests)check(await voices.prepare(request)==='ready','window')
    check(pins.size===2*count,'first two chunks')
    const tokens=requests.slice(0,bench?8:9).map(r=>voices.speak(r))
    check(admitted.join()===ids.slice(0,8).join(),'admissions '+admitted)
    if(bench){
      let visits=0
      const start=performance.now()
      for(let i=1;i<=1000;i++){
        now=i/60
        if(i%240===0)await flush()
        // As in the host, movement is batched. Measure the voice observer,
        // cursor and pose work, excluding the spatial graph's mix and draw.
        audio.batching=true
        voices.update()
        audio.batching=false
        for(const t of tokens){
          const m=voices.mouth(t)
          if(m&&m.sample===i*800&&m.weights.rest!==1)visits++
        }
      }
      const elapsed=performance.now()-start
      check(visits===8000,'moving mouths '+visits)
      return {elapsed,visits,peak}
    }
    check(tokens[8].reason==='capacity','09 did not lose')
    const previous=cc.service.read().active
    check(previous.length===8,'opening captions')
    now=.1
    const replacement=voices.speak(requests[9])
    check(replacement.state==='started'&&tokens[7].reason==='displaced','08 displacement')
    const active=cc.service.read().active
    check(active.length===8&&previous.filter(e=>!active.some(x=>x.token===e.token)).length===1,'reading hold')
    const fading=pins.size
    now=.12;audio.refresh()
    check(pins.size===18&&audio.activeCues().length===8,'ramp cleanup '+pins.size)
    now=4;await flush();cc.tick();voices.update()
    check(jobs===1,'third chunk was not withheld')
    now=8;cc.tick()
    check(!cc.service.read().active.some(e=>e.token===previous[0].token),'stale caption')
    await flush();voices.update()
    check(tokens[0].reason==='underrun'&&finished.some(([id,why,pos,i])=>id==='01'&&why==='underrun'&&pos===384000&&i===2),
      'underrun '+JSON.stringify(finished))
    const result={admitted:[...admitted],ended:[...finished],peak,fading,after:audio.activeCues().length}
    check(result.after===7,'collateral cancellation')
    return result
  }finally{
    voices.stop();control.abort();audio.dispose();cc.stop()
    await flush()
    const remaining=pins.size+jobs+nodes.size+voices.coverage().registrations+audio.stats().handles
    check(!remaining,'leaked '+remaining)
  }
}

export async function streams(reference){
  const pressure=await run(reference,false)
  const samples=[]
  for(let i=0;i<6;i++){
    const result=await run(reference,true)
    if(i)samples.push(result)
  }
  return {pressure,samples,median:samples.map(s=>s.elapsed).sort((a,b)=>a-b)[2]}
}
