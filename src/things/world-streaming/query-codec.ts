// The sparse survey contains per-word rank offsets, signed centimetres
// and sorted cover keys. Transmit masks and residual byte planes. Restore
// the exact original lookup table before any synchronous terrain query.
const width=1825,words=Math.ceil(width*width/32),first=8+8*words
export function convertQueries(input:ArrayBuffer,decode:boolean){
  const src=new DataView(input),end=src.getUint32(0,true),cover=src.getUint32(4,true)
  const n=(end-first)/2,raw=end+cover*5,packed=raw-4*words
  if(!Number.isInteger(n)||n<0||n>width*width||cover>3584*7168||
    input.byteLength!==(decode?packed:raw))throw Error('Invalid survey layout')
  const result=new ArrayBuffer(decode?raw:packed),dst=new DataView(result)
  dst.setUint32(0,end,true);dst.setUint32(4,cover,true)
  const original=decode?dst:src,wire=decode?src:dst
  const above=new Int16Array(width),valid=new Uint8Array(width)
  const start=8+4*words
  let j=0,x=0
  for(let i=0;i<words;i++){
    const offset=8+8*i,at=8+4*i
    const mask=decode?src.getUint32(at,true):src.getUint32(offset,true)
    if(decode){
      dst.setUint32(offset,mask,true)
      dst.setUint32(offset+4,first+2*j,true)
    }else{
      if(src.getUint32(offset+4,true)!==first+2*j)throw Error('Invalid survey rank')
      dst.setUint32(at,mask,true)
    }
    for(let b=0;b<32;b++){
      if(mask&(1<<b)){
        if(j>=n||32*i+b>=width*width)throw Error('Invalid survey mask')
        const predictor=valid[x]?above[x]:x&&valid[x-1]?above[x-1]:0
        const p=first+2*j,k=start+j
        if(decode){
          const delta=wire.getUint8(k)|(wire.getUint8(k+n)<<8)
          original.setInt16(p,delta+predictor,true)
        }else{
          const delta=original.getInt16(p,true)-predictor
          wire.setUint8(k,delta);wire.setUint8(k+n,delta>>8)
        }
        above[x]=original.getInt16(p,true);valid[x]=1;j++
      }else valid[x]=0
      if(++x===width)x=0
    }
  }
  if(j!==n)throw Error('Invalid survey count')
  let key=0
  const runs=start+2*n
  for(let i=0;i<cover;i++){
    const p=end+i*5,k=runs+i
    if(decode){
      let delta=0
      for(let b=0;b<4;b++)delta+=wire.getUint8(k+b*cover)*2**(8*b)
      key+=delta
      if(key>=3584*7168)throw Error('Invalid survey cover')
      original.setUint32(p,key,true);original.setUint8(p+4,wire.getUint8(k+4*cover))
    }else{
      const next=original.getUint32(p,true)
      if(next<key||next>=3584*7168)throw Error('Invalid survey order')
      for(let b=0;b<4;b++)wire.setUint8(k+b*cover,(next-key)>>>(8*b))
      wire.setUint8(k+4*cover,original.getUint8(p+4));key=next
    }
  }
  return result
}
