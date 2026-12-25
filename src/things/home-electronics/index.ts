import type {Furniture,Placement,Room,Vec} from '../furniture-asset-contract/index.ts'
import {freeze,itemId,type Inventory} from '../inventory-and-ownership/index.ts'
import {readAsset} from '../asset-pipeline/index.ts'

export const stock=freeze({
  compact:{grams:9000,cents:43000,watts:60,size:[990,570,80]},
  full:{grams:17200,cents:110000,watts:110,size:[1230,705,80]},
  standing:{grams:18400,cents:110000,watts:110,size:[1230,853,240]},
  tube:{grams:16500,cents:4500,watts:85,size:[480,410,420]}
})
export type Model=keyof typeof stock
export type Asset=ReturnType<typeof readAsset>
export function candidate(model:Model,s:{depth:number,width:number,rating:number,bend:number,vent:number,cable:number,approved:boolean}){
  const {size,grams}=stock[model]
  if(!s.approved||![s.depth,s.width,s.rating,s.bend,s.vent,s.cable].every(Number.isFinite))return 'unverified'
  if(s.rating<grams||s.width<size[0]||s.depth<size[2])return 'support'
  if(model==='tube'&&s.vent<50)return 'vent'
  return s.bend>=25&&s.cable>=s.bend&&s.cable<=2000?'ready':'cable'
}
export function describe(api:Furniture,asset:Asset){
  const model=asset.model as Model,{size,grams,cents}=stock[model]
  if(asset.item!=='home-electronics'||asset.levels.some(l=>l.bounds.some((x,i)=>Math.round(x*1000)!==size[i])))throw Error('Wrong TV envelope')
  const result=api.define(asset,{version:1,variant:'graphite',revision:1,family:asset.item,kind:'functional',mount:'fixed',
    supports:[model==='compact'||model==='full'?'wall':'cabinet'],bearings:asset.sockets.filter(s=>s.id.startsWith('base-')).map(s=>s.id),
    installation:[],size,hands:2,dryGrams:grams,cents,valuationRevision:1,
    roles:asset.parts.map(p=>({id:p.id,component:p.id,grams:Math.round(p.mass*1000),profile:p.slots[0],children:[],breakable:true,removable:false})),
    points:[{id:'operate',part:'shell',socket:'handle',handler:'operate',verb:'use',entry:['entry'],exit:['entry'],body:'entry',
      profiles:['adult'],required:['shell','circuit'],spaces:['control'],targets:{hand:'handle',facing:'handle',stance:'stance'}}],
    grips:[],stores:[],slots:[],levels:asset.levels.map(()=>structuredClone(asset.sockets))})
  if(!result.ok)throw Error(JSON.stringify(result.errors))
  return result.definition
}

type Memory={channel:number,revision:number,receipt:string}
export function accepts(x:unknown){
  return Array.isArray(x)&&x.every(r=>Array.isArray(r)&&r.length===2&&typeof r[0]==='string'&&r[0]&&
    r[1]&&Number.isSafeInteger(r[1].revision)&&r[1].revision>0&&[0,1,2].includes(r[1].channel)&&typeof r[1].receipt==='string')&&
    new Set(x.map(r=>r[0])).size===x.length
}
type Providers={room:()=>Room,capacity:(watts:number)=>boolean,paint:(picture:number,audio:number)=>void,
  note:(hz:number)=>void,project:(part:string,blocking:boolean)=>void,clear:(part:string)=>boolean}
export function electronics(api:Furniture,inv:Inventory,saved:unknown,checkpoint:()=>void){
  const memory=new Map(structuredClone(saved) as [string,Memory][]|undefined)
  const live=new Map<string,ReturnType<typeof bind>>()
  const listeners=new Set<(e:{id:string,cause:string,revision:number,receipt:string})=>void>()
  function bind(asset:Asset,p:Placement,h:Providers){
    const model=asset.model as Model,id=itemId(p.provider,p.key,p.issue),unit=inv.get(id)
    if(!unit||unit.owner!==p.owner||!unit.def.fixed||JSON.stringify(unit.place)!==JSON.stringify(p.place))throw Error('Unissued or moved TV')
    const def=describe(api,asset)
    const layout=api.fit(def,{center:p.place.xyz,rotation:p.place.q as [number,number,number,number]},h.room())
    if(!layout.ok)throw Error('Unfit TV '+JSON.stringify(layout.reasons))
    const socket=(key:string)=>layout.sockets.find(s=>s.id===key)!.center as Vec
    const state=memory.get(id)??{channel:0,revision:1,receipt:''}
    let power=true,supply=1,pane=true,circuit=true,shell=true,released=false
    const ready=()=>!released&&power&&circuit&&shell
    const next=()=>(state.channel+1)%3
    const load=()=>state.channel?stock[model].watts:0
    const canCycle=()=>ready()&&h.capacity(next()?stock[model].watts:0)
    function draw(){
      try{h.paint(pane?state.channel:0,state.channel)}catch{/* rendering cannot reverse an accepted receipt */}
    }
    function change(cause:string){
      state.revision++
      memory.set(id,state)
      draw()
      checkpoint()
      for(const listener of listeners)try{listener({id,cause,revision:state.revision,receipt:state.receipt})}catch{/* isolated observer */}
    }
    const binding=api.bind(def,p,{room:h.room,ready,dismount:()=>{},project:h.project,clear:h.clear,
      perform(_point,_actor,receipt){
        if(!canCycle())return false
        state.channel=next();state.receipt=receipt
        change('contact')
        try{h.note(state.channel?741:403)}catch{/* audio unavailable */}
        return true
      }})
    function health(){
      const row=api.read(id,'player')
      if(!('condition' in row))return
      const ok=(name:string)=>!!row.condition.find(c=>c.id===name&&c.cp>0)
      pane=ok('pane');shell=ok('shell');circuit=ok('circuit')
      if(!ready())state.channel=0
    }
    health();draw()
    const off=api.subscribe({id},e=>{if(e.parts.length){health();change('condition')}})
    const handle={id,model,keys:binding.keys,layout,socket,ready,canCycle,load,
      snapshot:()=>freeze({...state,power,supply,pane,circuit,shell,watts:load()}),
      setSupply(revision:number,on:boolean){
        if(released||!Number.isSafeInteger(revision)||typeof on!=='boolean')return false
        if(revision===supply)return power===on
        if(revision!==supply+1)return false
        supply=revision;power=on
        if(!on)state.channel=0
        change('supply');return true
      },
      release(){if(released)return;released=true;off();binding.release();live.delete(id);h.paint(0,0)}}
    live.set(id,handle)
    return handle
  }
  return {bind,candidate,catalogue:()=>stock,
    read(id:string,actor:string){
      const h=live.get(id)
      if(h&&inv.view(actor,id))return freeze({...h.snapshot(),model:h.model,layout:h.layout,condition:api.read(id,actor)})
    },
    setSupply:(id:string,r:number,on:boolean)=>live.get(id)?.setSupply(r,on)??false,
    ports:(id:string)=>live.get(id)?.socket('port'),
    on(fn:Parameters<typeof listeners.add>[0]){listeners.add(fn);return ()=>listeners.delete(fn)},
    stats:()=>({instances:live.size,listeners:listeners.size}),
    save:()=>[...memory].sort(([a],[b])=>a.localeCompare(b)).map(([id,v])=>[id,{...v}]),
    dispose(){for(const h of live.values())h.release();listeners.clear()}}
}
export type SetHandle=ReturnType<ReturnType<typeof electronics>['bind']>
