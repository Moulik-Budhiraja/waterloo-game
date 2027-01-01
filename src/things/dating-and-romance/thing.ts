import type {Thing} from '../feature-modules/index.ts'
import type {Residents} from '../resident-model/index.ts'
import type {Relationships} from '../relationships/index.ts'
import type {Moods} from '../moods-and-emotions/index.ts'
import type {Messaging} from '../messaging-backend/index.ts'
import type {GameClock} from '../game-clock/index.ts'
import type {PhoneNetwork} from '../phone-network-and-numbers/thing.ts'
import type {SaveState} from '../save-state/service.ts'
import {links} from '../game-clock/live.ts'
import {literal,ref} from '../localized-text-system/index.ts'
import {locale,nested,type StaticKey} from '../localized-text-system/screen.ts'
import {bindLines,choice,label,verbatim,type Choice,type Line,type Lines} from '../localized-text-system/city.ts'
import type {Terms} from '../messaging-backend/plans.ts'
import {accepts,activities,dating,id,player as a,type Matter} from './index.ts'
import {lester,outings} from './couples.ts'
import {routines,tastes} from './messages.ts'

// Saved with a date, so the English name stays.
const first='the spot where we met'
const spot=(place:string)=>place===first?nested(label('dating-and-romance.page.first-place')):verbatim(place)
const taste=(activity:string)=>tastes.find(k=>k===activity)??tastes[0]
const routine=(duty:string)=>locale()==='fr-CA'&&routines[duty]?literal(routines[duty],'fr-CA'):verbatim(duty)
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
    // Someone as the page's title, and the same name inside a line.
    const person=(b:string)=>{
      const name=r.get(b)?.name
      return name?ref('city.dialog.original',{value:verbatim(name)}):label('dating-and-romance.page.neighbour')
    }
    const called=(b:string)=>nested(person(b))
    function question(actor:string,matter?:Matter){
      if(matter)return raised(actor,matter)
      if(city.open||city.out||!ctx.player.grounded){service.cancel();return}
      const answer=(yes:boolean)=>{if(yes)meet(actor);answered(yes);city.close()}
      city.show(person(actor),label('dating-and-romance.speech.date'),
        [choice(label('dating-and-romance.choice.date-yes'),()=>answer(true)),choice(label('dating-and-romance.choice.date-no'),()=>answer(false))])
      incoming=panel.querySelector('p')
    }
    let incoming:Element|null=null
    // Once it is answered, its page going away must not cancel the next question.
    function answered(yes:boolean){incoming=null;service.answer(yes)}
    const service=dating(r,social,msg,phone,clock,link.homes.town,accepts(ctx.saved)?ctx.saved:undefined,ctx.checkpoint,locked,available,question,(x,y,instant)=>{
      for(const [who,cause] of [[x,y],[y,x]])if(who!==a)moods.feel(who,'breakup',{instant,cause})
    })
    ctx.onCleanup(service.stop)
    const now=()=>clock.now().instant
    const active=()=>!locked()&&devices.client==='Phone'&&!devices.a.revoked&&!devices.a.left&&
      !city.state.data.custody&&city.state.property?.online('phone')!==false&&!!phone.status()?.charge
    const turns:{stage:string,instant:number}[]=[]
    let allowed:string[]|undefined
    let page:HTMLParagraphElement|null=null,shown=''
    let screen:Element|null=null,beat=()=>{},blocked=false,manual=false
    function display(text:Lines,options:Choice[]){
      city.show(label('dating-and-romance.page.title'),text,options)
      shown=''
      page=panel.querySelector('p');screen=page
    }
    const still=()=>city.open&&!!screen?.isConnected
    function browse(message?:Line,confirmation=false){
      beat=()=>{}
      if(!active()){city.close();return}
      const p=service.status(a),options:Choice[]=[]
      const edit=(enrolled:boolean,activity=p.activity,prompt=p.prompt)=>{
        if(!active()||!still())return
        service.issue(a,'profile',a,{open:true,enrolled,activity,publish:enrolled,prompt,...(allowed?{accept:allowed}:{})})
        browse()
      }
      if(!p.enrolled){
        display(label('dating-and-romance.page.intro'),
          [...activities.map(v=>choice(ref('dating-and-romance.choice.join',{activity:taste(v)}),()=>edit(true,v))),...records(),choice(label('phone.home.back'),()=>devices.inbox())])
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
        display(label('dating-and-romance.page.withdraw'),[
          choice(label('dating-and-romance.choice.keep'),()=>{if(current())browse()}),
          choice(label('dating-and-romance.choice.confirm-withdraw'),()=>{
            if(!current())return
            if(!sameMatches())return browse()
            edit(false)
          },{},true)
        ])
        const confirmation=page
      }
      const row=service.profiles(a).rows[0]
      function decide(op:'like'|'pass'){
        if(!active()||!row||!still())return
        if(service.profiles(a).rows[0]?.id!==row.id||service.status(row.id).revision!==row.revision)return browse()
        if(service.issue(a,op,row.id)!=='committed')return browse()
        const start=now(),name=verbatim(row.name)
        browse(ref('dating-and-romance.page.decided',{op,name}))
        let confirmed=false
        const tick=()=>{
          if(!still()){beat=()=>{};return}
          if(now()>=start+934)browse(undefined,true)
          else if(now()>=start+334&&!confirmed){confirmed=true;browse(ref('dating-and-romance.page.saved',{op,name}),true);beat=tick}
        }
        beat=tick
      }
      if(row)options.push(choice(label('dating-and-romance.choice.like'),()=>decide('like')),choice(label('dating-and-romance.choice.pass'),()=>decide('pass')))
      const names=service.matchNames(p)
      for(const m of p.matches){
        const name=verbatim(names.get(m.target)!)
        options.push(choice(ref('dating-and-romance.choice.message',{name}),()=>devices.conversations?.thread?.(m.channel)),
          ...service.asking(a,m.target)&&service.canAsk(a,m.target,{kind:'invite'})?[choice(ref('dating-and-romance.choice.invite',{name}),()=>{
            if(active()&&still())plan(m.target,browse)
          })]:[],
          choice(ref('dating-and-romance.choice.unmatch',{name}),()=>{service.issue(a,'unmatch',m.target);browse()}),
          choice(ref('dating-and-romance.choice.block',{name}),()=>{service.issue(a,'block',m.target);browse()}))
      }
      for(const b of p.reopen)options.push(choice(ref('dating-and-romance.choice.reopen',{name:verbatim(names.get(b)!)}),()=>{
        service.issue(a,'reopen',b);browse()
      }))
      options.push(choice(ref('dating-and-romance.choice.change',{activity:taste(p.activity)}),()=>edit(true,activities[(activities.indexOf(p.activity)+1)%3])),
        choice(label(p.prompt?'dating-and-romance.choice.introductions-off':'dating-and-romance.choice.introductions-on'),()=>edit(true,p.activity,!p.prompt)),
        choice(label('dating-and-romance.choice.withdraw'),withdraw),...records(),choice(label('phone.home.back'),()=>devices.inbox()))
      const profile:Line=row?()=>ref('dating-and-romance.page.profile',{name:verbatim(row.name),age:row.age!,routine:routine(row.routine),activity:taste(row.activity)}):
        label('dating-and-romance.page.none')
      const text=message?[message,profile]:profile
      // Keep the handset scroller and live buttons unless their targets or labels changed.
      const key=JSON.stringify([p,row,options.map(([name])=>name)])
      if(confirmation&&page?.isConnected&&page===screen&&shown===key){
        bindLines(page,text)
        return
      }
      display(text,options)
      shown=key
    }
    function topic(who:string|number,choices:Choice[],valid:()=>boolean){
      const b=typeof who==='string'?who:r.resolve('city',who)
      if(!b)return
      const t={b,valid}
      if(service.wants(b,a))choices.push(choice(label('dating-and-romance.choice.listen'),()=>listen(t)))
      if(service.involved(a,b))choices.push(choice(label('dating-and-romance.choice.us'),()=>us(t)))
      if(service.canAsk(a,b))choices.push(choice(label('dating-and-romance.choice.ask-out'),()=>{
        if(!valid())return
        const say=(key:StaticKey)=>{
          city.show(person(b),label(key),[choice(label('dating-and-romance.choice.goodbye'),()=>city.close())])
          screen=panel.querySelector('p')
        }
        say('dating-and-romance.speech.date')
        const question=screen
        const current=()=>screen===question&&still()
        if(!service.ask(a,b,()=>!blocked&&current()&&valid(),stage=>{
          if(manual)turns.push({stage,instant:now()})
          if(stage==='cancel'){if(current())city.close()}
          else if(stage==='yes'){meet(b);say('dating-and-romance.speech.date-yes')}
          else if(stage==='no')say('dating-and-romance.speech.date-no')
        },true))city.close()
      }))
    }

    // --- Two people who have already said yes to something.
    type Talk={b:string,valid:()=>boolean}
    let listening:Talk|undefined,accepted=false,record:Element|null=null,planning:Element|null=null
    const minute=(t:number)=>clock.at(t).minuteOfDay
    const when=(t:number)=>clock.at(t).date===clock.now().date?'today' as const:'tomorrow' as const
    const kind=(activity:string)=>['conversation',outings.conversation].includes(activity)?'chat' as const:'walk' as const
    const way=(point:Terms['point'])=>verbatim('x' in point?city.bearing(point):'')
    const pace=(slow?:boolean)=>slow?'roomy' as const:'close' as const
    // Both of them know the place where this began.
    function meet(b:string){
      const here=devices.conversations?.meeting?.()
      if(here)service.met(a,b,here.point.key==='outside'&&here.place!==lester.place?first:here.place,here.point)
    }
    function tell(b:string,line:Lines,options:Choice[]=[]){
      beat=()=>{}
      city.show(person(b),line,[...options,choice(label('dating-and-romance.choice.goodbye'),()=>city.close())])
      screen=panel.querySelector('p')
    }
    // One spoken turn. Their answer replaces our line.
    function speak(t:Talk,matter:Matter,line:Lines,answered:(stage:string,terms?:Terms)=>void){
      if(!t.valid())return
      tell(t.b,line)
      const question=screen,current=()=>screen===question&&still()
      if(!service.raise(a,t.b,matter,()=>!blocked&&current()&&t.valid(),(stage,terms)=>{
        if(manual)turns.push({stage,instant:now()})
        if(stage==='cancel'){if(current())city.close()}
        else if(stage!=='heard')answered(stage,terms)
      }))city.close()
    }
    const invitation=(o:Terms):Line[]=>[ref('dating-and-romance.speech.invite',{activity:kind(o.activity),when:when(o.start),time:minute(o.start)}),
      ref('dating-and-romance.speech.place',{place:spot(o.place)})]
    function household(m:NonNullable<Extract<Matter,{kind:'move'}>['offer']>,b:string):Line[]{
      const count=m.occupants.length
      return [m.partner===a?ref('dating-and-romance.page.own-home',{count}):ref('dating-and-romance.page.home',{name:called(b),count}),
        ref('dating-and-romance.page.move',{who:m.mover===a?'you':'them',name:called(b),time:minute(m.effective)})]
    }
    function listen(t:Talk){
      const matter=t.valid()?service.wants(t.b,a):undefined
      if(!matter)return
      tell(t.b,label('dating-and-romance.choice.listen'))
      listening=t;accepted=false
      if(!service.raise(t.b,a,matter,()=>!blocked&&listening===t&&still()&&t.valid(),stage=>{
        if(manual)turns.push({stage,instant:now()})
        if(stage==='heard')return
        listening=undefined
        if(stage==='cancel'||matter.kind==='talk'&&matter.about==='parting'){if(still())city.close()}
        else if(matter.kind==='talk')us(t)
        else if(stage==='yes'&&matter.kind==='agreement')agreed(t)
        else tell(t.b,label(stage!=='yes'?accepted?'dating-and-romance.speech.changed':'dating-and-romance.speech.refused':
          matter.kind==='move'?'dating-and-romance.speech.home-yes':'dating-and-romance.speech.plan-yes'))
      }))city.close()
    }
    // They have said it. The player can take as long as they like to answer.
    function raised(b:string,matter:Matter){
      if(listening?.b!==b||!still()){service.cancel();return}
      const reply=(key:'accept'|'decline'|'understood',yes:boolean)=>choice(label(`dating-and-romance.choice.${key}`),()=>{accepted=yes;answered(yes)})
      const both=[reply('accept',true),reply('decline',false)]
      switch(matter.kind){
        case 'invite':tell(b,invitation(matter.terms),both);break
        case 'agreement':tell(b,label('dating-and-romance.speech.exclusive'),both);break
        case 'move':tell(b,[label('dating-and-romance.speech.home'),...matter.offer?household(matter.offer,b):[]],both);break
        case 'talk':tell(b,ref('dating-and-romance.speech.need',{about:matter.about}),[reply('understood',true)])
      }
      incoming=screen
    }
    function agreed(t:Talk){
      const now=service.together(a)
      tell(t.b,ref('dating-and-romance.speech.pace',{pace:pace(now?.partnerSlow)}),[false,true].map(slow=>
        choice(ref('dating-and-romance.choice.pace',{pace:pace(slow)}),()=>{
          if(t.valid()&&service.issue(a,'pace',t.b,undefined,{yes:slow})==='committed')tell(t.b,label('dating-and-romance.speech.pace-heard'))
        })))
    }
    function us(t:Talk){
      const {b}=t,e=service.date(a,b),options:Choice[]=[],partner=service.partner(a)===b
      const add=(key:Parameters<typeof label>[0],run:()=>void,risk=false)=>options.push(choice(label(key),()=>{if(t.valid()&&still())run()},{},risk))
      if(e?.status==='kept'){
        const say=(yes:boolean)=>{if(service.issue(a,'reply',b,undefined,{key:e.key,yes})==='committed')tell(b,label('dating-and-romance.speech.closing'))}
        add('dating-and-romance.choice.again',()=>say(true));add('dating-and-romance.choice.friends',()=>say(false))
        add('dating-and-romance.choice.leave',()=>{if(service.issue(a,'leave',b,undefined,{key:e.key})==='committed')tell(b,label('dating-and-romance.speech.left'))})
      }
      if(e?.status==='booked')add('dating-and-romance.choice.cancel',()=>speak(t,{kind:'cancel',key:e.key},label('dating-and-romance.choice.cancel'),
        stage=>tell(b,label(stage==='yes'?'dating-and-romance.speech.cancelled':'dating-and-romance.speech.changed'))))
      if(service.asking(a,b)&&service.canAsk(a,b,{kind:'invite'}))add('dating-and-romance.choice.plan',()=>plan(b,()=>us(t),t))
      if(service.canAsk(a,b,{kind:'agreement'}))add('dating-and-romance.choice.exclusive',()=>
        speak(t,{kind:'agreement'},label('dating-and-romance.speech.exclusive'),stage=>stage==='yes'?agreed(t):tell(b,label('dating-and-romance.speech.exclusive-no'))))
      if(service.canAsk(a,b,{kind:'move'}))add('dating-and-romance.choice.home',()=>{
        const offer=service.home(a,b)
        const ask=()=>speak(t,{kind:'move',offer},label('dating-and-romance.speech.home'),stage=>
          tell(b,label(stage==='yes'?'dating-and-romance.speech.home-yes':'dating-and-romance.speech.home-no')))
        if(!offer)return ask()
        tell(b,household(offer,b),[choice(label('dating-and-romance.choice.ask'),()=>{if(still())ask()}),
          choice(label('dating-and-romance.choice.never-mind'),()=>{if(still()&&t.valid())us(t)})])
      })
      if(partner)add('dating-and-romance.choice.end',()=>part(b,()=>us(t),()=>tell(b,label('dating-and-romance.speech.ended'))),true)
      tell(b,label('dating-and-romance.speech.ready'),options)
    }
    function part(b:string,back:()=>void,done:()=>void){
      tell(b,ref('dating-and-romance.page.end',{name:called(b)}),[choice(label('dating-and-romance.choice.never-mind'),()=>{if(still())back()}),
        choice(label('dating-and-romance.choice.confirm-end'),()=>{
          if(!still())return
          if(service.issue(a,'end',b)==='committed')done()
          else back()
        },{},true)])
    }
    // Changing one term repaints the plan in place, so the same button can be
    // pressed again. Face to face the finished plan is spoken, otherwise sent.
    function plan(b:string,back:()=>void,t?:Talk){
      const draft=service.planner(a,b),first=draft.view().choice
      if(!first)return back()
      const here=devices.conversations?.meeting?.(),places=[{place:first.place,point:first.point},...here?[{place:here.place,point:here.point}]:[],lester]
        .filter((v,i,list)=>list.findIndex(x=>x.place===v.place)===i)
      const ready=()=>still()&&screen===planning&&(t?t.valid():active())
      const select=(change:Parameters<typeof draft.select>[0])=>{failed=false;draft.select(change);paint()}
      const move=(by:number)=>()=>{
        const start=draft.view().choice!.start+by*60000
        if(ready()&&start>now())select({start,alternatives:[start+3600000]})
      }
      const options=[
        choice(ref('dating-and-romance.choice.activity',{activity:kind(first.activity)}),()=>{
          if(ready())select({activity:kind(draft.view().choice!.activity)==='walk'?outings.conversation:outings.walks})
        }),
        choice(ref('dating-and-romance.choice.place',{place:spot(first.place)}),()=>{
          if(!ready())return
          const i=places.findIndex(v=>v.place===draft.view().choice!.place)
          select(places[(i+1)%places.length])
        }),
        choice(label('dating-and-romance.choice.earlier'),move(-15)),choice(label('dating-and-romance.choice.later'),move(15)),
        choice(label('dating-and-romance.choice.hour'),move(60)),
        choice(label(t?'dating-and-romance.choice.ask':'dating-and-romance.choice.send'),()=>{
          if(!ready())return
          if(t){const terms=draft.terms();if(terms)ask(t,terms);return}
          if(draft.send()!=='committed'){failed=true;return paint()}
          const m=service.status(a).matches.find(m=>m.target===b)
          devices.conversations?.thread?.(m?.channel??b)
        }),
        choice(label('dating-and-romance.choice.never-mind'),()=>{if(still())back()})]
      let failed=false,painted=''
      function paint(){
        if(screen!==planning||!planning?.isConnected){beat=()=>{};return}
        const {choice:o,preview:p,settled}=draft.view(),key=JSON.stringify([o,p,settled,failed])
        if(!o||!p||key===painted)return
        painted=key
        const end=p.end??p.start+1800000
        bindLines(planning as HTMLElement,[ref('dating-and-romance.page.choice',{activity:kind(o.activity),time:minute(o.start),day:o.start}),
          ref('dating-and-romance.page.meeting',{place:spot(p.place),direction:way(p.point),start:minute(p.start),end:minute(end)}),
          failed?label('dating-and-romance.page.failed'):!settled?label('dating-and-romance.page.drafting'):
            ref(t?'dating-and-romance.page.aloud':'dating-and-romance.page.text',{name:called(b)})])
        const [activity,place]=[...panel.querySelectorAll<HTMLElement>('div button')]
        if(activity)bindLines(activity,ref('dating-and-romance.choice.activity',{activity:kind(o.activity)}))
        if(place)bindLines(place,ref('dating-and-romance.choice.place',{place:spot(o.place)}))
      }
      tell(b,ref('dating-and-romance.page.choice',{activity:kind(first.activity),time:minute(first.start),day:first.start}),options)
      planning=screen;beat=paint;paint()
    }
    function ask(t:Talk,o:Terms){
      speak(t,{kind:'invite',terms:o},invitation(o),(stage,other)=>{
        if(stage==='counter'&&other)tell(t.b,ref('dating-and-romance.speech.counter',{when:when(other.start),time:minute(other.start)}),[
          choice(label('dating-and-romance.choice.accept'),()=>{if(still())ask(t,other)})])
        else tell(t.b,label(stage==='yes'?'dating-and-romance.speech.plan-yes':'dating-and-romance.speech.plan-no'))
      })
    }
    // The player's own record. It works offline, and after leaving the app.
    function records():Choice[]{
      return service.together(a)||service.lodging(a)||service.evenings(a).length||service.parted(a).length?
        [choice(label('dating-and-romance.choice.record'),()=>{if(active()&&still())own()})]:[]
    }
    function own(){
      if(!active()){city.close();return}
      const p=service.together(a),lines:Line[]=[],options:Choice[]=[],home=service.lodging(a)
      const run=(fn:()=>void)=>()=>{if(active()&&still())fn()}
      if(p){
        const b=p.partner,name=called(b)
        if(p.since!==undefined)lines.push(ref('dating-and-romance.record.partner',{name,day:p.since}))
        if(p.asked)lines.push(ref('dating-and-romance.record.asked',{name}))
        for(const key of ['contact','together'] as const)if(p[key]!==undefined)
          lines.push(ref(`dating-and-romance.record.${key}`,{name,time:minute(p[key]),day:p[key]}))
        if(p.home)lines.push(ref('dating-and-romance.record.home',{name}))
        if(service.asking(a,b)&&service.canAsk(a,b,{kind:'invite'})&&(phone.contact(a,b)||service.status(a).matches.some(m=>m.target===b)))
          options.push(choice(ref('dating-and-romance.choice.invite',{name}),run(()=>plan(b,own))))
        if(p.slow!==undefined)options.push(choice(ref('dating-and-romance.choice.my-pace',{pace:pace(p.slow)}),run(()=>{service.issue(a,'pace',b,undefined,{yes:!p.slow});own()})))
        options.push(choice(label('dating-and-romance.choice.end'),run(()=>part(b,own,own)),{},true))
      }
      if(home&&!p?.home)lines.push(ref('dating-and-romance.record.lodging',{count:service.occupants(home).length-1}))
      if(home)options.push(choice(label('dating-and-romance.choice.move-out'),run(()=>{service.issue(a,'moveOut',a);own()})))
      for(const v of service.parted(a))lines.push(ref('dating-and-romance.record.parted',{name:called(v.by),day:v.instant}))
      const evenings=service.evenings(a).sort((x,y)=>y.start-x.start)
      for(const e of evenings.filter(e=>e.status==='booked'))
        lines.push(ref('dating-and-romance.record.date',{activity:kind(e.activity),
          name:called(e.host===a?e.guest:e.host),place:spot(e.place),direction:way(e.point),time:minute(e.start),day:e.start}))
      for(const e of evenings.filter(e=>e.status!=='booked').slice(0,3))if(e.status!=='booked')
        lines.push(ref('dating-and-romance.record.result',{status:e.status,name:called(e.host===a?e.guest:e.host),day:e.start}))
      if(!lines.length)lines.push(label('dating-and-romance.record.empty'))
      beat=()=>{}
      city.show(label('dating-and-romance.choice.record'),lines,[...options,choice(label('phone.home.back'),run(()=>browse()))])
      screen=record=panel.querySelector('p')
    }
    function notice(type:string,b:string){
      if(type==='homeChanged'&&b!==a&&service.together(a)?.home)city.notify(ref('dating-and-romance.notice.home',{name:called(b)}))
      if(type!=='dateChanged')return
      const e=service.evenings(a).filter(e=>[e.host,e.guest].includes(b)).at(-1)
      if(e&&e.status!=='booked')city.notify(ref('dating-and-romance.notice.date',{status:e.status,name:called(b)}))
    }
    ctx.onCleanup(service.subscribe(a,e=>{
      const {type,target}=e as {type:string,target:string}
      notice(type,target)
      if((page?.isConnected||record?.isConnected)&&city.open)queueMicrotask(()=>{
        if(page?.isConnected&&city.open)browse()
        else if(record?.isConnected&&city.open)own()
      })
    }))
    const cancel=()=>{service.cancel();beat=()=>{};if(screen?.isConnected&&city.open)city.close()}
    window.addEventListener('blur',cancel)
    ctx.onCleanup(()=>window.removeEventListener('blur',cancel))
    function update({dt}={dt:0}){
      if(incoming&&(!incoming.isConnected||!city.open)){service.cancel();incoming=null}
      if((page?.isConnected||record?.isConnected)&&city.open&&!active())city.close()
      if(!manual)service.update(dt)
      else service.updateTurns()
      beat()
    }
    const qa=link.qa&&['localhost','127.0.0.1'].includes(location.hostname)?{
      reset:dating,service,seed(only?:string[]){manual=true;allowed=only},act:service.act,observe:service.opportunity,
      trace:()=>structuredClone(turns),fault:(v:boolean)=>{blocked=v},snapshot:service.save,
      advanceTo(t:number){clock.step((t-now())/1000);update();return now()},now
    }:undefined
    const hook={topic,qa,inbox(choices:Choice[]){if(active()&&!service.app())choices.push(choice(label('dating-and-romance.page.title'),()=>browse()))}}
    city.dating=hook
    ctx.onCleanup(()=>{if(city.dating===hook)city.dating=undefined})
    return {service,save:service.save,update,teardown:service.stop}
  }
} satisfies Thing
