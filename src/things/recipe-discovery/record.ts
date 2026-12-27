import {team,validAssignment,studyFact,visitFact,studySource,teacher,type Social} from './receipts.ts'
import {validate} from '../feature-modules/storage.ts'
import {check,integer,key,valid,itemId,type Data as InventoryData,type Request} from '../inventory-and-ownership/index.ts'
import {evidence,producer} from '../crafting-system/record.ts'
import type {Crafting,Product} from '../crafting-system/index.ts'
import {local,joints,subjects,teams} from './projects.ts'
export const specialists=[...teams.keys()]
export type Fact={actor:string,product:string,source:string,revision:number,minute:number,receipt:string,sequence:number,
  producer:string,state:'seen'|'known',identity:string}
export type Roles={robotics:string[],electronics:string,groups?:Record<string,string[]>}
export type Data={cursor:number,facts:Fact[],roles?:Roles}
const meanings=new WeakMap<Product,string>()
export function identity(p:Product){
  let value=meanings.get(p)
  if(!value){value=JSON.stringify([p.id,p.use,p.effect,p.def.kind]);meanings.set(p,value)}
  return value
}
export const index=(f:Fact)=>key(f.actor,f.product)
export function accepts(value:unknown):value is Data{
  try{
    validate(value)
    const data=value as Data
    check(['cursor,facts','cursor,facts,roles'].includes(Object.keys(data).sort().join())&&Array.isArray(data.facts))
    if('roles' in data){
      const {robotics,electronics}=data.roles!
      check(Array.isArray(robotics)&&robotics.length===2&&robotics.every(valid)&&valid(electronics)&&
        new Set([...robotics,electronics,'player']).size===4)
      if(data.roles!.groups){
        const groups=data.roles!.groups
        const all=[...teams.values(),...subjects]
        check(Object.keys(groups).length===all.length&&all.every((g,i)=>Array.isArray(groups[g])&&groups[g].length===(i<3?2:1)&&groups[g].every(valid)))
        check(new Set([...Object.values(groups).flat(),'player']).size===14&&groups.robotics.join()===robotics.join()&&groups.electronics[0]===electronics)
      }
    }
    integer(data.cursor)
    const rows=new Set<string>(),receipts=new Set<string>()
    for(const f of data.facts){
      check(Object.keys(f).sort().join()==='actor,identity,minute,producer,product,receipt,revision,sequence,source,state')
      check([f.actor,f.product,f.source,f.receipt,f.producer,f.identity].every(valid))
      const definition=JSON.parse(f.identity),source=JSON.parse(f.source),receipt=JSON.parse(f.receipt)
      check(Array.isArray(definition)&&definition.length===4&&definition[0]===f.product&&definition[3]===f.product)
      check(Array.isArray(source)&&source.length===2&&source.every(valid)&&Array.isArray(receipt)&&receipt[0]===f.actor)
      integer(f.minute);integer(f.revision,1);integer(f.sequence,1)
      if(f.state==='seen'){
        check(f.producer!==producer&&source[0]===f.producer&&f.receipt===key(f.actor,f.source,f.revision,f.sequence))
      }else if(f.producer===local){
        const content=JSON.parse(source[1])
        check(f.state==='known'&&!specialists.includes(f.product)&&['manual','plan','class'].includes(source[0])&&
          Array.isArray(content)&&content.length===3&&content.every(valid)&&content[2]===f.product&&
          f.receipt===key(f.actor,f.source,f.revision,f.sequence,f.minute,f.identity))
      }else if(f.producer===teacher){
        check(f.state==='known'&&f.actor==='player'&&f.revision===1&&valid(receipt[3])&&
          source[1]===team(f.product)&&validAssignment(receipt[8])&&
          f.receipt===key(f.actor,source[0],f.product,receipt[3],f.minute,source[1],f.revision,f.identity,receipt[8]))
      }else if(f.producer===studySource){
        check(f.state==='known'&&joints.has(f.product)&&f.sequence<=data.cursor&&f.revision===1&&f.receipt===key(f.actor,source[1],f.sequence))
      }else{
        check(f.state==='known'&&f.producer===producer&&source[0]===f.product&&f.sequence<=data.cursor&&!specialists.includes(f.product))
        check(f.receipt===key(f.actor,integer(receipt[1],1)))
      }
      const proof=key(f.producer,f.receipt)
      check(!rows.has(index(f))&&!receipts.has(proof))
      rows.add(index(f));receipts.add(proof)
    }
    return true
  }catch{return false}
}

// Only an actual issue in the crafting stream can substantiate a successful trial.
// Supply, use, collection and even a committed machine deposit are not lessons.
export function made(c:Crafting,q:Request,prior?:Fact):Fact|undefined{
  if(q.producer!==producer)return
  const change=q.changes.find(v=>v.kind==='issue')
  if(!change)return
  try{
    const e=evidence(q)
    if(e.phase!=='terminal'||e.outcome!=='made'||e.actor!==q.actor||specialists.includes(e.product))return
    const p=c.result(e.product)
    if(!p&&!prior)return
    if(p&&!p.routes.some(r=>key(p.id,r.id)===e.route&&r.discipline===e.discipline))return
    if(change.id!==itemId(producer,key(e.product,e.actor,e.start),1)||change.id!==e.item||
      change.def?.kind!==e.product||change.def.use!==producer||p&&change.def.mass!==p.def.mass)return
    if(q.changes.some(v=>v.cause!==change.cause)||!e.used.length||new Set(e.used).size!==e.used.length||
      !e.used.every(id=>q.changes.some(v=>v.id===id&&(v.kind==='retire'||v.kind==='attach'))))return
    return {actor:e.actor,product:e.product,source:e.route,revision:p?c.requirement(e.actor,e.route)!.revision:prior!.revision,
      minute:integer(q.minute),receipt:e.job,sequence:q.serial,producer,state:'known',identity:p?identity(p):prior!.identity}
  }catch{return}
}

export function replay(c:Crafting,data:InventoryData,saved?:Data,social:Social=[]){
  const rows=new Map<string,Fact>(),proof=new Map<number,Fact>()
  for(const f of saved?.facts??[])if(f.state==='seen')rows.set(index(f),f)
  const visits=new Map<number,Fact>()
  const prior=new Map(saved?.facts.filter(f=>f.state==='known'&&f.producer===producer).map(f=>[f.sequence,f]))
  let cursor=0
  for(const entry of data.entries){
    if(!('request' in entry)||entry.request.producer!==producer)continue
    const q=entry.request
    if(q.serial>cursor+1)return
    check(q.serial===cursor+1,'Duplicate inventory serial')
    cursor=q.serial
    const f=studyFact(c,q)??made(c,q,prior.get(q.serial))
    if(!f)continue
    proof.set(cursor,f)
    if(rows.get(index(f))?.state!=='known')rows.set(index(f),f)
  }
  if(saved&&saved.cursor>cursor)return
  let serial=0
  for(const event of social){
    if(event.producer!==teacher)continue
    if(event.serial>serial+1)return
    check(event.serial===++serial,'Duplicate lesson serial')
    const f=visitFact(c,event)
    if(!f)continue
    visits.set(event.serial,f)
    const old=rows.get(index(f))
    if(old?.state!=='known'||old.minute>=f.minute)rows.set(index(f),f)
  }
  for(const f of saved?.facts??[]){
    if(f.state!=='known')continue
    if(f.producer===local){rows.set(index(f),f);continue}
    const confirmed=(f.producer===teacher?visits:proof).get(f.sequence)
    if(f.producer===teacher&&!confirmed)return
    // A missing definition is dormant. Never replace an old identity by a namesake.
    check(confirmed&&confirmed.producer===f.producer,'Missing owner receipt')
    rows.set(index(f),f)
    check(confirmed.receipt===f.receipt&&confirmed.actor===f.actor&&confirmed.product===f.product&&
      confirmed.source===f.source&&confirmed.minute===f.minute,'Conflicting craft receipt')
  }
  return {rows,cursor}
}
