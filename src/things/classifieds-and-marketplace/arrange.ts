import {crew} from '../../picnic.ts'
import type {Context} from '../feature-modules/index.ts'
import type {GameClock} from '../game-clock/index.ts'
import {iso} from '../game-clock/calendar.ts'
import type {Inventory} from '../inventory-and-ownership/index.ts'
import type {Change,Request} from '../inventory-and-ownership/rights.ts'
import type {PhoneNetwork} from '../phone-network-and-numbers/thing.ts'
import {seed,type Residents} from '../resident-model/index.ts'
import {about,canonical,live,minute,source,type Deal,type State,type Trade} from './market.ts'
import type {payments} from './payment.ts'
import {travel,type Trips} from './trip.ts'

const owner='classifieds-and-marketplace',player='player'
const opening=480,closing=1320,morning=540
/** What a sale needs from the town around it: free people, somewhere to meet and someone to buy. */
export function arrange(ctx:Context,people:Residents,network:PhoneNetwork,clock:GameClock,inv:Inventory,
  pay:ReturnType<typeof payments>,trips:()=>Trips,deals:()=>readonly Deal[]){
  const forced={buyer:undefined as string|undefined}
  function able(a:string){
    if(a===player)return true
    const v=people.get(a)
    return !!v&&v.death===undefined&&!people.current(a)?.absent
  }
  // Shifts, assignments and promises made elsewhere. Our own meetings are
  // compared by the market itself.
  function clear(a:string,from:number,to:number){
    if(a===player)return true
    const v=people.get(a)
    if(!v||!able(a))return false
    const m=clock.at(from).minuteOfDay,span=(to-from)/minute,errand=people.current(a)?.activity
    const shifts=[...v.shift?[v.shift]:[],...crew.includes(a)?[[1020,1290]]:[]]
    return !shifts.some(([x,y])=>[m,m+1440].some(n=>n<y&&n+span>x))&&
      ![...v.assignments,...errand?[errand]:[]].some(r=>r.start*minute<to&&(r.end===null||r.end*minute>from))&&
      !Object.entries(v.values).some(([k,row])=>{
        // An event gives the time of the booking and when they are home again. Other plans have a start and an end.
        const [kind,provider]=JSON.parse(k),q=(row as {value?:{start?:number,end?:number,at?:number,until?:number,active?:boolean}}).value
        const start=q?.start??q?.at,end=q?.end??q?.until
        return kind==='commitment'&&provider!==owner&&q?.active!==false&&start!==undefined&&end!==undefined&&start<to&&end>from
      })
  }
  const trade:Trade={clear,warm,cash:pay.cash,paid:pay.paid,value:s=>s.price,condition:s=>inv.get(s.subject)?.def.condition,
    open(from,to){
      const a=clock.at(from),b=clock.at(to)
      return a.dayKey===b.dayKey&&a.minuteOfDay>=opening&&b.minuteOfDay<=closing
    },
    morning(t){
      const c=clock.at(t)
      return clock.boundary(c.minuteOfDay<morning?c.date:iso(c.dayKey+1),morning)
    },
    meet(s,seller,buyer,t){
      if(s.area!=='University of Waterloo')return {reason:'There’s no meeting point for that area yet.'}
      const place=trips().spot(t),ways:Record<string,number>={}
      if(!place)return {reason:'Still looking for a meeting point. Try again in a moment.',pending:true}
      if(place==='none')return {reason:'There’s no clear parking lot to meet in right now.'}
      for(const a of [seller,buyer]){
        if(a===player){
          // Walking paths bend. Nobody is held to this. It only sets the earliest time.
          const d=Math.hypot(ctx.player.x-place.spots[0][0],ctx.player.z-place.spots[0][1])
          ways[a]=d<.5?0:travel(1.4*d/1.33)
          continue
        }
        const e=trips().estimate(a,place,t)
        if(e.pending)return {reason:'Still working out the walk there. Try again in a moment.',pending:true}
        if(!e.route)return {reason:a===seller?'The seller can’t walk there right now.':'The buyer can’t walk there right now.'}
        ways[a]=travel(e.route.seconds)
      }
      return {place,travel:ways}
    },
    buyer(p,s,t){
      const {date}=clock.at(t),order=(a:string)=>seed(JSON.stringify([date,s.city,s.kind,a,p.id]))
      const fit=(a:string)=>!p.buyers?.tried.includes(a)&&(people.get(a)?.age??0)>=18&&able(a)&&network.available(p.author,a)&&
        pay.cash(a)>=1&&!deals().some(x=>x.seller===a||x.buyer===a)&&clear(a,t,t+minute)
      const a=forced.buyer??people.walletOwners().filter(a=>/^p\d+$/.test(a)).map(a=>({a,n:order(a)}))
        .sort((x,y)=>x.n-y.n||(x.a<y.a?-1:1)).find(r=>fit(r.a))?.a
      if(a)warm(a,t)
      return a
    }}
  /** Work out the place and walk early, so an accepted price seldom has to wait for them. */
  function warm(a:string,t:number){
    const place=trips().spot(t)
    if(place&&place!=='none'&&a!==player)trips().estimate(a,place,t)
  }
  // Other features read these when they ask whether a resident is free.
  function publish(d:State){
    for(const x of d.deals??[])for(const a of [x.seller,x.buyer]){
      const v=a===player?undefined:people.get(a)
      if(!v||v.death!==undefined)continue
      const value={start:x.start-(x.travel[a]??0),end:x.end,active:live(x)},old=people.fact(a,owner,x.id,'commitment')
      if(!old&&!value.active||canonical(old)===canonical(value))continue
      people.commit(owner,people.serial(owner)+1,{[a]:v.revision},[{kind:'commitment',id:a,provider:owner,key:x.id,version:1,value}])
    }
  }
  function shift(id:string,actor:string,t:number,place:Change['place']){
    const producer=JSON.parse(id)[0] as string
    const q:Request={producer,serial:inv.serial(producer),actor,minute:Math.floor(t/minute),expected:{},changes:[{id,kind:'move',place}]}
    const plan=inv.preview(q)
    return plan.status==='valid'&&inv.commit({...q,expected:plan.expected}).status==='committed'
  }
  const stored=(d:State,x:Deal)=>source(d,about(d,x.id).source).storage??'closet/'+x.seller
  /** The seller leaves with the goods in hand. */
  function carry(d:State,x:Deal,t:number){
    const u=inv.get(x.subject)
    if(x.seller===player||u?.owner!==x.seller||!('anchor' in u.place)||u.place.anchor!==stored(d,x))return
    for(const slot of ['right','left'])if(shift(x.subject,x.seller,t,{actor:x.seller,slot}))return
  }
  /** A resident puts away what they still have in hand, whether unsold or just bought. */
  function stow(d:State,id:string,t:number){
    const x=d.deals?.find(x=>x.id===id),u=x&&inv.get(x.subject)
    if(!x||!u)return
    const sold=x.state==='sold',a=sold?x.buyer:x.seller
    if(a!==player&&u.owner===a&&'actor' in u.place&&u.place.actor===a)
      shift(x.subject,a,t,{anchor:sold?'closet/'+a:stored(d,x),offsite:true})
  }
  return {trade,able,publish,carry,stow,
    /** A test can name the next resident to answer the player's ad. */
    force(a?:string){forced.buyer=a}}
}
