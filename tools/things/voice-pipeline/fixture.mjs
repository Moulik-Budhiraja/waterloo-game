// Loaded only by the private replay build. No fixture authorizations in the
// game, no migration exception and no change to the reviewed sound catalogue.
import {inject as captionFixture} from '../subtitles-and-captions/fixture.mjs'
import {install} from '../../../src/things/voice-pipeline/thing.ts'
import {rights} from '../../../src/things/voice-pipeline/library.ts'
import {casting,table} from '../../../src/things/voice-pipeline/cast.ts'
import {ScopeIndex} from '../../../src/things/sound-asset-pipeline/scopes.ts'
import {CoreLoads} from '../../../src/things/sound-asset-pipeline/core.ts'
import {programme} from '../../../src/things/sound-asset-pipeline/programme.ts'
import {Transport} from '../../../src/things/voice-pipeline/transport.ts'
import {measure} from './measure.mjs'
import {streams} from './streams.mjs'
import {ramp} from '../../../src/things/audio-system/graph.ts'

function assetsFor(ctx,pack){
  const loads=new CoreLoads()
  const {takes,deliveries,credits}=pack
  const find=(id,revision)=>deliveries.filter(d=>d.assetId===id&&d.revision===revision)
  function check(id,revision){
    const t=takes.find(t=>t.asset===id&&t.revision===revision)
    if(!t||!id.startsWith('qa-nora-')||t.rights.release!=='ww-formants-rehearsal-1'||!find(id,revision).length)
      throw Error('Unknown rehearsal')
    rights(t,Date.now(),true)
    ctx.signal.throwIfAborted()
  }
  // Production Leases only accepts reviewed deliveries (tested in pack).
  // Do not change a rehearsal's status to satisfy that check. Instead bound
  // these private reference buffers separately and use the same decoder.
  const index=new ScopeIndex([],deliveries)
  let voice=0,maxVoice=0,pins=0,jobs=0,leases=0
  let fault,waiting=[]
  // A quiet, unvoiced test pulse. Only the loopback fixture can resolve it.
  const breath={assetId:'qa-air',owner:'player-voice-efforts',set:'breath.creator',revision:1,path:'private-air',
    status:'reference',category:'effects',bus:'effects',channels:1,rate:48000,chunk:[0,24000],lufs:-24}
  const api={
    fault(value){fault=value},
    waiting:()=>waiting.length,
    resume(){
      for(const [i,item] of waiting.entries())if(i%2)item.reject(Error('late error'))
      else item.resolve()
      waiting=[]
    },
    lookup:(id,revision)=>id===breath.assetId?{available:true,credits:[{...breath,creator:'test',licence:'private'}],
      deliveries:[breath]}:{available:true,credits,deliveries:find(id,revision)},
    loader(id,revision){
      if(id!==breath.assetId||revision!==1)throw Error('Unknown test effect')
      return async audio=>{
        const buffer=audio.createBuffer(1,24000,48000)
        buffer.getChannelData(0).fill(.001,0,1200)
        return buffer
      }
    },
    verifyRights(id,revision){
      if(id===breath.assetId&&revision===1)return {approved:true,reason:'test pulse only'}
      try{check(id,revision);return {approved:true,reason:'original rehearsal only'}}
      catch{return {approved:false,reason:'not a rehearsal'}}
    },
    subscribe:()=>()=>{},
    async prepare(id,area,signal){
      const {revision}=area
      check(id,revision)
      if(id.startsWith('qa-nora-hello-')){
        if(fault==='held'){
          const pending=Promise.withResolvers()
          waiting.push(pending)
          await pending.promise
        }
        if(fault==='404'){
          const absent={...find(id,revision)[0],path:'assets/things/voice-pipeline/absent.mp3'}
          await loads.load(absent,signal,()=>check(id,revision),
            {tier:2,priority:30,owner:area.owner,asset:id,chunk:0})
          throw Error('Unexpected rehearsal file')
        }
        if(fault==='decode')await new OfflineAudioContext(1,1,48000).decodeAudioData(new ArrayBuffer(17))
      }
      signal.throwIfAborted()
      const track=index.tracks.get(id+'@'+revision)
      const parts=new Set()
      let disposed=false
      const validate=()=>{
        if(disposed)throw Error('Released')
        signal.throwIfAborted()
        check(id,revision)
      }
      async function chunk(i){
        validate()
        const d=track[i][0]
        if(d.status!=='reference'||!d.areas.includes(area.scope)||parts.size>=2||
          d.timing.digest!==area.timing.digest||d.timing.frames!==area.timing.frames)
          throw Error('Wrong reference timing')
        const bytes=d.trimmed*4
        if(voice+bytes>16000000)throw Error('Voice budget')
        voice+=bytes;jobs++
        maxVoice=Math.max(maxVoice,voice)
        try{
          const buffer=await loads.load(d,signal,validate,{tier:2,priority:30,owner:area.owner,asset:id,chunk:i})
          validate()
          const release=()=>{if(parts.delete(release)){pins--;voice-=bytes}}
          parts.add(release);pins++
          return {buffer,first:d.chunk[0],index:i,release}
        }catch(e){voice-=bytes;throw e}
        finally{jobs--}
      }
      const dispose=()=>{
        if(disposed)return
        signal.removeEventListener('abort',dispose)
        disposed=true;leases--
        for(const release of parts)release()
      }
      leases++
      signal.addEventListener('abort',dispose,{once:true})
      try{
        return {assetId:id,revision,frames:area.timing.frames,count:track.length,
          first:await chunk(0),chunk,check:validate,dispose}
      }catch(e){dispose();throw e}
    },
    stats:()=>({leases,pins,jobs,voice,maxVoice,...loads.stats()})
  }
  return api
}
export async function dry(take,assets){
  const n=take.score.frames,ctx=new OfflineAudioContext(1,n,48000)
  const lease=await assets.prepare(take.asset,{owner:'voice-pipeline',scope:'portable:lester',generation:1,revision:1,timing:{digest:take.timing,frames:n}},new AbortController().signal)
  const stream=new Transport(lease,take.score)
  await stream.prime(0)
  const source=stream.connect(ctx,ctx.destination,'direct',0,0,false)
  const pcm=(await ctx.startRendering()).getChannelData(0)
  await source.ended
  stream.dispose()
  return pcm
}
async function transfer(stop){
  const ctx=new OfflineAudioContext(1,96000,48000),signal=ctx.createBuffer(1,96000,48000)
  signal.getChannelData(0).fill(.125,4800,48000)
  const chunk={buffer:signal,first:0,index:0,release(){}}
  const {instrument}=await programme({check(){},first:chunk,count:1})
  const input=ctx.createGain(),gain=ramp(input.gain)
  input.connect(ctx.destination)
  gain(1,0)
  const source=instrument(ctx,input,0,0)
  if(stop)gain(0,.505)
  const pcm=(await ctx.startRendering()).getChannelData(0)
  await source.ended
  return pcm
}
function base64(pcm){
  const bytes=new Uint8Array(pcm.buffer)
  let s=''
  for(let i=0;i<bytes.length;i+=16384)s+=String.fromCharCode(...bytes.subarray(i,i+16384))
  return btoa(s)
}
export function inject(items){
  const entries=captionFixture(items)
  if(!['localhost','127.0.0.1'].includes(location.hostname)||!new URLSearchParams(location.search).has('qa')||
    !window.voiceRehearsal)return entries
  return entries.map(item=>item.id!=='voice-pipeline'?item:{...item,setup(ctx){
    const pack=window.voiceRehearsal
    const assets=assetsFor(ctx,pack)
    const roles=window.reverseCast?[...table].reverse():table
    const instance=install(ctx,{assets,takes:pack.takes,roles})
    window.rehearsal={
      streams:()=>streams(pack.takes[0]),
      pins(){
        const id='p0003',residents=ctx.get('resident-model'),saved={table:1,pins:[[id,'B']]}
        const read=rows=>casting(residents,saved,()=>{},rows).cast(id)
        return [read(roles),read(roles.filter(r=>r.key!=='B'))]
      },
      stats:assets.stats,fault:assets.fault,waiting:assets.waiting,resume:assets.resume,
      async measure(...args){return base64(await measure(...args))},
      async dry(i){return base64(await dry(pack.takes[i],assets))},
      async transfer(stop){return base64(await transfer(stop))}
    }
    ctx.onCleanup(()=>{delete window.rehearsal})
    return instance
  }})
}
