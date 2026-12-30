// Time is active simulation time. Never remove the previous generation while
// decoding, waiting for a safe stand or failing a material refresh.
type Loan={release():void}
type Stage={decode(signal:AbortSignal):Promise<Loan>,materials(signal:AbortSignal):Promise<boolean>,
 clear():boolean,commit(loan:Loan):void}
type Event={id:string,generation:number,reason:string}
export function streaming(){
 let serial=0
 const waiting=new Map<string,ReturnType<typeof start>>(),current=new Map<string,Loan>()
 const listeners=new Set<(e:Event)=>void>()
 function start(id:string,q:Stage){
  const generation=++serial,controller=new AbortController()
  let elapsed=0,next=8000,ready=false,closed=false
  let art:Loan|undefined,refresh:AbortController|undefined
  function finish(reason:string){
   if(closed)return
   closed=true
   waiting.delete(id)
   controller.abort();refresh?.abort();art?.release()
   for(const fn of [...listeners])try{fn({id,generation,reason})}catch{/* isolate observers */}
  }
  function publish(){
   if(closed||!art||!ready)return
   try{if(!q.clear())return;q.commit(art)}catch{return finish('commit failed')}
   const old=current.get(id)
   current.set(id,art);art=undefined
   old?.release();finish('ready')
  }
  function material(){
   const token=refresh=new AbortController()
   Promise.resolve().then(()=>q.materials(token.signal)).catch(()=>false).then(ok=>{
    if(closed||token.signal.aborted)return
    if(ok){ready=true;publish()}
   })
  }
  function begin(){
   material()
   Promise.resolve().then(()=>q.decode(controller.signal)).then(value=>{
    if(closed)return value.release()
    art=value;publish()
   },()=>finish('decode failed'))
  }
  function advance(ms:number){
   elapsed+=ms
   if(elapsed>=45000)return finish('timeout')
   while(!ready&&elapsed>=next){
    if(next===8000){refresh?.abort();next=10000}
    else if(next===10000){material();next=18000}
    else return finish('materials failed')
   }
   publish()
  }
  return {generation,begin,finish,advance}
 }
 function stage(id:string,q:Stage){
  waiting.get(id)?.finish('superseded')
  const job=start(id,q)
  waiting.set(id,job);job.begin()
  return job.generation
 }
 function evict(id:string){
  waiting.get(id)?.finish('evicted')
  current.get(id)?.release();current.delete(id)
 }
 return {stage,evict,advance(ms:number){for(const job of [...waiting.values()])job.advance(ms)},
  on(fn:(e:Event)=>void){listeners.add(fn);return ()=>listeners.delete(fn)},
  stats:()=>({pending:waiting.size,loaded:current.size,listeners:listeners.size}),
  dispose(){listeners.clear();for(const id of new Set([...waiting.keys(),...current.keys()]))evict(id)}}
}
