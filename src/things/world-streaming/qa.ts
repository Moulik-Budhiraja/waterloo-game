import type {Session} from './ground.ts'
import {key,select,type Position} from './index.ts'

export function controls(s:Session){
  const trace:unknown[]=[]
  let release=()=>{},reject=()=>{},held=Promise.resolve(),started=()=>{}
  let disposed=0,attempts=0
  const subscribe=()=>{
    for(const event of ['request','progress','staged','entering','ready','leaving','removed','cancelled','failed'] as const)
      s.world.on(event,n=>trace.push(n))
  }
  subscribe()
  return {
    key,select,trace,subscribe,
    reference(data:Awaited<ReturnType<Session['aerial']>>){s.aerial=async()=>data},
    async auditTown(){
      const {version,families}=await (await fetch('/assets/things/world-streaming/catalogue.json')).json()
      if(version!==s.world.version)throw Error('Audit version')
      const r=(window as any).walk.residents.service
      type Town=import('../../household.ts').Town
      const missing=(families as Town[]).filter(b=>!r.resolve('town',b.people[0].id))
      if(missing.length)r.identityPage({
        people:missing.flatMap(b=>b.people),households:missing.flatMap(b=>b.households),
        fleet:missing.flatMap(b=>b.fleet),edges:missing.flatMap(b=>b.edges)
      })
    },
    revise:(tag:number,revision:number,time:number,absent=false)=>s.local!.revise(tag,revision,time,absent),
    fault(layer?:string){if(s.local)s.local.fault=layer},
    holdRoom(phase:string){
      held=new Promise<void>(r=>started=r)
      const gate=new Promise<void>((r,f)=>{release=r;reject=()=>f(Error('Held '+phase))})
      s.local!.hold=async step=>{
        if(step!==phase)return
        s.local!.hold=undefined;started();await gate
      }
      return held
    },
    async inspect(k:import('./index.ts').AreaKey){
      const ticket=s.world.previewPage(k)
      try{
        await ticket.staged
        const g=ticket.sample(k,'ground') as {height:Int16Array}
        const digest=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',g.height.buffer as ArrayBuffer)))
        return {digest,shells:ticket.sample(k,'shells'),people:ticket.sample(k,'people')}
      }finally{ticket.cancel()}
    },
    prepare:(target:Position)=>s.world.prepare(target,'flight'),
    setCase(){(window as any).walk.freeze()},
    hold(stale=true){
      held=new Promise<void>(r=>started=r)
      const gate=new Promise<void>((r,f)=>{release=r;reject=()=>f(Error('Late rejection'))})
      s.gate=async(k,signal,image)=>{
        if(k!=='4_1')return
        attempts++
        s.gate=undefined
        image!.addEventListener('dispose',()=>disposed++)
        started()
        await gate
        if(stale&&!signal.aborted)throw Error('Old ticket still active')
      }
      return held
    },
    release:()=>release(),reject:()=>reject(),
    advance:(n:number)=>{for(let i=0;i<n;i++)(window as any).walk.update(1/60)},
    fullDetail(){for(const t of s.terrain!.tiles.values())t.mesh.visible=true},
    async drain(){
      await new Promise(r=>queueMicrotask(()=>r(null)))
      await Promise.all(s.terrain?.pending.values()??[])
      while(s.world.stats().jobs)await new Promise(r=>setTimeout(r,0))
    },
    stats:()=>({...s.world.stats(),attempts,disposed,keys:s.world.current()?.keys,bytes:[...s.ground.pages.values()].reduce((a,p)=>a+p.height.buffer.byteLength,0)})
  }
}
