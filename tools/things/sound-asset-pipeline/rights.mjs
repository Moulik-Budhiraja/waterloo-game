import {createHash} from 'node:crypto'

export const sha=bytes=>createHash('sha256').update(bytes).digest('hex')
export const json=value=>JSON.stringify(value,null,2)+'\n'
export const digest=value=>typeof value==='string'&&/^[0-9a-f]{64}$/.test(value)
export const text=value=>typeof value==='string'&&!!value.trim()&&!/[\u0000-\u001f\u007f]/.test(value)
export const id=value=>text(value)&&/^[a-z0-9][a-z0-9._-]*$/.test(value)
export const positive=value=>Number.isSafeInteger(value)&&value>0
export const date=value=>text(value)&&/^\d{4}-\d\d-\d\d$/.test(value)&&
  Number.isFinite(Date.parse(value))&&new Date(value).toISOString().slice(0,10)===value
export function requireField(owner,field,ok){
  if(!ok)throw Error(owner+': missing or invalid '+field)
}
export function fields(owner,row,names,valid=text){
  for(const k of names.split(' '))requireField(owner,k,valid(row?.[k]))
}
export const licences=new Map([
  ['CC0-1.0',['CC0 1.0 Universal','https://creativecommons.org/publicdomain/zero/1.0/']],
  ['CC-BY-3.0',['CC BY 3.0 Unported','https://creativecommons.org/licenses/by/3.0/']],
  ['CC-BY-4.0',['CC BY 4.0 International','https://creativecommons.org/licenses/by/4.0/']],
  ['project',['Project recording','']]
])
function safeLink(link){
  if(!text(link)||!link.startsWith('https://')||!URL.canParse(link)||/[\s<>"\\]/.test(link))return false
  const url=new URL(link)
  return url.protocol==='https:'&&!url.username&&!url.password
}
export function term(owner,expires,now){
  if(expires==='perpetual')return
  requireField(owner,'UTC expiry',text(expires)&&/Z$/.test(expires)&&Number.isFinite(Date.parse(expires))&&
    new Date(expires).toISOString()===expires)
  requireField(owner,'grant (expired)',now<Date.parse(expires))
}

// All proof material lives outside public. A reviewer pins the supplied fields,
// including empty notices and designated parties, independently of the edit.
export function sourceCheck(s,proof,now){
  const key=s.id
  fields(key,s,'title creator uploader previous')
  requireField(key,'source URL',safeLink(s.url))
  requireField(key,'parents',Array.isArray(s.parents)&&new Set(s.parents).size===s.parents.length)
  requireField(key,'parties',Array.isArray(s.parties)&&Array.from(s.parties).every(text))
  fields(key,s,'copyright notice warranty request adapter',v=>v===''||text(v))
  requireField(key,'licence',licences.has(s.licence)&&licences.get(s.licence)[1]===s.uri)
  requireField(key,'status',s.status==='reviewed'||s.status==='pending')
  if(s.status==='pending')return // Only the pinned migration is allowed into a view.
  term(key,s.expires,now)
  fields(key,s,'reviewed captured',date)
  fields(key,s,'reviewer filename')
  fields(key,s,'evidence acquisition',digest)
  requireField(key,'evidence bytes',proof.has(s.evidence)&&sha(proof.get(s.evidence))===s.evidence)
  requireField(key,'acquisition bytes',proof.has(s.acquisition)&&sha(proof.get(s.acquisition))===s.acquisition)
  const approved=v=>v===true
  fields(key,s.clearance,'authorship linkage location people guardians speech broadcasts music logos privacy samples composition performance master',approved)
  if(s.licence==='project'){
    fields(key,s.session,'log recorder author performer holder equipment settings take place conditions release territories')
    fields(key,s.grants,'edit synchronize commercial distribute files derivatives performer territories term publicNames',approved)
  }else{
    fields(key,s,'uploaded',date)
    fields(key,s,'member') // Explicit "standalone" for a non-pack download.
    requireField(key,'retrieval date',s.uploaded<=s.captured)
  }
  requireField(key,'review date',s.captured<=s.reviewed&&s.reviewed<=new Date(now).toISOString().slice(0,10))
  requireField(key,'origin',['recording','voice','offline-render','commission'].includes(s.origin))
  if(s.origin==='voice'||s.origin==='offline-render'){
    fields(key,s.voice,'language accent transformations performer inputRevision release')
    requireField(key,'performer credit',[s.creator,...s.parties].includes(s.voice.performer))
    fields(key,s.voice,'performance render distribution consent languageAllowed accentAllowed transformationsAllowed originalRole',approved)
    if(s.origin==='offline-render'){
      fields(key,s.voice,'model version')
      fields(key,s.voice,'outputGrant synthesis',approved)
    }
  }
  if(s.origin==='commission')fields(key,s.grants,'composition performance master',approved)
  if(s.removal){
    fields(key,s.removal,'decision reviewer')
    fields(key,s.removal,'date',date)
    requireField(key,'credit removal',s.removal.date<=s.reviewed&&Array.isArray(s.removal.omit)&&s.removal.omit.every(k=>
      ['creator','parties','copyright','notice','warranty','request'].includes(k)))
  }
  const {reviewDigest,...record}=s
  requireField(key,'reviewed metadata',reviewDigest===sha(json(record)))
}

export function credit(s,d){
  const [licence,uri]=licences.get(s.licence)
  const row={sourceId:s.id,assetId:d.assetId,revision:d.revision,path:d.path,
    title:s.title,creator:s.creator,parties:s.parties,url:s.url,copyright:s.copyright,licence,uri,
    notice:s.notice,warranty:s.warranty,request:s.request,previous:s.previous,changes:d.changes,adapter:s.adapter}
  for(const field of s.removal?.omit??[])delete row[field]
  return row
}

export function renderCredits(rows){
  return rows.map(r=>[
    r.title,r.creator,...(r.parties??[]),r.url,r.copyright,r.licence+' '+r.uri,
    r.notice,r.warranty,r.request,'Previous changes — '+r.previous,'Project changes — '+r.changes,r.adapter,
    r.sourceId+' → '+r.assetId+' r'+r.revision+' ('+r.path+')'
  ].filter(Boolean).map(v=>v.trimEnd()).join('\n')).join('\n\n')+'\n'
}
