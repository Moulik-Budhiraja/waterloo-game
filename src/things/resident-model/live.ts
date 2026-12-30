import {firstName,type CityState,type Memory} from '../../city-state.ts'
import type {Save} from '../../household.ts'
import type {Response} from '../../response.ts'
import type {Residents,Change,Observation} from './index.ts'

function publish(r:Residents,owner:string,changes:Change[],actor?:string){
  if(!changes.length)return
  const expected=Object.fromEntries(changes.map(c=>[c.id,r.get(c.id)!.revision]))
  const result=r.commit(owner,r.serial(owner)+1,expected,changes,actor)
  if(result.status!=='committed')throw Error(owner+' resident change '+result.status)
}
function fact(id:string,provider:string,key:string,value:unknown):Change{
  return {id,kind:'fact',provider,key,value,version:1}
}
function note(id:string,event:string,outcome:string,place:string):Observation{
  return {id,kind:'observation',event,outcome,place,source:id,actor:'player',channel:'direct',subject:id,objects:[]}
}
export function householdLink(r:Residents,h:Save){
  const id='p0003',provider='household',key='books'
  type Status={phase:Save['phase'],revision:number,holder:string}
  let last=r.fact(id,provider,key,'commitment') as Status|undefined
  return (line?:string)=>{
    const previous=last
    const changes:Change[]=[],phase=h.phase,holder=h.inventory.books
    if((last||!['planned','offered'].includes(phase))&&(last?.revision!==h.revision||last.phase!==phase||last.holder!==holder)){
      const value={phase,revision:h.revision,holder,date:h.date,helper:h.receipt?.helper??h.handler,
        previous:last?.phase??'offered',expired:h.time>=1027}
      changes.push({kind:'commitment',id,provider,key,version:1,value})
      if(phase!==last?.phase){
        const outcome=phase==='retry'?(last?.phase==='carrying'?'returned':h.time>=1027?'expired':'declined'):phase
        const actor=phase==='primary'||h.handler==='p0001'&&phase==='delivered'?'p0001':outcome==='expired'?null:'player'
        changes.push({...note(id,'books',outcome,'Lester/0'),actor,objects:['books'],quest:key})
        if(actor==='p0001'||phase==='retry'){
          const ivo='p0001'
          changes.push({kind:'activity',id:ivo,value:{decision:phase,reason:'books',goal:'delivery',obstacle:phase==='retry'?'work':'',
            place:phase==='retry'?'308 Lester':'porch',start:r.minute(),end:phase==='delivered'?r.minute()+1:null}})
        }
      }
      last=value
    }
    if(line==='hello')changes.push({kind:'relationship',id,to:'player',delta:{familiarity:1}})
    if(line)changes.push(note(id,'conversation',line+'/'+phase,'Lester/0'))
    try{publish(r,provider,changes,line?'player':undefined)}catch(error){last=previous;throw error}
    return last?.phase??phase
  }
}

const named=new Map([[9000000054,'p0054'],[9000000026,'p0026'],[9000000018,'p0018'],[9000000021,'p0021']])
export function cityLink(r:Residents,city:CityState){
  const d=city.data,provider='city',lines:Change[]=[],ids=new Map<number,string>()
  const before=new Map<number,string>()
  const resolve=(n:number)=>{
    const mapped=r.resolve('city',n)
    let id=ids.get(n)
    if(mapped&&mapped!==id){
      const previous=r.migrate(n,mapped)
      if(previous&&previous!==mapped){delete d.people[n];before.delete(n)}
      ids.set(n,mapped)
      return mapped
    }
    if(!id){
      id=named.get(n)??r.role(provider,n,firstName(n),'office',n)
      ids.set(n,id)
    }
    return id
  }
  const read=(id:string)=>r.fact(id,provider,'memory') as (Memory&{serial:number})|undefined
  function project(n:number,id:string){
    const value=read(id),e=r.edge(id,'player')!
    if(!value&&!e.met&&!e.trust&&!d.people[n])return
    const {serial,...fields}=value??{hits:0,serial:0}
    const row=d.people[n]??={trust:0,met:false,hits:0}
    Object.assign(row,fields,{trust:e.trust,met:e.met})
    before.set(n,JSON.stringify(row))
  }
  function ensure(n:number){
    if(!ids.has(n)||ids.get(n)!==r.resolve(provider,n))project(n,resolve(n))
  }
  let writing=false
  const off=r.subscribe(undefined,event=>{
    if(!writing)for(const [n,id] of ids)if(event.ids.includes(id))project(n,id)
  })
  const refresh=r.onProjection(()=>{
    for(const [n,id] of ids){
      const m=d.people[n]
      if(m&&before.get(n)===JSON.stringify(m)){
        const edge=r.edge(id,'player')!
        if(m.trust!==edge.trust||m.met!==edge.met)project(n,id)
      }
    }
  })
  const seen=new Set<string>()
  function flush(){
    const changes=lines.splice(0)
    const serial=Math.max(d.residentSerial??0,r.serial(provider))+1
    for(const [k,m] of Object.entries(d.people)){
      const n=Number(k),raw=JSON.stringify(m)
      if(before.get(n)===raw)continue
      const id=resolve(n),e=r.edge(id,'player')!
      if(d.people[n]!==m)continue
      if(r.get(id)?.death!==undefined){project(n,id);continue}
      changes.push(fact(id,provider,'memory',{...JSON.parse(raw),serial}))
      if(m.trust!==e.trust||m.met!==e.met)changes.push({kind:'relationship',id,to:'player',met:m.met,delta:{trust:m.trust-e.trust}})
      before.set(n,raw)
    }
    for(const receipt of d.incidents??[]){
      if(seen.has(receipt.id))continue
      r.confirmReceipt(receipt.id)
      // A receipt describes the people who were present at the time. Neither
      // reloading traffic nor rebuilding the path catalogue changes its victim.
      const participants=receipt.participants??={}
      function participant(n:number){
        const original=participants[n]
        if(!original)return participants[n]=resolve(n)
        if(r.get(original))return original
        if(typeof original!=='string'||!original.startsWith('['))return resolve(n)
        try{
          const [ns,k]=JSON.parse(original)
          return r.role(ns,k,firstName(n),ns==='traffic'?'driver':'office',n)
        }catch{return resolve(n)}
      }
      for(const n of [...receipt.witnesses,...(receipt.victim===undefined?[]:[receipt.victim])]){
        const id=participant(n)
        if(r.recall(id,{case:receipt.id}).length||r.get(id)?.death!==undefined)continue
        changes.push({...note(id,'incident',receipt.description,'city/offsite'),case:receipt.id,
          channel:n===receipt.victim?'direct':'sight',subject:receipt.victim===undefined?id:participant(receipt.victim)})
      }
      seen.add(receipt.id)
    }
    if(!changes.length)return
    writing=true
    try{publish(r,provider,changes,changes.some(c=>c.kind==='observation')?'player':undefined);d.residentSerial=serial}
    finally{writing=false}
  }
  for(const k of Object.keys(d.people)){
    const n=Number(k),id=resolve(n),old=read(id)
    // A later witness can advance the city's serial past a fatal victim's
    // memory. Restore that closed row without writing another fact to it.
    if(!d.people[n]||r.get(id)?.death!==undefined){project(n,id);continue}
    if(old&&old.serial>=(d.residentSerial??0))project(n,id)
  }
  city.residents={ensure,flush,line(n,line,opening){
    const id=resolve(n)
    if(r.get(id)?.death!==undefined)return
    if(opening)lines.push({kind:'relationship',id,to:'player',delta:{familiarity:1}})
    if(line.startsWith('bag-')){
      lines.push(fact(id,provider,'satchel',line.slice(4)))
    }else lines.push(note(id,'conversation',line,'city/offsite'))
  }}
  flush()
  return ()=>{refresh();off();city.residents=undefined}
}

export function responseLink(r:Residents,response:Response){
  const provider='response'
  const resolve=(key:string)=>r.role(provider,key,key,key==='unit'?'public safety':'office')
  const releases=response.residents.map(p=>r.reference(resolve(p.id),p))
  const sync=()=>{
    const changes:Change[]=[]
    for(const person of response.residents){
      const id=resolve(person.id),trust=r.edge(id,'player')!.trust
      if(person.trust!==trust)changes.push({kind:'relationship',id,to:'player',delta:{trust:person.trust-trust}})
      const inventory=[...person.inventory].sort()
      if(JSON.stringify(r.fact(id,provider,'inventory')??(person.id.startsWith('owner')?['satchel'+person.id.slice(5)]:[]))!==JSON.stringify(inventory))
        changes.push(fact(id,provider,'inventory',inventory))
    }
    publish(r,provider,changes)
  }
  response.observe=(c,person,n)=>{
    const id=resolve(person.id),subject=resolve(c.owner.id),index=c.reports.indexOf(n)
    const key=n.receipt??=c.bag+'/'+(r.serial(provider)+1)
    if(r.fact(id,provider,key))return
    const prior=c.reports.slice(0,index).reverse().find(x=>x.what==='runner'||x.what==='heard')
    const original=prior&&r.recall(resolve(prior.source),{case:c.bag}).find(m=>m.outcome===prior.what)
    const o:Observation={...note(id,'report',n.what,JSON.stringify([n.where.x,0,n.where.z])),case:c.bag,subject,
      actor:n.what==='contact'||n.what==='assault'?'player':n.what==='runner'?resolve('runner'):null,
      channel:n.what==='heard'?'hearing':'sight'}
    if(n.what==='correction'&&original){o.kind='correction';o.corrects=original.sequence}
    publish(r,provider,[o,fact(id,provider,key,n)],n.what==='correction'?id:'player')
  }
  for(const c of response.cases)for(const n of c.reports){
    const person=response.residents.find(p=>p.id===n.source)
    if(person)response.observe(c,person,n)
  }
  for(const person of response.residents){
    const id=resolve(person.id)
    person.trust=r.edge(id,'player')!.trust
  }
  const off=r.subscribe(undefined,event=>{
    if(event.producer===provider)return
    for(const person of response.residents){
      const id=resolve(person.id)
      if(event.ids.includes(id))person.trust=r.edge(id,'player')!.trust
    }
  })
  response.syncResidents=sync
  return ()=>{off();response.observe=response.syncResidents=undefined;for(const release of releases)release()}
}
