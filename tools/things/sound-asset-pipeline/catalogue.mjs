import {credit,date,digest,fields,id,json,licences,positive,renderCredits,requireField as check,sha,sourceCheck,term,text} from './rights.mjs'
import {verifyMastering,verifyGroups} from './approval.mjs'
import {ScopeIndex} from '../../../src/things/sound-asset-pipeline/scopes.ts'
import {listening} from './master.mjs'
import {migration as liveRevision} from '../../../src/things/sound-asset-pipeline/migration.ts'
import {core,migration} from './migration.mjs'

const by=(a,b)=>a<b?-1:a>b?1:0
const order=(a,b)=>by(a.assetId,b.assetId)||a.revision-b.revision||by(a.path,b.path)
const buses=['speech','effects','ambience','music','radio','interface','vehicles']
const bounds=(span,n)=>Array.isArray(span)&&span.length===2&&span.every(Number.isSafeInteger)&&
  span[0]>=0&&span[0]<span[1]&&span[1]<=n
const strings=a=>Array.isArray(a)&&a.length>0&&a.every(text)
const same=(row,known)=>json(row)===json(known)
const missing=(owner,field)=>{throw Error(owner+': missing '+field)}

function validateDelivery(d,files,proof,now){
  const k=d.assetId??d.path
  fields(k,d,'assetId owner',id)
  fields(k,d,'revision bytes channels rate decoded trimmed',positive)
  fields(k,d,'set take changes caption analysis')
  fields(k,d,'areas conditions',strings)
  fields(k,d,'lufs dbtp',Number.isFinite)
  fields(k,d,'digest',digest)
  if(d.licence!==undefined)check(k,'delivery licence',licences.has(d.licence))
  check(k,'category/bus',buses.includes(d.category)&&buses.includes(d.bus))
  check(k,'channels',d.channels===1||d.kind==='bed'&&d.channels===2)
  check(k,'kind',['point','bed'].includes(d.kind))
  check(k,'parent IDs',strings(d.parents)&&new Set(d.parents).size===d.parents.length)
  check(k,'aliases',Array.isArray(d.aliases)&&d.aliases.every(id))
  const root='assets/things/'+d.owner+'/'
  check(k,'path',text(d.path)&&/^[a-zA-Z0-9_-]+(?:[/.][a-zA-Z0-9_-]+)*\.(mp3|ogg)$/.test(d.path)&&
    (d.path.startsWith(root)||d.owner==='audio-system'&&d.path==='assets/sound/'+k+'.mp3'&&core.includes(d.path)))
  check(k,'trim',bounds(d.trim,d.decoded)&&d.trim[1]-d.trim[0]===d.trimmed)
  check(k,'chunk',bounds(d.chunk,Number.MAX_SAFE_INTEGER)&&d.chunk[1]-d.chunk[0]===d.trimmed)
  check(k,'loop',d.loop===null||bounds(d.loop,d.trimmed))
  const bytes=files.get(d.path)
  check(k,d.path+' bytes or SHA-256',bytes?.length===d.bytes&&sha(bytes)===d.digest)
  check(k,'status',d.status==='pending'||d.status==='reviewed')
  if(d.status==='pending')return
  term(k,d.expires,now)
  check(k,'master',digest(d.master)&&proof.has(d.master)&&sha(proof.get(d.master))===d.master)
  check(k,'input spans',Array.isArray(d.spans)&&d.spans.every(p=>d.parents.includes(p.source)&&bounds(p.range,p.frames)&&positive(p.frames))&&
    d.parents.every(s=>d.spans.some(p=>p?.source===s)))
  check(k,'recipe',Array.isArray(d.recipe)&&d.recipe.length>0)
  for(const step of d.recipe)fields(k,step,'tool version operation settings')
  fields(k,d,'reviewed',date)
  fields(k,d,'reviewer')
  fields(k,d.checks,'edit metadata decode loop variation level credits',v=>v===true)
  const {reviewDigest,...record}=d
  check(k,'reviewed delivery',reviewDigest===sha(json(record))&&d.reviewed<=new Date(now).toISOString().slice(0,10))
}

function ancestry(parent,sources,seen,stack){
  if(stack.has(parent))throw Error([...stack,parent].join(' → ')+': parent cycle')
  if(seen.has(parent))return
  const source=sources.get(parent)??missing([...stack].at(-1), 'parent '+parent)
  stack.add(parent)
  for(const next of source.parents)ancestry(next,sources,seen,stack)
  stack.delete(parent)
  seen.add(parent)
}

function indexDigests(index,d,upstream,rows){
  const values=new Set([d.digest,d.master])
  for(const s of upstream){
    const c=s.comparison
    for(const ref of c?.candidates??[])values.add(ref.previewSha256).add(ref.listingSha256)
    for(const hash of [s.acquisition,s.evidence,s.listingSha256,c?.previewSha256,c?.archiveSha256,...Object.values(c?.members??{})])
      if(hash)values.add(hash)
  }
  for(const hash of values)if(hash){
    if(!index.has(hash))index.set(hash,[])
    index.get(hash).push({path:d.path,credits:rows})
  }
}

// Pure staging. No file, live pointer or published credit is changed on failure.
// Only the pinned checkout may have explicit unknowns, never a new import.
export function compile(catalogue,files,{proof=new Map(),now=Date.now(),view=false,fixture=false}={}){
  check('catalogue','UTC clock',Number.isFinite(now))
  check('catalogue','fixture isolation',fixture===!!catalogue.fixture)
  const known=migration(),sources=new Map(),used=new Set(),paths=new Set(),aliases=new Map()
  const rows=[],deliveries=[],reverse=new Map(),blocked=[]
  for(const s of catalogue.sources){
    check(s.id??s.filename??s.url,'source ID',id(s.id)&&!sources.has(s.id))
    if(!fixture)check(s.id,'QA source in release',!s.id.startsWith('qa-'))
    sourceCheck(s,proof,now)
    if(s.status==='pending')check(s.id,'migration evidence',known.sources.some(row=>same(s,row)))
    sources.set(s.id,s)
  }
  for(const d of [...catalogue.deliveries].sort(order)){
    const k=d.assetId
    validateDelivery(d,files,proof,now)
    if(!fixture&&d.status==='reviewed')verifyMastering(d)
    if(!fixture)check(k,'QA asset in release',!k.startsWith('qa-'))
    if(d.status==='pending')check(k,'migration record',known.deliveries.some(row=>same(d,row)))
    check(k,'duplicate path '+d.path,!paths.has(d.path))
    paths.add(d.path)
    const key=k+'@'+d.revision
    check(k,'alias collision',!aliases.has(key)||aliases.get(key)===k)
    aliases.set(key,k)
    for(const alias of d.aliases){
      const a=alias+'@'+d.revision
      check(k,'alias '+alias,alias!==k&&new Set(d.aliases).size===d.aliases.length&&(!aliases.has(a)||aliases.get(a)===k))
      aliases.set(a,k)
    }
    const parents=new Set()
    try{for(const parent of d.parents)ancestry(parent,sources,parents,new Set())}
    catch(e){throw Error(k+': '+e.message)}
    const upstream=[...parents].sort().map(s=>sources.get(s))
    const credits=upstream.map(s=>credit(s,d))
    rows.push(...credits)
    for(const s of upstream){
      used.add(s.id)
      if(s.licence.startsWith('CC-BY-')){
        check(k,'BY attribution '+s.id,d.licence!=='CC0-1.0')
        for(const child of upstream)if(child.licence==='CC0-1.0'){
          const ancestors=new Set()
          ancestry(child.id,sources,ancestors,new Set())
          check(child.id,'BY parent '+s.id,!ancestors.has(s.id))
        }
      }
      if(d.status==='reviewed')check(k,s.id+' review',s.status==='reviewed')
    }
    indexDigests(reverse,d,upstream,credits)
    const pending=d.status==='pending'
    if(pending)blocked.push({assetId:k,parents:[...parents],gaps:d.gaps})
    const terms=[d,...upstream].map(s=>s.expires).filter(v=>v&&v!=='perpetual').sort()
    const {assetId,revision,path,owner,category,bus,kind,conditions,areas,set,take,caption,channels,rate,bytes,
      digest,decoded,trimmed,trim,chunk,loop,lufs,dbtp,analysis,status}=d
    deliveries.push({assetId,revision,path,owner,category,bus,kind,conditions,areas,set,take,caption,channels,rate,
      bytes,digest,decoded,trimmed,trim,chunk,loop,lufs,dbtp,analysis,status,...(d.timing?{timing:{digest:d.timing.digest,frames:d.timing.frames}}:{}),aliases:[...d.aliases].sort(),
      sources:[...parents].sort(),expires:pending?null:terms[0]??'perpetual',
      // An approval or evidence change creates a new release even with identical audio and wording.
      review:sha(json([d.reviewDigest??sha(json(d)),...upstream.map(s=>s.reviewDigest??s.evidence)]))})
  }
  const index=new ScopeIndex([],deliveries)
  if(!fixture){
    verifyGroups(catalogue.deliveries)
    const records=new Map(catalogue.deliveries.map(d=>[d.path,d]))
    for(const track of index.tracks.values())for(const [i,part] of track.entries())for(const row of part){
      const d=records.get(row.path)
      if(d.timing){
        const file=proof.get(d.timing.digest)
        check(d.assetId,'voice timing',file&&sha(file)===d.timing.digest&&d.timing.frames===track.at(-1)[0].chunk[1])
      }
      if(!i)continue
      // Both codecs may be chosen independently at either side of a cut.
      // Require reviewed direct-render and source-transition evidence for each pair.
      for(const previous of track[i-1]){
        const edge=d.mastering.boundaries?.find(e=>e.left===previous.digest&&e.right===d.digest&&e.frame===d.chunk[0])
        check(d.assetId,'chunk boundary '+d.chunk[0],edge&&edge.master===d.master&&edge.previousMaster===records.get(previous.path).master&&
          edge.markers===true&&edge.transition===true&&edge.error>=0&&edge.error<=.00001&&
          Number.isFinite(edge.peak)&&edge.peak<=-2&&edge.channels?.length===d.channels&&
          edge.channels.every(c=>Number.isFinite(c.limit)&&c.limit>=.001&&c.jump>=0&&c.jump<=c.limit)&&
          listening(edge.listening,d.digest))
      }
    }
  }
  for(const name of sources.keys())check(name,'unused source or missing credit edge',used.has(name))
  for(const path of files.keys())check(path,'orphan audio file',paths.has(path))
  if(!fixture)for(const path of core)check(path,'required core file',paths.has(path))
  check('catalogue','empty release',deliveries.length>0)
  rows.sort((a,b)=>by(a.sourceId,b.sourceId)||order(a,b))
  const credits=renderCredits(rows)
  const payload={status:fixture?'fixture':blocked.length?'pending':'reviewed',deliveries,
    creditsSha256:sha(json(rows)),textSha256:sha(credits)}
  const manifest={revision:sha(json(payload)),...payload}
  // Retain the five live recordings without claiming a new review. The revision
  // binds every delivery digest, review record and both forms of the credits.
  if(blocked.length&&!view&&manifest.revision!==liveRevision)throw Error('Production promotion refused. '+blocked.map(b=>b.assetId+' ('+b.parents.join(', ')+') '+b.gaps.join(', ')).join(' | '))
  const products={'manifest.json':json(manifest),'credits.json':json(rows),'credits.txt':credits}
  // Detach every nested annotation from mutable authoring records.
  return structuredClone({manifest,rows,credits,reverse,blocked,products})
}
