import {bin,createInventory,itemId,type Inventory,type Place,type Request,type Data} from '../inventory-and-ownership/index.ts'
import {seats,type Chair} from './fit.ts'
import {stock} from './parts.ts'

export function custody(inventory:Inventory,producer:string,id:string,park:Place,desk:Place){
  return (step:'preview'|'grip'|'place'|'return')=>{
    const before=inventory.get(id)
    if(!before)return false
    const grip=step==='preview'||step==='grip'
    const expected=grip?park:{actor:'player',slot:'right'}
    if(grip?JSON.stringify(before.place)!==JSON.stringify(expected):before.holder!=='player')return false
    const q:Request={actor:'player',minute:720,producer,serial:inventory.serial(producer),expected:{[id]:before.revision},
      changes:[grip?{id,kind:'hold'}:{id,kind:'drop',place:step==='place'?desk:park}]}
    const p=inventory.preview(q)
    return p.status==='valid'&&(step==='preview'||inventory.commit({...q,expected:p.expected}).status==='committed')
  }
}
export function fixtureInventory(chair:Chair,parked:boolean,secretary:boolean,data?:Data){
  const inventory=createInventory(data),provider='H/fixture'
  const id=itemId(provider,chair),store=itemId(provider,'drawer')
  const {half,out,height}=seats[chair]
  const floor=(x:number,z:number):Place=>({anchor:'floor',support:'floor',city:'Waterloo',room:'H',level:1,xyz:[x,0,z],q:[0,0,0,1]})
  const park=floor(2.15,0),desk=floor(0,-out/1000)
  if(!data){
    const units:Parameters<Inventory['register']>[2]['units']=[{key:chair,owner:'H',permitted:['player'],
      def:{kind:'chair',mass:stock[chair].grams,size:[2*half,height,2*out],hands:2},place:parked?park:desk}]
    if(secretary)units.push({key:'drawer',owner:'H',def:{kind:'drawer',mass:2500,size:[750,150,280],
      bins:{main:{...bin([700,120,260],5000,8),rotations:[0,5]}}},place:floor(0,.52)},
      {key:'letter',owner:'H',def:{kind:'letter',mass:12,size:[100,1,150]},place:{parent:store,slot:'main'}})
    inventory.register(provider,1,{units})
  }
  return {save:inventory.save,move:custody(inventory,provider,id,park,desk),inspect:()=>({chair:inventory.get(id),
    store:inventory.get(store),letter:inventory.get(itemId(provider,'letter'))})}
}
