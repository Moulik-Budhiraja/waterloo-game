import {ref,literal} from '../localized-text-system/index.ts'
import {english} from '../localized-text-system/screen.ts'
import {choice,label} from '../localized-text-system/city.ts'
import {entranceLevel} from '../../levels.ts'
import {two} from '../../eng-two-plan.ts'
import {contains,type Location} from './coverage.ts'
import {routing} from './routing.ts'
import type {Thing} from '../feature-modules/index.ts'
import type {Residents} from '../resident-model/index.ts'
import type {SaveState} from '../save-state/service.ts'
import type {GameClock} from '../game-clock/index.ts'
import {links} from '../game-clock/live.ts'
import {accepts as directoryAccepts,network,type Receipt} from './network.ts'
import {Directory,directory,digits,listings} from './directory.ts'
import {carrier,validCarrier,type Carrier} from './carrier.ts'
import {cityAccount} from './account.ts'
import {mobile} from './live.ts'
import {purchases} from '../../device-market.ts'
import {fixture} from './fixture.ts'
type Saved=ReturnType<ReturnType<typeof network>['save']>&{mobile?:ReturnType<Carrier['save']>}
function accepts(raw:unknown):raw is Saved{
  if(!raw||typeof raw!=='object')return false
  const {mobile,...rest}=raw as Saved
  return directoryAccepts(rest)&&(mobile===undefined||validCarrier(mobile))
}
export type PhoneNetwork=import('./network.ts').PhoneNetwork&Omit<Carrier,'save'|'stop'|'subscribe'|'reception'>&Omit<ReturnType<typeof routing>,'stop'|'sample'>
type Choice=[string,()=>void,boolean?]
const id='phone-network-and-numbers'
export default {
  id:'phone-network-and-numbers',version:1,requires:['resident-model','save-state','game-clock'],accepts,
  setup(ctx){
    const city=ctx.city,r=ctx.get<Residents>('resident-model'),store=ctx.get<SaveState>('save-state')
    const clock=ctx.get<GameClock>('game-clock'),link=links.get(city)
    if(!link||!r.get('p0003')||!city.workers.length)throw Error('Missing town')
    const home=link.homes.s
    let status=store.snapshot(id).status
    const proofs=[...(home.phone?[home.phone]:[]),...city.state.data.phoneReceipts??[]]
    const saved=accepts(ctx.saved)?ctx.saved:undefined
    const directoryState=saved&&{...saved}
    if(directoryState)delete directoryState.mobile
    const service=network(r,directoryState,proofs,()=>{
      ctx.checkpoint()
      status=store.snapshot(id).status
    },['corrupt','unsupported','migration-failed','newer'].includes(status))
    ctx.onCleanup(service.stop)
    ctx.onCleanup(store.watch(id,e=>{status=e.status}))
    let count=r.size()
    function sync(){
      if(count!==r.size()){service.sync();count=r.size()}
    }
    const register=r.register,identityPage=r.identityPage
    r.register=(...args)=>{
      const changed=register(...args)
      if(changed)sync()
      return changed
    }
    r.identityPage=batch=>{
      const changed=identityPage(batch)
      if(changed)sync()
      return changed
    }
    ctx.onCleanup(()=>{r.register=register;r.identityPage=identityPage})
    const known=r.known
    r.known=(a,b)=>{
      const person=known(a,b),entry=service.contact(a,b)
      return entry?{id:b,name:entry.name,number:entry.number}:person
    }
    ctx.onCleanup(()=>{r.known=known})
    const identify=(target:string|number)=>typeof target==='number'?r.resolve('city',target):target
    function offer(target:string|number,origin:'books'|'job'|'meeting'){
      sync()
      const speaker=identify(target)
      if(!speaker)return
      const revision=r.get(speaker)?.revision,version=service.revision()
      return ()=>{
        if(ctx.signal.aborted||speaker!==identify(target)||revision!==r.get(speaker)?.revision||version!==service.revision())return
        return service.prepare(speaker,origin,clock.now().instant)
      }
    }
    function exchange(c:Receipt){
      const result=c.origin==='meeting'?service.exchange(c):service.confirm(c)
      return label(typeof result==='object'&&result.left==='give'?'phone.contacts.exchanged':'phone.contacts.declined')
    }
    // Keep the English projection for the existing job and household callbacks.
    function finish(c?:Receipt){return c?' '+english(exchange(c)):''}
    function topic(target:string|number,choices:Choice[],valid:()=>boolean){
      const speaker=identify(target)
      if(!speaker||service.contact('player',speaker)&&service.contact(speaker,'player'))return
      const decide=offer(target,'meeting')
      if(decide)choices.push(choice(label('phone-network-and-numbers.choice.trade-numbers'),()=>{
        const c=valid()&&decide()
        const reply=c?exchange(c):label('phone.contacts.declined')
        city.close();city.notify(reply)
      }))
    }
    function options(choices:Choice[]){
      const contacts=()=>{
        const entries=service.contacts('player')
        const number=service.self('player')?.number
        city.show(label('phone-network-and-numbers.page.contacts'),[
          number?ref('phone.contacts.self',{number:literal(number)}):label('phone.contacts.unknown'),
          ...entries.map(e=>ref('phone.contacts.entry',{name:literal(e.name??''),number:literal(e.number??'')}))],[choice(label('phone.home.back'),()=>city.phone())])
      }
      const entries=service.businesses().sort((a,b)=>a[1].localeCompare(b[1]))
      function page(start:number){
        const buttons:Choice[]=[]
        if(start>0)buttons.push(choice(label('phone-network-and-numbers.choice.previous'),()=>page(start-6)))
        if(start+6<entries.length)buttons.push(choice(label('phone-network-and-numbers.choice.next'),()=>page(start+6)))
        buttons.push(choice(label('phone.home.back'),()=>city.phone()))
        city.show(label('phone-network-and-numbers.page.business-directory'),entries.slice(start,start+6).map(([k,name])=>ref('phone.contacts.entry',{name:literal(name),number:literal(service.business(k)?.number??'')})),buttons)
      }
      choices.push(choice(label('phone.home.contacts'),contacts),choice(label('phone.home.business'),()=>page(0)))
    }
    const ledger=cityAccount(city.state,saved?.mobile?.activation??clock.now().instant)
    const phone=carrier(clock,ledger,()=>ctx.checkpoint(),saved?.mobile,()=>{
      const d=city.state.data
      return !d.devices?.left&&!d.devices?.revoked&&!d.custody
    })
    ctx.onCleanup(phone.stop)
    const {rooms,player}=ctx
    function position():Location{
      const desk=city.state.data.devices?.left
      if(desk)return {...desk,place:'LIB-desk',grade:2,level:2}
      const room=rooms.active
      if(!room)return 'outside'
      const {l,level}=room,place=l.b.ref||String(l.b.id)
      const [x,z]=room.toRoom([player.x,player.z])
      return {place,level,x,z,y:player.y,grade:entranceLevel(l),
        tunnel:place==='E2'&&level===0&&contains(two.outline(0),x,z)}
    }
    const route=routing(phone,service,position)
    const transfer=()=>route.sample(true)
    function observe(on:boolean){
      rooms.onLiftTransfer=on?transfer:undefined
      if(on)route.sample()
    }
    observe(true)
    ctx.onCleanup(()=>{observe(false);route.stop()})
    city.mobile=mobile(city,phone,clock,route.sample)
    purchases.set(city.state,city.mobile.sync)
    ctx.onCleanup(()=>{purchases.delete(city.state);city.mobile?.off();city.mobile=undefined})
    const events:unknown[]=[]
    let serial=0
    if(link.qa){
      ctx.onCleanup(phone.subscribe(e=>events.push(e)))
      ctx.onCleanup(service.subscribe('player',e=>events.push(e)))
    }
    const qa=link.qa?{route,observe,place:route.location,volumes:route.registerCoverage,channel:route.can,callback:route.callback,endpoints:route.endpoint,provider:routing,first:[...listings.keys()][0],phone,fixture,probe:service,status:()=>status,directory,digits,
      trace:()=>structuredClone(events),snapshot:phone.save,commit:service.exchange,
      advanceTo:(untilMs:number)=>clock.skip({owner:'phoneQA',id:String(++serial),untilMs,reason:'test'}),
      interrupt:(instant:number)=>clock.registerSchedule('phoneQA','stop',{once:[{instant,kind:'interrupt',id:'halt'}]}),
      powerSource:(on=true)=>phone.power('pack',on),ledger:()=>structuredClone(city.state.data.phoneAccount),
      usage:(event:string,bytes:number)=>{
        const h=phone.admit({actor:'player',device:phone.status()!.id,channel:'data',event,bytes})
        return typeof h==='string'?h:phone.complete(h)
      },
      fault(){
        const write=Storage.prototype.setItem
        Storage.prototype.setItem=function(k,v){
          if(k==='waterloo.thing.1.'+id){Storage.prototype.setItem=write;throw Error('Denied phone write')}
          write.call(this,k,v)
        }
      },
      isolated:network,reserved:()=>new Directory(2999999)}:{}
    city.numbers={offer,topic,finish,options,...qa}
    ctx.onCleanup(()=>{city.numbers=undefined})
    const {save,stop,confirm,prepare,sync:refresh,slot,...api}=service
    const {save:savePhone,stop:stopPhone,reception,subscribe,...operations}=phone
    const {stop:stopRoute,sample,...channels}=route
    return {service:Object.freeze({...api,...operations,...channels,subscribe(holder:string,fn:Parameters<typeof subscribe>[0]|Parameters<typeof api.subscribe>[1]){
      const off=api.subscribe(holder,fn as Parameters<typeof api.subscribe>[1])
      const release=holder==='player'?subscribe(fn as Parameters<typeof subscribe>[0]):undefined
      return ()=>{off();release?.()}
    }}),save:()=>({...save(),mobile:savePhone()}),update(){sync();if(rooms.onLiftTransfer===transfer)route.sample();city.mobile?.sync()},teardown:stop}
  }
} satisfies Thing
