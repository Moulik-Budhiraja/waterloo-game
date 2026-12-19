import {appendFileSync,writeFileSync} from 'node:fs'

// EBML with one time-stamped SimpleBlock per cluster. Cue positions are
// relative to the first byte of the segment payload.
const hex=s=>Buffer.from(s,'hex')
function uint(n){
 const b=Buffer.alloc(8)
 b.writeBigUInt64BE(BigInt(n))
 return b.subarray(n?b.findIndex(x=>x):7)
}
function element(id,...children){
 const data=Buffer.concat(children),size=Buffer.alloc(4)
 size.writeUInt32BE(0x10000000+data.length)
 return Buffer.concat([hex(id),size,data])
}
const number=(id,n)=>element(id,uint(n))
export function movie(file,[w,h],count){
 const header=element('1a45dfa3',number('4286',1),number('42f7',1),number('42f2',4),number('42f3',8),
  element('4282',Buffer.from('webm')),number('4287',2),number('4285',2))
 const duration=Buffer.alloc(8)
 duration.writeDoubleBE(count*1000/30)
 const app=Buffer.from('Waterloo')
 const info=element('1549a966',number('2ad7b1',1000000),element('4489',duration),element('4d80',app),element('5741',app))
 const tracks=element('1654ae6b',element('ae',number('d7',1),number('73c5',1),number('83',1),
  element('86',Buffer.from('V_VP8')),number('23e383',33333333),element('e0',number('b0',w),number('ba',h))))
 const prefix=Buffer.concat([header,hex('1853806701ffffffffffffff')])
 writeFileSync(file,Buffer.concat([prefix,info,tracks]))
 let position=info.length+tracks.length,index=0
 const cues=[]
 return {
  append({timestamp,key,data}){
   if(timestamp!==Math.round(index++*1e6/30))throw Error('Incorrect VP8 timestamp')
   const ms=Math.round(timestamp/1000)
   if(key)cues.push(element('bb',number('b3',ms),element('b7',number('f7',1),number('f1',position))))
   const block=element('a3',hex(key?'81000080':'81000000'),Buffer.from(data,'base64'))
   const cluster=element('1f43b675',number('e7',ms),block)
   appendFileSync(file,cluster)
   position+=cluster.length
  },
  async finish(page){
   if(index!==count||!cues.length)throw Error('Missing encoded frames')
   appendFileSync(file,element('1c53bb6b',...cues))
   await page.locator('input').setInputFiles(file)
   await page.evaluate(verify,{w,h,count,start:prefix.length+info.length+tracks.length})
  }
 }
}

export async function initialize({width,height,bitrate,ids}){
 const config={codec:'vp8',width,height,bitrate,framerate:30,latencyMode:'realtime'}
 if(!(await VideoEncoder.isConfigSupported(config)).supported)throw Error('Unsupported VP8 configuration')
 document.body.innerHTML='<input type="file">'
 window.framesPending=new Map()
 window.streams=new Map()
 for(const id of ids){
  const state={chunks:[]}
  state.encoder=new VideoEncoder({
   error:e=>state.error=e,
   output:chunk=>{
    const bytes=new Uint8Array(chunk.byteLength)
    chunk.copyTo(bytes)
    let binary=''
    for(let i=0;i<bytes.length;i+=32768)binary+=String.fromCharCode(...bytes.subarray(i,i+32768))
    state.chunks.push({timestamp:chunk.timestamp,key:chunk.type==='key',data:btoa(binary)})
   }
  })
  state.encoder.configure(config)
  streams.set(id,state)
 }
}
export async function stageFrame({serial,index,png}){
 if(framesPending.size>=2)throw Error('Raw queue full')
 const image=await createImageBitmap(new Blob([Uint8Array.fromBase64(png)],{type:'image/png'}))
 const time=i=>Math.round(i*1e6/30)
 try{
  framesPending.set(serial,new VideoFrame(image,{timestamp:time(index),duration:time(index+1)-time(index)}))
 }finally{image.close()}
 return framesPending.size
}
export async function encode({id,serial,index}){
 const state=streams.get(id),encoder=state.encoder
 if(serial){
  const frame=framesPending.get(serial)
  framesPending.delete(serial)
  try{encoder.encode(frame,{keyFrame:index%30===0})}finally{frame.close()}
  if(encoder.encodeQueueSize>=2)await new Promise(resolve=>encoder.addEventListener('dequeue',resolve,{once:true}))
 }else{
  await encoder.flush()
  encoder.close()
 }
 if(state.error)throw state.error
 return state.chunks.splice(0)
}

async function verify({w,h,count,start}){
 const file=document.querySelector('input').files[0]
 let frames=0,error
 const decoder=new VideoDecoder({error:e=>error=e,output:f=>{
  if(f.displayWidth!==w||f.displayHeight!==h||f.timestamp!==Math.round(frames*1000/30)*1000)error=Error('Decoded frame mismatch '+frames)
  frames++
  f.close()
 }})
 decoder.configure({codec:'vp8'})
 try{
  let offset=start
  for(let i=0;i<count;i++){
   const head=new DataView(await file.slice(offset,offset+32).arrayBuffer())
   const size=at=>head.getUint32(at)&0xfffffff
   if(head.getUint32(0)!==0x1f43b675||head.getUint8(8)!==0xe7)throw Error('Invalid cluster')
   const block=13+size(9)
   let ms=0
   for(let j=13;j<block;j++)ms=ms*256+head.getUint8(j)
   if(ms!==Math.round(i*1000/30)||head.getUint8(block)!==0xa3)throw Error('Invalid WebM time')
   const data=await file.slice(offset+block+9,offset+8+size(4)).arrayBuffer()
   decoder.decode(new EncodedVideoChunk({type:head.getUint8(block+8)&128?'key':'delta',timestamp:ms*1000,data}))
   offset+=8+size(4)
   if(decoder.decodeQueueSize>16)await new Promise(resolve=>decoder.addEventListener('dequeue',resolve,{once:true}))
   if(i%120===119)await window.verifiedBatch()
   if(error)throw error
  }
  await decoder.flush()
  if(error||frames!==count)throw error??Error('Decoded count '+frames)
 }finally{if(decoder.state!=='closed')decoder.close()}
 const video=document.createElement('video')
 video.src=URL.createObjectURL(file)
 try{
  await new Promise((resolve,reject)=>{video.onloadeddata=resolve;video.onerror=()=>reject(Error(video.error.message))})
  if(video.videoWidth!==w||video.videoHeight!==h||Math.abs(video.duration-count/30)>.001)throw Error('WebM dimensions or duration')
  await new Promise((resolve,reject)=>{
   video.onseeked=resolve
   video.onerror=()=>reject(Error('WebM seek failed'))
   video.currentTime=(count-.5)/30
  })
  if(video.readyState<2||video.currentTime<Math.round((count-1)*1000/30)/1000)throw Error('Last frame unavailable')
 }finally{URL.revokeObjectURL(video.src)}
}
