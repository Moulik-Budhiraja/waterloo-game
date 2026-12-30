import type {Equipment} from './access.ts'

export type Key='cord'|'strip'|'button'|'pad'|'grip'|'sensor'|'exit'
export type Target={key:Key,u:number,v:number,h:number}
export function fittings(sensor:boolean,w:number){
  const targets:Target[]=[]
  for(const k of [-1,1]){
    for(const u of [-4.78,-3.24,-.19,2.21,4.51])
      targets.push({key:'button',u,v:k*.376,h:(u<-3?.87:.356)+1.1})
    for(const u of [-.54,.22,.98,1.74,2.5,3.26])
      targets.push({key:'grip',u,v:k*.376,h:1.986})
    for(const u of [-5.2,-4.6,-4,-3.4,-.64,0,.6,1.2,1.8,2.4,3,3.6,4.2]){
      const y=u<-3?.87:.356
      targets.push({key:'cord',u,v:k*1.174,h:y+1.05},{key:'strip',u,v:k*1.186,h:y+.95})
    }
    targets.push({key:'pad',u:1.83,v:k*.56,h:1.156})
  }
  targets.push({key:sensor?'sensor':'exit',u:-1.264,v:w-.102,h:1.411})
  return targets
}
export type CallEvent=Readonly<{time:number,type:string,call:string,actor?:string}>
export type Operation={actor?:string,place?:string,press?:Key,index?:number,release?:boolean,glass?:boolean,green?:boolean,arrival?:string,cancel?:boolean}
export function cabin(e:Equipment,sensor:boolean,w:number){
  const targets=fittings(sensor,w)
  const riders=new Map<string,string>(),intents=new Set<string>(),grips=new Set<string>()
  let run='',next='',arrival='',green=false,glass=false,bells=0,now=0,until=0
  let hand:{target:Target,actor:string,key:Key,at:number,clear:()=>boolean}|undefined
  let last:Key|undefined,pressed:Target|undefined,assistance=false
  const events:CallEvent[]=[],listeners=new Set<(event:CallEvent)=>void>()
  function emit(event:CallEvent){
    events.push(Object.freeze(event))
    if(events.length>128)events.shift()
    for(const fn of listeners)try{fn(event)}catch{listeners.delete(fn)}
  }
  function subscribe(fn:(event:CallEvent)=>void){
    listeners.add(fn)
    return ()=>listeners.delete(fn)
  }
  const call=()=>run+'/'+next
  function announce(id:string,stop=''){
    if(run===id&&next===stop)return
    if(run!==id){intents.clear();assistance=false;arrival='';hand=undefined}
    if(next!==stop)hand=undefined
    run=id;next=stop
    emit({time:now,type:'announce',call:call()})
  }
  function place(actor:string,key:string){
    if(!actor)return false
    if(riders.get(actor)===key)return true
    if(!key){riders.delete(actor);grips.delete(actor);if(hand?.actor===actor)hand=undefined;return true}
    if(!/^(seat-([0-9]|[12][0-9]|30)|stand-[0-8])$/.test(key))return false
    for(const [id,p] of riders)if(p===key&&id!==actor)return false
    const i=Number(key.slice(5))
    if(key.startsWith('seat-')){
      const b=i>=19&&i<=22?e.banks.left:i>=25&&i<=28?e.banks.right:null
      if(b&&(b.target||b.fraction))return false
    }
    riders.set(actor,key)
    if(key.startsWith('seat-'))grips.delete(actor)
    return true
  }
  const enabled=(key:Key,actor:string)=>{
    if(!riders.has(actor)||glass)return false
    if(key==='sensor'||key==='exit')return (key==='sensor')===sensor&&green&&e.site.brake&&e.site.grant&&
      e.site.power&&!e.site.speed&&e.read().knee===1&&!e.read().rearDoor
    if(key==='grip')return riders.get(actor)!.startsWith('stand-')
    return e.site.power&&!!run&&!!next
  }
  function operate(op:Operation,clear=()=>true){
    const actor=op.actor??'R'
    if(op.place!==undefined&&!place(actor,op.place))return false
    if(op.green!==undefined)green=op.green
    if(op.glass!==undefined)glass=op.glass
    if(op.arrival!==undefined)arrival=op.arrival
    if(op.cancel){intents.clear();assistance=false;hand=undefined}
    if(op.release){
      if(hand?.key==='sensor'&&hand.actor===actor)hand=undefined
      grips.delete(actor)
    }
    if(hand&&!enabled(hand.key,hand.actor))hand=undefined
    if(op.press){
      if(hand||now+1e-9<until||!enabled(op.press,actor)||!clear())return false
      const target=op.index===undefined?targets.find(t=>t.key===op.press&&t.u>=-.6):targets[op.index]
      const selected=target??targets.find(t=>t.key===op.press)
      if(!selected||selected.key!==op.press)return false
      hand={target:selected,actor,key:op.press,at:now,clear}
    }
    return true
  }
  function tick(dt:number){
    if(!Number.isFinite(dt)||dt<0)return
    now+=dt
    if(hand){
      const {actor,key,at,clear,target}=hand
      const due=at+(key==='sensor'?2.2:.2)
      if(!enabled(key,actor)||!clear())hand=undefined
      else if(now+1e-9>=due){
        hand=undefined
        if(key==='exit'||key==='sensor'){
          if(!e.operate('rear'))return
          green=false
        }else if(key==='grip'){
          if(grips.has(actor))grips.delete(actor);else grips.add(actor)
        }else{
          const first=!intents.size
          intents.add(actor)
          if(first){
            bells++
            emit({time:due,type:'requestStop',call:call(),actor})
            emit({time:due,type:'bell',call:call(),actor})
          }
          if(key==='pad'&&!assistance){
            assistance=true
            emit({time:due,type:'assistance',call:call(),actor})
          }
        }
        pressed=target;last=key;until=due+.15
        emit({time:due,type:key,call:call(),actor})
      }
    }
    const a=e.read()
    if(arrival&&arrival===next&&intents.size&&(a.door===1||a.rearDoor===1)){
      const served=call()
      intents.clear();assistance=false;arrival='';next=''
      emit({time:now,type:'served',call:served})
    }
  }
  function read(){
    return {run,next,green,assistance,lit:!!intents.size,bells,intents:[...intents],grips:[...grips],places:[...riders],
      pending:hand?.key,last,pressed,deflection:Math.max(0,until-now)/.15*(last==='cord'?.06:last==='strip'?.005:.008)}
  }
  const save=()=>({run,next,arrival,green,bells,assistance,intents:[...intents],grips:[...grips],places:[...riders]})
  function restore(s:ReturnType<typeof save>){
    ;({run,next,arrival,green,bells,assistance}=s)
    for(const actor of s.intents)intents.add(actor)
    for(const actor of s.grips)grips.add(actor)
    for(const [actor,key] of s.places)if(!place(actor,key))throw Error('Invalid cabin placement')
  }
  return {save,restore,subscribe,read,operate,tick,announce,events,targets,place,enabled,
    releaseGrip:(actor:string)=>grips.delete(actor)}
}
