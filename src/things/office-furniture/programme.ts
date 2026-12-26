import {layout,type Kind} from './index.ts'
import {freeze} from '../inventory-and-ownership/graph.ts'

export type Allocation={city:'Waterloo'|'Kitchener',suite:string,room:string,slot:string,host:string,
 programme:'open'|'reception'|'records'|'private'|'advisor'|'meeting'|'teller'|'consultation'|'mobility',
 assigned?:'lift'|'bench'|'cubicle',occupied:boolean,vacant:boolean,connected:boolean,lease:boolean}
export async function bucket(seed:number,suite:string,channel:string,slot=''){
 const bytes=new TextEncoder().encode(JSON.stringify([seed,suite,channel,slot]))
 return new DataView(await crypto.subtle.digest('SHA-256',bytes)).getUint32(0)%100
}
export function select(era:number,finish:number,kind:number){
 const older=era<30
 return {older,finish:(older?0:3)+(finish<34?0:finish<67?1:2),
  desk:kind<(older?70:15)?'cubicle' as const:kind<(older?95:60)?'bench' as const:'lift' as const}
}
export function setFor(programme:Allocation['programme'],desk:'lift'|'bench'|'cubicle'){
 const piece=(kind:Kind,x=0)=>({kind,x,z:0,yaw:0})
 switch(programme){
  case 'teller':case 'consultation':return [piece('chair')]
  case 'advisor':case 'private':return [...layout({kind:'executive'}),piece('file',1250)]
  case 'records':return layout({kind:'file'})
  case 'meeting':return layout({kind:'table'})
  case 'mobility':return layout({kind:'lift',mobility:true})
  case 'reception':return layout({kind:'reception'})
  case 'open':return layout({kind:desk})
 }
}
export function programmes(seed:number){
 const issued=new Map<string,{suite:string,finish:number,pieces:ReturnType<typeof setFor>}>()
 return async function reconcile(rows:Allocation[]){
  const groups=new Map<string,Allocation[]>()
  for(const a of rows){
   const key=JSON.stringify([a.city,a.host,a.room,a.slot])
   const list=groups.get(key)??[];list.push(a);groups.set(key,list)
  }
  const result=[]
  for(const key of [...groups.keys()].sort()){
   const list=groups.get(key)!,a=list[0]
   const conflict=list.some(b=>b.suite!==a.suite||b.programme!==a.programme||b.assigned!==a.assigned)
   let goods=issued.get(key)
   const reason=conflict?'conflict':!list.every(b=>b.occupied)?'closed':!list.every(b=>b.connected)?'route':
    !list.every(b=>b.lease)?'expired':!goods&&!list.every(b=>b.vacant)?'owned':undefined
   if(!goods&&!reason){
    const choice=select(await bucket(seed,a.suite,'era'),await bucket(seed,a.suite,'finish'),await bucket(seed,a.suite,'kind',a.slot))
    goods={suite:a.suite,finish:choice.finish,pieces:setFor(a.programme,a.assigned??choice.desk)}
    issued.set(key,goods)
   }
   result.push({key,goods,reason,access:!reason&&goods?.suite===a.suite})
  }
  return freeze(result)
 }
}
