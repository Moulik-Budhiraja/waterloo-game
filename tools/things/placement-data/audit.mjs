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

const known=parts=>{
  const old=new Map()
  for(const p of parts)for(const {id,status,aliases} of p.records)old.set(id,{status,aliases})
  return old
}
// Reads a published audit one part at a time, so a rebuild never holds the old
// records and the new ones together. The latest snapshot of a record repeats the
// record, its decision and its sources, so a part stores only the earlier ones.
export function reader(audit,load,cells){
  check([1,2,3].includes(audit.version),'audit version')
  if(audit.version===3)return beside(audit,load,cells)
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
    known:()=>known(each()),
    rows:ids=>[...new Set([...ids.keys()].map(slot))].flatMap(id=>part(id).records.filter(r=>ids.has(r.id))),
    whole:()=>whole(audit,each())}
}
// The cells of a packed family hold every active row in full. Its one audit part
// keeps what they lack: retired rows, and the earlier snapshots of any row.
function beside(audit,load,cells){
  const {version,records,history}=load(audit.parts[0])
  check(version===3&&records.length===audit.parts[0].records&&records.every(r=>r.status==='retired'),'audit history')
  const past=r=>unique([...(history[r.id]??[]),snapshot(r,audit)])
  const each=function*(){
    yield {records,history:past}
    // A row that crosses a cell edge is in both cells.
    const seen=new Set()
    for(const rows of cells())yield {records:rows.filter(r=>!seen.has(r.id)&&seen.add(r.id)),history:past}
  }
  let split
  return {sources:audit.sources,each,
    part(id){
      split??=slots([...each()].flatMap(p=>p.records))
      return {records:split.get(id)??[],history:past}
    },
    known:()=>known(each()),
    rows(ids){
      const found=[]
      for(const p of each())found.push(...p.records.filter(r=>ids.has(r.id)))
      return found
    },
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
// family passes its own encoder and stores nothing that its cells already hold.
export function pack(audit,previous,max=limit,encode=null){
  if(encode)return compact(audit,previous,encode)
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
    return json({version:2,records:part.records,history})
  }
  let size=0
  const parts=[...rows].map(([id,records])=>{
    const bytes=text(id)
    size+=bytes.length+records.reduce((n,r)=>n+json(snapshot(r,audit)).length,0)
    return {id,digest:hash(bytes),records:records.length}
  })
  const full=()=>whole(audit,parts.map(p=>merge(p.id)))
  if(size<=max)return {index:full(),parts:[],full}
  const {sources,pending,decisions}=audit
  return {index:{version:2,sources,pending,decisions,parts},parts:parts.map(p=>({...p,text:()=>text(p.id)})),full}
}
function compact(audit,previous,encode){
  const rows=new Map(audit.records.map(r=>[r.id,r])),earlier={}
  for(const part of previous?.each()??[])for(const old of part.records){
    const row=rows.get(old.id),list=unique([...part.history(old),snapshot(row,audit)]).filter(s=>s.row!==row)
    if(list.length)earlier[old.id]=list
  }
  const {sources,pending,decisions}=audit,retired=audit.records.filter(r=>r.status!=='active')
  const bytes=encode({version:3,records:retired,history:earlier}),part={id:'history',digest:hash(bytes),records:retired.length}
  return {index:{version:3,sources,pending,decisions,parts:[part]},parts:[{...part,text:()=>bytes}],
    full:()=>whole(audit,[{records:audit.records,history:r=>unique([...(earlier[r.id]??[]),snapshot(r,audit)])}])}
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
