import {sha} from '../sound-asset-pipeline/rights.mjs'
const bytes=Buffer.byteLength
const check=text=>{
  if(bytes(text)>65536)throw RangeError('unsplittable music field')
  return text
}

// Only split lists at element boundaries. A page carries its own identity
// and ordinal even when two adjacent portions contain identical markers.
export function packMusic(sound,records){
  const details={},summaries=[]
  let rows=[],length=2
  const flush=()=>{
    const raw=check(JSON.stringify(rows))
    summaries.push({hash:sha(raw),raw});rows=[];length=2
  }
  for(const {summary,track} of [...records].sort((a,b)=>a.summary.id<b.summary.id?-1:1)){
    const {id,revision}=summary,pages=[]
    const wrap=data=>JSON.stringify({id,revision,ordinal:pages.length,data})
    let data='{'
    function finish(){
      const raw=check(wrap(data)),hash=sha(raw)
      pages.push(hash);details[hash]=raw;data=''
    }
    let budget=65000
    function append(token){
      const n=bytes(JSON.stringify(token))
      if(n>budget){finish();budget=65000}
      data+=token;budget-=n
    }
    Object.entries(track).forEach(([key,value],i)=>{
      append((i?',':'')+JSON.stringify(key)+':')
      if(Array.isArray(value)){
        append('[')
        value.forEach((v,j)=>append((j?',':'')+JSON.stringify(v)))
        append(']')
      }else append(JSON.stringify(value))
    })
    append('}');finish()
    const row={...summary,pages},cost=bytes(JSON.stringify(row))+1
    if(length+cost>65536&&rows.length)flush()
    rows.push(row);length+=cost
  }
  if(rows.length)flush()
  return {sound,release:sha(JSON.stringify([sound,summaries.map(p=>p.hash)])),summaries,details}
}
