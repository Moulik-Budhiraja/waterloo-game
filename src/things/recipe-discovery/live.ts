import {meetings} from './meetings.ts'
import {volunteers} from './volunteers.ts'
import type {InteractionArbitration} from '../interaction-arbitration/index.ts'
import type {AudioService,Handle} from '../audio-system/index.ts'
import {click} from '../electronics-bench/index.ts'
import {key} from '../inventory-and-ownership/index.ts'
import type {Context} from '../feature-modules/index.ts'
import type {Crafting} from '../crafting-system/index.ts'
import type {Residents} from '../resident-model/index.ts'
import type {relationships} from '../relationships/index.ts'
import type {PlayerActivity} from '../player-activity-state/index.ts'
import type {Person} from '../../people.ts'
import type {Resident} from '../../crowd.ts'
import {clear} from '../interaction-arbitration/geometry.ts'
import {original,choice,type Choice} from '../localized-text-system/city.ts'
import {accepts,visible,type createDiscovery,type Perception} from './index.ts'
import {within,type Meeting,type Hosts} from './lessons.ts'
import {lamp,rover,teams,catalogue,joints,article,instructions,publicDesign,title} from './projects.ts'
import {projectsPhone} from './phone.ts'
import {presenter} from './presenter.ts'
import {words as t} from './menu.ts'

const owner='recipe-discovery',player='player'
export function liveLessons(ctx:Context,c:Crafting,r:Residents,activity:PlayerActivity){
  const {city,people,player:p}=ctx,art=presenter(ctx,c)
  const audio=ctx.get<AudioService>('audio-system')
  let probe:Handle|undefined
  ctx.onCleanup(()=>probe?.dispose())
  const rel=ctx.get<ReturnType<typeof relationships>>('relationships')
  const roles=volunteers(r,accepts(ctx.saved)?ctx.saved.roles:undefined)
  const robotics=new Set(roles.robotics),tutor=roles.electronics
  const speakers=new WeakMap<Meeting,{person:Person,id?:number}>()
  let runtime:ReturnType<typeof createDiscovery>,target:ReturnType<typeof art.present>,seen:Perception|undefined
  let source:ReturnType<typeof runtime.service.register>,active=false
  const fixture={id:'',member:false,consent:true,free:true,door:false,hidden:false,gap:0,seat:true,late:false,copy:true,page:true}
  const trace:unknown[]=[]
  ctx.onCleanup(activity.register(owner,{work:2,interact:0,use:0}))
  let loan:{id:string,valid:()=>boolean,open:()=>void,close:()=>void}|undefined
  function returnBook(){
    const old=loan
    if(!old)return
    loan=undefined
    old.close()
    if(activity.read().hands?.owner===owner)activity.sync(owner,{hands:null})
  }
  function hands(){
    if(loan?.valid())return {owner,id:loan.id,kind:'reading' as const,hands:2 as const}
  }
  city.referenceHands=hands
  ctx.onCleanup(()=>{if(city.referenceHands===hands)city.referenceHands=undefined;returnBook()})
  ctx.onCleanup(ctx.get<InteractionArbitration>('interaction-arbitration').register({
    id:owner,
    query(view){
      if(!loan||view.item!==loan.id||!loan.valid())return []
      return [{id:loan.id,generation:1,verb:'read',revision:1,slot:'primary',intent:'use',kind:'use',item:view.item,
        self:view.item,priority:160,label:t('Read manual','Lire le manuel'),context:{owner,target:loan.id}}]
    },
    begin(_handle,offer){
      const current=loan
      if(!current||current.id!==offer.id||!current.valid())return false
      queueMicrotask(()=>{if(current===loan&&current.valid())current.open()})
      return true
    }
  }))
  let club:ReturnType<typeof meetings>|undefined
  function checkLoan(){
    club?.update()
    if(loan&&(!loan.valid()||activity.read().hands?.id!==loan.id))returnBook()
  }
  const hosts:Hosts={roles,residents:r,relations:rel,
    assigned:(id,role,product)=>id===fixture.id?product===lamp||fixture.member&&product===rover:
      roles.groups[role]?.includes(id)??false,
    tutor:id=>id===fixture.id||id===tutor,
    member:id=>id===fixture.id?fixture.member:robotics.has(id),
    present(stage){
      const track=art.present(stage,stage.meeting&&speakers.get(stage.meeting)?.person)
      if(!track){void art.load();return}
      target=track
      return {pose:track.pose,visible(){
        const v=track.observation()
        if(!v||!visible(v,1)||fixture.hidden||fixture.door)return false
        if(!stage.meeting&&runtime.service.read(player,stage.product)==='hidden'){
          seen=v
          try{source.sight(player,stage.product)}finally{seen=undefined}
        }
        return true
      },gap:()=>Math.max(track.gap(),fixture.gap),close(){track.close();if(target===track)target=undefined}}
    },
    hold(stage){
      const target=stage.station??stage.meeting!.teacher
      const token=activity.begin('work',{owner,target,hands:2,subtype:'study',movement:'cancel-on-move'})
      if(!token)return
      active=true
      const id=stage.meeting&&speakers.get(stage.meeting)?.id
      if(id!==undefined)people.hold=id
      const x=p.x,y=p.y,z=p.z
      return {valid(){
        const a=activity.read()
        return !ctx.signal.aborted&&a.action?.token===token&&!a.focus&&!a.status.down&&a.restraint==='free'&&a.body==='idle'&&
          Math.hypot(x-p.x,z-p.z,y-p.y)<.01&&(id===undefined||people.hold===id)
      },commit:effect=>!!activity.commit(token,{effect}),recover:()=>activity.recover(token),
      release(done){
        active=false
        if(id!==undefined&&people.hold===id)people.hold=undefined
        if(done)activity.finish(token);else activity.cancel(token,'interrupted')
      }}
    },
    notify(e,stage){
      if(qa)trace.push({...e,detail:target?.measure()})
      if(e.type==='contact'&&stage.station){
        const point=c.station(stage.station)?.point
        if(point)try{
          probe??=audio.register(owner,'probe',{asset:{instrument:click},point,gain:.09,r:2,R:32,send:1,priority:0})
          probe.move(point);probe.start({})
        }catch{ /* A missing audio device cannot invalidate a physical contact. */ }
      }
      if(e.type==='peak'&&stage.meeting)city.notify(original(instructions(c.result(stage.product)!,t('en','fr')==='fr')[e.beat]))
      if(e.type==='miss'||e.type==='cancel')city.notify(original(t('The demonstration stopped.','Démonstration interrompue.')))
    }}
  const qa=typeof window!=='undefined'&&['localhost','127.0.0.1'].includes(location.hostname)&&new URLSearchParams(location.search).has('qa')
  function attach(d:typeof runtime){
    runtime=d
    source=d.service.register('study-tray',1,[...joints.keys()].map(product=>({id:product,product,observe:()=>seen})))
    ctx.onCleanup(d.service.subscribe({actor:player,type:'learned'},e=>{
      if(active)city.notify(original(t('Learned · ','Modèle appris · ')+c.result(e.product!)!.name))
    }))
    club=meetings(ctx,hosts,roles.groups,talk,(id,subject)=>{
      const example=catalogue(c).find(p=>(teams.get(p.id)??p.routes[0].discipline)===subject)
      return !!example&&d.school!.author(id,example.id)
    })
    projectsPhone(ctx,c,d,club.directory)
    const stop=()=>{returnBook();d.school?.cancel();d.library.cancel()}
    window.addEventListener('blur',stop,{signal:ctx.signal})
    window.addEventListener('pagehide',stop,{signal:ctx.signal})
    document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()},{signal:ctx.signal})
    ctx.onCleanup(rel.subscribe(undefined,()=>{if(active)queueMicrotask(()=>{if(!ctx.signal.aborted)d.school?.advance(0)})}))
    city.makerTopic=topic
    ctx.onCleanup(()=>{if(city.makerTopic===topic)city.makerTopic=undefined})
  }
  function talk(m:Meeting,person:Person,choices:Choice[],valid:()=>boolean,id?:number,borrowed=false){
    const school=runtime.school!
    if(!borrowed&&!school.open(m))return
    speakers.set(m,{person,id})
    void art.load()
    const name=r.get(m.teacher)!.name
    const leave=choice(original(t('Maybe later','Une autre fois')),()=>city.close())
    function question(product?:string){
      if(!valid()){city.close();return}
      const busy=t('I can’t stop now.','Je ne peux pas m’arrêter maintenant.')
      if(!m.free()){city.show(name,[busy,m.next?.()??''],[leave]);return}
      const list=school.disclose(m.encounter),project=product??list[0]
      if(!list.includes(project)){city.show(name,t('Not today.','Pas aujourd’hui.'),[leave]);return}
      const text=project!==lamp&&project!==rover?t('I’m working on a ','Je travaille sur un modèle · ')+c.result(project)!.name+'.':project===rover?t('I’m fitting the scanner to our inspection rover. It needs to pivot freely.',
        'Je monte le capteur sur notre robot d’inspection. Il doit pivoter librement.'):
        t('I’m wiring a bike tail light. The LED strip goes behind the red lens.',
          'Je câble un feu arrière de vélo. La bande DEL se place derrière la lentille rouge.')
      const next=choice(original(t('Could you show me?', 'Tu peux me montrer ?')),()=>{
        if(!valid()){city.close();return}
        city.close()
        const answer=runtime.service.ask(m.encounter,project)
        if(answer.status==='refused')city.notify(original(answer.reason==='busy'?busy:answer.reason==='sight'?
          t('Look at the sample and ask again.','Regardez la pièce et redemandez.'):t('Not today.','Pas aujourd’hui.')))
      })
      const others=list.filter(p=>p!==project).map(p=>choice(original(c.result(p)!.name+' ?'),()=>question(p)))
      city.show(name,[text,m.snag??''],[next,...others,leave])
    }
    choices.push(choice(original(t('What are you making?', 'Tu fabriques quoi ?')),()=>question()))
    const examples=school.examples(m.teacher).map(id=>c.result(id)!).filter(publicDesign)
    if(!examples.length)return
    const can=()=>!ctx.signal.aborted&&m.live()&&m.free()&&m.consent()
    const unavailable=()=>city.notify(original(t('No demonstration available now.','Aucune démonstration disponible.')))
    let booked=false
    function contents(book:boolean){
      if(book&&loan)returnBook()
      runtime.library.cancel()
      if(!can()||!book&&!valid()){unavailable();return}
      const actions=examples.map(p=>choice(original(title(p,t('en','fr')==='fr')),()=>{
        if(!can()||!book&&!valid()||c.result(p.id)!==p){unavailable();return}
        if(!art.ready()){void art.load();unavailable();return}
        if(!book){
          const join=choice(original(t('Join','Participer')),()=>{
            if(!valid()||!can()){unavailable();return}
            city.close()
            const answer=school.attend(m,p.id,{valid:()=>fixture.seat&&!fixture.late,
              reserve:()=>!booked&&(booked=true),release:()=>{booked=false}})
            if(answer.status!=='started')unavailable()
          })
          city.show(title(p,t('en','fr')==='fr'),t('One seat · Starts now · Watch the full demonstration.',
            'Une place · Début immédiat · Suivez toute la démonstration.'),[join,leave])
          return
        }
        const track=hosts.present({meeting:m,product:p.id,book:true})
        if(!track){unavailable();return}
        track.pose(0)
        const text=article(p,t('en','fr')==='fr')
        city.show(title(p,t('en','fr')==='fr'),text,[choice(original(t('Return book','Rendre le livre')),()=>contents(true))],'project-spread')
        const node=city.panel.querySelector('p')
        const session=runtime.library.readSpread({owner:m.teacher,copy:p.routes[0].discipline,actor:player,product:p.id,
          revision:c.requirement(player,key(p.id,p.routes[0].id))!.revision,
          access:()=>can()&&fixture.copy&&runtime.service.read(m.teacher,p.id)==='known'&&city.open&&!!node?.isConnected&&city.panel.contains(node)&&!document.hidden,
          pose:track.pose,foreground:()=>fixture.page&&!!node?.getClientRects().length&&node.textContent?.includes(text.at(-1)!)===true,
          release:track.close})
        if(!session){track.close();unavailable()}
      }))
      city.show(name,book?t('Reference manual · Select a spread','Manuel de référence · Choisissez une page'):
        t('Workshop · One free seat','Atelier · Une place libre'),[...actions,leave])
    }
    function borrow(){
      if(!can()||!fixture.copy||activity.read().hands||!art.ready()){void art.load();unavailable();return}
      const book=hosts.present({meeting:m,product:examples[0].id,book:true})
      if(!book){unavailable();return}
      if(city.open)city.close()
      book.pose(0)
      const room=ctx.rooms.active,x=p.x,y=p.y,z=p.z
      loan={id:key('reference',m.teacher,m.encounter),valid:()=>fixture.copy&&can()&&ctx.rooms.active===room&&
        Math.hypot(p.x-x,p.y-y,p.z-z)<.01&&!activity.read().status.down,
        open:()=>contents(true),close:book.close}
      if(!activity.sync(owner,{hands:hands()})){returnBook();unavailable()}
    }
    if(borrowed){borrow();return}
    choices.push(choice(original(t('Workshop classes','Ateliers')),()=>contents(false)),
      choice(original(t('Read reference manual','Lire le manuel')),borrow))
  }
  let last:{person:Person,encounter:string}|undefined
  function topic(body:Resident,choices:Choice[],valid:()=>boolean,opening:boolean){
    const person=body.actor?.person,id=r.resolve('city',body.id)
    if(!person||!id||r.forBody(person)!==id||!runtime.school!.examples(id).length)return
    if(opening){
      const event=r.socialSource().events.at(-1)
      if(!event||event.producer!=='city')return
      last={person,encounter:key('city',event.sequence)}
    }
    if(last?.person!==person)return
    talk(cityMeeting(ctx,r,body.id,person,id,last.encounter),person,choices,valid,body.id)
  }
  return {hosts,attach,checkLoan,fixture,trace,art,talk,show:(on:boolean)=>target?.show(on),measure:()=>target?.measure()}
}

export function cityMeeting(ctx:Context,r:Residents,n:number,person:Person,id:string,encounter:string):Meeting{
  const {city,people,player:p}=ctx,room=ctx.rooms.active
  function current(){
    const body=people.selected.find(v=>v.id===n)
    return body?.actor?.person===person&&r.forBody(person)===id&&r.resolve('city',n)===id?body:undefined
  }
  function live(){
    const body=current()
    return !!body&&room===ctx.rooms.active&&person.group.visible&&!people.encounters.active.has(n)&&(people.flee.get(n)??0)<=p.elapsed&&
      !city.out&&!city.state.data.custody&&city.near(body)&&within(p.x-body.x,p.y-body.y,p.z-body.z)&&
      clear(ctx.physics,{x:p.x,y:p.y+1.374,z:p.z},{x:body.x,y:body.y+1.374,z:body.z})&&
      !people.selected.some(v=>v!==body&&Math.abs(v.y-p.y)<.5&&blocks(v,body))
  }
  function free(){
    const body=current()
    return !!body&&!r.current(id)?.activity&&!body.evacuating&&!body.seat&&
      !r.get(id)?.assignments.some(a=>a.primary&&a.start<=r.minute()&&(a.end===null||a.end>r.minute()))
  }
  function consent(){
    const body=current()
    return !!body&&!body.evacuating
  }
  function blocks(v:Resident,b:Resident){
    const x=b.x-p.x,z=b.z-p.z,u=((v.x-p.x)*x+(v.z-p.z)*z)/(x*x+z*z)
    return u>0&&u<1&&Math.hypot(p.x+x*u-v.x,p.z+z*u-v.z)<.3
  }
  return {teacher:id,encounter,live,free,consent}
}
