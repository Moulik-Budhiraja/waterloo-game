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
import type {Relationships} from '../relationships/index.ts'
import type {PhoneNetwork} from '../phone-network-and-numbers/thing.ts'
import type {GameClock} from '../game-clock/index.ts'
import {links} from '../game-clock/live.ts'
import {accepts,id,messaging,pair,type Command} from './index.ts'

type Button=[string,()=>void,boolean?]
const waits=new WeakMap<object,{promise:Promise<void>,started:()=>void}>()
const a='player',producer='handset'
export default {
  id:'messaging-backend',version:1,scope:'world',requires:['phone-network-and-numbers','relationships','resident-model','save-state','game-clock','reputation-and-gossip'],accepts,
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
    const news=ctx.get<{news:News}>('reputation-and-gossip').news
    let gossip:ReturnType<typeof bindNews>|undefined
    const s=messaging(clock,r,social,phone,{collection,authorised,current:live.current,answer:live.answer,held:a=>!!gossip?.busy(a)},accepts(ctx.saved)?ctx.saved:undefined,ctx.checkpoint,locked)
    ctx.onCleanup(s.stop)
    const sources=live.bind(s)
    ctx.onCleanup(sources.stop)
    gossip=bindNews(news,phone,s.occupied)
    ctx.onCleanup(gossip.off)
    const trace:unknown[]=[]
    let foreground:HTMLElement|undefined,refresh:(()=>void)|undefined,dirty=false
    ctx.onCleanup(s.subscribe(a,n=>{
      if(link.qa)trace.push(n)
      dirty=true
    }))
    function show(title:Line,text:Line,buttons:Button[],redraw?:()=>void){
      if(!active()){city.close();return}
      city.show(title,text,buttons)
      foreground=panel.querySelector('p')??undefined
      refresh=redraw;dirty=false
    }
    function open(){
      if(!active()){city.notify(words('messaging-backend.notice.conversations-unavailable'));return}
      const rows=new Map<string,Reference>()
      const contact=(name:string)=>ref('messaging-backend.message.body',{body:literal(name)})
      for(const l of s.threads(a))rows.set(l.peer,l.unread?
        ref('messaging-backend.contacts.new',{name:literal(l.name),count:l.unread}):contact(l.name))
      for(const g of s.groups(a))if(g.joined&&!rows.has(g.key))rows.set(g.key,contact(g.name))
      for(const p of phone.contacts(a))if(!rows.has(p.id))
        rows.set(p.id,p.name?contact(p.name):words('messaging-backend.contacts.unnamed'))
      const buttons:Button[]=[...rows].map(([to,name])=>option(name,()=>thread(to)))
      for(const g of s.groups(a))if(!g.joined)buttons.push(option(contact('Join '+g.name),()=>{
        if(act(g.key,'join',{})?.status==='committed')thread(g.key)
        else open()
      }))
      buttons.push(option(words('phone.home.back'),()=>devices.inbox()))
      show(words('messaging-backend.page.conversations'),rows.size?words('messaging-backend.dialogue.choose-a-contact'):words('messaging-backend.dialogue.trade-numbers-to-start-a-conversation'),buttons,open)
    }
    function act(to:string,op:Parameters<typeof s.command>[0]|'join'|'leave',fields:Partial<Command>){
      if(!active()||!city.open||!foreground?.isConnected)return
      const serial=s.serial(producer)+1
      const c={actor:a,to,producer,event:producer+serial,serial,expected:s.revision(),instant:clock.now().instant,...fields}
      return op==='join'||op==='leave'?s[op](c):s.command(op,c)
    }
    function compose(to:string,parent?:number){
      const input=document.createElement('textarea')
      bindLines(input,words('city.dialog.message'),'aria-label')
      input.value=s.draftText(a,to)??''
      input.oninput=()=>{if(input.isConnected)act(to,'draft',{body:input.value})}
      show(words('messaging-backend.page.write-a-message'),'',[option(words('city.dialog.send'),()=>{
        if(!input.value.trim())return
        const result=act(to,parent?'respond':'send',{body:input.value,intent:parent?'answer':'note',...(parent?{parent}:{})})
        if(result?.status==='committed')thread(to)
        else city.notify(words('messaging-backend.notice.could-not-send-this-message'))
      }),option(words('phone.home.back'),()=>thread(to))])
      foreground?.append(input);input.focus()
    }
    function thread(to:string,before:number|null=null){
      if(!active()){city.close();return}
      const group=s.groups(a).find(g=>g.key===to&&g.joined)
      const entry=group?undefined:phone.contact(a,to),name=group?.name??entry?.name??r.known(a,to)?.name
      const contact=()=>literal(name??copy('messaging-backend.contacts.former'))
      const lines=s.history(a,group?to:pair(a,to),before)
      const buttons:Button[]=[]
      const send=(intent:'location'|'collection')=>{act(to,'send',{intent});thread(to)}
      if(entry||group?.post){
        if(collection(to,a,clock.now().instant))buttons.push(option(words('messaging-backend.choice.where-should-i-pick-up-the-books'),()=>send('collection')))
        const q=[...lines].reverse().find(l=>s.choices(a,l.id).length)
        if(q){
          const reply=(intent:'decline'|'clarify')=>{act(to,'respond',{intent,parent:q.id});thread(to)}
          buttons.push(option(words('messaging-backend.choice.answer'),()=>compose(to,q.id)),option(words('messaging-backend.choice.decline'),()=>reply('decline')),option(words('messaging-backend.choice.ask-for-details'),()=>reply('clarify')))
        }
        if(entry)buttons.push(option(words('messaging-backend.choice.where-are-you'),()=>send('location')))
        buttons.push(option(words('city.dialog.text'),()=>compose(to)))
      }
      for(const l of lines)if(l.status==='queued')buttons.push(option(ref('messaging-backend.thread.cancel',{body:literal(l.body)}),()=>{act(to,'cancel',{message:l.id});thread(to)}))
      if(lines.length===50)buttons.push(option(words('messaging-backend.choice.older'),()=>thread(to,lines[0].id)))
      if(before)buttons.push(option(words('messaging-backend.choice.newest'),()=>thread(to)))
      if(group)buttons.push(option(ref('messaging-backend.message.body',{body:literal('Leave '+group.name)}),()=>{
        act(to,'leave',{});open()
      }))
      buttons.push(option(words('phone.home.back'),open))
      const text=lines.map(l=>{
        const m=clock.at(l.created).minuteOfDay
        const body=literal(l.current===false?l.body+' (No longer current)':l.body)
        return l.from===a?ref('messaging-backend.thread.outgoing',{time:m,body,status:l.status}):
          ()=>ref('messaging-backend.thread.received',{time:m,name:group?literal(l.author):contact(),body})
      })
      show(name??words('messaging-backend.contacts.former'),lines.length?'':words('messaging-backend.dialogue.no-texts-yet'),buttons,()=>thread(to,before))
      const body=foreground
      if(!body?.isConnected||!lines.length)return
      const viewport=body.closest<HTMLElement>('.ui-pages')??panel
      const spans=text.map((value,i)=>{
        const span=document.createElement('span')
        bindLines(span,value)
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
        if(!active()||!city.open||!body?.isConnected||document.visibilityState!=='visible')return
        const bounds=viewport.getBoundingClientRect()
        for(const [i,l] of lines.entries()){
          if(l.from===a||l.read!==undefined)continue
          const rect=spans[i].getBoundingClientRect()
          if(rect.bottom>bounds.top&&rect.top<bounds.bottom&&act(to,'read',{message:l.id})?.status==='committed')l.read=clock.now().instant
        }
      }
      if(viewport!==panel)viewport.onscroll=expose
      if(spans.at(-1)!.getBoundingClientRect().bottom>viewport.getBoundingClientRect().bottom)
        viewport.scrollTop=viewport.scrollHeight
      expose()
      dirty=false
    }
    let release=()=>{}
    const qa=link.qa&&['localhost','127.0.0.1'].includes(location.hostname)?{
      Perception,newsNetwork,bindNews,liveSources,compose:composeWords,admitWords,purposes,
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
    const app={open,unread:()=>active()?s.unread(a):0,qa}
    devices.conversations=app
    ctx.onCleanup(()=>{
      if(devices.conversations===app)devices.conversations=undefined
      if(foreground?.isConnected&&city.open)city.close()
    })
    return {service:s,save:s.save,teardown:s.stop,update(){
      sources.update()
      s.update()
      if(!foreground?.isConnected||!city.open)return
      if(!active())city.close()
      else if(dirty)refresh?.()
    }}
  }
} satisfies Thing
