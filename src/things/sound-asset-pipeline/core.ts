import type {Delivery} from './index.ts'

export type Profile=Readonly<{decoded:number,trim:readonly number[],trimmed:number,channels:number}>
export function validateFrames(p:Profile,length:number,channels:number,rate:number){
  const [start,end]=p.trim
  if(rate!==48000||channels!==p.channels||length!==p.decoded||p.trim.length!==2||
    ![start,end,length].every(Number.isSafeInteger)||start<0||end>length||end<=start||end-start!==p.trimmed)
    throw RangeError('Unrecognised decoder profile')
}

export function trimBuffer(buffer:AudioBuffer,p:Profile){
  validateFrames(p,buffer.length,buffer.numberOfChannels,buffer.sampleRate)
  if(p.trimmed===buffer.length)return buffer
  const cut=new AudioBuffer({numberOfChannels:p.channels,length:p.trimmed,sampleRate:48000})
  for(let c=0;c<p.channels;c++)cut.copyToChannel(buffer.getChannelData(c).subarray(p.trim[0],p.trim[1]),c)
  return cut
}

// All retries share these slots. In particular aborting an AudioContext does
// not imply that the offline decoder has already returned its allocation.
class Slots {
  limit:number
  active=0
  peak=0
  private waiting=new Set<()=>void>()
  constructor(limit:number){this.limit=limit}
  async use<T>(signal:AbortSignal,run:()=>Promise<T>){
    signal.throwIfAborted()
    if(this.active===this.limit)await new Promise<void>((resolve,reject)=>{
      const enter=()=>{signal.removeEventListener('abort',cancel);resolve()}
      const cancel=()=>{this.waiting.delete(enter);reject(signal.reason)}
      signal.addEventListener('abort',cancel,{once:true})
      this.waiting.add(enter)
    })
    else this.active++
    this.peak=Math.max(this.peak,this.active)
    try{signal.throwIfAborted();return await run()}
    finally{
      const next=this.waiting.values().next().value
      if(next){this.waiting.delete(next);next()}
      else this.active--
    }
  }
}

export async function payload(d:Delivery,signal:AbortSignal,count:(n:number)=>void){
  const response=await fetch('/'+d.path,{signal})
  signal.throwIfAborted()
  if(!response.ok||!response.body)throw Error('Missing audio '+d.assetId)
  const length=response.headers.get('content-length')
  if(length!==null&&Number(length)!==d.bytes)throw Error('Wrong size '+d.path)
  const reader=response.body.getReader(),data=new Uint8Array(d.bytes)
  let offset=0,finished=false
  try{
    for(;;){
      const {done,value}=await reader.read()
      signal.throwIfAborted()
      if(done){finished=true;break}
      count(value.length)
      if(offset+value.length>d.bytes)throw Error('Excess audio '+d.path)
      data.set(value,offset);offset+=value.length
    }
  }finally{if(!finished)void reader.cancel().catch(()=>{})}
  if(offset!==d.bytes)throw Error('Short audio '+d.path)
  const hash=await crypto.subtle.digest('SHA-256',data)
  signal.throwIfAborted()
  if(Array.from(new Uint8Array(hash),b=>b.toString(16).padStart(2,'0')).join('')!==d.digest)
    throw Error('Integrity failure '+d.path)
  return data.buffer
}

export class CoreLoads {
  private fetches=new Slots(4)
  private decodes=new Slots(2)
  private wire=0
  private reserved=0
  private encoded=0
  private maxPCM=0
  private maxEncoded=0
  private resident=0
  private settling=new Set<()=>void>()
  private waitForDecode(signal:AbortSignal){
    return new Promise<void>((resolve,reject)=>{
      const done=()=>{signal.removeEventListener('abort',cancel);resolve()}
      const cancel=()=>{this.settling.delete(done);reject(signal.reason)}
      this.settling.add(done)
      signal.addEventListener('abort',cancel,{once:true})
    })
  }
  stats(){
    return {wire:this.wire,resident:this.resident,reserved:this.reserved,encoded:this.encoded,
      fetches:this.fetches.active,decodes:this.decodes.active,maxFetch:this.fetches.peak,
      maxDecode:this.decodes.peak,maxPCM:this.maxPCM,maxEncoded:this.maxEncoded}
  }
  async load(d:Delivery,signal:AbortSignal,validate:()=>void){
    validate()
    // During a residual cut both the raw decode and new buffer exist.
    const size=(d.decoded+(d.decoded===d.trimmed?0:d.trimmed))*d.channels*4
    if(d.bytes>1000000||this.encoded+d.bytes>6000000||size>36000000)throw Error('Audio budget '+d.path)
    this.encoded+=d.bytes
    this.maxEncoded=Math.max(this.maxEncoded,this.encoded)
    try{
      const data=await this.fetches.use(signal,()=>payload(d,signal,n=>this.wire+=n))
      validate()
      return await this.decodes.use(signal,async()=>{
        validate()
        while(this.resident+this.reserved+size>36000000){
          if(!this.reserved)throw Error('Core PCM budget '+d.path)
          await this.waitForDecode(signal)
          validate()
        }
        this.reserved+=size
        this.maxPCM=Math.max(this.maxPCM,this.resident+this.reserved)
        try{
          let raw:AudioBuffer
          try{raw=await new OfflineAudioContext(1,1,48000).decodeAudioData(data)}
          catch(error){validate();throw new CodecError(d.path+' '+String(error))}
          validate()
          const buffer=trimBuffer(raw,d)
          const bytes=buffer.length*buffer.numberOfChannels*4
          this.resident+=bytes
          signal.addEventListener('abort',()=>{this.resident-=bytes},{once:true})
          return buffer
        }finally{
          this.reserved-=size
          for(const done of this.settling)done()
          this.settling.clear()
        }
      })
    }finally{this.encoded-=d.bytes}
  }
}

// Short independent encodings share one revision and one deadline. Integrity,
// expiry, abort and network errors are terminal, never excuses to fall back.
export class CodecError extends Error {}
export async function rendition<T>(rows:readonly Delivery[],signal:AbortSignal,attempt:(d:Delivery)=>Promise<T>){
  if(!rows.length||rows.some(d=>d.status!=='reviewed'||d.assetId!==rows[0].assetId||
    d.revision!==rows[0].revision||d.trimmed!==rows[0].trimmed||d.channels!==rows[0].channels))
    throw Error('Invalid alternative renditions')
  const sorted=[...rows].sort((a,b)=>a.bytes-b.bytes||(a.path<b.path?-1:a.path>b.path?1:0))
  for(const d of sorted.slice(0,2)){
    signal.throwIfAborted()
    try{
      const result=await attempt(d)
      signal.throwIfAborted()
      return result
    }catch(error){
      if(!(error instanceof CodecError))throw error
    }
  }
  throw new CodecError('No supported audio encoding')
}
