import {Vector3} from 'three'
import {smooth} from '../../geo.ts'
import {firstName} from '../../city-state.ts'
import type {Person} from '../../people.ts'
import type {Context} from '../feature-modules/index.ts'
import {choice,type Choice} from '../localized-text-system/city.ts'
import {ref,literal,type Reference} from '../localized-text-system/index.ts'
import type {Inventory} from '../inventory-and-ownership/index.ts'
import type {Place as Custody} from '../inventory-and-ownership/graph.ts'
import {minute,source,about,type Deal} from './market.ts'
import type {Classifieds} from './service.ts'
import type {payments} from './payment.ts'
import type {Trips} from './trip.ts'
import {pack,say,type goods} from './goods.ts'

const reach=1.5,player='player',page='classifieds-trade'
export const clockTime=(t:number)=>new Date(t).toLocaleString('en-CA',{timeZone:'America/Toronto',hour:'numeric',minute:'2-digit'})
type Spot={x:number,y:number,z:number}
type View={deal:string,n:number,since:number,start?:number,to?:Custody,gap?:number}
const distance=(a:{x:number,z:number},b:{x:number,z:number})=>Math.hypot(a.x-b.x,a.z-b.z)

/** The face-to-face half of a sale. Nothing changes hands before the hands meet. */
export function exchange(ctx:Context,service:Classifieds,trips:Trips,pay:ReturnType<typeof payments>,inv:Inventory,now:()=>number,own:ReturnType<typeof goods>){
  const {city,player:p,physics:phys}=ctx
  let view:View|undefined,settling=false,gap:number|undefined
  const session=service.session({actor:player,device:'conversation',connected:()=>!ctx.signal.aborted})
  const other=(x:Deal)=>x.seller===player?x.buyer:x.seller
  const mine=(id:string)=>service.deals().find(x=>x.id===id&&(x.seller===player||x.buyer===player))
  const button=(text:string,run:()=>void)=>choice(ref('city.dialog.original',{value:literal(text,'en-CA')}),run)
  const paint=(n:number,lines:(string|Reference)[],choices:Choice[])=>city.show(ref('city.dialog.original',{value:literal(firstName(n),'en-CA')}),
    lines.map(v=>typeof v==='string'?ref('city.dialog.original',{value:literal(v,'en-CA')}):v),choices,page)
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
  function refusal(x:Deal,n:number,to?:Custody):string|Reference|undefined{
    const r=trips.waiting(x,other(x)),t=now(),held=ctx.controls.activity?.read().hands
    if(t<x.start)return 'We can trade from '+clockTime(x.start)+'.'
    if(t>=x.end)return 'The meeting is over'
    if(!r||r.id!==n)return 'They aren’t at the meeting point yet'
    if([p,r].some(q=>distance(q,x.place)>2))return 'Stand closer to the meeting point'
    if(held&&held.id!==x.subject)return ref('classifieds-and-marketplace.sale.hands-full')
    if(city.state.data.custody||city.life.motion||!p.grounded||!city.allows('use','classifieds',held?0:1))return 'You can’t trade right now'
    if(distance(p,r)>1.12||Math.abs(p.y-r.y)>.25)return 'Step closer'
    if(!open(p,r))return 'Something is in the way'
    if(inv.get(x.subject)?.holder!==x.seller)return x.seller===player?'You don’t have it with you':'They don’t have it with them'
    if(to&&'xyz' in to&&!own.clear(x.subject,to))return 'Something is in the way'
    return to&&pay.preview(x,t,to,facts(x).contents)
  }
  function close(reason?:string|Reference){
    city.close()
    if(reason)city.notify(typeof reason==='string'?ref('city.dialog.original',{value:literal(reason,'en-CA')}):reason)
  }
  /** Ends a reach that has not paid. The meeting stands. */
  function leave(){
    const v=view
    view=undefined
    if(v?.start!==undefined&&!settling)service.interrupt(v.deal)
  }
  function begin(id:string,n:number,to:Custody){
    const x=mine(id),no=x?refusal(x,n,to):'The meeting is over'
    if(!view||view.start!==undefined)return
    if(no)return close(no)
    try{session.submit(session.command({op:'exchange',target:id,expected:facts(x!).revision,to}))}
    catch(e){return close(e instanceof Error?e.message:'Unavailable')}
    Object.assign(view,{start:p.elapsed,to})
    paint(n,['Handing it over…'],[button('Stop',()=>close())])
  }
  function terms(x:Deal,n:number){
    const buying=x.buyer===player,hand:Custody={actor:x.buyer,slot:'right'},no=refusal(x,n,hand),{title,revision}=facts(x)
    const short=buying?x.price-pay.cash(player):0,{condition}=session.inspect(x.id)!,choices:Choice[]=[]
    if(short<=0){
      if(!no)choices.push(button(buying?`Pay $${x.price}, take it in hand`:`Hand it over for $${x.price}`,()=>begin(x.id,n,hand)))
      if(buying&&!refusal(x,n,pack))choices.push(button(`Pay $${x.price}, put it in my backpack`,()=>begin(x.id,n,pack)))
      const spot=buying?own.spot(x.subject):undefined
      if(spot&&!refusal(x,n,spot))choices.push(choice(ref('classifieds-and-marketplace.sale.ground',{amount:x.price*100}),()=>begin(x.id,n,spot)))
    }
    const why=short>0?`You’re $${short} short`:choices.length?'':no
    if(x.moved)choices.push(button('Use the new spot',()=>{
      session.submit(session.command({op:'move',target:x.id,expected:revision}))
      close('New meeting point agreed')
    }))
    const left=now()>=x.start?` · ${Math.ceil((x.end-now())/minute)} min left`:''
    view={deal:x.id,n,since:p.elapsed}
    paint(n,[title+(condition?' · '+condition:''),(buying?'You pay $':'They pay $')+x.price,x.place.name+left,why??''].filter(Boolean),
      [...choices,button('Leave',()=>close())])
  }
  return {leave,
    presenting:()=>!!view,
    topic(n:number,choices:Choice[],valid:()=>boolean){
      const trip=trips.bound(n),x=trip&&mine(trip.deal)
      if(x)choices.unshift(button(`Trade: ${facts(x).title}, $${x.price}`,()=>{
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
      if(!x)return close('The meeting is over')
      if(!r||!body||city.crowd.hold!==v.n||!city.facing(r))return close(v.start===undefined?undefined:'Handover stopped. Nothing changed hands.')
      const t=v.start===undefined?0:p.elapsed-v.start,contact=t>=reach-1e-6
      if(v.start!==undefined){
        const no=refusal(x,v.n,contact?v.to:undefined)
        if(no)return close(no)
      }
      const k=Math.min(.5,.4/distance(p,r))+.09*smooth(0,1.2,t)
      const point=new Vector3(r.x+(p.x-r.x)*k,r.y+1.16,r.z+(p.z-r.z)*k),{hands}=city.life
      const [giver,taker]=x.seller===player?[avatar,body]:[body,avatar]
      // The arm that holds the item brings it along.
      const ready=smooth(0,.35,p.elapsed-v.since),hand=giver===avatar&&own.offer(x.subject,point,ready)||hands.present(giver,point,ready)
      if(v.start===undefined)return
      v.gap=hands.present(taker,point,smooth(.1,1.1,t)).distanceTo(hand)
      if(!contact)return
      gap=v.gap
      if(gap>.09)return close('Step closer for the handover')
      const {title,contents}=facts(x)
      let refused:string|undefined
      settling=true
      try{refused=service.settle(x.id,deal=>pay.pay(deal,now(),title,contents))}finally{settling=false}
      view=undefined
      if(refused)return close(refused)
      paint(v.n,x.buyer===player?[`Paid $${x.price}. ${title} is yours.`,...'parent' in v.to!?[]:[say('xyz' in v.to!?'on-ground':'in-hand',inv.get(x.subject)!)]]:
        [`Sold for $${x.price}.`],[button('Leave',()=>close())])
    },
    /** How far apart the hands were at the last contact. */
    gap:()=>gap,
    state:()=>view&&{...view,elapsed:view.start===undefined?undefined:p.elapsed-view.start}}
}
