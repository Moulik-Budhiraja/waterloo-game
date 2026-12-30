import type {Context} from '../feature-modules/index.ts'
import type {Crafting,Point,Work} from '../crafting-system/index.ts'
import type {Inventory} from '../inventory-and-ownership/index.ts'
import type {SaveState} from '../save-state/service.ts'
import {clear} from '../interaction-arbitration/geometry.ts'
import {design,normalize,positive,compatible,invalid,key,panel,preset,product,restore,result,stations,type Design,type Loop,type Stock} from './stencil.ts'

export const owner='laser-cutting-and-cnc'
type Board={point:Point,width:number,depth:number,open:boolean}
type Mark=Readonly<{version:1,board:string,revision:number,item:string,serial:number,opening:Loop,width:number,depth:number}>
type Receiver={read:()=>Board|undefined,mark:(mark:Mark,restored:boolean)=>void}
type Data={version:1,slots:[string,Design][],marks:Mark[]}
export function accepts(v:unknown){
  const data=v as Data
  return !!data&&typeof data==='object'&&!Array.isArray(data)&&(!Object.keys(data).length||
    data.version===1&&Array.isArray(data.slots)&&Array.isArray(data.marks))
}
export function library(ctx:Context,craft:Crafting,inventory:Inventory,issued:(item:string)=>Design|undefined,
  publish:(actor:string,drawing:Design)=>void){
  const slots=new Map<string,Design>(),marks=new Map<string,Mark>(),boards=new Map<string,Receiver>()
  const selected=new Map<string,Design>()
  const index=(actor:string,id:string|number)=>JSON.stringify([actor,id])
  const store=ctx.get<SaveState>('save-state')
  const saved=ctx.saved as Data|undefined
  for(const row of saved?.slots??[]){
    try{
      const [actor,d]=row,copy=restore(d)
      if(copy?.slot&&typeof actor==='string'&&actor&& !slots.has(index(actor,copy.slot))){
        slots.set(index(actor,copy.slot),copy)
        continue
      }
    }catch{/* Isolate a broken slot. */}
    console.warn(owner,'Ignored invalid drawing slot')
  }
  for(const m of saved?.marks??[]){
    try{
      if(m.version===1&&positive(m.serial)&&positive(m.revision)&&typeof m.board==='string'&&typeof m.item==='string'&&
        Number.isFinite(m.width)&&Number.isFinite(m.depth)&&m.width>=160&&m.depth>=100){
        const shape=normalize(m.opening.map(([u,v])=>[u-(m.width-160)/2,v-(m.depth-100)/2]))
        marks.set(m.board,Object.freeze({...m,opening:centre(shape,m.width,m.depth)}))
      }
    }catch{console.warn(owner,'Ignored invalid board mark')}
  }
  function drawings(actor:string){
    return Object.freeze(Array.from({length:32},(_,i)=>slots.get(index(actor,i+1))).filter((s):s is Design=>!!s))
  }
  function select(actor:string,id:string,stock:Stock,p:Loop,slot?:number,commit?:()=>boolean){
    const old=slot?slots.get(index(actor,slot)):undefined
    if(!stations.includes(id)||!compatible(id,stock)||invalid(stock,p)||slot&&(!old||old.product!==result(stock)||JSON.stringify(old.opening)!==JSON.stringify(normalize(p,stock.id===panel))))return
    const row=design(id,stock,p,old?.slot?{slot:old.slot,revision:old.revision!}:undefined)
    const k=index(actor,id),previous=selected.get(k)
    // Starting a job previews the drawing again. Pin it only if that start succeeds.
    selected.set(k,row)
    let accepted=false
    try{
      accepted=!commit||commit()
      if(accepted)return row
    }finally{
      if(!accepted){if(previous)selected.set(k,previous);else selected.delete(k)}
    }
  }
  function saveDrawing(actor:string,id:string,stock:Stock,p:Loop,replace?:number){
    if(!actor||!stations.includes(id)||!compatible(id,stock)||invalid(stock,p))return
    let slot=replace??1
    if(replace===undefined)while(slots.has(index(actor,slot)))slot++
    if(!positive(slot)||slot>32)return
    const k=index(actor,slot),old=slots.get(k),revision=(old?.revision??0)+1
    if(!positive(revision)||replace!==undefined&&!old)return
    const row=design(id,stock,p,{slot,revision})
    slots.set(k,row)
    ctx.checkpoint()
    if(store&&store.snapshot(owner).status!=='durable'){
      if(old)slots.set(k,old);else slots.delete(k)
      return
    }
    selected.set(index(actor,id),row)
    publish(actor,row)
    return row
  }
  function centre(shape:Loop,width:number,depth:number):Loop{
    return Object.freeze(shape.map(([u,v])=>Object.freeze([u+(width-160)/2,v+(depth-100)/2] as const)))
  }
  function find(work:Work){
    if(work.actor!=='player')return
    const p=ctx.player,shape=issued(work.unit)
    if(!shape)return
    const nearest=[...boards].flatMap(([id,board])=>{
      const value=board.read()
      if(!value?.open)return []
      const {point,width,depth}=value,d=Math.hypot(p.x-point.x,p.z-point.z)
      if(!Number.isFinite(d+width+depth+point.y)||d>1.2+1e-9||Math.abs(point.y-p.y-1.374)>.75+1e-9||
        !clear(ctx.physics,{x:p.x,y:p.y+1.374,z:p.z},point))return []
      return [{id,board,d,width,depth}]
    }).sort((a,b)=>a.d-b.d||(a.id<b.id?-1:1))[0]
    if(!nearest||nearest.width<160||nearest.depth<100)return
    const revision=(marks.get(nearest.id)?.revision??0)+1
    if(positive(revision))return {...nearest,revision,opening:centre(shape.opening,nearest.width,nearest.depth)}
  }
  const pending=new WeakMap<Work,NonNullable<ReturnType<typeof find>>>()
  ctx.onCleanup(craft.registerResults(owner,1,[{id:product,
    refuse(work){
      const target=find(work)
      if(!target)return 'vessel'
      pending.set(work,target)
    },
    act(work){
      const target=pending.get(work)
      if(!target)return
      pending.delete(work)
      const {id,revision,opening,width,depth}=target
      const serial=inventory.history(work.unit).at(-1)!.terms.serial
      const mark=Object.freeze({version:1 as const,board:id,item:work.unit,serial,revision,opening,width,depth})
      marks.set(id,mark)
      ctx.checkpoint()
      try{target.board.mark(mark,false)}catch(error){console.warn(owner,error)}
    }
  }]))
  ctx.onCleanup(()=>boards.clear())
  function registerBoard(id:string,read:Receiver['read'],mark:Receiver['mark']){
    if(!id||boards.has(id))throw Error('Invalid board')
    const board={read,mark}
    boards.set(id,board)
    const prior=marks.get(id)
    if(prior)mark(prior,true)
    return (erase=false)=>{
      if(boards.get(id)!==board)return
      boards.delete(id)
      if(erase&&marks.delete(id))ctx.checkpoint()
    }
  }
  function current(actor:string,id:string,s:Stock){
    const saved=selected.get(index(actor,id)),d=saved?.product===result(s)?saved:undefined
    return design(id,s,d?.opening??preset(s),d?.slot?{slot:d.slot,revision:d.revision!}:undefined)
  }
  function preview(actor:string,id:string,s:Stock,d:Design){
    const k=index(actor,id),old=selected.get(k)
    selected.set(k,d)
    try{return craft.preview(actor,id,key(s))}
    finally{if(old)selected.set(k,old);else selected.delete(k)}
  }
  return {drawings,select,preview,saveDrawing,registerBoard,current,
    slot:(actor:string,n:number)=>slots.get(index(actor,n)),
    save:():Data=>({version:1,slots:[...slots].map(([k,d])=>[JSON.parse(k)[0],d]),marks:[...marks.values()]})}
}
export type Library=ReturnType<typeof library>
