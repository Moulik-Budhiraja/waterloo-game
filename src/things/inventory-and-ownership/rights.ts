import {check,integer,valid,type Unit,type Place,type Definition,type View} from './graph.ts'

export type Grant={actor:string,uses:string[],end?:number,lender:string}
export type Credential={lock:string,version:number,uses:string[],revoked?:boolean}
export type Rights={
  grants?:Grant[],thefts?:string[],loss?:{case:string,owner:string,minute:number,place:string},sealedBy?:string
}
export type Change={id:string,kind:'hold'|'stow'|'move'|'drop'|'throw'|'settle'|'attach'|'detach'|'retire'|'issue'|'update'|
  'give'|'loan'|'take'|'lose'|'lodge'|'recover'|'seize'|'release'|'sell'|'grant'|'revoke'|'rekey'|'claim',
  place?:Place,def?:Definition,owner?:string,cause?:string,holder?:string|null,case?:string,location?:string,
  recipient?:string,uses?:string[],end?:number,lock?:string,disposition?:string,successors?:string[],
  // On an issue: theft cases carried over from stolen stock retired in the same batch.
  claims?:string[]}
export type Sale={seller:string,buyer:string,currency:string,cents:number,illicit?:boolean}
export type Request={producer:string,serial:number,actor:string,minute:number,marks?:string[],changes:Change[],
  expected:Record<string,number>,sale?:Sale,receipt?:string}
export type Ledger={source:string,confirm:(terms:Request)=>'durable'|'pending'|'refused'}
export type Access={minute:number,inside?:string,open?:boolean}
function functions(uses:string[]|undefined):asserts uses is string[]{
  check(Array.isArray(uses)&&uses.length&&uses.every(valid))
}
export function validateRights(u:Unit){
  check(!u.permitted||Array.isArray(u.permitted)&&u.permitted.every(valid))
  for(const g of u.grants??[]){
    check(valid(g.actor)&&g.lender===u.owner);functions(g.uses)
    if(g.end!==undefined)integer(g.end)
  }
  for(const c of u.def.credentials??[]){
    check(valid(c.lock)&&(!('revoked' in c)||typeof c.revoked==='boolean'))
    integer(c.version,1);functions(c.uses)
  }
  if(u.def.closure)check(['sealed','locked','openable'].includes(u.def.closure))
  if(u.def.portions!==undefined)integer(u.def.portions,1)
}
export function allowed(u:Unit,actor:string,use:string,minute:number){
  return u.owner===actor||use!=='sell'&&!!u.permitted?.includes(actor)||!!u.grants?.some(g=>g.actor===actor&&
    g.uses.includes(use)&&(g.end===undefined||minute<g.end))
}
export function reachable(v:View,actor:string,get:(id:string)=>View|undefined,inside?:string){
  return (v.holder===actor||!!inside&&'anchor' in v.root&&v.root.anchor===inside)&&
    [v.id,...v.path].every(id=>{
      const u=get(id)
      return u&&!u.sealedBy&&u.def.closure!=='sealed'&&u.def.closure!=='locked'
    })
}
function* subtree(next:Map<string,Unit>,id:string){
  const stack=[id],seen=new Set<string>()
  while(stack.length){
    const k=stack.pop()!
    check(!seen.has(k));seen.add(k)
    yield next.get(k)!
    for(const row of next.values())if('parent' in row.place&&row.place.parent===k)stack.push(row.id)
  }
}
// The source provider supplies the completed contact, consent or case disposition.
// Work on the proposed graph so removing a child before selling its bag is legal.
export function transfer(next:Map<string,Unit>,c:Change,q:Request,minute:number,epochs:Map<string,number>,
  victims:Record<string,string>,affected:Set<string>){
  const {id,kind,place,recipient,lock}=c,u=next.get(id)!,{actor,sale}=q
  const put=(patch:Partial<Unit>)=>next.set(id,{...u,...patch})
  const caseId=c.case
  switch(kind){
    case 'claim':
      check(u.owner==='unowned'&&valid(actor));put({owner:actor});break
    case 'grant':case 'loan':{
      check(actor===u.owner&&recipient&&valid(recipient));functions(c.uses)
      if(c.end!==undefined)check(integer(c.end)>minute,'expired')
      if(kind==='loan')check(place&&'actor' in place&&place.actor===recipient)
      const g={actor:recipient,lender:actor,uses:c.uses,...(c.end!==undefined?{end:c.end}:{})}
      put({grants:[...u.grants??[],g],place:place??u.place});break
    }
    case 'revoke':
      if(recipient){
        check(actor===u.owner)
        put({grants:u.grants?.filter(g=>g.actor!==recipient)??[],permitted:u.permitted?.filter(a=>a!==recipient)??[]})
      }else{
        check(u.def.credentials?.some(k=>k.lock===lock))
        put({def:{...u.def,credentials:u.def.credentials!.map(k=>k.lock===lock?{...k,revoked:true}:k)}})
      }
      break
    case 'rekey':
      check(lock&&u.def.credentials?.some(k=>k.lock===lock))
      epochs.set(lock,integer((epochs.get(lock)??1)+1))
      for(const unit of next.values())if(unit.def.credentials?.some(k=>k.lock===lock))affected.add(unit.id)
      break
    case 'give':case 'sell':{
      const buyer=kind==='sell'?sale?.buyer:recipient
      check(buyer&&valid(buyer)&&place&&(!('actor' in place)||place.actor===buyer),'recipient')
      check(!u.def.fixed&&actor!==buyer&&(!('parent' in place)||next.has(place.parent)))
      if(kind==='sell'&&sale?.illicit){
        check(u.thefts?.length,'theft');put({place});break
      }
      check(!['unresolved','unowned'].includes(u.owner)&&
        (kind==='give'?actor===u.owner:allowed(u,actor,'sell',minute)),'authority')
      for(const child of next.values())if('parent' in child.place&&child.place.parent===id)
        check(q.changes.some(x=>x.id===child.id&&x.kind===kind&&(kind==='sell'||x.recipient===buyer)),'contents')
      const {loss,...rest}=u
      next.set(id,{...rest,owner:buyer,place,permitted:[],grants:[],thefts:[]});break
    }
    case 'take':{
      check(!u.def.fixed&&place&&caseId&&valid(caseId)&&c.location&&valid(c.location))
      for(const unit of subtree(next,id)){
        check(!unit.sealedBy)
        if(unit.owner!==actor){
          victims[unit.id]=unit.owner
          next.set(unit.id,{...unit,thefts:[...unit.thefts??[],caseId]})
        }
      }
      next.set(id,{...next.get(id)!,place});break
    }
    case 'lose':
      check(actor===u.owner&&!u.loss&&caseId&&valid(caseId)&&c.location&&valid(c.location))
      put({loss:{case:caseId,owner:actor,minute,place:c.location}});break
    case 'lodge':
      check(u.loss&&caseId===u.loss.case&&place&&'anchor' in place);put({place});break
    case 'recover':case 'release':{
      check(place&&caseId&&valid(caseId))
      if(kind==='release')check(u.sealedBy===caseId&&c.disposition===caseId,'disposition')
      else check(u.loss?.case===caseId||u.thefts?.includes(caseId),'case')
      const {sealedBy,...rest}=u
      if('actor' in place&&place.actor===u.owner){
        delete rest.loss;rest.thefts=[]
        // Only property still inside goes back with the bag. An earlier
        // claim or another owner's property needs its own recovery.
        if(kind==='recover'&&u.thefts?.includes(caseId))for(const child of subtree(next,id)){
          if(child.id!==id&&child.owner===u.owner&&child.thefts?.includes(caseId))
            next.set(child.id,{...child,thefts:child.thefts.filter(n=>n!==caseId)})
        }
      }else check(kind==='release','owner')
      next.set(id,{...rest,place});break
    }
    case 'seize':
      check(caseId&&valid(caseId)&&place&&!u.sealedBy);put({sealedBy:caseId,place});break
    default:throw Error('operation')
  }
}
