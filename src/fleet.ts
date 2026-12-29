import {market} from './fleet-market.ts'
export const stops={
  plaza:[259.905,7.454,-247.372,.5,258.356,7.639,-250.206],
  shell:[195.886,8.138,-817.332,.47,194.612,8.147,-816.684],
  petro:[206.692,7.987,-767.443,-1.100796327,206.044,7.927,-768.718],
  return:[269.653,7.485,-252.697,.5,268.104,7.632,-255.532]
}
export type Stop=keyof typeof stops
type Person='resident'|'seller'|'buyer'
type Reading={date:number,reading:number,unit:'km'|'mi',offset?:number}
export function verified(history:Reading[],km:number){
  let high=0
  if(!history.length)return false
  for(const r of [...history].sort((a,b)=>a.date-b.date)){
    const distance=r.reading*(r.unit==='mi'?1.609344:1)+(r.offset??0)
    if(!Number.isFinite(distance)||distance<high)return false
    high=distance
  }
  return high===km
}
export const actions=['inspect','buy','register','drive','fuel','park','report','recover','authorize','repair','packet','sell','registerBuyer'] as const
type Action=typeof actions[number]
export type Command={id:string,revision:number,action:Action|'talk'|'offer'|'low'|'leaveKey'|'takeKey'|'loss'|'challenge'|'correct',minute:number,epoch:number,stop?:Stop,invoice?:number,litres?:number}
export function initial(){
  return {
    vin:'SIM-CIVIC-01',asked:false,offered:false,refused:false,keyInside:false,missing:false,disputed:false,evidence:[] as string[],visitor:null as null|typeof market[number],revision:0,stage:0,minute:0,location:'plaza' as Stop,
    owner:'seller' as Person,plate:'seller' as Person|null,epoch:1,
    keys:{seller:2,resident:0,buyer:0},cash:{seller:0,resident:2500000,buyer:2500000},
    km:84000,ml:5000,wear:0,damage:0,lien:false,documents:true,energy:'regular',
    history:[79750,83500,84000].map((reading,date):Reading=>({date,reading,unit:'km'})),
    occupied:{} as Partial<Record<Stop,string>>,
    incident:null as null|{owner:Person,value:number,km:number,at:Stop,open:boolean,vin:string},
    order:null as null|{owner:Person,estimate:number,total:number,km:number,value:number},
    receipts:[] as {command:Command,balance:number,value:number,owner:Person}[]
  }
}
export type State=ReturnType<typeof initial>
export function applyFleet(wallet:Pick<import('./city-state.ts').CityState,'data'|'money'>,before:State,next:State){
  const {data,money}=wallet,{keys}=data,previous=data.fleet,hadFleet='fleet' in data
  const prior=keys.indexOf(next.vin),holds=next.owner==='resident'&&next.keys.resident>0
  // The first wallet checkpoint must include the transfer and its matching VIN key.
  data.fleet=next
  if(prior>=0)keys.splice(prior,1)
  if(holds)keys.push(next.vin)
  if(!money)data.cash=next.cash.resident/100
  else if(!money.fleet(before,next)){
    if(hadFleet)data.fleet=previous
    else delete data.fleet
    if(holds)keys.pop()
    if(prior>=0)keys.splice(prior,0,next.vin)
    return false
  }
  return true
}
export const purchasePrice=1800000
export const value=(s:State)=>purchasePrice-s.wear-s.damage
function check(ok:unknown,why:string):asserts ok{if(!ok)throw Error(why)}
function safeSale(state:State,c:Command){
  return state.stage===6&&c.action==='packet'&&state.owner==='resident'
}
export function settle(old:State,c:Command){
  const prior=old.receipts.find(r=>r.command.id===c.id)
  if(prior){
    check(JSON.stringify(prior.command)===JSON.stringify(c),'Receipt conflict')
    return old
  }
  const direct=safeSale(old,c)
  const conversation=['talk','offer','low'].includes(c.action)
  const keyAction=['leaveKey','takeKey','loss'].includes(c.action)
  const audit=c.action==='challenge'||c.action==='correct'
  check(Number.isFinite(c.minute)&&c.minute>=0&&c.minute<1440,'Invalid time')
  check(c.revision===old.revision&&(direct|| (conversation?old.stage===0:keyAction?old.stage===6:audit?old.stage===1:c.action===actions[old.stage])),'Stale offer')
  const s=structuredClone(old),a=c.action
  const pay=(person:Person,n:number)=>{
    check(Number.isSafeInteger(n)&&n>=0&&s.cash[person]>=n,'Insufficient funds')
    s.cash[person]-=n
  }
  const transfer=(person:Person,n:number)=>{
    pay(person,n)
    s.cash[s.owner]+=n
    s.keys[s.owner]=0;s.owner=person;s.keys[person]=2;s.epoch++
    s.plate=null
  }
  const record=()=>s.history.push({date:3+s.revision,unit:'km',reading:s.km})
  if(conversation){
    check(s.owner==='seller'&&!s.offered,'No seller')
    if(a==='talk')s.asked=true
    else{
      check(s.asked,'Ask the seller first')
      if(a==='low')s.refused=true
      else s.offered=true
    }
  }
  if(a==='inspect')check(s.offered,'No offer')
  if(keyAction){
    check(s.owner==='resident'&&!s.missing,'No access')
    if(a==='leaveKey'){
      check(!s.keyInside&&s.keys.resident>0,'No spare')
      s.keys.resident--;s.keyInside=true
    }else{
      check(s.keyInside,'No key inside')
      s.keyInside=false
      if(a==='takeKey')s.keys.resident++
      else s.missing=true
    }
  }
  if(a==='packet')check(!s.missing&&!s.keyInside,'Retrieve key')
  if(a==='report')check(s.missing&&s.owner==='resident','No loss')
  if(a==='challenge'){
    check(!s.disputed,'Already disputed')
    s.history.push({date:3,reading:62000,unit:'km'})
    s.evidence.push('Seller submitted 62,000 km after 84,000 km')
    s.disputed=!verified(s.history,s.km)
  }
  if(a==='correct'){
    check(s.disputed&&s.history.at(-1)?.reading===62000,'Verify service record')
    s.history.pop()
    s.evidence.push('Service record confirms 84,000 km. Seller withdrew 62,000 km entry.')
    record()
    s.disputed=false
  }
  if(['inspect','buy','packet','sell'].includes(a)){
    check(verified(s.history,s.km),'Check mileage history')
    check(!s.lien&&s.documents&&!s.incident?.open,'Title on hold')
    check(s.owner===(s.stage<2?'seller':'resident'),'Check seller')
  }
  if(a==='buy')transfer('resident',purchasePrice)
  if(a==='register'){
    check(s.owner==='resident'&&s.documents,'Check papers')
    pay('resident',240500+5900);s.plate=s.owner;record()
  }
  if(a==='drive'||a==='park'){
    check(s.owner==='resident'&&s.plate===s.owner&&s.keys.resident&&c.epoch===s.epoch,'Key or permit invalid')
    const to=c.stop??(a==='drive'?'shell':'return')
    check(a==='drive'?to==='shell'||to==='petro':to==='return'||to==='plaza','Unknown route')
    check(!s.occupied[to],'Space occupied')
    check(s.ml>=79&&['regular','phev'].includes(s.energy),'Check fuel')
    if(to==='petro'&&!s.occupied.return){
      s.visitor={...market[Math.floor(c.minute)%market.length]}
      s.occupied.return=s.visitor.model
    }
    s.location=to;s.ml-=79;s.km++;s.wear+=5;record()
  }
  if(a==='fuel'){
    const ml=(c.litres??10)*1000
    check(['regular','phev'].includes(s.energy)&&Number.isSafeInteger(ml)&&ml>0&&ml+s.ml<=46900,'Check fuel or volume')
    pay('resident',Math.round(ml*1434/10000));s.ml+=ml
  }
  if(a==='report')s.incident={owner:s.owner,value:value(s),km:s.km,at:s.location,open:true,vin:s.vin}
  if(a==='recover'){
    check(s.incident?.open&&s.incident.vin===s.vin&&s.owner===s.incident.owner,'Verify release')
    s.incident.open=false;s.missing=false;s.keys.resident=2;s.damage=85000;s.epoch++
  }
  if(a==='authorize'){
    s.order={owner:s.owner,estimate:60000,total:0,km:s.km,value:value(s)}
    s.lien=true
  }
  if(a==='repair'){
    const amount=c.invoice??64000
    check(s.order&&s.order.owner===s.owner&&amount<=s.order.estimate*1.1,'Dispute invoice')
    check(!s.occupied[s.location],'Bay occupied')
    pay(s.order.owner,amount);s.order.total=amount;s.lien=false;s.damage=25000;record()
  }
  if(a==='packet')pay('resident',2000)
  if(a==='sell'){
    check(s.cash.buyer>=value(s)+Math.round(Math.max(value(s),1750000)*.13)+5900,'Insufficient funds')
    transfer('buyer',value(s))
  }
  if(a==='registerBuyer'){
    check(s.owner==='buyer'&&!s.plate&&s.keys.buyer===2,'Check buyer papers')
    pay('buyer',Math.round(Math.max(value(s),1750000)*.13)+5900)
    s.plate=s.owner;record()
  }
  s.minute=c.minute
  if(direct)s.stage=11
  else if(!audit&&!conversation&&!keyAction)s.stage++
  s.revision++
  s.receipts.push({command:{...c},balance:s.cash.resident,value:value(s),owner:s.owner})
  return s
}
