import {sha} from './rights.mjs'
import {measure,passes,levels} from './meter.mjs'
import {validateFrames} from '../../../src/things/sound-asset-pipeline/core.ts'

export const rate=48000
export function trim(pcm,profile){
  validateFrames(profile,pcm[0]?.length,pcm.length,rate)
  if(pcm.some(c=>c.length!==profile.decoded))throw Error('Channel duration mismatch')
  return pcm.map(c=>c.slice(...profile.trim))
}
export function cut(pcm,start,end,{attack=0,release=false}={}){
  const result=trim(pcm,{channels:pcm.length,decoded:pcm[0].length,trim:[start,end],trimmed:end-start})
  if(!Number.isSafeInteger(attack)||attack<0||attack>=end-start)throw Error('Lost attack')
  if(release){
    const tail=Math.min(240,end-start-attack-1)
    if(!tail)throw Error('No release after attack')
    for(const c of result)for(let i=0;i<tail;i++)c[c.length-tail+i]*=(tail-i-1)/Math.max(1,tail-1)
  }
  return result
}
export function overlap(pcm,f=2400){
  const n=pcm[0].length
  if(!Number.isSafeInteger(f)||f<2||n<2*f||pcm.some(c=>c.length!==n))throw Error('Insufficient overlap')
  return pcm.map(c=>{
    const output=c.slice(f)
    for(let i=0;i<f;i++){
      const w=i/(f-1)
      output[n-2*f+i]=c[n-f+i]*(1-w)+c[i]*w
    }
    return output
  })
}

// Edge positions refer to the first sample on the right of a splice.
export function seams(pcm,edges=[0]){
  const tested=new Set(edges)
  return pcm.map(c=>{
    if(!c.length||edges.some(i=>!Number.isSafeInteger(i)||i<0||i>=c.length))throw Error('Bad seam position')
    const interior=new Float64Array(c.length-tested.size)
    const delta=i=>Math.abs(c[i]-c.at(i-1))
    for(let i=0,j=0;i<c.length;i++)if(!tested.has(i))interior[j++]=delta(i)
    const limit=Math.max(.001,interior.sort()[Math.ceil(interior.length*.999)-1]??0)
    const jumps=edges.map(delta)
    return {limit,jumps,pass:jumps.every(v=>v<=limit)}
  })
}

export function dry(pcm,channels){
  if(channels!==pcm.length)throw Error('Wrong channel count')
  if(pcm.some(c=>c.some(v=>Math.abs(v)>=1)))throw Error('Clipped take')
  if(channels===2)measure([pcm[0].map((x,i)=>(x+pcm[1][i])/2)])
  return measure(pcm)
}
export const gain=(pcm,db)=>pcm.map(c=>c.map(x=>x*10**(db/20)))
export function master(pcm,bus,channels){
  const centred=pcm.map(c=>{
    const dc=c.reduce((sum,v)=>sum+v,0)/c.length
    return c.map(v=>v-dc)
  })
  dry(pcm,channels)
  const {correction}=levels(bus,[{id:'mix',pcm:centred}])
  const output=gain(centred,correction),meter=dry(output,channels)
  if(!passes(bus,meter))throw Error('Re-edit dynamics before encoding')
  return {pcm:output,correction,meter}
}

// A performance identifies the original take before pitch, gain, edits or
// codecs. Provenance is mandatory even for different-looking waveforms.
export function validateSet(bus,events){
  if(events.length<4||events.length>8)throw Error('Expected 4–8 performances')
  const ids=new Set(),spans=new Set(),performances=new Set(),waveforms=new Set()
  for(const e of events){
    const {id,performance,source,range,pcm}=e
    const span=JSON.stringify([source,range])
    if(!id||!/^[!-~]+$/.test(id)||!performance||!source||e.alias||range?.length!==2||
      !range.every(Number.isSafeInteger)||range[0]<0||range[1]<=range[0]||
      ids.has(id)||performances.has(performance)||spans.has(span))throw Error('Duplicate or invalid performance '+id)
    ids.add(id);spans.add(span);performances.add(performance)
    let scale=0
    for(const c of pcm)for(const v of c)scale=Math.max(scale,Math.abs(v))
    const shape=sha(Buffer.concat(pcm.map(c=>Buffer.from(Int16Array.from(c,v=>Math.round(v*32767/scale)).buffer))))
    if(waveforms.has(shape))throw Error('Duplicate PCM '+id)
    waveforms.add(shape)
  }
  const result=levels(bus,events)
  if(!result.pass)throw Error('Variation level or peak')
  return result
}

export function listening(review,digest){
  return review?.digest===digest&&!!review.reviewer?.trim()&&/^\d{4}-\d{2}-\d{2}$/.test(review.date)&&
    review.speed===1&&review.solo==='pass'&&review.neighbour==='pass'
}
