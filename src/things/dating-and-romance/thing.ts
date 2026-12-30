import type {Thing} from '../feature-modules/index.ts'
import type {Residents} from '../resident-model/index.ts'
import type {Relationships} from '../relationships/index.ts'
import type {Moods} from '../moods-and-emotions/index.ts'
import type {Messaging} from '../messaging-backend/index.ts'
import type {GameClock} from '../game-clock/index.ts'
import type {PhoneNetwork} from '../phone-network-and-numbers/thing.ts'
import type {SaveState} from '../save-state/service.ts'
import {links} from '../game-clock/live.ts'
import {ref} from '../localized-text-system/index.ts'
import {bindLines,choice,verbatim,type Choice} from '../localized-text-system/city.ts'
import {accepts,activities,dating,id,player as a} from './index.ts'

const button=(label:string,run:()=>void,risk=false)=>choice(ref('city.dialog.original',{value:verbatim(label)}),run,{},risk)
export default {
  id:'dating-and-romance',version:1,scope:'world',requires:['relationships','messaging-backend','resident-model','game-clock','save-state','phone-network-and-numbers','moods-and-emotions'],accepts,
  setup(ctx){
    const {city}=ctx,{devices,panel}=city,link=links.get(city)!
    const r=ctx.get<Residents>('resident-model'),social=ctx.get<Relationships>('relationships')
    const clock=ctx.get<GameClock>('game-clock'),phone=ctx.get<PhoneNetwork>('phone-network-and-numbers')
    const msg=ctx.get<Messaging>('messaging-backend'),store=ctx.get<SaveState>('save-state')
    let state=store.snapshot(id).status
    ctx.onCleanup(store.watch(id,v=>{state=v.status}))
    const locked=()=>ctx.signal.aborted||['newer','corrupt','unsupported','migration-failed'].includes(state)
    const moods=ctx.get<Moods>('moods-and-emotions')
    function available(actor:string){
      const mood=moods.readMood(actor)
      return mood.scared<.5&&mood.angry<.5
    }
    function question(actor:string){
      if(city.open||city.out||!ctx.player.grounded){service.cancel();return}
      const answer=(yes:boolean)=>{service.answer(yes);city.close()}
      city.show(ref('city.dialog.original',{value:verbatim(r.get(actor)?.name??'Neighbour')}),
        ref('city.dialog.original',{value:verbatim('Would you like to go out sometime?')}),
        [button('Yes, I’d like that',()=>answer(true)),button('Let’s stay friends',()=>answer(false))])
      incoming=panel.querySelector('p')
    }
    let incoming:Element|null=null
    const service=dating(r,social,msg,phone,clock,link.homes.town,accepts(ctx.saved)?ctx.saved:undefined,ctx.checkpoint,locked,available,question)
    ctx.onCleanup(service.stop)
    const now=()=>clock.now().instant
    const active=()=>!locked()&&devices.client==='Phone'&&!devices.a.revoked&&!devices.a.left&&
      !city.state.data.custody&&city.state.property?.online('phone')!==false&&!!phone.status()?.charge
    const turns:{stage:string,instant:number}[]=[]
    let allowed:string[]|undefined
    let page:HTMLParagraphElement|null=null,shown=''
    let screen:Element|null=null,beat=()=>{},blocked=false,manual=false
    function display(text:string,options:Choice[]){
      city.show(ref('city.dialog.original',{value:verbatim('Dating')}),ref('city.dialog.original',{value:verbatim(text)}),options)
      shown=''
      page=panel.querySelector('p');screen=page
    }
    const still=()=>city.open&&!!screen?.isConnected
    function browse(message='',confirmation=false){
      beat=()=>{}
      if(!active()){city.close();return}
      const p=service.status(a),options:Choice[]=[]
      const edit=(enrolled:boolean,activity=p.activity,prompt=p.prompt)=>{
        if(!active()||!still())return
        service.issue(a,'profile',a,{open:true,enrolled,activity,publish:enrolled,prompt,...(allowed?{accept:allowed}:{})})
        browse()
      }
      if(!p.enrolled){
        display('Share your first name, age (21), student routine and a favourite activity. Choose what to share.',
          [...activities.map(v=>button('Join · '+v,()=>edit(true,v))),button('Back',()=>devices.inbox())])
        return
      }
      const sameMatches=()=>{
        const current=service.status(a)
        return current.revision===p.revision&&current.matches.length===p.matches.length&&
          current.matches.every((m,i)=>m.channel===p.matches[i].channel&&m.target===p.matches[i].target)
      }
      function withdraw(){
        if(!active()||!still())return
        if(!sameMatches())return browse()
        if(!p.matches.length)return edit(false)
        beat=()=>{}
        const current=()=>active()&&still()&&screen===confirmation&&page===confirmation
        display('Withdrawing ends all matches, closes their chats and discards drafts in those chats. Rejoining will not restore your matches.',[
          button('Keep profile',()=>{if(current())browse()}),
          button('Confirm withdrawal',()=>{
            if(!current())return
            if(!sameMatches())return browse()
            edit(false)
          },true)
        ])
        const confirmation=page
      }
      const row=service.profiles(a).rows[0]
      function decide(op:'like'|'pass'){
        if(!active()||!row||!still())return
        if(service.profiles(a).rows[0]?.id!==row.id||service.status(row.id).revision!==row.revision)return browse()
        if(service.issue(a,op,row.id)!=='committed')return browse()
        const start=now(),label=op==='like'?'Liked':'Passed'
        browse(label+' · '+row.name)
        let confirmed=false
        const tick=()=>{
          if(!still()){beat=()=>{};return}
          if(now()>=start+934)browse('',true)
          else if(now()>=start+334&&!confirmed){confirmed=true;browse('Saved · '+label+' '+row.name,true);beat=tick}
        }
        beat=tick
      }
      if(row)options.push(button('Like',()=>decide('like')),button('Pass',()=>decide('pass')))
      // Keep the same label when a match moves to Reopen. Only use card details
      // for collisions; stable ordinals distinguish otherwise identical cards.
      const names=new Map<string,string>()
      for(const m of p.matches)names.set(m.target,r.get(m.target)?.name??'Match')
      for(const b of p.reopen)names.set(b,r.get(b)?.name??'former match')
      function distinguish(detail:(id:string,index:number)=>string){
        const groups=new Map<string,string[]>()
        for(const [id,name] of names){
          const group=groups.get(name)??[]
          group.push(id);groups.set(name,group)
        }
        for(const [name,group] of groups)if(group.length>1)
          group.sort().forEach((id,i)=>names.set(id,name+detail(id,i)))
      }
      distinguish(id=>{
        const profile=service.status(id),age=profile.age===undefined?r.get(id)?.age:profile.age
        return age==null?'':', '+age
      })
      distinguish(id=>' · '+(r.get(id)?.duty??'student'))
      distinguish((_,i)=>' #'+(i+1))
      for(const m of p.matches){
        const name=names.get(m.target)!
        options.push(button('Message '+name,()=>devices.conversations?.thread?.(m.channel)),
          button('Unmatch '+name,()=>{service.issue(a,'unmatch',m.target);browse()}),
          button('Block '+name,()=>{service.issue(a,'block',m.target);browse()}))
      }
      for(const b of p.reopen)options.push(button('Reopen with '+names.get(b)!,()=>{
        service.issue(a,'reopen',b);browse()
      }))
      options.push(button('Change activity · '+p.activity,()=>edit(true,activities[(activities.indexOf(p.activity)+1)%3])),
        button(p.prompt?'Turn off introductions':'Allow introductions',()=>edit(true,p.activity,!p.prompt)),
        button('Withdraw profile',withdraw),button('Back',()=>devices.inbox()))
      const text=[message,row?row.name+', '+row.age+' · '+row.routine+'\nLikes '+row.activity+'.':'No more profiles today.'].filter(Boolean).join('\n')
      // Keep the handset scroller and live buttons unless their targets or labels changed.
      const key=JSON.stringify([p,row,options.map(([name])=>name)])
      if(confirmation&&page?.isConnected&&page===screen&&shown===key){
        bindLines(page,ref('city.dialog.original',{value:verbatim(text)}))
        return
      }
      display(text,options)
      shown=key
    }
    function topic(who:string|number,choices:Choice[],valid:()=>boolean){
      const b=typeof who==='string'?who:r.resolve('city',who)
      if(!b||!service.canAsk(a,b))return
      choices.push(button('Ask about going out',()=>{
        if(!valid())return
        const name=r.get(b)?.name??'Neighbour'
        const say=(line:string)=>{
          city.show(ref('city.dialog.original',{value:verbatim(name)}),ref('city.dialog.original',{value:verbatim(line)}),[button('Goodbye',()=>city.close())])
          screen=panel.querySelector('p')
        }
        say('Would you like to go out sometime?')
        const question=screen
        const current=()=>screen===question&&still()
        if(!service.ask(a,b,()=>!blocked&&current()&&valid(),stage=>{
          if(manual)turns.push({stage,instant:now()})
          if(stage==='cancel'){if(current())city.close()}
          else if(stage==='yes')say('Yes, I’d like that.')
          else if(stage==='no')say('I’d rather stay friends.')
        },true))city.close()
      }))
    }
    ctx.onCleanup(service.subscribe(a,()=>{if(page?.isConnected&&city.open)queueMicrotask(()=>{
      if(page?.isConnected&&city.open)browse()
    })}))
    const cancel=()=>{service.cancel();beat=()=>{};if(screen?.isConnected&&city.open)city.close()}
    window.addEventListener('blur',cancel)
    ctx.onCleanup(()=>window.removeEventListener('blur',cancel))
    function update({dt}={dt:0}){
      if(incoming&&(!incoming.isConnected||!city.open)){service.cancel();incoming=null}
      if(page?.isConnected&&city.open&&!active())city.close()
      if(!manual)service.update(dt)
      else service.updateTurns()
      beat()
    }
    const qa=link.qa&&['localhost','127.0.0.1'].includes(location.hostname)?{
      reset:dating,service,seed(only?:string[]){manual=true;allowed=only},act:service.act,observe:service.opportunity,
      trace:()=>structuredClone(turns),fault:(v:boolean)=>{blocked=v},snapshot:service.save,
      advanceTo(t:number){clock.step((t-now())/1000);update();return now()},now
    }:undefined
    const hook={topic,qa,inbox(choices:Choice[]){if(active()&&!service.app())choices.push(button('Dating',()=>browse()))}}
    city.dating=hook
    ctx.onCleanup(()=>{if(city.dating===hook)city.dating=undefined})
    return {service,save:service.save,update,teardown:service.stop}
  }
} satisfies Thing
