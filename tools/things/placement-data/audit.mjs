import {requireValue as check} from './geometry.mjs'
import {json,hash,unique,compare,index,snapshot} from './records.mjs'

// Node cannot hold a string over 536,870,888 characters, which a two-city
// family passes. An audit over this size is split into parts. Smaller ones stay
// in one file, so families published before the split keep their revisions.
export const limit=64*2**20
// A part holds the records whose ID hash starts with its two digits, so a
// changed record rewrites one part and leaves the other 255 alone.
const slot=id=>hash(id).slice(0,2)
export const partFile=({id,digest})=>id+'_'+digest+'.json'
const slots=rows=>new Map(Object.entries(Object.groupBy(rows,r=>slot(r.id))).sort(([a],[b])=>compare(a,b)))

// Reads a published audit one part at a time, so a rebuild never holds the old
// records and the new ones together. The latest snapshot of a record repeats the
// record, its decision and its sources, so a part stores only the earlier ones.
export function reader(audit,load){
  check([1,2].includes(audit.version),'audit version')
  const parts=audit.version===1?slots(audit.records):new Map(audit.parts.map(p=>[p.id,p]))
  function part(id){
    if(!parts.has(id))return {records:[],history:()=>[]}
    if(audit.version===1)return {records:parts.get(id),history:r=>audit.history[r.id]}
    const p=parts.get(id),{version,records,history}=load(p)
    check(version===2&&records.length===p.records&&records.every(r=>slot(r.id)===id),'audit part '+id)
    return {records,history:r=>unique([...(history[r.id]??[]),snapshot(r,audit)])}
  }
  const each=function*(){for(const id of parts.keys())yield part(id)}
  return {sources:audit.sources,part,each,
    known(){
      const old=new Map()
      for(const p of each())for(const {id,status,aliases} of p.records)old.set(id,{status,aliases})
      return old
    },
    rows:ids=>[...new Set([...ids.keys()].map(slot))].flatMap(id=>part(id).records.filter(r=>ids.has(r.id))),
    whole:()=>whole(audit,each())}
}
function whole({sources,pending,decisions},parts){
  const records=[],history={}
  for(const part of parts)for(const row of part.records){
    records.push(row)
    history[row.id]=part.history(row)
  }
  records.sort((a,b)=>compare(a.id,b.id))
  return {version:1,records,sources,history,pending,decisions,...index(records)}
}
// Adds the history of the previous audit to newly compiled records. A packed
// family passes its own encoder and is always split.
export function pack(audit,previous,max=limit,encode=null){
  const rows=slots(audit.records)
  const merge=id=>{
    const old=new Map(),part=previous?.part(id)
    for(const r of part?.records??[])old.set(r.id,part.history(r))
    return {records:rows.get(id),history:r=>old.has(r.id)?unique([...old.get(r.id),snapshot(r,audit)]):[snapshot(r,audit)]}
  }
  function text(id){
    const part=merge(id),history={}
    for(const row of part.records){
      const all=part.history(row),earlier=all.filter(s=>s.row!==row)
      check(earlier.length===all.length-1,'history '+row.id)
      if(earlier.length)history[row.id]=earlier
    }
    return (encode??json)({version:2,records:part.records,history})
  }
  let size=0
  const parts=[...rows].map(([id,records])=>{
    const bytes=text(id)
    if(!encode)size+=bytes.length+records.reduce((n,r)=>n+json(snapshot(r,audit)).length,0)
    return {id,digest:hash(bytes),records:records.length,bytes:encode?bytes:undefined}
  })
  const full=()=>whole(audit,parts.map(p=>merge(p.id)))
  if(!encode&&size<=max)return {index:full(),parts:[],full}
  const {sources,pending,decisions}=audit
  return {index:{version:2,sources,pending,decisions,parts:parts.map(({bytes,...p})=>p)},parts:parts.map(({bytes,...p})=>({...p,text:()=>bytes??text(p.id)})),full}
}
// Canonical JSON in pieces, for printing an audit too large for one string.
export function* pieces(value,depth=2){
  if(!depth||!value||typeof value!=='object'){yield json(value).trimEnd();return}
  const list=Array.isArray(value)
  let mark=list?'[':'{'
  for(const k of list?value.keys():Object.keys(value).sort()){
    if(value[k]===undefined)continue
    yield mark+(list?'':JSON.stringify(k)+':')
    yield* pieces(value[k],depth-1)
    mark=','
  }
  yield (mark===','?'':mark)+(list?']':'}')
}
