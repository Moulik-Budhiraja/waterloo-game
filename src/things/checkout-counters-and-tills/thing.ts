import {registerCounters} from './budget.ts'
import {portable} from './portable.ts'
import {directory,consumers,survey} from './city.ts'
import type {SaveState} from '../save-state/service.ts'
import type {InteractionArbitration} from '../interaction-arbitration/index.ts'
import type {Economy} from '../economy/thing.ts'
import {Lane} from './lane.ts'
import type {Thing} from '../feature-modules/index.ts'
import type {Furniture,Room} from '../furniture-asset-contract/index.ts'
import {readAsset} from '../asset-pipeline/index.ts'
import {models,Equipment,type Model} from './equipment.ts'

export function propose(furniture:Furniture,model:Model,raw:unknown){
  const asset=readAsset(raw)
  if(asset.model!==model||asset.item!=='checkout-counters-and-tills')throw Error('Wrong counter')
  const [w,,d,,,cents]=models[model],grams=models[model][4]
  const result=furniture.define(asset,{
    version:1,variant:'used',revision:1,family:'checkout',kind:'functional',mount:'fixed',supports:['floor'],
    bearings:['foot-0','foot-1','foot-2','foot-3'],installation:[],size:[w,Math.ceil(asset.levels[0].bounds[1]*1000),d],
    dryGrams:grams,cents,valuationRevision:1,hands:2,
    roles:[{id:'frame',grams,component:'frame',profile:'metal',breakable:true,removable:false,children:[]}],
    points:[{id:'use',part:'frame',socket:'face',verb:'use',handler:'checkout',profiles:['adult'],entry:['body'],exit:['body'],
      body:'body',required:['frame'],spaces:['service'],targets:{hand:'face',stance:'stance',facing:'facing'}}],
    grips:[{id:'rig',operators:[['left','right']],rating:{grams,size:[w,Math.ceil(asset.levels[0].bounds[1]*1000),d]}}],
    stores:[],slots:[],levels:asset.levels.map(()=>asset.sockets)
  })
  if(!result.ok)throw Error(JSON.stringify(result.errors))
  return result.definition
}
export function fixture(instance:string):Room{
  return {instance,support:{id:'floor',ancestors:[],pose:{center:[0,0,0],rotation:[0,0,0,1]},
    gap:([x,y,z])=>Math.max(Math.abs(x),Math.abs(z))<=4?y:undefined},
    obstacles:[],required:['use'],connected:true,route:()=>true}
}
export function checkouts(furniture:Furniture){
  return {
    ...directory(),consumers,survey,portable,
    displays:new Map<object,{remaining:number,restore:()=>void}>(),
    groups:new Set<{visible:boolean}>(),
    propose:(model:Model,raw:unknown)=>propose(furniture,model,raw),
    fit:furniture.fit,bind:furniture.bind,atStation:furniture.read,points:furniture.points,
    catalogue:()=>furniture.catalogue({family:'checkout'}),
    lane:(...args:ConstructorParameters<typeof Lane>)=>new Lane(...args),equipment:(model:Model)=>new Equipment(model)
  }
}
type RecordData=ReturnType<Lane['save']>
function accepts(value:unknown){
  return Array.isArray(value)&&value.every(row=>row&&typeof row.key==='string'&&row.key&&
    Object.hasOwn(models,row.model)&&Array.isArray(row.counts)&&Array.isArray(row.loads))&&
    new Set(value.map(row=>row.key)).size===value.length
}
export type Checkouts=ReturnType<typeof checkouts>
export let installed:Checkouts|undefined
export default {
  id:'checkout-counters-and-tills',version:1,scope:'world',accepts,
  requires:['furniture-asset-contract','economy','inventory-and-ownership','save-state','interaction-arbitration'],
  setup(ctx){
    const service=checkouts(ctx.get<Furniture>('furniture-asset-contract'))
    if(typeof window!=='undefined'){
      ctx.onCleanup(registerCounters(service.groups))
      installed=service
      ctx.onCleanup(()=>{if(installed===service)installed=undefined})
    }
    const saved=new Map(((ctx.saved??[]) as RecordData[]).map(row=>[row.key,row]))
    const stations=new Map<string,Lane>()
    const store=ctx.get<SaveState>('save-state')
    const resolver=ctx.get<InteractionArbitration>('interaction-arbitration')
    const economy=ctx.get<Economy>('economy')
    const safe=()=>['empty','pending','durable'].includes(store.snapshot('checkout-counters-and-tills').status)
    ctx.onCleanup(store.watch('checkout-counters-and-tills',()=>{
      if(!safe())for(const lane of stations.values())lane.cancel('save conflict')
    }))
    function attach(e:Equipment,providers:Omit<ConstructorParameters<typeof Lane>[1],'economy'|'furniture'|'checkpoint'|'cash'>,
      select:Parameters<Lane['provider']>[0]){
      const key=providers.key
      if(!safe()||stations.has(key))throw Error('Unavailable checkout')
      const lane=new Lane(e,{...providers,cash:undefined,economy,furniture:ctx.get<Furniture>('furniture-asset-contract'),
        checkpoint:()=>ctx.checkpoint()})
      const row=saved.get(key)
      if(row)lane.restore(row)
      const off=resolver.register(lane.provider(v=>safe()?select(v):undefined))
      stations.set(key,lane)
      function release(){
        if(stations.get(key)!==lane)return
        lane.cancel()
        off()
        saved.set(key,lane.save())
        stations.delete(key)
      }
      ctx.onCleanup(release)
      return {lane,release}
    }
    let elapsed=0
    return {service:{...service,attach},update({dt}){
      for(const [key,screen] of service.displays){
        screen.remaining-=dt
        if(screen.remaining<=0){
          service.displays.delete(key)
          screen.restore()
        }
      }
      const before=Math.round(elapsed)
      elapsed+=dt*1000
      for(const lane of stations.values()){
        const e=lane.equipment
        if(lane.active||e.printing||e.loads.length)lane.advance(lane.time+Math.round(elapsed)-before)
      }
    },save(){
      for(const [key,lane] of stations)saved.set(key,lane.save())
      return [...saved.values()]
    }}
  }
} satisfies Thing
