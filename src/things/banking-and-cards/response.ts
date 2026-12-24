import {limit,type Transfer} from '../economy/ledger.ts'
import type {Economy} from '../economy/thing.ts'
import {check,machine,note,text,whole,type Incident} from './records.ts'
import type {Location,Provider} from './index.ts'

const root='banking-and-cards/'
/** Only these acts are robberies. A missed strike, a cancelled purchase or a refused card is not. */
export const robbery=['threat','breach','removal']
export type Start={case:string,terminal:string,act:string,source:string}
export type Take={case:string,serial:number,cents:number,into:string,actor:string}
export type Clear={case:string,step:'clearance'|'repair'|'reconciliation',actor:string}
/** What a robbery sends to police dispatch, which alone chooses units and moves them. */
export type Report=Omit<Incident,'steps'|'report'>&{type:'robbery-in-progress',priority:'urgent',units:2,lights:true,sirens:true}
/** The owner of the act answers whether it really happened, from the game state. */
export type Witness={confirm(q:({type:'start'}&Start)|({type:'take'}&Take)|({type:'clear'}&Clear)):boolean}
/** True once the case is on the dispatcher's board. Later evidence about it arrives through update. */
export type Dispatch={accept(report:Report):boolean,update?(report:Report):void}
export type Carrier={id:string,account:string}
export type Supply={producer:string,serial:number,kind:'restock'|'collect',terminal:string,carrier:string,cents:number}
type Money={status:string,receipt?:{sequence:number}}

export function createResponse(q:{rows:Incident[],economy:Economy,now():number,terminals:Map<string,Location>,providers:Map<string,Provider>,
  box(t:Location):{cassette:string,settlement:string,income:string},stock(t:Location):boolean,revisions(accounts:string[]):[string,number][],
  transfer(input:Transfer):Money,suspend(t:Location[],reason:string):void,changed(terminals:Location[],status:string):void}){
  const cases=new Map(q.rows.map(i=>[i.case,i])),carriers=new Map<string,Carrier>()
  let witness:Witness|undefined,dispatch:Dispatch|undefined
  const done=(i:Incident)=>i.steps.length===3,ask=(fn:()=>unknown)=>{try{return fn()===true}catch{return false}}
  const covers=(i:Incident,t:{id:string,kind:string,branch:string})=>!done(i)&&(i.terminal===t.id||i.whole&&i.branch===t.branch)
  const places=(i:Incident)=>[...q.terminals.values()].filter(t=>i.terminal===t.id||i.whole&&i.branch===t.branch)
  function report({steps,report:_,...rest}:Incident):Report{
    return structuredClone({...rest,type:'robbery-in-progress' as const,priority:'urgent' as const,units:2 as const,lights:true as const,sirens:true as const})
  }
  /** Offer each waiting case to dispatch once. A case that ended first is never sent as a fresh emergency. */
  function flush(){
    let changed=false
    for(const i of cases.values())if(i.report==='pending'){
      if(done(i)){i.report='withdrawn';changed=true}
      else if(dispatch&&ask(()=>dispatch!.accept(report(i)))){i.report='accepted';changed=true}
    }
    return changed
  }
  const answer=(status:string,i?:Incident,more={})=>({status,...(i?{case:i.case,report:i.report}:{}),...more})
  function taken(i:Incident){
    let cents=0
    for(let n=1;;n++){
      const r=q.economy.receipt(root+'robbery/'+i.case,n)
      if(typeof r==='string')return cents
      cents+=r.entries.find(e=>e.delta>0)?.delta??0
    }
  }
  function start(e:Start){
    check(text(e.case)&&text(e.source)&&text(e.act))
    const t=q.terminals.get(e.terminal),known=cases.get(e.case)
    if(!t)return answer('missing')
    if(known&&known.terminal!==t.id&&!(known.whole&&known.branch===t.branch))return answer('conflict',known)
    if(!robbery.includes(e.act))return answer('ignored')
    if(!witness||!ask(()=>witness!.confirm({type:'start',...e})))return answer('unconfirmed')
    // The teller, camera, alarm and witness all describe one act.
    const same=known??[...cases.values()].find(i=>covers(i,t))
    if(same){
      if(done(same))return answer('closed',same)
      if(!same.sources.includes(e.source)){
        same.sources.push(e.source)
        if(same.report==='accepted')try{dispatch?.update?.(report(same))}catch{console.warn('dispatch update failed')}
      }
      return answer('duplicate',same)
    }
    const i:Incident={case:e.case,terminal:t.id,branch:t.branch,...(t.kind==='teller'?{whole:true as const}:{}),act:e.act,instant:q.now(),
      city:t.city,address:t.address,entrance:t.entrance,level:t.level,sources:[e.source],report:'pending',steps:[]}
    cases.set(i.case,i)
    q.suspend(places(i),'incident')
    flush()
    q.changed(places(i),'incident')
    return answer('open',i)
  }
  /** Hand over what is there, up to the amount asked for. It never touches a customer's account. */
  function take(e:Take){
    const i=cases.get(e.case),t=i&&q.terminals.get(i.terminal)
    if(!i||!t||!whole(e.serial,1)||!whole(e.cents,1,limit)||!text(e.into)||!text(e.actor))return answer(i?'invalid':'missing',i)
    const producer=root+'robbery/'+i.case,old=q.economy.receipt(producer,e.serial),box=q.box(t)
    if(typeof old!=='string'){
      const got=old.entries.find(l=>l.id===e.into&&l.delta>0)
      return got?answer('duplicate',i,{taken:got.delta,left:q.economy.balance(box.cassette)}):answer('conflict',i)
    }
    if(done(i))return answer('closed',i)
    if(!witness||!ask(()=>witness!.confirm({type:'take',...e})))return answer('unconfirmed',i)
    const room=q.economy.balance(e.into)
    if(typeof room!=='number'||!q.stock(t))return answer('missing',i)
    const there=q.economy.balance(box.cassette) as number
    let cents=Math.min(e.cents,there)
    if(t.kind==='atm')cents-=cents%note
    if(!cents)return answer('empty',i,{taken:0,left:there})
    if(limit-room<cents)return answer('capacity',i)
    const at=new Map(q.revisions([box.cassette,e.into]))
    const r=q.transfer({producer,serial:e.serial,actor:e.actor,reason:'robbery',place:t.id,instant:q.now(),
      legs:[{id:box.cassette,cents:-cents,revision:at.get(box.cassette)!},{id:e.into,cents,revision:at.get(e.into)!}]})
    return r.status==='committed'?answer('taken',i,{taken:cents,left:there-cents}):answer(r.status,i)
  }
  /** Service returns after police clearance, repair and a count of the drawer, in any order. */
  function clear(e:Clear){
    const i=cases.get(e.case)
    if(!i)return answer('missing')
    check(['clearance','repair','reconciliation'].includes(e.step)&&text(e.actor))
    if(i.steps.includes(e.step))return answer('duplicate',i)
    if(!witness||!ask(()=>witness!.confirm({type:'clear',...e})))return answer('unconfirmed',i)
    i.steps.push(e.step)
    if(done(i)){flush();q.changed(places(i),'reopened')}
    return answer(done(i)?'reopened':'closed',i)
  }
  /** An authorised cash carrier fills or empties a drawer against its own funded account. */
  function supply(e:Supply){
    const t=q.terminals.get(e.terminal),c=carriers.get(e.carrier),provider=q.providers.get(e.terminal)
    if(!t||!whole(e.cents,1,limit)||!text(e.producer)||!whole(e.serial,1))return answer('missing')
    const box=q.box(t),out=e.kind==='collect'?1:-1,old=q.economy.receipt(e.producer,e.serial)
    if(typeof old!=='string')return answer(old.request.kind==='transfer'&&old.request.input.reason===e.kind&&
      old.entries.some(l=>l.id===box.cassette&&l.delta===-out*e.cents)?'duplicate':'conflict')
    if(!c||!provider||!ask(()=>provider.contact({actor:c.id,terminal:t.id,kind:e.kind})))return answer('unauthorized')
    if([...cases.values()].some(i=>covers(i,t)))return answer('incident')
    if(t.kind==='atm'&&e.cents%note)return answer('denomination')
    if(!q.stock(t))return answer('missing')
    const there=q.economy.balance(box.cassette) as number,load=q.economy.balance(c.account)
    if(typeof load!=='number'||(out>0?there:load)<e.cents)return answer('insufficient')
    if(out>0?limit-load<e.cents:(t.kind==='atm'?machine.notes:limit)-there<e.cents)return answer('capacity')
    const at=new Map(q.revisions([box.cassette,c.account]))
    const r=q.transfer({producer:e.producer,serial:e.serial,actor:c.id,reason:e.kind,place:t.id,instant:q.now(),
      legs:[{id:box.cassette,cents:-out*e.cents,revision:at.get(box.cassette)!},{id:c.account,cents:out*e.cents,revision:at.get(c.account)!}]})
    return answer(r.status==='committed'?'committed':r.status)
  }
  return {start,take,clear,supply,flush,save:()=>[...cases.values()],
    held:(t:Location)=>[...cases.values()].some(i=>covers(i,t)),
    history:()=>structuredClone([...cases.values()].map(i=>({...i,taken:taken(i)}))),
    attach(next:{witness?:Witness,dispatch?:Dispatch,carriers?:Carrier[]}){
      check(!(next.witness&&witness)&&!(next.dispatch&&dispatch)&&!next.carriers?.some(c=>!text(c.id)||!text(c.account)||carriers.has(c.id)),'conflict')
      if(next.witness)witness=next.witness
      if(next.dispatch)dispatch=next.dispatch
      for(const c of next.carriers??[])carriers.set(c.id,{...c})
      return ()=>{
        if(next.witness&&witness===next.witness)witness=undefined
        if(next.dispatch&&dispatch===next.dispatch)dispatch=undefined
        for(const c of next.carriers??[])carriers.delete(c.id)
      }
    }}
}
