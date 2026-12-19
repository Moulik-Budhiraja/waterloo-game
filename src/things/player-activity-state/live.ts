import type {PlayerActivity,Snapshot,Intent} from './index.ts'

export function registerOwners(a:PlayerActivity){
  a.register('walker',{look:0,move:0,run:0,jump:0,grab:0,dive:0,interact:0})
  a.register('world',{})
  a.register('transport',{enter:0,control:0,exit:0})
  a.register('life',{use:0,sit:0,stand:0,shiftSeat:0,pickup:1,throw:0,drop:0})
  a.register('custody',{move:0,run:0,review:0,escape:0,interact:0,openMenu:0,menuChoice:0,closeMenu:0})
  a.register('combat',{fight:1})
  a.register('bag',{pickup:1,drop:0,throw:0,use:0})
  a.register('travel',{travel:0})
  a.register('recovery',{travel:0,use:0})
  for(const owner of ['phone','lift','map'])a.register(owner,{openMenu:0,menuChoice:0,closeMenu:0,travel:0,enter:0,work:0,use:0,pickup:1})
  for(const owner of ['household','picnic','work','return','pets','devices','practice'])a.register(owner,{work:0,use:0,pickup:1,drop:0})
}

export function route(a:PlayerActivity,intent:'move'|'jump'|'run'|'look'|'interact'){
  const {action,support,restraint,status,body}=a.read()
  if(intent==='look')return a.can(intent,{owner:'walker'}).allowed
  if(intent==='interact'){
    if(status.receipt||restraint!=='free')return a.can('review',{owner:'custody'}).allowed
    if(action&&['return','folding','reading','door'].includes(action.subtype))return a.can('cancel',{owner:action.owner,token:action.token}).allowed&&!a.read().focus
    if(body==='seated')return a.can('stand',{owner:'life'}).allowed
    if(support?.role==='passenger')return a.can('use',{owner:'life'}).allowed
  }
  if(support?.role==='driver'||support?.role==='rider')return a.can('control',{owner:'transport'}).allowed
  return a.can(intent,{owner:restraint==='cuffed'?'custody':'walker'}).allowed
}

export function allowed(a:PlayerActivity|undefined,intent:Intent,owner:string,hands:0|1|2=0){
  if(!a)return true // Standalone geometry and domain callers have no host.
  const focus=a.read().focus
  return focus?.owner==='phone'?a.can('menuChoice',{owner:'phone',choice:intent,hands}).allowed:a.can(intent,{owner,hands}).allowed
}

export function reconcile(a:PlayerActivity,support:Snapshot['support'],seat:string|undefined,hands:Snapshot['hands'],status:Snapshot['status'],restraint:Snapshot['restraint']){
  const old=a.read()
  if(old.restraint!==restraint)a.sync('custody',{restraint})
  for(const key in status){
    const k=key as keyof typeof status
    if(!!old.status[k]!==status[k]){a.sync('world',{status});break}
  }
  if(old.support?.id!==support?.id||old.support?.role!==support?.role||old.seat!==seat)
    a.sync('transport',{support:support??null,seat:seat??null})
  if(old.hands?.owner!==hands?.owner||old.hands?.id!==hands?.id||old.hands?.hands!==hands?.hands){
    if(old.hands&&old.hands.owner!==hands?.owner)a.sync(old.hands.owner,{hands:null})
    if(hands)a.sync(hands.owner,{hands})
  }
}

export function gesture(a:PlayerActivity,subtype:string|undefined,movement:NonNullable<Snapshot['action']>['movement'],owner='life'){
  const current=a.read().action
  if(current?.target==='gesture'&&current.subtype!==subtype)a.finish(current.token)
  if(subtype&&!a.read().action)a.begin('use',{owner,subtype,movement,target:'gesture'})
}
