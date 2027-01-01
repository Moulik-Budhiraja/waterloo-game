import {seed,type Residents} from '../resident-model/index.ts'
import {crew} from '../../picnic.ts'
import type {Session} from './catalogue.ts'
const minute=60000
export const provider='events-calendar'
export type Candidate={interest?:number,affiliation?:boolean,draw?:number,travel?:number,accessible?:boolean,staff?:boolean,ticket?:boolean}
export type Guest={id:string,lead:string,draw:number,threshold:number,state:'reserved'|'departed'|'present'|'left'|'complete'|'missed'|'declined',
  travel:number,due:number|null,reason:string,entered:number|null,arrived:boolean,origin:string}
export type Write={kind:'commitment'|'fact',id:string,key:string,provider:string,version:number,value:{at:number,state:string,until:number,site:string}}
export type Queue={serial:number,pending:Write[],retry:Write[],error:string}
export function write(q:Queue,r:Session,g:Guest,t:number){
  q.pending.push({id:g.id,provider,version:1,key:r.id,kind:g.state==='present'?'fact':'commitment',
    value:{at:t,state:g.state,until:g.state==='reserved'?r.close+g.travel*minute:t,site:r.site}})
}
export function deliver(q:Queue,p:Residents){
  while(q.retry.length||q.pending.length){
    if(!q.retry.length)q.retry=q.pending.splice(0)
    q.retry=q.retry.filter(w=>p.get(w.id)?.death===undefined)
    if(!q.retry.length)continue
    const expected=Object.fromEntries(q.retry.map(w=>[w.id,p.get(w.id)?.revision??-1]))
    const result=p.commit(provider,q.serial+1,expected,q.retry)
    if(result.status==='duplicate'){
      const last=new Map(q.retry.map(w=>[JSON.stringify([w.kind,w.id,w.key]),w]))
      if([...last.values()].some(w=>JSON.stringify(p.fact(w.id,provider,w.key,w.kind))!==JSON.stringify(w.value))){
        q.error='Resident receipt mismatch';return
      }
    }else if(result.status!=='committed'){q.error=result.status;return}
    q.serial++;q.retry=[];q.error=''
  }
}
export function eligible(p:Residents,id:string,r:Session,travel:number,staff=false,origin?:string){
  const person=p.get(id),now=p.current(id)
  if(!person||!now||id==='player'||person.death!==undefined||now.absent||now.obstacle)return false
  if(!Number.isInteger(travel)||travel<0||travel>60||!origin&&p.household(person.household)?.home==null)return false
  const start=(staff?r.setup:r.open)/minute-travel,end=(staff?r.release:r.close)/minute+travel
  const a=r.start-travel-(staff?r.lead:0),b=r.end+travel+(staff?r.cleanup:0)
  const overlaps=(lo:number,hi:number)=>[-1440,0,1440].some(d=>lo+d<b&&hi+d>a)
  if(person.shift&&overlaps(person.shift[0],person.shift[1])||crew.includes(id)&&overlaps(1020,1290))return false
  if(person.assignments.some(x=>x.start<end&&(x.end??Infinity)>start)||
    now.activity&&now.activity.start<end&&(now.activity.end??Infinity)>start)return false
  for(const [key,entry] of Object.entries(person.values)){
    const [kind,owner]=JSON.parse(key)
    if(kind!=='commitment'||owner===provider)continue
    // Assignments are in minutes, commitments in milliseconds.
    const v=(entry as {value:{start?:number,end?:number,until?:number,active?:boolean}}).value
    if(v&&v.active!==false&&(v.start??0)<end*minute&&(v.end??v.until??Infinity)>start*minute)return false
  }
  return !person.conditions.some(c=>c.start<end&&(c.end??Infinity)>start&&/hospital|incapacitated/.test(c.key))
}
export function offers(p:Residents,r:Session,world:number,options:Record<string,Candidate>,staff:Set<string>,routes:Record<string,{origin:string,minutes:number}>,
  taste?:(id:string)=>number|undefined){
  const snapshot=p.snapshot()
  const people=snapshot.people.filter(x=>x!==undefined)
  const known=new Map(snapshot.households.flatMap(h=>h&&h.home!=null?[[h.id,h.unit] as const]:[]))
  const affiliated=new Set(p.members(r.series)),homes=new Map<string,string[]>()
  const guests:Guest[]=[]
  for(const person of people){
    const {id,household}=person,o=options[id]??{}
    if(staff.has(id)||o.staff||id==='player'||person.death!==undefined)continue
    const interest=Math.max(0,Math.min(1,o.interest??taste?.(id)??person.personality.interest))
    const threshold=.1+.5*interest+.25*Number(o.affiliation??(affiliated.has(id)||person.work===r.site))
    const draw=o.draw??seed(JSON.stringify([world,r.id,id,'attendance']))/4294967296
    const origin=routes[id]?.origin??known.get(household)??''
    const travel=routes[id]?.minutes??o.travel??30
    const restricted=r.admission==='ticket'||r.admission==='registration'
    const reason=restricted&&!o.ticket?'admission':!origin||o.accessible===false||!eligible(p,id,r,travel,false,origin)?'unavailable':(person.age??0)>=18&&draw>=threshold?'interest':''
    const g:Guest={id,lead:id,threshold,draw,travel,state:'declined',reason,due:null,entered:null,arrived:false,origin}
    guests.push(g)
    if(reason)continue
    const family=homes.get(household)??[]
    if((person.age??0)>=18)family.push(id)
    homes.set(household,family)
  }
  const byId=new Map(guests.map(g=>[g.id,g]))
  const groups=new Map<string,Guest[]>()
  for(const g of guests){
    if(g.reason)continue
    const person=p.get(g.id)!
    if((person.age??0)<18){
      const adult=homes.get(person.household)?.find(id=>byId.get(id)!.travel===g.travel)
      if(!adult){g.reason='guardian';continue}
      g.lead=adult
    }
    const group=groups.get(g.lead)??[]
    group.push(g);groups.set(g.lead,group)
  }
  return {guests,groups:[...groups].map(([id,members])=>{
    const lead=byId.get(id)!
    return {id,members,score:lead.threshold-lead.draw}
  })}
}
