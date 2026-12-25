import {freeze} from '../inventory-and-ownership/index.ts'
import {preference} from './links.ts'
import type {Model} from './index.ts'

export type City='Waterloo'|'Kitchener'
export type Finish='graphite'|'white'|'slate'
export type Wear='clean'|'used'|'worn'
type Status='pending'|'omitted'|'rejected'|'fulfilled'|'occupied'|'held'|'moved'|'missing'
type Fact={model:Model,status:Status,reason:string,id?:string,finish?:Finish,support?:string}
type Member={id:string,age:number,duty:string}
export type Assignment={
  city:City,scope:string,household:string,owner:string,people:Member[],
  lounge?:'family'|'open'|'formal',unmanaged?:boolean,
  operator?:string,room?:string,flat?:boolean,
  facts?:Record<string,Fact>, // parent crosswalk keyed by beneficiary and slot
  fit?:(model:Model,key:string)=>{support:string,reason?:string}
}
export type Row={key:string,city:City,scope:string,household:string,owner:string,slot:string,
  model:Model,finish:Finish,wear:Wear,evidence:string,status:Status,reason:string,support:string,id?:string}
export async function draw(parts:string[]){
  const bytes=new TextEncoder().encode(JSON.stringify([...parts,1]))
  return new DataView(await crypto.subtle.digest('SHA-256',bytes)).getUint32(0)%100
}
export function leisure(n:number,low=false,freePad=false){
  const role=preference(n)
  return role==='check'&&low&&freePad?'charge':role
}
export const appearance=(f:number,w:number):{finish:Finish,wear:Wear}=>({
  finish:f<50?'graphite':f<80?'white':'slate',wear:w<40?'clean':w<90?'used':'worn'
})
const sets:Model[]=['compact','standing','full','tube']
const priority=(a:Row,b:Row)=>a.key<b.key?-1:a.key>b.key?1:0
export function validRows(rows:unknown,models:object):rows is Row[]{
  return Array.isArray(rows)&&rows.every(r=>r&&['Waterloo','Kitchener'].includes(r.city)&&
    [r.scope,r.household,r.owner,r.slot,r.evidence,r.reason,r.support].every(s=>typeof s==='string'&&s)&&
    r.key===JSON.stringify([r.city,r.scope,r.owner,r.slot])&&Object.hasOwn(models,r.model)&&
    ['graphite','white','slate'].includes(r.finish)&&['clean','used','worn'].includes(r.wear)&&
    ['pending','omitted','rejected','fulfilled','occupied','held','moved','missing'].includes(r.status)&&
    (!['occupied','held','moved','fulfilled','missing'].includes(r.status)||!!r.id)&&
    (r.id===undefined||typeof r.id==='string'&&r.id))&&new Set(rows.map(r=>r.key)).size===rows.length&&
    new Set(rows.filter(r=>r.id).map(r=>r.id)).size===rows.filter(r=>r.id).length
}

// Planning never issues Inventory items. Only the parent can confirm a placement.
export async function propose(a:Assignment,previous:Row[]=[],random=draw){
  const {city,scope,household,operator,room}=a,rows=new Map(previous.map(r=>[r.key,r]))
  const uw=city==='Waterloo'&&(operator==='UW Campus Housing'||operator==='Minota Hagey')
  const hall=uw&&operator==='Minota Hagey'&&room==='Great Hall'
  const grebel=city==='Waterloo'&&operator==='Grebel'&&(room==='Lounge 3'||room==='Lounge 4')
  const college=city==='Kitchener'&&operator==='99 Conestoga College Boulevard'
  const supplied=hall||grebel||college&&(room==='Bedroom'||room==='Kitchen lounge')
  async function request(slot:string,model:Model,threshold:number,owner=household,evidence='estimated',flat=false){
    const parts=[city,scope,owner,slot],key=JSON.stringify(parts),prior=rows.get(key)
    const fact=a.facts?.[JSON.stringify([owner,slot])]
    if(prior&&prior.status!=='pending'&&(!prior.id||prior.id!==fact?.id))return prior.status!=='omitted'&&prior.status!=='rejected'
    const pick=(purpose:string)=>random([...parts,purpose])
    const requested=!!prior||!!fact||await pick('request')<threshold
    if(prior&&(!fact||prior.id))model=prior.model
    else if(fact)model=fact.model
    else if(slot==='tv'){
      const n=await pick('form')
      model=n<5?'tube':n<50?'standing':n<85?'full':'compact'
      if(flat&&model==='tube')model='compact'
    }
    let status:Status=requested?'pending':'omitted',reason=requested?'missing room':'draw',support='unknown'
    if(fact){
      if(prior?.id&&prior.model!==fact.model)throw Error('Changed equipment identity')
      status=fact.status;reason=fact.reason;evidence='parent';support=fact.support??prior?.support??support
    }else if(requested&&a.fit){
      const choices=slot==='tv'?[...new Set([model,...sets])].filter(m=>!flat||m!=='tube'):[model]
      for(const m of choices){
        const fit=a.fit(m,key)
        support=fit.support
        if(!fit.reason){model=m;status='pending';reason='awaiting publication';break}
        status='rejected';reason=fit.reason
      }
    }
    const style=prior??appearance(await pick('finish'),await pick('wear'))
    const id=fact?.id??prior?.id
    rows.set(key,{city,scope,household,owner,slot,key,model,status,reason,support,evidence,
      finish:prior?.finish??fact?.finish??style.finish,wear:style.wear,...(id===undefined?{}:{id})})
    return status!=='omitted'&&status!=='rejected'
  }
  if(supplied){
    await request('tv','full',100,a.owner,operator,room==='Kitchen lounge')
    if(hall)for(const i of [1,2])await request('console'+i,'console',100,a.owner,operator)
    if(room==='Bedroom')await request('telephone','telephone',100,a.owner,operator)
  }else if(a.lounge&&await request('tv','full',a.lounge==='family'?75:a.lounge==='open'?50:0,household,'estimated',a.flat)){
    await request('bar','bar',30)
    if(await request('console','console',40)){
      await request('controller','controller',100)
      await request('guest','controller',50)
    }
  }
  if(!supplied){
    if(await request('tower','tower',35)){
      const group=['tower','monitor','keyboard','mouse'] as const
      for(const m of group.slice(1))await request(m,m,100)
      const members=group.map(m=>rows.get(JSON.stringify([city,scope,household,m]))!)
      const failed=members.find(r=>r.status==='rejected'||r.status==='omitted')
      if(failed)for(const r of members)if(r.status==='pending'&&!r.id)
        rows.set(r.key,{...r,status:'rejected',reason:failed.slot+': '+failed.reason})
    }
    await request('speaker','speaker',25)
    if(!uw&&a.unmanaged)await request('router','router',90)
  }
  for(const p of a.people)if(p.age>=13){
    if(await request('phone','phone',90,p.id))await request('pad','pad',100,p.id)
    if(await request('notebook','notebook',['student','remote support'].includes(p.duty)?90:45,p.id))
      await request('supply','supply',100,p.id)
  }
  return freeze([...rows.values()].sort(priority))
}
export function ledger(models:object,initial:Row[],checkpoint:()=>void){
  let rows=initial,closed=false
  let queue=Promise.resolve()
  return {
    closePlanning(){closed=true},
    publish(a:Assignment){
      // Snapshot mutable provider records before the first asynchronous hash.
      a={...a,people:structuredClone(a.people),facts:structuredClone(a.facts)}
      const next=queue.then(async()=>{
        if(closed)throw Error('Electronics stopped')
        const updated=await propose(a,rows)
        if(closed)throw Error('Electronics stopped')
        if(!validRows(updated,models))throw Error('Invalid electronics crosswalk')
        if(JSON.stringify(rows)!==JSON.stringify(updated)){rows=updated;checkpoint()}
        return freeze(rows.filter(r=>r.city===a.city&&r.scope===a.scope))
      })
      queue=next.then(()=>{},()=>{})
      return next
    },
    report(city:City){
      const entries=rows.filter(r=>r.city===city)
      const counts={eligible:entries.length,requested:0,fulfilled:0,occupied:0,held:0,moved:0,missing:0,omitted:0,rejected:0,pending:0}
      for(const r of entries){
        counts[r.status]++
        if(r.status!=='omitted')counts.requested++
      }
      return freeze({city,counts,entries})
    },
    dispositions:(city?:string)=>freeze(rows.filter(r=>!city||r.city===city))
  }
}
