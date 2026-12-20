import {listening} from './master.mjs'
import {passes} from './meter.mjs'
import {requireField as check,digest,positive} from './rights.mjs'

// The signed-off source graph and exact measured outputs travel together.
// Reports are restricted evidence, never part of the public credits.
export function verifyMastering(d){
  const k=d.assetId,r=d.mastering
  check(k,'delivery level',passes(d.category,d))
  check(k,'encoded bytes',d.bytes<=1000000&&d.rate===48000)
  check(k,'mastering linkage',r&&r.recipe?.digest===d.digest&&r.recipe.master===d.master&&
    r.recipe.bytes===d.bytes&&r.recipe.channels===d.channels&&d.path.endsWith('.'+r.recipe.format))
  const opus=r.recipe.format==='ogg'
  check(k,'bit rate',r.recipe.kbps===(opus?(d.channels===1?64:112):(d.channels===1?96:160)))
  check(k,'encoder padding',r.physical?.rate===48000&&[r.physical.lead,r.physical.tail].every(n=>Number.isSafeInteger(n)&&n>=0))
  check(k,'master level',r.meter&&passes(d.category,r.meter))
  check(k,'decoder trim',r.profile?.decoded===d.decoded&&r.profile.trimmed===d.trimmed&&
    r.profile.channels===d.channels&&r.profile.trim?.[0]===d.trim[0]&&r.profile.trim?.[1]===d.trim[1])
  for(const name of ['ffmpeg','chrome']){
    const result=r[name]
    check(k,name+' level',result?.meter&&passes(d.category,result.meter))
    check(k,name+' markers',result.markers?.length===d.channels&&
      result.markers.every(pair=>pair.length===2&&pair.every(v=>Number.isFinite(v)&&v>.98&&v<=1.000001)))
    if(d.loop)check(k,name+' seams',Number.isFinite(result.joinPeak)&&result.joinPeak<=-2&&result.joins?.length===d.channels&&
      result.joins.every(v=>v.pass&&v.jumps?.length&&v.jumps.every(x=>Number.isFinite(x)&&x>=0&&x<=v.limit)))
  }
  check(k,'reported delivery meter',r.chrome.meter.lufs===d.lufs&&r.chrome.meter.dbtp===d.dbtp)
  if(d.loop){
    check(k,'whole loop',d.loop[0]===0&&d.loop[1]===d.trimmed)
    check(k,'eight-cycle comparison',r.renders?.length===d.channels&&r.renders.every(v=>
      v.joins===7&&v.exact?.frames===8*d.trimmed&&v.exact.error>=0&&v.exact.error<=.00001&&
      Math.abs(v.other?.frames-8*d.trimmed*44100/48000)<=1&&v.other.error>=0&&v.other.error<=.001&&
      v.other.offsets?.length===14&&v.other.offsets.every(x=>x===0)))
    check(k,'dated listening review',listening(r.listening,d.digest))
  }
}

// Independent encodes of one take count once. Reject edited copies in another
// slot even if their delivery bytes differ. All groups are revision scoped.
export function verifyGroups(deliveries){
  const groups=new Map()
  for(const d of deliveries){
    if(d.status!=='reviewed'||d.set==='single'||d.loop)continue
    const key=JSON.stringify([d.owner,d.set,d.revision])
    if(!groups.has(key))groups.set(key,new Map())
    const group=groups.get(key),r=d.mastering
    const identity=JSON.stringify([r.performance,r.pcm,d.spans])
    check(d.assetId,'performance ID and PCM digest',typeof r.performance==='string'&&r.performance.trim()&&digest(r.pcm))
    if(group.has(d.take))check(d.assetId,'inconsistent rendition',group.get(d.take).identity===identity)
    else group.set(d.take,{identity,record:d})
  }
  for(const group of groups.values()){
    const records=[...group.values()].map(e=>e.record),id=records[0].set
    check(id,'4 to 8 distinct takes',records.length>=4&&records.length<=8)
    for(const field of ['performance','pcm'])check(id,'duplicate '+field,new Set(records.map(d=>d.mastering[field])).size===records.length)
    const spans=records.map(d=>JSON.stringify(d.spans.map(v=>[v.source,...v.range]).sort()))
    check(id,'duplicate span',new Set(spans).size===records.length)
    for(const d of records){
      const {set,takes}=d.mastering.variation??{}
      check(id,'variation levels',set&&passes(d.category,set)&&takes?.length===records.length&&
        records.every(row=>takes.some(t=>t.id===row.take&&positive(t.frames)&&passes(d.category,t,3))))
    }
  }
}
