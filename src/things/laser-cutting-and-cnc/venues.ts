import type {Context} from '../feature-modules/index.ts'
import type {Equipment,Socket} from '../makerspace-equipment/thing.ts'
import {access,placement,type Credentials} from '../makerspace-equipment/sites.ts'
import type {Crafting,Point} from '../crafting-system/index.ts'
import {compatible,hosts,layout,long,options,router,rpc,woodshop,result,type Design,type Loop} from './stencil.ts'
import type {Library} from './library.ts'

export const teams=Object.freeze(['N1','N2','N3','N4','N5','S1','S2','S3','S4','U1','U2'])
export const workshops=Object.freeze(hosts.map(id=>{
  const [city,site,level,bay]=id.split('/')
  const type=router(id)?'router':'laser'
  const {variant,bed,feed}=layout(id)
  return Object.freeze({id,city,site,level:Number(level),bay:Number(bay),type,variant,
    bed:Object.freeze([...bed]),feed:Object.freeze(feed),width:type==='laser'?1.6:variant==='compact'?1.2:2.1,
    depth:type==='laser'?1.1:variant==='compact'?.9:1.75})
}))
type Host=typeof workshops[number]
type Answer=Credentials&{booking?:boolean,approved?:boolean,mme?:boolean,assigned?:boolean,course?:boolean,
  supervised?:boolean,materials?:readonly string[],pickup?:boolean}
type Time={year:number,month:number,day:number,minute:number}
export function permission(row:Host,time:Time,answer:Answer){
  const {site,id}=row
  const original=placement(id)??placement(id.replace(/-2$/,'-1'))
  const {year,month,day,minute}=time
  const weekday=new Date(Date.UTC(year,month-1,day)).getUTCDay()
  const hours=weekday>0&&weekday<6&&minute>=540&&minute<1020
  // A socket may narrow public hours, never override a shutdown or lunch.
  const base=original?access(original,time,{...answer,open:undefined}):{permitted:hours,collect:hours,run:hours}
  const trained=!!answer.trained,booked=!!answer.booking
  const eligible=site==='dwe'?trained&&booked&&answer.mme:
    site==='ech'?booked&&answer.course&&answer.approved:
    site==='innovation'?answer.venture&&answer.assigned:
    site==='kwartzlab'?answer.member&&trained:
    site==='cph'?answer.academic&&trained&&booked&&answer.approved&&(!router(id)||answer.staff):
    site==='rpc'?answer.staff&&answer.approved:trained
  const open=answer.open!==false&&!!eligible
  const permitted=base.permitted&&open&&answer.service!==false
  return {permitted,collect:base.collect&&open&&answer.pickup!==false,
    run:base.run&&answer.run!==false&&open&&answer.service!==false,power:answer.power!==false}
}
export function approvedStock(row:Host,answer:Answer,material:string){
  if(answer.materials)return answer.materials.includes(material)
  return row.variant!=='flatbed'||material==='plywood-sheet'||!!answer.approved
}
type Position=Pick<Socket,'x'|'z'|'yaw'|'actor'|'sweep'>
type CredentialsFor=(actor:string,row:Host)=>Answer
type Referral=Readonly<{bay:string,destination:string,drawing:Design,preapproved:boolean}>
type Desk={base:Point,aim:Point,room:Parameters<Equipment['mountMachine']>[0],request:(referral:Referral)=>void}
type TeamAccess=(actor:string,bay:string,destination:string)=>{session:boolean,approved:boolean}
export function venues(ctx:Context,equipment:Equipment,craft:Crafting,book:Library){
  const mounted=new Map<string,CredentialsFor>(),releases=new Set<()=>void>()
  const live=new Set<string>()
  const desks=new Map<string,Desk>()
  const aliases=new Map<string,TeamAccess>()
  ctx.onCleanup(()=>{for(const release of [...releases])release();aliases.clear();desks.clear()})
  function restrict(id:string,actor:string,material:string,loaded:boolean){
    const credentials=mounted.get(id)
    if(!credentials)return
    const row=workshops.find(r=>r.id===id)!,answer=credentials(actor,row)
    if(!approvedStock(row,answer,material))return 'material'
    if(loaded&&!answer.supervised&&!answer.staff&&!craft.station(id)?.sample?.(actor,0)?.open)return 'permission'
  }
  async function mountWorkshop(room:Parameters<Equipment['mountMachine']>[0],site:string,
    sockets:ReadonlyMap<string,Position>,credentials:CredentialsFor){
    const rows=workshops.filter(r=>r.site===site)
    if(!rows.length||rows.some(r=>!sockets.has(r.id)||live.has(r.id)))
      throw Error('Missing or duplicate workshop socket: '+site)
    const remove:(()=>void)[]=[]
    // Equipment owns room streaming. Its unload callbacks retain loaded
    // logical stations, and a later mount rebinds those IDs to new meshes.
    function unload(){
      if(!releases.delete(release))return
      for(const row of rows){
        live.delete(row.id)
        if(!craft.machines(row.id).length)mounted.delete(row.id)
      }
    }
    function release(){
      if(!releases.has(release))return
      for(const fn of remove.reverse())fn()
      unload()
      const index=room.cleanup.indexOf(unload)
      if(index>=0)room.cleanup.splice(index,1)
    }
    releases.add(release)
    room.cleanup.push(unload)
    for(const row of rows){live.add(row.id);mounted.set(row.id,credentials)}
    try{
      for(const row of rows){
        const policy=(actor:string)=>permission(row,ctx.clock.current(),credentials(actor,row))
        const variant=placement(row.id)?.variant
        const dispose=await equipment.mountMachine(room,{...sockets.get(row.id)!,id:row.id,kind:row.type,
          variant:variant==='sedra'?undefined:variant,owner:site,access:a=>policy(a).permitted,
          collect:a=>policy(a).collect,run:a=>policy(a).run,power:()=>policy('player').power})
        if(!releases.has(release)){dispose();throw Error('Workshop unloaded')}
        remove.push(dispose)
      }
      return release
    }catch(error){release();throw error}
  }
  ctx.onCleanup(equipment.subscribe(event=>{
    const e=event as {type?:string,id?:string}
    if(e.type==='removal'&&e.id&&!live.has(e.id))mounted.delete(e.id)
  }))
  function teamDrawings(actor:string,bay:string,destination:string){
    const answer=aliases.get(bay)?.(actor,bay,destination)
    if(!answer?.session)return Object.freeze([])
    return book.drawings(actor)
  }
  function desk(actor:string,bay:string,destination:string){
    const place=desks.get(bay)
    if(place?.room===ctx.rooms.active&&aliases.get(bay)?.(actor,bay,destination).session)return place
  }
  function bindTeam(bay:string,read:TeamAccess,place?:Desk){
    if(!teams.includes(bay)||aliases.has(bay))throw Error('Invalid team position')
    aliases.set(bay,read)
    function unbind(){
      if(aliases.get(bay)!==read)return
      aliases.delete(bay);desks.delete(bay)
      if(place){
        const i=place.room.cleanup.indexOf(unbind)
        if(i>=0)place.room.cleanup.splice(i,1)
      }
    }
    if(place){desks.set(bay,place);place.room.cleanup.push(unbind)}
    return unbind
  }
  function saveTeamDrawing(actor:string,bay:string,destination:string,material:string,opening:Loop,replace?:number){
    if(![rpc,long,woodshop].includes(destination)||!aliases.get(bay)?.(actor,bay,destination).session)return
    const stock=options.find(s=>s.id===material&&compatible(destination,s))
    if(stock)return book.saveDrawing(actor,destination,stock,opening,replace)
  }
  // A reservation is a drawing referral only. No supply access, inventory
  // mutation, job start or collection away from the destination.
  function reserveDrawing(actor:string,bay:string,slot:number,destination:string){
    if(![rpc,long,woodshop].includes(destination))return
    const answer=aliases.get(bay)?.(actor,bay,destination)
    const drawing:Design|undefined=book.slot(actor,slot)
    if(!answer?.session||!answer.approved||!drawing)return
    const stock=options.find(s=>compatible(destination,s)&&s.material===drawing.material&&result(s)===drawing.product)
    const station=equipment.read(destination,actor)
    if(station&&(!station.permitted||!station.free))return
    if(!stock||stock.size.some((v,i)=>i<2&&v>layout(destination).bed[i]))return
    const referral=Object.freeze({bay,destination,drawing,preapproved:destination===rpc&&['N2','N3','N4'].includes(bay)})
    desks.get(bay)?.request(referral)
    return referral
  }
  return {restrict,desk,desks:()=>desks.keys(),service:{workshops,teams,mountWorkshop,bindTeam,teamDrawings,saveTeamDrawing,reserveDrawing}}
}
