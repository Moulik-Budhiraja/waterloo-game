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
export const canLeave=(s:State)=>!s.driving&&!s.rolling&&!s.progress&&!s.crossing&&!s.ramp&&!s.obstructed&&!s.doors
export const readerProgress=(r:Rider)=>r.aid?6.1/14:3.30/9
export function stepCrossing(s:State,dt:number){
  const c=s.crossing
  if(!c||c.phase==='contact')return
  const r=s.residents[c.index]
  c.f+=dt/(r.aid?14:9)
  if(c.phase==='approach'&&c.f>=readerProgress(r)){
    c.f=readerProgress(r)
    c.phase='contact'
    return validate(s,r)
  }
  if(c.f>=1)return finishCrossing(s)
}
export function finishCrossing(s:State){
  const c=s.crossing
  if(!c||c.f<1||!c.out&&!s.residents[c.index].validated)return ''
  const r=s.residents[c.index]
  s.crossing=null
  if(!c.out){r.status='aboard';return r.name+' aboard'}
  r.status='arrived'
  if(r.name==='Ren')s.obstructed=true
  if(r.name==='Imani'&&s.seconds+120>900)r.plan='09:00 make-up workshop'
  return r.name+' · '+r.plan
}
export function act(s:State,key:string){
  if(s.owner!=='driver'||!s.inventory.includes('cab key'))return 'Duty closed'
  if(s.crossing){
    const c=s.crossing,r=s.residents[c.index]
    if(c.phase!=='contact')return 'Passenger crossing'
    if(key==='c'){s.reader=true;return 'Reader checked'}
    if(key==='f'&&!r.validated)return validate(s,r)
    if(key==='b'&&r.validated){
      c.phase='boarding'
      return r.name+' boarding'
    }
    return 'Passenger crossing'
  }
  if(s.driving){
    if(key==='g')s.rolling=!s.rolling
    return s.rolling?'Driving':'Brake applied'
  }
  const off=exit(s),next=off||queue(s)[0]
  if(key==='o'){
    if(s.doors&&(s.obstructed||s.ramp))return s.ramp?'Stow ramp first':'Rear door reopened · clear bag'
    s.doors=!s.doors
    return s.doors?'Doors open':'Doors secured'
  }
  if(key==='r'&&s.doors){s.ramp=!s.ramp;return s.ramp?'Ramp down':'Ramp stowed'}
  if(key==='h'&&!s.stop){s.hold=140;s.seconds=Math.max(135,s.seconds);return 'Hold to 08:02:20'}
  if(key==='c'){s.obstructed=false;s.reader=true;return 'Threshold and reader checked'}
  if(next&&s.doors&&'tabf'.includes(key)){
    const r=next
    if(off){
      if(key!=='b')return 'Let riders exit first'
      if(r.aid&&!s.ramp)return 'Deploy front ramp for Jo'
      s.crossing={index:s.residents.indexOf(r),out:true,f:0}
      return r.name+' exiting'
    }
    if(key==='t'){
      r.asked=true
      return r.name+' · '+(r.aid?'I need the ramp for ':'I’m going to ')+names[r.to]
    }
    if(!r.asked)return 'Talk to '+r.name+' first'
    if(spaces(s)<(r.aid?4:1)||r.aid&&aboard(s).filter(q=>q.aid).length>=2)return 'Full · no charge'
    if(key==='a'){
      if(r.aid&&!s.ramp)return 'Jo · Please lower the ramp first'
      r.accepted=true
      return r.name+' · Yes, thank you'
    }
    if(!r.accepted)return 'Offer a ride first'
    if(key==='b'){
      if(r.aid&&!s.ramp)return 'Deploy front ramp for Jo'
      if(!r.validated)return 'Validate fare first'
      s.crossing={index:s.residents.indexOf(r),out:false,f:0}
      return r.name+' boarding'
    }
    if(r.aid&&!s.ramp)return 'Deploy front ramp for Jo'
    if(r.validated)return 'Already validated'
    s.crossing={index:s.residents.indexOf(r),out:false,f:0,phase:'approach'}
    return r.name+' approaching '+(r.media==='cash'?'farebox':'reader')
  }
  if(key==='g'){
    if(s.doors||s.ramp||s.obstructed||off)return 'Clear exits and secure doors'
    if(s.stop===7){
      if(aboard(s).length||!s.relief)return 'Await relief'
      s.seconds=Math.max(840,s.seconds)
      const pay=Math.round(840*3368/3600)
      s.receipts[duty]=pay;s.inventory.splice(s.inventory.indexOf('cab key'),1)
      s.owner='relief';s.trip='4221743'
      return 'Route 9 · earned $'+(pay/100).toFixed(2)
    }
    if(queue(s).some(r=>spaces(s)>=(r.aid?4:1)&&(!r.aid||aboard(s).filter(q=>q.aid).length<2)))return 'Waiting passengers · open doors'
    s.seconds=Math.max(s.seconds,due[s.stop],s.hold)
    for(const r of s.residents)if(r.from===s.stop)miss(r,r.ready>s.seconds?'late feeder':spaces(s)<(r.aid?4:1)?'capacity':'unserved')
    s.departures.push(s.seconds);s.driving=s.rolling=true
    return 'Next · '+names[s.stop+1]
  }
  return 'Check doors and demand'
}
export function advance(s:State,dt:number,blocked:boolean){
  if(!s.driving||!s.rolling)return
  s.seconds+=dt
  if(blocked)return
  s.progress+=dt/(due[s.stop+1]-due[s.stop])
  if(s.progress>=1-1e-9){s.stop++;s.progress=0;s.driving=s.rolling=false}
}

export const fares=new WeakMap<State,(r:Rider,id:string,cost:number)=>boolean>()
export function validate(s:State,r:Rider){
  if(!s.reader&&r.media!=='cash')return 'Reader offline · check and retry'
  if(r.media==='mobile'&&(s.seconds<165||s.seconds>=7365))return 'Ticket inactive'
  const cost=r.expires>s.seconds?0:r.media==='EasyGO'?300:r.media==='cash'?400:0
  if(cost&&r.media==='EasyGO'&&r.cents<1||cost===400&&r.coins.reduce((a,b)=>a+b,0)!==400)return 'Payment declined'
  const id=[s.date,s.trip,s.stop,r.name].join('/')
  if(id in s.receipts)return 'Already validated'
  if(cost&&fares.get(s)?.(r,id,cost)===false)return 'Payment declined'
  s.receipts[id]=cost;r.paid+=cost;r.cents-=cost
  if(cost)r.expires=s.seconds+7200
  if(cost===400)r.coins=[]
  r.validated=true
  return receipt(r)
}
export function receipt(r:Rider){
  const cost=r.paid
  return r.name+' · '+(cost===400?'$4 cash':cost?'$3 charged':r.expires?'Transfer accepted':'Pass accepted')+
    (r.expires?' · transfer to '+clock(r.expires):'')
}
