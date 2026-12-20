import {resolve,type Reference} from '../localized-text-system/index.ts'
import {Transport} from './transport.ts'
import {type SoundAssets} from '../sound-asset-pipeline/index.ts'
import {checkScore,type Score} from './timing.ts'

export type Take=Readonly<{
  persona:string,accent:string,style:string,line:Reference,original:string,language:string,
  take:string,asset:string,revision:number,digests:readonly string[],timing:string,score:Score,
  single?:boolean,rights:Readonly<{
    author:string,performer:string,source:string,release:string,licence:string,terms:string,
    use:readonly string[],expires:string,reviewDate:string,input:string,revoked:boolean,
    synthesis?:Readonly<{model:string,version:string}>,language:string,accent:string,
    // Additional spoken languages covered by this exact performance release.
    languages?:Readonly<Record<string,string>>
    review:Readonly<{words:string,timing:string,accent:string}>,purpose:'release'|'reference'
  }>
}>
export type Assets=Pick<SoundAssets,'lookup'|'verifyRights'|'prepare'|'subscribe'|'loader'>
const text=(v:unknown)=>typeof v==='string'&&!!v.trim()
const digest=(v:string)=>/^[a-f0-9]{64}$/.test(v)
const performer=(t:Take)=>JSON.stringify([t.rights.performer,t.rights.synthesis?.model,t.rights.synthesis?.version])
const date=(v:string)=>/^\d{4}-\d\d-\d\d$/.test(v)&&Number.isFinite(Date.parse(v))&&new Date(v).toISOString().startsWith(v)
const fields=(r:Reference)=>Object.entries(r.args).sort(([a],[b])=>a<b?-1:a>b?1:0)
export const lineId=(r:Reference)=>JSON.stringify([r.key,fields(r)])
export const group=(p:string,s:string,l:string,r:Reference)=>JSON.stringify([p,s,l,lineId(r)])
export const takeGroup=(t:Take)=>group(t.persona,t.style,t.language,t.line)
export function rights(t:Take,now=Date.now(),reference=false){
  const r=t.rights
  if(![r.author,r.performer,r.source,r.release,r.terms,r.input,r.review.words,r.review.timing,r.review.accent].every(text)||
    !['project','CC0-1.0','CC-BY-4.0','CC-BY-3.0'].includes(r.licence)||!date(r.reviewDate)||!reference&&Date.parse(r.reviewDate)>now||r.revoked!==false||
    r.language!==t.language||r.accent!==t.accent||r.purpose!==(reference?'reference':'release')||
    t.score.phrases.some(p=>p.language!==t.language&&(!r.languages||!Object.hasOwn(r.languages,p.language)||!text(r.languages[p.language])))||
    !reference&&Object.values(r.review).some(v=>v==='unverified')||
    !['Waterloo Walk','edit','sync','redistribute','commercial'].every(use=>r.use.includes(use))||
    r.synthesis&&(!r.use.includes('synthesis')||![r.synthesis.model,r.synthesis.version].every(text))||
    r.expires!=='perpetual'&&(!date(r.expires)||now>=Date.parse(r.expires)))throw Error('Missing or expired release')
}
function wording(line:Reference,original:string,language:string){
  const result=resolve(line,'en-CA')
  if(!text(original)||result.channel!=='speech'||result.fallback||/^en(-|$)/.test(language)&&result.text!==original)
    throw Error('Invalid spoken wording')
}
export function validateSet(takes:readonly Take[],reference=false){
  const ids=new Set<string>(),hashes=new Set<string>(),assets=new Set<string>()
  for(const t of takes){
    rights(t,Date.now(),reference)
    if(![t.take,t.persona,t.accent,t.style,t.asset,t.language].every(text)||!digest(t.timing)||!t.digests.length||
      !t.digests.every(digest)||t.revision!==t.score.revision||t.language!==t.score.language||
      takeGroup(t)!==takeGroup(takes[0])||t.accent!==takes[0].accent||t.original!==takes[0].original||
      performer(t)!==performer(takes[0])||!!t.single!==!!takes[0].single)throw Error('Invalid rendition')
    if(ids.has(t.take)||assets.has(t.asset)||hashes.has(t.digests.join()))throw Error('Duplicate take')
    ids.add(t.take);assets.add(t.asset);hashes.add(t.digests.join())
    checkScore(t.score)
    if(t.score.phrases[0].language!==t.language)throw Error('Wrong opening language')
    wording(t.line,t.original,t.score.phrases.every(p=>p.language===t.language)?t.language:'mul')
    for(const p of t.score.phrases)wording(p.line,p.original,p.language)
    if(t.score.phrases.map(p=>p.original).join(' ')!==t.original)throw Error('Phrase mismatch')
  }
  if(takes[0]?.single?takes.length!==1:takes.length<4||takes.length>8)throw Error('Invalid take count')
}
export function verify(t:Take,assets:Assets,reference=false){
  rights(t,Date.now(),reference)
  const lookup=assets.lookup(t.asset,t.revision)
  if(!lookup.available||!assets.verifyRights(t.asset,t.revision).approved)throw Error('Unapproved asset')
  const {deliveries,credits}=lookup
  if(!deliveries.length||deliveries.length!==t.digests.length)throw Error('Missing delivery')
  const remaining=[...t.digests]
  for(const d of deliveries){
    if(!credits.some(c=>c.assetId===t.asset&&c.revision===t.revision&&c.path===d.path&&text(c.creator)&&text(c.licence)))
      throw Error('Missing credit')
    // The sound owner meters all alternate readings together at ±1 LU
    // and individual readings at ±3 LU. Release mix audit runs separately.
    if(!reference&&d.status!=='reviewed'||d.owner!=='voice-pipeline'||d.assetId!==t.asset||d.revision!==t.revision||d.take!==t.take||
      d.bus!=='speech'||d.category!=='speech'||d.channels!==1||d.rate!==48000||!remaining.includes(d.digest)||
      d.timing?.digest!==t.timing||d.timing.frames!==t.score.frames||
      !Number.isFinite(d.lufs)||Math.abs(d.lufs+20)>3||!Number.isFinite(d.dbtp)||d.dbtp> -2)
      throw Error('Mismatched delivery')
    remaining.splice(remaining.indexOf(d.digest),1)
  }
  return deliveries[0].areas[0]
}

export async function align(t:Take){
  const bytes=new TextEncoder().encode(JSON.stringify(t.score))
  const hash=new Uint8Array(await crypto.subtle.digest('SHA-256',bytes))
  if(Array.from(hash,v=>v.toString(16).padStart(2,'0')).join('')!==t.timing)throw Error('Stale timing digest')
}
export type Prepared=Transport
type Interest={producer:string,speaker:string,direct:boolean}
type Job={take:Take,owner:Interest,controller:AbortController,promise:Promise<string>,ready?:Prepared,waiters:number}
const same=(a:Interest,b:Interest)=>a.producer===b.producer&&a.speaker===b.speaker&&a.direct===b.direct
export class Library {
  private groups=new Map<string,Take[]>()
  private jobs=new Set<Job>()
  private generation=0
  readonly gaps=new Map<string,string>()
  private assets:Assets
  private reference:boolean
  constructor(assets:Assets,takes:readonly Take[],reference=false){
    this.assets=assets
    this.reference=reference
    for(const t of structuredClone(takes)){
      let k:string
      try{k=takeGroup(t)}catch{this.gaps.set('manifest','Invalid line');continue}
      if(!this.groups.has(k))this.groups.set(k,[])
      this.groups.get(k)!.push(t)
    }
    const identities=new Map<string,Set<string>>()
    for(const [k,rows] of this.groups)try{
      validateSet(rows,reference)
      const first=rows[0]
      if(!identities.has(first.persona))identities.set(first.persona,new Set())
      identities.get(first.persona)!.add(performer(first))
      rows.sort((a,b)=>a.take<b.take?-1:1)
    }catch(e){this.groups.delete(k);this.gaps.set(k,String(e))}
    for(const [k,rows] of this.groups)if(identities.get(rows[0].persona)!.size!==1){
      this.groups.delete(k)
      this.gaps.set(k,'Conflicting performers for one persona')
    }
  }
  set(key:string){return this.groups.get(key)}
  status(){
    const ready=[...this.jobs].filter(job=>job.ready)
    return {sets:this.groups.size,ready:ready.length,decodable:new Set(ready.map(job=>job.take)).size,
      pending:this.jobs.size-ready.length,gaps:[...this.gaps.entries()]}
  }
  catalogue(){
    return [...this.groups.values()].flat().filter(t=>{
      try{verify(t,this.assets,this.reference);return true}catch{return false}
    })
  }
  private wait(job:Job,signal?:AbortSignal){
    job.waiters++
    if(!signal)return job.promise
    return new Promise<string>(resolve=>{
      const cancel=()=>{
        if(--job.waiters===0&&this.jobs.has(job))this.release(job)
        resolve('cancelled')
      }
      signal.addEventListener('abort',cancel,{once:true})
      void job.promise.then(value=>{signal.removeEventListener('abort',cancel);resolve(value)})
    })
  }
  warm(t:Take,owner:Interest,signal?:AbortSignal):Promise<string>{
    if(signal?.aborted)return Promise.resolve('cancelled')
    // Each producer needs a distinct playhead and two-pin window. SoundAssets
    // shares the underlying fetch, decode and PCM by digest across these leases.
    const prior=[...this.jobs].find(j=>j.take===t&&same(j.owner,owner))
    if(prior)return this.wait(prior,signal)
    const controller=new AbortController()
    const job:Job={take:t,owner,controller,promise:Promise.resolve('pending'),waiters:0}
    this.jobs.add(job)
    this.gaps.delete(t.asset)
    const timer=setTimeout(()=>controller.abort(Error('timeout')),15000)
    // A decoder (or an owner returning a stale lease) may ignore cancellation.
    // Settle the caller now. Its eventual completion still releases its own lease.
    const cancelled=new Promise<never>((_,reject)=>{
      controller.signal.addEventListener('abort',()=>{clearTimeout(timer);reject(controller.signal.reason)},{once:true})
    })
    const loading=(async()=>{
      await align(t)
      controller.signal.throwIfAborted()
      const scope=verify(t,this.assets,this.reference)
      const lease=await this.assets.prepare(t.asset,{owner:'voice-pipeline',generation:++this.generation,
        scope,priority:30,revision:t.revision,timing:{digest:t.timing,frames:t.score.frames}},controller.signal)
      try{
        controller.signal.throwIfAborted()
        const pcm=lease.first.buffer.getChannelData(0)
        if(!pcm.some(v=>v!==0)||!pcm.every(v=>Number.isFinite(v)&&Math.abs(v)<1))throw Error('Invalid PCM')
        const transport=new Transport(lease,t.score)
        await transport.prime(0)
        controller.signal.throwIfAborted()
        lease.check()
        verify(t,this.assets,this.reference)
        job.ready=transport
        this.gaps.delete(t.asset)
        return 'ready'
      }catch(e){lease.dispose();throw e}
    })()
    job.promise=Promise.race([loading,cancelled]).catch(e=>{
      const reason=String(controller.signal.reason??e)
      if(this.jobs.delete(job))this.gaps.set(t.asset,reason)
      controller.abort()
      return reason
    }).finally(()=>clearTimeout(timer))
    return this.wait(job,signal)
  }
  take(t:Take,owner:Interest){
    const available=[...this.jobs].filter(j=>j.take===t&&j.ready)
    // Prefer a reserved window. An urgent turn may use an already-warmed
    // alternate for the same rendition even without its own preparation.
    const job=available.find(j=>same(j.owner,owner))??available[0]
    if(!job?.ready)return
    try{job.ready.lease.check();verify(t,this.assets,this.reference)}
    catch{this.release(job);return}
    this.jobs.delete(job)
    return job.ready
  }
  private release(job:Job){
    this.jobs.delete(job)
    job.controller.abort()
    job.ready?.lease.dispose()
  }
  remove(match:(owner:Interest)=>boolean){
    for(const job of this.jobs)if(match(job.owner))this.release(job)
  }
  clear(){for(const job of this.jobs)this.release(job)}
}
