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
  id:'messaging-backend',version:1,scope:'world',requires:['phone-network-and-numbers','relationships','resident-model','save-state','game-clock'],accepts,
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
    const s=messaging(clock,r,social,phone,{collection,authorised},accepts(ctx.saved)?ctx.saved:undefined,ctx.checkpoint,locked)
    ctx.onCleanup(s.stop)
    const trace:unknown[]=[]
    let foreground:HTMLElement|undefined,refresh:(()=>void)|undefined,dirty=false
    ctx.onCleanup(s.subscribe(a,n=>{
      if(link.qa)trace.push(n)
      dirty=true
    }))
    function show(title:string,text:string,buttons:Button[],redraw?:()=>void){
      if(!active()){city.close();return}
      city.show(title,text,buttons)
      foreground=panel.querySelector('p')??undefined
      refresh=redraw;dirty=false
    }
    function open(){
      if(!active()){city.notify('Conversations unavailable');return}
      const rows=new Map<string,string>()
      for(const l of s.threads(a))rows.set(l.peer,l.name+(l.unread?' · '+l.unread+' new':''))
      for(const p of phone.contacts(a))if(!rows.has(p.id))rows.set(p.id,p.name??'Contact')
      const buttons:Button[]=[...rows].map(([to,name])=>[name,()=>thread(to)])
      buttons.push(['Back',()=>devices.inbox()])
      show('Conversations',rows.size?'Choose a contact':'Trade numbers to start a conversation.',buttons,open)
    }
    function act(to:string,op:Parameters<typeof s.command>[0],fields:Partial<Command>){
      if(!active()||!city.open||!foreground?.isConnected)return
      const serial=s.serial(producer)+1
      return s.command(op,{actor:a,to,producer,event:producer+serial,serial,expected:s.revision(),instant:clock.now().instant,...fields})
    }
    function compose(to:string,parent?:number){
      const input=document.createElement('textarea')
      input.setAttribute('aria-label','Message')
      input.value=s.draftText(a,to)??''
      input.oninput=()=>{if(input.isConnected)act(to,'draft',{body:input.value})}
      show('Write a message','',[['Send',()=>{
        if(!input.value.trim())return
        const result=act(to,parent?'respond':'send',{body:input.value,intent:parent?'answer':'note',...(parent?{parent}:{})})
        if(result?.status==='committed')thread(to)
        else city.notify('Could not send this message.')
      }],['Back',()=>thread(to)]])
      foreground?.append(input);input.focus()
    }
    function thread(to:string,before:number|null=null){
      if(!active()){city.close();return}
      const entry=phone.contact(a,to),name=entry?.name??r.known(a,to)?.name??'Former contact'
      const lines=s.history(a,pair(a,to),before)
      const buttons:Button[]=[]
      const send=(intent:'location'|'collection')=>{act(to,'send',{intent});thread(to)}
      if(entry){
        if(collection(to,a,clock.now().instant))buttons.push(['Where should I pick up the books?',()=>send('collection')])
        const q=[...lines].reverse().find(l=>s.choices(a,l.id).length)
        if(q){
          const reply=(intent:'decline'|'clarify')=>{act(to,'respond',{intent,parent:q.id});thread(to)}
          buttons.push(['Answer',()=>compose(to,q.id)],['Decline',()=>reply('decline')],['Ask for details',()=>reply('clarify')])
        }
        buttons.push(['Where are you?',()=>send('location')],['Write a message',()=>compose(to)])
      }
      for(const l of lines)if(l.status==='queued')buttons.push(['Cancel · '+l.body,()=>{act(to,'cancel',{message:l.id});thread(to)}])
      if(lines.length===50)buttons.push(['Older',()=>thread(to,lines[0].id)])
      if(before)buttons.push(['Newest',()=>thread(to)])
      buttons.push(['Back',open])
      const text=lines.map(l=>{
        const m=clock.at(l.created).minuteOfDay
        return Math.floor(m/60)+':'+String(m%60).padStart(2,'0')+' '+(l.from===a?'You':name)+': '+l.body+(l.from===a?' · '+l.status:'')
      })
      show(name,lines.length?'':'No texts yet',buttons,()=>thread(to,before))
      const body=foreground
      if(!body?.isConnected||!lines.length)return
      const viewport=body.closest<HTMLElement>('.ui-pages')??panel
      const spans=text.map((value,i)=>{
        const span=document.createElement('span')
        span.textContent=value
        if(i)body.append('\n')
        body.append(span)
        return span
      })
      if(lines.some(l=>l.typing))body.append('\n'+name+' is typing…')
      function expose(){
        if(!active()||!city.open||!body?.isConnected||document.visibilityState!=='visible')return
        const bounds=viewport.getBoundingClientRect()
        for(const [i,l] of lines.entries()){
          if(l.to!==a||l.read)continue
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
      reset:messaging,seed:messaging,command:s.command,service:s,snapshot:s.save,trace:()=>structuredClone(trace),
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
      s.update()
      if(!foreground?.isConnected||!city.open)return
      if(!active())city.close()
      else if(dirty)refresh?.()
    }}
  }
} satisfies Thing
