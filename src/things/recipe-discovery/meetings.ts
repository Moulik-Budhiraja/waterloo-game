import {Walker} from '../../physics.ts'
import {Person} from '../../people.ts'
import type {Context} from '../feature-modules/index.ts'
import type {InteractionArbitration} from '../interaction-arbitration/index.ts'
import {clear} from '../interaction-arbitration/geometry.ts'
import {key} from '../inventory-and-ownership/index.ts'
import {subjectName} from './projects.ts'
import {freeAt,volunteers} from './volunteers.ts'
import {choice,label,type Choice,type Line} from '../localized-text-system/city.ts'
import {literal,ref} from '../localized-text-system/index.ts'
import {copy} from '../localized-text-system/screen.ts'
import {action} from '../localized-text-system/controls.ts'
import {within,type Hosts,type Meeting} from './lessons.ts'
import {french} from './menu.ts'

const provider='project-meetings',hello='project-greeting',actor='player'
type Point={x:number,z:number,place:string}
type Visit=Point&{id:string,start:number,end:number,refresh?:()=>void}
type Talk=(m:Meeting,who:Person,choices:Choice[],valid:()=>boolean)=>void

// Schedule only a kit and its resident. Class attendance, seat and credit
// still require the in-person Join action at a clear, visible position.
export function meetings(ctx:Context,hosts:Hosts,groups:Record<string,string[]>,talk:Talk,teaches:(id:string,subject:string)=>boolean){
  const {residents:r,relations:rel}=hosts,{player:p,city,physics,people}=ctx
  const local=()=>Math.floor(ctx.clock.current().minute)
  const distance=({x,z}:Point)=>Math.hypot(p.x-x,p.z-z)
  let visit:Visit|undefined,person:Person|undefined
  for(const id of Object.values(groups).flat()){
    const a=r.get(id)?.assignments.find(a=>a.provider===provider&&a.key==='kit'&&a.end&&a.end>r.minute())
    if(!a?.end)continue
    try{
      const [place,x,z]=JSON.parse(a.place)
      if(typeof place==='string'&&Number.isFinite(x)&&Number.isFinite(z))visit={id,x,z,place,start:a.start,end:a.end}
    }catch{ /* An unreadable destination cannot host a meeting. */ }
  }
  function space(x:number,z:number){
    const y=physics.height(x,z)
    return Number.isFinite(y)&&!physics.wet(x,z)&&!physics.blocked(x,y+.05,z,.46,1.8)&&
      !people.selected.some(b=>Math.abs(b.y-y)<.5&&Math.hypot(x-b.x,z-b.z)<.7)
  }
  function location(){
    // Prefer the named conversation stops. Away from campus use a local
    // public bench from the same seat registry, excluding shop terraces.
    const stops:Point[]=city.stops.filter(q=>distance(q)<350).sort((a,b)=>distance(a)-distance(b))
    const nearby:Point[]=[]
    if(!ctx.rooms.active)for(const q of people.seats.around(p.x,p.z,200)){
      if(q.terrace===undefined&&Math.hypot(p.x-q.x,p.z-q.z)<=200)
        nearby.push({x:q.x,z:q.z,place:copy('recipe-discovery.meeting.bench')})
    }
    for(const stop of [...stops,...nearby.sort((a,b)=>distance(a)-distance(b))]){
      if(distance(stop)<=25)continue
      for(const [dx,dz] of [[1,0],[0,1],[-1,0],[0,-1]]){
        const x=stop.x+dx*1.2,z=stop.z+dz*1.2
        if(space(x,z)&&space(x+dx*1.2,z+dz*1.2)&&Math.abs(physics.height(x,z)-physics.height(x+dx*1.2,z+dz*1.2))<.12)
          return {x,z,place:stop.place}
      }
    }
  }
  function describe(q:Point,start:number,end:number,person?:string){
    const x=q.x-p.x,z=q.z-p.z
    const time=(a:number)=>{const m=(local()+a-r.minute()+1440)%1440;return Math.floor(m/60)+':'+String(m%60).padStart(2,'0')}
    const place=person?person+' · '+q.place:q.place
    return ref('recipe-discovery.meeting.location',{place:literal(place),from:literal(time(start)),to:literal(time(end)),
      x:Math.round(Math.abs(x)),z:Math.round(Math.abs(z)),east:x>0?'yes':'no',vertical:literal(z>0?'S':'N')})
  }
  function directory(refresh:()=>void,load=true){
    // Town identities stream separately from rooms. Resolve this small
    // roster on demand and never resume navigation on a stale panel.
    const missing=Object.values(groups).flat().filter(id=>!r.get(id))
    if(load&&missing.length)return {body:[label('recipe-discovery.meeting.pending')],choices:[],
      pending:Promise.allSettled(missing.map(id=>r.loadIdentity(id)))}
    const roles=hosts.roles!
    const next=volunteers(r,roles)
    if(JSON.stringify(next.groups)!==JSON.stringify(groups)){
      Object.assign(groups,next.groups)
      roles.robotics=next.robotics;roles.electronics=next.electronics
      ctx.checkpoint()
    }
    const body:Line[]=[],choices:Choice[]=[]
    const here=visit&&r.minute()<visit.end?visit:undefined
    if(here){
      here.refresh=refresh
      body.push(describe(here,here.start,here.end,r.get(here.id)!.name))
    }else{
      const point=location(),start=r.minute(),end=start+60
      if(point)body.push(describe(point,start,end))
      for(const [subject,ids] of Object.entries(groups)){
        const topic=literal(subjectName(subject,french()))
        const available=(id:string)=>!ctx.people.errands?.has(id)&&!r.current(id)?.present&&freeAt(r,id,start,end,local())&&teaches(id,subject)
        const id=point&&ids.find(available)
        if(!point||!id){body.push(ref('recipe-discovery.meeting.unavailable',{topic}));continue}
        choices.push(choice(ref('recipe-discovery.meeting.tutor',{topic,name:literal(r.get(id)!.name)}),()=>{
          if(!city.open||city.panel.dataset.page!=='project-directory'||city.devices.access()||!city.remote())return
          if(visit&&r.minute()<visit.end||r.minute()>=end||!available(id)||!space(point.x,point.z)){refresh();return}
          const value={provider,key:'kit',start:r.minute(),end,primary:false,duty:'workshop',place:JSON.stringify([point.place,point.x,point.z])}
          if(r.commit(provider,r.serial(provider)+1,{[id]:r.get(id)!.revision},[{kind:'assignment',id,value}]).status==='committed')
            visit={...point,id,start:value.start,end}
          refresh()
        }))
      }
    }
    return {body,choices}
  }
  function release(){
    if(person){person.releaseRig();person.group.removeFromParent();person.material.dispose();person=undefined}
  }
  ctx.onCleanup(release)
  function free(q:Visit){
    return q===visit&&!ctx.people.errands?.has(q.id)&&r.minute()>=q.start&&r.minute()<q.end&&freeAt(r,q.id,r.minute(),q.end,local())&&
      r.get(q.id)?.assignments.some(a=>a.provider===provider&&a.start===q.start&&a.end===q.end)===true
  }
  function face(who:Person,q:Visit){
    const w=new Walker()
    w.x=q.x;w.z=q.z;w.y=physics.height(q.x,q.z);w.heading=Math.atan2(q.x-p.x,q.z-p.z)
    who.pose(w,()=>w.y,true,'walk')
    who.group.updateMatrixWorld(true)
  }
  function update(){
    if(!visit)return
    const q=visit
    if(r.minute()>=q.end){release();visit=undefined;q.refresh?.();return}
    if(ctx.rooms.active||distance(q)>400||!free(q)||person&&!person.group.visible){release();return}
    if(person||distance(q)<20||r.current(q.id)?.present||!space(q.x,q.z))return
    person=new Person(ctx.avatar.model,Number(r.get(q.id)!.appearance.palette)).resident(['town',q.id])
    person.npc=true
    ctx.scene.add(person.group)
    face(person,q)
  }
  function valid(q:Visit,who:Person){
    const y=who.group.position.y
    return !ctx.signal.aborted&&person===who&&who.group.visible&&r.forBody(who)===q.id&&!ctx.rooms.active&&free(q)&&
      !city.out&&!city.drive.car&&!city.life.seat&&!city.state.data.custody&&within(p.x-q.x,p.y-y,p.z-q.z)&&
      city.life.visible(p,physics,q.x,y,q.z)&&clear(physics,{x:p.x,y:p.y+1.374,z:p.z},{x:q.x,y:y+1.374,z:q.z})&&
      !people.selected.some(b=>Math.abs(b.y-y)<.5&&Math.hypot(b.x-(p.x+q.x)/2,b.z-(p.z+q.z)/2)<.56)
  }
  ctx.onCleanup(ctx.get<InteractionArbitration>('interaction-arbitration').register({
    id:provider,query(){
      if(!visit||!person||distance(visit)>2||!valid(visit,person))return []
      const {id,x,z,start}=visit,y=person.group.position.y
      return [{slot:'interact',generation:start,revision:1,verb:'greet',intent:'interact',priority:170,kind:'talk',
        ...action('interaction.action.talk'),id,context:{owner:'recipe-discovery',target:id},
        space:{aim:{x,y:y+1.2,z},base:{x,y,z},reach:1.65,allowance:.5,radius:.3}}]
    },begin(_,offer){
      const q=visit,who=person
      if(!q||!who||q.id!==offer.id||!valid(q,who))return false
      const id=q.id,encounter=key(hello,r.serial(hello)+1),live=()=>valid(q,who)
      function reply(kind:'warm'|'opening'){
        const serial=r.serial(hello)+1,fact=key(hello,serial)
        return rel.apply(hello,serial,{[id]:r.get(id)!.revision},[{kind,actor,subject:id,minute:r.minute(),encounter,fact,receipt:fact}]).status==='committed'
      }
      face(who,q)
      if(!live()||!reply('opening'))return false
      queueMicrotask(()=>{
        if(!live())return
        const choices=[choice(label('recipe-discovery.meeting.thanks'),()=>{
          if(live())reply('warm')
          city.close()
        })]
        talk({teacher:id,encounter,live,consent:()=>free(q),free:()=>free(q)},who,choices,live)
        choices.push(choice(label('recipe-discovery.talk.goodbye'),()=>city.close()))
        city.show(r.get(id)!.name,label('recipe-discovery.meeting.kit'),choices)
      })
      return true
    }
  }))
  return {directory,update}
}
