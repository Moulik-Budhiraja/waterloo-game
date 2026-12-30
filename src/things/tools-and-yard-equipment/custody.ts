import {bin,createInventory,itemId,type Batch,type Change,type Inventory,type Place,type Request} from '../inventory-and-ownership/index.ts'
import type {Definition} from '../furniture-asset-contract/index.ts'
import type {Edge} from './work.ts'

export const producer='yard-equipment-stage'
const id=(k:string)=>itemId(producer,k)
const stand=(x:number,y:number,z:number):Place=>({city:'Kitchener',room:'garage',anchor:'slab',support:'floor',level:0,xyz:[x,y,z],q:[0,0,0,1]})
export type Faults={glass?:boolean,blocked?:boolean,occupied?:boolean,miss?:boolean,wall?:number,edge?:number,route?:number,
  supply?:boolean,away?:boolean,deny?:boolean,stand?:boolean,parcel?:number,take?:boolean,aim?:string,cp?:number}
export function stageInventory(d:Definition,storage:boolean,f:Faults){
  const model=d.asset.model,inv=createInventory()
  const units:Batch['units']=[]
  if(storage)units.push(
    {key:'rack',owner:'G',permitted:['P'],place:stand(0,0,-1.25),def:{kind:'rack',mass:10500,size:[920,940,460],bins:{low:bin([840,360,420],20000,16)}}},
    {key:'tub',owner:'G',permitted:['P'],place:{parent:id('rack'),slot:'low',position:'0'},def:{kind:'tub',mass:1400,size:[560,280,390],hands:2,bins:{main:bin([500,240,330],12000,16)}}})
  if(model==='barrow')units.push({key:'parcel',owner:'G',permitted:['P'],place:stand(.74,.48,-1),
    def:{kind:'bag',mass:f.parcel??40000,size:[380,180,490]}})
  const installed=['push','rider','snow','barrow','ladder'].includes(model)
  units.push({key:model,owner:storage?'R':'G',permitted:['P'],
    place:storage?{parent:id('tub'),slot:'main',position:'0'}:installed?stand(0,0,0):{actor:'P',slot:'right'},
    def:{kind:'tool',size:d.data.size,mass:d.data.dryGrams,hands:d.data.hands,
      ...(model==='barrow'?{bins:{pan:bin([500,250,700],40000,4)}}:{})}})
  inv.register(producer,1,{units})
  return inv
}
export function custody(inventory:()=>Inventory,model:string,f:Faults){
  const read=(key:string)=>inventory().get(id(key))
  function request(change:Change,actor='P'){
    const inv=inventory()
    const q:Request={producer,serial:inv.serial(producer),actor,minute:1050,changes:[change],expected:{}}
    const result=inv.preview(q)
    return result.status==='valid'?{...q,expected:result.expected}:false
  }
  function commit(q:Request){return inventory().commit(q).status==='committed'}
  function revoke(){
    const q=request({id:id('drill'),kind:'revoke',recipient:'P'},'R')
    return !!q&&commit(q)
  }
  function preview(key:Edge){
    const tub=read('tub'),tool=read(model)!,parcel=read('parcel')
    if(f.blocked||f.occupied)return false
    if(key==='primary'){
      if(model==='barrow'&&parcel){
        if(f.stand===false)return false
        return request({kind:'move',id:parcel.id,place:parcel.path[0]===tool.id?stand(-.74,.48,-1):{parent:tool.id,slot:'pan',position:'0'}})
      }
      if(model==='hose'&&tool.holder)return request({kind:'drop',id:tool.id,place:stand(.4,0,-.55)})
      return
    }
    if(key==='T'){
      if(f.stand===false)return false
      const unit=tub?.holder?tub:tool
      return unit.holder==='P'?request({kind:'drop',id:unit.id,place:stand(0,0,-.55)}):false
    }
    if(['rider','push','barrow','snow'].includes(model)&&f.aim!=='lift')return
    const unit=tub&&f.aim==='tub'?tub:tool
    if(unit.holder||unit.path.length>1)return false
    if(unit.owner!=='P'&&!unit.permitted?.includes('P')){
      if(!f.take)return false
      return request({kind:'take',id:unit.id,location:'garage',case:'drill-theft',place:{actor:'P',slot:'right'}})
    }
    return request({kind:'hold',id:unit.id})
  }
  return {read,preview,commit,revoke}
}
