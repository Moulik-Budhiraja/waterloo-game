import type {Thing} from '../feature-modules/index.ts'
import type {Residents} from '../resident-model/index.ts'
import type {SaveState} from '../save-state/service.ts'
import type {GameClock} from '../game-clock/index.ts'
import {links} from '../game-clock/live.ts'
import {accepts,network,type Receipt} from './network.ts'
import {Directory,directory,digits,listings} from './directory.ts'
export type {PhoneNetwork} from './network.ts'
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
    const service=network(r,accepts(ctx.saved)?ctx.saved:undefined,proofs,()=>{
      ctx.checkpoint()
      status=store.snapshot(id).status
    },['corrupt','unsupported','migration-failed','newer'].includes(status))
    ctx.onCleanup(service.stop)
    ctx.onCleanup(store.watch(id,e=>{status=e.status}))
    let count=r.size()
    function sync(){
      if(count!==r.size()){service.sync();count=r.size()}
    }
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
    function finish(c?:Receipt){
      if(!c)return ''
      const result=c.origin==='meeting'?service.exchange(c):service.confirm(c)
      return typeof result==='object'&&result.left==='give'?' We traded numbers.':' No numbers exchanged.'
    }
    function topic(target:string|number,choices:Choice[],valid:()=>boolean){
      const speaker=identify(target)
      if(!speaker||service.contact('player',speaker)&&service.contact(speaker,'player'))return
      const decide=offer(target,'meeting')
      if(decide)choices.push(['Trade numbers',()=>{
        const c=valid()&&decide()
        const reply=c?finish(c):'No numbers exchanged.'
        city.close();city.notify(reply.trim())
      }])
    }
    function options(choices:Choice[]){
      const contacts=()=>{
        const entries=service.contacts('player')
        city.show('Contacts',['My number · '+(service.self('player')?.number??'Unavailable'),
          ...entries.map(e=>e.name+' · '+e.number)].join('\n'),[['Back',()=>city.phone()]])
      }
      const entries=[...listings].sort((a,b)=>a[1].localeCompare(b[1]))
      function page(start:number){
        const buttons:Choice[]=[]
        if(start>0)buttons.push(['Previous',()=>page(start-6)])
        if(start+6<entries.length)buttons.push(['Next',()=>page(start+6)])
        buttons.push(['Back',()=>city.phone()])
        city.show('Business directory',entries.slice(start,start+6).map(([k,name])=>name+' · '+service.business(k)?.number).join('\n'),buttons)
      }
      choices.push(['Contacts',contacts],['Business directory',()=>page(0)])
    }
    const qa=link.qa?{probe:service,status:()=>status,directory,digits,
      isolated:network,reserved:()=>new Directory(2999999)}:{}
    city.numbers={offer,topic,finish,options,...qa}
    ctx.onCleanup(()=>{city.numbers=undefined})
    const {save,stop,confirm,prepare,sync:refresh,...api}=service
    return {service:Object.freeze(api),save,update:sync,teardown:stop}
  }
} satisfies Thing
