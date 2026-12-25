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
    propose:(model:Model,raw:unknown)=>propose(furniture,model,raw),
    fit:furniture.fit,bind:furniture.bind,atStation:furniture.read,points:furniture.points,
    catalogue:()=>furniture.catalogue({family:'checkout'}),
    equipment:(model:Model)=>new Equipment(model)
  }
}
export type Checkouts=ReturnType<typeof checkouts>
export let installed:Checkouts|undefined
export default {
  id:'checkout-counters-and-tills',
  requires:['furniture-asset-contract','economy','inventory-and-ownership','save-state','interaction-arbitration'],
  setup(ctx){
    const service=checkouts(ctx.get<Furniture>('furniture-asset-contract'))
    if(typeof window!=='undefined'){
      installed=service
      ctx.onCleanup(()=>{if(installed===service)installed=undefined})
    }
    return {service}
  }
} satisfies Thing
