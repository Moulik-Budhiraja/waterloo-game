import type {GameClock,Participant} from '../game-clock/index.ts'
import {freeze,min,max} from '../game-clock/calendar.ts'
import {allowance,price,anniversary,type Account,type Bill} from './account.ts'

const capacity=172800000
const channels=['local','data','sms','mms','call','broadcast','carrier','emergency'] as const
type Channel=typeof channels[number]
type Device={id:string,charge:number,capacity:number,source:string,airplane:boolean}
export type Request={actor:'player',device:string,channel:Channel,event:string,bytes?:number,target?:string,incoming?:boolean}
type Entry={event:string,key:string,bytes:number,period:number}
type State={cursor:number,activation:number,period:number,used:number,devices:Device[],selected:string,usage:Entry[],revision:number}
type Change={type:'statusChanged'|'disconnected'|'restored'|'billIssued'|'billChanged'|'usageChanged',reason:string,instant:number,revision:number,device:string}
type Draft={state:State,events:Change[],issues:Bill[]}
const whole=(n:number,lo=0,hi=Number.MAX_SAFE_INTEGER)=>Number.isSafeInteger(n)&&n>=lo&&n<=hi
const valid=(s:string)=>typeof s==='string'&&!!s.trim()
const current=(s:State)=>s.devices.find(d=>d.id===s.selected)!
export function validCarrier(s:State){
  try{
    return whole(s.activation,min,max)&&whole(s.cursor,s.activation,max)&&whole(s.period,0,120000)&&whole(s.used,0,allowance)&&
      whole(s.revision)&&Array.isArray(s.devices)&&!!current(s)&&s.devices.some(d=>d.id==='original')&&
      new Set(s.devices.map(d=>d.id)).size===s.devices.length&&s.devices.every(d=>valid(d.id)&&whole(d.capacity,86400000,259200000)&&
        whole(d.charge,0,d.capacity)&&typeof d.airplane==='boolean'&&typeof d.source==='string')&&
      Array.isArray(s.usage)&&new Set(s.usage.map(e=>e.event)).size===s.usage.length&&
      s.usage.every((e,i)=>valid(e.event)&&s.devices.some(d=>e.key===JSON.stringify([d.id,'data',e.bytes]))&&
        whole(e.period,i?s.usage[i-1].period:0,s.period)&&whole(e.bytes,0,allowance))&&
      s.usage.reduce((n,e)=>n+(e.period===s.period?e.bytes:0),0)===s.used
  }catch{return false}
}
export function carrier(clock:GameClock,account:Account,checkpoint:()=>void,saved?:State,owned=()=>true){
  let s:State=structuredClone(saved??{cursor:account.activation,activation:account.activation,period:0,used:0,revision:0,
    devices:[{id:'original',capacity,charge:capacity,source:'',airplane:false}],selected:'original',usage:[]})
  if(!validCarrier(s)||s.activation!==account.activation)throw Error('Invalid handset')
  let stopped=false,busy=false,pending:Draft|undefined
  let signal=4
  function reception(bars:number,reason='coverage'){
    if(stopped||busy||signal===bars||![0,1,3,4].includes(bars))return
    const previous=signal
    signal=bars
    if(!current(s).charge||current(s).airplane)return
    if(!bars)emit('disconnected',reason)
    else if(bars===1)for(const [h,r] of handles)if(r.channel==='data')handles.delete(h)
    emit('statusChanged',reason)
    if(!previous||previous===1&&bars>=2&&!suspended()&&s.used<allowance)emit('restored',previous?'data':reason)
  }
  const modes=new Set<string>(),listeners=new Set<(e:Change)=>void>()
  const handles=new Map<object,Request>()
  const next=new Map<number,Bill>()
  function bill(period:number){
    if(!next.has(period))next.set(period,anniversary(s.activation,period))
    return next.get(period)!
  }
  const payable=(b:Bill)=>b.remaining>0&&!b.disputed
  const debt=()=>account.bills().filter(payable)
  const suspended=()=>debt().some(b=>b.grace<=s.cursor)
  let barred=suspended()
  function plan(line='player'){
    if(line!=='player'||stopped)return
    const bills=debt(),oldest=bills[0]
    return freeze({price,used:s.used,remaining:allowance-s.used,period:s.period,start:s.period?bill(s.period).due:s.activation,
      due:bill(s.period+1).due,grace:oldest?.grace,arrears:bills.reduce((a,b)=>a+b.remaining,0),suspended:suspended(),
      oldest:oldest?{...oldest}:undefined})
  }
  function can(r:Request){
    if(stopped||r.actor!=='player'||r.device!==s.selected||!owned()||!valid(r.event)||!channels.includes(r.channel))return 'unavailable'
    const d=current(s)
    if(!d.charge)return 'flat'
    if(r.channel==='local')return 'ok'
    if(d.airplane)return 'airplane'
    if(!signal)return 'no service'
    if(['carrier','emergency','broadcast'].includes(r.channel))return 'ok'
    if(r.channel==='data'&&signal<2)return 'weak signal'
    if(suspended())return 'suspended'
    if(r.channel==='data'){
      const bytes=r.bytes??1024
      if(!whole(bytes))return 'invalid'
      const prev=s.usage.find(e=>e.event===r.event)
      if(prev)return prev.key===JSON.stringify([r.device,r.channel,bytes])?'ok':'conflict'
      if(s.used===allowance||bytes>allowance-s.used)return 'data exhausted'
    }
    return 'ok'
  }
  function status(device=s.selected){
    const d=s.devices.find(x=>x.id===device)
    if(!d||stopped)return
    const radio=!!d.charge&&!d.airplane
    return freeze({...d,percent:Math.ceil(100*d.charge/d.capacity),bars:radio?signal:0,radio,
      mode:d.source?'charging':!d.charge?'off':device===s.selected&&modes.size?'active':'standby',
      reason:!d.charge?'flat':d.airplane?'airplane':!signal?'no service':suspended()?'suspended':s.used===allowance?'data exhausted':signal===1?'weak signal':'connected',
      allowed:channels.filter(channel=>can({channel,actor:'player',device,event:'status',bytes:0})==='ok')})
  }
  function publish(e:Change){
    if(stopped)return
    if(e.type==='disconnected')for(const [h,r] of handles)
      if(e.reason==='shutdown'||r.channel!=='local'&&(e.reason!=='service'||!['carrier','broadcast','emergency'].includes(r.channel)))handles.delete(h)
    busy=true
    try{for(const fn of [...listeners])try{fn(freeze(e))}catch{/* One observer cannot stop billing. */}}
    finally{busy=false}
  }
  function emit(type:Change['type'],reason:string){
    publish({type,reason,instant:s.cursor,revision:++s.revision,device:s.selected})
  }
  function reconcile(){
    if(stopped||busy)return
    const now=suspended()
    if(now!==barred){barred=now;emit(now?'disconnected':'restored','service')}
  }
  const rate=(d:Device,state:State)=>d.source?48:d.id===state.selected&&modes.size?-4:-1
  function boundary(state:State,issues:Bill[]){
    let time=bill(state.period+1).due
    for(const b of [...account.bills(),...issues])if(payable(b)&&b.grace>state.cursor)time=Math.min(time,b.grace)
    for(const d of state.devices){
      const speed=rate(d,state)
      const target=d.source?(d.charge?d.capacity:1):[.2,.05,0].map(x=>Math.floor(x*d.capacity)).find(n=>n<d.charge)
      if(target!==undefined&&target!==d.charge)time=Math.min(time,state.cursor+Math.ceil((target-d.charge)/speed))
    }
    return time
  }
  function advance(t:number,draft:Draft){
    const {state:a,events,issues}=draft
    if(t<=a.cursor)return
    function add(type:Change['type'],reason:string,device=a.selected){
      events.push({type,reason,instant:t,device,revision:++a.revision})
    }
    for(const d of a.devices){
      const before=d.charge
      d.charge=Math.max(0,Math.min(d.capacity,before+(t-a.cursor)*rate(d,a)))
      if(before===d.charge)continue
      if(!d.charge&&d.id===a.selected)add('disconnected','shutdown')
      for(const p of [20,5])if(before*100>d.capacity*p&&d.charge*100<=d.capacity*p)add('statusChanged',p+'%',d.id)
      if(!before||!d.charge||d.charge===d.capacity)add('statusChanged',!before?'powered':d.charge?'full':'empty',d.id)
      if(!before&&d.id===a.selected&&!d.airplane&&signal)add('restored','power')
    }
    a.cursor=t
    if(t===bill(a.period+1).due){
      issues.push(bill(++a.period));a.used=0
      add('billIssued',String(a.period));add('usageChanged','renewal')
    }
    if([...account.bills(),...issues].some(b=>payable(b)&&b.grace===t)&&
      ![...account.bills(),...issues].some(b=>payable(b)&&b.grace<t))add('disconnected','service')
  }
  const participant:Participant<Draft>={
    // Ordinary ticks need no draft copies of the payment or request history.
    due:(_,through)=>boundary(s,[])<=through,
    snapshot:()=>({state:s,events:[],issues:[]}),
    nextBoundary(_,through,{state,issues}){
      const instant=boundary(state,issues)
      return instant<=through?{instant,id:'mobile'}:null
    },
    advance(_,through,d){advance(through,d)},reduce(){},
    validate:d=>validCarrier(d.state),
    commit(d){s=d.state;pending=d},restore(d){s=d.state;pending=undefined}
  }
  function finish(){
    const d=pending
    if(!d)return
    pending=undefined
    for(const b of d.issues)account.issue(b)
    barred=suspended()
    for(const e of d.events){
      if(e.reason==='shutdown')modes.clear()
      publish(e)
    }
    if(d.events.length)checkpoint()
  }
  function attachClock(){
    const off=clock.participate('phone-network-and-numbers',participant)
    const unsub=clock.subscribe('phone-network-and-numbers',e=>{
      if(!('reached' in e))return
      if(!pending)advance(e.reached,participant.snapshot())
      finish()
    })
    return ()=>{unsub();off()}
  }
  if(s.period&&bill(s.period).due>s.cursor||bill(s.period+1).due<=s.cursor)throw Error('Invalid billing period')
  for(let i=account.bills().length+1;i<=s.period;i++)account.issue(bill(i))
  const draft=participant.snapshot()
  while(s.cursor<clock.now().instant)advance(Math.min(clock.now().instant,boundary(s,draft.issues)),draft)
  pending=draft;finish()
  const detach=attachClock()
  function activity(mode:'screen'|'call'|'torch'|'recording'|'media',on:boolean){
    if(stopped||busy&&on||on&&!current(s).charge)return
    if(on)modes.add(mode)
    else modes.delete(mode)
  }
  function bindDevice(id:string,size=capacity,charge=Math.floor(size/2)){
    if(stopped||busy||!valid(id)||!whole(size,86400000,259200000)||!whole(charge,0,size))return false
    if(s.selected===id)return true
    if(!s.devices.some(d=>d.id===id))s.devices.push({id,capacity:size,charge,source:'',airplane:false})
    current(s).source='';s.selected=id;modes.clear();handles.clear()
    emit('statusChanged','paired');checkpoint();return true
  }
  function power(source:string,on:boolean,device=s.selected){
    const d=current(s)
    if(stopped||busy||device!==d.id||!valid(source)||on&&!owned()||!on&&d.source!==source)return false
    if(on&&d.source===source)return true
    d.source=on?source:''
    emit('statusChanged',on?'charging':'unplugged');checkpoint();return true
  }
  function airplane(on:boolean){
    const d=current(s)
    if(stopped||busy||typeof on!=='boolean'||d.airplane===on)return
    d.airplane=on
    if(d.charge&&on)emit('disconnected','airplane')
    emit('statusChanged','airplane')
    if(d.charge&&!on&&signal)emit('restored','radio')
    checkpoint()
  }
  function admit(r:Request){
    if(busy)return 'busy'
    const reason=can(r)
    if(reason!=='ok')return reason
    const bytes=r.bytes??1024
    for(const [h,req] of handles)if(req.event===r.event)return req.channel===r.channel?h:'conflict'
    if(r.channel!=='data'&&s.usage.some(e=>e.event===r.event))return 'conflict'
    if(r.channel==='data'&&!s.usage.some(e=>e.event===r.event)){
      s.used+=bytes
      s.usage.push({event:r.event,key:JSON.stringify([r.device,r.channel,bytes]),bytes,period:s.period})
      emit('usageChanged',r.event);checkpoint()
    }
    const handle=Object.freeze({})
    handles.set(handle,{...r})
    return handle
  }
  function complete(handle:object){
    const r=handles.get(handle)
    return !!r&&handles.delete(handle)&&can(r)==='ok'
  }
  function pay(event:string,period:number,cents:number,route:'carrier'|'terminal'='carrier'){
    if(stopped||busy||!['terminal','carrier'].includes(route)||!valid(event)||!whole(cents,1)||!whole(period,1))return 'invalid'
    const key=JSON.stringify([period,cents,route]),prior=account.receipt(event)
    if(prior)return prior.key===key?'paid':'conflict'
    if(route!=='terminal'&&can({actor:'player',device:s.selected,channel:'carrier',event})!=='ok')return 'unavailable'
    const b=debt()[0]
    if(!b||b.period!==period||cents>b.remaining)return 'invalid'
    if(!account.pay({event,period,cents,key}))return 'insufficient funds'
    emit('billChanged',event);reconcile();checkpoint()
    return 'paid'
  }
  return {reception,plan,status,source:()=>current(s).source,activity,bindDevice,power,airplane,can,admit,complete,pay,reconcile,
    release:(h:object)=>handles.delete(h),invoice:(period:number)=>{const b=account.bills().find(b=>b.period===period);return b&&freeze({...b})},
    subscribe(fn:(e:Change)=>void){if(!stopped)listeners.add(fn);return ()=>{listeners.delete(fn)}},
    save:()=>structuredClone(s),stop(){if(stopped)return;stopped=true;detach();handles.clear();listeners.clear()}}
}
export type Carrier=ReturnType<typeof carrier>
