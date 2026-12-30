import {id,positive,requireField as check,sha} from '../sound-asset-pipeline/rights.mjs'
import {gain,seams} from '../sound-asset-pipeline/master.mjs'
import {measure,passes,targets} from '../sound-asset-pipeline/meter.mjs'
import {interleave} from '../sound-asset-pipeline/codecs.mjs'

export const hashPCM=pcm=>sha(interleave(pcm))
export const quarter=(anchor,index,tempo)=>anchor+Math.round(index*2880000000/tempo)
export function grid(g){
  const {end,beats,bars,sections,loops,entries,exits,downbeat,tempo}=g
  const need=(field,ok)=>check('grid',field,ok)
  const frame=x=>Number.isSafeInteger(x)&&x>=0&&x<=end
  const ordered=a=>a.every((x,i)=>frame(x)&&(!i||a[i-1]<x))
  need('duration and tempo',positive(end)&&positive(tempo)&&tempo>=30000&&tempo<=300000)
  need('markers',[beats,bars,entries,exits].every(ordered)&&!entries.includes(end))
  need('sections',sections.length&&sections.at(-1).end===end&&sections.every((s,i)=>
    id(s.id)&&frame(s.end)&&s.start===(i?sections[i-1].end:0)&&s.end>s.start))
  const free=x=>sections.some(s=>s.free&&x>=s.start&&x<s.end)
  need('free time',![...entries,...beats,...bars].some(free))
  need('downbeat',downbeat===null?!beats.length&&!bars.length&&sections.every(s=>s.free):
    bars.includes(downbeat)&&sections.find(s=>s.start<=downbeat&&downbeat<s.end)?.tempo===tempo)
  for(const s of sections){
    if(s.free)continue
    need('metre',positive(s.quarters)&&positive(s.tempo)&&s.tempo>=30000&&s.tempo<=300000)
    const local=beats.filter(x=>x>=s.start&&x<s.end)
    need('beat anchor',local[0]===s.start)
    if(!s.performed)need('constant beat grid',local.every((x,i)=>x===quarter(s.start,i,s.tempo))&&
      quarter(s.start,local.length,s.tempo)>=s.end)
    const phase=s.pickup??0
    need('bar phase',Number.isSafeInteger(phase)&&phase>=0&&phase<s.quarters&&
      local.every((x,i)=>bars.includes(x)===((i+phase)%s.quarters===0)))
  }
  need('bars',bars.every(x=>beats.includes(x)||x===end)&&!beats.includes(end))
  need('linear reason',loops.length||g.linearReason?.trim())
  need('loop IDs',new Set(loops.map(l=>l.id)).size===loops.length)
  for(const l of loops){
    need('loop bounds',id(l.id)&&ordered([l.start,l.end])&&bars.includes(l.start)&&bars.includes(l.end))
    if(l.end===end){
      const s=sections.at(-1),n=beats.filter(x=>x>=s.start).length
      need('terminal bar',!s.free&&(n+(s.pickup??0))%s.quarters===0&&
        (s.performed||quarter(s.start,n,s.tempo)===end))
    }
  }
}

export function level(bus,meter,isolated=false){
  if(!['music','radio'].includes(bus)||!Number.isFinite(meter.lufs)||!Number.isFinite(meter.dbtp)||meter.dbtp>-2)
    throw Error(bus+' invalid meter or peak above -2 dBTP')
  if(passes(bus,meter))return null
  if(!isolated)throw Error(bus+' integrated level '+meter.lufs)
  return 'grouped integrated loudness unsupported: '+meter.lufs+' LUFS, archived at common gain'
}

export function seam(pcm,edges){
  const channels=seams(pcm,edges)
  if(channels.some(c=>!c.pass))throw Error('transition jump '+JSON.stringify(channels))
  return channels
}

export function edit(session,bus='music'){
  const {work,track,revision,timeline,stems,contributors,replacements,reference}=session
  const key=work+'/'+track+' r'+revision
  const need=(field,ok)=>check(key,field,ok)
  try{
    grid(timeline)
    const n=timeline.end
    const stereo=p=>p?.length===2&&p.every(c=>c instanceof Float32Array&&c.length===n)
    need('clean required',stereo(reference.clean))
    need('full required',stereo(reference.full))
    need('stem count',stems.length>=1&&stems.length<=8&&new Set(stems.map(s=>s.id)).size===stems.length)
    const parts=stems.toSorted((a,b)=>a.id<b.id?-1:1)
    for(const s of parts){
      need(s.id+' credit',[s.id,s.role,s.take,s.instrument].every(id)&&contributors.includes(s.party))
      need(s.id+' alignment',s.start===0&&s.end===n&&stereo(s.full)&&stereo(s.clean)&&Number.isFinite(s.mixGain))
    }
    need('accompaniment',parts.some(s=>s.role!=='vocal'))
    need('clean policy',replacements.length?session.explicit:!session.explicit&&session.cleanAlias===true)
    for(const [i,r] of replacements.entries()){
      need('replacement range',Number.isSafeInteger(r.start)&&r.start>=(i?replacements[i-1].end:0)&&
        positive(r.end)&&r.start<r.end&&r.end<=n)
      const stem=parts.find(s=>s.id===r.stem&&s.role==='vocal')
      need('alternate',stem&&hashPCM(stem.clean.map(c=>c.subarray(r.start,r.end)))===r.approved&&
        hashPCM(stem.full.map(c=>c.subarray(r.start,r.end)))!==r.approved)
    }
    for(const s of parts)for(let k=0;k<2;k++){
      let i=0
      for(const r of replacements.filter(r=>r.stem===s.id)){
        for(;i<r.start;i++)if(s.full[k][i]!==s.clean[k][i])need(s.id+' outside replacement '+i,false)
        i=r.end
      }
      for(;i<n;i++)if(s.full[k][i]!==s.clean[k][i])need(s.id+' outside replacement '+i,false)
    }
    if(session.backing){
      const backing=session.backing
      const selected=parts.filter(s=>backing.parts.includes(s.id))
      need('vocal-free backing',selected.length&&selected.length===backing.parts.length&&
        selected.every(s=>s.role!=='vocal'&&s.role!=='vocal-return'))
      const mix=[new Float32Array(n),new Float32Array(n)]
      for(const s of selected)for(let k=0;k<2;k++)for(let i=0;i<n;i++)mix[k][i]+=s.clean[k][i]
      need('backing digest',hashPCM(mix)===backing.digest)
    }
    const cuts={}
    for(const name of ['full','clean']){
      need(name+' captions',session.captions?.[name]?.every(c=>parts.some(s=>s.id===c.stem&&s.role==='vocal')&&
        Number.isSafeInteger(c.start)&&c.start>=0&&positive(c.end)&&c.start<c.end&&c.end<=n&&c.text?.trim()))
      const sum=[new Float32Array(n),new Float32Array(n)]
      for(const s of parts)for(let k=0;k<2;k++)for(let i=0;i<n;i++)sum[k][i]+=s[name][k][i]
      let error=0
      for(let k=0;k<2;k++)for(let i=0;i<n;i++){
        const delta=Math.abs(sum[k][i]-reference[name][k][i])
        if(!(delta<=.00001))need(name+' unity null channel '+k+' frame '+i,false)
        error=Math.max(error,delta)
      }
      const before=measure(sum),db=targets[bus]-before.lufs,pcm=gain(sum,db),meter=measure(pcm)
      level(bus,meter)
      const layers=parts.map(s=>{
        const audio=gain(s[name],db),meter=measure(audio)
        return {id:s.id,pcm:audio,digest:hashPCM(audio),meter,unavailable:level(bus,meter,true)}
      })
      cuts[name]={pcm,before,db,meter,error,layers,digest:hashPCM(pcm)}
    }
    return cuts
  }catch(e){if(e.message.startsWith(key))throw e;throw Error(key+' '+e.message)}
}
