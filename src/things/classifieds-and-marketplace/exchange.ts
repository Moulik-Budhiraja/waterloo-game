import {Vector3} from 'three'
import {smooth} from '../../geo.ts'
import {firstName} from '../../city-state.ts'
import type {Person} from '../../people.ts'
import type {Context} from '../feature-modules/index.ts'
import {choice,label,original,verbatim,type Choice} from '../localized-text-system/city.ts'
import {ref,type Reference} from '../localized-text-system/index.ts'
import {itemId,type Inventory} from '../inventory-and-ownership/index.ts'
import type {Place as Custody} from '../inventory-and-ownership/graph.ts'
import {minute,source,about,type Deal} from './market.ts'
import type {Classifieds} from './service.ts'
import type {payments} from './payment.ts'
import type {Trips} from './trip.ts'
import {clock,price,refused} from './words.ts'

const reach=1.5,player='player',page='classifieds-trade',pack:Custody={parent:itemId('city-property','pack'),slot:'main'}
type Spot={x:number,y:number,z:number}
type View={deal:string,n:number,since:number,start?:number,to?:Custody,gap?:number}
const distance=(a:{x:number,z:number},b:{x:number,z:number})=>Math.hypot(a.x-b.x,a.z-b.z)

/** The face-to-face half of a sale. Nothing changes hands before the hands meet. */
export function exchange(ctx:Context,service:Classifieds,trips:Trips,pay:ReturnType<typeof payments>,inv:Inventory,now:()=>number){
  const {city,player:p,physics:phys}=ctx
  let view:View|undefined,settling=false,gap:number|undefined
  const session=service.session({actor:player,device:'conversation',connected:()=>!ctx.signal.aborted})
  const other=(x:Deal)=>x.seller===player?x.buyer:x.seller
  const mine=(id:string)=>service.deals().find(x=>x.id===id&&(x.seller===player||x.buyer===player))
  const paint=(n:number,lines:Reference[],choices:Choice[])=>city.show(original(firstName(n)),lines,choices,page)
  function facts(x:Deal){
    const d=service.save(),p=about(d,x.id)
    return {title:p.title,revision:p.revision,contents:source(d,p.source).children}
  }
  // Glass stops a hand even though it can be seen through.
  function open(a:Spot,b:Spot){
    const n=Math.max(1,Math.ceil(distance(a,b)/.025))
    for(let i=0;i<=n;i++){
      const k=i/n
      if(phys.blocked(a.x+(b.x-a.x)*k,a.y+1.125+(b.y-a.y)*k,a.z+(b.z-a.z)*k,.035,.07))return false
    }
    return true
  }
  // Everything that must hold from the first movement to contact.
  function refusal(x:Deal,n:number,to?:Custody):Reference|undefined{
    const r=trips.waiting(x,other(x)),t=now()
    if(t<x.start)return ref('classifieds-and-marketplace.trade.early',{time:clock(x.start)})
    if(t>=x.end)return label('classifieds-and-marketplace.trade.over')
    if(!r||r.id!==n)return label('classifieds-and-marketplace.trade.absent')
    if([p,r].some(q=>distance(q,x.place)>2))return label('classifieds-and-marketplace.trade.far')
    if(city.state.data.custody||city.life.motion||!p.grounded||!city.allows('use','classifieds',1))return label('classifieds-and-marketplace.trade.not-now')
    if(distance(p,r)>1.12||Math.abs(p.y-r.y)>.25)return label('classifieds-and-marketplace.trade.apart')
    if(!open(p,r))return label('classifieds-and-marketplace.trade.behind')
    if(inv.get(x.subject)?.holder!==x.seller)return ref('classifieds-and-marketplace.trade.without',{who:x.seller===player?'you':'they'})
    const no=to&&pay.preview(x,t,to,facts(x).contents)
    return no?refused(no):undefined
  }
  function close(reason?:Reference){
    city.close()
    if(reason)city.notify(reason)
  }
  /** Ends a reach that has not paid. The meeting stands. */
  function leave(){
    const v=view
    view=undefined
    if(v?.start!==undefined&&!settling)service.interrupt(v.deal)
  }
  function begin(id:string,n:number,to:Custody){
    const x=mine(id),no=x?refusal(x,n,to):label('classifieds-and-marketplace.trade.over')
    if(!view||view.start!==undefined)return
    if(no)return close(no)
    try{session.submit(session.command({op:'exchange',target:id,expected:facts(x!).revision,to}))}
    catch(e){return close(refused(e))}
    Object.assign(view,{start:p.elapsed,to})
    paint(n,[label('classifieds-and-marketplace.trade.busy')],[choice(label('classifieds-and-marketplace.trade.stop'),()=>close())])
  }
  function terms(x:Deal,n:number){
    const buying=x.buyer===player,hand:Custody={actor:x.buyer,slot:'right'},no=refusal(x,n,hand),{title,revision}=facts(x)
    const short=buying?x.price-pay.cash(player):0,amount=price(x.price),{condition}=session.inspect(x.id)!,choices:Choice[]=[]
    if(short<=0){
      if(!no)choices.push(choice(ref(buying?'classifieds-and-marketplace.trade.take':'classifieds-and-marketplace.trade.give',{amount}),()=>begin(x.id,n,hand)))
      if(buying&&!refusal(x,n,pack))choices.push(choice(ref('classifieds-and-marketplace.trade.pack',{amount}),()=>begin(x.id,n,pack)))
    }
    const why=short>0?ref('classifieds-and-marketplace.trade.short',{who:'you',amount:price(short)}):choices.length?undefined:no
    if(x.moved)choices.push(choice(label('classifieds-and-marketplace.meeting.move'),()=>{
      session.submit(session.command({op:'move',target:x.id,expected:revision}))
      close(label('classifieds-and-marketplace.trade.moved'))
    }))
    const {name}=x.place,where=now()>=x.start?ref('classifieds-and-marketplace.trade.left',{place:verbatim(name),count:Math.max(0,Math.ceil((x.end-now())/minute))}):original(name)
    view={deal:x.id,n,since:p.elapsed}
    paint(n,[original(title+(condition?' · '+condition:'')),ref('classifieds-and-marketplace.trade.price',{side:buying?'buying':'selling',amount}),where,...why?[why]:[]],
      [...choices,choice(label('classifieds-and-marketplace.trade.leave'),()=>close())])
  }
  return {leave,
    presenting:()=>!!view,
    topic(n:number,choices:Choice[],valid:()=>boolean){
      const trip=trips.bound(n),x=trip&&mine(trip.deal)
      if(x)choices.unshift(choice(ref('classifieds-and-marketplace.trade.topic',{title:verbatim(facts(x).title),amount:price(x.price)}),()=>{
        const fresh=mine(x.id)
        if(valid()&&fresh)terms(fresh,n)
        else close()
      }))
    },
    tick(avatar:Person){
      const v=view
      if(!v)return
      // Opening the phone or another page drops the handover and keeps that page.
      if(!city.open||city.panel.dataset.page!==page)return leave()
      const x=mine(v.deal),r=city.crowd.selected.find(r=>r.id===v.n),body=r?.actor?.person
      if(!x)return close(label('classifieds-and-marketplace.trade.over'))
      if(!r||!body||city.crowd.hold!==v.n||!city.facing(r))return close(v.start===undefined?undefined:label('classifieds-and-marketplace.trade.stopped'))
      const t=v.start===undefined?0:p.elapsed-v.start,contact=t>=reach-1e-6
      if(v.start!==undefined){
        const no=refusal(x,v.n,contact?v.to:undefined)
        if(no)return close(no)
      }
      const k=Math.min(.5,.4/distance(p,r))+.09*smooth(0,1.2,t)
      const point=new Vector3(r.x+(p.x-r.x)*k,r.y+1.16,r.z+(p.z-r.z)*k),{hands}=city.life
      const [giver,taker]=x.seller===player?[avatar,body]:[body,avatar]
      const hand=hands.present(giver,point,smooth(0,.35,p.elapsed-v.since))
      if(v.start===undefined)return
      v.gap=hands.present(taker,point,smooth(.1,1.1,t)).distanceTo(hand)
      if(!contact)return
      gap=v.gap
      if(gap>.09)return close(label('classifieds-and-marketplace.trade.reach'))
      const {title,contents}=facts(x)
      let no:string|undefined
      settling=true
      try{no=service.settle(x.id,deal=>pay.pay(deal,now(),title,contents))}finally{settling=false}
      view=undefined
      if(no)return close(refused(no))
      paint(v.n,[x.buyer===player?ref('classifieds-and-marketplace.trade.paid',{amount:price(x.price),title:verbatim(title)}):
        ref('classifieds-and-marketplace.trade.sold',{amount:price(x.price)})],[choice(label('classifieds-and-marketplace.trade.leave'),()=>close())])
    },
    /** How far apart the hands were at the last contact. */
    gap:()=>gap,
    state:()=>view&&{...view,elapsed:view.start===undefined?undefined:p.elapsed-view.start}}
}
