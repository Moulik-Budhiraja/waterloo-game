import {adapter,ids,inputDigest,sha} from './cases.mjs'
import {json} from './evidence.mjs'
import {compare} from './compare.mjs'
import {required} from './routes.mjs'

export function anchors(all,source=json(new URL('anchors.json',import.meta.url))){
  const other=all.filter(c=>!ids.includes(c.id))
  if(source.version!==1||Object.keys(source.cases).length!==required.length-ids.length||
    other.length!==required.length-ids.length)throw Error('Missing reviewed site inventory')
  for(const c of other){
    const r=source.cases[c.id]
    if(r?.id!==c.id||!Array.isArray(r.checkpoints)||!Array.isArray(r.owners)||
      r.input!==inputDigest(c)||r.config!==c.fixtures[adapter].config||r.caseDigest!==sha(JSON.stringify(c))||
      (c.id==='mc-chair'||c.id==='mc-occupied')&&!r.replayVerified||
      c.id==='mc-occupied'&&!(r.review?.summary?.facts?.chairs?.length>1)||
      typeof r.replayVerified!=='boolean'||r.replayVerified&&(!r.review?.build||!r.review?.assets||
        !r.review?.summary?.stops?.length||!r.review?.summary?.intervals?.length||!r.review?.initial))
      throw Error('Missing or incompatible reviewed baseline: '+c.id)
  }
  return source
}

export function auditAnchor(old,summary,initial){
  const result=old.replayVerified?compare(old.review.summary,summary):{first:null,differences:[]}
  function check(step,event,a,b,unit='state',limit=0){
    const signed=Number.isFinite(a)&&Number.isFinite(b)?b-a:null
    const ok=signed===null?a===b:Math.abs(signed)<=limit+1e-12
    if(a===b)return
    const d={step,event,expected:a??null,actual:b??null,unit,signed,ok}
    if(!ok&&(!result.first||step<result.first.step))result.first=d
    result.differences.push(d)
  }
  // Probes predating exact replay remain independent physical assertions,
  // never a way to promote a fixture or to learn a changed trace at runtime.
  for(const [kind,step] of old.checkpoints){
    const list=summary.events.filter(e=>e[0]===kind)
    const count=kind==='contact'&&old.id==='pac-pad'?summary.facts.pad?.episodes??list.length:list.length
    check(step,kind+' count',1,count,'count')
    check(Math.min(step,list[0]?.[1]??step),kind,step,list[0]?.[1],'solve',1)
  }
  const owners=summary.owners
  for(let i=0;i<Math.max(old.owners.length,owners.length);i++){
    const [name,tick]=old.owners[i]??[],actual=owners[i]
    const step=Math.min(tick??Infinity,actual?.tick??Infinity)*2
    check(step,'owner',name,actual?.to)
    check(step,'owner boundary',tick,actual?.tick,'tick',1)
  }
  if(old.replayVerified){
    const {summary:prior,initial:start}=old.review
    if(old.id==='mc-occupied')check(0,'chair inventory',JSON.stringify(prior.facts.chairs),JSON.stringify(summary.facts.chairs))
    for(const axis of ['x','y','z'])check(0,'initial '+axis,start[axis],initial[axis],'m',.001)
    check(0,'level',start.level,initial.level)
    for(const key of ['speed','descent','floor','seconds']){
      const a=prior.facts.impact,b=summary.facts.impact
      if(a||b)check(b?.step??a.step,'impact '+key,a?.[key],b?.[key],
        key==='seconds'?'s':key==='speed'?'m/s':'m',key==='seconds'?1/120:.001)
    }
    const a=prior.facts.refusal,b=summary.facts.refusal
    if(a||b){
      for(const key of ['name','body','part'])check(b?.step??a.step,'refusal '+key,a?.[key],b?.[key])
      check(b?.step??a.step,'first contact',prior.firstContact,summary.firstContact,'s',1/120)
    }
  }
  return {...result,authority:old.replayVerified?'reviewed replay':'spec probe'}
}
