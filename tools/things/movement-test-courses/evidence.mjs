import {createReadStream,readFileSync} from 'node:fs'
import {createInterface} from 'node:readline'
import {join,dirname} from 'node:path'
import {createCanvas,loadImage} from '@napi-rs/canvas'
import {difference} from '../capture-harness/compare.mjs'
import {adapter,sha} from './cases.mjs'

const lighting='ambient-light-and-occlusion'
export const json=path=>JSON.parse(readFileSync(path,'utf8'))

// Keep the unmodified harness report, including every differing row. The
// ambient adapter currently emits host performance.now() and worker durations
// inside observations. Separate only these wall-clock readings, never stage
// readiness, generation, failures, state, transforms or a single pixel.
function normalized(row){
  const ambient=row.observations[lighting]
  if(!ambient)return row
  const {started,cost,stages,...state}=ambient
  if(!Number.isFinite(started)||!Number.isFinite(cost)||!stages||
    !Object.values(stages).every(Number.isFinite))throw Error('Invalid lighting timing data')
  row.observations[lighting]=state
  return row
}

export async function inspect(manifest,{views=false}={}){
  const root=dirname(manifest),m=json(manifest)
  const rows=[],digests=[],motion=[]
  const file=createReadStream(join(root,'trace.jsonl'))
  const lines=createInterface({input:file,crlfDelay:Infinity})
  const ctx=views?createCanvas(640,400).getContext('2d'):null
  let first=null
  const fail=(tick,event,expected,actual)=>{first??={step:2*tick,event,expected,actual,unit:'view'}}
  for await(const line of lines){
    const row=normalized(JSON.parse(line))
    const {tick,player,held,inputs,actorDigest,environment,observations,cameras}=row
    const ambient=observations[lighting]
    if(!ambient||ambient.pending||ambient.failure||!ambient.generation)fail(tick,'ambient','ready',ambient)
    const weather=observations['environment-state']?.current,wind=observations['wind-field']?.mean
    const rain=m.case.sky==='Rain',epoch=Date.parse(m.case.when)
    if(wind?.length!==2||!wind.every(x=>x===0)||weather?.instant!==epoch||
      observations['game-clock']?.instant!==epoch||weather.sky!==m.case.sky||
      weather.precipitation!==(rain?'rain':'none')||!(rain?weather.rateMmH>0:weather.rateMmH===0))
      fail(tick,'conditions',{epoch,sky:m.case.sky,wind:[0,0]},{weather,wind})
    digests.push(sha(JSON.stringify(row)))
    // A draw may change a renderer counter in the discovery pass.
    const state={tick,player,held,inputs,actorDigest,environment,observations:{[adapter]:observations[adapter]}}
    motion.push(sha(JSON.stringify(state)))
    rows.push({...state,cameras})
    if(views&&m.case.stills.includes(tick))for(const id of ['player','wide']){
      const sample=cameras[id]?.sample,path=id+'/'+tick+'.png'
      if(!sample||sample.draws!==1||!sample.rgba||!sample.calls||!sample.triangles||sample.path!==path){
        fail(tick,id,'one complete sample',sample??null);continue
      }
      const image=await loadImage(readFileSync(join(root,path)))
      if(image.width!==640||image.height!==400)fail(tick,id,'640x400',[image.width,image.height])
      ctx.drawImage(image,0,0)
      const pixels=ctx.getImageData(0,0,640,400).data
      if(sha(pixels)!==sample.rgba||!pixels.some((x,i)=>i%4!==3&&x!==pixels[i%4]))
        fail(tick,id,'nonblank matching readback',path)
    }
  }
  return {m,rows,digests,motion,first}
}

export function match(discovery,record,replay,comparison){
  const motion=discovery.motion.findIndex((v,i)=>v!==record.motion[i])
  const replayMotion=record.motion.findIndex((v,i)=>v!==replay.motion[i])
  const normalized=record.digests.findIndex((v,i)=>v!==replay.digests[i])
  const start=difference(record.m.start,replay.m.start,'start')??
    difference(record.m.initial,replay.m.initial,'initial')??difference(record.m.case,replay.m.case,'case')
  const ok=comparison.kind==='same'&&comparison.differentSamples===0&&!start&&
    [discovery,replay].every(r=>r.m.build===record.m.build&&r.m.assets===record.m.assets&&
      !difference(r.m.profile,record.m.profile,'profile'))&&
    motion===-1&&replayMotion===-1&&normalized===-1&&discovery.motion.length===record.motion.length&&
    record.digests.length===replay.digests.length
  return {ok,discoveryDifference:motion,replayMotionDifference:replayMotion,normalizedDifference:normalized,start:start??null,
    rawExit:comparison.exact?0:2,raw:comparison,
    hostTimings:lighting+'.{started,cost,stages} remain in raw traces'}
}
