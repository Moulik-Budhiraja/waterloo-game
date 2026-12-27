import {french} from './french.ts'
import type {Socket} from './tracks.ts'
import type {Item,Model} from '../ui-framework/index.ts'
import type {Inspection} from '../crafting-system/thing.ts'
import type {Crafting,Preview,Silhouette} from '../crafting-system/index.ts'

export type Row={key:string,outline?:symbol,name:string,methods:Preview[],section:'Ready'|'Missing'|'Seen',ready:number}
export type Snapshot=Readonly<{session:number,station?:string,revision:number,focus:string,status:'closed'|'inspecting'|'selected'|'attended'|'running',row?:string,phase?:string}>
export type Change='opened'|'selection'|'changed'|'refused'|'started'|'closed'|'previewReady'
export type Subpage={
  open:(point:Inspection,host:{present:(model:Omit<Model,'revision'>)=>boolean,back:()=>void,dismiss:()=>void})=>void
  leave:()=>void
}
export type Presentation={
  inspect?:(product:string|undefined,enter:(page:Subpage)=>void)=>Item[]
  detail?:(station:string,route:string)=>string|undefined
  source?:(route:string,slot:string)=>string|undefined
  model?:(product:string,route:string)=>string|undefined
  track?:(job:string)=>void|(()=>void)
  socket?:(station:string,actor:string,job:string)=>Socket|undefined
}
export type Workbench={
  read:()=>Snapshot
  subscribe:(fn:(type:Change,state:Snapshot)=>void)=>()=>void
  registerPresentation:(owner:string,revision:number,adapter:Presentation)=>()=>void
}

const compare=(a:string,b:string)=>a<b?-1:a>b?1:0
export function group(list:readonly (Preview|Silhouette)[],query:string,unknown:string){
  const rows=new Map<string,Row>(),filter=query.trim().toLowerCase()
  for(const p of list){
    if(p.status==='seen'){
      if(!filter)rows.set(p.silhouette,{key:p.silhouette,outline:p.outline,name:unknown,methods:[],section:'Seen',ready:0})
      continue
    }
    let r=rows.get(p.product)
    if(!r)rows.set(p.product,r={key:p.product,name:p.name,methods:[],section:'Missing',ready:0})
    r.methods.push(p)
    if(p.plan){r.ready++;r.section='Ready'}
  }
  const rank={Ready:0,Missing:1,Seen:2}
  return [...rows.values()].filter(r=>!filter||[r.name,...r.methods.map(p=>p.method)].some(s=>s.toLowerCase().includes(filter)))
    .map(r=>{
      r.methods.sort((a,b)=>Number(!!b.plan)-Number(!!a.plan)||compare(a.route,b.route))
      return r
    }).sort((a,b)=>rank[a.section]-rank[b.section]||compare(a.key,b.key))
}

export function catalogue(c:Crafting,station:string,query:string,unknown:string,pins:Map<string,Record<string,string>>,outlines?:ReadonlyMap<string,symbol>,fr=false){
  const list=c.list('player',station,outlines).map(p=>{
    const exact=p.route&&pins.get(p.route)
    const row=exact&&p.route?c.preview('player',station,p.route,exact):p
    return fr&&row.status!=='seen'?french(c,row):row
  })
  return group(list,query,unknown)
}

export function publications(read:()=>Snapshot){
  const listeners=new Set<Parameters<Workbench['subscribe']>[0]>()
  const pending:[Change,Snapshot][]=[]
  const adapters=new Map<string,{revision:number,adapter:Presentation,remove:()=>void}>()
  let busy=false
  const service:Workbench={
    read,
    subscribe(fn){listeners.add(fn);return ()=>{listeners.delete(fn)}},
    registerPresentation(owner,revision,adapter){
      const prior=adapters.get(owner)
      if(!owner.trim()||!adapter||!Object.keys(adapter).length||Object.entries(adapter).some(([k,v])=>
        !['detail','source','model','track','socket','inspect'].includes(k)||typeof v!=='function'))throw Error('Invalid presentation')
      if(prior?.revision===revision&&prior.adapter===adapter)return prior.remove
      if(revision!==(prior?.revision??0)+1)throw Error('Presentation revision')
      const remove=()=>{if(adapters.get(owner)?.remove===remove)adapters.delete(owner)}
      adapters.set(owner,{revision,adapter,remove})
      return remove
    }
  }
  return {service,adapters:()=>[...adapters.keys()].sort().map(k=>adapters.get(k)!.adapter),
    emit(type:Change){
      pending.push([type,read()])
      if(busy)return
      busy=true
      try{
        while(pending.length){
          const event=pending.shift()!
          for(const fn of [...listeners])if(listeners.has(fn))try{fn(...event)}catch{listeners.delete(fn)}
        }
      }finally{busy=false}
    },
    dispose(){listeners.clear();pending.length=0;adapters.clear()}}
}
