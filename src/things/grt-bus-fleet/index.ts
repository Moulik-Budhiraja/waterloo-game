import {propulsion} from '../vehicle-framework/condition.ts'
import {layout,type Layout} from '../vehicle-framework/carrier.ts'
import type {readAsset} from '../asset-pipeline/index.ts'

export const variants=['lfs','lfs-express','hev','lfse','xd40','xd40-express','xd40-ion','orion'] as const
export type Variant=typeof variants[number]
export type Assignment={revision:number,run:string,route:string,head:string,override?:string,next?:string}
export const boardwalk={revision:1,run:'4235941',route:'13',head:'The Boardwalk Station',next:'2531'}
export const longest='Southwood/Cedar via Ainslie Terminal'
export function drive(model:Variant,last=false){
  const electric=model==='lfse',hybrid=model==='hev'
  // Framework liquid meters are named petrol and use mL regardless of grade.
  function store(capacity:number,kind:'Wh'|'petrol'){
    return propulsion([{capacity,amount:last?1:capacity,kind}],false,'running')
  }
  const main=store(electric?564000:473000,electric?'Wh':'petrol')
  const assist=hybrid?store(10000,'Wh'):undefined
  return {
    meter(delta:number,buffer=false){
      return buffer?assist?.meter(0,'Wh',delta):main.meter(0,electric?'Wh':'petrol',delta)
    },
    restart:()=>main.start(true,true),
    read(speed:number){
      const traction=main.running()?(electric||assist&&assist.read().source>=0&&Math.abs(speed)<5?'motor':'diesel'):'stalled'
      return {traction,hz:traction==='motor'?240:traction==='diesel'?speed?130:65:0,
        engine:main.read().engine,liquid:electric?0:main.read().stores[0].amount,
        wh:(electric?main:assist)?.read().stores[0].amount??0}
    }
  }
}
export function destination(initial:Assignment=boardwalk,withdrawn='Out of Service'){
  let current={...initial},origin=0,updated=0
  const dark=new Set<string>()
  let supply=true
  function set(row:Assignment,time:number){
    if(!Number.isSafeInteger(row.revision)||row.revision<=current.revision||!Number.isFinite(time)||time<updated)return false
    updated=time
    if(row.run!==current.run||row.route!==current.route||row.head!==current.head||row.override!==current.override)origin=time
    current={...row}
    return true
  }
  function read(time:number){
    const {route,head,override,next,run,revision}=current
    const text=override||head
    const valid=!!(run.trim()&&route.trim()&&route.length<=5&&text.trim())
    function page(face:string,n:number){
      if(!supply||dark.has(face))return ''
      if(!valid)return withdrawn
      const extra=Number(route==='302')
      const i=Math.floor(Math.max(0,time-origin)/2.5)%(Math.ceil(text.length/n)+extra)-extra
      return i<0?'ION Bus':text.slice(i*n,(i+1)*n)
    }
    return {route:valid?route:'',front:page('front',42),side:page('side',32),rear:supply&&valid&&!dark.has('rear')?route:'',
      next:valid?next:undefined,announcement:valid?route+' '+text:withdrawn,boarding:valid,revision}
  }
  const save=(time:number)=>({current,phase:Math.max(0,time-origin),dark:[...dark],supply})
  function restore(s:ReturnType<typeof save>,time:number){
    current={...s.current}
    origin=time-s.phase
    updated=time
    supply=s.supply
    dark.clear()
    for(const face of s.dark)dark.add(face)
  }
  return {save,restore,set,read,circuit(on:boolean){supply=on},lens(face:string,healthy:boolean){if(healthy)dark.delete(face);else dark.add(face)}}
}
export type Manifest=ReturnType<typeof readAsset>&{number:number,b:number,w:number,h:number,axles:number[]}
export function carrier(a:Manifest,duplicate=false){
  const row:Layout={model:a.model,sections:[0],parts:a.parts.map(p=>p.id).concat('power'),places:[],passages:[],wheels:[],
    power:a.model==='lfse'?'electric':a.model==='hev'?'hybrid':'diesel'}
  for(const {id,center:[x,y,z]} of a.sockets){
    const at:[number,number,number]=[-x,y,-z]
    if(id.startsWith('wheel-')){
      row.parts.push(duplicate?'wheel-0':id)
      row.wheels.push(at)
    }else if(/^(seat-|stand-|driver)/.test(id))row.places.push({key:id,section:0,at,passage:'door-0'})
    else if(id.startsWith('leaf-'))row.parts.push(id)
  }
  for(const [i,u] of [5.278,-1.551].entries())row.passages.push({key:'door-'+i,section:0,at:[a.w,.356,-u],leaves:2})
  if(row.wheels.length!==6||row.places.length!==41)throw Error('Incomplete coach')
  return layout(row)
}

// All dimensions in metres. The carrier stores positions in (v,h,-u).
// These are equipment allocations, not weighbridge readings.
export function profile(asset:Manifest){
  const row=carrier(asset)
  const kg=row.power==='electric'?14500:row.power==='hybrid'?13000:12000
  const assemblies={leaf:4*35,wheels:6*80,ramp:45,rack:25}
  const shell=kg-Object.values(assemblies).reduce((a,b)=>a+b,0)
  return Object.freeze({...row,capacity:40,kg,shell,assemblies:Object.freeze(assemblies),
    centre:Object.freeze([0,row.power==='diesel'?1.1:1.25,.4]),
    clearance:Object.freeze({front:asset.model==='orion'?.762:1.016,rear:1.016,height:2.10}),
    body:Object.freeze({length:asset.b*2,width:asset.w*2,height:asset.h}),
    sweep:Object.freeze({halfWidth:1.62,front:asset.b+.14,rear:-asset.b}),
    ramp:Object.freeze({width:.75,length:1.22,kg:272}),
    rack:Object.freeze({channels:2,assisted:asset.model==='xd40-ion'}),
    sill:Object.freeze({upright:.356,lowered:.254})})
}
