import {ref,literal,type Reference} from './things/localized-text-system/index.ts'
import {fixed,english,phrase} from './things/localized-text-system/screen.ts'
import {planned} from './things/localized-text-system/messages.ts'
import {label as words} from './things/localized-text-system/city.ts'
import type {CityState} from './city-state.ts'
export const stops=['1264','1123','2515','2516','2530','2518','2519','1078']
export const names=['Waterloo · Platform 5','Davis Centre','South Campus Hall','Environment 3','Quantum Nano Centre','University Club','Matthews Hall','Waterloo · Platform 6']
export const due=[120,180,300,420,480,540,600,720]
export const clock=(t:number)=>new Date((28800+Math.floor(t))*1000).toISOString().slice(11,19)
export const duty='20261217/394482/UW-relief-1'
export function resident(name:string,from:number,to:number,media:string,cents:number,plan:string,ready=0){
  return {name,from,to,media,cents,plan,ready,version:1,status:'waiting',expires:0,paid:0,aid:false,coins:[] as number[],reason:'',asked:false,accepted:false,validated:false}
}
export function start(){
  const jo=resident('Jo',0,4,'EasyGO',700,'Meet lab partner')
  jo.aid=true
  const sam=resident('Sam',0,5,'cash',400,'Visit University Club')
  sam.coins=[200,200]
  const imani=resident('Imani',0,3,'EasyGO',500,'08:15 workshop',135)
  imani.expires=3900
  return {crossing:null as null|{index:number,out:boolean,f:number,phase?:"approach"|"contact"|"boarding"},date:'2026-12-17',seconds:45,stop:0,doors:false,ramp:false,driving:false,progress:0,rolling:false,
    owner:'depot',vehicle:'394482',trip:'4221519',receipts:{} as Record<string,number>,departures:[] as number[],
    obstructed:false,reader:true,relief:true,hold:0,inventory:[] as string[],residents:[
      resident('Ren',0,2,'WatCard',0,'South Campus Hall appointment'),jo,sam,imani,
      resident('Bea',1,7,'mobile',0,'Meet friend',30)]}
}
export type State=ReturnType<typeof start>
export type Rider=State['residents'][number]
export const aboard=(s:State)=>s.residents.filter(r=>r.status==='aboard')
export const queue=(s:State)=>s.residents.filter(r=>r.from===s.stop&&r.status==='waiting'&&r.ready<=s.seconds)
export const exit=(s:State)=>aboard(s).find(r=>r.to===s.stop)
export const spaces=(s:State)=>31-aboard(s).reduce((n,r)=>n+(r.aid?4:1),0)
export function miss(r:Rider,reason:string){
  if(r.status!=='waiting')return
  r.reason=reason;r.version++;r.status='4221518'
  r.plan=r.name==='Imani'?'08:32 bus · 08:37 EV3 · 09:00 make-up workshop':r.name==='Bea'?'08:33 bus · meet friend after 08:42':'08:32 loop · reschedule '+r.plan
}
export function signOn(s:State,keys:string[]){
  if(s.owner!=='depot')return
  s.owner='driver'
  if(!keys.includes('cab key'))keys.push('cab key')
  s.inventory=keys
}
export function saveSignOn(s:State,city:{data:{keys:string[],busDuty?:State},save:()=>boolean,outcome?:()=>boolean}){
  const {data}=city,{keys}=data
  if(s.owner==='driver')return city.save()
  if(s.owner!=='depot')return false
  const inventory=s.inventory,previous=data.busDuty,hadDuty='busDuty' in data,count=keys.length
  signOn(s,keys)
  data.busDuty=s
  if(city.save())return true
  s.owner='depot';s.inventory=inventory
  if(hadDuty)data.busDuty=previous
  else delete data.busDuty
  if(keys[count]==='cab key'){
    keys.splice(count,1)
    // The provider may have issued the key before city persistence failed.
    city.outcome?.()
  }
  return false
}
export const canLeave=(s:State)=>!s.driving&&!s.rolling&&!s.progress&&!s.crossing&&!s.ramp&&!s.obstructed&&!s.doors
export const readerProgress=(r:Rider)=>r.aid?6.1/14:3.30/9
// The existing API returns the English diagnostic. The panel retains the
// same outcome as data so a refresh never runs a command or validates twice.
export type Feedback=Reference|{receipt:Pick<Rider,'name'|'paid'|'expires'>}
export function feedback(message:Feedback,format=phrase){
  if(!('receipt' in message))return format(message)
  const {name,paid,expires}=message.receipt
  const fare=paid?ref(paid===400?'bus.receipt.cash':'bus.receipt.charge',{amount:paid}):
    fixed(expires?'bus.status.transfer':'bus.status.pass')
  const values={name:literal(name),fare:literal(format(fare))}
  return format(expires?ref('bus.receipt.valid',{...values,time:literal(clock(expires))}):ref('bus.receipt.pass',values))
}
export function stepCrossing(s:State,dt:number){
  const result=crossingText(s,dt)
  return result&&feedback(result,english)
}
export function crossingText(s:State,dt:number){
  const c=s.crossing
  if(!c||c.phase==='contact')return
  const r=s.residents[c.index]
  c.f+=dt/(r.aid?14:9)
  if(c.phase==='approach'&&c.f>=readerProgress(r)){
    c.f=readerProgress(r)
    c.phase='contact'
    return validateText(s,r)
  }
  if(c.f>=1)return finishText(s)
}
export function finishCrossing(s:State){
  const result=finishText(s)
  return result?feedback(result,english):''
}
function finishText(s:State){
  const c=s.crossing
  if(!c||c.f<1||!c.out&&!s.residents[c.index].validated)return
  const r=s.residents[c.index]
  s.crossing=null
  if(!c.out){r.status='aboard';return ref('bus.status.aboard',{name:literal(r.name)})}
  r.status='arrived'
  if(r.name==='Ren')s.obstructed=true
  if(r.name==='Imani'&&s.seconds+120>900)r.plan='09:00 make-up workshop'
  return ref('bus.status.plan',{name:literal(r.name),plan:planned(r.plan)})
}
export function act(s:State,key:string){return feedback(actText(s,key),english)}
export function actText(s:State,key:string,city?:Pick<CityState,'record'|'money'>):Feedback{
  if(s.owner!=='driver'||!s.inventory.includes('cab key'))return fixed('bus.status.closed')
  if(s.crossing){
    const c=s.crossing,r=s.residents[c.index]
    if(c.phase!=='contact')return fixed('bus.status.cross')
    if(key==='c'){s.reader=true;return fixed('bus.status.reader')}
    if(key==='f'&&!r.validated)return validateText(s,r)
    if(key==='b'&&r.validated){
      c.phase='boarding'
      return ref('bus.status.boarding',{name:literal(r.name)})
    }
    return fixed('bus.status.cross')
  }
  if(s.driving){
    if(key==='g')s.rolling=!s.rolling
    return s.rolling?fixed('bus.status.drive'):fixed('bus.status.brake')
  }
  const off=exit(s),next=off||queue(s)[0]
  if(key==='o'){
    if(s.doors&&(s.obstructed||s.ramp))return s.ramp?fixed('bus.status.stow'):fixed('bus.status.bag')
    s.doors=!s.doors
    return s.doors?fixed('bus.status.open'):fixed('bus.status.secure')
  }
  if(key==='r'&&s.doors){s.ramp=!s.ramp;return s.ramp?fixed('bus.status.down'):fixed('bus.status.up')}
  if(key==='h'&&!s.stop){s.hold=140;s.seconds=Math.max(135,s.seconds);return fixed('bus.status.hold')}
  if(key==='c'){s.obstructed=false;s.reader=true;return fixed('bus.status.checked')}
  if(next&&s.doors&&'tabf'.includes(key)){
    const r=next
    if(off){
      if(key!=='b')return fixed('bus.status.exit')
      if(r.aid&&!s.ramp)return fixed('bus.status.ramp')
      s.crossing={index:s.residents.indexOf(r),out:true,f:0}
      return ref('bus.status.exiting',{name:literal(r.name)})
    }
    if(key==='t'){
      r.asked=true
      return ref(r.aid?'bus.status.aid':'bus.status.to',{name:literal(r.name),stop:literal(names[r.to])})
    }
    if(!r.asked)return ref('bus.status.talk',{name:literal(r.name)})
    if(spaces(s)<(r.aid?4:1)||r.aid&&aboard(s).filter(q=>q.aid).length>=2)return fixed('bus.status.full')
    if(key==='a'){
      if(r.aid&&!s.ramp)return fixed('bus.status.jo')
      r.accepted=true
      return ref('bus.status.yes',{name:literal(r.name)})
    }
    if(!r.accepted)return fixed('bus.status.offer')
    if(key==='b'){
      if(r.aid&&!s.ramp)return fixed('bus.status.ramp')
      if(!r.validated)return fixed('bus.status.fare')
      s.crossing={index:s.residents.indexOf(r),out:false,f:0}
      return ref('bus.status.boarding',{name:literal(r.name)})
    }
    if(r.aid&&!s.ramp)return fixed('bus.status.ramp')
    if(r.validated)return fixed('bus.status.already')
    s.crossing={index:s.residents.indexOf(r),out:false,f:0,phase:'approach'}
    return ref(r.media==='cash'?'bus.status.cashbox':'bus.status.card',{name:literal(r.name)})
  }
  if(key==='g'){
    if(s.doors||s.ramp||s.obstructed||off)return fixed('bus.status.doors')
    if(s.stop===7){
      if(aboard(s).length||!s.relief)return fixed('bus.status.relief')
      const {seconds,trip,owner}=s,prior=s.receipts[duty],slot=s.inventory.indexOf('cab key')
      // Stage the completed handover before posting: the wallet mirrors city state.
      s.seconds=Math.max(840,seconds)
      const pay=Math.round(840*3368/3600)
      s.receipts[duty]=pay;s.inventory.splice(slot,1)
      s.owner='relief';s.trip='4221743'
      if(city&&!city.record(words('shift.history.route-30-wages'),pay/100,'GRT',duty)&&!city.money?.charged(duty)){
        s.owner=owner;s.trip=trip;s.seconds=seconds
        if(prior===undefined)delete s.receipts[duty]
        else s.receipts[duty]=prior
        s.inventory.splice(slot,0,'cab key')
        return fixed('bus.status.wage-refused')
      }
      return ref('bus.status.pay',{amount:pay})
    }
    if(queue(s).some(r=>spaces(s)>=(r.aid?4:1)&&(!r.aid||aboard(s).filter(q=>q.aid).length<2)))return fixed('bus.status.waiting')
    s.seconds=Math.max(s.seconds,due[s.stop],s.hold)
    for(const r of s.residents)if(r.from===s.stop)miss(r,r.ready>s.seconds?'late feeder':spaces(s)<(r.aid?4:1)?'capacity':'unserved')
    s.departures.push(s.seconds);s.driving=s.rolling=true
    return ref('bus.status.next',{stop:literal(names[s.stop+1])})
  }
  return fixed('bus.status.check')
}
export function advance(s:State,dt:number,blocked:boolean){
  if(!s.driving||!s.rolling)return
  s.seconds+=dt
  if(blocked)return
  s.progress+=dt/(due[s.stop+1]-due[s.stop])
  if(s.progress>=1-1e-9){s.stop++;s.progress=0;s.driving=s.rolling=false}
}

export const fares=new WeakMap<State,(r:Rider,id:string,cost:number)=>boolean>()
export function bindFares(s:State,city:Pick<CityState,'money'>){
  fares.set(s,(r,id,cost)=>{
    // The ledger can checkpoint a fare before the rider's contact is marked validated.
    const wallet=city.money
    return !wallet||wallet.charged(id)||wallet.fare(r,id,cost)
  })
}
export function validate(s:State,r:Rider){return feedback(validateText(s,r),english)}
function validateText(s:State,r:Rider):Feedback{
  if(!s.reader&&r.media!=='cash')return fixed('bus.status.offline')
  if(r.media==='mobile'&&(s.seconds<165||s.seconds>=7365))return fixed('bus.status.inactive')
  const cost=r.expires>s.seconds?0:r.media==='EasyGO'?300:r.media==='cash'?400:0
  if(cost&&r.media==='EasyGO'&&r.cents<1||cost===400&&r.coins.reduce((a,b)=>a+b,0)!==400)return fixed('bus.status.declined')
  const id=[s.date,s.trip,s.stop,r.name].join('/')
  if(id in s.receipts)return fixed('bus.status.already')
  if(cost&&fares.get(s)?.(r,id,cost)===false)return fixed('bus.status.declined')
  s.receipts[id]=cost;r.paid+=cost;r.cents-=cost
  if(cost)r.expires=s.seconds+7200
  if(cost===400)r.coins=[]
  r.validated=true
  return {receipt:{name:r.name,paid:r.paid,expires:r.expires}}
}
export function receipt(r:Rider){return feedback({receipt:r},english)}
