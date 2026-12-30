import {canonical} from './district.ts'
import {seating,width} from './hinge.ts'

export type Fact={resident:string,operator:string,portal:string,cause:'hold'|'slam',incident:number,minute:number,separated:boolean}
export type Reaction='nod'|'flinch'|'returning nod'|'guarded'
export type Passage={id:string,route:string,u:number,v:number,r:number,half?:number,connected:boolean,clear:boolean}
type Approach={route:string,side:number,clear:boolean,holder?:string,since:number,witness?:string,hit?:boolean}
const pair=(a:string,b:string)=>JSON.stringify([a,b])
const actor=(s:unknown)=>typeof s==='string'&&s.length>0&&s.length<=512
export function validFacts(rows:unknown):rows is Fact[]{
  return Array.isArray(rows)&&rows.every(f=>f&&actor(f.resident)&&actor(f.operator)&&f.resident!==f.operator&&
    canonical(f.portal)&&['hold','slam'].includes(f.cause)&&Number.isSafeInteger(f.incident)&&f.incident>0&&
    Number.isFinite(f.minute)&&f.minute>=0&&f.minute<1440&&typeof f.separated==='boolean')&&
    new Set(rows.map(f=>pair(f.resident,f.operator))).size===rows.length
}
export class Encounters {
  private routes=new Map<string,Approach>()
  facts=new Map<string,Fact>()
  private sequence=0
  private react:(fact:Fact,kind:Reaction)=>void
  constructor(react:(fact:Fact,kind:Reaction)=>void){this.react=react}
  restore(rows:Fact[]){
    this.facts.clear()
    for(const f of rows){
      this.facts.set(pair(f.resident,f.operator),{...f})
      this.sequence=Math.max(this.sequence,f.incident)
    }
  }
  private remember(p:Passage,operator:string,portal:string,cause:Fact['cause'],minute:number){
    const fact={resident:p.id,operator,portal,cause,minute,incident:++this.sequence,separated:false}
    this.facts.set(pair(p.id,operator),fact)
    this.react(fact,cause==='hold'?'nod':'flinch')
  }
  reset(id?:string){
    if(id)this.routes.delete(id)
    else this.routes.clear()
  }
  pass(p:Passage,time:number,minute:number,held?:{actor:string,key:string,visible:boolean}){
    if(!p.connected||Math.abs(p.v)>2||Math.abs(p.u)>(p.half??width)||!p.route){this.reset(p.id);return false}
    let visit=this.routes.get(p.id)
    if(!visit||visit.route!==p.route){
      if(Math.abs(p.v)<p.r){this.reset(p.id);return false}
      visit={route:p.route,side:Math.sign(p.v),clear:p.clear,since:time}
      this.routes.set(p.id,visit)
    }
    visit.clear||=p.clear
    if(!visit.witness){
      if(held?.visible&&p.clear&&held.actor!==p.id){
        if(visit.holder!==held.actor){visit.holder=held.actor;visit.since=time}
        if(time-visit.since>=.30-1e-9)visit.witness=held.key
      }else visit.holder=undefined
    }
    if(p.v*visit.side>-p.r+1e-9)return false
    if(visit.holder&&visit.witness&&!visit.hit)this.remember(p,visit.holder,visit.witness,'hold',minute)
    this.reset(p.id)
    return true
  }
  close(p:Passage,operator:string,portal:string,speed:number,visible:boolean,contact:boolean,minute:number){
    const visit=this.routes.get(p.id)
    if(!visit||visit.route!==p.route||visit.hit||operator===p.id||!p.connected||!visible||seating(speed)!=='slam')return
    if(!contact&&(p.v*visit.side<0||!visit.clear||p.clear||Math.abs(p.v)-p.r>1+1e-9))return
    visit.hit=true
    this.remember(p,operator,portal,'slam',minute)
  }
  separate(){
    this.reset()
    for(const fact of this.facts.values())fact.separated=true
  }
  meeting(fact:Fact,distance:number,visible:boolean){
    const id=pair(fact.resident,fact.operator)
    if(this.facts.get(id)!==fact)return
    if(distance>2){fact.separated=true;return}
    if(!fact.separated||!visible)return
    this.facts.delete(id)
    this.react(fact,fact.cause==='hold'?'returning nod':'guarded')
  }
}
