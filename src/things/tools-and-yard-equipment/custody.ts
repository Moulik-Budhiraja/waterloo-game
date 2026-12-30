import {bin,createInventory,itemId,type Inventory,type Change,type Place,type Request,type Batch} from '../inventory-and-ownership/index.ts'
import {allowed} from '../inventory-and-ownership/rights.ts'
const source='tools-and-yard-equipment',id=(key:string)=>itemId(source,key)
const floor=(z:number):Place=>({city:'Kitchener',level:0,room:'garage',anchor:'slab',support:'floor',xyz:[0,0,z],q:[0,0,0,1]})
export function transaction(inv:Inventory,actor:string,change:Change,minute:number){
  const q:Request={actor,minute,changes:[change],producer:source,serial:inv.serial(source),expected:{}}
  const view=inv.get(change.id)
  if(!view)return
  const chain=change.kind==='revoke'?[view.id]:change.kind==='take'?view.path:[view.id,...view.path]
  if(!chain.every(k=>allowed(inv.get(k)!,actor,'move',minute)))return
  const p=inv.preview(q)
  if(p.status==='valid')return {...q,expected:p.expected}
}
// The isolated rack and loading stand use the same authority and revision path as a placed unit.
export function station(parcel=40000){
  let inventory=createInventory(),pending:Request|undefined,last:Request|undefined
  const units:Batch['units']=[
    {key:'rack',owner:'G',place:floor(-1.08),def:{kind:'rack',size:[920,940,460],mass:10500,bins:{low:bin([840,360,420],20000,16)}}},
    {key:'tub',owner:'G',place:{parent:id('rack'),slot:'low',position:'0'},def:{kind:'tub',size:[560,280,390],mass:1400,hands:2,bins:{main:bin([500,240,330],12000,16)}}},
    {key:'drill',owner:'R',place:{parent:id('tub'),slot:'main',position:'0'},def:{kind:'tool',size:[240,220,85],mass:1800,hands:2}},
    {key:'barrow',owner:'G',place:floor(-3),def:{kind:'tool',size:[640,660,1380],mass:12500,hands:2,bins:{tray:bin([500,250,700],40000,4)}}},
    {key:'parcel',owner:'G',place:floor(-4),def:{kind:'parcel',size:[480,230,650],mass:parcel,hands:2}}
  ]
  inventory.register(source,1,{units:units.map(u=>({...u,permitted:['P']}))})
  const get=(key:string)=>inventory.get(id(key))!
  function reserve(action:string){
    const tub=get('tub'),drill=get('drill')
    const changes:Record<string,Change>={
      tub:{kind:'hold',id:tub.id},place:{kind:'drop',id:tub.id,place:floor(-.55)},
      drill:{kind:'hold',id:drill.id},take:{kind:'take',case:'tool',location:'garage',id:drill.id,place:{actor:'P',slot:'right'}},
      load:{kind:'stow',id:id('parcel'),place:{parent:id('barrow'),slot:'tray',position:'0'}},
      empty:{kind:'move',id:id('parcel'),place:floor(-5)}
    }
    if((action==='drill'||action==='take')&&tub.path.length||action==='place'&&tub.holder!=='P')return false
    pending=transaction(inventory,'P',changes[action],1050)
    return !!pending
  }
  function commit(action:string){
    if(action==='work'||action==='deploy')return true
    if(!pending||inventory.commit(pending).status!=='committed')return false
    last=pending;pending=undefined;return true
  }
  return {reserve,commit,revoke(){const q=transaction(inventory,'R',{kind:'revoke',id:id('drill'),recipient:'P'},1050);if(q)inventory.commit(q)},
    replay(){if(last)return inventory.commit(last).status},save:()=>inventory.save(),reload(data:ReturnType<Inventory['save']>){inventory=createInventory(data);pending=undefined},
    read(){const tub=get('tub'),drill=get('drill');return {rack:get('rack').gross,tub:tub.gross,grip:tub.grip,stored:!!tub.path.length,
      // A nested child inherits its container's holder but does not occupy another hand.
      drill:drill.path.length?null:drill.holder,nested:drill.path.some(parent=>parent===tub.id),owner:drill.owner,thefts:drill.thefts?.length??0,barrow:get('barrow').gross,serial:inventory.serial(source)}}}
}
