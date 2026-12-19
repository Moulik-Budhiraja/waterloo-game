const intents=['look','move','run','jump','grab','dive','sit','stand','shiftSeat','enter','control','exit','interact','use','pickup','drop','throw','fight','work','travel','openMenu','menuChoice','closeMenu','review','escape','cancel'] as const
export type Intent=typeof intents[number]
type Gait='idle'|'walking'|'running'
type Physical=Gait|'swimming'|'airborne'|'climbing'
type Support=Readonly<{id:string,role:'driver'|'passenger'|'rider'|'occupant',seat?:string}>
type Load=Readonly<{owner:string,id:string,kind:'food'|'reading'|'books'|'picnic'|'satchel'|'prop'|'person',hands:0|1|2}>
type Status=Readonly<Partial<Record<'down'|'duty'|'shift'|'injured'|'wanted'|'moving'|'receipt'|'working'|'household'|'camera'|'equipped'|'sliding',boolean>>>
type Focus=Readonly<{owner:string,page:string}>
type Kind='fighting'|'transfer'|'use'|'enter'|'exit'|'travel'|'recovery'
type Policy='free'|'anchored'|'cancel-on-move'|'owner-controlled'
type Operation=Readonly<{owner:string,target:string,token:string,kind:Kind,subtype:string,phase:'preparing'|'committed'|'recovering',movement:Policy}>
export type Snapshot=Readonly<{session:number,revision:number,body:Physical|'seated'|'driving'|'riding',support?:Support,seat?:string,gait?:Gait,hands?:Load,action?:Operation,focus?:Focus,restraint:'free'|'cuffed'|'escorted'|'detained',status:Status}>
export type Request={owner:string,family?:Intent,target?:string,source?:string,hands?:0|1|2,world?:boolean,revision?:number,token?:string,subtype?:string,movement?:Policy,exchange?:boolean,keep?:'keep'|'drop'|'stow',instant?:boolean,choice?:Intent,speed?:number}
export type Facts={physical?:Physical,support?:Support|null,hands?:Load|null,seat?:string|null,focus?:Focus|null,restraint?:Snapshot['restraint'],status?:Status}
export type Result=Facts & {success?:boolean,effect?:()=>boolean,finish?:boolean,world?:boolean}
type Change={previous:Snapshot,current:Snapshot,cause:string,owner:string,token?:string,use?:{id:string,target:string,success:boolean,token:string}}
const kinds:Partial<Record<Intent,Kind>>={fight:'fighting',pickup:'transfer',drop:'transfer',throw:'transfer',travel:'travel',enter:'enter',exit:'exit'}
const freeze=Object.freeze
let serial=0
export function createActivity(clear=()=>{}){
  const session=++serial
  let state:Snapshot=freeze({session,revision:0,body:'idle',restraint:'free',status:freeze({})})
  let live=true,suspended=false,busy=false,count=0,physical:Physical='idle'
  let reservation:{intent:Intent,request:Request}|undefined
  const listeners=new Set<(change:Change)=>void>(),queue:(()=>void)[]=[]
  const owners=new Map<string,Partial<Record<Intent,number>>>()
  function register(owner:string,rules:Partial<Record<Intent,number>>){
    if(owners.has(owner))throw Error('Duplicate owner '+owner)
    owners.set(owner,freeze({...rules}))
    const registration=owners.get(owner)
    return ()=>{
      if(registration!==owners.get(owner))return
      owners.delete(owner)
      if(state.action?.owner===owner)end(state.action.token,'unregistered')
    }
  }
  function transaction<T>(fn:()=>T):T|undefined{
    if(!live||suspended)return
    if(busy){queue.push(fn);return}
    busy=true
    try{return fn()}finally{
      busy=false
      while(queue.length)transaction(queue.shift()!)
    }
  }
  function publish(patch:Partial<Snapshot>,cause:string,owner:string,token?:string,use?:Change['use']){
    const previous=state
    const next={...state,...patch}
    if(!use&&Object.keys(patch).every(k=>JSON.stringify(next[k as keyof Snapshot])===JSON.stringify(state[k as keyof Snapshot])))return false
    if(!next.action)reservation=undefined
    state=freeze({...next,revision:state.revision+1})
    if(previous.focus!==state.focus||previous.restraint!==state.restraint||state.status.down&&!previous.status.down||state.action?.kind==='travel'&&!previous.action)clear()
    for(const fn of [...listeners])try{fn({previous,current:state,cause,owner,token,use})}catch{/* Observers cannot abort a completed decision. */}
    return true
  }
  function can(intent:Intent,c:Request,under=false):{allowed:boolean,reason?:string,revision:number}{
    const {revision,action:a,focus,body,hands,status:s,support,restraint:r}=state
    const deny=(reason:string)=>({allowed:false,reason,revision}),ok={allowed:true,revision}
    const rules=owners.get(c.owner)
    const min=intent==='cancel'&&c.token&&rules?0:rules?.[intent]
    if(!live||suspended||!intents.includes(intent)||min===undefined||c.family&&c.family!==intent||
      ![0,1,2].includes(c.hands??min)||(c.hands??min)<min)return deny('unavailable')
    if(c.token!==undefined?(a?.token!==c.token||a.owner!==c.owner||c.target!==undefined&&a.target!==c.target):c.revision!==undefined&&revision!==c.revision)return deny('stale')
    if(c.token&&intent==='cancel')return ok
    if(c.token&&reservation?.intent!==intent)return deny('stale')
    if(a?.kind==='travel'&&!c.token)return deny('unavailable')
    if(focus&&!under&&!(intent==='travel'&&focus.owner==='map'&&c.owner==='map')){
      if(focus.owner!==c.owner||!['menuChoice','closeMenu'].includes(intent))return deny('focus')
      if(intent==='menuChoice'&&c.choice)return can(c.choice,{...c,family:c.choice,choice:undefined},true)
      return c.world===false?deny('world'):ok
    }
    if(['menuChoice','closeMenu'].includes(intent))return deny('focus')
    const moving=intent==='move'||intent==='run',look=intent==='look'
    const custody=c.owner==='custody'&&['review','escape','interact','openMenu','use'].includes(intent)
    if(!look&&((r!=='free'&&!custody&&!(r==='cuffed'&&moving&&c.owner==='custody'))||
      s.receipt&&(intent==='enter'||intent==='work'||intent==='interact'&&!custody)||(intent==='escape'||intent==='review')&&(!custody||r==='free'&&!s.receipt)))return deny('restraint')
    if(s.down&&!look&&c.owner!=='recovery')return deny('recovery')
    if(intent==='cancel'||look&&s.camera||a&&!c.token&&!look&&!(moving&&['free','cancel-on-move'].includes(a.movement))&&
      !(intent==='openMenu'&&c.owner==='map')&&!(intent==='fight'&&a.subtype==='satchel')&&!(intent==='openMenu'&&a.subtype==='satchel'&&a.phase==='preparing')&&
      !(intent==='jump'&&a.movement==='cancel-on-move'))return deny('action')
    if(intent==='travel'&&(s.moving||s.wanted||s.household)||intent==='work'&&(s.duty||s.shift&&c.subtype!=='resume'||s.injured||s.working))return deny('action')
    if(intent==='jump')intent=body==='swimming'?'dive':body==='airborne'?'grab':'jump'
    if(!look&&!custody&&!c.token&&!['openMenu','travel'].includes(intent)){
      const driver=body==='driving'||support?.role==='rider'
      if(s.sliding||body==='climbing'||support?.role==='passenger'&&!moving&&!['sit','stand','shiftSeat','use','exit'].includes(intent)||driver&&!['control','exit'].includes(intent)||
        !driver&&intent==='control'&&support?.role!=='occupant'||
        body==='swimming'&&!moving&&intent!=='dive'||body==='airborne'&&!moving&&intent!=='grab'||
        intent==='dive'&&body!=='swimming'||intent==='grab'&&body!=='airborne'||
        body==='seated'&&!moving&&!['stand','shiftSeat','use','exit','jump'].includes(intent)||
        body!=='seated'&&['stand','shiftSeat'].includes(intent)||
        support&&['jump','enter','fight'].includes(intent)||intent==='exit'&&!support||
        intent==='exit'&&driver&&Math.abs(c.speed??0)>.55)return deny('body')
    }
    if((c.hands??min)>2-(hands?.hands??0)&&hands?.owner!==c.owner||
      hands&&(intent==='pickup'&&!c.exchange||intent==='enter'&&hands.hands>0||
      intent==='travel'&&(['books','person'].includes(hands.kind)||!c.keep))||
      ['drop','throw'].includes(intent)&&hands?.owner!==c.owner||intent==='fight'&&(s.equipped||hands?.hands===2))return deny('hands')
    return c.world===false?deny('world'):ok
  }
  function facts(owner:string,f:Facts):Partial<Snapshot>|undefined{
    const rules=owners.get(owner)
    if(!rules||f.focus!==undefined&&rules.openMenu===undefined||
      f.hands!==undefined&&rules.pickup===undefined&&rules.use===undefined||
      f.hands&&(!f.hands.id||![0,1,2].includes(f.hands.hands)||
        ['person','books'].includes(f.hands.kind)&&f.hands.hands!==2)||
      f.support&&(!f.support.id||!['driver','rider','passenger','occupant'].includes(f.support.role))||
      f.physical&&!['idle','walking','running','airborne','swimming','climbing'].includes(f.physical))return
    if(f.physical&&owner!=='walker'||f.restraint&&owner!=='custody'||f.status&&owner!=='world'||
      f.support!==undefined&&owner!=='transport'||f.seat!==undefined&&!['transport','life'].includes(owner)||
      f.hands!==undefined&&(f.hands&&f.hands.owner!==owner||state.hands&&state.hands.owner!==owner)||
      f.focus!==undefined&&(f.focus&&f.focus.owner!==owner||state.focus&&state.focus.owner!==owner))return
    const base=f.support===undefined?state.support:f.support??undefined
    const same=base&&base.id===state.support?.id&&base.role===state.support.role
    const seat=f.seat===undefined?(f.support===undefined?state.seat:base?.seat??(same?state.seat:undefined)):f.seat??undefined
    const support=base?freeze({...base,seat}):undefined
    const p=f.physical??physical
    const gait=p==='walking'||p==='running'?p:'idle'
    const body=support?.role==='driver'?'driving':seat?'seated':support&&support.role!=='occupant'?'riding':p
    const status=f.status?freeze({...state.status,...f.status}):state.status
    const restraint=f.restraint??state.restraint
    const forced=restraint!==state.restraint||status.down&&!state.status.down||
      f.support===null&&state.support&&state.action?.kind!=='travel'&&state.action?.subtype!=='fleet'
    return {support,seat,body,gait:body==='riding'&&support?.role==='passenger'?gait:undefined,status,restraint,
      action:forced?undefined:state.action,focus:forced&&f.support!==null?undefined:f.focus===undefined?state.focus:f.focus?freeze({...f.focus}):undefined,
      hands:f.hands===undefined?state.hands:f.hands?freeze({...f.hands}):undefined}
  }
  function sync(owner:string,f:Facts){
    return transaction(()=>{
      if(!owners.has(owner))return false
      if(f.physical===physical&&Object.keys(f).length===1&&f.physical)return false
      const patch=facts(owner,f)
      if(!patch)return false
      physical=f.physical??physical
      return publish(patch,'sync',owner,state.action?.token)
    })
  }
  function begin(intent:Intent,c:Request){
    return transaction(()=>{
      if(!can(intent,c).allowed||state.action||c.token)return
      const token=session+'/'+ ++count,kind=kinds[intent]??(c.owner==='recovery'?'recovery':'use')
      const action:Operation=freeze({token,owner:c.owner,target:c.target??'',kind,subtype:c.subtype??intent,phase:'preparing',
        movement:c.movement??(kind==='fighting'?'free':'anchored')})
      if(!c.instant)reservation={intent,request:{...c}}
      publish({action:c.instant?undefined:action},'begin',c.owner,token,c.instant&&kind==='use'?credit(action,true):undefined)
      return token
    })
  }
  function credit(a:Operation,success:boolean){return {id:a.subtype,target:a.target,success,token:a.token}}
  function commit(token:string,result:Result={}){
    return transaction(()=>{
      const a=state.action
      if(!a||a.token!==token||a.phase!=='preparing'||result.world===false)return false
      if(!reservation||result.success!==false&&!can(reservation.intent,{...reservation.request,token}).allowed)return false
      const patch=facts(a.owner,result)
      if(!patch||result.success!==false&&result.effect&&!result.effect())return false
      const success=result.success!==false
      if(success)physical=result.physical??physical
      return publish({...success?patch:{},action:result.finish?undefined:freeze({...a,phase:success?'committed':'recovering'})},
        'commit',a.owner,token,a.kind==='use'?credit(a,success):undefined)
    })
  }
  function end(token:string,cause:string,hold=false){
    return transaction(()=>{
      const a=state.action
      if(!a||a.token!==token)return false
      return publish({action:hold?freeze({...a,phase:'recovering'}):undefined},cause,a.owner,token)
    })
  }
  function settle(events:readonly {owner:string,facts:Facts}[]){
    const priority=(f:Facts)=>f.restraint?0:f.status?.down?1:f.focus!==undefined?3:2
    for(const e of [...events].sort((a,b)=>priority(a.facts)-priority(b.facts))){
      if(e.facts.focus&&!can('openMenu',{owner:e.owner}).allowed)continue
      sync(e.owner,e.facts)
    }
  }
  return {read:()=>state,can,begin,commit,sync,settle,register,recover:(t:string)=>end(t,'recover',true),finish:(t:string)=>end(t,'finish'),
    cancel:(t:string,cause:string,animate=false)=>end(t,cause,animate),
    subscribe(fn:(change:Change)=>void){listeners.add(fn);return ()=>listeners.delete(fn)},subscriptions:()=>listeners.size,
    suspend(value:boolean){suspended=value;if(value)clear()},
    dispose(){if(!live)return;live=false;listeners.clear();queue.length=0;owners.clear();reservation=undefined
      state=freeze({...state,action:undefined,focus:undefined});clear()}}
}
export type PlayerActivity=ReturnType<typeof createActivity>
