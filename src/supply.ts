import {label as words} from './things/localized-text-system/city.ts'
import {ref} from './things/localized-text-system/index.ts'
import {english} from './things/localized-text-system/screen.ts'
import {caption} from './things/localized-text-system/controls.ts'
import type {Product} from './actions.ts'
import type {CityState,Memory} from './city-state.ts'

// Existing first cook and middle queue patron in the Lazeez room.
export const cook=5901510843,customer=5901510846
// Lunch lasts the day it arrived. Marks saved before the day was kept have run out.
export const lunchOn=(m:Memory|undefined,day:number)=>m?.lunchDay===day?m.lunchReceived:undefined
export const steward=9000000087
export const pickupSpot={x:263.34948,z:-255.22787}
const recipes={rocks:[2,0],half:[1,1],sticks:[0,2]}
export type Box=keyof typeof recipes
export function box(p?:Product):p is Box{return p==='rocks'||p==='half'||p==='sticks'}

function opening(start:number){
  return {start,minute:0,chicken:4,rice:2,fries:4,reserve:4,waste:0,rescued:0,collected:0,
    received:-1,work:0,ready:false,rival:false,sales:0}
}
export type Stock=ReturnType<typeof opening>&{epoch?:number}
export function shortage(s:Stock,p:Box){
  const [rice,fries]=recipes[p]
  if(!s.chicken)return 'Chicken sold out'
  if(s.rice<rice)return s.received<0?'Rice delayed':s.ready?'Rice sold out':'Rice cooking'
  if(s.fries<fries)return 'Fries sold out'
}
type Shortage=NonNullable<ReturnType<typeof shortage>>
export const shortageReasons={'Chicken sold out':'chicken','Rice delayed':'delayed','Rice sold out':'empty','Rice cooking':'cooking','Fries sold out':'fries'} as const
// Already priced: leave off order so the generic price wrapper won't flatten this to English.
export function shortageCaption(missing:Shortage,amount:number){
  return caption(ref('supply.stock.counter',{reason:shortageReasons[missing],amount}))
}
export function issue(s:Stock,p:Box){
  if(shortage(s,p))return false
  const [rice,fries]=recipes[p]
  s.chicken--;s.rice-=rice;s.fries-=fries;s.sales++
  return true
}
function tillReady(s:Stock){return Math.min(120,s.minute+8-s.work)}
export function nextStop(s:Stock){
  return Math.min(...[1,10,13,15,18,20,30,33,45,70,90,120,
    s.received>=0&&!s.ready?tillReady(s):120].filter(t=>t>s.minute))
}
function advance(s:Stock,now:number,d:CityState['data'],unavailable:(id:number)=>boolean,
  onOrder?:(start:number)=>void):Stock{
  if(now<=s.start+s.minute)return s
  const age=now-s.start
  // One lunch service per two-hour block. Settle the old outbound loads
  // before opening a fresh batch, even on a large clock jump.
  if(s.minute<1&&age>=1&&!unavailable(customer)&&!lunchOn(d.people[customer],Math.floor(s.start/1440))&&d.work?.customer.id!==customer){
    s.rival=issue(s,'rocks')
    if(s.rival)onOrder?.(s.start)
  }
  if(age>=20){s.waste+=s.fries;s.fries=0}
  if(age>=45&&s.received<0)s.received=45
  if(s.received>=0&&!s.ready&&!unavailable(cook)){
    s.work=Math.min(8,s.work+age-Math.max(s.minute,s.received))
    if(s.work===8){s.ready=true;s.rice+=4}
  }
  if(age>=70){s.rescued+=s.reserve;s.reserve=0}
  if(age>=90){s.collected+=s.waste;s.waste=0}
  s.minute=age
  return age>=120?advance(opening(now-age%120),now,d,unavailable,onOrder):s
}
export function previewStock(state:CityState,now:number,unavailable=(id:number)=>false):Stock{
  const {supply}=state.data
  return supply?advance({...supply},now,state.data,unavailable):opening(now)
}
export function load(state:CityState,now:number,unavailable=(id:number)=>false):Stock{
  const d=state.data,s=d.supply
  if(s&&now<=s.start+s.minute)return s
  d.supply=s?advance(s,now,d,unavailable,start=>{state.remember(customer).riceOrder=start}):opening(now)
  state.save()
  return d.supply
}
export function stockOffer(s:Stock){
  // The clock can copy a new batch into the same live stock object.
  const {start,minute}=s
  return (current:Stock)=>current===s&&current.start===start&&current.minute===minute
}
export function counterOffer(s:Stock,source:Stock|null=s){
  const {start,sales}=s
  // With no kitchen yet, the opening minute is provisional. Take still
  // checks the current recipe and rejects any intervening sale.
  if(!source)return (current:Stock)=>current.sales===sales
  const live=source.start===start?source:undefined
  return (current:Stock)=>(!live||current===live)&&current.start===start&&current.sales===sales
}
export function cargo(s:Stock){
  const t=s.minute
  if(t>=10&&t<13&&s.reserve)return 'frozen fries'
  if(t>=15&&t<18&&s.received<0)return 'rice'
  if(t>=30&&t<33&&s.waste)return 'organics'
}
export function transfer(state:CityState,s:Stock,parcel:ReturnType<typeof cargo>){
  if(!parcel||state.data.supply!==s||cargo(s)!==parcel||state.data.custody)return false
  if(parcel==='rice')s.received=s.minute
  if(parcel==='frozen fries'){s.rescued+=s.reserve;s.reserve=0}
  if(parcel==='organics'){s.collected+=s.waste;s.waste=0}
  state.remember(steward).trust++
  state.record(parcel==='rice'?words('supply.history.rice-received-pot-started'):parcel==='organics'?words('supply.history.organics-collected'):words('supply.history.frozen-fries-donated'))
  return true
}
export function kitchenLines(s:Stock){
  const t=s.minute
  const rice=s.received<0?(t<15?ref('supply.kitchen.rice-due',{minutes:15-t}):
    t<18?words('supply.kitchen.rice-here'):ref('supply.kitchen.rice-retry',{minutes:45-t})):
    s.ready?(s.rice?ref('supply.kitchen.rice-ready',{count:s.rice}):words('supply.kitchen.rice-empty')):
      ref('supply.kitchen.cooking',{minutes:8-s.work})
  const frozen=s.reserve?ref('supply.kitchen.pickup',{minutes:(t<10?10:t<13?t:70)-t}):words('supply.kitchen.donated')
  const sides=s.waste?ref('supply.kitchen.waste',{count:s.waste,minutes:(t<30?30:t<33?t:90)-t}):
    s.collected?ref('supply.kitchen.collected',{count:s.collected}):ref('supply.kitchen.fries',{count:s.fries})
  return [rice,frozen,sides]
}
export function kitchen(s:Stock){return kitchenLines(s).map(english).join('\n')}
