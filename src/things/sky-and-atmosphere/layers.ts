import type {Bank} from '../fog-and-mist/column.ts'
import type {Layer} from './transport.ts'
import {type RGB,type Point} from './optics.ts'

export type Base=Readonly<{origin:Point,generation:number,revision:number,instant:number,sun:RGB,moonDirection:RGB,
  moonPhase:number,visibilityM:number,cloud:number,altitude:number}>
export type Reader=(base:Base,dir:RGB,interval:readonly [number,number],spherical?:boolean)=>Layer|readonly Layer[]|undefined
const vector=(v:RGB,max=Infinity)=>Array.isArray(v)&&v.length===3&&[0,1,2].every(i=>Number.isFinite(v[i])&&v[i]>=0&&v[i]<=max)
function valid(l:Layer,end:number){
  const distance=(x:number)=>Number.isFinite(x)&&x>=0&&x<=end
  if('distance' in l)return distance(l.distance)&&vector(l.T,1)&&vector(l.I)
  return distance(l.start)&&distance(l.end)&&l.start<=l.end&&vector(l.extinction)&&vector(l.scattering)
    &&l.scattering.every((s,i)=>s<=l.extinction[i])&&(l.emission===undefined||vector(l.emission))
    &&(l.total===undefined||typeof l.total==='boolean')
}

export function layers(){
  const registered=new Map<string,Reader>()
  const failures=new Map<string,number>()
  let reading=false,version=0,errors=0
  function guard(){if(reading)throw Error('Recursive atmosphere query')}
  function register(owner:string,reader:Reader,signal?:AbortSignal){
    guard()
    if(!owner.trim()||registered.has(owner)||typeof reader!=='function')throw Error('Invalid or duplicate atmosphere layer')
    signal?.throwIfAborted()
    registered.set(owner,reader);version++
    const remove=()=>{
      if(registered.get(owner)===reader){registered.delete(owner);version++}
      signal?.removeEventListener('abort',remove)
      cleanup.delete(remove)
    }
    cleanup.add(remove)
    signal?.addEventListener('abort',remove,{once:true})
    return remove
  }
  const cleanup=new Set<()=>void>()
  function collect(frame:Base,dir:RGB,length:number,skip?:string,spherical=true){
    guard()
    const entries:Layer[]=[]
    if(!registered.size)return entries
    reading=true
    try{
      const interval=Object.freeze([0,length] as const),d=Object.freeze([...dir] as const)
      for(const id of [...registered.keys()].sort()){
        if(id===skip)continue
        try{
          const supplied=registered.get(id)?.(frame,d,interval,spherical)
          if(supplied===undefined)continue
          const list=Array.isArray(supplied)?supplied:[supplied as Layer]
          if(!list.every(l=>valid(l,length)))throw RangeError('Invalid atmosphere layer')
          entries.push(...structuredClone(list))
        }catch{
          if(failures.get(id)!==frame.revision){
            failures.set(id,frame.revision);errors++
            console.warn('Ignored atmosphere layer',id,frame.revision)
          }
        }
      }
    }finally{reading=false}
    return entries
  }
  function compiled(){
    return (registered.get('fog-and-mist') as (Reader&{bank?:Bank})|undefined)?.bank
  }
  return {register,collect,guard,get version(){return version},get bank(){return compiled()},
    invalidate(){guard();version++},
    get cpuCount(){return registered.size-Number(!!compiled())},
    get count(){return registered.size-Number(compiled()?.strength===0)},
    has:(name:string)=>registered.has(name),stats:()=>({errors,owners:[...failures.keys()]}),
    stop(){for(const remove of cleanup)remove();failures.clear()}}
}
