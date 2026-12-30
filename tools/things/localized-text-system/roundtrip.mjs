import {compile,exact} from '../../../src/things/localized-text-system/catalogue.ts'
import {messages} from '../../../src/things/localized-text-system/messages.ts'

const compare=(a,b)=>a.id<b.id?-1:a.id>b.id?1:0
const source=({'fr-CA':fr,status,...fields})=>fields
const canonical=value=>JSON.stringify(value,(_,v)=>v&&typeof v==='object'&&!Array.isArray(v)?
  Object.fromEntries(Object.keys(v).sort().map(key=>[key,v[key]])):v)

// Include the source text and selector shape in the revision, not just the set of IDs.
export async function exportRows(rows=messages){
  compile(rows)
  const sorted=structuredClone(rows).sort(compare)
  const data=new TextEncoder().encode(canonical(sorted))
  const digest=await crypto.subtle.digest('SHA-256',data)
  const revision=Array.from(new Uint8Array(digest),b=>b.toString(16).padStart(2,'0')).join('')
  return {revision,locale:'fr-CA',rows:sorted}
}

export async function importRows(file,original=messages){
  const current=await exportRows(original)
  if(!exact(file,['revision','locale','rows'])||!Array.isArray(file.rows)||file.locale!==current.locale)
    throw Error('* fr-CA root unsupported translation file')
  if(file.revision!==current.revision)throw Error('* fr-CA root stale source revision')
  const index=compile(file.rows)
  const ids=new Set(original.map(row=>row.id))
  for(const key of index.keys())if(!ids.has(key))throw Error(key+' fr-CA root orphan')
  return original.map(row=>{
    const candidate=index.get(row.id)?.row
    if(!candidate||canonical(source(candidate))!==canonical(source(row)))throw Error(row.id+' fr-CA root missing or changed source')
    return {...row,'fr-CA':structuredClone(candidate['fr-CA']),status:candidate.status}
  })
}
