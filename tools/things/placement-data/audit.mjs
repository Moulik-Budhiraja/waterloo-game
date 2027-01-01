import {deflateRawSync,inflateRawSync} from 'node:zlib'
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
// Text that waits for its turn, out of the heap.
const squeeze=text=>deflateRawSync(text,{level:1}),expand=bytes=>inflateRawSync(bytes).toString()
const slots=rows=>new Map(Object.entries(Object.groupBy(rows,r=>slot(r.id))).sort(([a],[b])=>compare(a,b)))

const known=lists=>{
  const old=new Map()
  for(const records of lists)for(const {id,status,aliases} of records)old.set(id,{status,aliases})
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
  const lists=function*(){for(const {records} of each())yield records}
  return {sources:audit.sources,part,each,lists,
    known:()=>known(lists()),
    rows:ids=>[...new Set([...ids.keys()].map(slot))].flatMap(id=>part(id).records.filter(r=>ids.has(r.id))),
    whole:()=>whole(audit,each())}
}
// The cells of a packed family hold every active row in full. Its audit parts
// keep what they lack: retired rows, and the earlier snapshots of any row.
function beside(audit,load,cells){
  const parts=new Map(audit.parts.map(p=>[p.id,p]))
  function stored(id){
    if(!parts.has(id))return {records:[],history:{}}
    const p=parts.get(id),{version,records,history}=load(p)
    check(version===3&&records.length===p.records&&records.every(r=>r.status==='retired'&&slot(r.id)===id),'audit part '+id)
    return {records,history}
  }
  const active=function*(){
    // A row that crosses a cell edge is in both cells.
    const seen=new Set()
    for(const rows of cells())yield rows.filter(r=>!seen.has(r.id)&&seen.add(r.id))
  }
  // Cells follow the map and parts follow the ID. One pass over the cells sorts
  // the rows, which then wait as compressed text until their part is read.
  let waiting
  function sort(){
    const found=new Map(),put=s=>{
      if(s.rows.length)s.packs.push(squeeze('['+s.rows+']'))
      s.rows=[];s.size=0
    }
    for(const rows of active())for(const r of rows){
      const id=slot(r.id),text=JSON.stringify(r)
      if(!found.has(id))found.set(id,{rows:[],size:0,packs:[]})
      const s=found.get(id)
      s.rows.push(text)
      if((s.size+=text.length)>2**18)put(s)
    }
    for(const s of found.values())put(s)
    return found
  }
  function part(id){
    waiting??=sort()
    const {records,history}=stored(id)
    for(const bytes of waiting.get(id)?.packs??[])records.push(...JSON.parse(expand(bytes)))
    return {records,history:r=>history[r.id]?unique([...history[r.id],snapshot(r,audit)]):[snapshot(r,audit)]}
  }
  const each=function*(){
    waiting??=sort()
    for(const id of new Set([...parts.keys(),...waiting.keys()]))yield part(id)
  }
  const lists=function*(){for(const id of parts.keys())yield stored(id).records;yield* active()}
  return {sources:audit.sources,part,each,lists,
    known:()=>known(lists()),
    rows:ids=>[...lists()].flatMap(list=>list.filter(r=>ids.has(r.id))),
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
    if(!encode)return json({version:2,records:part.records,history})
    const records=part.records.filter(r=>r.status!=='active')
    return records.length||Object.keys(history).length?encode({version:3,records,history}):''
  }
  let size=0
  const parts=[],files=[]
  for(const [id,records] of rows){
    const bytes=text(id)
    if(!bytes)continue
    if(!encode)size+=bytes.length+records.reduce((n,r)=>n+json(snapshot(r,audit)).length,0)
    // Keep the finished text, so that writing it does not merge the history again.
    const kept=squeeze(bytes)
    parts.push({id,digest:hash(bytes),records:encode?records.filter(r=>r.status!=='active').length:records.length})
    files.push({...parts.at(-1),text:()=>expand(kept)})
  }
  const full=()=>whole(audit,[...rows.keys()].map(merge))
  if(!encode&&size<=max)return {index:full(),parts:[],full}
  const {sources,pending,decisions}=audit
  return {index:{version:encode?3:2,sources,pending,decisions,parts},parts:files,full}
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
