import {paid as counterPaid} from './things/checkout-counters-and-tills/city.ts'
import {collecting} from './things/reach-and-press/fit.ts'
import {choice,alias,bindLines,cents,historyLines,label,original,type Line,type Lines,type Choice,verbatim} from './things/localized-text-system/city.ts'
import {phrase,english,fixed,revision as textRevision} from './things/localized-text-system/screen.ts'
import {ref,literal,type Reference} from './things/localized-text-system/index.ts'
import {action as promptText,caption} from './things/localized-text-system/controls.ts'
import {allowed} from './things/player-activity-state/live.ts'
import {box,load,previewStock,type Stock,shortage,shortageCaption,shortageReasons,cargo,kitchenLines,nextStop,stockOffer,counterOffer,transfer,steward,pickupSpot,customer} from './supply.ts'
import {collisionAid} from './recovery.ts'
import {shiftWaitRefused,mealDue,serviceNotice,shiftPage,syncShift,trainingWindow,wageEvent,type Workplace} from './shifts.ts'
import {decided} from './things/email-and-notices/journal.ts'
import {Devices} from './device-services.ts'
import {handset,paintApps,refreshClock,type HandsetRenderer} from './handset.ts'
import {touches} from './contact.ts'
import {Satchels} from './satchels.ts'
import {products as thrownMass} from './things/physics-and-ragdoll/product.ts'
import {counterRight,character,fall,gap,inReach,carries,type ThrownContact} from './encounters.ts'
import type {Aim} from './life.ts'
import {Vector3,type Scene,Mesh} from 'three'
import {CityState,unopenedOrder,trafficKey,prices,foods,firstName,type Contact} from './city-state.ts'
import {Driving,type LandingCheck} from './driving.ts'
import {reach,Gestures} from './gestures.ts'
import {portions,type Life} from './life.ts'
import {wrap,smooth} from './geo.ts'
import {healthWorld} from './health-plan.ts'
import type {Walker} from './physics.ts'
import type {Person} from './people.ts'
import type {Crowd} from './crowd.ts'
import type {Chase} from './camera.ts'
import type {Car} from './stalls.ts'
import type {Product} from './actions.ts'
import type {Motors} from './motors.ts'

type Resident=Crowd['selected'][number]
type Point={x:number,z:number}
const range=(a:Point,b:Point)=>Math.hypot(a.x-b.x,a.z-b.z)
const atPickup=(person:Point)=>range(person,pickupSpot)<.5
const names=['Sedan','SUV','Hatchback','Sports car']

import {exchangeContact} from './city-state.ts'
export class Connections {
  classifieds?:{open:()=>void,key:(e:KeyboardEvent)=>boolean,leave:()=>void,
    topic?:(id:number,choices:Choice[],valid:()=>boolean)=>void,tick?:(avatar:Person)=>void,presenting?:()=>boolean}
  mail?:{options:(choices:Choice[])=>void}
  voice?:{turn:(actor:Person,line:Reference,valid:()=>boolean)=>void,advance:()=>void,close:()=>void}
  mobile?:ReturnType<typeof import('./things/phone-network-and-numbers/live.ts').mobile>
  remote(onRefusal?:(reason:Line)=>void){return this.mobile?.remote(onRefusal)??true}
  perception?:import('./things/perception/actions.ts').Actions
  // Set by ground-material-behaviour. Share of the usual reach at which the
  // player's last step is heard, or undefined where the ground says nothing.
  stepCarry?:()=>number|undefined
  referenceHands?:()=>import('./things/player-activity-state/index.ts').Snapshot['hands']
  projectOptions?:(choices:Choice[])=>void
  makerTopic?:(resident:Resident,choices:Choice[],valid:()=>boolean,opening:boolean)=>void
  dating?:{topic:(id:string|number,choices:Choice[],valid:()=>boolean)=>void,inbox:(choices:Choice[])=>void,qa?:object}
  numbers?:{
    offer:(target:string|number,origin:'books'|'job'|'meeting')=>(()=>import('./things/phone-network-and-numbers/network.ts').Receipt|undefined)|undefined
    finish:(receipt?:import('./things/phone-network-and-numbers/network.ts').Receipt)=>string
    topic:(target:string|number,choices:Choice[],valid:()=>boolean)=>void
    options:(choices:Choice[])=>void
  }
  /** What a feeling changes in what someone says. A string names a resident. */
  feelings?:{greet:(who:number|string)=>Reference|undefined,
    answer:(who:number|string,line:Reference,spoken?:Reference)=>{text:Line,speech:Reference}|undefined}
  // What someone says about themselves. Absent while nobody's character is known.
  // `text` follows the chosen language, `speech` keeps the English a voice would say.
  pastimes?:{known:(id:number)=>boolean,next:(id:number)=>{text:Line,speech:Reference}|undefined}
  // Games that someone played, watched or heard of. Absent without a sports service.
  games?:{known:(id:number)=>boolean,next:(id:number)=>{text:Line,speech:Reference}|undefined}
  recovery?:()=>void
  offerCare?:(r:Resident)=>boolean
  reconcileRepairs?:(job?:import('./repairs.ts').Incident)=>void
  damage?:import('./things/damage-model/model.ts').DamageModel
  advanceDamage?:(dt:number)=>void
  state=new CityState()
  devices=new Devices(this)
  satchels=new Satchels()
  fistsReady?:()=>boolean
  dropProp?:()=>boolean
  propertyRequest?:(resident:number)=>string|undefined
  looseAim?:(view:import('./things/interaction-arbitration/index.ts').View,id:string,root?:import('three').Object3D)=>import('three').Vector3|null|undefined
  propHands?:()=>import('./things/player-activity-state/index.ts').Snapshot['hands']
  reversePropReach?:()=>void
  propMotion?:(input:import('./physics.ts').Input)=>import('./physics.ts').Input
  impact?:(target:Resident|undefined,episode:string)=>boolean
  transfers?:ReturnType<typeof import('./things/vehicle-framework/occupancy.ts').roadTransfers>
  boardCar(c:Car,authorize?:()=>boolean){
    const enter=()=>this.drive.enter(c,this.p,this.cam,authorize)
    const side=(this.p.x-c.x)*Math.cos(c.a)-(this.p.z-c.z)*Math.sin(c.a)
    return this.transfers?this.transfers.transfer(c,false,side,enter):enter()
  }
  drive:Driving
  allows(intent:import('./things/player-activity-state/index.ts').Intent,owner:string,hands:0|1|2=0){
    return allowed(this.activity,intent,owner,hands)
  }
  activity?:import('./things/player-activity-state/index.ts').PlayerActivity
  panel=document.getElementById('phonePanel')!
  hint=document.getElementById('routeHint')!
  stops:Contact[]=[]
  tracking=new Map<number,number>()
  message=''
  until=0
  exchange?:{id:number,kind:'message'|'lunch'|'gift',job:CityState['data']['work'],start:number,item:CityState['data']['item'],unpack:boolean,stamp?:string,from?:Vector3}
  melee?:import('./things/melee-punching/thing.ts').Melee
  meleeAvailable?:()=>boolean
  isolatedCombat?:()=>boolean
  get boundMelee(){return this.isolatedCombat?.()?undefined:this.melee}
  strike=-10
  strikeReport?:import("./things/interaction-arbitration/index.ts").Handle
  strikeToken?:string
  swingStarted?:(token?:string)=>void
  combination=0
  meals=new Map<number,{type:Product,start:number,interval:number,hands:Gestures,receipt?:{point:Vector3,yaw:number}}>()
  get presentingOrder(){
    if(this.exchange&&this.exchange.kind!=='message'||this.classifieds?.presenting?.())return true
    if(this.meals.size)for(const meal of this.meals.values()){
      if(meal.receipt&&this.p.elapsed-meal.start<.34)return true
    }
    return false
  }
  projectile?:{mesh:Mesh,v:Vector3,end:number,mass?:number}
  thrownContact?:(r:Resident,point:{x:number,y:number,z:number})=>void
  life:Life
  p:Walker
  crowd:Crowd
  cam:Chase
  motors:Motors
  scene:Scene
  clear:()=>void
  enabled:()=>boolean
  servicePoint?:()=>import('./actions.ts').ActionPoint|undefined
  counter:()=>Product|undefined
  constructor(life:Life,p:Walker,crowd:Crowd,cam:Chase,motors:Motors,scene:Scene,clear:()=>void,enabled:()=>boolean,counter:()=>Product|undefined){
    this.life=life
    this.state.today=()=>this.workDay()
    this.p=p
    this.crowd=crowd
    this.cam=cam
    this.motors=motors
    this.scene=scene
    this.clear=clear
    this.enabled=enabled
    this.counter=counter
    this.drive=new Driving(motors.map,crowd.phys)
    life.deliveryTarget=()=>this.state.data.work?.kind==='lunch'?this.state.data.work.customer.id:undefined
    life.talk=r=>this.talk(r)
    crowd.pickup=()=>{
      const s=this.state.data.employment
      if(s?.phase==='working'&&!s.served&&!mealDue(s))return s.meal?9000000021:9000000018
    }
    crowd.cashier=()=>{
      const s=this.state.data.employment,m=this.clock()
      if(serviceNotice(s,m)||s?.phase==='working')return
      return s?.phase==='meal'?1:s?.reserve&&m>=860&&m<1320?26:54
    }
    life.counterLabel=q=>{
      if(q.till==='biryani')return this.tillLabel()
      if(box(q.product)){
        const stock=this.stock()
        const missing=shortage(stock,q.product)
        if(missing)return shortageCaption(missing,prices[q.product]*100)
      }
    }
    life.refill=()=>{
      if(this.state.refill(true))return true
      if(this.state.data.item)this.notify(label('connections.notice.your-bag-is-full-open-your-phone'))
      return false
    }
    life.charge=(type,q)=>{
      if(q.till==='biryani'){
        if(this.onShift()){this.shifts();return false}
        const issue=serviceNotice(this.state.data.employment,this.clock())
        if(issue){this.notify(issue);return false}
      }
      return this.buy(type,false,true,q)
    }
    for(const [x,z,place] of [[45.34,42.96,'Arts Quad'],[247.2,-244.65,'University Shops Plaza'],[35,-424,'UW Station']] as const){
      const r=[...crowd.seats.around(x,z,12)].filter(n=>n.terrace===undefined).sort((a,b)=>range(a,{x,z})-range(b,{x,z}))[0]
      if(r)this.stops.push({place,x:r.x,z:r.z,id:r.id})
    }
    const button=document.getElementById('phone')!
    button.onclick=()=>this.open?this.close(true):this.phone()
    window.addEventListener('keydown',e=>{
      if(this.surface&&(this.open||e.code==='KeyP'))return
      if(!enabled()||e.ctrlKey||e.metaKey||e.altKey)return
      if(e.code==='KeyP'||this.open){
        e.preventDefault();e.stopImmediatePropagation()
        if(e.repeat)return
        if(e.code==='Escape'||e.code==='KeyP')this.open?this.close(true):this.phone()
        else if(/^Digit[1-9]$/.test(e.code))this.panel.querySelectorAll('div button')[+e.code[5]-1]?.dispatchEvent(new MouseEvent('click'))
        else if(e.code==='Enter'||e.code==='Space')this.panel.querySelector<HTMLButtonElement>('button:focus')?.click()
        else if(e.code==='Tab'){
          const all=[...this.panel.querySelectorAll('button')]
          all[(all.findIndex(el=>el===document.activeElement)+(e.shiftKey?-1:1)+all.length)%all.length].focus()
        }
      }else if(!this.state.data.custody&&e.code==='KeyT'&&!e.repeat){if(this.crowd.encounters.carrying!==undefined)this.drop();else if(this.life.product)this.throwItem();else this.dropProp?.()}
    },true)
  }
  learning?:import('./learning.ts').Learning
  feedback?:import('./things/ui-framework/index.ts').Ui['feedback']
  private freshHint=false
  private dedicated=false
  get reservedPayment(){return this.dedicated}
  get balanceVisible(){return this.readouts?.visible?.()??false}
  surface?:(title?:string)=>void
  clock=()=>720
  refreshClock(){refreshClock(this.panel,this.clock())}
  private readouts?:{visible?:()=>boolean,payment:()=>number|undefined,wallet:(page:HTMLElement)=>()=>void}
  private removeDetails?:()=>void
  bindReadouts(hooks:NonNullable<Connections['readouts']>){
    if(this.readouts)throw Error('Readouts already bound')
    this.readouts=hooks
    return ()=>{
      if(this.readouts!==hooks)return
      this.readouts=undefined
      this.removeDetails?.();this.removeDetails=undefined
    }
  }
  private handsetRenderer?:HandsetRenderer
  bindHandsetIcons(render:HandsetRenderer){
    if(this.handsetRenderer)throw Error('Handset renderer already bound')
    this.handsetRenderer=render
    return {
      refresh:()=>{if(this.handsetRenderer===render)paintApps(this.panel,render)},
      remove:()=>{
        if(this.handsetRenderer!==render)return
        this.handsetRenderer=undefined
        paintApps(this.panel)
      }
    }
  }
  map=(_weather:boolean)=>{}
  get open(){return !this.panel.hidden}
  private advice=false
  private calling=0
  private reviewing=false
  close(voluntary=false){
    this.classifieds?.leave()
    const handset=this.open&&this.panel.classList.contains('handset')
    if(voluntary&&this.open)this.feedback?.('phone','close',handset?'phone-lower':'back')
    this.removeDetails?.();this.removeDetails=undefined
    this.voice?.close()
    this.mobile?.screen(false)
    this.devices.inspecting=undefined
    this.devices.pending=undefined
    this.devices.client="Phone"
    this.advice=this.reviewing=false
    this.calling=0
    if(this.exchange?.kind==='gift'&&this.exchange.unpack&&this.exchange.item===this.state.data.item){
      this.state.property?.equip(false)
      this.life.product=undefined
      this.life.portions=this.life.hotLines=0
    }
    this.exchange=undefined
    this.crowd.hold=undefined
    if(this.handsetRenderer)paintApps(this.panel)
    this.panel.className=''
    this.panel.hidden=true
    this.panel.removeAttribute('aria-labelledby')
    delete this.panel.dataset.page
    this.activity?.sync(this.activity.read().focus?.owner==='custody'?'custody':'phone',{focus:null})
    document.body.classList.remove('in-call')
    this.surface?.()
    this.clear()
  }
  show(title:Line,text:Lines,choices:Choice[],page?:string){
    const owner=this.state.data.custody?'custody':'phone'
    if(this.activity&&!this.activity.can(this.open?'menuChoice':'openMenu',{owner}).allowed)return
    this.removeDetails?.();this.removeDetails=undefined
    const raised=this.open&&this.panel.classList.contains('handset')
    const identity=page??alias(title),home=page==='phone-home'
    this.activity?.sync(owner,{focus:{owner,page:identity}})
    this.clear()
    this.panel.replaceChildren()
    this.panel.dataset.page=identity
    this.panel.dataset.textRevision=String(textRevision())
    const mast=document.createElement('strong'),body=document.createElement('p'),buttons=document.createElement('div')
    mast.id='phone-heading'
    this.panel.setAttribute('aria-labelledby',mast.id)
    bindLines(mast,title)
    if(text)bindLines(body,text)
    const quit=document.createElement('button')
    quit.textContent='×';bindLines(quit,label('ui-framework.menu.close'),'aria-label');quit.onclick=()=>this.close(true)
    for(const option of choices){
      const [name,run,danger]=option
      const b=document.createElement('button')
      const receipt=this.state.data.custody
      b.dataset.control=name
      if(option.app!==undefined)b.dataset.app=String(option.app)
      bindLines(b,option.field??name)
      b.onclick=()=>{if(!b.disabled&&(!this.activity||this.activity.can('menuChoice',{owner}).allowed)&&this.open&&this.panel.contains(b)&&receipt===this.state.data.custody){this.voice?.advance();run()
        if(!option.physical)this.feedback?.('choices',String(option.app??choices.indexOf(option)),option.field?.key==='phone.home.back'?'back':'select')}}
      if(danger)b.className='risk'
      buttons.append(b)
    }
    this.panel.append(mast,quit,body,buttons)
    if(home||this.panel.classList.contains('handset'))handset(this.panel,this.clock(),home,this.handsetRenderer)
    this.panel.scrollTop=0
    this.panel.hidden=false
    document.body.classList.add('in-call')
    if(this.surface)this.surface(mast.textContent!)
    else this.panel.focus({preventScroll:true})
    if(!raised&&this.panel.classList.contains('handset'))this.feedback?.('phone','present','phone-raise')
    if(page==='Wallet'&&this.readouts)
      this.removeDetails=this.readouts.wallet(this.panel.querySelector<HTMLElement>('.ui-pages')??this.panel)
  }
  home(text:Lines,choices:Choice[]){
    this.picnicShown={page:'phone-home',stamp:this.picnicStamp(false)}
    this.show(ref('phone.home.balance',{amount:cents(this.state.data.cash)}),text,choices,'phone-home')
  }
  private notice?:Reference
  notify(text:string|Reference,mirror=false){
    this.freshHint=!mirror
    this.message=alias(text);this.notice=typeof text==='string'?original(text):text
    this.until=this.p.elapsed+4
  }
  private hintVersion=-1
  private hintValue=''
  refreshHint(){
    const active=this.until>this.p.elapsed,field=active?this.notice??this.message:this.destination()
    const value=alias(field)
    if(this.hintValue!==value||this.hintVersion!==textRevision()){
      this.hintVersion=textRevision();this.hintValue=value
      bindLines(this.hint,field)
    }
    const hidden=!value||this.open
    if(this.hint.hidden!==hidden)this.hint.hidden=hidden
    if(!active)this.freshHint=false
    if(this.freshHint&&!hidden&&this.hint.getClientRects().length&&getComputedStyle(this.hint).visibility==='visible'){
      this.freshHint=false
      this.feedback?.('hud','hint','notification')
    }
  }
  near(r:Resident,d=3){
    return !r.seat&&Math.abs(this.p.y-r.y)<1&&range(this.p,r)<d&&this.life.visible(this.p,this.crowd.phys,r.x,r.y,r.z)
  }
  witnesses(exclude?:number){
    return this.crowd.selected.filter(r=>r.id!==exclude&&this.crowd.encounters.active.get(r.id)?.mode!=='down'&&this.near(r,13)).map(r=>r.id)
  }
  stockStamp?:()=>number
  stock(read=load){
    return read(this.state,this.stockStamp?.()??this.workDay()*1440+Math.floor(this.clock()),id=>
      this.crowd.encounters.active.has(id)||(this.crowd.flee.get(id)??0)>this.p.elapsed)
  }
  buy(type:Product,steal=false,collect=false,point?:import('./actions.ts').ActionPoint){
    const token=collect&&point?collecting.get(point):undefined
    if(token){
      if(this.activity?.read().hands||!this.activity?.can('use',{owner:'life',token,hands:1}).allowed)return false
    }else if(!this.allows('pickup','life',1))return false
    if(box(type)&&!this.state.data.item){
      const missing=shortage(this.stock(),type)
      if(missing){this.notify(ref('supply.stock.missing',{reason:shortageReasons[missing]}));return false}
    }
    const evidence=steal?this.perception?.prepare('purchase'):undefined
    const before=this.readouts?.payment()
    let bought
    this.dedicated=collect
    try{bought=this.state.purchase(type,steal,collect,point)}finally{this.dedicated=false}
    if(!bought){
      this.notify(this.state.data.item?label('connections.notice.your-bag-is-full-open-your-phone'):
        !steal&&this.state.data.cash<prices[type]?this.lunchBudget(true)??label('connections.notice.short-on-cash-check-phone-jobs'):
        steal&&!collect&&!this.state.data.custody&&this.state.property?.storage()===false?label('connections.notice.retrieve-backpack-for-take'):
        !collect&&!this.state.data.custody&&this.state.property?.roomForOrder(type)===false?label('connections.notice.backpack-full-for-order'):
        label('shifts.response.finish-other-duties-and-free-your-hands-first'))
      return false
    }
    if(!steal&&point)counterPaid(point,prices[type])
    if(steal)this.state.incident('Shoplifting',prices[type]*2,evidence?.()??this.witnesses())
    const paid=this.readouts?.payment()
    this.notify(!steal&&paid!==undefined&&before!==paid?ref('inventory.food.bought',{product:type}):
      ref('connections.hint.value-amount-left',{value:verbatim(this.state.data.history[0]),amount:Math.round((this.state.data.cash)*100)}),collect||paid!==before)
    return true
  }
  private takeNotice(){
    return this.atTill?.()&&serviceNotice(this.state.data.employment,this.clock())
  }
  private canTake(type:Product,point?:import('./actions.ts').ActionPoint,stock?:Stock){
    const {data,food,property}=this.state
    if(data.custody||data.item||this.drive.car||this.life.product||this.life.motion||this.life.reading||this.life.seat||
      !this.allows('pickup','life',1)||point&&point.product!==type||this.takeNotice()||
      box(type)&&shortage(stock??this.stock(previewStock),type))return false
    const item={type,left:portions[type],stolen:true}
    return food?.canTake(item,prices[type],point)??property?.canTake(item)??true
  }
  equip(){
    if(this.state.data.custody||!this.allows('pickup','life',1))return
    const item=this.state.data.item
    if(!item||this.life.product||this.life.reading||this.life.motion||this.drive.car)return
    if(this.state.property&&!this.state.property.equip(true))return
    this.life.product=item.type;this.life.portions=item.left;this.life.hotLines=0
    this.activity?.sync('life',{hands:{kind:'food',id:item.type,owner:'life',hands:1}})
  }
  remove(){
    this.activity?.sync('life',{hands:null})
    this.life.product=undefined;this.life.portions=this.life.hotLines=0
    delete this.state.data.item
    this.state.save()
  }
  private summary(){
    const {custody:c,data:d}=this.state,r=c.receipt!,w=c.message
    const product=d.item?.type
    const lines:Line[]=[product?()=>ref('custody.summary.food',{
      food:literal(phrase(ref('inventory.food.name',{product})))
    }):label('custody.summary.phone')]
    if(w){
      const amount=cents(w.fee)
      if(r.reply==='pending')lines.push(ref('custody.summary.call',{
        name:literal(firstName(w.customer.id)),seconds:Math.max(0,Math.ceil(r.deadline)),amount}))
      else if(r.reply==='confirmed')lines.push(ref('connections.speech.i-can-wait-amount-job-kept',{amount}))
      else lines.push(ref(r.reply==='refused'?'custody.summary.refusal':'custody.summary.lost',{amount}))
    }
    lines.push(r.escaped?label('custody.summary.reclaim'):ref('custody.summary.timer',{seconds:Math.ceil(r.remaining)}))
    if(r.attempted&&!r.escaped)lines.push(label('custody.summary.penalty'))
    return lines
  }
  review(){
    const c=this.state.custody,r=c.receipt
    if(!r)return
    this.advice=false
    this.calling=0
    this.reviewing=true
    const choices:Choice[]=[choice(label('connections.choice.call-legal-aid'),()=>{
      this.advice=true
      this.show(label('connections.page.legal-aid-clocks-paused'),
        [label(r.escaped?'custody.advice.escaped':'custody.advice.held'),...this.summary()],
        [choice(label('connections.choice.end-call'),()=>this.review())])
    })]
    if(r.reply==='pending'&&c.message)choices.push(choice(ref('connections.button.call-name',{name:verbatim(firstName(c.message.customer.id))}),()=>{
      this.calling=1
      this.show(label('connections.page.calling-customer'),
        label('connections.dialogue.asking-for-more-time'),[choice(label('connections.choice.hang-up'),()=>this.review())])
    }))
    choices.push(choice(r.escaped?label('connections.choice.check-in'):label('connections.choice.wait-for-release'),()=>{
      if(r.escaped)c.release()
      else c.advance(r.remaining)
      this.close()
      this.notify(this.state.data.history[0])
    }))
    if(!r.attempted)choices.push(choice(label('connections.choice.review-escape'),()=>{
      this.show(label('connections.page.fictional-escape-check'),
        ref('connections.line.value-one-attempt',
        {value:verbatim(c.message?.stamp?'Courier stamp available. Leaving forfeits the job.':
        'No courier stamp. Trying adds 5s.')}),[
        choice(label('connections.choice.try-escape'),()=>{
          c.attempt()
          if(r.escaped){
            // Restraint changes clear focus. Apply this one before opening Check in.
            this.close()
            this.activity?.sync('custody',{restraint:'free'})
          }
          this.review()
        },{},true),choice(label('phone.home.back'),()=>this.review())])
    }))
    this.show(r.escaped?label('connections.page.check-in-pending'):
      label('connections.page.custody-property-receipt'),
      this.summary(),choices,r.escaped?'check-in':'custody-review')
  }
  reviewTick(dt:number){
    const c=this.state.custody,r=c.receipt
    if(!r||this.advice||!Number.isFinite(dt)||dt<=0)return
    if(this.open&&!this.reviewing)this.close()
    const pending=r.reply==='pending'
    c.advance(dt)
    if(!c.receipt){
      this.close()
      this.notify(this.state.data.history[0])
    }else if(this.calling&&(this.calling-=dt)<=0){
      c.call()
      this.review()
    }else if(this.reviewing&&!this.calling){
      if(pending&&r.reply!=='pending')this.review()
      else if(this.panel.dataset.page==='custody-review'){
        const p=this.panel.querySelector('p')!,text=this.summary()
        if(p.textContent!==text.map(t=>typeof t==='string'?t:phrase(typeof t==='function'?t():t)).join('\n'))bindLines(p,text)
      }
    }
  }
  groupMessages?:()=>undefined|(()=>void)
  private picnicShown?:{page:string,stamp:string}
  private picnicStamp(detail:boolean){
    const s=this.state.data.picnic
    if(!s||s.checked)return ''
    if(!detail)return 'available'
    const status=s.permit==='confirmed'?`confirmed/${s.helper}`:`${s.permit}/${s.loose}/${s.bag}`
    return s.trip==='pending'?status+'/trip':status
  }
  private showPicnic(){
    const s=this.state.data.picnic
    if(!s||s.checked){this.phone();return}
    const {permit,loose,bag,helper,trip}=s,status:Line[]=[]
    if(permit==='confirmed'){
      status.push(label('picnic-view.phone.confirmed'))
      if(helper)status.push(ref('picnic-view.phone.helper',{person:literal(helper)}))
    }else status.push(ref(permit==='cancelled'?'picnic-view.phone.cancelled':'picnic-view.phone.closed',{loose,bag}))
    if(trip==='pending')status.push(label('picnic-view.phone.trip'))
    const page='east-gazebo'
    this.picnicShown={page,stamp:this.picnicStamp(true)}
    this.show(label('connections.page.east-gazebo'),status,[choice(label('phone.home.back'),()=>this.phone())],page)
  }
  private refreshPicnic(){
    const shown=this.picnicShown
    if(!shown||!this.open||this.panel.dataset.page!==shown.page||this.devices.client!=='Phone')return
    const detail=shown.page==='east-gazebo',d=this.state.data
    if(shown.stamp===this.picnicStamp(detail)||d.custody||d.devices?.left||d.devices?.revoked||this.state.property?.online('phone')===false)return
    const focused=this.panel.querySelector<HTMLButtonElement>('button:focus')
    if(detail)this.showPicnic()
    else this.phone()
    if(focused)[...this.panel.querySelectorAll('button')].find(b=>b.dataset.control===focused.dataset.control)?.focus()
  }
  phone(){
    if(!this.enabled())return
    if(this.state.data.custody)return this.review()
    if(!this.open)this.reversePropReach?.()
    if(this.out||this.activity&&!this.activity.can(this.open?'menuChoice':'openMenu',{owner:'phone'}).allowed)return
    if((this.state.data.devices?.left||this.state.data.devices?.revoked)&&this.atTill())return this.shifts()
    if(this.devices.access())return
    if(this.devices.client!=='Phone')this.mobile?.screen(false)
    if(this.drive.car)this.drive.braking=true
    const d=this.state.data,c=this.drive.car,shop=!c&&this.counter()
    const choices:Choice[]=[
      choice(label(d.work?'phone.home.current':'phone.home.jobs'),()=>this.jobs(),{app:0}),
      choice(label('wallet-and-id-cards.account.title'),()=>this.wallet(),{app:1}),
      choice(label('phone.home.listings'),()=>this.listings(),{app:2}),
      choice(label('phone.home.map'),()=>{this.close();this.map(false)},{app:3}),
      choice(label('phone.home.weather'),()=>{this.close();this.map(true)},{app:4}),
      choice(label('phone.home.activity'),()=>this.show(label('phone.home.activity'),historyLines(d),
        [choice(label('phone.home.back'),()=>this.phone())],'activity'),{app:5})
    ]
    const messages=this.groupMessages?.()
    if(messages)choices.push(choice(label('phone.home.groups'),messages))
    if(this.crowd.encounters.carrying!==undefined&&!c)choices.push(choice(label('phone.home.satchel'),()=>{this.close();this.drop()},{physical:true}))
    if(d.item&&!c&&!this.life.motion&&!this.life.reading&&!this.life.seat){
      if(this.life.product)choices.push(choice(ref('inventory.food.throw',{product:d.item.type}),()=>{this.close();this.throwItem()},{physical:true}))
      else if(this.allows('pickup','life',1)&&(!this.state.property||this.state.property.canUnpack())){
        const item=d.item
        choices.push(choice(ref('inventory.food.unpack',{product:item.type}),()=>{
          if(d.item===item&&!this.life.seat)this.equip()
          this.close()
        },{physical:true}))
      }
    }
    const stock=shop&&box(shop)?this.stock(previewStock):undefined
    const currentOrder=stock?counterOffer(stock,d.supply??null):undefined
    if(shop&&this.canTake(shop,this.servicePoint?.(),stock))choices.push(choice(label('phone.home.take'),()=>{
      const issue=this.takeNotice()
      if(issue)this.notify(issue)
      else if(currentOrder&&!currentOrder(this.stock()))this.notify(label('connections.notice.order-changed-check-the-counter-again'))
      else if(this.counter()===shop){
        const point=this.servicePoint?.()
        if(this.state.property?.storage()===false)this.notify(label('connections.notice.retrieve-backpack-for-take'))
        else if(this.canTake(shop,point)&&this.buy(shop,true,false,point))this.equip()
      }
      this.close()
    },{physical:true},true))
    const car=!c&&this.drive.nearby(this.p)
    if(car&&!car.build&&!trafficKey(car.parking!.key)&&this.canDrive()){
      const front=()=>{
        if(!this.passage?.bound(car))return
        const door=this.passage.preview(car)
        return door&&!door.unsupported&&!door.locked?door:null
      }
      const offered=front()
      if(offered!==null)choices.push([names[car.body],()=>{
        const selected=front()
        if(selected===null||offered&&!selected){
          this.close()
          this.notify(label('connections.notice.stop-where-there-is-room-by-a-door'))
          return
        }
        this.vehicle(car,selected)
      }])
    }
    const picnic=d.picnic
    if(picnic&&!picnic.checked)choices.push(choice(label('phone.home.art'),()=>this.showPicnic()))
    if((d.health||this.damage?.needsCare)&&this.recovery)choices.unshift(choice(label('phone.home.recovery'),this.recovery,{physical:true}))
    if(this.learning)choices.push(choice(label('phone.home.timetable'),()=>this.learning!.page()))
    this.devices.options(choices)
    if(this.devices.client==='Phone')this.numbers?.options(choices)
    const summary=d.work?this.destination():d.reports?ref('phone.home.owed',{amount:cents(d.owed)}):
      d.item?this.state.food?.inspect()??ref('inventory.food.bag',{product:d.item.type}):label('phone.home.available')
    if(this.devices.client==='Phone'){
      this.mobile?.options(choices)
      this.projectOptions?.(choices)
      this.mail?.options(choices)
      return this.mobile?this.mobile.open(choices,summary):this.home(summary,choices)
    }
    this.mail?.options(choices)
    this.show(ref(this.devices.client==='Laptop'?'city.dialog.laptop':'city.dialog.computer',{amount:cents(d.cash)}),summary,choices)
  }
  wallet(){
    const d=this.state.data,choices=[choice(label('phone.home.back'),()=>this.phone())]
    const lines=historyLines(d,5)
    if(d.owed)lines.unshift(ref('wallet.history.due',{amount:cents(d.owed)}))
    const payable=()=>cents(Math.min(d.owed,d.cash)),amount=payable()
    if(amount>0)choices.unshift(choice(ref('wallet.history.repay',{amount}),()=>{
      if(payable()===amount)this.state.repay()
      this.wallet()
    }))
    this.show(ref('wallet-and-id-cards.account.total',{amount:cents(d.cash)}),lines,choices,'Wallet')
  }
  listings(onRefusal?:(reason:Line)=>void){
    if(!this.remote(onRefusal))return
    const d=this.state.data
    const occupied=this.passage?.passengerCar
    const car=[...this.motors.map.around(this.p.x,this.p.z,250)].filter(c=>c!==occupied&&c.parking&&!c.build&&!trafficKey(c.parking.key)).sort((a,b)=>range(this.p,a)-range(this.p,b))[0]
    const vehicle=car&&{value:verbatim(names[car.body]),direction:verbatim(this.bearing(car))}
    const shop=this.crowd.phys.plan.layouts.find(l=>l.b.ref==='HLTH')
    const cafe=shop&&healthWorld(27.26,45.566)
    this.show(label('connections.page.waterloo-local-listings'),[
      cafe?ref('connections.line.health-cafe-direction',{direction:verbatim(this.bearing({x:cafe[0],z:cafe[1]}))}):
        fixed('connections.line.food-counters-university-shops-plaza'),
      !vehicle?fixed('connections.line.no-parked-cars-nearby'):
        d.taken.includes(car.parking!.key)?ref('connections.line.stolen-car',vehicle):
        d.keys.includes(car.parking!.key)?ref('connections.line.member-car',vehicle):
        ref('connections.line.car-access',{...vehicle,amount:1200}),
      ref('connections.line.courier-work-count-orders-completed',{count:d.jobs})
    ],[choice(label('phone.home.jobs'),()=>this.jobs()),choice(label('phone.home.back'),()=>this.phone()),choice(label('connections.choice.used-laptops'),()=>this.devices.search(true)),choice(label('connections.choice.used-phones'),()=>this.devices.search(false)),choice(label('connections.choice.search-by-location'),()=>this.devices.nearby()),...this.classifieds?[choice(ref('city.dialog.original',{value:verbatim('Classifieds')}),this.classifieds.open)]:[]])
  }
  private direction(q:Point){
    const angle=wrap(Math.atan2(this.p.x-q.x,this.p.z-q.z)-this.cam.yaw)
    const arrow=literal(['↑','↖','←','↙','↓','↘','→','↗'][(8+Math.round(angle*4/Math.PI))%8])
    return {arrow,distance:Math.round(range(this.p,q))}
  }
  bearing(q:Point){
    return english(ref('connections.job.bearing',this.direction(q)))
  }
  target(){return alias(this.destination())}
  private expiredLunch(){
    const {item,work}=this.state.data
    return work?.kind==='lunch'&&unopenedOrder(item)&&!item.exchange&&this.state.food?.expired()
  }
  private lunchBudget(atCounter=false){
    const {work,item,cash,people,custody}=this.state.data
    if(custody||work?.kind!=='lunch'||item||(people[work.customer.id]?.trust??0)<0)return
    const minimum=Math.min(...Object.values(prices))
    if(cash<minimum)return ref('connections.job.minimum-order',{amount:cents(minimum)})
    if(atCounter&&cash>=prices.drink)return ref('connections.notice.cheaper-drink',{amount:cents(prices.drink)})
  }
  private destination(){
    if(this.state.data.custody)return ''
    const {work:w,item,people}=this.state.data
    if(!w)return ''
    if(w.kind==='lunch'&&(people[w.customer.id]?.trust??0)>=0){
      if(!item)return this.lunchBudget()??label('connections.job.buy')
      if(!unopenedOrder(item))return label('connections.job.clear-item')
      if(this.expiredLunch())return label('connections.job.replace-expired')
    }
    const q=w.collected?w.customer:w.from!
    return ref('connections.job.destination',{name:literal(firstName(q.id)),place:literal(q.place),...this.direction(q)})
  }
  workers:Workplace['people']=[]
  workDay=()=>0
  waitUntil?:(stamp:number,reason:string)=>boolean
  elapse?:(minutes:number,reason:string)=>boolean
  setMinute=(_minute:number)=>{}
  otherDuty=()=>false
  atTill=()=>false
  private workplace():Workplace{
    const d=this.state.data
    const id=this.crowd.pickup()
    const customer=id&&this.crowd.selected.find(r=>r.id===id&&r.actor?.person.group.visible&&this.near(r,2.8)&&
      !this.crowd.encounters.active.has(r.id)&&(d.people[r.id]?.trust??0)>=0)
    return {customer:customer?id:undefined,day:this.workDay(),minute:this.clock(),people:this.workers,here:this.atTill(),
      inCar:!!(this.drive?.car||this.passage?.passengerCar),
      busy:!this.allows('work','work',1)||!!(d.custody||d.work||d.item||this.crowd.encounters.carrying!==undefined)}
  }
  private onShift(){
    return ['training','booked','working','meal'].includes(this.state.data.employment?.phase??'')
  }
  private tillLabel(){
    const s=this.state.data.employment
    if(s?.phase==='working')return promptText(mealDue(s)?'interaction.till.relief':
      s.served?'interaction.till.resume':
      s.ticket?'interaction.till.ring':'interaction.till.next')
    if(this.onShift())return promptText('interaction.till.check')
    const issue=serviceNotice(s,this.clock())
    return issue?caption(issue):(s?.reserve&&this.clock()>=860&&this.clock()<1320?{...promptText('interaction.till.order'),order:true,relief:true}:undefined)
  }
  private shiftShown?:{page:string,phase:string,stamp:number,training?:ReturnType<typeof trainingWindow>}
  private refreshShift(){
    const focused=this.panel.querySelector<HTMLButtonElement>('button:focus')
    this.shifts()
    if(focused)[...this.panel.querySelectorAll('button')].find(b=>b.dataset.control===focused.dataset.control)?.focus()
  }
  shifts(){
    if(this.state.data.custody)return
    const page=shiftPage(this.state,this.workplace())
    const {phase,day,minute}=this.state.data.employment!,stamp=day*1440+minute
    const choices:Choice[]=[]
    for(const [label,field] of page.fields)choices.push(choice(field,()=>{
      const current=shiftPage(this.state,this.workplace())
      const run=current.choices.get(label)
      if(!run){this.shifts();return}
      const d=this.state.data,s=d.employment!,before=s.day*1440+s.minute
      // A minute's drift can turn the displayed ten-minute wait into a missed shift.
      if(field.key==='shifts.button.wait-10-minutes'&&before!==stamp){this.refreshShift();return}
      // Once the wallet is connected it owns the cash, and the city can only read it.
      const undo={employment:structuredClone(s),...this.state.money?{}:{cash:d.cash},history:d.history.slice(),historyText:d.historyText?.slice()}
      s.reply='';delete s.replyFields
      const original=this.panel.firstElementChild,originalPage=this.panel.dataset.page
      run()
      const changedTime=s.day*1440+s.minute!==before
      if(changedTime){
        if(this.waitUntil){
          if(!this.waitUntil(s.day*1440+s.minute,'shift')){
            const {employment,history,historyText}=d,wage=wageEvent(undo.employment)
            Object.assign(d,undo)
            // A refused wait takes back the wage with the work. If the wallet can't, keep both.
            if(s.receipts.length>undo.employment.receipts.length&&this.state.money&&!this.state.money.reverse(wage))
              Object.assign(d,{employment,history,historyText})
            else if(this.drive?.car)shiftWaitRefused(undo.employment,'driver')
            else if(this.crowd.phys?.riding||this.life?.commute?.aboard)shiftWaitRefused(undo.employment,'transit')
          }
        }else this.setMinute(s.minute)
      }
      this.crowd.next=0
      decided(d,undo.employment.phase)
      this.state.save()
      // A wait can shut down the handset or replace even a same-named page.
      if(changedTime&&(!this.open||this.panel.dataset.page!==originalPage||this.panel.firstElementChild!==original))return
      this.shifts()
    }))
    choices.push(choice(label('connections.choice.leave'),()=>this.close()))
    this.shiftShown=phase==='training'?{page:'shift-training',phase,stamp,training:trainingWindow(this.state.data.employment!)}:
      phase==='booked'||phase==='vacancy'||phase==='offer'||phase==='reserve'||phase==='working'||phase==='meal'?
        {page:'shift-booking',phase,stamp}:undefined
    this.show(page.heading,page.body,choices,this.shiftShown?.page)
  }
  jobs(){
    if(this.state.data.custody)return
    const d=this.state.data,w=d.work
    if(w){
      const participant=d.people[(w.collected?w.customer:w.from!).id]
      this.show(ref('connections.heading.courier-amount-fee',{amount:Math.round((w.fee)*100)}),[this.destination(),
        participant&&participant.trust<0?label(participant.hits>1?'connections.job.cancel-message':
          d.owed?'connections.job.settle-apologize':'connections.job.apologize'):
        w.kind==='lunch'?label('connections.job.delivery'):
        ref(w.collected?'connections.job.relay':'connections.job.collect',{name:literal(firstName(w.customer.id))})],[
        choice(label('connections.choice.track-job'),()=>this.close()),choice(label('connections.choice.shifts'),()=>this.shifts()),choice(label('connections.choice.cancel-job'),
          ()=>{
            const key=this.notice?.key
            if(w.kind==='message'&&w.collected&&key==='connections.hint.find-name')this.until=0
            if(w.kind==='lunch'&&(key==='connections.job.minimum-order'||key==='connections.notice.cheaper-drink'||
              key==='connections.job.replace-expired'))this.until=0
            delete d.work
            this.state.record(label('connections.history.cancelled-job'))
            this.phone()
          },{},true)])
      return
    }
    if(!this.remote())return
    const contacts=this.stops.filter(r=>(d.people[r.id]?.trust??0)>=0)
    const choices:Choice[]=[]
    const a=contacts[d.jobs%contacts.length],b=contacts[(d.jobs+1)%contacts.length]
    const available=(c:Contact)=>!this.state.lunch(c.id)&&(this.state.food?.canReceive(c.id)??true)
    const hungry=contacts.filter(available)
    const customer=hungry[d.jobs%hungry.length]
    const show=(reason?:Line)=>this.show(ref('connections.heading.courier-count-completed',{count:d.jobs}),[
      ...reason?[reason]:[],
      customer&&!d.reports?ref('connections.line.food-to-place-amount-plus-costs',
        {place:verbatim(customer.place),amount:Math.round(((8+Math.min(6,d.jobs)))*100)}):
        d.reports?fixed('connections.line.settle-reports-to-resume-food-deliveries'):
        fixed('connections.line.no-food-requests-right-now'),
      contacts.length>1?ref('connections.line.place-to-place1-no-purchase-needed',{place:verbatim(a.place),place1:verbatim(b.place)}):
        fixed('connections.line.talk-to-residents-to-rebuild-trust')
    ],choices)
    if(customer&&!d.reports)choices.push(choice(label('connections.choice.food-delivery'),()=>{if(!this.remote(show))return;if(available(customer))this.state.order(customer);this.jobs()}))
    if(contacts.length>1)choices.push(choice(label('connections.choice.carry-a-message'),()=>{if(!this.remote(show))return;this.state.order(b,a);this.jobs()}))
    choices.push(choice(label('connections.choice.shifts'),()=>this.shifts()),choice(label('phone.home.back'),()=>this.phone()))
    show()
  }
  facing(r:Resident){
    const yaw=Math.atan2(this.p.x-r.x,this.p.z-r.z)
    return this.near(r,2.4)&&Math.cos(yaw-this.p.heading)>.55&&Math.cos(yaw-this.cam.yaw)>.4&&
      !this.crowd.encounters.active.has(r.id)&&!this.out&&!this.drive.car&&!this.life.seat&&
      (this.crowd.flee.get(r.id)??0)<=this.p.elapsed
  }
  talk(who:Resident,memoryLine?:string,readout?:Line[]){
    let line:string|Line[]|undefined=memoryLine
    if(this.state.data.custody)return
    const r=this.crowd.selected.find(r=>r.id===who.id)
    if(!r||this.crowd.encounters.active.has(r.id)||!this.near(r)||this.drive.car||this.life.seat){this.close();return}
    if(!line&&this.offerCare?.(r))return
    this.devices.inspecting=undefined
    const id=r.id,d=this.state.data,mem=this.state.remember(id),w=d.work
    const opening=this.crowd.hold!==id||!this.open
    if(opening&&!line)line=this.propertyRequest?.(id)
    this.crowd.hold=id
    this.p.heading=Math.atan2(this.p.x-r.x,this.p.z-r.z)
    const greeting=this.state.reply(id)
    const felt=greeting==='wary'||greeting==='intro'?undefined:this.feelings?.greet(id)
    const reply=felt??(greeting==='wary'?fixed('connections.speech.please-give-me-some-space'):
      greeting==='friendly'?fixed('connections.speech.good-to-see-you-again-thanks-for-helping-out'):
      greeting==='returning'?fixed('connections.speech.hey-you-re-back-how-s-it-going'):
      ref('connections.speech.hey-i-m-name-what-s-up',{name:verbatim(firstName(id).split(' ')[0])}))
    mem.met=true
    const choices:Choice[]=[]
    let speech=line?undefined:reply
    if(!line&&id===customer&&mem.trust>=0&&d.supply&&mem.riceOrder===d.supply.start){
      speech=fixed('connections.speech.i-got-the-last-rice-box-from-that-pot')
      line=english(speech)
    }
    if(id===steward&&mem.trust>=0&&atPickup(r)){
      const s=this.stock(),parcel=cargo(s),minute=s.minute,current=stockOffer(s)
      const present=()=>{
        const person=this.crowd.selected.find(n=>n.id===id)
        return person&&this.crowd.hold===id&&this.facing(person)&&atPickup(person)&&
          range(this.p,person)<=1.1&&mem.trust>=0&&current(this.stock())
      }
      const interrupted=()=>{this.close();this.notify(label('connections.notice.handoff-interrupted-talk-to-lin-again'))}
      const request=parcel==='rice'?fixed('connections.speech.i-need-someone-to-check-the-rice-delivery'):
        parcel==='organics'?fixed('connections.speech.the-hauler-needs-the-spoiled-fries'):
        parcel?fixed('connections.speech.frozen-cases'):
        s.rival&&!s.ready?fixed('connections.speech.sold-out'):
        fixed('connections.speech.i-m-watching-the-deliveries-for-lazeez')
      if(!line){
        speech=request
        readout=[request,...kitchenLines(s)]
        line=readout.map(alias).join('\n')
      }
      if(range(this.p,r)>1.1){
        const closer=english(fixed('connections.speech.step-closer-to-check-in'))
        if(readout)readout.push(closer.slice(1)) // bindLines supplies the leading newline.
        line+=closer
      }
      else if(parcel)choices.push(choice(label('connections.choice.offer-to-help'),()=>{
        if(!present())return interrupted()
        this.show(label('connections.page.lin'),ref('connections.line.thanks-can-you-check-the-parcel-manifest',{parcel:verbatim(parcel)}),[
          choice(label('connections.choice.sign-manifest'),()=>{
            if(!present()||!transfer(this.state,s,parcel))return interrupted()
            const status=kitchenLines(s)
            this.talk(r,[this.state.data.history[0],...status.map(english)].join('\n'),[...historyLines(this.state.data,1),...status])
          }),choice(label('connections.choice.decline'),()=>this.close())])
      }))
      const delta=nextStop(s)-minute
      if(range(this.p,r)<=1.1)choices.push(choice(ref('connections.button.wait-count-min',{count:delta}),()=>{
        if(!present())return interrupted()
        const target=s.start+minute+delta
        if(this.elapse)this.elapse(delta,'supply')
        else this.setMinute(target%1440)
        this.talk(r)
      }))
    }
    if(w&&(w.collected?w.customer.id:w.from?.id)===id&&mem.trust>=0){
      choices.push(choice(!w.collected?label('connections.choice.collect-message'):
        w.kind==='lunch'?label('connections.choice.deliver-order'):
        label('connections.choice.pass-on-message'),
        ()=>{
        if(d.work!==w||!this.facing(r)){this.close();this.notify(label('connections.notice.face-me-so-we-can-talk'));return}
        if(mem.trust<0){this.talk(r,english(fixed('connections.reply.i-don-t-trust-you-with-this')));return}
        if(!w.collected){
          if(this.state.handoff(id))this.notify(ref('connections.hint.find-name',{name:verbatim(firstName(w.customer.id))}))
          this.close()
          return
        }
        if(w.kind==='lunch'&&!unopenedOrder(d.item)){
          this.talk(r,english(fixed('connections.reply.i-need-an-untouched-order-with-a-receipt')));return
        }
        if(this.expiredLunch()){
          const field=label('connections.job.replace-expired')
          this.talk(r,alias(field),[field]);return
        }
        const unpack=!this.life.product
        if(w.kind==='lunch'){
          if(range(this.p,r)>1.12){this.close();this.notify(label('connections.notice.step-closer-to-hand-over-the-order'));return}
          if(unpack&&this.state.property?.storage()===false){
            const field=label('device-services.reply.retrieve-backpack')
            this.talk(r,alias(field),[field]);return
          }
          this.equip()
        }
        const from=unpack||w.kind==='message'?undefined:this.life.hands.held?.getWorldPosition(new Vector3())
        this.exchange={id,kind:w.kind,job:w,start:this.p.elapsed,item:d.item,unpack,from,stamp:this.state.food?.stamp()}
        if(w.kind==='message')this.crowd.greeting={id,time:this.p.elapsed}
        this.show(firstName(id),
          w.from?ref('connections.line.meeting-confirmed',
          {name:verbatim(firstName(w.from.id)),place:verbatim(w.from.place)}):
          label('connections.dialogue.thanks-let-me-cover-the-receipt-and-your-fe'),[choice(label('connections.choice.leave'),()=>this.close())])
      }))
    }
    if(mem.trust<0)choices.push(choice(label('connections.choice.apologize'),()=>{
      if(!this.state.apologize(id)){this.talk(r,english(fixed('connections.reply.sorry-isn-t-enough-right-now')));return}
      this.talk(r,english(fixed('connections.reply.all-right-give-me-a-minute')))
    }))
    else choices.push(choice(label('connections.choice.what-are-you-up-to'),()=>this.ask(r)))
    if(this.crowd.encounters.carrying===id)choices.push(choice(label('connections.choice.return-satchel'),()=>{
      if(this.near(r)&&this.crowd.encounters.carrying===id){
        this.close()
        if(!this.near(r,1.1))return this.notify(label('connections.notice.move-closer-to-return-the-satchel'))
        this.until=0
        this.satchels.begin(this.p,id,true)
      }
    }))
    const item=d.item
    const giftAccessible=()=>!!this.life.product||this.state.property?.storage()!==false
    if(item&&giftAccessible()&&this.state.canShare(id,item,w)){
      const type=item.type
      choices.push(choice(ref('inventory.food.offer',{product:type}),()=>{
        if(this.exchange||this.crowd.hold!==id)return
        if(!this.facing(r)||range(this.p,r)>1.12||item.type!==type||!this.state.canShare(id,item,w)){
          this.close();this.notify(label('connections.notice.step-closer-and-check-your-order'));return
        }
        if(!giftAccessible()){
          const field=label('device-services.reply.retrieve-backpack')
          this.talk(r,alias(field),[field]);return
        }
        const unpack=!this.life.product
        this.equip()
        const from=unpack?undefined:this.life.hands.held?.getWorldPosition(new Vector3())
        this.exchange={id,kind:'gift',job:w,start:this.p.elapsed,item,unpack,from,stamp:this.state.food?.stamp()}
        this.show(firstName(id),label('connections.dialogue.for-me-i-d-love-that'),[choice(label('connections.choice.leave'),()=>this.close())])
      }))
    }
    this.devices.conversation(r,choices)
    if(mem.trust>=0&&this.games?.known(id))choices.push(this.about(r))
    if(!line&&mem.trust>=0)choices.push(choice(label('connections.choice.ask-directions'),()=>{
      if(w){
        const field=this.destination()
        return this.talk(r,alias(field),[field])
      }
      this.talk(r,english(ref('connections.reply.plaza-directions',{direction:verbatim(this.bearing({x:268,z:-239}))})))
    }))
    choices.push(choice(label('connections.choice.leave'),()=>this.close()))
    this.state.residents?.line(id,line??greeting,opening)
    this.state.save()
    if(!line)this.numbers?.topic(id,choices,()=>this.speaking(r))
    if(!line)this.dating?.topic(id,choices,()=>this.speaking(r))
    if(!line)this.classifieds?.topic?.(id,choices,()=>this.speaking(r))
    if(!line)this.makerTopic?.(r,choices,()=>this.speaking(r),opening)
    if(readout)line=readout
    this.show(ref('connections.heading.resident',{name:literal(firstName(id)),
      trust:mem.trust<0?'wary':mem.trust?'friendly':'nearby'}),line??reply,choices)
    if(speech&&r.actor)this.voice?.turn(r.actor.person,speech,()=>this.speaking(r))
  }
  private speaking(r:Resident){
    const current=this.crowd.selected.find(person=>person.id===r.id)
    return !!current&&!this.state.data.custody&&this.crowd.hold===r.id&&
      !this.out&&!this.drive.car&&!this.life.seat&&!this.crowd.encounters.active.has(r.id)&&
      (this.crowd.flee.get(r.id)??0)<=this.p.elapsed&&this.near(current)
  }
  ask(r:Resident){
    if(!this.near(r)||this.crowd.encounters.active.has(r.id)){this.close();return}
    const d=this.state.data,trait=character(r.id),name=firstName(r.id)
    const colleague=this.stops.filter(c=>c.id!==r.id&&range(c,r)>60&&this.state.remember(c.id).trust>=0)
      .sort((a,b)=>range(a,r)-range(b,r))[0]
    const stationary=!r.route&&r.terrace===undefined&&r.id>=100000&&r.id<200000
    const friend={id:r.id,x:r.x,z:r.z,place:this.stops.find(c=>c.id===r.id)?.place??'our meeting spot'}
    const choices:Choice[]=[]
    let line=r.action==='counter'?fixed('connections.speech.at-counter'):
      this.crowd.dogs.visible.has(r.id)?fixed('connections.speech.dog-walk'):
      r.action==='typing'||r.action==='study'?fixed('connections.speech.lab-report'):
      r.action==='reading'?fixed('connections.speech.reading'):
      r.action==='dining'?fixed('connections.speech.having-a-bite-before-heading-back'):
      r.route?fixed('connections.speech.running-late'):
      fixed('connections.speech.waiting')
    const decide=this.numbers?.offer(r.id,'job')
    const trade=decide?english(fixed('connections.speech.and-trade-numbers')):''
    const agree=(customer:Contact,from:Contact|undefined,reply:string)=>{
      const current=this.crowd.selected.find(person=>person.id===r.id)
      if(current&&this.facing(current)&&(!this.numbers||this.speaking(current))){
        const phone=decide?.()
        if(this.state.order(customer,from,phone))this.notify(reply+(this.numbers?.finish(phone)??''))
      }
      this.close()
    }
    const lunch=this.state.lunch(r.id)
    if(lunch&&trait.interest<.4){
      line=ref('connections.speech.lunch-received',{item:verbatim(foods[lunch])})
    }else if(stationary&&!d.work&&!d.reports&&this.state.remember(r.id).trust>=0&&r.action!=='dining'){
      if(trait.interest<.4){
        line=fixed('connections.speech.skipped-lunch')
        choices.push(choice(label('connections.choice.i-could-pick-something-up'),()=>{
          this.show(name,ref('connections.line.lunch-request',{amount:Math.round(((8+Math.min(6,d.jobs)))*100)}),[
            choice(ref('connections.button.i-ll-bring-it-back-here-trade',{trade:verbatim(trade)}),
              ()=>agree(friend,undefined,english(ref('connections.agreement.bring-the-unopened-order-back-to-name',{name:verbatim(name)})))),
            choice(label('connections.choice.maybe-another-time'),()=>this.close())])
        }))
      }else if(trait.interest<.73&&this.state.remember(r.id).relayed){
        line=fixed('connections.speech.message-delivered')
      }else if(trait.interest<.73&&colleague){
        line=ref(this.numbers?'connections.speech.relay':'connections.speech.dead',{
          name:literal(firstName(colleague.id)),place:literal(colleague.place)})
        choices.push(choice(label('connections.choice.i-m-heading-that-way'),()=>{
          this.show(name,
            ref('connections.line.delivery-fee',
            {amount:Math.round(((4+Math.round(range(friend,colleague)/85)))*100)}),[
            choice(ref('connections.button.i-ll-pass-it-on-trade',{trade:verbatim(trade)}),
              ()=>agree(colleague,
              friend,english(ref('connections.agreement.collect-the-message-from-name-for-name1',{name:verbatim(name),name1:verbatim(firstName(colleague.id))})))),choice(label('connections.choice.i-can-t-promise-that'),()=>this.close())])
        }))
      }
    }
    choices.push(...this.parting(r))
    const {text,speech}=this.state.remember(r.id).trust>=0&&this.feelings?.answer(r.id,line)||{text:line,speech:line}
    this.show(name,text,choices)
    if(r.actor)this.voice?.turn(r.actor.person,speech,()=>this.speaking(r))
  }
  private about(r:Resident){
    return choice(label('sports-rules.talk.ask'),()=>this.answer(r,()=>this.games?.next(r.id),()=>[this.about(r)]))
  }
  private parting(r:Resident){
    const choices=[choice(label('phone.home.back'),()=>this.talk(r)),choice(label('connections.choice.see-you-around'),()=>this.close())]
    if(this.pastimes?.known(r.id)&&this.state.remember(r.id).trust>=0)
      choices.unshift(choice(label('personality-traits.choice.fun'),()=>this.pastime(r)))
    return choices
  }
  private pastime(r:Resident){this.answer(r,()=>this.pastimes?.next(r.id))}
  private answer(r:Resident,next:()=>{text:Line,speech:Reference}|undefined,more:()=>Choice[]=()=>[]){
    if(!this.near(r)||this.crowd.encounters.active.has(r.id)){this.close();return}
    const said=this.state.remember(r.id).trust<0?undefined:next()
    if(!said){this.ask(r);return}
    const {text:line,speech}=said
    this.show(firstName(r.id),line,[...more(),...this.parting(r)])
    if(r.actor)this.voice?.turn(r.actor.person,speech,()=>this.speaking(r))
  }
  get out(){
    const fall=this.crowd.phys?.bodies?.falls?.player
    if(this.damage?.incapacitated)return true
    return fall?fall.phase!=='low'&&fall.phase!=='expand':this.p.elapsed<this.crowd.encounters.outUntil
  }
  punch(aim:Aim,bearing=this.cam.yaw){
    const {p,life,crowd,cam}=this,e=crowd.encounters
    if(this.boundMelee&&!this.satchels.move)return this.boundMelee.tap(aim,bearing)
    if(!this.enabled()||!this.allows('fight','combat',1)||!p.grounded||p.elapsed-this.strike<.48)return
    // Click toward a person, or swing into empty space. Contact is decided
    // at extension, after the target has had time to move away.
    const yaw=bearing-Math.atan(aim.x*cam.camera.aspect*Math.tan(cam.camera.fov*Math.PI/360))
    const move=this.satchels.move
    if(move){
      this.satchels.buffer(p.elapsed,yaw)
      return
    }
    this.strikeToken=this.activity?.begin('fight',{owner:'combat',target:'aim'})
    if(this.activity&&!this.strikeToken)return
    const chase=[...e.active.values()].some(f=>f.mode==='run'&&gap(p,f)<2.4)
    this.combination=!chase&&e.carrying===undefined&&p.elapsed-this.strike<1.15?(this.combination+1)%4:0
    this.strike=p.elapsed;p.heading=yaw
    e.swing={start:p.elapsed,yaw,connected:false,style:this.combination}
    this.swingStarted?.(this.strikeToken)
    this.perception?.prepare('swing')()
  }
  bag(){return this.bags()[0]}
  bags(){
    const e=this.crowd.encounters
    if(!this.allows('pickup','bag',1)||e.carrying!==undefined)return []
    return [...e.bags.values()].filter(b=>!this.satchels.air.has(b.id)&&!this.satchels.falling?.(b.id)&&!this.satchels.move&&gap(this.p,b)<=1.6&&Math.abs(this.p.y-b.y)<.65&&
      this.satchels.available?.(b)!==false&&this.life.visible(this.p,this.crowd.phys,b.x,b.y,b.z)).sort((a,b)=>gap(this.p,a)-gap(this.p,b))
  }
  pickup(id?:number){
    const b=id===undefined?this.bag():this.bags().find(b=>b.id===id)
    if(!b)return false
    if(gap(this.p,b)>.94)this.notify(label('connections.notice.move-closer-to-the-satchel'))
    else {
      this.satchels.begin(this.p,b.id,false)
      if(this.satchels.move)this.satchels.move.source=b
    }
    return true
  }
  taken(b:{id:number,witnesses?:number[]}){
    this.state.residents?.line(b.id,'bag-taken')
    this.state.incident('Bag taken',18,b.witnesses??this.perception?.prepare('bag',this.satchels.move?.source,undefined,b.id)()??this.witnesses(b.id))
    this.notify(ref('connections.hint.name-s-satchel-t-to-drop',{name:verbatim(firstName(b.id))}))
  }
  drop(){
    const e=this.crowd.encounters
    if(!this.out&&!this.allows('drop','bag'))return
    if(e.carrying===undefined||this.drive.car||(this.satchels.move&&!this.out))return
    if(e.drop(e.carrying,this.p,this.p.heading,this.crowd.phys)){
      this.state.residents?.line(e.carrying,'bag-dropped')
      this.state.save()
      e.carrying=undefined
      this.activity?.sync('bag',{hands:null})
      this.notify(label('connections.notice.dropped-satchel'))
    }else this.notify(label('connections.notice.move-to-a-clear-spot'))
  }
  collision(r:Resident,vx:number,vz:number,solved?:ThrownContact,actor='vehicle',responsible=true,resolved?:import('./things/damage-model/model.ts').Resolution){
    // Cars publishes its legacy callback first, from inside the solver notification.
    // The damage listener below it has the complete two-sided contact.
    const solver=this.crowd.phys?.bodies
    if(this.damage&&solver?.notifying&&!solved)return true
    const alreadyDown=this.crowd.encounters.active.get(r.id)?.mode==='down'
    const evidence=this.perception?.prepare('crash',r)
    const e=this.crowd.encounters,f=e.vehicleHit(r,this.p.elapsed,vx,vz,this.drive?.car?this.drive.profile?.mass:undefined,solved,actor,resolved)
    if(!f)return false
    const falls=solver?.falls
    if(!this.damage&&falls?.owns(r.id)&&f.mode!=='down'){
      f.mode='down';f.until=f.impact+3+Math.hypot(vx,vz)*.81
    }
    if(f.mode==='down'&&falls?.residentDown(r)){
      f.crash=undefined
      this.damage?.holdPhysical(e.register(r.id))
    }
    if(responsible)this.state.incident(f.fatal?'Fatal collision':'Vehicle collision',f.fatal?160:45,evidence?.()??this.witnesses(r.id),r.id)
    if(alreadyDown)return true
    collisionAid(this,r,f)
    if(!this.impact?.(r,'collision/'+f.impact)&&f.mode==='down'&&carries(r,e)&&e.carrying!==r.id&&e.drop(r.id,r,r.a,this.crowd.phys)){
      this.state.residents?.line(r.id,'bag-dropped');this.state.save()
    }
    return true
  }
  hit(r:Resident,impact?:{x:number,y:number,z:number},thrown?:ThrownContact,knuckle?:import("./encounters.ts").FistContact){
    if(impact&&!thrown&&this.thrownContact){this.thrownContact(r,impact);return true}
    const evidence=this.perception?.prepare(impact?'projectile':'strike',r,impact??(knuckle&&new Vector3(...knuckle.point)))
    const {crowd,p}=this,e=crowd.encounters
    const dog=crowd.dogs.visible.has(r.id)
    const f=e.strike(r,p.elapsed,dog,p,false,thrown,knuckle)
    if(!f)return false
    if(f.mode==='down'&&crowd.phys?.bodies?.falls?.residentDown(r))this.damage?.holdPhysical(e.register(r.id))
    this.state.incident('Assault',25,evidence?.()??this.witnesses(r.id),r.id)
    if(!this.impact?.(r,(impact?'projectile/':'strike/')+f.impact)&&f.mode==='down'&&carries(r,e)&&!dog&&e.carrying!==r.id&&e.drop(r.id,r,r.a,crowd.phys)){
      this.state.residents?.line(r.id,'bag-dropped');this.state.save()
    }
    this.notify(ref('connections.event.combat',{name:literal(firstName(r.id)),state:f.mode==='down'?'down':f.mode==='run'?'run':'fight'}))
    return true
  }
  clearStrike(target:{x:number,y:number,z:number},height=1.34){
    const p=this.p,phys=this.crowd.phys
    if(!this.life.visible(p,phys,target.x,target.y,target.z))return false
    // The camera visibility check alone can pass transparent solids.
    return !phys?.bodies?.ray?.([p.x,p.y+height,p.z],[target.x,target.y+height,target.z],
      {actors:false,sensors:false,accepts:['world','solid','car','home']}).length
  }
  solidStrike(avatar:Person,right:boolean,cause:'fist'|'charged'|'runningPunch'='fist'){
    const solver=this.crowd.phys?.bodies,model=this.damage,p=this.p
    const hand=right?avatar.bones?.HandR:avatar.bones?.HandL
    if(!model||!solver?.sweep||!hand)return
    const end=hand.getWorldPosition(new Vector3())
    const yaw=this.crowd.encounters.swing!.yaw
    const reach=(p.x-end.x)*Math.sin(yaw)+(p.z-end.z)*Math.cos(yaw)
    if(reach<.18||reach>1.28)return
    const [first]=solver.sweep({kind:'sphere',radius:.055},{position:[p.x,p.y+1.3,p.z]},
      {position:end.toArray()},{actors:false,sensors:false,accepts:['world','solid','car','home']})
    if(!first)return
    const surface=model.surface(first.body,first.part,first.point)
    if(!surface)return
    return ()=>!!model.contact(surface.key,'player',cause,{point:surface.local?.(first.point)??first.point,
      normal:first.normal,zone:right?'rightArm':'leftArm'})
  }
  resolveStrike(avatar:Person,isolated=false,contact=touches){
    if(this.boundMelee&&!isolated)return
    const token=this.strikeToken,a=this.activity
    if(a&&(!token||a.read().action?.token!==token))return
    const {p,crowd}=this,e=crowd.encounters,t=p.elapsed,s=e.swing
    if(s&&!s.connected&&t-s.start>=.133){
      if(!isolated&&t-s.start<.32&&!this.out&&!this.drive.car){
        const target=crowd.selected.filter(r=>!r.seat&&r.actor?.person.group.visible&&e.active.get(r.id)?.mode!=='down'&&
          inReach(p,s.yaw,r)&&this.clearStrike(r)&&contact(avatar,r.actor.person,!((s.style??0)%2))).sort((a,b)=>gap(p,a)-gap(p,b)||a.id-b.id)[0]
        const effect=target?()=>this.hit(target):this.solidStrike(avatar,!((s.style??0)%2))
        if(effect&&(a?a.commit(token!,{effect}):effect())){s.connected=true;this.strikeReport?.report("contact");this.strikeReport?.report("commit")}
      }
    }
    if(a&&token&&s){
      if(t-s.start>=.32&&!s.connected&&a.read().action?.phase==='preparing'){a.commit(token,{success:false});this.strikeReport?.report('miss')}
      if(t-s.start>=.48){this.strikeReport?.report('finish');this.strikeReport=undefined;a.finish(token)}
    }
  }
  fight(dt:number,avatar:Person){
    const {p,crowd,life}=this,e=crowd.encounters,t=p.elapsed
    const visible=(f:{x:number,y:number,z:number})=>life.visible(p,crowd.phys,f.x,f.y,f.z)
    this.resolveStrike(avatar)
    const hurt=(source:{id:number,x:number,y:number,z:number},dog=false)=>{
      if(!this.drive.car&&e.damage(t,source,p,dog)){
        if(this.open)this.close()
        if(!this.damage){
          if(t<e.outUntil)crowd.phys?.bodies?.falls?.playerDown()
          if(!this.impact?.(undefined,(dog?'bite/':'counter/')+t)&&this.out)this.drop()
        }
        this.notify(this.out?label('connections.notice.getting-back-up'):
          original(dog?'Dog bite':'Hit'))
      }
    }
    e.step(dt,p,crowd.phys,f=>this.clearStrike(f),f=>hurt(f),f=>{
      const defender=crowd.selected.find(r=>r.id===f.id)?.actor?.person
      return !!defender?.group.visible&&touches(defender,avatar,counterRight(f))
    })
    for(const [id,pos] of crowd.dogs.visible){
      const f=e.active.get(id)
      if(f?.dog&&f.mode!=='return'&&(!e.companion||e.model.stateOf(e.companion(id)??'')==='standing')&&character(id).protective&&t>=(e.bites.get(id)??0)&&gap(p,pos)<.88&&Math.abs(pos.y-p.y)<.52&&this.clearStrike(pos,.38)){
        e.bites.set(id,t+1.35);hurt({...pos,id},true)
      }
    }
    if(this.out&&!avatar.body?.controlled)fall(avatar,smooth(0,.39,t-e.hurt)*smooth(0,.67,e.outUntil-t))
    else if(!avatar.body?.controlled&&t-e.hurt<.43){
      const k=1-smooth(0,.43,t-e.hurt),sign=e.health%2?1:-1
      avatar.bones.Chest.rotation.x+=.32*k
      avatar.bones.Spine.rotation.z+=.23*k*sign
      avatar.bones.Head.rotation.y+=.44*k*sign
    }
    const move=this.satchels.move
    // Opening the phone can cancel a reach, but both hands still need to recover.
    if(this.open&&move&&!move.done)move.reverseAt??=t-dt
    const result=this.satchels.draw(p,avatar,crowd,this.scene,!!this.drive.car,
      this.out||!!life.motion||!!life.seat||!!life.reading||!p.grounded,
      b=>visible(b))
    if(move?.token&&!this.satchels.move)this.activity?.finish(move.token)
    if(move?.pending&&!this.satchels.move){
      const pending=this.satchels.buffered(move,t)
      if(pending&&!this.out&&e.hurt<move.start&&!this.open&&!this.drive.car&&p.grounded){
        const {yaw}=pending
        if(this.boundMelee)this.boundMelee.resume(move,yaw)
        else{
          this.strikeToken=this.activity?.begin('fight',{owner:'combat',target:'aim'})
          if(this.activity&&!this.strikeToken)return
          this.strike=t
          e.swing={start:t,yaw,connected:false,turning:true}
          this.swingStarted?.(this.strikeToken)
          this.perception?.prepare('swing')()
        }
      }
    }
    if(result?.returned){
      this.state.residents?.line(result.id,'bag-returned')
      const message=ref('connections.event.returned',{name:literal(firstName(result.id))})
      this.state.record(message)
      this.notify(message)
    }
    else if(result)this.taken(result)
  }
  canDrive(){
    return this.allows('enter','transport')&&!this.out&&!this.crowd.phys.current&&this.p.grounded
  }
  canApproach?:()=>boolean
  passage?:import('./things/vehicle-enter-and-exit/entry.ts').Entry
  vehicle(c:Car,selected=this.passage?.preview(c)){
    if(!this.canDrive()||this.drive.operable?.(c)===false||this.drive.nearby(this.p,c)!==c)return
    const id=c.parking!.key,d=this.state.data
    if(trafficKey(id))return
    const seated=()=>{
      if(!this.transfers)this.activity?.sync('transport',{support:{role:'driver',id}})
      this.state.property?.equip(false)
      this.life.product=undefined
      this.motors.update(c.x,c.z)
    }
    if(c.build){
      if(d.custody||c.build.owner()!=='player')this.notify(label('crafting-system.notice.not-yours'))
      else if(this.boardCar(c)){
        seated()
        this.notify(label('connections.notice.steer-with-wasd-or-the-stick-jump-to-brake'))
      }
      return
    }
    if(selected?.locked){this.passage?.start(selected,()=>false);return}
    const start=(pay:boolean)=>{
      const existing=d.keys.includes(id)||d.taken.includes(id),theft=!pay&&!existing
      const denied=!this.canDrive()||this.drive.operable?.(c)===false||this.drive.nearby(this.p,c)!==c||d.custody||
        pay&&!existing&&(d.reports||d.cash<12)
      const property=this.state.property
      const missingPack=!denied&&property&&!property.storage()&&(!existing||!property.canDrive(id))
      const full=()=>!existing&&!!property?.storage()&&!property.roomForCar(id,pay)
      const refuse=()=>this.notify(pay&&!existing&&d.reports?label('connections.notice.settle-reports-in-your-wallet'):
        pay&&!existing&&d.cash<12?label('connections.notice.car-access-costs-12'):
        full()?label('connections.notice.backpack-full-for-keys'):label('connections.notice.move-closer-and-try-again'))
      if(denied||missingPack||full()){
        this.close()
        if(missingPack)this.notify(label('connections.notice.retrieve-backpack-for-keys'))
        else refuse()
        return
      }
      const evidence=theft?this.perception?.entry(c):undefined
      this.close()
      const authorize=()=>this.state.access(id,pay,theft?evidence?.()??this.witnesses():[])
      if(this.passage?.bound(c)){
        if(selected)this.passage.start(selected,()=>{
          const allowed=authorize()
          if(!allowed)refuse()
          return allowed
        },seated)
        return
      }
      if(!this.boardCar(c,authorize)){refuse();return}
      seated()
      this.notify(!pay?d.history[0]:label('connections.notice.steer-with-wasd-or-the-stick-jump-to-brake'))
    }
    if(d.keys.includes(id)||d.taken.includes(id)){start(true);return}
    this.show(names[c.body],
      label('connections.dialogue.join-car-share-for-this-vehicle-or-take-it'),[choice(label('connections.choice.get-keys-12'),()=>start(true)),choice(label('connections.choice.steal-car'),()=>start(false),{},true)])
  }
  leave(travel=false,side?:number,reserved?:number,clear?:LandingCheck){
    if(!travel&&this.activity&&!this.activity.can('exit',{owner:'transport',speed:this.drive.speed}).allowed)return
    const car=this.drive.car,park=()=>this.drive.park(this.p,this.cam,travel,side,reserved,clear)
    if(!(car&&this.transfers?this.transfers.transfer(car,true,side??-1,park,travel):park())){this.notify(label('connections.notice.stop-where-there-is-room-by-a-door'));return}
    if(!travel&&!this.transfers)this.activity?.sync('transport',{support:null})
    this.motors.update(this.p.x,this.p.z)
    this.clear()
  }
  throwItem(){
    if(this.state.data.custody||!this.allows('throw','life'))return
    const {p,life,cam}=this,obj=life.hands.held
    if(!life.product||life.motion||life.seat||!obj||this.drive.car||
      (this.state.food?!this.state.food.stamp():!obj.visible))return
    const throws=this.crowd.phys.bodies?.throws
    if(throws){
      if(!throws.reserve()?.release())this.notify(label('connections.notice.throw-failed'))
      else if(this.notice?.key==='connections.notice.throw-failed')this.until=0
      return
    }
    const mesh=this.state.food?new Mesh().copy(obj,false):obj.clone()
    obj.updateWorldMatrix(true,false)
    obj.matrixWorld.decompose(mesh.position,mesh.quaternion,mesh.scale)
    const speed=['coffee','tea','drink','snack','cone'].includes(life.product)?9:5
    const v=new Vector3(-Math.sin(cam.yaw)*speed,3-cam.pitch*3,-Math.cos(cam.yaw)*speed),mass=thrownMass[life.product]
    if(this.state.food){
      if(this.projectile)this.state.food.impact(this.projectile.mesh.position.toArray())
      if(!this.state.food.launch(mesh,v))return
    }else if(this.state.property&&!this.state.property.launch())return
    this.projectile?.mesh.removeFromParent()
    this.scene.add(mesh)
    this.projectile={mesh,v,mass,end:p.elapsed+3}
    this.remove();this.activity?.sync('life',{hands:null});this.strike=p.elapsed;p.heading=cam.yaw
  }
  before(dt:number){
    this.refreshPicnic()
    const batch=this.state.data.supply
    if(batch&&(this.stockStamp?.()??this.workDay()*1440+Math.floor(this.clock()))>batch.start+batch.minute)this.stock()
    const s=this.state.data.employment
    if(s&&(s.phase==='working'||Math.floor(this.clock())>s.minute||this.workDay()>s.day))syncShift(this.state,this.workplace())
    // The clock can sync the roster before this frame. Compare with the choice actually shown.
    const shown=this.shiftShown
    if(shown&&s&&this.open&&this.panel.dataset.page===shown.page&&
      (shown.phase!==s.phase||(s.phase==='training'?shown.training!==trainingWindow(s):shown.stamp!==s.day*1440+s.minute)))this.refreshShift()
    const {crowd,p}=this
    // A blow from anyone ends the conversation. A recovery helper can be held behind another page.
    if(this.open&&crowd.hold!==undefined&&crowd.hold!==this.state.data.health?.helper&&crowd.encounters.active.has(crowd.hold))this.close()
    for(const r of crowd.selected){
      if(!r.route||crowd.encounters.active.has(r.id)){this.tracking.delete(r.id);continue}
      if(crowd.hold===r.id||(crowd.flee.get(r.id)??0)>p.elapsed)this.tracking.delete(r.id)
      // Change the route clock, so an interrupted person resumes from the same spot.
      if(crowd.hold===r.id)r.route.time-=dt
      else if((crowd.flee.get(r.id)??0)>p.elapsed)r.route.time+=dt*1.4
      else if(!this.open&&!this.drive.car&&p.speed>.65&&r.route.moving>.5&&
        Math.cos(r.a-p.heading)>.8&&(this.p.x-r.x)*Math.sin(r.a)+(this.p.z-r.z)*Math.cos(r.a)>.4&&(this.perception?gap(p,r)<4:this.near(r,4))){
        const cue=this.perception?.following(r)
        if(cue&&!cue.noticed){this.tracking.delete(r.id);continue}
        const time=(this.tracking.get(r.id)??0)+dt
        this.tracking.set(r.id,time)
        if(time>8){
          this.tracking.delete(r.id);crowd.flee.set(r.id,p.elapsed+14)
          if(cue&&!cue.known)continue
          this.state.remember(r.id).trust=-1;this.state.residents?.line(r.id,'warning');this.state.save()
          this.notify(ref('connections.hint.name-please-stop-following-me',{name:verbatim(firstName(r.id))}))
        }
      }else this.tracking.delete(r.id)
    }
    for(const [id,end] of crowd.flee)if(end<p.elapsed)crowd.flee.delete(id)
    for(const id of this.tracking.keys())if(!crowd.selected.some(r=>r.id===id))this.tracking.delete(id)
  }
  tick(dt:number,avatar:Person){
    const {life,p,drive,state,crowd}=this,d=state.data
    this.devices.tick(avatar)
    this.classifieds?.tick?.(avatar)
    avatar.group.visible=!drive.car
    document.body.classList.toggle('driving',!!drive.car)
    for(const [id,meal] of this.meals){
      const {hands,type,start,interval}=meal,r=crowd.selected.find(r=>r.id===id)
      const elapsed=p.elapsed-start
      const paused=crowd.encounters.active.has(id)||(crowd.flee.get(id)??0)>p.elapsed
      const receiving=meal.receipt&&elapsed<.65
      // A customer left alone still finishes, or they could never take another lunch.
      const eating=state.food?.meal(id,dt,!receiving&&!paused)
      const left=eating?.left??portions[type]-Math.floor(elapsed/interval)
      const held=hands.held
      if(held)held.visible=false
      if(paused&&eating)continue
      if(left<=0||paused){
        held?.removeFromParent();this.meals.delete(id);continue
      }
      if(!r?.actor?.person.group.visible)continue
      const person=r.actor.person
      if(held&&held.parent!==person.group)person.group.add(held)
      const receipt=meal.receipt
      if(receipt&&receiving){
        if(elapsed<.34&&!life.product&&!life.motion)life.hands.present(avatar,receipt.point,1-smooth(0,.34,elapsed))
        person.group.rotation.y+=wrap(receipt.yaw-person.group.rotation.y)*(1-smooth(.36,.65,elapsed))
        hands.pose(person,undefined,0,type)
        hands.present(person,receipt.point,1-smooth(.1,.62,elapsed),hands.held)
        continue
      }
      const t=eating?.time??(elapsed-(receipt?.65:0))%interval
      hands.pose(person,t<1.48?'eat':undefined,t,type,!r.route&&['seated','dining','study'].includes(r.action),eating?.lines??0,left)
    }
    const swing=crowd.encounters.swing
    if(!avatar.body?.controlled&&swing?.turning&&swing.start===this.strike&&p.elapsed-this.strike<.24){
      const turn=Math.min(dt*14,Math.max(-dt*14,wrap(swing.yaw-p.heading)))
      p.heading+=turn
      avatar.group.rotation.y=p.heading
    }
    if(!avatar.body?.controlled&&this.boundMelee?.owns(this.strike)!==true&&p.elapsed-this.strike<.46){
      const t=p.elapsed-this.strike,style=swing?.start===this.strike?swing.style??0:0
      const right=style%2===0,sign=right?1:-1
      const k=smooth(.012,[.225,.213,.237,.22][style],t)*smooth(.47,.235,t)
      const guard=smooth(0,.18,t)*smooth(.46,.26,t)
      const arc=style===2?.31*Math.sin(Math.PI*k):0
      const b=avatar.bones
      b.Chest.rotation.y+=style?sign*(.25*k-.12*guard):0
      b.Spine.rotation.x-=(style===3?.24:style?.1:0)*k
      b.Hips.rotation.y+=style?sign*.14*k:0
      if(!swing?.turning&&!this.satchels.move)reach(avatar,!right,-.21*sign,1.32,-.32,guard*.65*(1-p.running))
      if(!style)reach(avatar,true,.15,1.38,-.72,smooth(.083,.225,t)*smooth(.42,.24,t))
      else reach(avatar,right,sign*(.14+arc),[1.38,1.48,1.32,1.17+.19*k][style],-.77,k)
    }
    if(life.product&&d.item&&d.item.left!==life.portions){d.item.left=life.portions;state.save()}
    if(this.projectile&&state.food&&!state.food.flying()){
      this.projectile.mesh.visible=false;this.projectile.end+=dt
    }else if(this.projectile){
      this.projectile.mesh.visible=true
      const {mesh,v,end}=this.projectile,pos=mesh.position,phys=crowd.phys
      const steps=Math.ceil(dt*90)
      for(let i=0;i<steps;i++){
        const h=dt/steps
        v.y-=9.81*h;pos.addScaledVector(v,h);mesh.rotateX(6*h)
        const r=crowd.selected.find(r=>!r.seat&&range(r,pos)<.37&&pos.y>r.y&&pos.y<r.y+1.8)
        if(r||p.elapsed>end||pos.y<phys.height(pos.x,pos.z)+.08||phys.blocked(pos.x,pos.y,pos.z,.09,.1)){
          if(r)this.hit(r,pos,{impact:{mass:this.projectile.mass??0,speed:v.length(),down:false},
            point:pos.toArray(),normal:v.clone().normalize().toArray(),zone:'torso'})
          if(state.food)state.food.impact(pos.toArray())
          else state.property?.impact()
          mesh.removeFromParent();this.projectile=undefined;break
        }
      }
    }
    this.fight(dt,avatar)
    const exchange=this.exchange
    if(exchange){
      const {id,kind,job,start,item}=exchange
      const r=crowd.selected.find(n=>n.id===id)
      if(!this.allows('use','life')||!r||!this.facing(r)||d.work!==job||crowd.hold!==id||state.remember(id).trust<0||
        (kind!=='message'&&item!==d.item)||(kind==='gift'&&(!item||!state.canShare(id,item,job)))){
        this.close()
      }else if(kind==='lunch'&&this.expiredLunch()){
        this.close();this.notify(label('connections.job.replace-expired'))
      }else if(kind!=='message'){
        const person=r.actor?.person,obj=life.hands.held,t=p.elapsed-start
        // The chase camera can hide the player's body at close range. Check
        // the actual hand and the captured order revision through the issuer.
        const held=state.food?!!exchange.stamp&&state.food.stamp()===exchange.stamp:obj?.visible
        if(!item||life.product!==item.type||!obj||!held||!person?.group.visible||
          range(p,r)>1.13||life.motion||!p.grounded||Math.abs(p.y-r.y)>.25){this.close();return}
        const point=new Vector3((p.x+r.x)/2,(p.y+r.y)/2+1.21,(p.z+r.z)/2)
        if(exchange.unpack&&t<.36){
          const lift=smooth(0,.36,t)
          life.hands.present(avatar,avatar.group.localToWorld(new Vector3(.26,.88,-.12)),1-lift,obj)
          obj.scale.setScalar(smooth(0,.13,t))
        }else if(exchange.from&&t<.36){
          // The walking grip can differ from the offer pose. Begin at the
          // actual order, keeping the wrist attached during the transition.
          life.hands.present(avatar,exchange.from,1-smooth(0,.36,t),obj)
        }
        const offered=life.hands.present(avatar,point,smooth(.36,1.18,t),obj)
        const received=life.hands.present(person,point,smooth(.74,1.44,t))
        if(t>=1.55){
          let payoutRefused=false
          if(exchangeContact(t,offered.distanceTo(received))&&
            (kind==='gift'?state.share(id,item,job):state.handoff(id,()=>{payoutRefused=true}))){
            const hands=new Gestures()
            const model=life.hands.plate?'half':item.type
            hands.plate=life.hands.plate
            life.hands.models.delete(model)
            life.hands.held=undefined
            person.group.attach(obj)
            hands.models.set(model,obj)
            hands.held=obj
            this.meals.get(id)?.hands.held?.removeFromParent()
            this.meals.set(id,{hands,type:item.type,start:p.elapsed,interval:3+(id%7)*.625,
              receipt:{point,yaw:person.group.rotation.y}})
            life.product=undefined
            life.portions=life.hotLines=0
            this.notify(kind==='gift'?ref('connections.hint.name-thanks-that-s-lunch-sorted',{name:verbatim(firstName(id))}):d.history[0])
          }else if(payoutRefused)this.notify(label('connections.notice.delivery-payment-failed'))
          else this.notify(label('connections.notice.move-closer-and-try-again'))
          this.close()
        }
      }else if(p.elapsed-start>=1.8){
        if(state.handoff(id,()=>this.notify(label('connections.notice.delivery-payment-failed'))))this.notify(d.history[0])
        this.close()
      }
    }
    this.tellRepaired()
    this.warnUnsaved()
    this.refreshHint()
  }
  // Loading had to rebuild a damaged save. Say what the player lost, once the
  // wallet has answered for the cash and nothing else is on screen. The city
  // remembers until the notice has run, in case the tab closes before that.
  private toldRepaired=false
  private tellRepaired(){
    const {money,data}=this.state,{repaired}=data
    if(!repaired||!money||this.p.elapsed<2||this.until>this.p.elapsed||this.open)return
    if(this.toldRepaired){
      // The wallet can be damaged while the city's notice is still waiting.
      this.toldRepaired=false
      if(repaired.city&&repaired.wallet)delete repaired.city
      else delete data.repaired
      this.state.save()
      return
    }
    this.toldRepaired=true
    const amount=cents(data.cash)
    this.notify(repaired.city==='restored'?label('connections.notice.save-restored'):
      repaired.city==='restarted'?label('connections.notice.save-restarted'):
      ref(repaired.city?'connections.notice.save-lost':'connections.notice.wallet-reopened',{amount}))
    this.until+=4
  }
  private unsavedSince?:number
  private unsavedWarning?:string
  // The game stays playable when a save is refused, so say that it will not
  // last. Let any notice on screen finish, then try once more first.
  private warnUnsaved(){
    const {unsaved}=this.state,now=this.p.elapsed
    if(!unsaved){this.unsavedSince=this.unsavedWarning=undefined;return}
    this.unsavedSince??=now
    if(this.unsavedWarning===unsaved||now-this.unsavedSince<1||this.until>now||this.open||this.state.save())return
    this.unsavedWarning=this.state.unsaved
    this.notify(label(this.unsavedWarning==='conflict'?'connections.notice.save-conflict':'connections.notice.save-failed'))
  }
}
