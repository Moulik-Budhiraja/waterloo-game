import {catalogue,teams,joints,pageKey,publicDesign,subjects} from './projects.ts'
import type {Crafting,Known,Product} from '../crafting-system/index.ts'
import {producer} from '../crafting-system/record.ts'
import {check,integer,key,valid,type Inventory,type Request,type View} from '../inventory-and-ownership/index.ts'
import type {Residents} from '../resident-model/index.ts'
import type {relationships} from '../relationships/index.ts'
import {identity,type Fact,type Roles} from './record.ts'
import {lamp,teacher,team,studySource,studyFact,visitFact} from './receipts.ts'
import {sequence,type Track,type Hold,type Step} from './sequence.ts'

type Relations=ReturnType<typeof relationships>
export type Meeting={teacher:string,encounter:string,live:()=>boolean,consent:()=>boolean,free:()=>boolean,
  inHand?:string,next?:()=>string|undefined,snag?:string}
export type Stage={product:string,book?:boolean,station?:string,unit?:string,meeting?:Meeting}
export type Salvage={
  remaining:(unit:string)=>number
  separate:(unit:string,beat:number)=>boolean
  finish:(unit:string)=>Request|undefined
}
export type Assignment={resident:string,project:string,role:'maker'|'visitor'}
export type Hosts={
  assigned?:(id:string,role:string,product:string)=>boolean,roles?:Roles,residents:Residents,relations:Relations,member:(resident:string)=>boolean,tutor:(resident:string)=>boolean,
  present:(stage:Stage)=>Track|undefined,hold:(stage:Stage)=>Hold|undefined,
  notify:(step:Step,stage:Stage)=>void,salvage?:(unit:string)=>Salvage|undefined
}
export function within(x:number,y:number,z:number){
  return Math.hypot(x,z)<=1.65&&Math.abs(y)<.5
}
const refused=(reason:string)=>Object.freeze({status:'refused' as const,reason})
const actor='player'
function intact(v:View,c:Crafting){
  const p=c.result(v.def.kind)
  if(!p||!joints.has(p.id))return false
  // Crafting has already checked current conversion rights and bag access.
  const surrendered=v.grants?.length===1&&v.grants[0].actor===actor&&v.grants[0].uses.includes('convert')
  return (v.owner===actor&&!v.grants?.length||surrendered)&&!v.def.fixed&&!v.def.authorization&&!v.def.locks?.length&&!v.thefts?.length&&
    !v.loss&&!v.sealedBy&&!v.permitted?.length&&v.gross===p.def.mass&&v.def.mass===p.def.mass&&v.def.size.join()===p.def.size.join()&&
    (!v.def.condition||v.def.condition==='intact'||/^(rough|standard|fine) (\d+)\/\2$/.test(v.def.condition))&&
    JSON.parse(v.id)[0]===producer
}

export function lessons(c:Crafting,inv:Inventory,h:Hosts,read:(a:string,p:string)=>Known,
  publish:(f:Fact)=>void,write:()=>void,ready:()=>boolean,learn:(actor:string,p:Product,source:string,revision:number)=>void){
  const r=h.residents,rel=h.relations
  let roster:{owner:string,revision:number,stamp:string,entries:Set<string>,remove:()=>void}|undefined
  let salvageOwner:Hosts['salvage']
  function bindSalvage(owner:string,provider:NonNullable<Hosts['salvage']>){
    write()
    check(owner==='salvaging-materials'&&typeof provider==='function'&&!salvageOwner)
    salvageOwner=provider
    return ()=>{if(salvageOwner===provider)salvageOwner=undefined}
  }
  const salvageFor=(unit:string)=>(salvageOwner??h.salvage)?.(unit)
  function bindRoster(owner:string,revision:number,records:readonly Assignment[]){
    write()
    check(owner==='comp-design-teams'&&Array.isArray(records))
    integer(revision,1)
    const ids=new Set<string>(),entries=new Set<string>()
    for(const {resident,project,role} of records){
      const id=key(resident,project)
      check(valid(resident)&&resident!==actor&&!!r.get(resident)&&!ids.has(id)&&
        [...teams.values(),...subjects].includes(project)&&['maker','visitor'].includes(role))
      ids.add(id)
      if(role==='maker')entries.add(id)
    }
    const stamp=JSON.stringify(records)
    if(roster?.revision===revision){
      check(roster.stamp===stamp,'Conflicting roster')
      return roster.remove
    }
    check(revision===(roster?.revision??0)+1,'Roster gap')
    const remove=()=>{if(roster?.remove===remove){roster=undefined;running?.advance(0)}}
    roster={owner,revision,stamp,entries,remove}
    running?.advance(0)
    return remove
  }
  let running:ReturnType<typeof sequence>|undefined,meeting:Meeting|undefined,presented:Track|undefined
  let offered:readonly string[]=[]
  const consumed=new Set<string>()
  function clear(){presented?.close();presented=undefined}
  function cancel(){running?.stop();clear();meeting=undefined;offered=[]}
  function group(p:Product){return teams.get(p.id)??p.routes[0].discipline}
  function author(id:string,product:string){
    const p=c.result(product)
    if(id===actor||!ready()||!p||!r.get(id)||r.get(id)?.death!==undefined||r.current(id)?.absent)return false
    const role=group(p)
    if(roster)return roster.entries.has(key(id,role))
    if(h.assigned)return h.assigned(id,role,product)
    if(h.roles?.groups&&Object.values(h.roles.groups).some(ids=>ids.includes(id)))return h.roles.groups[role]?.includes(id)??false
    return role==='robotics'?h.member(id):product===lamp&&h.tutor(id)
  }
  function repertoire(id:string,p:string){
    return author(id,p)||!teams.has(p)&&read(id,p)==='known'
  }
  function examples(id:string){
    return catalogue(c).filter(p=>repertoire(id,p.id)).map(p=>p.id)
  }
  function open(m:Meeting){
    write()
    meeting=undefined;offered=[]
    if(!ready()||running?.active()||consumed.has(key(m.teacher,m.encounter))||!valid(m.encounter)||!m.live()||!m.consent())return false
    const opening=r.socialSource().events.some(e=>e.social?.some(s=>s.id===m.teacher&&(
      s.kind==='relationship'&&s.to===actor&&s.delta.familiarity===1&&e.producer==='city'&&m.encounter===key('city',e.sequence)||
      s.kind==='fact'&&s.key==='relationships/outcomes'&&Array.isArray(s.value)&&s.value.some(o=>
        o.kind==='opening'&&o.actor===actor&&o.subject===m.teacher&&o.encounter===m.encounter))))
    if(!opening)return false
    meeting=m;offered=[]
    return true
  }
  function disclose(encounter:string){
    write()
    const m=meeting
    if(!m||m.encounter!==encounter||!m.live()||!m.consent())return []
    if(!m.free()){offered=[];return []}
    const rank=(p:string)=>p===m.inHand?0:read(actor,p)==='known'?3:teams.has(p)?1:2
    return offered=Object.freeze(examples(m.teacher).sort((a,b)=>rank(a)-rank(b)))
  }
  function willing(m:Meeting,product:string){
    const row=rel.read(m.teacher,actor)
    return !!row&&row.liking>=1&&row.stage!=='rival'&&m.live()&&m.consent()&&m.free()&&repertoire(m.teacher,product)
  }
  function ask(encounter:string,product:string){
    write()
    const m=meeting
    if(!m||m.encounter!==encounter||!offered.includes(product)||running?.active())return refused('disclosure')
    if(!m.free())return refused('busy')
    if(!willing(m,product))return refused('declined')
    const known=read(actor,product)==='known'
    const stage={meeting:m,product},track=h.present(stage)
    if(!track?.visible()){track?.close();return refused('sight')}
    const hold=h.hold(stage)
    if(!hold){track.close();return refused('activity')}
    meeting=undefined;offered=[]
    consumed.add(key(m.teacher,encounter))
    const valid=()=>willing(m,product)&&(known||read(actor,product)!=='known')
    let receiptFact:Fact|undefined
    running=sequence({track,hold,valid,start:0,publish:()=>{if(receiptFact)publish(receiptFact)},release:()=>{},notify:e=>h.notify(e,stage),contact(beat){
      if(!valid())return false
      if(beat!==3||known)return true
      const subject=m.teacher,minute=r.minute(),resident=r.get(subject)
      if(!resident)return false
      const assignment=roster?.entries.has(key(subject,group(c.result(product)!)))
        ?key(roster.owner,roster.revision):key('resident',1)
      const receipt=key(actor,subject,product,encounter,minute,team(product),1,identity(c.result(product)!),assignment)
      const serial=r.serial(teacher)+1
      const result=rel.apply(teacher,serial,{[subject]:resident.revision},
        [{actor,subject,minute,kind:'visit',receipt,fact:receipt,encounter}])
      if(result.status!=='committed')return false
      const event=r.socialSource().events.find(e=>e.producer===teacher&&e.serial===serial)
      const proof=event&&visitFact(c,event)
      if(!proof||proof.receipt!==receipt)return false
      receiptFact=proof
      return true
    }})
    return Object.freeze({status:'started' as const})
  }
  // A class borrows the demonstrator's track but never the private visit
  // or its liking threshold. Booking and uninterrupted attendance are live.
  function attend(m:Meeting,product:string,seat:{reserve:()=>boolean,valid:()=>boolean,release:()=>void}){
    write()
    const p=c.result(product)
    if(!p||!publicDesign(p)||m!==meeting||running?.active())return refused('session')
    const route=key(product,p.routes[0].id),revision=c.requirement(actor,route)!.revision
    const valid=()=>c.result(product)===p&&m.live()&&m.free()&&m.consent()&&repertoire(m.teacher,product)&&seat.valid()
    if(!valid()||!seat.reserve())return refused('seat')
    const stage={meeting:m,product},track=h.present(stage)
    if(!track?.visible()){track?.close();seat.release();return refused('sight')}
    const hold=h.hold(stage)
    if(!hold){track.close();seat.release();return refused('activity')}
    meeting=undefined;offered=[]
    running=sequence({hold,track,start:0,valid,contact:valid,release:seat.release,notify:e=>h.notify(e,stage),
      publish:()=>learn(actor,p,pageKey('class',m.teacher,m.encounter,product),revision)})
    return Object.freeze({status:'started' as const})
  }
  function available(station:string,leased=false){
    const s=c.station(station),a=c.availability(actor,station)
    return ready()&&s?.family==='electronics-bench'&&a?.permitted&&a.open&&!a.deposit&&(leased||a.free===s.slots)&&
      a.tools.some(t=>t.capability==='soldering'&&t.level>=1)&&!inv.held(actor).some(u=>u.grip)
  }
  function samples(station:string){
    if(!available(station))return []
    return c.samples(actor,station).filter(v=>intact(v,c))
  }
  function study(who:string,station:string,unit:string){
    write()
    clear()
    const sample=who===actor&&samples(station).find(v=>v.id===unit)
    if(!sample||running?.active())return refused('sample')
    const product=sample.def.kind
    const stage={product,station,unit},s=c.station(station),salvage=salvageFor(unit)
    if(salvageOwner&&!salvage)return refused('unsupported')
    const start=salvage?.remaining(unit)??0
    if(!Number.isInteger(start)||start<0||start>3)return refused('stage')
    const track=h.present(stage)
    if(!track)return refused('presentation')
    presented=track
    track.pose(start*.6)
    if(!track.visible()){clear();return refused('sight')}
    const valid=()=>c.station(station)===s&&inv.get(unit)?.revision===sample.revision&&salvageFor(unit)===salvage
    function begin(){
      if(!track||!sample)return refused('sample')
      write()
      if(presented!==track||!valid()||!available(station)||!track.visible()||salvage&&salvage.remaining(unit)!==start)return refused('changed')
      const lease=c.reserveStudy(actor,station,unit,'soldering')
      if(!lease)return refused('busy')
      const hold=h.hold(stage)
      if(!hold){lease.release();return refused('activity')}
      presented=undefined
      let receiptFact:Fact|undefined
      running=sequence({track,hold,start,publish:()=>{if(receiptFact)publish(receiptFact)},valid:()=>valid()&&lease.valid()&&!!available(station,true),
        release:lease.release,notify:e=>h.notify(e,stage),contact(beat){
          if(beat<3)return !salvage||salvage.separate(unit,beat)&&salvage.remaining(unit)===beat+1
          if(!lease.contact())return false
          let q:Request|undefined
          if(salvage)q=salvage.finish(unit)
          else{
            const cause=JSON.stringify({source:studySource,product,station,unit,actor,waste:sample.gross,
              joint:joints.get(product),revision:1,meaning:identity(c.result(product)!)})
            q={producer,serial:inv.serial(producer),minute:r.minute(),actor,changes:[{kind:'retire',id:unit,cause}],expected:{}}
            const preview=inv.preview(q)
            if(preview.status!=='valid')return false
            q.expected=preview.expected
            if(inv.commit(q).status!=='committed')return false
          }
          if(!q)return false
          const recorded=inv.history(unit).find(e=>e.producer===producer&&e.serial===q.serial)?.terms
          const proof=recorded&&studyFact(c,recorded)
          if(!proof||proof.product!==product||proof.actor!==actor||proof.source!==key(station,unit)||inv.get(unit))return false
          receiptFact=proof
          return true
        }})
      return Object.freeze({status:'started' as const})
    }
    return Object.freeze({status:'ready' as const,product,grams:sample.gross,revision:sample.revision,begin,
      withdraw(){if(presented===track)clear()}})
  }
  return {attend,examples,bindRoster,bindSalvage,open,ask,disclose,author,samples,study,cancel,clear,advance(dt:number){running?.advance(dt)},active:()=>!!running?.active()}
}
