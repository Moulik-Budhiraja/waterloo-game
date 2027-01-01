import {travel} from './travel.ts'
import {conversationView,invitationExpiry,inviteAction,planAction,threadView,visit,type ListPosition,type ReadingPosition} from './thread-view.ts'
import {arrived,type Point,type Terms,type Decision} from './plans.ts'
import {liveSources} from './live.ts'
import {bindNews,type News} from './gossip.ts'
import {admitWords,compose as composeWords,purposes} from './voice.ts'
import {Perception} from '../perception/index.ts'
import {network as newsNetwork} from '../reputation-and-gossip/news.ts'
import {copy} from '../localized-text-system/screen.ts'
import {literal,ref,type Reference} from '../localized-text-system/index.ts'
import {bindLines,type Line,label as words,choice as option} from '../localized-text-system/city.ts'
import type {Thing} from '../feature-modules/index.ts'
import type {SaveState} from '../save-state/service.ts'
import type {Residents} from '../resident-model/index.ts'
import type {Personalities} from '../personality-traits/index.ts'
import type {Moods} from '../moods-and-emotions/index.ts'
import type {Relationships} from '../relationships/index.ts'
import type {PhoneNetwork} from '../phone-network-and-numbers/thing.ts'
import type {GameClock} from '../game-clock/index.ts'
import {links} from '../game-clock/live.ts'
import {accepts,id,messaging,pair,type Command} from './index.ts'

type Button=[string,()=>void,boolean?]
const waits=new WeakMap<object,{promise:Promise<void>,started:()=>void}>()
const a='player',producer='handset'
export default {
  id:'messaging-backend',version:1,scope:'world',requires:['phone-network-and-numbers','relationships','resident-model','save-state','game-clock','reputation-and-gossip','navigation','personality-traits','moods-and-emotions'],accepts,
  async setup(ctx){
    const {city,signal}=ctx,{devices,panel}=city
    const delay=waits.get(city)
    if(delay){
      waits.delete(city);delay.started()
      await delay.promise
      signal.throwIfAborted()
    }
    const clock=ctx.get<GameClock>('game-clock'),r=ctx.get<Residents>('resident-model'),phone=ctx.get<PhoneNetwork>('phone-network-and-numbers')
    const social=ctx.get<Relationships>('relationships'),store=ctx.get<SaveState>('save-state')
    const link=links.get(city)!
    let status=store.snapshot(id).status
    ctx.onCleanup(store.watch(id,s=>{status=s.status}))
    const locked=()=>['corrupt','newer','unsupported','migration-failed'].includes(status)
    const authorised=(actor:string)=>actor!==a||!devices.a.revoked&&!devices.a.left&&!city.state.data.custody&&city.state.property?.online('phone')!==false
    const active=()=>!signal.aborted&&!locked()&&authorised(a)&&devices.client==='Phone'&&!!phone.status()?.charge
    function collection(actor:string,to:string,instant:number){
      const h=link.homes.s
      if(actor==='p0003'&&to===a&&h.phase==='agreed'&&h.inventory.books===actor&&instant<clock.boundary(new Date(h.date*86400000).toISOString().slice(0,10),1027))return '308 Lester Street'
    }
    const live=liveSources(city,link.homes.s,r,phone,clock)
    // A position is evidence only while the actor is bound to this body.
    // Off-screen itineraries and remote arrivals require an owner receipt.
    function position(actor:string,s:Terms,instant:number,standing?:{x:number,y:number,z:number}){
      const t=s.point
      const record=actor!==a&&r.fact(actor,'daily-routine-planner','arrival/'+t.key) as {start:number,end:number,receipt:string}|undefined
      if(record&&record.start<=instant&&instant<record.end&&record.receipt)
        return {point:t,connected:true,receipt:record.receipt}
      if('offsite' in t)return
      const person=link.homes.actors.find(body=>r.forBody(body)===actor)
      const nearby=ctx.people.selected.find(row=>r.resolve('city',row.id)===actor)
      const pos=actor===a?ctx.player:person?.group.visible?person.group.position:nearby??standing
      if(!pos)return
      const room=person||standing?undefined:ctx.rooms.active
      const {x,y,z}=pos,point:Point={x,y,z,key:room?'room/'+room.l.b.id:'outside',level:room?.level??0}
      return {point,connected:Math.hypot(x-t.x,z-t.z)<=3&&city.life.visible(point,ctx.physics,t.x,t.y,t.z)}
    }
    function meeting(){
      if(!ctx.player.grounded||city.drive.car||ctx.physics.riding)return
      const {x,y,z}=ctx.player,room=ctx.rooms.active
      const point:Point={x,y,z,key:room?'room/'+room.l.b.id:'outside',level:room?.level??0}
      const place=room?(room.l.b.ref||'This building')+', level '+room.level:
        Math.hypot(x-461.62,z+688.55)<6?'308 Lester Street':'our meeting point here'
      return visit(point,place,clock.now().instant)
    }
    const news=ctx.get<{news:News}>('reputation-and-gossip').news
    let gossip:ReturnType<typeof bindNews>|undefined
    // Half is a middling person in the exam period, and more than an ordinary day.
    const feelings=ctx.get<Moods>('moods-and-emotions'),stress=(a:string,instant?:number)=>feelings.readMood(a,instant).stressed>=.5
    const s=messaging(clock,r,social,phone,{collection,stress,...travel(ctx,r,position),authorised,interest:ctx.get<Personalities>('personality-traits').interest,current:live.current,answer:live.answer,held:a=>!!gossip?.busy(a)},accepts(ctx.saved)?ctx.saved:undefined,ctx.checkpoint,locked)
    ctx.onCleanup(s.stop)
    const sources=live.bind(s)
    ctx.onCleanup(sources.stop)
    gossip=bindNews(news,phone,s.occupied)
    ctx.onCleanup(gossip.off)
    const trace:unknown[]=[]
    let foreground:HTMLElement|undefined,refresh:(()=>void)|undefined,dirty=false
    let exposing:number|undefined,stopWatching:(()=>void)|undefined
    let expired:ReturnType<typeof invitationExpiry>
    ctx.onCleanup(phone.subscribe(a,(e:{type:string})=>{
      if(e.type==='contactsChanged')dirty=true
    }))
    ctx.onCleanup(s.subscribe(a,n=>{
      if(link.qa)trace.push(n)
      if(exposing!==undefined&&n.type==='read'&&n.message===exposing)return
      dirty=true
    }))
    function show(title:Line,text:Line,buttons:Button[]){
      stopWatching?.()
      if(!active()){city.close();return}
      city.show(title,text,buttons)
      foreground=panel.querySelector('p')??undefined
      refresh=undefined;expired=undefined;dirty=false
    }
    function canRefresh(){
      // show() focuses the phone. Defer while another surface owns focus.
      const focused=document.activeElement
      return !focused||focused===document.body||panel.contains(focused)
    }
    function open(){list()}
    function list(position?:ListPosition){
      if(!active()){city.notify(words('messaging-backend.notice.conversations-unavailable'));return}
      if(s.openApp(a))return
      const rows=new Map<string,Reference>()
      const contact=(name:string)=>ref('messaging-backend.message.body',{body:literal(name)})
      const listRows=s.conversationList(a)
      for(const l of listRows.rows)rows.set(l.peer,l.unread?
        ref('messaging-backend.contacts.new',{name:literal(l.name),count:l.unread}):contact(l.name))
      for(const g of s.groups(a))if(g.joined&&!rows.has(g.key))rows.set(g.key,contact(g.name))
      for(const p of phone.contacts(a))if(!rows.has(p.id))
        rows.set(p.id,p.name?contact(listRows.direct.get(p.id)??p.name):words('messaging-backend.contacts.unnamed'))
      const buttons:Button[]=[],keys:string[]=[]
      function add(key:string,button:Button){keys.push(key);buttons.push(button)}
      for(const [to,name] of rows)add('thread/'+to,option(name,()=>thread(to)))
      for(const g of s.groups(a))if(!g.joined)add('join/'+g.key,option(ref('messaging-backend.choice.join',{name:literal(g.name)}),()=>{
        if(act(g.key,'join',{})?.status==='committed')thread(g.key)
        else open()
      }))
      add('back',option(words('phone.home.back'),()=>devices.inbox()))
      show(words('messaging-backend.page.conversations'),rows.size?words('messaging-backend.dialogue.choose-a-contact'):words('messaging-backend.dialogue.trade-numbers-to-start-a-conversation'),buttons)
      if(!foreground?.isConnected)return
      const view=conversationView(panel,foreground.closest<HTMLElement>('.ui-pages')??panel,keys)
      if(position)view.restore(position)
      refresh=()=>{if(canRefresh())list(view.capture())}
    }
    function act(to:string,op:Parameters<typeof s.command>[0]|'join'|'leave',fields:Partial<Command>){
      if(!active()||!city.open||!foreground?.isConnected)return
      if(op==='draft')return s.editDraft({actor:a,to,parent:fields.parent,body:fields.body??'',expected:s.revision(),instant:clock.now().instant})
      const serial=s.serial(producer)+1
      const c={actor:a,to,producer,event:producer+serial,serial,expected:s.revision(),instant:clock.now().instant,...fields}
      return op==='join'||op==='leave'?s[op](c):s.command(op,c)
    }
    function compose(to:string,before:number|null,parent?:number){
      const input=document.createElement('textarea')
      bindLines(input,words('city.dialog.message'),'aria-label')
      input.value=s.draftText(a,to,parent)??''
      const notice=document.createElement('span')
      notice.setAttribute('role','status')
      notice.hidden=true
      input.oninput=()=>{
        notice.hidden=true
        if(input.isConnected)act(to,'draft',{body:input.value,parent})
      }
      show(words('messaging-backend.page.write-a-message'),'',[option(words('city.dialog.send'),()=>{
        if(!input.value.trim())return
        const result=act(to,parent?'respond':'send',{body:input.value,intent:parent?'answer':'note',...(parent?{parent}:{})})
        if(result?.status==='committed')thread(to)
        else{
          notice.hidden=false
          bindLines(notice,words('messaging-backend.notice.could-not-send-this-message'))
          notice.scrollIntoView({block:'nearest'})
        }
      }),option(words('phone.home.back'),()=>thread(to,before))])
      if(phone.contact(a,to)){
        const recipient=document.createElement('span')
        foreground?.append(recipient)
        // Refresh only the recipient, not the editor, selection or draft.
        refresh=()=>{
          dirty=false
          const name=s.directLabel(a,to)
          recipient.style.display=name?'block':'none'
          bindLines(recipient,ref('messaging-backend.message.body',{body:literal(name??'')}))
        }
        refresh()
      }
      foreground?.append(input,notice);input.focus()
    }
    function thread(to:string,before:number|null=null,position?:ReadingPosition){
      if(!active()){city.close();return}
      const group=s.groups(a).find(g=>g.key===to&&g.joined)
      const entry=group?undefined:phone.contact(a,to),name=group?.name??entry?.name??r.known(a,to)?.name
      const contact=()=>literal(name??copy('messaging-backend.contacts.former'))
      const conversationKey=group?to:pair(a,to)
      const lines=s.history(a,conversationKey,before)
      const buttons:Button[]=[],keys:string[]=[]
      function add(key:string,button:Button){keys.push(key);buttons.push(button)}
      const send=(intent:'preference'|'location'|'collection')=>{act(to,'send',{intent});thread(to)}
      if(entry||group?.post){
        if(collection(to,a,clock.now().instant))add('collection',option(words('messaging-backend.choice.where-should-i-pick-up-the-books'),()=>send('collection')))
        const q=[...lines].reverse().find(l=>s.choices(a,l.id).length)
        const finishPlan=(committed:boolean)=>{
          if(!committed)city.notify(words('messaging-backend.notice.could-not-send-this-message'))
          thread(to)
        }
        const submitPlan=(op:'send',command:Partial<Command>)=>finishPlan(act(to,op,command)?.status==='committed')
        const planButton=(label:Reference,fields:Partial<Command>,click=()=>submitPlan('send',fields))=>add(
          JSON.stringify(['plan',fields.plan,fields.guest,fields.decision]),option(label,click))
        if(q){
          let notice:HTMLElement|undefined
          const reveal=(reason:'unread'|'failed')=>{
            const span=spans[lines.indexOf(q)]
            if(!notice){
              notice=document.createElement('span')
              notice.setAttribute('role','status')
              span.after('\n',notice)
            }
            if(reason==='unread')bindLines(notice,words('messaging-backend.notice.read-before-reply'))
            else bindLines(notice,words('messaging-backend.notice.could-not-send-this-message'))
            span.scrollIntoView({block:'center'})
            expose()
          }
          const reply=(label:Reference,fields:Pick<Command,'intent'|'decision'>)=>add((fields.decision??fields.intent)+'/'+q.id,option(label,
            planAction({...fields,parent:q.id},q,reveal,(op,command)=>{
              if(fields.intent==='answer')return compose(to,before,q.id)
              if(act(to,op,command)?.status==='committed')thread(to)
              else reveal('failed')
            })))
          if(q.plan){
            reply(words(q.plan.conflict?'messaging-backend.choice.accept-conflict':'messaging-backend.choice.accept'),{decision:'accept'})
            if(s.choices(a,q.id).includes('counter'))reply(words('messaging-backend.choice.counter'),{decision:'counter'})
            reply(words('messaging-backend.choice.decline'),{decision:'decline'})
          }else{
            reply(words('messaging-backend.choice.answer'),{intent:'answer'})
            reply(words('messaging-backend.choice.decline'),{intent:'decline'})
          }
          reply(words('messaging-backend.choice.ask-for-details'),{intent:'clarify'})
        }
        for(const l of lines){
          const p=l.plan
          if(!p||p.terms.kind!=='social'||clock.now().instant>=p.terms.cutoff)continue
          for(const v of p.seats)if(v.status==='booked'){
            const member=group&&r.known(a,p.host===a?v.guest:p.host)?.name
            const sendChange=(decision:Exclude<Decision,'accept'|'decline'|'counter'>)=>{
              const label=!group?ref('messaging-backend.choice.plan',{decision}):
                member===undefined?ref('messaging-backend.choice.plan-unknown',{decision}):
                ref('messaging-backend.choice.plan-member',{decision,name:literal(member)})
              planButton(label,{plan:p.id,guest:v.guest,decision})
            }
            if(v.ask)sendChange('ask')
            if(p.terms.alternatives.length&&!s.hasPendingChange(a,p.id,v.guest))sendChange('change')
            sendChange('delay')
            if(v.cancelBy&&v.cancelBy!==a)sendChange('agreeCancel')
            else if(!v.cancelBy)sendChange('cancel')
            sendChange('withdraw')
          }
        }
        if(group?.kind==='match')add('preference',option(words('messaging-backend.choice.favourites'),()=>send('preference')))
        if(entry)add('location',option(words('messaging-backend.choice.where-are-you'),()=>send('location')))
        add('text',option(words('city.dialog.text'),()=>compose(to,before)))
        if(group?.kind!=='match'&&!s.hasActivePlan(a,conversationKey)){
          const invite=inviteAction(meeting,submitPlan,()=>finishPlan(false))
          if(invite)planButton(words(group?'messaging-backend.choice.invite-group':'messaging-backend.choice.invite'),{},invite)
        }
      }
      for(const l of lines)if(l.status==='queued')add('cancel/'+l.id,option(ref('messaging-backend.thread.cancel',{body:literal(l.body)}),()=>{act(to,'cancel',{message:l.id});thread(to)}))
      if(lines.length===50&&s.hasOlder(a,conversationKey,lines[0].id))add('older',option(words('messaging-backend.choice.older'),()=>thread(to,lines[0].id)))
      if(before)add('newest',option(words('messaging-backend.choice.newest'),()=>thread(to)))
      if(group)add('leave',option(ref('messaging-backend.choice.leave',{name:literal(group.name)}),()=>{
        if(group.kind==='match')s.unmatch(a,to)
        else act(to,'leave',{})
        open()
      }))
      add('back',option(words('phone.home.back'),open))
      const text=lines.map(l=>{
        const time=clock.at(l.created).minuteOfDay,p=l.plan,body=literal(l.body)
        if(l.from===a&&!p&&l.current!==false)return ref('messaging-backend.thread.outgoing',{time,body,status:l.status})
        // Only the message and names are verbatim. Repaint the plan and
        // delivery details in place when the player changes language.
        const parts:Line[]=[l.from===a?ref('messaging-backend.thread.player',{time,body}):
          ()=>ref('messaging-backend.thread.received',{time,name:group?literal(l.author):contact(),body})]
        if(p){
          for(const [i,v] of p.seats.entries()){
            parts.push(words(i?'messaging-backend.thread.next':'messaging-backend.thread.first'))
            if(group&&a===p.host){
              const guest=r.known(a,v.guest)?.name
              parts.push(guest===undefined?words('messaging-backend.thread.guest'):ref('messaging-backend.thread.member',{name:literal(guest)}))
            }
            parts.push(ref('messaging-backend.thread.seat',{status:v.status}))
          }
          if(!p.seats.length)parts.push(l.current===false||clock.now().instant>=p.terms.deadline?words('messaging-backend.thread.closed'):
            ref('messaging-backend.thread.deadline',{places:p.terms.capacity,time:clock.at(p.terms.deadline).minuteOfDay}))
        }else if(l.current===false)parts.push(words('messaging-backend.thread.stale'))
        if(l.from===a)parts.push(ref('messaging-backend.thread.delivery',{status:l.status}))
        return parts
      })
      show(s.directLabel(a,to)??name??words('messaging-backend.contacts.former'),lines.length?'':words('messaging-backend.dialogue.no-texts-yet'),buttons)
      const body=foreground
      if(!body?.isConnected)return
      const viewport=body.closest<HTMLElement>('.ui-pages')??panel
      const spans=text.map((value,i)=>{
        const span=document.createElement('span')
        bindLines(span,value,undefined,'')
        if(i)body.append('\n')
        body.append(span)
        return span
      })
      if(lines.some(l=>l.typing)){
        const typing=document.createElement('span')
        bindLines(typing,()=>ref('messaging-backend.thread.typing',{name:contact()}))
        body.append('\n',typing)
      }
      function expose(){
        if(foreground!==body||!active()||!city.open||!body?.isConnected||document.visibilityState!=='visible')return
        const bounds=viewport.getBoundingClientRect()
        for(const [i,l] of lines.entries()){
          if(l.from===a||l.read!==undefined)continue
          const rect=spans[i].getBoundingClientRect()
          if(rect.bottom>bounds.top&&rect.top<bounds.bottom){
            exposing=l.id
            try{
              if(act(to,'read',{message:l.id})?.status==='committed')l.read=clock.now().instant
            }finally{exposing=undefined}
          }
        }
      }
      const view=threadView(panel,viewport,keys,lines,spans)
      expired=invitationExpiry(lines,clock.now().instant)
      refresh=()=>{if(canRefresh())thread(to,before,view.capture())}
      if(position)view.restore(position)
      else if(spans.length&&spans.at(-1)!.getBoundingClientRect().bottom>viewport.getBoundingClientRect().bottom)
        viewport.scrollTop=viewport.scrollHeight
      if(!lines.length)return
      if(viewport!==panel)viewport.onscroll=expose
      const observer=new ResizeObserver(()=>{
        if(foreground!==body)return
        if(!body.isConnected||!city.open)stopWatching?.()
        else expose()
      })
      stopWatching=()=>{
        observer.disconnect()
        if(viewport.onscroll===expose)viewport.onscroll=null
        stopWatching=undefined
      }
      observer.observe(viewport)
      expose()
    }
    let release=()=>{}
    const qa=link.qa&&['localhost','127.0.0.1'].includes(location.hostname)?{
      arrival:arrived,itinerary:s.plan,owner:s.attach,scale:s.unread,
      withoutApp<T>(render:()=>T){
        const saved=devices.conversations
        devices.conversations=undefined
        try{return render()}finally{devices.conversations=saved}
      },
      access:{stress},Perception,newsNetwork,bindNews,liveSources,compose:composeWords,admitWords,purposes,
      reset:messaging,seed:messaging,roster:s.roster,facts:s.topic,availability:s.refresh,command:s.command,service:s,snapshot:s.save,trace:()=>structuredClone(trace),
      advanceTo:(t:number)=>clock.step((t-clock.now().instant)/1000),now:()=>clock.now().instant,status:()=>status,
      fault(kind:string){
        if(kind==='setup'){
          let started!:()=>void
          const result=new Promise<void>(done=>{started=done})
          waits.set(city,{promise:new Promise<void>(done=>{release=done}),started})
          return result
        }
        const write=Storage.prototype.setItem
        Storage.prototype.setItem=function(k,v){
          if(k==='waterloo.thing.1.'+id){Storage.prototype.setItem=write;throw Error('Denied message write')}
          write.call(this,k,v)
        }
      },release:()=>release()
    }:undefined
    const app={open,thread,meeting,unread:()=>active()?s.unread(a):0,qa}
    devices.conversations=app
    ctx.onCleanup(()=>{
      stopWatching?.()
      if(devices.conversations===app)devices.conversations=undefined
      if(foreground?.isConnected&&city.open)city.close()
    })
    return {service:s,save:s.save,teardown:s.stop,update(){
      sources.update()
      s.update()
      if(!foreground?.isConnected||!city.open){stopWatching?.();return}
      if(!active()){stopWatching?.();city.close()}
      else{
        if(expired?.(clock.now().instant))dirty=true
        if(dirty)refresh?.()
      }
    }}
  }
} satisfies Thing
