// Restricted authoring inputs only. No session data is imported by the game.
import {credit,date,digest,fields,id,json,positive,renderCredits,requireField as check,sha,sourceCheck,text} from '../sound-asset-pipeline/rights.mjs'

const clean=v=>text(v)&&v===v.trim().normalize('NFC')&&!/\p{Cc}/u.test(v)
const utc=v=>Number.isSafeInteger(v)&&Number.isFinite(new Date(v).getTime())
const yes=v=>v===true
const list=v=>Array.isArray(v)&&v.length>0
export const fingerprint=({reviews,...candidate})=>sha(json(candidate))

function inspect(record,proof,now,pcm,fixture){
  const {work,track,revision,brief,session,sources,holders,reviews}=record
  const need=(field,ok)=>check(work,field,ok)
  const pins=new Set()
  function pin(key,field){
    const bytes=proof.get(key)
    need(field,digest(key)&&bytes instanceof Uint8Array&&bytes.length&&sha(bytes)===key)
    pins.add(key)
  }
  need('identity',id(work)&&id(track)&&positive(revision))
  need('fixture isolation',record.fixture===fixture&&[work,track].every(k=>k.startsWith('qa-')===fixture))
  fields(work,brief,'requester use',id)
  fields(work,brief,'place audience language instruments arrangement arc mood cuts forces clean intent references',clean)
  need('tempo',positive(brief.tempo)&&brief.tempo>=30000&&brief.tempo<=300000)
  need('original brief',brief.noImitation===true)
  need('session kind',['internal','commission'].includes(session.kind))
  fields(work,session,'sketched recorded',date)
  need('chronology',session.sketched<=session.recorded)
  if(session.kind==='commission'){
    need('agreement date',date(session.agreed)&&session.agreed<session.recorded)
    fields(work,session.terms,'brief credit rights delivery corrections',yes)
    pin(session.agreement,'commission agreement')
  }
  need('instrumental declaration',typeof session.instrumental==='boolean')
  if(!session.instrumental)pin(session.lyrics,'lyrics')
  for(const key of ['sketch','score','project','builds','seeds','automation','routing','settings','dry','tails',
    'freeze','recipe','performance','export','edit','master'])pin(session[key],key)
  need('session history',list(session.snapshots)&&session.snapshots.length>=2&&new Set(session.snapshots).size===session.snapshots.length)
  for(const key of session.snapshots)pin(key,'snapshot')
  need('sources',list(sources))
  const graph=new Map(sources.map(s=>[s.id,s]))
  need('unique sources',graph.size===sources.length)
  const seen=new Set(),path=new Set()
  function visit(key){
    need('parent',graph.has(key))
    need('parent cycle',!path.has(key))
    if(seen.has(key))return
    path.add(key)
    for(const parent of graph.get(key).parents)visit(parent)
    path.delete(key)
    seen.add(key)
  }
  for(const s of sources)visit(s.id)
  for(const key of [session.master,...sources.map(s=>s.acquisition)]){
    need('unrelated PCM',!pcm.has(key)||pcm.get(key)===work)
    pcm.set(key,work)
  }

  need('parties',list(holders))
  const people=new Set(),roles=new Set()
  let from=-Infinity,until=Infinity
  for(const h of holders){
    fields(work,h,'party release reviewer',id)
    need('unique party',!people.has(h.party))
    people.add(h.party)
    need('public credit',clean(h.credit))
    need('roles',list(h.roles)&&h.roles.every(id))
    for(const role of h.roles)roles.add(role)
    if(h.roles.some(r=>['player','singer','guest'].includes(r)))need(h.party+' performer consent',h.consent===true)
    pin(h.evidence,'holder evidence')
    need('scope',h.scope==='worldwide'&&list(h.uses)&&h.uses.includes(brief.use))
    fields(work,h.grants,'edit clean isolate recombine loop synchronize commercial distribute files derivatives',yes)
    need('UTC window',utc(h.start)&&(utc(h.end)||h.end==='perpetual'))
    from=Math.max(from,h.start)
    if(h.end!=='perpetual')until=Math.min(until,h.end)
  }
  for(const role of ['writer','arranger','player','engineer','producer',...session.instrumental?[]:['singer','lyricist']])
    need(role,roles.has(role))
  for(const right of ['composition','master']){
    let total=0
    for(const h of holders)if(Object.hasOwn(h,right)){
      need(right+' share',positive(h[right]))
      total+=h[right]
    }
    need(right+' total '+total,total===10000)
  }
  for(const s of sources){
    need('project source',id(s.id)&&s.id.startsWith('qa-')===fixture&&s.status==='reviewed'&&s.licence==='project')
    need('origin',session.kind==='commission'?s.origin==='commission':s.origin!=='commission')
    need('capture chronology',s.captured<=session.recorded)
    if(!fixture)need('approved project URL',!new URL(s.url).hostname.endsWith('.invalid'))
    need('source credit',clean(s.title)&&[s.creator,...s.parties].every(c=>holders.some(h=>h.credit===c)))
    need('release',holders.some(h=>h.release===s.session.release)&&s.session.territories==='worldwide')
    pin(s.acquisition,'source PCM')
    pin(s.evidence,'source evidence')
    sourceCheck(s,proof,now)
    if(s.origin==='commission'&&s.voice){
      // Commission origin checks the contract. Also apply the dependency's
      // separate voice/render rules to the same reviewed metadata.
      const {reviewDigest,...voice}=s
      voice.origin=s.voice.model?'offline-render':'voice'
      sourceCheck({...voice,reviewDigest:sha(json(voice))},proof,now)
    }
    if(s.expires!=='perpetual')until=Math.min(until,Date.parse(s.expires))
  }
  if(!session.instrumental)need('voice approval',sources.some(s=>s.voice&&
    holders.some(h=>h.roles.includes('singer')&&h.credit===s.voice.performer)))
  for(const h of holders)need(h.party+' attribution',sources.some(s=>[s.creator,...s.parties].includes(h.credit)))
  need('grant intersection',from<until&&from<=now&&now<until)
  const input=fingerprint(record)
  const missing=['editor','rights'].filter(k=>!reviews?.[k])
  need('missing reviews '+missing.join(', '),!missing.length)
  for(const kind of ['editor','rights']){
    const r=reviews[kind]
    need(kind+' independence',id(r.party)&&!people.has(r.party)&&reviews.editor.party!==reviews.rights.party)
    need(kind+' date',date(r.date)&&session.recorded<=r.date&&r.date<=new Date(now).toISOString().slice(0,10))
    fields(work,r,'comparisons concerns',clean)
    need(kind+' decision',r.decision==='approve'&&r.simulated===fixture)
    if(kind==='editor'){
      need('recognisable hook or borrowing',r.borrowing==='none')
      fields(work,r.checks,'original full hooks vocals clean loops lyrics brief references catalogue melody rhythm timbre performance transposition tempo',yes)
    }else{
      fields(work,r.checks,'chain permissions attribution',yes)
      need('review alignment',holders.every(h=>h.reviewer===r.party&&h.reviewed===r.date)&&
        sources.every(s=>s.reviewer===r.party&&s.reviewed===r.date))
    }
    need(kind+' input',r.input===input)
    pin(r.digest,kind+' decision bytes')
    const {digest:_,...decision}=r
    need(kind+' decision digest',sha(json(decision))===r.digest)
  }
  const rows=sources.map(s=>credit(s,{assetId:track,revision,path:'private-preview',changes:'Session edit'}))
  const keys=[work,track,input,...pins,...sources.map(s=>s.reviewDigest),...holders.flatMap(h=>[h.party,h.release])]
  return {work,track,revision,from,until,rows,keys,input,reviews}
}

// A preview is never an approval to pack. Keep the private graph and its reverse
// index separate from the two deterministic, removal-aware credit products.
export function stageMusic(records,proof,now,{fixture=false,history=new Map()}={}){
  check('music','UTC',utc(now))
  const pcm=new Map(history),tracks=new Set(),sources=new Set(),reverse=new Map(),staged=[]
  for(const record of records){
    const {work,track,revision}=record
    try{
      check(work,'duplicate track',!tracks.has(track))
      tracks.add(track)
      const result=inspect(record,proof,now,pcm,fixture)
      for(const row of result.rows){
        check(work,'duplicate source',!sources.has(row.sourceId))
        sources.add(row.sourceId)
      }
      for(const key of new Set(result.keys)){
        if(!reverse.has(key))reverse.set(key,[])
        reverse.get(key).push({work,track,revision,use:record.brief.use})
      }
      staged.push(result)
    }catch(e){throw Object.assign(Error(work+'/'+track+' r'+revision+' '+e.message),{work,track,revision})}
  }
  const rows=staged.flatMap(s=>s.rows).sort((a,b)=>a.sourceId<b.sourceId?-1:1)
  const credits=json(rows),wording=renderCredits(rows)
  for(const digest of [sha(credits),sha(wording)])
    reverse.set(digest,records.map(({work,track,revision,brief})=>({work,track,revision,use:brief.use})))
  return {credits,wording,creditDigest:sha(credits),staged,reverse,pcm,
    works:[...new Set(staged.map(r=>r.work))].sort(),deliveries:[],promotable:false}
}

// Private, single-writer revision journal. Keep it with restricted inputs.
// Use stageMusic directly for read-only rebuilds.
export class ReviewDesk {
  #active
  #last=new Map()
  #expired=new Set()
  #journal=[]
  #fixture
  constructor({fixture=false}={}){this.#fixture=fixture}
  get journal(){return structuredClone(this.#journal)}
  get credits(){return this.#active?.credits}
  eligible(track,now){
    const r=this.#active?.staged.find(s=>s.track===track)
    if(!r||!utc(now))return false
    const key=track+'/'+r.revision
    if(now>=r.until)this.#expired.add(key)
    return now>=r.from&&!this.#expired.has(key)
  }
  build(records,proof,now){
    for(const {track,revision,work} of records){
      const prior=this.#last.get(track)
      check(track,'revision sequence',(!prior||prior.work===work)&&revision===(prior?.revision??0)+1&&positive(revision))
    }
    const batch=structuredClone(records)
    for(const r of batch)this.#last.set(r.track,{revision:r.revision,work:r.work})
    try{
      const result=stageMusic(batch,proof,now,{fixture:this.#fixture,history:this.#active?.pcm})
      this.#active=result
      this.#journal.push({now,status:'preview',records:batch,digest:result.creditDigest})
      return structuredClone(result)
    }catch(error){
      this.#journal.push({now,status:'quarantine',records:batch,reason:error.message})
      throw error
    }
  }
}
