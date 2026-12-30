import {ref,type Reference} from './things/localized-text-system/index.ts'
import {alias,verbatim} from './things/localized-text-system/city.ts'
import type {CityState,Contact} from './city-state.ts'

export const equipment={
  fold:{name:'EliteBook laptop',price:50,details:'256 GB · 16 GB RAM · 70% battery health · charger included',stop:1},
  basic:{name:'64 GB phone',price:18,details:'Seller says mint',stop:0},
  compact:{name:'128 GB phone',price:44,details:'Seller says mint',stop:0},
  large:{name:'512 GB phone',price:44,details:'Cracked back',stop:1}
}
export type Model=keyof typeof equipment
export const models=Object.keys(equipment) as Model[]
export type Unit=Model|'original'
export type Account={
  phone:Unit
  left?:{x:number,y:number,z:number}
  revoked:boolean
  authorization?:Unit
  offers:Partial<Record<Model,{seller:Contact,version:number,buyer?:number|'player',amount:number}>>
  inbox:{text:string,read:boolean,field?:Reference}[]
  version:number
}
export function account(city:CityState):Account{
  return city.data.devices??={phone:'original',revoked:false,offers:{},inbox:[],version:0}
}
export function message(a:Account,field:string|Reference){
  a.inbox.unshift({text:alias(field),read:false,...typeof field==='string'?{}:{field}})
}
export function arrange(city:CityState,key:Model,seller:Contact){
  const a=account(city),item=equipment[key]
  if(city.data.custody||a.offers[key]||city.remember(seller.id).trust<0)return false
  a.offers[key]={seller,version:++a.version,amount:item.price}
  message(a,ref('device-market.inbox.item-amount-meet-at-place',{item:verbatim(item.name),amount:Math.round((item.price)*100),place:verbatim(seller.place)}))
  city.save()
  return true
}
export const purchases=new WeakMap<CityState,()=>void>()
export function settle(city:CityState,key:Model,version:number,id:number,buyer:number|'player'){
  const a=account(city),sale=a.offers[key],item=equipment[key]
  if(city.data.custody||!sale||sale.buyer!==undefined||sale.version!==version||
     sale.seller.id!==id||buyer===id||city.remember(id).trust<0)return false
  const apply=()=>{
    const event='device/'+key+'/'+version+'/'+id
    if(buyer!=='player'){
      // The wallet checkpoints the offer and inbox with the seller's credit.
      sale.buyer=buyer
      message(a,ref('device-market.inbox.item-sold-to-another-buyer',{item:verbatim(item.name)}))
      if(city.money&&!city.money.rival(buyer,id,sale.amount*100,event)){
        delete sale.buyer
        a.inbox.shift()
        return false
      }
      city.save()
      return true
    }
    if(city.data.cash<sale.amount||a.left||a.revoked)return false
    const previous=a.phone
    sale.buyer=buyer
    if(key!=='fold')a.phone=key
    city.remember(id).trust++
    const receipt=ref('device-market.inbox.item-amount-paid-at-place',
      {
        item:verbatim(item.name),
        amount:Math.round((sale.amount)*100),
        place:verbatim(sale.seller.place)})
    message(a,receipt)
    if(!city.record(ref('device-market.event.bought-item',{item:verbatim(item.name)}),-sale.amount,'seller/'+id,event)){
      delete sale.buyer
      a.phone=previous
      city.remember(id).trust--
      a.inbox.shift()
      return false
    }
    return true
  }
  const accepted=city.property?city.property.device(key,version,id,buyer,sale.amount,apply):apply()
  if(accepted&&buyer==='player'&&key!=='fold')purchases.get(city)?.()
  return accepted
}
export function openDesk(day:number,minute:number){
  return minute>=(day===0||day===6?750:540)&&minute<1230
}
