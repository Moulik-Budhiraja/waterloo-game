import {ref,literal} from '../localized-text-system/index.ts'
import type {Thing} from '../feature-modules/index.ts'
import type {Inventory} from '../inventory-and-ownership/index.ts'
import type {Residents} from '../resident-model/index.ts'
import {worlds} from '../resident-model/bodies.ts'
import type {GameClock} from '../game-clock/index.ts'
import type {SaveState} from '../save-state/service.ts'
import type {Economy} from '../economy/thing.ts'
import type {PhoneNetwork} from '../phone-network-and-numbers/thing.ts'
import {iso} from '../game-clock/calendar.ts'
import {links} from '../game-clock/live.ts'
import {accepts,eligible,live,minute,type Change,type Deal,type Kind,type Source,type State} from './market.ts'
import {market,type Classifieds,type Session} from './service.ts'
import {arrange} from './arrange.ts'
import {clockTime,exchange} from './exchange.ts'
import {panel} from './panel.ts'
import {payments} from './payment.ts'
import {controls} from './qa.ts'
import {trips as travellers,type Guide,type Trips} from './trip.ts'
import {classifiedsQA} from './registry.ts'
import {example,supply} from './supply.ts'
import {goods} from './goods.ts'
import type {Pickup} from '../pick-up-and-hold/index.ts'
export type {Classifieds} from './service.ts'
const id='classifieds-and-marketplace'
export default {
  id:'classifieds-and-marketplace',version:1,requires:['inventory-and-ownership','phone-network-and-numbers','resident-model','game-clock','save-state','navigation','economy','pick-up-and-hold'],accepts,
  setup(ctx){
    const {city,signal}=ctx,inv=ctx.get<Inventory>('inventory-and-ownership'),network=ctx.get<PhoneNetwork>('phone-network-and-numbers')
    const clock=ctx.get<GameClock>('game-clock'),store=ctx.get<SaveState>('save-state'),people=ctx.get<Residents>('resident-model')
    const money=ctx.get<Economy>('economy'),link=links.get(city),qa=link?.qa,nav=ctx.get<Guide>('navigation')
    let time:number|undefined,status=store.snapshot(id).status,actor='player',denied=false
    let generation=0,computer=false
    const now=()=>time??clock.now().instant
    const logs:unknown[]=[],log=(row:unknown)=>{if(qa)logs.push(structuredClone(row))}
    const offline=new Set<string>(),busy=new Set<string>()
    let reachable:((a:string)=>boolean)|undefined
    const online=(a:string)=>!offline.has(a)&&(reachable?.(a)??true)&&(a!=='player'||computer||network.status()?.reason==='connected')
    const pay=payments(inv,money,id=>store.snapshot(id,'status').status)
    // A record that could not be read stays as it is, and test scenes place their own ads.
    let daily=!qa&&(!!ctx.saved||status==='empty')
    let service:Classifieds,trips:Trips
    const town=arrange(ctx,people,network,clock,inv,pay,()=>trips,()=>service?.deals()??[])
    const available=(a:string,b:string)=>network.available(a,b)&&town.able(a)&&town.able(b)
    service=market(accepts(ctx.saved)?ctx.saved:undefined,network,{trade:town.trade,
      round:{on:()=>daily,next:supply(inv,clock,people,a=>available(a,'player'))},
      usable:(s,t)=>eligible(s,inv,t)&&available(s.author,s.author),
      online,available,free:(a)=>!busy.has(a)&&(time!==undefined||!people.current(a)?.activity),
      working(t){
        const c=clock.at(t)
        return c.minuteOfDay<480?clock.boundary(c.date,480):c.minuteOfDay>=1320?clock.boundary(iso(c.dayKey+1),480):t
      }
    },now,()=>{if(!denied)ctx.checkpoint()},log)
    ctx.onCleanup(service.stop)
    ctx.onCleanup(store.watch(id,e=>{status=e.status}))
    let reached=now()
    ctx.onCleanup(clock.participate(id,{
      due:(_,to)=>time===undefined&&service.due()<=to,
      snapshot:()=>({at:reached}),nextBoundary:()=>null,reduce(){},
      advance:(_,to,d)=>{d.at=to},validate:d=>Number.isSafeInteger(d.at),
      commit:d=>{reached=d.at},restore:d=>{reached=d.at}
    }))
    ctx.onCleanup(clock.subscribe(id,()=>{if(time===undefined&&service.due()<=reached)service.advance(reached)}))
    const refresh=()=>{if(!signal.aborted)service.advance(now())}
    const homes=link?.homes
    trips=travellers(ctx,people,nav,{
      carry:x=>town.carry(service.save(),x,now()),stow:id=>{if(!signal.aborted)town.stow(service.save(),id,now())},
      seen(a){
        // Mina waits with the dogs until their walk is over.
        if(a==='["care","Mina"]'&&!['idle','closed',undefined].includes(worlds.get(ctx.people)?.care.phase))return true
        const home=homes?.actors[homes.town.people.findIndex(p=>p.id===a)]
        return home?home.group.visible:!!people.current(a)?.present
      },
      arrived(x,a){if(mine(x))city.notify(ref('city.dialog.original',{value:literal(people.get(a)!.name+' is at the meeting point.','en-CA')}))},
      blocked:(x,spot)=>service.suggest(x.id,spot)
    })
    ctx.onCleanup(trips.stop)
    const mine=(x:Deal)=>x.seller==='player'||x.buyer==='player'
    const own=goods(ctx,inv,ctx.get<Pickup>('pick-up-and-hold'),()=>Math.floor(now()/minute))
    const hands=exchange(ctx,service,trips,pay,inv,now,own)
    ctx.onCleanup(inv.subscribe({},refresh))
    ctx.onCleanup(network.subscribe('player',(e:{type:string})=>{if(e.type!=='usageChanged')refresh()}))
    ctx.onCleanup(network.watch(refresh))
    const inbox=service.session({actor:'player',device:'notifications',connected:()=>!signal.aborted})
    const ended:Record<string,string>={missed:'The meeting time ran out. Nothing changed hands.',cancelled:'That classifieds sale is off.',
      unavailable:'That classifieds sale is off.',suggested:'Your meeting point is blocked. Classifieds has a new spot.'}
    function news(e:Change,d:State){
      const x=d.deals?.find(x=>x.id===e.id)
      if(e.type==='dealChanged'&&x){
        if(e.reason==='booked')return 'Meeting booked for '+clockTime(x.start)+', '+x.place.name
        return ended[e.reason]
      }
      const c=e.type==='messageDelivered'&&d.chats.find(c=>c.id===e.id),l=c&&c.lines[e.revision-1]
      if(!c||!l)return
      if(l.from!=='player'&&l.text&&!(l.intent==='automatic'&&d.deals?.some(x=>x.chat===c.id&&x.at===l.at)))return 'New classifieds message'
    }
    ctx.onCleanup(inbox.subscribe(undefined,e=>{
      const text=news(e,service.save())
      if(text&&!city.open)city.notify(ref('city.dialog.original',{value:literal(text,'en-CA')}))
    }))
    let current:Session|undefined
    function connect(){
      current?.release()
      const n=++generation,device=city.devices.client
      return current=service.session({actor:'player',device,connected:()=>n===generation&&city.open&&device===city.devices.client&&
        (device==='Phone'||(device==='Laptop'?city.devices.laptop:computer||city.devices.pc&&city.devices.terminal))})
    }
    const fallback=panel(city,connect,now,()=>denied||!['empty','durable','upgraded'].includes(status),at=>{
      // Put the map's own pin on the spot.
      city.close()
      document.querySelector<HTMLElement>('#map')?.click()
      const {east,south,width}=ctx.hud.mapProjection,r=ctx.hud.full.getBoundingClientRect()
      void ctx.hud.dropPin(r.left+r.width*(.5+(at.x-east)/width),r.top+r.height*(.5+(at.z-south)/width))
    })
    let replacement:(()=>void)|undefined,listed:readonly Deal[]|undefined
    // Held stock can be advertised without creating a second inventory unit.
    function bindGoods(){
      const {sources}=service.save(),existing=new Set(sources.filter(s=>s.author==='player'&&s.active).map(s=>s.subject))
      for(const u of inv.held('player')){
        if(existing.has(u.id)||u.path.length||u.def.socket||u.def.use)continue
        const item=u.def.kind.toLowerCase()
        const kind=/^(course book|textbook|book)$/.test(item)?'book':/^(bike|folded bike|bicycle)$/.test(item)?'bike':
          /^(desk|chair|stool|folding stool|table)$/.test(item)?'furniture':null
        if(!kind)continue
        // Something sold and bought back needs a new version of its old entry.
        const id='held/'+u.id,s:Source={id,subject:u.id,storage:u.id,author:'player',city:'Waterloo',area:'University of Waterloo',kind,
          revision:(sources.find(s=>s.id===id)?.revision??0)+1,active:true,inferred:true,until:Number.MAX_SAFE_INTEGER,facts:{},title:u.def.kind,
          description:(u.def.condition??'Used')+'. Campus pickup.',price:kind==='book'?30:kind==='bike'?100:20}
        if(eligible(s,inv,now()))service.registerSource(s)
      }
    }
    const entry={...fallback,open:()=>{bindGoods();refresh();(replacement??fallback.open)()},leave(){hands.leave();generation++;current?.release();current=undefined;fallback.leave()},
      topic:hands.topic,tick:hands.tick,presenting:hands.presenting}
    const session=(a=actor,device=a==='player'?city.devices.client:'resident')=>service.session({actor:a,device,connected:()=>!signal.aborted})
    function sellers(){
      const list:string[]=[]
      for(const a of people.walletOwners()){
        if(!['player','p0003','p0004'].includes(a)&&(people.get(a)?.age??18)>=18&&network.available(a,'player'))list.push(a)
        if(list.length===6)break
      }
      return list
    }
    function seedSource(kind:Kind,author:string,publish=true){
      const s=example(inv,clock,now(),kind,author)
      if(!eligible(s,inv,now())||!network.available(author,author))return
      if(!service.registerSource(s))throw Error('Cannot register '+s.id)
      if(!publish)return s.id
      const client=session(author)
      return client.submit(client.command({op:'publish',expected:s.revision,target:s.id}))
    }
    if(qa){
      const api={ready:true,sellers,session,service,inv,money,network,now,seedSource,...controls(ctx,{service,trips,hands,town,inv,money,now}),
        reset(){
          trips.reset();town.force()
          time=Date.parse('2026-04-24T16:00:00Z');actor='player';computer=false;offline.clear();busy.clear();logs.length=0
          city.close();service.reset();network.location('outside')
          const wallet=money.wallet('p0003')
          if(wallet!=='missing'&&money.balance(wallet[0].id)==='missing')money.open({producer:id+'/wallet',serial:1,actor:'world',reason:'opening',place:'offsite',instant:now(),id:wallet[0].id,cents:10000})
        },
        setActor(a:string){actor=a},
        setEndpoint(a:string,on:boolean,free=true){
          if(on)offline.delete(a);else offline.add(a)
          if(free)busy.delete(a);else busy.add(a)
          refresh()
        },
        setRoute(bars:number){
          network.location(bars===4?'outside':{place:'LIB',x:0,y:0,z:0,level:0,grade:2,basement:1})
          refresh()
        },
        setClient(device:'Phone'|'Computer'){computer=device==='Computer';city.devices.use(device)},
        /** Residents place their own ads from now on. */
        daily(on:boolean){daily=on;refresh()},
        setClock(t:number){time=t},advanceTo(t:number){if(t>=now()){time=t;refresh()}},
        /** While on, no change reaches the save. This also works from inside a handover. */
        denyWrite(on:boolean){denied=on;if(!on)ctx.checkpoint()},eventLog:()=>structuredClone(logs),
        counters:()=>({handles:service.count(),used:network.plan()?.used,status}),waitFor:async()=>{await Promise.resolve()},
        interrupt:entry.leave,connect}
      classifiedsQA.set(city,api)
      ctx.onCleanup(()=>classifiedsQA.delete(city))
    }
    city.classifieds=entry
    ctx.onCleanup(()=>{entry.leave();if(city.classifieds===entry)delete city.classifieds
      if(city.panel.dataset.page==='Classifieds')city.close()})
    return {service:{session:connect,registerSource:service.registerSource,removeSource:service.removeSource,
      reachability(fn:(a:string)=>boolean){reachable=fn;refresh();return ()=>{if(reachable===fn){reachable=undefined;refresh()}}},
      attach(open:()=>void){replacement=open;return ()=>{if(replacement===open)replacement=undefined}}},
      save(){
        for(const p of trips.progress())service.progress(p.deal,p)
        return service.save()
      },
      update(frame){
        // A payment that outlived its history shows up on the first look after loading.
        if(!listed||service.due()<=now())refresh()
        // Goods a resident was still holding when a sale ended with the game closed.
        if(!listed)for(const x of service.save().deals??[])if(!live(x))town.stow(service.save(),x.id,now())
        const deals=service.deals()
        if(deals!==listed){listed=deals;town.publish(service.save())}
        trips.update(deals,now(),frame.dt)
        own.update()
      }}
  }
} satisfies Thing
