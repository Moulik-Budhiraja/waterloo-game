import {label as words} from './things/localized-text-system/city.ts'
import type {Product} from './actions.ts'
import type {CityState} from './city-state.ts'

// Existing first cook and middle queue patron in the Lazeez room.
export const cook=5901510843,customer=5901510846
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
export function load(state:CityState,now:number,unavailable=(id:number)=>false):Stock{
  const d=state.data
  let s=d.supply
  if(!s){d.supply=s=opening(now);state.save()}
  if(now<=s.start+s.minute)return s
  const age=now-s.start
  // One lunch service per two-hour block. Settle the old outbound loads
  // before opening a fresh batch, even on a large clock jump.
  if(s.minute<1&&age>=1&&!unavailable(customer)&&!d.people[customer]?.lunchReceived&&d.work?.customer.id!==customer){
    s.rival=issue(s,'rocks')
    if(s.rival)state.remember(customer).riceOrder=s.start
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
  if(age>=120)d.supply=s=opening(now-age%120)
  state.save()
  return age>=120?load(state,now,unavailable):s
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
export function kitchen(s:Stock){
  const t=s.minute
  const rice=s.received<0?(t<15?'Rice due in '+(15-t)+' min':t<18?'Rice truck here':'Rice retry in '+(45-t)+' min'):
    s.ready?(s.rice?'Rice ready · '+s.rice+' half sides':'Rice sold out'):'Cooking rice · '+(8-s.work)+' min left'
  return rice+'\n'+(s.reserve?'Frozen case · pickup in '+((t<10?10:t<13?t:70)-t)+' min':'Frozen case donated')+
    '\n'+(s.waste?s.waste+' spoiled sides · hauler in '+((t<30?30:t<33?t:90)-t)+' min':s.collected?s.collected+' spoiled sides collected':s.fries+' half sides of fries left')
}
