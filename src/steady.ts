// The campus arrives as hundreds of files, requested from about a hundred
// places and by Three's loaders. One dropped connection must not fail any
// of them for good, so page start wraps fetch once, for static files only.
const TICK=5000,QUIET=4,ALONE=18,STRIKES=8,PATIENCE=300000
const waiting=new Set<()=>void>(),watchers=new Set<()=>void>()
let arrivals=0,heard=0,images=0,struggling=0,lost=false,down=false

// The file exists as far as anyone knows, but the network or server would
// not deliver it. Worth asking again, unlike a 404 or a failed digest.
export class Unreachable extends Error{override name='Unreachable'}
export function unreachable(error:unknown):boolean{
  for(let e=error;e instanceof Error;e=e.cause)if(e instanceof Unreachable)return true
  return false
}

function review(){
  const now=lost&&struggling>0
  if(now===down)return
  down=now
  for(const check of [...watchers])check()
}
function arrived(){
  arrivals++;heard=performance.now()
  if(!lost)return
  lost=false;review()
  // One answer means the link is back, so stop waiting for it.
  for(const wake of [...waiting])wake()
}
// Report an outage once it has lasted this long, and its end if reported.
export function watchLink(after:number,fn:(down:boolean)=>void){
  let timer:ReturnType<typeof setTimeout>|undefined,told=false
  const check=()=>{
    if(down)timer??=setTimeout(()=>{told=true;fn(true)},after)
    else{
      clearTimeout(timer);timer=undefined
      if(told){told=false;fn(false)}
    }
  }
  watchers.add(check);check()
  return ()=>{clearTimeout(timer);watchers.delete(check)}
}
function pause(n:number,wakeable:boolean,signal?:AbortSignal|null){
  // Quick at first. A server that has been gone for a minute gets a rest.
  const ms=Math.min(n<20?4000:15000,250*2**n)*(.5+Math.random()/2)
  return new Promise<void>((resolve,reject)=>{
    const end=()=>{
      clearTimeout(timer);waiting.delete(end);signal?.removeEventListener('abort',end)
      if(signal?.aborted)reject(signal.reason)
      else resolve()
    }
    const timer=setTimeout(end,ms)
    if(wakeable)waiting.add(end)
    signal?.addEventListener('abort',end)
    if(signal?.aborted)end()
  })
}
// Ask until it works. A failure only counts against the file itself when the
// link has delivered anything since the last one, or when the server answered 5xx.
async function persist(name:string,signal:AbortSignal|null|undefined,attempt:(n:number)=>Promise<Response>){
  const began=performance.now()
  let strikes=0,failed=false,before=arrivals
  try{
    for(let n=0;;n++){
      signal?.throwIfAborted()
      const counted=strikes
      let error:unknown
      try{
        const r=await attempt(n)
        if(r.status<500)return r
        void r.body?.cancel().catch(()=>{})
        error=Error('HTTP '+r.status);strikes++
      }catch(e){
        if(signal?.aborted)throw e
        error=e
        if(arrivals!==before)strikes++
      }
      before=arrivals
      if(!failed){failed=true;struggling++}
      if(strikes>=STRIKES||performance.now()-Math.max(began,heard)>PATIENCE)throw new Unreachable(name+' '+error,{cause:error})
      lost=true;review()
      // A busy server or a blocked file must sit out its whole backoff.
      await pause(n,strikes===counted,signal)
    }
  }finally{
    if(failed){struggling--;review()}
  }
}

export function steady(base:typeof fetch,origin=location.origin):typeof fetch{
  return async(input,init)=>{
    const request=input instanceof Request?input:undefined
    const url=new URL(request?.url??String(input),origin)
    // Leave live data, such as /conditions, to callers with their own rules.
    if(url.origin!==origin||!url.protocol.startsWith('http')||!/\.\w+$/.test(url.pathname)||
      (init?.method??request?.method??'GET')!=='GET')return base(input,init)
    const signal=init?.signal??request?.signal
    const get=(more?:RequestInit)=>persist(url.pathname,signal,async()=>{
      const stall=new AbortController()
      let own=0,seen=-1,mine=-1,quiet=0,alone=0
      // A request can wait minutes behind others on a slow link. Only give up
      // on it when nothing at all arrives, or when it alone has stopped.
      // Counting ticks means a sleeping laptop is not mistaken for a stall.
      const timer=setInterval(()=>{
        quiet=images||arrivals!==seen?0:quiet+1
        alone=own!==mine?0:alone+1
        seen=arrivals;mine=own
        if(quiet>=QUIET||alone>=ALONE)stall.abort(Error('Stalled'))
      },TICK)
      try{
        const r=await base(input,{...init,...more,signal:signal?AbortSignal.any([signal,stall.signal]):stall.signal})
        if(r.status>=500)return r
        own++;arrived()
        if(!r.ok||!r.body)return r
        // A body can break off too. Hold it here until it is complete.
        const reader=r.body.getReader(),chunks:Uint8Array<ArrayBuffer>[]=[]
        for(;;){
          const {done,value}=await reader.read()
          if(done)break
          chunks.push(value);own++;arrived()
        }
        chunks.reverse()
        return new Response(new ReadableStream({pull(c){
          const chunk=chunks.pop()
          if(chunk)c.enqueue(chunk)
          else c.close()
        }}),{status:r.status,statusText:r.statusText,headers:r.headers})
      }finally{clearInterval(timer)}
    })
    const wanted=init?.integrity
    if(!wanted?.startsWith('sha256-'))return get()
    // The browser reports a failed digest exactly like a lost connection.
    // Check it here, so a damaged file is final after one uncached try.
    for(const cache of [init?.cache,'reload'] as const){
      const r=await get({integrity:'',cache})
      if(!r.ok||await digest(r.clone())===wanted)return r
    }
    throw Error('Integrity '+url.pathname)
  }
}
async function digest(r:Response){
  return 'sha256-'+btoa(String.fromCharCode(...new Uint8Array(await crypto.subtle.digest('SHA-256',await r.arrayBuffer()))))
}
// Three loads plain pictures through <img>, which fetch never sees and whose
// errors say nothing. Ask for the same file with fetch to find out: that
// waits for a lost link, and ends here when the file is missing.
export async function steadyImage<T>(url:string,load:(url:string)=>Promise<T>){
  for(let n=0;;n++){
    images++
    try{
      const image=await load(url)
      arrived()
      return image
    }catch(error){
      if(n>=3)throw error
    }finally{images--}
    const r=await fetch(url)
    if(!r.ok)throw Error(url+' HTTP '+r.status)
  }
}
export function install(){
  globalThis.fetch=steady(globalThis.fetch.bind(globalThis))
  window.addEventListener('online',()=>{for(const wake of [...waiting])wake()})
}
