import {ref,literal} from '../localized-text-system/index.ts'
import type {Thing} from '../feature-modules/index.ts'
import type {Inventory} from '../inventory-and-ownership/index.ts'
import type {Residents} from '../resident-model/index.ts'
import type {GameClock} from '../game-clock/index.ts'
import type {SaveState} from '../save-state/service.ts'
import type {Economy} from '../economy/thing.ts'
import type {PhoneNetwork} from '../phone-network-and-numbers/thing.ts'
import {iso} from '../game-clock/calendar.ts'
import {links} from '../game-clock/live.ts'
import {accepts,eligible,type Kind,type Source} from './market.ts'
import {market,type Session} from './service.ts'
import {panel} from './panel.ts'
import {classifiedsQA} from './registry.ts'
import {example} from './supply.ts'
export type {Classifieds} from './service.ts'
const id='classifieds-and-marketplace'
export default {
  id:'classifieds-and-marketplace',version:1,requires:['inventory-and-ownership','phone-network-and-numbers','resident-model','game-clock','save-state','navigation','economy'],accepts,
  setup(ctx){
    const {city,signal}=ctx,inv=ctx.get<Inventory>('inventory-and-ownership'),network=ctx.get<PhoneNetwork>('phone-network-and-numbers')
    const clock=ctx.get<GameClock>('game-clock'),store=ctx.get<SaveState>('save-state'),people=ctx.get<Residents>('resident-model')
    const money=ctx.get<Economy>('economy'),qa=links.get(city)?.qa
    ctx.get('navigation')
    let time:number|undefined,status=store.snapshot(id).status,actor='player',denied=false
    let generation=0,computer=false
    const now=()=>time??clock.now().instant
    const logs:unknown[]=[],log=(row:unknown)=>{if(qa)logs.push(structuredClone(row))}
    const offline=new Set<string>(),busy=new Set<string>()
    let reachable:((a:string)=>boolean)|undefined
    const online=(a:string)=>!offline.has(a)&&(reachable?.(a)??true)&&(a!=='player'||computer||network.status()?.reason==='connected')
    const service=market(accepts(ctx.saved)?ctx.saved:undefined,network,{
      usable:(s,t)=>eligible(s,inv,t)&&network.available(s.author,s.author),
      online,available:network.available,free:(a)=>!busy.has(a)&&(time!==undefined||!people.current(a)?.activity),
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
    ctx.onCleanup(inv.subscribe({},refresh))
    ctx.onCleanup(network.subscribe('player',(e:{type:string})=>{if(e.type!=='usageChanged')refresh()}))
    ctx.onCleanup(network.watch(refresh))
    const inbox=service.session({actor:'player',device:'notifications',connected:()=>!signal.aborted})
    ctx.onCleanup(inbox.subscribe(undefined,e=>{
      if(e.type!=='messageDelivered')return
      const c=service.save().chats.find(c=>c.id===e.id)
      if(c&&c.lines[e.revision-1]?.from!=='player'&&!city.open)city.notify(ref('city.dialog.original',{value:literal('New classifieds message','en-CA')}))
    }))
    let current:Session|undefined
    function connect(){
      current?.release()
      const n=++generation,device=city.devices.client
      return current=service.session({actor:'player',device,connected:()=>n===generation&&city.open&&device===city.devices.client&&
        (device==='Phone'||(device==='Laptop'?city.devices.laptop:computer||city.devices.pc&&city.devices.terminal))})
    }
    const fallback=panel(city,connect,now,()=>denied||!['empty','durable','upgraded'].includes(status))
    let replacement:(()=>void)|undefined
    // Held stock can be advertised without creating a second inventory unit.
    function bindGoods(){
      const existing=new Set(service.save().sources.map(s=>s.subject))
      for(const u of inv.held('player')){
        if(existing.has(u.id)||u.path.length||u.def.socket||u.def.use)continue
        const item=u.def.kind.toLowerCase()
        const kind=/^(course book|textbook|book)$/.test(item)?'book':/^(bike|folded bike|bicycle)$/.test(item)?'bike':
          /^(desk|chair|stool|folding stool|table)$/.test(item)?'furniture':null
        if(!kind)continue
        const s:Source={id:'held/'+u.id,subject:u.id,author:'player',city:'Waterloo',area:'University of Waterloo',kind,
          revision:1,active:true,inferred:true,until:Number.MAX_SAFE_INTEGER,facts:{},title:u.def.kind,
          description:(u.def.condition??'Used')+'. Campus pickup.',price:kind==='book'?30:kind==='bike'?100:20}
        if(eligible(s,inv,now()))service.registerSource(s)
      }
    }
    const entry={...fallback,open:()=>{bindGoods();refresh();(replacement??fallback.open)()},leave(){generation++;current?.release();current=undefined;fallback.leave()}}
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
      const api={ready:true,sellers,session,service,inv,money,network,now,seedSource,
        reset(){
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
        setClock(t:number){time=t},advanceTo(t:number){if(t>=now()){time=t;refresh()}},
        denyWrite(on:boolean){denied=on;if(!on)ctx.checkpoint()},eventLog:()=>structuredClone(logs),
        counters:()=>({handles:service.count(),used:network.plan()?.used,status}),waitFor:async()=>{await Promise.resolve()},
        interrupt:entry.leave,connect}
      classifiedsQA.set(city,api)
      ctx.onCleanup(()=>classifiedsQA.delete(city))
    }else if(!ctx.saved&&status==='empty'){
      const candidates=sellers()
      for(const [i,k] of (['furniture','bike','sublet','roommate','pet','job','book'] as const).entries()){
        const a=k==='book'?'p0003':candidates[i]
        if(a&&network.available(a,'player'))seedSource(k,a)
      }
    }
    city.classifieds=entry
    ctx.onCleanup(()=>{entry.leave();if(city.classifieds===entry)delete city.classifieds
      if(city.panel.dataset.page==='Classifieds')city.close()})
    return {service:{session:connect,registerSource:service.registerSource,removeSource:service.removeSource,
      reachability(fn:(a:string)=>boolean){reachable=fn;refresh();return ()=>{if(reachable===fn){reachable=undefined;refresh()}}},
      attach(open:()=>void){replacement=open;return ()=>{if(replacement===open)replacement=undefined}}},
      save:service.save,update(){if(service.due()<=now())refresh()}}
  }
} satisfies Thing
