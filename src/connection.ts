// A dropped connection fails every open request at once, a stalled one fails
// none of them, and a slow one needs minutes. Time each request by whether
// bytes still arrive, and repeat the ones the connection lost.
const first=250,slowest=2000
// Pulses, one a second. Counting them instead of reading a clock means a long
// frame, a throttled hidden tab or a sleeping laptop never looks like silence.
const silent=15,hopeless=90
export class ConnectionError extends Error{name='ConnectionError'}
export function dropped(error:unknown){
 for(let e=error,n=0;e instanceof Error&&n<8;e=e.cause,n++)if(e.name==='ConnectionError')return true
 return false
}

type Call={steady:boolean,idle:number,started:boolean,limit:number,best:number,faults:number,stop:(e:unknown)=>void,go?:()=>void,later?:ReturnType<typeof setTimeout>}
const call=(steady:boolean):Call=>({steady,idle:0,started:false,limit:silent,best:0,faults:0,stop(){}})
const open=new Set<Call>(),held=new Set<Call>()
let down=false,delay=first,probe:Call|undefined
let timer:ReturnType<typeof setTimeout>|undefined,pulse:ReturnType<typeof setInterval>|undefined
let quiet=0,stuck=0,leases=0
let native:typeof fetch|undefined,watch:((waiting:boolean)=>void)|undefined,waiting=false
const patient=(c:Call)=>!!native||c.steady&&!leases

function show(value:boolean){
 if(waiting===value)return
 waiting=value
 watch?.(value)
}
function beat(){
 quiet++;stuck++
 show(down||quiet>=5)
 if(native&&stuck>=hopeless){
  for(const c of [...open,...held])c.stop(new ConnectionError('No progress'))
  return
 }
 // HTTP/1.1 queues requests inside the browser. One with no reply yet can be
 // waiting its turn, so it has only stalled once nothing else arrives either.
 for(const c of [...open])if(++c.idle>=c.limit&&(c.started||quiet>=c.limit)){
  c.limit=Math.min(60,c.limit*2)
  c.stop(new ConnectionError('Stalled'))
 }
}
function settle(){
 if(open.size||held.size){
  if(pulse===undefined){quiet=stuck=0;pulse=setInterval(beat,1000)}
 }else{
  clearInterval(pulse);pulse=undefined
  clearTimeout(timer);timer=undefined
  down=false;delay=first
  show(false)
 }
}
// One request at a time tests a lost connection, in turn so that a single bad
// address cannot keep the rest waiting. Its first answer lets them all go.
function arm(){
 if(!down||probe||timer!==undefined)return
 timer=setTimeout(()=>{
  timer=undefined
  probe=[...held].find(c=>!c.later)
  probe?.go!()
 },delay)
}
function heard(c:Call,size=0){
 c.idle=quiet=0;c.started=true
 if(size>c.best){c.best=size;c.faults=stuck=0}
 if(!down)return
 down=false;probe=undefined;delay=first
 clearTimeout(timer);timer=undefined
 show(false)
 for(const c of [...held])if(!c.later)c.go!()
}
function lost(c:Call){
 if(probe===c){probe=undefined;delay=Math.min(slowest,delay*2)}
 // Failing again after others got through says more about this address than
 // the connection, so from then on it waits alone.
 else if(!down&&++c.faults<2)down=true
}
function hold(c:Call,signal?:AbortSignal){
 return new Promise<void>((resolve,reject)=>{
  const cancel=()=>c.stop(signal!.reason)
  const end=()=>{
   signal?.removeEventListener('abort',cancel)
   clearTimeout(c.later);c.later=undefined
   held.delete(c)
  }
  c.go=()=>{end();resolve()}
  c.stop=e=>{end();reject(e)}
  signal?.addEventListener('abort',cancel,{once:true})
  held.add(c)
  if(c.faults>1)c.later=setTimeout(c.go,Math.min(slowest,first*2**c.faults))
  else arm()
 })
}
globalThis.addEventListener?.('online',()=>{
 if(!down||probe)return
 clearTimeout(timer);timer=undefined
 delay=0;arm();delay=first
})

async function exact(chunks:Uint8Array<ArrayBuffer>[],integrity:string){
 const at=integrity.indexOf('-'),bytes=await new Blob(chunks).arrayBuffer()
 const hash=new Uint8Array(await crypto.subtle.digest(integrity.slice(0,at).replace('sha','SHA-'),bytes))
 return btoa(String.fromCharCode(...hash))===integrity.slice(at+1)
}
async function attempt(c:Call,input:RequestInfo|URL,init:RequestInit,signal:AbortSignal,again:boolean){
 // The browser reports a wrong digest and a lost connection as the same
 // error. Check a repeat here, where the two can be told apart.
 const {integrity,...rest}=init
 const fail=(e:unknown):never=>{
  if(signal.aborted)throw signal.reason
  if((e as Error)?.name==='AbortError')throw e
  throw new ConnectionError(e instanceof Error?e.message:String(e),{cause:e})
 }
 let response:Response
 try{response=await (native??fetch)(input,{...again?rest:init,signal})}catch(e){return fail(e)}
 // A gateway answers for a server that is restarting.
 if(response.status>=502){
  void response.body?.cancel().catch(()=>{})
  throw new ConnectionError('HTTP '+response.status)
 }
 heard(c)
 if(response.status!==200||!response.body?.getReader)return response
 const reader=response.body.getReader(),chunks:Uint8Array<ArrayBuffer>[]=[]
 let size=0
 for(;;){
  const {done,value}=await reader.read().catch(fail)
  if(done)break
  chunks.push(value)
  heard(c,size+=value.length)
 }
 const {headers,status,statusText}=response
 if(!headers.get('content-encoding')&&size<Number(headers.get('content-length')))throw new ConnectionError('Incomplete response')
 if(again&&integrity&&!await exact(chunks,integrity))throw Error('Integrity '+(input instanceof Request?input.url:input))
 // Hand over one piece at a time so a large file is never held twice.
 let next=0
 return new Response(new ReadableStream({pull(out){
  if(next===chunks.length)return out.close()
  out.enqueue(chunks[next]);chunks[next++]=undefined!
 }}),{headers,status,statusText})
}
// Like fetch, but the body has arrived in full before this resolves. Every
// request is given up after a silence. A steady one is then repeated for as
// long as the caller wants it. Replies such as 404 are returned at once.
export async function request(input:RequestInfo|URL,init:RequestInit={},steady=false){
 const signal=init.signal??(input instanceof Request?input.signal:undefined)
 const c=call(steady)
 try{
  for(let again=false;;again=true){
   signal?.throwIfAborted()
   if((down||c.faults>1)&&patient(c))await hold(c,signal)
   const ctrl=new AbortController()
   c.idle=0;c.started=false;c.stop=e=>ctrl.abort(e)
   open.add(c);settle()
   try{
    return await attempt(c,input,init,signal?AbortSignal.any([signal,ctrl.signal]):ctrl.signal,again)
   }catch(error){
    if(!(error instanceof ConnectionError)||signal?.aborted)throw error
    lost(c)
    if(!patient(c)||native&&stuck>=hopeless)throw error
   }finally{open.delete(c)}
  }
 }finally{
  if(probe===c)probe=undefined
  arm();settle()
 }
}
// An answer now beats a delayed one. Until released, steady requests fail on
// the first loss, including any already waiting for the connection.
export function failFast(){
 leases++
 for(const c of [...held])if(!patient(c))c.stop(new ConnectionError('Offline'))
 let active=true
 return ()=>{if(active){active=false;leases--}}
}
// Every loader goes through here until the world is ready, including Three's
// own. Afterwards each caller decides, as most play better without an asset.
export function steadyLoading(onWait:(waiting:boolean)=>void){
 const base=native=globalThis.fetch
 watch=onWait
 globalThis.fetch=(input,init)=>{
  if(native!==base)return base(input,init)
  const url=new URL(input instanceof Request?input.url:input,location.href)
  const method=init?.method??(input instanceof Request?input.method:'GET')
  const file=url.origin===location.origin&&method==='GET'&&/\.\w+$/.test(url.pathname)
  return file?request(input,init):base(input,init)
 }
 return ()=>{
  if(native!==base)return
  globalThis.fetch=base
  show(false)
  native=watch=undefined
 }
}
// The browser loads fonts itself and shows no progress. Give up on one that is
// still silent when everything else is, so the caller can fetch it directly.
export async function guarded<T>(work:Promise<T>){
 const c=call(false)
 try{
  return await Promise.race([work,new Promise<never>((_,reject)=>{c.stop=reject;open.add(c);settle()})])
 }finally{open.delete(c);settle()}
}
// An image element reports neither progress nor a reason for failing.
export async function picture<T>(loader:{loadAsync(url:string):Promise<T>},url:string,steady=false){
 const response=await request(url,{priority:'low'},steady)
 if(!response.ok)throw Error(url+' HTTP '+response.status)
 const local=URL.createObjectURL(await response.blob())
 try{return await loader.loadAsync(local)}finally{URL.revokeObjectURL(local)}
}
