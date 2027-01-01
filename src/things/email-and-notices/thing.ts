import {ref} from '../localized-text-system/index.ts'
import {fixed} from '../localized-text-system/screen.ts'
import type {Thing} from '../feature-modules/index.ts'
import type {GameClock} from '../game-clock/index.ts'
import type {SaveState} from '../save-state/service.ts'
import type {PhoneNetwork} from '../phone-network-and-numbers/thing.ts'
import {links} from '../game-clock/live.ts'
import {begin} from './journal.ts'
import {accepts,mailbox,type Batch,type Session,type Transport} from './mailbox.ts'
import {course,shifts} from './senders.ts'
import {senderName} from './letters.ts'
import {panel} from './panel.ts'
import {mailQA} from './registry.ts'
import type {Category,Fact} from './facts.ts'

export type EmailAndNotices=Pick<ReturnType<typeof mailbox>,'register'|'subscribe'>
const id='email-and-notices'
export default {
  id:'email-and-notices',version:1,requires:['phone-network-and-numbers','save-state','game-clock','localized-text-system'],accepts,
  setup(ctx){
    const {city,signal}=ctx,devices=city.devices
    const clock=ctx.get<GameClock>('game-clock'),store=ctx.get<SaveState>('save-state'),network=ctx.get<PhoneNetwork>('phone-network-and-numbers')
    const now=()=>clock.now().instant,data=()=>city.state.data
    begin(data())
    let status=store.snapshot(id,'status').status
    ctx.onCleanup(store.watch(id,e=>{status=e.status},'status'))
    const kept=()=>['empty','durable','upgraded'].includes(status)
    const foreign=()=>['newer','corrupt','unsupported','migration-failed'].includes(status)
    const box=mailbox(now,accepts(ctx.saved)?ctx.saved:undefined)
    ctx.onCleanup(box.stop)

    // One command can publish, deliver and read. Save once after all of it.
    let queued=false
    function save(){
      if(queued)return
      queued=true
      queueMicrotask(()=>{queued=false;if(!signal.aborted)ctx.checkpoint()})
    }
    let revoked=false,transport:Transport=(_,done)=>done(true)
    const signedIn=(check:()=>boolean)=>()=>!signal.aborted&&!revoked&&!data().custody&&check()
    let phone:Session|undefined,unit='',laptop:Session|undefined,computer:Session|undefined
    function handset(){
      const device=network.status()?.id??''
      if(!phone||unit!==device){
        phone?.close();unit=device
        phone=box.session('phone/'+device,'Phone',signedIn(()=>!data().devices?.left&&!data().devices?.revoked&&
          city.state.property?.online('phone')!==false&&network.status()?.id===device),
          ()=>network.can({actor:'player',device,channel:'data',event:id+'/sync',bytes:1024})==='ok',()=>transport)
      }
      return phone
    }
    const workstation=signedIn(()=>devices.terminal&&devices.pc)
    function client(){
      if(devices.client==='Phone')return handset()
      if(devices.client==='Laptop')return laptop??=box.session('laptop','Laptop',signedIn(()=>devices.laptop),()=>true,()=>transport)
      // Signing out of a shared computer leaves nothing on it.
      if(!computer?.allowed()){computer?.close();computer=box.session(undefined,'Computer',workstation,()=>true,()=>transport)}
      return computer
    }

    const owner={data,now},elective=course(owner),roster=shifts(owner)
    const sent=[[elective,box.register('learning',elective)],[roster,box.register('shifts',roster)]] as const
    // A letter can have been waiting for the phone since the last session.
    let recorded=0,next=Infinity,moved=true,opening=false
    // The mailbox saves apart from the city. A letter about a decision the city
    // has not kept would outlive it.
    const due=()=>!city.state.unsaved&&(data().notices!.length!==recorded||now()>=next)
    function collect(){
      recorded=data().notices!.length;next=elective.next()
      for(const [sender,{publish}] of sent)publish(...sender.replay())
    }
    ctx.onCleanup(box.subscribe(()=>{
      save()
      const mine=handset()
      mine.sync()
      if(city.open&&devices.client!=='Phone')client().sync()
      const fresh=box.announce(mine.through())
      if(fresh.length&&!city.open&&!opening&&!foreign())city.notify(fresh.length>1?ref('email-and-notices.notice.several',{count:fresh.length}):
        ref('email-and-notices.notice.one',{sender:senderName(box.fact(fresh[0]))}))
      view.refresh()
    }))
    ctx.onCleanup(network.subscribe('player',(e:{type:string})=>{if(e.type!=='usageChanged')moved=true}))

    const view=panel(city,client,{timetable:()=>city.learning?.page(),shifts:()=>city.shifts()},
      ()=>foreign()?fixed('email-and-notices.list.protected'):kept()?undefined:fixed('email-and-notices.list.unsaved'))
    if(due())collect()
    const mail=city.mail={options(choices:Parameters<typeof view.option>[0]){
      // The count on this page is notice enough.
      opening=true
      try{if(due())collect();client().sync()}finally{opening=false}
      if(!kept())save()
      view.option(choices)
    }}
    ctx.onCleanup(()=>{
      view.close()
      if(city.mail===mail)delete city.mail
      for(const session of [phone,laptop,computer])session?.close()
    })

    const record=()=>{if(due())collect();return box.save()}
    if(links.get(city)?.qa){
      const held:(()=>void)[]=[],trace:unknown[]=[]
      const direct:Transport=(batch,done)=>{trace.push({type:'sync',...batch});done(true)}
      transport=direct
      ctx.onCleanup(box.subscribe(e=>trace.push({...e,letters:box.length(),at:now()})))
      const api={
        now,snapshot:record,status:()=>status,listeners:box.listeners,trace:()=>structuredClone(trace),
        // Stands in for a sender that isn't built yet.
        sender(authority:string,categories:Category[],facts:Fact[]=[]){
          return box.register(authority,{categories,replay:()=>facts,status:()=>({state:'open'})})
        },
        hold(){transport=(batch:Batch,done)=>{trace.push({type:'held',...batch});held.push(()=>done(true))}},
        release(){transport=direct;for(const done of held.splice(0))done()},
        late:()=>held.splice(0),
        revoke(){revoked=true;view.refresh()},restore(){revoked=false},
        fault(){
          const write=Storage.prototype.setItem
          Storage.prototype.setItem=function(k,v){
            if(k==='waterloo.thing.1.'+id){Storage.prototype.setItem=write;throw Error('Denied mail write')}
            write.call(this,k,v)
          }
        }
      }
      mailQA.set(city,api)
      ctx.onCleanup(()=>{if(mailQA.get(city)===api)mailQA.delete(city)})
    }
    return {
      service:Object.freeze({register:box.register,subscribe:box.subscribe}) satisfies EmailAndNotices,
      save:record,
      update(){
        if(due())collect()
        if(moved){moved=false;handset().sync()}
        if(computer&&!devices.terminal){computer.close();computer=undefined}
        view.refresh()
      }
    }
  }
} satisfies Thing
