import type {Context} from '../feature-modules/index.ts'
import type {RoadReader} from '../vehicle-handling-physics/model.ts'
import type {GroundMaterials,Handling,Feel} from '../ground-material-behaviour/thing.ts'
import type {Surfaces} from '../ground-surfaces/index.ts'
import type {Environment} from '../environment-state/index.ts'
import {liveScene} from '../perception/scene.ts'
import {forests} from '../surface-weather-layer/render.ts'
import {transmission} from '../surface-weather-layer/film.ts'
import {key} from './water.ts'

type Point={x:number,y:number,z:number}
const owners={resident:'weather-reactions',player:'ice-and-snow-footing',wheel:'winter-driving-traction'}
type Domain=keyof typeof owners
type Reader=(input:Readonly<Record<string,unknown>>)=>unknown
export function responses(){
  const readers=new Map<Domain,Reader>()
  function claimResponse(owner:string,domain:Domain,fn:Reader){
    if(!Object.hasOwn(owners,domain)||owners[domain]!==owner||readers.has(domain)||typeof fn!=='function')throw Error('Unavailable ice response')
    readers.set(domain,fn)
    return ()=>{if(readers.get(domain)===fn)readers.delete(domain)}
  }
  function request(domain:Domain,input:Record<string,unknown>){
    const fn=readers.get(domain)
    if(!fn)return
    try{
      const result=fn(Object.freeze(input)) as {accepted:boolean,target?:number}
      if(result?.accepted===true&&readers.get(domain)===fn){
        if(domain!=='wheel')return true
        const t=result.target
        if(typeof t==='number'&&Number.isFinite(t)&&t>=.05&&t<=1.2)return t
      }
    }catch{ /* Retain the existing response on a failed handoff. */ }
  }
  return {claimResponse,request,has:(domain:Domain)=>readers.has(domain),clear:()=>readers.clear(),bindings:()=>[...readers.keys()]}
}

// Transparent panes and moving vehicles do not cool a stationary film.
export const opaque=(kind:string)=>!['clear','tinted','open','panel','person'].includes(kind)
export function cooling(ctx:Context,ground:Surfaces){
  const bridges=new Set<string>()
  ctx.plan?.data?.streets.forEach((l,i)=>{if(l.bridge&&!l.sky)bridges.add('line-'+i)})
  const loaded=ctx.ground&&Object.create(ctx,{ground:{value:Object.create(ctx.ground,{
    at:{value:(x:number,z:number)=>ctx.ground.known(x,z)?ctx.ground.at(x,z):-Infinity}
  })}})
  function ray(p:Point,sun:readonly number[]){
    if(!loaded||!(sun[1]>0))return false
    const a={x:p.x,y:p.y+.01,z:p.z}
    const b={x:a.x+sun[0]*40,y:a.y+sun[1]*40,z:a.z+sun[2]*40}
    const layers=liveScene(loaded,ctx.clock.current()).hits(a,b)
    if(layers.some(l=>opaque(l.kind)))return true
    const trees=forests.get(ctx.city)?.grid.around(p.x,p.z,56)??[]
    for(const tree of trees){
      const y=tree.y+tree.h*.5,t=(y-a.y)/sun[1]
      if(t>0&&t<=40&&transmission({x:a.x+t*sun[0],y,z:a.z+t*sun[2]},[tree])<1)return true
    }
    return false
  }
  const shade=new Map<string,number>()
  function offset(p:Point,level:string,part:string,air:Environment,saved?:number[],forced?:boolean){
    if(level.startsWith('deck-')||bridges.has(part))return 2
    if(forced!==undefined)return +forced
    const sun=air.sun[1]>0?air.sun:saved
    if(!sun)return 0
    const id=[ground.revision,Math.floor(air.instant/3600000),key(p.x,p.z,level),part].join('/')
    if(shade.size>8192)shade.clear()
    if(!shade.has(id))shade.set(id,+ray(p,sun))
    return shade.get(id)!
  }
  return {offset,bridges}
}

type Model=Handling&{registerRoad:(r:RoadReader)=>()=>void}
export function bindRoad(ctx:Context,ground:Surfaces,response:ReturnType<typeof responses>,
  active:()=>boolean,revision:()=>number,off:(()=>void)[]){
  const materials=ctx.get<GroundMaterials>('ground-material-behaviour')
  const model=ctx.get<Model>('vehicle-handling-physics')
  if(!materials||!model)return
  function target(point:Point,load:number,wheel:number,vehicle:object,feel:Feel){
    if(!response.has('wheel'))return feel.tyre
    const value=response.request('wheel',{vehicle,wheel,point:Object.freeze({...point}),load,feel,H:feel.ice,material:feel.kind})
    return typeof value==='number'?value:feel.tyre
  }
  off.push(model.registerRoad((point,load,index,b)=>{
    if(!active())return
    const {x,y,z}=point
    const deck=ground.deck(x,z)
    const level=deck&&Math.abs(deck.y-y)<.35?deck.level:'ground'
    const feel=materials.at({x,y,z,level})
    return target(point,load,index,b.handle,feel)
  }))
  off.push(materials.handling('ice-and-black-ice',model))
  off.push(materials.patch({
    key(w){
      if(!active())return ''
      const {x,y,z}=w.point,deck=ground.deck(x,z)
      return revision()+'/'+key(x,z,deck&&Math.abs(deck.y-y)<.35?deck.level:'ground')
    },
    target:(w,feel,vehicle)=>target(w.point,w.load,w.index,vehicle,feel)
  }))
}
export type Response=ReturnType<typeof responses>['request']
