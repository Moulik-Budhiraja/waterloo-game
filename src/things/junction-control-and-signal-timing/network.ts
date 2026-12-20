import type {Controller,Role,Ticket} from './index.ts'
import type {Batch} from './staging.ts'

// Keep the original Phillip entry points and route by the installed ID.
// Device owners obtain their generation and zone list from the named site.
export function network(primary:Controller,secondary:Controller,...others:Controller[]){
 const sites=[primary,secondary,...others]
 const bySite=(id:string)=>sites.find(c=>c.plan.site===id)
 const byMovement=(id:string)=>sites.find(c=>c.plan.walks.includes(id)||c.plan.roads.includes(id))??primary
 const byTicket=(t:Ticket)=>sites.find(c=>c.generation===t.generation)??primary
 return {
  get ready(){return sites.every(c=>c.ready)},
  get tick(){return primary.tick},
  get generation(){return primary.generation},
  get phase(){return primary.phase},
  get plan(){return primary.plan},
  at:bySite,
  controllerAt(id=primary.plan.site,t?:number){return (bySite(id)??primary).controllerAt(id,t)},
  occupancy(id=primary.plan.site,tick?:number){return (bySite(id)??primary).occupancy(id,tick)},
  aspect(id:string,role:Role,t?:number){return byMovement(id).aspect(id,role,t)},
  forecast(id:string,arrival:number,profile:{mode:Role}){return byMovement(id).forecast(id,arrival,profile)},
  conflicts(id:string,rev?:number){return byMovement(id).conflicts(id,rev)},
  observe(...args:Parameters<Controller['observe']>){
   return byMovement(args[1]).observe(...args)
  },
  detect(...args:Parameters<Controller['detect']>){
   return byMovement(args[1]).detect(...args)
  },
  fault(id:string,...args:Parameters<Controller['fault']>){
   return bySite(id)?.fault(...args)??false
  },
  call(stage:string,t:Ticket,kind?:'waiting'|'button'){return byMovement(stage).call(stage,t,kind)},
  withdraw(t:Ticket){return byTicket(t).withdraw(t)},
  requestEntry(t:Ticket,id:string,exit:boolean,tick?:number){return byMovement(id).requestEntry(t,id,exit,tick)},
  acknowledge(t:Ticket,event:'entered'|'cleared',pose:{movement:string},tick:number){
   return byMovement(pose.movement).acknowledge(t,event,pose,tick)
  },
  requestRail(t:Parameters<Controller['requestRail']>[0]){
   return sites.find(c=>c.plan.rail===t.crossing)?.requestRail(t)??false
  },
  handoff(t:Parameters<Controller['handoff']>[0],to:string){
   return sites.find(c=>c.plan.rail===t.crossing)?.handoff(t,to)??false
  },
  stagePlans(batch:Batch,signal?:AbortSignal){
   return bySite(batch.plan.site)?.stagePlans(batch,signal)??Promise.resolve('invalid')
  },
  on(...args:Parameters<Controller['on']>){
   const remove=sites.map(c=>c.on(...args))
   return ()=>{for(const f of remove)f()}
  },
  stats(){
   const a=primary.stats()
   for(const c of sites.slice(1)){
    const b=c.stats()
    for(const k of Object.keys(a) as (keyof typeof a)[])if(k!=='retainedBytes')a[k]+=b[k]
   }
   return a
  }
 }
}
