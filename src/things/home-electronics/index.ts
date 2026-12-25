import type {Furniture,Placement,Room,Vec} from '../furniture-asset-contract/index.ts'
import {freeze,itemId,type Inventory} from '../inventory-and-ownership/index.ts'
import {readAsset} from '../asset-pipeline/index.ts'

import {leases,outputs,battery,capacity,route,type Feed} from './links.ts'
import {ledger,validRows,leisure,type Row} from './stock.ts'
import {dress} from './finish.ts'
import devices from './devices.ts'
export const stock=freeze({
  compact:{grams:9000,cents:43000,watts:60,size:[990,570,80]},
  full:{grams:17200,cents:110000,watts:110,size:[1230,705,80]},
  standing:{grams:18400,cents:110000,watts:110,size:[1230,853,240]},
  tube:{grams:16500,cents:4500,watts:85,size:[480,410,420]}
})
export const catalogue=freeze({...stock,...devices})
export type Model=keyof typeof catalogue
export const passive=(model:Model)=>['keyboard','controller','mouse'].includes(model)
export const hands=(model:Model)=>model in devices?devices[model as keyof typeof devices].hands as 1|2:2
export type Asset=ReturnType<typeof readAsset>
export function candidate(model:Model,s:{depth:number,width:number,rating:number,bend:number,vent:number,cable:number,approved:boolean}){
  const {size,grams}=catalogue[model]
  if(!s.approved||![s.depth,s.width,s.rating,s.bend,s.vent,s.cable].every(Number.isFinite))return 'unverified'
  if(s.rating<grams||s.width<size[0]||s.depth<size[2])return 'support'
  if(['tower','router','console','tube'].includes(model)&&s.vent<50)return 'vent'
  return s.bend>=25&&s.cable>=s.bend&&s.cable<=2000?'ready':'cable'
}
export function describe(api:Furniture,asset:Asset){
  const model=asset.model as Model,{size,grams,cents}=catalogue[model]
  if(asset.item!=='home-electronics'||asset.levels.some(l=>l.bounds.some((x,i)=>Math.round(x*1000)!==size[i])))throw Error('Wrong TV envelope')
  const result=api.define(asset,{version:1,variant:'graphite',revision:1,family:asset.item,kind:'functional',mount:model in stock?'fixed':'free',
    supports:[model==='compact'||model==='full'?'wall':model in stock?'cabinet':'desk'],bearings:asset.sockets.filter(s=>s.id.startsWith('base-')).map(s=>s.id),
    installation:[],size:size as Vec,hands:hands(model),dryGrams:grams,cents,valuationRevision:1,
    roles:asset.parts.map(p=>({id:p.id,component:p.id,grams:Math.round(p.mass*1000),profile:p.slots[0],children:[],breakable:true,removable:false})),
    points:passive(model)?[]:[{id:'operate',part:'shell',socket:'handle',handler:'operate',verb:'use',entry:['entry'],exit:['entry'],body:'entry',
      profiles:['adult'],required:['shell','circuit'],spaces:['control'],targets:{hand:'handle',facing:'handle',stance:'stance'}}],
    grips:model in stock?[]:[{id:'lift',operators:[hands(model)===1?['right']:['right','left']]}],stores:[],slots:model==='pad'?[{id:'phone',plane:'surface',bounds:'load',grams:300}]:[],levels:asset.levels.map(()=>structuredClone(asset.sockets))})
  if(!result.ok)throw Error(JSON.stringify(result.errors))
  return result.definition
}

type Memory={charge?:number,channel:number,revision:number,receipt:string}
export function accepts(x:unknown){
  if(x&&typeof x==='object'&&'rows' in x&&'devices' in x)return validRows(x.rows,catalogue)&&validMemory(x.devices)
  return validMemory(x)
}
function validMemory(x:unknown){
  return Array.isArray(x)&&x.every(r=>Array.isArray(r)&&r.length===2&&typeof r[0]==='string'&&r[0]&&
    r[1]&&Number.isSafeInteger(r[1].revision)&&r[1].revision>0&&[0,1,2].includes(r[1].channel)&&typeof r[1].receipt==='string'&&
    (r[1].charge===undefined||Number.isSafeInteger(r[1].charge)&&r[1].charge>=0&&r[1].charge<=capacity))&&
    new Set(x.map(r=>r[0])).size===x.length
}
type Providers={consoleActive?:()=>boolean,covered?:()=>boolean,initial?:number,linked?:()=>boolean,feeding?:()=>boolean,loose?:()=>boolean,handoff?:()=>void,room:()=>Room,capacity:(watts:number)=>boolean,paint:(picture:number,audio:number)=>void,
  note:(hz:number)=>void,project:(part:string,blocking:boolean)=>void,clear:(part:string)=>boolean}
export function electronics(api:Furniture,inv:Inventory,saved:unknown,checkpoint:()=>void){
  let dirty=false
  function retryCheckpoint(){
    try{checkpoint();dirty=false}catch{dirty=true}
    return !dirty
  }
  const channels=leases()
  const data=saved as {rows:Row[],devices:unknown}|undefined
  const planning=ledger(catalogue,structuredClone(data?.rows??[]),retryCheckpoint)
  const memory=new Map(structuredClone(data?.devices??saved) as [string,Memory][]|undefined)
  const live=new Map<string,ReturnType<typeof bind>>()
  const listeners=new Set<(e:{id:string,cause:string,revision:number,receipt:string})=>void>()
  function bind(asset:Asset,p:Placement,h:Providers){
    const model=asset.model as Model,id=itemId(p.provider,p.key,p.issue),unit=inv.get(id)
    if(!unit||unit.owner!==p.owner||!!unit.def.fixed!==(model in stock)||JSON.stringify(unit.place)!==JSON.stringify(p.place))throw Error('Unissued or moved TV')
    const def=describe(api,asset)
    const layout=api.fit(def,{center:p.place.xyz,rotation:p.place.q as [number,number,number,number]},h.room())
    if(!layout.ok)throw Error('Unfit TV '+JSON.stringify(layout.reasons))
    const socket=(key:string)=>layout.sockets.find(s=>s.id===key)!.center as Vec
    const state:Memory=memory.get(id)??{channel:h.initial??0,revision:1,receipt:''}
    if(model==='notebook')state.charge??=capacity/2
    let supported=true,previous=0
    let power=true,supply=1,pane=true,circuit=true,shell=true,released=false
    const atSource=()=>!released&&supported&&JSON.stringify(inv.get(id)?.place)===JSON.stringify(p.place)
    const ready=()=>atSource()&&state.charge!==0&&(model!=='phone'||pane)&&(power||model==="notebook"||model==="phone")&&circuit&&shell
    const next=()=>model in stock&&state.channel&&h.consoleActive?.()?0:model in stock?(state.channel+1)%3:Number(!state.channel)
    const demand=(on:number)=>on&&(!['pad','supply'].includes(model)||h.feeding?.())?catalogue[model].watts:0
    const load=()=>!atSource()?0:demand(state.channel)
    const canCycle=()=>ready()&&!passive(model)&&!h.covered?.()&&h.capacity(demand(next()))
    function draw(time=0){
      const provider=channels.feed(id)
      try{
        const channel=state.channel&&h.consoleActive?.()?3:state.channel
        if(provider&&channel&&ready())h.paint(pane?provider.frame(time):0,provider.audio(time))
        else h.paint(pane?channel:0,channel)
      }catch{/* rendering cannot reverse an accepted receipt */}
    }
    function change(cause:string){
      state.revision++
      memory.set(id,state)
      draw()
      retryCheckpoint()
      for(const listener of listeners)try{listener({id,cause,revision:state.revision,receipt:state.receipt})}catch{/* isolated observer */}
    }
    const binding=api.bind(def,p,{room:h.room,ready:point=>point==='lift'?atSource()&&shell&&!h.covered?.()&&!!h.loose?.():ready()&&!h.covered?.(),dismount:()=>{},project:h.project,clear:h.clear,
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
    const off=api.subscribe({id},e=>{
      if(e.parts.length){health();change('condition')}
      if(e.cause==='moved'||e.cause==='inventory'&&!atSource()){
        supported=false;channels.drop(id);h.paint(0,0)
      }
    })
    const handle={id,model,draw,loose:()=>atSource()&&shell&&!h.covered?.()&&!!h.loose?.(),
      available:()=>ready()&&!h.covered?.(),
      advance(ms:number){
        if(released||state.charge===undefined)return
        const next=battery(state.charge,ms,!!state.channel,power&&!!h.feeding?.())
        if(next===state.charge)return
        state.charge=next
        if(!next)state.channel=0
        change('battery')
      },
      detach(){if(!supported)return false;supported=false;state.channel=0;change('unsupported');h.handoff?.();return true},
      link(){change(h.linked?.()?'linked':'disconnected')},keys:binding.keys,layout,socket,ready,canCycle,load,
      snapshot:()=>freeze({...state,power,supply,pane,circuit,shell,watts:load()}),
      setSupply(revision:number,on:boolean){
        if(released||!Number.isSafeInteger(revision)||typeof on!=='boolean')return false
        if(revision===supply)return power===on
        if(revision!==supply+1)return false
        supply=revision;power=on
        if(!on&&!['notebook','phone'].includes(model)){previous=state.channel;state.channel=0}
        if(on&&['pad','router','supply'].includes(model))state.channel=previous
        change('supply');return true
      },
      release(){if(released)return;released=true;channels.drop(id);off();binding.release();live.delete(id);h.paint(0,0)}}
    live.set(id,handle)
    return handle
  }
  function opportunities(actor:string,room:string,role:string){
    return freeze([...live.values()].filter(h=>{
      const v=inv.get(h.id),row=api.read(h.id,actor)
      if(!v||!('room' in v.place)||v.place.room!==room||!h.ready()||!('available' in row)||!row.available.length)return false
      return role==='watch'?h.model in stock:role==='type'?['tower','notebook'].includes(h.model):
        role==='play'?h.model==='console':role==='listen'?['bar','speaker'].includes(h.model):
        role==='check'?['telephone','phone'].includes(h.model):role==='charge'&&['supply','pad'].includes(h.model)
    }).map(h=>({id:h.id,stance:h.socket('stance'),revision:h.snapshot().revision})).sort((a,b)=>a.id.localeCompare(b.id)))
  }
  function registerFeed(id:string,revision:number,provider:Feed){
    const handle=live.get(id)
    if(!handle?.ready())return
    const close=channels.registerFeed(id,revision,provider)
    if(!close)return
    handle.draw()
    return ()=>{close();if(handle.ready())handle.draw()}
  }
  function connection(id:string,peer:string,paths:Parameters<typeof route>[0]){
    const a=live.get(id),b=live.get(peer),port=route(paths)
    if(!a||!b||a===b||!port||!a.ready()||!b.ready())return
    const start=a.socket('port'),end=b.socket('port')
    const length=paths.find(p=>p.id===port)!.mm
    if(Math.hypot(...start.map((v,i)=>end[i]-v))*1000>length+.001)return
    return freeze({id,peer,port,length,start,end})
  }
  const {closePlanning,...publication}=planning
  return {...publication,dress,leisure,bind,candidate,connection,retryCheckpoint,opportunities,preview:outputs,registerFeed,
    tick:(time:number)=>{for(const h of live.values())if(channels.feed(h.id))h.draw(time)},
    audit:(city:string)=>[...live.keys()].filter(id=>{const v=inv.get(id);return v&&'city' in v.place&&v.place.city===city}).sort(),catalogue:()=>catalogue,
    read(id:string,actor:string){
      const h=live.get(id)
      if(h&&inv.view(actor,id)){
        const condition=api.read(id,actor)
        const authorised='rights' in condition&&condition.rights.includes('use')
        const info=catalogue[h.model]
        return freeze({...h.snapshot(),model:h.model,layout:h.layout,condition,cents:info.cents,
          circuitGrams:Math.floor(info.grams*.4),file:authorised&&['notebook','tower'].includes(h.model)?id+'/files':undefined})
      }
    },
    setSupply:(id:string,r:number,on:boolean)=>live.get(id)?.setSupply(r,on)??false,
    ports:(id:string)=>live.get(id)?.socket('port'),
    on(fn:Parameters<typeof listeners.add>[0]){listeners.add(fn);return ()=>listeners.delete(fn)},
    stats:()=>({dirty,leases:channels.count(),instances:live.size,listeners:listeners.size}),
    save:()=>{
      const devices=[...memory].sort(([a],[b])=>a.localeCompare(b)).map(([id,v])=>[id,{...v}])
      const rows=planning.dispositions()
      return rows.length?{devices,rows}:devices
    },
    dispose(){closePlanning();channels.dispose();for(const h of live.values())h.release();listeners.clear()}}
}
export type SetHandle=ReturnType<ReturnType<typeof electronics>['bind']>
