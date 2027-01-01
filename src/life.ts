import {poseStroke} from './things/ledge-grab-and-mantle/stroke.ts'
import {carry as carryFromContact} from './things/reach-and-press/carry.ts'
import {fixed} from './things/localized-text-system/screen.ts'
import {action,caption,type Caption} from './things/localized-text-system/controls.ts'
import {ref} from './things/localized-text-system/index.ts'
import {english} from './things/localized-text-system/screen.ts'
import {reachReader,type Validator} from './tap.ts'
import {clearPorterDesk} from './porter-hand.ts'
import {steward} from './supply.ts'
import {smooth} from './geo.ts'
import {wearingFrames,removeFrames} from './optical-frames.ts'
import {strokeTime} from './west-lawn-plan.ts'
import {PocketBook} from './reading.ts'
import {chickenBox,sauceLimit} from './lazeez-food.ts'
import {guides,type Reading} from './field-guides.ts'
import {selectChoice} from './things/interaction-arbitration/live.ts'
import type {ActionPoint,Activity} from './actions.ts'
import type {Crowd} from './crowd.ts'
import type {Walker,Input,Physics} from './physics.ts'
import type {Chase} from './camera.ts'
import type {Interiors} from './interiors.ts'
import type {Person} from './people.ts'
import type {Sound} from './sound.ts'
import {Gestures,reach,wrist,type Gesture} from './gestures.ts'
import {clamp,lerp,wrap} from './geo.ts'

type Seat={x:number,y:number,z:number,heading:number,point:ActionPoint,
  shift?:{from:ActionPoint,time:number,yaw:number}}
export type Aim={x:number,y:number,pad:number}
export type Offer=Caption & {rally?:{x:number,y:number,z:number},order?:boolean,relief?:boolean,pet?:string,revision?:number,scope?:string,perform?:()=>void,point?:ActionPoint,person?:Crowd['selected'][number],consume?:boolean,read?:boolean,dismiss?:boolean,removeFrames?:boolean}
const durations={shuffle:strokeTime,season:.827,slapshot:1.161,deliver:1.129,drive:1.705,collect:.72,eat:1.48,piano:2.75,wave:1.62,rub:1.47,kick:.83,throw:.88,toss:.916,swing:.9,curl:1.35,push:.67,press:.74,pool:1.15,foosball:.847}
export const portions={coffee:3,drink:3,meal:4,snack:2,pizza:3,tea:3,burger:4,bowl:4,cone:3,rocks:4,sticks:4,half:4}
export class Life{
  furnitureFree?:(point:ActionPoint)=>boolean
  occupancy?:{free:(point:ActionPoint)=>boolean,take:(point:ActionPoint)=>(()=>void)|false|undefined}
  private releaseSeat?:()=>void
  private releaseFrom?:()=>void
  private clearSeat(){
    const releases=[this.releaseSeat,this.releaseFrom]
    this.releaseSeat=this.releaseFrom=undefined
    for(const release of releases)release?.()
  }
  usable?:(q:ActionPoint)=>boolean
  readonly shirt:import('./fold.ts').Load={owner:'player',id:'dry-shirt',seconds:0,state:'basket'}
  watcard?:import('three').Object3D
  fareMessage?:(text:ReturnType<typeof fixed>)=>void
  validatedAt?:number
  private aboard=false
  private tap?:{reader:Validator,start:number,note:import('./actions.ts').PlayNote,reach?:ReturnType<typeof reachReader>}
  private stopTap(){
    this.tap?.reach?.release()
    this.tap=undefined
  }
  canConsume?:()=>boolean
  checkPortion?:()=>boolean
  seasonOrder?:()=>boolean
  finishPortion?:()=>boolean
  cancelServing?:()=>void
  portionReceipt?:string
  portionTaken?:(product:NonNullable<ActionPoint['product']>,receipt?:string)=>void
  used?:(point:ActionPoint)=>void
  permits=()=>true
  get gesture(){return this.tap?'tap':this.folding?'folding':this.reading?.opened!==undefined?'reading':this.motion}
  get anchored(){return !!this.motion&&['deliver','drive','kick','throw','toss','swing','curl','push','press','pool','foosball','slapshot','shuffle','rub'].includes(this.motion)}
  private folding?:{point:ActionPoint,last:number,advance?:(dt:number,present?:boolean)=>boolean}
  private stopFold(){
    this.folding?.advance?.(0,false)
    this.folding=undefined
  }
  hasCourseCopy?:()=>boolean
  borrowCourseCopy?:()=>boolean
  course?:(q:ActionPoint)=>Offer|false|undefined
  checkIn?:(q:import('./actions.ts').ActionPoint)=>boolean
  vehicle?:{read:()=>import("./fleet.ts").State}
  commute?:import('./ion.ts').Shift
  pets?:import('./pet-walk.ts').PetWalk
  deliveryTarget?:()=>number|undefined
  talk?:(r:Crowd['selected'][number])=>void
  counterLabel?:(q:ActionPoint)=>string|Caption & {order?:boolean,relief?:boolean}|undefined
  refill?:()=>boolean
  charge?:(type:NonNullable<ActionPoint['product']>,point:ActionPoint)=>boolean
  bench?:import('./things/sit-anywhere/thing.ts').Bench
  seat?:Seat
  ride?:Activity
  motion?:Gesture
  started=0
  product?:ActionPoint['product']
  readonly returns:import('./renison-exchange.ts').Account={item:'renison-token',dirty:0}
  looseMeal?:()=>boolean
  emptyMeal(){
    if(this.returns.item!=='meal'||this.looseMeal?.())return
    this.returns.item='renison-empty'
    this.returns.changed?.()
  }
  takeawayOpen=()=>false
  portions=0
  hotLines=0
  delay=0
  /** The last game, and the view it turned to. Its own prompt waits for `delay`. Others are back no later than `others`. */
  private played?:{point:ActionPoint,yaw:number,turn:number}
  private others=Infinity
  /** The last game. Once the view has turned about as far as a shot may be off, it is the player's own, also when it comes back. */
  private lately(yaw:number){
    const g=this.played
    if(g&&Math.abs(wrap(yaw-g.yaw))>=.15)g.turn=0
    return g
  }
  /** Games aim by the camera. A view that a game chose is straight ahead for every game that faces the same way, until the player turns it. */
  private aim(q:ActionPoint,yaw:number){
    const g=this.lately(yaw)
    if(!g||Math.abs(wrap((g.point.yaw??0)-(q.yaw??0)))>.01)return yaw
    return yaw-clamp(g.turn+wrap(yaw-g.yaw),Math.min(0,g.turn),Math.max(0,g.turn))
  }
  hands=new Gestures()
  reading?:Reading
  private volume?:PocketBook
  reset(){
    this.cancelServing?.()
    this.bench?.reset()
    this.finishPortion=undefined;this.checkPortion=undefined;this.portionReceipt=undefined
    this.stopTap()
    this.stopFold()
    this.clearSeat()
    this.pickupContact=undefined
    this.seat=this.motion=this.product=undefined
    this.reading=undefined
    if(this.volume)this.volume.group.visible=false
    this.hotLines=this.portions=this.delay=0
    this.played=undefined;this.others=Infinity
  }
  private begin(t:number,what:Gesture){
    this.started=t
    this.motion=what
  }
  detachSeat(){this.seat=undefined;this.clearSeat()}
  stand(p:Walker){
    if(this.seat){
      if(this.bench?.key&&this.usable&&!this.usable(this.seat.point)){
        this.bench.step(0,{forward:0,right:0,jump:false,run:false})
        return
      }
      const {x,y,z,heading}=this.seat.point.aisle?.()??this.seat
      const floor=p.standY?p.standY(x,y,z):y
      if(floor===undefined)return
      p.teleport(x,floor,z,heading)
      if(this.reading)this.reading.opened=undefined
      this.seat=undefined
      this.clearSeat()
      this.motion=undefined
    }
  }
  // Follow the row in the direction the seated player faces. The return
  // position stays on the original aisle even at the middle of a long row.
  private shift(dt:number,p:Walker,input:Input,cam:Chase,phys:Physics){
    const s=this.seat
    if(!s||s.point.aisle||s.point.seat===undefined||!s.point.left&&!s.point.right)return false
    const side=!input.jump&&Math.abs(input.right)>.22&&Math.abs(input.forward)<Math.abs(input.right)*.72
    if(!s.shift&&side){
      const next=input.right<0?s.point.left:s.point.right
      if(!next||this.usable&&!this.usable(next)||this.motion||!this.visible(p,phys,next.x,next.y,next.z))return true
      const hold=this.occupancy?.take(next)
      if(hold===false)return true
      this.releaseFrom=this.releaseSeat
      this.releaseSeat=hold
      s.shift={from:s.point,time:p.elapsed,yaw:cam.yaw}
      s.point=next
      if(this.reading)this.reading.opened=undefined
    }
    if(!s.shift)return false
    const {from,time,yaw}=s.shift,q=s.point
    const f=Math.min(1,(p.elapsed+dt-time+1e-10)/.328),t=f*f*(3-2*f),rise=4*f*(1-f)
    const a=from.seat!+Math.PI,b=wrap(q.seat!-from.seat!)
    p.teleport(from.x+(q.x-from.x)*t,from.y+(q.y-from.y)*t+rise*.149,from.z+(q.z-from.z)*t,a+b*t)
    cam.yaw=yaw+b*t
    if(f>=1){s.shift=undefined;this.releaseFrom?.();this.releaseFrom=undefined}
    return true
  }
  step(dt:number,p:Walker,input:Input,cam:Chase,phys:Physics,walk?:(dt:number,input:Input,yaw:number)=>void){
    this.lately(cam.yaw)
    if(this.bench?.step(dt,input))return
    const slide=this.seat?.point.slide
    if(slide){
      // Advance along the chute even if the walk key is still held.
      // Ordinary walking resumes on the flat ground beyond the lip.
      p.elapsed+=dt
      input.jump=false
      const t=p.elapsed-this.started
      const q=slide.sample(t)
      if(slide.follow)cam.yaw+=wrap(q.heading-slide.sample(t-dt).heading)
      p.teleport(q.x,q.y,q.z,q.heading)
      if(t>=slide.duration)this.seat=undefined
      return
    }
    const interrupted=this.motion==='eat'&&this.checkPortion&&!this.checkPortion()
    if(interrupted&&this.cancelServing)this.cancelServing()
    if(this.motion&&(interrupted||p.elapsed-this.started>durations[this.motion])){
      this.cancelServing=undefined
      const complete=this.finishPortion
      this.finishPortion=undefined;this.checkPortion=undefined
      const before=this.portions,product=this.product,receipt=this.portionReceipt
      this.portionReceipt=undefined
      if(this.motion==='eat'&&(!complete||complete())){
        // A bound issuer has already projected the exact remainder.
        if(this.portions===before)this.portions--
        if(product&&before>0&&this.portions===before-1)this.portionTaken?.(product,receipt)
        if(!this.portions){
          this.product=undefined;this.hotLines=0
          this.emptyMeal()
        }
      }
      this.motion=undefined
    }
    if(!this.bench?.key&&this.shift(dt,p,input,cam,phys)){
      p.elapsed+=dt
      return
    }
    const move=input.jump||Math.hypot(input.forward,input.right)>.1
    if(move&&this.tap)this.stopTap()
    if(move&&this.folding)this.stopFold()
    if(move&&this.reading)this.reading.opened=undefined
    // Turn from the counter after the hand-off. From the ordinary chase
    // camera the left hand and the sauce bottle would sit behind the pack.
    if(!move&&chickenBox(this.product)&&
       (this.motion==='season'||this.motion==='collect'&&p.elapsed-this.started>.279)){
      p.heading+=wrap(cam.yaw+1.398-p.heading)*(1-Math.exp(-dt*10))
    }
    if(this.seat&&move){
      this.stand(p);input.jump=false
    }
    if(this.tap||this.seat||this.anchored){
      p.elapsed+=dt
      input.jump=false
    }else if(walk)walk(dt,input,cam.yaw)
    else p.tick(dt,input,cam.yaw,phys)
  }
  // Test sight at shoulder height. A counter or tabletop can be reached
  // over, but an action on the far side of a closed wall cannot.
  visible(p:Pick<Walker,"x"|"y"|"z">,phys:Physics,x:number,y:number,z:number){
    const dx=x-p.x,dz=z-p.z,d=Math.hypot(dx,dz)
    for(let i=.136;i<d-.076;i+=.118){
      if(phys.blocked(p.x+dx*i/d,p.y+1.374+(y-p.y)*i/d,p.z+dz*i/d,.064,.118,true))return false
    }
    return true
  }
  offer(p:Walker,cam:Chase,rooms:Interiors,site:Activity,crowd:Crowd,aim?:Aim):Offer|undefined{
    const offers=this.candidates(p,cam,rooms,site,crowd,aim)
    // The scoring camera leaves the throwing spot outside the frame.
    // Keep the same opponent's turn available after the usual reach checks.
    if(cam.lawn&&!aim){
      const turn=offers.find(o=>o.point?.lawn?.view===cam.lawn)
      if(turn)return turn
    }
    const selected=selectChoice(offers,p,cam,aim)
    // In a train aisle the chase camera can be pushed in front of the
    // seat cushion. Use the nearest reachable seat ahead for keyboard E.
    if(selected||aim||!rooms.phys?.riding||this.seat)return selected
    let nearest:Offer|undefined,distance=Infinity
    for(const offer of offers){
      const q=offer.point
      if(!q?.aisle||offer.scope!=='transit')continue
      const dx=p.x-q.x,dz=p.z-q.z,d=Math.hypot(dx,dz)
      if(d<distance&&dx*Math.sin(cam.yaw)+dz*Math.cos(cam.yaw)>.5*d){
        nearest=offer;distance=d
      }
    }
    return nearest
  }
  servicePoint(p:Walker,cam:Chase,rooms:Interiors,site:Activity,crowd:Crowd){
    return selectChoice(this.candidates(p,cam,rooms,site,crowd,undefined,true),p,cam)?.point
  }
  candidates(p:Walker,cam:Chase,rooms:Interiors,site:Activity,crowd:Crowd,aim?:Aim,service=false){
    const result:Offer[]=[]
    const fallback=this.collect(p,cam,rooms,site,crowd,result,aim,service)
    if(fallback&&!service)result.push(fallback)
    return result
  }
  private collect(p:Walker,cam:Chase,rooms:Interiors,site:Activity,crowd:Crowd,result:Offer[],aim?:Aim,service=false):Offer|undefined{
    if(!service&&!aim&&this.bench?.key&&(this.cancelServing&&this.motion==='eat'||this.bench.shifting)&&this.seat)return action('interaction.action.stand')
    if(!service&&!this.permits())return
    if(this.folding)return {...action('interaction.action.fold'),point:this.folding.point}
    if(this.tap||this.motion||!p.grounded||this.seat?.point.slide)return
    if(cam.detail?.dismiss)return {label:cam.detail.dismiss,dismiss:true}
    const care=!service&&!aim&&!this.seat&&!this.product&&this.pets?.offer(p)
    if(care)result.push(care)
    if(this.pets&&(this.pets.s.release||['pending','taking','finishing'].includes(this.pets.s.phase)))return
    const book=this.reading
    if(book&&book.opened!==undefined){
      if(p.elapsed<book.turn+.765)return
      return {...action(book.spread<guides[book.id].pages.length-1?'interaction.action.turn':'interaction.action.close'),read:true}
    }
    if(aim&&this.seat)return
    const consume:Offer|undefined=this.product&&(!this.canConsume||this.canConsume())?{...action(this.product==='drink'||this.product==='coffee'||this.product==='tea'?'interaction.action.sip':'interaction.action.bite'),consume:true}:book?{...action('interaction.action.read'),read:true}:undefined
    if(this.seat)return (!this.bench?.key&&consume)||action('interaction.action.stand')
    const phys=rooms.phys
    if(phys.passage||phys.riding&&!this.ride)return aim?undefined:consume
    const reachable=(q:{x:number,z:number,y:number},radius:number)=>
      Math.abs(p.y-q.y)<=.79&&Math.hypot(p.x-q.x,p.z-q.z)<=radius&&this.visible(p,phys,q.x,q.y,q.z)
    const seen=new Set<ActionPoint>()
    const consider=(a:Activity,scope:string)=>{
      for(const q of a.points.at(p.x,p.z)||[]){
        if(this.usable&&!this.usable(q)||seen.has(q)||!q.label||q.radius<0||service&&!q.product)continue
        seen.add(q)
        if(q.validator){
          const r=q.validator
          if(!this.watcard||book||this.product||Math.abs(p.y-q.y)>.1||
            (p.x-r.x)*Math.sin(r.yaw)+(p.z-r.z)*Math.cos(r.yaw)<.42||
            phys.blocked(q.x,q.y+.14,q.z,.291,1.56)||
            crowd.selected.some(n=>Math.abs(n.y-q.y)<1&&Math.hypot(n.x-q.x,n.z-q.z)<.52))continue
        }
        if(q.folding&&(book||this.product||!q.folding.available()||this.shirt.owner!=='player'||this.shirt.state!=='basket'||p.speed>.04||
          Math.abs(p.y-q.y)>.05||phys.blocked(q.x,q.y+.14,q.z,.299,1.56)))continue
        if(q.fetch&&this.pets&&!this.pets.westOpen)continue
        if(q.lawn&&!q.lawn.ready())continue
        if(q.route13&&this.commute&&!this.commute.offer(p))continue
        const hint=q.volley?.text?.()
        const volley=hint?english(hint):q.volley?.hint()
        if(q.volley&&!volley)continue
        if(q.slide&&Math.abs(q.y-p.y)>.302)continue
        if(q.hotSauce&&(!consume?.consume||!chickenBox(this.product)||this.hotLines>=sauceLimit||this.portions<4))continue
        const pickup=q.product||q.refill
        if((pickup||q.book!==undefined)&&this.product||q.run&&!q.repeat&&(q===this.played?.point?this.delay:Math.min(this.delay,this.others))>p.elapsed)continue
        if(q.available&&!q.available())continue
        if(q.inspect&&!aim){
          // A menu above the till and a chair across the aisle can both
          // be in reach. Look toward the object, not its floor trigger.
          const dx=p.x-q.inspect.x,dz=p.z-q.inspect.z
          if(dx*Math.sin(cam.yaw)+dz*Math.cos(cam.yaw)<-.08)continue
        }
        if(!aim&&(q.book!==undefined||q.hotSauce||pickup)){
          // A counter behind the player mustn't steal the action from a
          // nearby chair. At the till the hands can reach straight down.
          const dx=p.x-q.x,dz=p.z-q.z
          const facing=dx*Math.sin(cam.yaw)+dz*Math.cos(cam.yaw)
          if(pickup?facing<0&&dx*dx+dz*dz>.46*.46:facing<.075)continue
        }
        const sit=q.seat!==undefined||q.motion==='piano'
        if(q.seat!==undefined){
          const dx=p.x-q.x,dz=p.z-q.z
          if(Math.abs(dx)+Math.abs(dz)>(aim?3.36:3))continue
          const back=dx*Math.sin(q.seat)+dz*Math.cos(q.seat)
          if(!aim&&back<-.235&&phys.blocked(q.x+dx*.47,q.y+.845,q.z+dz*.47,.13,.125))continue
        }
        // Window and aisle passengers can sit side by side on the ION.
        if(sit&&this.furnitureFree&&!this.furnitureFree(q))continue
        if(sit&&this.occupancy&&!this.occupancy.free(q))continue
        if(sit&&crowd.selected.some(n=>!n.route&&Math.abs(n.y-q.y)<.76&&Math.hypot(n.x-q.x,n.z-q.z)<(q.aisle?.441:.494)))continue
        if(!reachable(q,aim&&sit?2.344:q.radius))continue
        let record:Offer=q.hotSauce?caption(ref('interaction.action.line',{line:this.hotLines+1})):volley?{label:volley,text:hint}:
          q.book!==undefined&&book?action('interaction.action.return'):{label:q.label,text:q.text,order:!!q.product}
        if(!service){
          const counter=q.product&&this.counterLabel?.(q)
          if(counter)record=typeof counter==='string'?{label:counter,order:q.till!=='biryani'}:counter
          if(q.book!==undefined){
            const course=this.course?.(q)
            if(course===false)continue // An unavailable loan must not become a generic book.
            record=course??record
          }
          if(q.lawn)record={label:q.lawn.target(cam.yaw,cam.pitch)}
        }
        if(q.volley&&cam.table?.x===q.x&&cam.table.z===q.z)record.rally=q.volley.table
        result.push({...record,point:q,scope})
      }
    }
    if(phys.riding&&this.ride){
      consider(this.ride,'transit')
      return aim?undefined:consume
    }
    if(rooms.active)for(const room of rooms.active.layers||[rooms.active])consider(room.activity,room.l?.b?.ref+'@'+room.level)
    else {
      consider(site,'site')
      if(!service&&this.bench)for(const q of this.bench.terrain(cam.yaw,cam.pitch,!!aim)){
        if(this.usable&&!this.usable(q)||this.occupancy&&!this.occupancy.free(q)||
          crowd.selected.some(n=>!n.route&&Math.abs(n.y-q.y)<.76&&Math.hypot(n.x-q.x,n.z-q.z)<.6))continue
        result.push({point:q,...action('interaction.action.sit'),scope:'terrain'})
      }
    }
    if(service)return
    for(const who of crowd.selected){
      if(consume&&!aim&&who.id!==steward&&who.id!==this.deliveryTarget?.())continue
      if(who.seat||crowd.encounters?.active.has(who.id)||!who.actor?.person.group.visible||!reachable(who,2.95))continue
      result.push({...action(this.talk?(who.id===steward?'interaction.action.lin':'interaction.action.talk'):'interaction.action.wave'),person:who})
    }
    if(!aim&&!consume&&wearingFrames(p))return {...action('interaction.action.remove'),removeFrames:true}
    return aim?undefined:consume
  }
  act(p:Walker,cam:Chase,rooms:Interiors,site:Activity,crowd:Crowd,sound:Sound,aim?:Aim){
    if(!this.permits())return
    if(this.folding){this.stopFold();return}
    return this.execute(p,cam,rooms,site,crowd,sound,this.offer(p,cam,rooms,site,crowd,aim))
  }
  execute(p:Walker,cam:Chase,rooms:Interiors,site:Activity,crowd:Crowd,sound:Sound,offer?:Offer,reserved=false){
    if(!reserved&&!this.permits())return false
    if(this.folding){this.stopFold();return}
    if(!offer)return
    if(offer.perform){offer.perform();return}
    const {point:q,person}=offer
    if(offer.dismiss){cam.detail.release();return}
    if(offer.removeFrames){removeFrames(p);return}
    if(offer.read){
      const book=this.reading!
      if(book.opened===undefined){
        this.openBook(p,rooms)
      }else if(book.spread<guides[book.id].pages.length-1){
        book.spread++
        book.turn=p.elapsed
      }else book.opened=undefined
      sound.engine?.tone(113,.017,.066,.036,1.62,p)
      return
    }
    if(offer.consume){
      this.begin(p.elapsed,'eat')
      sound.engine?.tone(this.product==='drink'||this.product==='coffee'||this.product==='tea'?262:112,.015,.175,.62,.61,p)
      return
    }
    if(this.seat){this.stand(p);return}
    if(person){
      if(this.talk){this.talk(person);return}
      crowd.greeting={id:person.id,time:p.elapsed+.286}
      if(p.speed<.25)p.heading=Math.atan2(p.x-person.x,p.z-person.z)
      this.begin(p.elapsed,'wave')
      return
    }
    if(!q||this.usable&&!this.usable(q))return
    if(q.validator){
      p.teleport(q.x,q.y,q.z,q.validator.yaw)
      cam.yaw=q.validator.yaw-.93
      cam.pitch=.23
      this.tap={reader:q.validator,start:p.elapsed,note:(...args)=>sound.engine?.piano(...args,q.validator,'effects',32,{category:'validation'})}
      return
    }
    if(q.clinic&&this.checkIn&&!this.checkIn(q))return
    if(q.folding){
      p.teleport(q.x,q.y,q.z,q.yaw!)
      this.folding={point:q,last:p.elapsed}
      return
    }
    const face=Math.atan2(p.x-q.x,p.z-q.z)
    if(q.slide){
      const entry=q.slide.sample(0)
      this.seat={x:p.x,y:p.y,z:p.z,heading:p.heading,point:q}
      this.started=p.elapsed
      p.teleport(entry.x,entry.y,entry.z,entry.heading)
      cam.yaw=entry.heading+q.slide.view
      cam.pitch=.346
      return
    }
    if(q.book!==undefined){
      if(this.reading){this.reading=undefined;this.delay=p.elapsed+.381;this.others=Infinity}
      else{
        this.reading={id:q.book,spread:0,held:p.elapsed,turn:p.elapsed}
        p.heading=face
        this.openBook(p,rooms)
      }
      sound.engine?.tone(218,.018,.129,.054,.412,p)
      return
    }
    if(q.hotSauce){
      if(this.seasonOrder&&!this.seasonOrder())return false
      this.hotLines++
      this.begin(p.elapsed,'season')
      sound.engine?.tone(398+20*this.hotLines,.012,.123,.293,1,p)
      return
    }
    if(q.product||q.refill)return this.receiveProduct(q,p,sound,face)
    const aimAt=q.volley?cam.yaw+(cam.table?.turn??0):this.aim(q,cam.yaw)
    const cricket=q.motion==='deliver'||q.motion==='drive'
    const sport=cricket||q.motion==='shuffle'||q.motion==='slapshot'||q.motion==='rub'||q.motion==='pool'||q.motion==='foosball'||q.motion==='push'||q.motion==='press'||q.motion==='curl'||q.motion==='kick'||q.motion==='swing'||q.motion==='throw'||q.motion==='toss'
    if(q.seat!==undefined||q.motion==='piano'){
      const hold=this.occupancy?.take(q)
      if(hold===false)return false
      this.releaseSeat=hold
      this.seat={x:p.x,y:p.y,z:p.z,heading:p.heading,point:q}
      const yaw=(q.seat??q.yaw??0)+Math.PI
      p.teleport(q.x,q.y,q.z,yaw)
      if(q.aisle){
        // Look from the aisle, clear of the window-side rider and the
        // accordion between cars. Allow for the camera's shoulder offset.
        const aisle=q.aisle()
        const side=(q.x-aisle.x)*Math.cos(yaw)-(q.z-aisle.z)*Math.sin(yaw)
        cam.yaw=yaw-Math.atan2(side+.403,1.927)
        cam.pitch=.227
      }else if(Math.abs(wrap(cam.yaw-yaw))>1.94)cam.yaw=yaw-.48
      if(rooms.active){
        let max=.53
        for(const r of rooms.active.layers||[rooms.active])for(const screen of r.screens){
          const [x,z]=r.world(screen.x,screen.z)
          const d=Math.hypot(p.x-x,p.z-z)
          const a=Math.atan2(p.x-x,p.z-z)
          const score=Math.cos(a-yaw)
          if(d<2||d>25||score<=max||Math.abs(r.y+screen.y-p.y-1.22)>5.53)continue
          if(!this.visible(p,rooms.phys,x,r.y+screen.y-1.374,z))continue
          max=score
          cam.yaw=a
          cam.pitch=Math.max(-.06,Math.min(.312,Math.atan2(p.y+1.402-r.y-screen.y,d)))
        }
      }
    }else if(sport){
      const yaw=(q.yaw??0)+Math.PI
      p.teleport(q.x,q.y,q.z,yaw)
      this.hands.paddle=!!q.volley
      this.hands.racket=!!q.racket
      const narrow=cam.camera.aspect<.995
      cam.lawn=q.lawn?.view
      if(q.volley)cam.table={x:q.x,z:q.z,heading:yaw,turn:narrow?.469:1.06}
      cam.yaw=yaw+(q.lawn?0:q.volley?-cam.table!.turn:q.motion==='slapshot'?-.084:cricket?.054:q.motion==='rub'?-.823:q.motion==='pool'?.536:q.motion==='foosball'?.424:q.motion==='push'?.43:q.motion==='press'?.36:q.motion==='curl'?.173:q.motion==='toss'?.115:0)
      this.played={point:q,yaw:cam.yaw,turn:cam.yaw-yaw}
      cam.pitch=q.lawn?.205:q.volley?(narrow?.763:.519):q.motion==='slapshot'?.236:cricket?.094:q.motion==='rub'?.228:q.motion==='pool'?.529:q.motion==='foosball'?.838:q.motion==='throw'?-.06:q.motion==='curl'?.206:q.motion==='toss'?.242:.133
      this.delay=p.elapsed+(q.lawn?1.412:q.motion==='slapshot'?2.505:q.motion==='drive'?5.04:q.motion==='deliver'?2.96:q.motion==='pool'?3.9:q.motion==='foosball'?2.31:q.motion==='curl'?5.8:q.motion==='toss'?7.9:q.motion==='swing'&&!this.hands.racket?3.83:2.14)
      // A dog takes eight seconds to bring a ball back. Nothing else has to wait for it.
      this.others=p.elapsed+2.14
      if(!cricket&&!q.volley&&!q.lawn&&q.motion!=='slapshot'&&q.motion!=='rub'&&q.motion!=='push'&&q.motion!=='press'&&q.motion!=='pool'&&q.motion!=='foosball')sound.engine?.tone(q.motion==='swing'?526:146,.078,.206,.25,.394,q)
    }else p.heading=q.yaw===undefined?face:q.yaw+Math.PI
    if(q.motion)this.begin(p.elapsed+(q.volley?.offset()??0),q.motion)
    else if(q.run&&!q.repeat){this.delay=p.elapsed+1.5;this.others=Infinity}
    if(q.route13&&this.commute&&!this.commute.act(p)){
      sound.engine?.tone(192,.045,.21,0,1,null,'interface',undefined,{category:'refusal'})
      return
    }
    if(q.run&&(reserved||this.permits())){
      q.run((f,v,d,t)=>sound.engine?.piano(f,v,d,t,q,sport?'effects':'music'),aimAt)
      if(!q.motion&&!reserved)this.used?.(q)
    }
    if(q.inspect)cam.detail.look(q.inspect,p)
  }
  private openBook(p:Walker,rooms:Interiors){
    const b=this.reading!
    b.opened=b.turn=p.elapsed;b.spread=0
    // Turn toward the free side of a narrow aisle when the shelf is too
    // close for the open pages. Seats already face their own table.
    if(!this.seat)for(const turn of [0,.48,-.48,.985,-.985,1.57,-1.57,2.162,-2.162,Math.PI]){
      const a=p.heading+turn,s=Math.sin(a),c=Math.cos(a)
      if(![-.184,0,.184].some(k=>rooms.phys.blocked(p.x-s*.411+c*k,p.y+1.092,p.z-c*.411-s*k,.092,.364))){
        p.heading=a
        break
      }
    }
  }
  pickupContact?:number
  receiveProduct(q:ActionPoint,p:Walker,sound:Sound,face?:number){
      if(this.product)return false
      if(q.refill){
        if(!this.refill?.())return false
      }else if(q.product&&this.charge&&!this.charge(q.product,q))return false
      if(face!==undefined)p.heading=face
      if(q.renisonLunch&&this.takeawayOpen()&&this.returns.item==='renison-token'){this.returns.item='meal';this.returns.changed?.()}
      this.product=q.product??'drink';this.portions=portions[this.product];this.hotLines=0
      this.pickupContact=face===undefined?p.elapsed:undefined
      if(face!==undefined)this.begin(p.elapsed,'collect')
      const event={category:'purchase'} as const
      sound.engine?.tone(810,.027,.256,.106,1,q,'effects',undefined,event)
      sound.engine?.tone(1215,.017,.304,.2,1,q,'effects',undefined,event)
      return true
  }
  pose(p:Walker,actor:Person,phys:Physics,cam:Chase){
  if(actor.body?.controlled)return
    if(this.aboard&&!phys.riding)this.validatedAt=undefined
    this.aboard=phys.riding
    const fold=this.folding
    if(fold){
      const q=fold.point
      if(!p.grounded||p.speed>.04||Math.hypot(p.x-q.x,p.y-q.y,p.z-q.z)>.01||
         phys.blocked(q.x,q.y+.14,q.z,.299,1.56))this.stopFold()
      else{
        if(!fold.advance){
          actor.pose(p,(x,z)=>phys.height(x,z),true,'walk')
          fold.advance=q.folding!.start(actor,'player',this.shirt)||undefined
        }
        const dt=p.elapsed-fold.last
        fold.last=p.elapsed
        if(fold.advance?.(dt))return
        this.stopFold()
      }
    }
    this.hands.prepareGrip?.()
    actor.pose(p,(x,z)=>phys.height(x,z),true,this.seat?'seated':'walk',false,phys.flightAt(p.x,p.z))
    if(!this.seat&&!this.motion&&!this.product&&p.grounded)clearPorterDesk(p,actor)
    const slide=this.seat?.point.slide
    if(slide){
      const {slope,stand}=slide.sample(p.elapsed-this.started)
      const b=actor.bones
      b.Hips.position.y=lerp(b.Hips.position.y,.948,stand)
      b.Spine.rotation.x=.117*(1-stand)+.17*slope-.461*Math.sin(stand*Math.PI)
      // Reach down the slope with straight legs. On the chips, draw
      // both feet under the hips while the body rises to standing height.
      const forward=.823*Math.cos(slope)*(1-stand)
      const drop=.009+.823*(Math.sin(slope)+stand)
      const bend=Math.acos(Math.min(1,Math.hypot(forward,drop)/.837))
      const thigh=Math.atan2(forward,drop)+bend-.057,shin=-2*bend+.074
      for(const side of [-1,1]){
        const key=side<0?'L':'R'
        b['Thigh'+key].rotation.set(thigh,-side*.043,side*.014)
        b['Shin'+key].rotation.x=shin
        b['Foot'+key].rotation.x=-thigh-shin+(.351+slope)*(1-stand)
        b['Arm'+key].rotation.set(.265-.211*slope-.348*stand,side*.11,side*.086)
        b['Fore'+key].rotation.set(1.045-.809*stand,0,-side*.161)
      }
    }
    if(this.seat?.point.aisle){
      for(const side of [-1,1]){
        const key=side<0?'L':'R'
        actor.bones['Arm'+key].rotation.set(.43,side*.274,-side*.223)
        actor.bones['Fore'+key].rotation.set(.911,0,-side*.155)
      }
    }
    actor.visibility((cam.ordinary?(cam.visible?4.85:0):cam.arm)*Math.max(0,1-cam.detail.blend/.65))
    if(cam.table&&!this.motion&&!this.seat&&!this.product)this.hands.pose(actor,'swing',.115)
    else if(this.product&&this.pickupContact!==undefined&&p.elapsed-this.pickupContact<.3){
      carryFromContact(actor,this.hands,.3+p.elapsed-this.pickupContact,()=>this.hands.pose(actor,undefined,.72,this.product,!!this.seat,this.hotLines,this.portions))
    }else this.hands.pose(actor,this.motion,p.elapsed-this.started,this.product,!!this.seat,this.hotLines,this.portions)
    if(p.swimming||p.mantle){
      const b=actor.bones
      actor.footShade.visible=false
      for(const shadow of actor.shadow)shadow.visible=false
      if(p.swimming){
        const k=p.moving*p.swimDepth,t=p.armPhase,cycle=1-p.dive
        const glide=p.swimDepth*smooth(0,.24,cycle)*(1-smooth(.68,1,cycle))
        const pitch=.54*Math.sin(cycle*Math.PI*2)*glide
        const roll=Math.sin(t)*k*(1-glide)
        b.Hips.position.set(.014*roll,1.014+.151*k+.026*Math.sin(2*t)*k,0)
        b.Hips.rotation.set(-.19-1.14*k+pitch,.035*roll,.14*roll)
        b.Spine.rotation.set(.042+.06*k,0,.115*roll)
        b.Chest.rotation.set(.035,.06*roll,.19*roll)
        b.Head.rotation.set(.17+k*(.59-.63*glide),.48*Math.max(0,roll),-.19*roll)
        for(const side of ['L','R']){
          // Sweep under the chest, recover elbow first, then extend forward.
          const sign=side==='L'?-1:1,a=t+(sign>0?Math.PI:0)
          const phase=(a/(2*Math.PI))%1,recovery=smooth(.45,.68,phase)*(1-smooth(.72,1,phase))
          const pull=phase<.54?smooth(0,.54,phase)*Math.PI:Math.PI+smooth(.54,1,phase)*Math.PI
          const beat=p.swimPhase+(sign>0?Math.PI:0)
          const tread=1.02+.29*Math.sin(beat)
          const arm=lerp(tread,Math.PI-pull,k)
          const bend=.12+1.01*recovery+.64*Math.max(0,Math.sin(pull))
          b['Arm'+side].rotation.set(lerp(arm,pull>Math.PI?-Math.PI:Math.PI,glide),0,sign*lerp(.98,.22+recovery*.91,k)*(1-.93*glide))
          b['Fore'+side].rotation.set(lerp(.62,bend,k)*(1-glide),0,-sign*.12)
          b['Hand'+side].rotation.set(-.12,0,0)
          const kick=beat*3
          b['Thigh'+side].rotation.set(lerp(.4+.36*Math.cos(beat),.16*Math.sin(kick)-.06,k)+.28*glide*Math.sin(cycle*6.28),0,.075*sign)
          b['Shin'+side].rotation.x=lerp(-.84+.38*Math.sin(beat),-.26-.22*Math.sin(kick-.85),k)
          b['Foot'+side].rotation.set(-.64+.12*Math.sin(kick),0,0)
        }
      }else if(p.mantle?.stroke){
        poseStroke(actor,p,p.mantle.stroke)
      }else if(p.mantle){
        const m=p.mantle,t=(p.elapsed-m.start)/.52,k=Math.sin(Math.PI*t)
        const press=smooth(0,.14,t)*(1-smooth(.45,.77,t))
        b.Hips.position.y=.945-.27*k
        b.Hips.rotation.set(-.2*k,.16*k,0)
        // Keep the knee and forehead outside the coping until the torso clears.
        const tuck=m.grip===undefined?1:smooth(.49,.72,t)
        if(m.grip!==undefined)b.Hips.position.z=Math.max(0,.53-m.grip)*press
        b.Spine.rotation.x=-(.24+.26*tuck)*k;b.Head.rotation.x=.34*k
        b.ThighR.rotation.x=(1.26+.5*tuck)*k;b.ShinR.rotation.x=-1.63*k
        b.ThighL.rotation.x=.39*k;b.ShinL.rotation.x=-.74*k
        const step=Math.hypot(p.x-m.x,p.z-m.z)
        // Place the heel of the hand just outside the wall. The palm
        // rests on the 54.5 mm overhang, 7 mm below the planted surface.
        const depth=m.grip===undefined?.42:m.grip-.112
        const height=m.ty-p.y+(m.grip===undefined?.055:.042)
        for(const sign of [-1,1]){
          reach(actor,sign>0,sign*.225,height,step-depth,press)
          wrist(actor,sign>0,1.43,0,press)
        }
      }
    }
    if(this.reading&&!this.motion&&!this.product&&(!p.moving||this.reading.opened!==undefined)){
      this.volume??=new PocketBook()
      this.volume.draw(this.reading,actor,phys.plan.data,cam,p.elapsed,!!this.seat)
    }else if(this.volume)this.volume.group.visible=false
    const tap=this.tap
    if(tap){
      const r=tap.reader
      if(!p.grounded||phys.riding||!this.watcard||Math.abs(wrap(p.heading-r.yaw))>.02||
         phys.blocked(p.x,p.y+.14,p.z,.291,1.56)){
        this.stopTap()
        return
      }
      tap.reach??=reachReader(actor,r,this.watcard,tap.start,(x,z)=>phys.height(x,z),()=>{
        const fresh=this.validatedAt===undefined
        if(fresh)this.validatedAt=p.elapsed
        r.light.visible=fresh
        tap.note(fresh?790:320,.056,.135,0)
        this.fareMessage?.(fresh?fixed('life.status.accepted'):fixed('life.status.validated'))
      })
      if(!tap.reach?.update(p.elapsed))this.stopTap()
    }
  }
}

