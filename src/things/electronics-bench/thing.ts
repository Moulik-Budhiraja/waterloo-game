import {methodName,productName} from '../crafting-interface/names.ts'
import {selectors} from '../crafting-interface/selector.ts'
import {DirectionalLight,PlaneGeometry,Mesh,MeshBasicMaterial} from 'three'
import type {Context,Thing} from '../feature-modules/index.ts'
import {positions,crosswalk,permitted,shelfReason,type Grant} from './city.ts'
import {municipality} from '../held-props-and-grips/municipality.ts'
import type {Socket} from '../makerspace-equipment/thing.ts'
import type equipment from '../makerspace-equipment/thing.ts'
import type {Crafting,Target,Work} from '../crafting-system/index.ts'
import type {Inventory} from '../inventory-and-ownership/index.ts'
import type {PlayerActivity} from '../player-activity-state/index.ts'
import {project,type InteractionArbitration,type Handle,type Offer} from '../interaction-arbitration/index.ts'
import {clear} from '../interaction-arbitration/geometry.ts'
import {action as actionText,caption,original} from '../localized-text-system/controls.ts'
import {literal,ref} from '../localized-text-system/index.ts'
import {load,type Kit} from './fit.ts'
import {mount,type Bench} from './station.ts'
import {carry} from './light.ts'
import {loadRegistry,outputs} from './load.ts'
import {sources} from './sources.ts'
import {beacon,rangeBeacon,indicator,nearest,type Pulse,type Receiver,type Reading} from './beacon.ts'
import {travel} from './index.ts'

const id='electronics-bench',light='bike-tail-light',actor='player'
type Notice=Readonly<{type:string,time:number,station?:string,unit?:string,actor:string,serial:number,revision:number,value?:string}>
type Gesture={handle:Handle,token:string,bench?:Bench,guard?:ReturnType<Bench['reserve']>,side:'R'|'L',unit:string,
  revision:number,t:number,done:boolean,origin:number[]}

function setup(ctx:Context){
  const c=ctx.get<Crafting>('crafting-system'),inv=ctx.get<Inventory>('inventory-and-ownership')
  const host=ctx.get<ReturnType<typeof equipment.setup>['service']>('makerspace-equipment')
  const activity=ctx.get<PlayerActivity>('player-activity-state'),resolver=ctx.get<InteractionArbitration>('interaction-arbitration')
  const stations=new Map<string,Bench>(),pulses=new Map<string,Pulse>(),bikes=new Map<string,Target>()
  const loads=loadRegistry(),downstream=outputs(c,inv,pulses)
  ctx.onCleanup(downstream.dispose)
  ctx.onCleanup(loads.clear)
  const stock=sources(inv,ctx.get('home-electronics'),()=>ctx.clock.current().minute)
  const handled=(kind?:string)=>kind&&c.result(kind)?.routes.some(r=>r.families.includes(id))
  const listeners=new Set<(e:Notice)=>void>()
  let time=0,action:Gesture|undefined,kit:Kit|undefined,held:ReturnType<typeof carry>|undefined,loading:Promise<void>|undefined
  let probeGap=0,switchGap=0
  const p=ctx.player
  const pending:Notice[]=[]
  let notifying=false
  function emit(type:string,station?:string,unit?:string,value?:string,serial=action?.handle.serial??0,who=actor){
    pending.push(Object.freeze({type,station,unit,value,time,serial,actor:who,revision:inv.get(unit??'')?.revision??1}))
    if(notifying)return
    notifying=true
    try{
      while(pending.length){
        const e=pending.shift()!
        for(const fn of [...listeners])if(listeners.has(fn))try{fn(e)}catch{}
      }
    }finally{notifying=false}
  }
  function finish(reason?:string){
    const a=action
    if(!a)return
    action=undefined
    a.guard?.release();a.bench?.withdraw()
    if(reason&&!a.done){activity.cancel(a.token,reason);a.handle.report('cancel',reason)}
    else{a.handle.report('finish');activity.finish(a.token)}
  }
  const waiting=new Set<string>()
  function attach(key:string){
    const s=c.station(key)
    if(!kit||!s||s.family!==id||stations.has(key))return
    if(host.read(key,actor)?.job){waiting.add(key);return}
    const bench=mount(ctx,c,inv,s,kit)
    if(bench){waiting.delete(key);stations.set(key,bench);emit('ready',key)}
    else waiting.add(key)
  }
  function ensure(){
    if(kit||loading)return loading
    return loading=load(ctx.signal).then(result=>{
      if(ctx.signal.aborted){result.dispose();return}
      kit=result;held=carry(ctx,inv,kit,c)
      for(const key of c.stations())attach(key)
    }).catch(e=>{if(!ctx.signal.aborted)console.warn('Electronics instruments',e)}).finally(()=>{loading=undefined})
  }
  ctx.onCleanup(host.subscribe(event=>{
    const {type,id:key}=event as {type:string,id:string}
    if(type==='ready'&&c.station(key)?.family===id){
      if(kit)attach(key)
      else void ensure()
    }
    if(type==='invalidation'&&stations.has(key)&&(event as {event?:{cause?:string}}).event?.cause==='condition')
      emit('damaged',key)
    if(type==='removal')waiting.delete(key)
    if(type==='removal'&&stations.has(key)){
      if(action?.bench?.id===key)finish('unload')
      stations.get(key)?.dispose();stations.delete(key);emit('removed',key)
    }
  }))
  ctx.onCleanup(c.subscribe({},e=>{
    const key=e.station
    if(key&&waiting.has(key)&&(e.type==='finish'||e.type==='cancel')){
      queueMicrotask(()=>{if(!ctx.signal.aborted&&waiting.has(key))attach(key)})
    }
  }))
  ctx.onCleanup(host.bindProcess(id,{revision:1,
    change(event){
      const e=event as {type:string,station:string,actor:string,result?:{item?:string},sequence:number}
      if(e.type==='result'&&e.result?.item)emit('assembled',e.station,e.result.item,undefined,e.sequence,e.actor)
    },
    motion(_,parts){
      for(const bench of stations.values())if(bench.rig.head===parts.get('head'))bench.draw()
    }}))
  function activate(work:Work){
    pulses.set(work.unit,{until:time+2,serial:action!.handle.serial})
    const shoulder={x:p.x,y:p.y+1.374,z:p.z}
    const targets=[...bikes.values()].flatMap(b=>{
      let s
      try{s=b.read()}catch{return []}
      if(!s?.open||Math.abs(s.point.y-shoulder.y)>.750000001||!clear(ctx.physics,shoulder,s.point))return []
      const d=Math.hypot(s.point.x-p.x,s.point.z-p.z)
      return d<=1.200000001?[{b,d}]:[]
    }).sort((a,b)=>a.d-b.d||a.b.id.localeCompare(b.b.id))
    try{targets[0]?.b.mix(work)}catch{}
  }
  const receivers=()=>[...stations.values()].map(b=>b.receiver)
  const available=(m:Receiver)=>m.available()&&![...pulses.values()].some(p=>p.receiver===m.id)
  function disconnect(unit:string,pulse:Pulse){
    const station=pulse.receiver
    if(!station)return
    pulse.receiver=undefined
    stations.get(station)?.receiver.display()
    emit('disconnected',station,unit,undefined,pulse.serial)
  }
  function link(unit:string,pulse:Pulse){
    if(!held||pulse.value===undefined)return
    const start=held.antenna()
    const receiver=nearest(start,receivers().filter(available),end=>!!held?.visible(unit,end))
    if(receiver){
      pulse.receiver=receiver.id
      receiver.display(pulse.value)
      emit('received',receiver.id,unit,String(pulse.value),pulse.serial)
    }
  }
  let reading:Reading|undefined
  const locked=(w:Work)=>action?.unit!==w.unit||action.bench||action.t<.15-1e-9||pulses.has(w.unit)?'switch':undefined
  ctx.onCleanup(c.registerRecipes(id,1,[rangeBeacon]))
  ctx.onCleanup(c.registerResults(id,1,[{id:light,refuse:locked,act:activate},{
    id:beacon,refuse:w=>locked(w)??(reading===undefined?'scanner':undefined),
    act:w=>pulses.set(w.unit,{until:time+2,value:reading,serial:action!.handle.serial})
  }]))
  ctx.onCleanup(activity.register(id,{use:0}))
  const wrapped=new WeakSet<Bench>()
  function free(){
    const items=inv.held(actor).filter(v=>v.grip)
    if(items.reduce((n,v)=>n+v.grip,0)>=2)return
    return items.some(v=>'actor' in v.place&&v.place.slot==='right')?'L':'R'
  }
  const selected=()=>inv.get(inv.selection(actor))
  function valid(a:Gesture){
    const body=activity.read()
    if(!ctx.avatar.body||ctx.avatar.body.released||ctx.avatar.body.controlled||body.action?.token!==a.token||body.body!=='idle'||body.status.down||body.status.injured||
       Math.hypot(p.x-a.origin[0],p.y-a.origin[1],p.z-a.origin[2])>1e-6)return false
    const item=a.bench?a.bench.inspect(actor)?.item:selected()
    return item?.id===a.unit&&item.revision===a.revision&&(a.bench?free()===a.side:item.holder===actor&&!!item.grip)
  }
  ctx.onCleanup(resolver.register({id,
    query(view){
      const offers:Offer[]=[]
      if(view.actor!==actor||action||!kit)return offers
      const item=selected()
      if(item&&handled(item.def.kind)&&item.holder===actor&&item.grip&&(view.item==='fists'||view.item===item.id)){
        const verb=c.result(item.def.kind)!.use
        offers.push({id:item.id,generation:1,verb,slot:'primary',intent:'use',kind:'use',item:view.item,self:item.id,
          priority:161,revision:item.revision,context:{owner:id,target:item.id,movement:'cancel-on-move'},...caption(original(verb[0].toUpperCase()+verb.slice(1)))})
      }
      // The right-hand selector cycles only known bills that can start.
      // Never force a substitute when a selected bill becomes unavailable.
      for(const b of stations.values()){
        const selector:Offer={id:b.id,generation:1,verb:'select',slot:'interact',intent:'use',kind:'use',directOnly:true,
          priority:160,revision:1,...actionText('electronics-bench.action.select'),context:{owner:id,target:b.id},
          space:{aim:b.panel,base:b.base.base,allowance:.450000001,reach:1.200000001,radius:.065,terminal:b.terminal}}
        if(!project(view,selector)||c.waiting(actor,b.id))continue
        const current=c.offer(actor,b.id)
        const choices=c.list(actor,b.id).filter(r=>r.status==='ready')
        const bound=selectors.has(c)
        if(!choices.length||!bound&&current&&choices.length===1)continue
        const index=choices.findIndex(r=>r.route===current?.route)
        if(bound&&!wrapped.has(b)&&index===choices.length-1&&c.selection(actor,b.id)===current?.route){
          offers.push({...selector,verb:'designs',revision:current!.route,
            ...caption(original(document.documentElement.lang==='fr-CA'?'Tous les modèles':'All designs'))})
          continue
        }
        const choice=choices[bound&&wrapped.has(b)?0:(index+1)%choices.length]
        if(choice.status!=='ready')continue
        offers.push({...selector,revision:JSON.stringify(choice.plan),metadata:{route:choice.route},
          ...caption(ref('electronics-bench.action.plan',{name:productName(c,choice.product),method:methodName(c,choice),
            seconds:choice.seconds,quality:choice.quality,risk:choice.failure}))})
      }
      if(free())for(const b of stations.values()){
        const hit=b.inspect(actor)
        if(!hit)continue
        const {item}=hit,mode=item.def.kind==='battery-pack'?'Voltage':'Continuity'
        offers.push({id:b.id,generation:1,verb:'test',slot:'interact',intent:'use',kind:'use',directOnly:true,
          priority:160,revision:item.id+'/'+item.revision,context:{owner:id,target:b.id,hands:1,movement:'cancel-on-move'},
          space:{aim:b.aim,base:b.base.base,allowance:.450000001,reach:1.200000001,radius:.04,terminal:b.terminal},
          ...caption(original(mode+' · '+item.def.kind.replaceAll('-',' ')))})
      }
      return offers
    },
    begin(handle,o){
      if(action||activity.read().body!=='idle'||activity.read().status.injured)return false
      if(o.verb==='designs'){
        const b=stations.get(o.id)
        if(!b||c.selection(actor,o.id)!==o.revision)return false
        return !!selectors.get(c)?.(o.id,handle,()=>{wrapped.add(b)})
      }
      if(o.verb==='select'){
        const route=handle.metadata?.route
        if(typeof route!=='string'||!stations.has(o.id)||JSON.stringify(c.preview(actor,o.id,route).plan)!==o.revision)return false
        wrapped.delete(stations.get(o.id)!)
        c.select(actor,o.id,route)
        return true
      }
      const bench=o.slot==='interact'&&o.verb==='test'?stations.get(o.id):undefined,item=bench?bench.inspect(actor)?.item:selected()
      const side=bench?free():item&&'actor' in item.place&&item.place.slot==='left'?'L':'R'
      if(!ctx.avatar.body||ctx.avatar.body.controlled||!item||!side||!bench&&(item.id!==o.id||pulses.has(item.id)||!c.product(item.id)?.uses))return false
      if(!bench&&item.def.kind!==light&&item.def.kind!==beacon)return c.use(actor,item.id).status==='used'
      const guard=bench?.reserve(actor,handle.serial)
      if(bench&&!guard)return false
      const token=activity.begin('use',o.context)
      if(!token){guard?.release();bench?.withdraw();return false}
      action={handle,bench,token,guard,side,unit:item.id,revision:item.revision,t:0,done:false,origin:[p.x,p.y,p.z]}
      return 'pending'
    },
    cancel(h,reason){if(action?.handle===h)finish(reason)}
  }))
  function contact(a:Gesture){
    const b=a.bench,hit=b?.inspect(actor)
    if((b?b.gap:switchGap)>.002+1e-9){
      a.done=true;a.handle.report('miss');activity.recover(a.token);return
    }
    if(!a.handle.report('contact'))return finish('contact')
    if(!b&&selected()?.def.kind===beacon){
      held?.draw(a.unit,false,1,1)
      reading=held?.measure(a.unit)
    }
    const ok=activity.commit(a.token,{effect:()=>{
      if(b)return !!hit&&!!a.guard?.contact()
      return c.use(actor,a.unit).status==='used'
    }})
    reading=undefined
    if(!ok)return finish('refused')
    a.done=true;a.handle.report('commit')
    if(!b){
      const pulse=pulses.get(a.unit)
      emit('activated',undefined,a.unit,pulse?.value===undefined?undefined:String(pulse.value))
      if(pulse)link(a.unit,pulse)
    }
    if(b&&hit){
      b.commit(a.unit+'/'+a.revision,hit.text)
      emit('tested',b.id,a.unit,hit.text)
    }
    activity.recover(a.token)
  }
  function draw(){
    const key=inv.selection(actor),pulse=pulses.get(key),remaining=(pulse?.until??time)-time
    const pressing=action&&!action.bench?travel(action.t):0
    held?.draw(key,remaining>0,pressing,Math.max(pressing,Math.min(1,remaining/.25)),pulse,time)
    for(const [unit,v] of pulses)if(v.receiver){
      const m=stations.get(v.receiver)?.receiver
      if(!m?.available()||unit!==key||selected()?.holder!==actor||!held?.group.visible||
         held.antenna().distanceTo(m.point)>8.000000001||!held.visible(unit,m.point))disconnect(unit,v)
    }
    for(const b of stations.values())b.draw()
  }
  let room=ctx.rooms.active
  function advance(dt:number){
    if(ctx.rooms.active!==room){
      room=ctx.rooms.active
      for(const key of waiting)attach(key)
    }
    if(!(dt>0))return draw()
    const a=action,end=time+dt
    if(a){
      if(!a.done&&!valid(a))finish('interrupted')
      else if(a.done&&(activity.read().body!=='idle'||activity.read().status.injured))finish()
      else{
        if(!a.done&&a.t+dt>=.15-1e-9){
          time+=.15-a.t
          if(a.bench&&!a.bench.gesture(.15,a.side,probeGap))finish('pose')
          else{const prior=a.t;a.t=.15;contact(a);a.t=prior}
        }
        a.t+=dt
        if(action===a){
          if(a.t>=.30-1e-9||activity.read().action?.token!==a.token)finish()
          else a.bench?.gesture(a.t,a.side,probeGap)
        }
      }
    }
    time=end
    for(const [key,pulse] of pulses)if(time>=pulse.until-1e-9){disconnect(key,pulse);pulses.delete(key)}
    draw()
  }
  async function install(room:Parameters<typeof host.mountMachine>[0],socket:Socket,level:1|2|3,iron:boolean){
    if(socket.kind!=='solder'||socket.variant&&socket.variant!=='solder'||![1,2,3].includes(level)||
      ctx.rooms.active!==room||ctx.signal.aborted)throw Error('Invalid electronics position')
    const key=socket.id
    await ensure()
    ctx.signal.throwIfAborted()
    if(!kit||ctx.rooms.active!==room||socket.id!==key)throw Error('Station unavailable')
    const remove=await host.mountMachine(room,{...socket,kind:'solder',variant:'solder'})
    if(ctx.signal.aborted||ctx.rooms.active!==room||socket.id!==key||!stations.get(key)?.equip(level,level,iron?level:0)){
      remove();throw Error('Electronics position expired')
    }
    return remove
  }
  const blocked=new Set<string>()
  const confirmed=new Set<string>((ctx.saved as {aliases?:string[]}|undefined)?.aliases??[])
  const service={
    ...stock,connect:downstream.connect,bindLoad:loads.bindLoad,loads:loads.loads,
    // Generic sockets remain available for documented home installations.
    mountEquipped(room:Parameters<typeof host.mountMachine>[0],socket:Socket,level:1|2|3){
      if(positions.some(row=>row.id===socket.id))throw Error('Venue credentials required')
      return install(room,socket,level,true)
    },
    // Only a venue owner can supply a measured socket and live permissions.
    // Never derive a position, title or user credential from an address.
    async mountSeat(room:Parameters<typeof host.mountMachine>[0],socket:Socket,seat:string,
      credentials:(actor:string)=>Grant|undefined,rating:1|2|3){
      const row=positions.find(r=>r.id===socket.id&&r.seat===seat)
      if(!row||!room.l.b.ref||room.level!==row.level||municipality(...room.world(socket.x,socket.z)).toLowerCase()!==row.city||
        (row.site==='sedra'||row.site==='syde')&&room.l.b.ref!=='E5'||rating>row.rating||!socket.sweep?.())
        throw Error('Unconfirmed electronics socket')
      const allow=(who:string)=>permitted(row,ctx.clock.current(),credentials(who))&&socket.access(who)&&
        (socket.run?.(who)??true)&&!!socket.sweep?.()
      try{
        const remove=await install(room,{...socket,access:allow},rating,row.iron)
        blocked.delete(row.id)
        if(!confirmed.has(row.id)){confirmed.add(row.id);ctx.checkpoint()}
        const bench=stations.get(row.id)!
        let revision=0,iron=row.iron,meter=true
        // This capability stays with the mounting owner. A streamed-out
        // controller must not change the next instance under the same key.
        return Object.assign(remove,{condition(next:number,parts:{iron:boolean,meter:boolean}){
          if(stations.get(row.id)!==bench||ctx.signal.aborted||!Number.isSafeInteger(next)||next<1||
            typeof parts.iron!=='boolean'||typeof parts.meter!=='boolean'||parts.iron&&!row.iron)return false
          if(next===revision)return parts.iron===iron&&parts.meter===meter
          if(next!==revision+1)return false
          revision=next
          if(iron===parts.iron&&meter===parts.meter)return true
          const lost=iron&&!parts.iron||meter&&!parts.meter
          iron=parts.iron;meter=parts.meter
          if(!meter&&action?.bench===bench)finish('meter')
          bench.condition(rating,meter?rating:0,iron?rating:0)
          if(lost)emit('damaged',row.id,undefined,!iron?'iron':'meter',revision)
          return true
        }})
      }catch(error){if(!stations.has(row.id))blocked.add(row.id);throw error}
    },
    stations:(place?:string)=>Object.freeze(c.stations().filter(key=>{
      const b=stations.get(key)
      return b&&(!place||[key,b.base.place.room,b.base.place.city].some(v=>v.toLowerCase()===place.toLowerCase()))
    })),
    read(key:string,who:string){
      const b=stations.get(key),s=host.read(key,who)
      if(!b||!s?.permitted)return
      const availability=c.availability(who,key)
      return Object.freeze({id:key,ready:s.status==='ready'&&!!availability?.open,status:s.status,reading:b.value||'--',
        selected:b.inspect(who)?.item.id,capabilities:availability?.tools,power:availability?.power,
        sockets:Object.freeze({work:Object.freeze({...b.base.point}),meter:Object.freeze({x:b.aim.x,y:b.aim.y,z:b.aim.z})}),
        limits:Object.freeze({input:inv.get(b.base.input.unit)?.def.bins?.input,output:inv.get(b.base.output.unit)?.def.bins?.output}),
        condition:'condition' in s.physical?s.physical.condition:undefined})
    },
    audit(city:string,includePending=false){
      const rows=includePending?positions:crosswalk(confirmed)
      return Object.freeze(rows.filter(r=>r.city===city.toLowerCase()).map(row=>{
        const mounted=stations.has(row.id)
        return Object.freeze({...row,mounted,confirmed:confirmed.has(row.id),
          status:mounted?'playable':blocked.has(row.id)||waiting.has(row.id)?'blocked':'unavailable'})
      }))
    },
    previewFrame(who:string,key:string,route:string,pins?:Record<string,string>){
      if(!stations.has(key)||!host.read(key,who)?.permitted)return
      try{
        const [product,method]=JSON.parse(route)
        const item=c.result(product)
        if(item?.routes.some(r=>r.id===method&&r.families.includes(id))){
          const preview=c.preview(who,key,route,pins)
          if(preview.reason==='unknown')return
          const reason=shelfReason(item)
          return reason?Object.freeze({...preview,status:'blocked',reason,plan:undefined}):preview
        }
      }catch{return}
    },
    inspect(who:string,key:string){
      const v=inv.get(key)
      if(!v||v.holder!==who&&v.owner!==who)return
      const product=c.product(key)
      if(!product)return
      const inputs=product.history?.used.map(unit=>{
        const receipts=inv.history(unit).flatMap(event=>event.terms.changes.flatMap(change=>{
          if(change.id!==unit)return []
          if(change.kind==='sell')return [{kind:'sale',receipt:event.terms.receipt,serial:event.serial}]
          if(change.kind!=='issue'||!change.cause)return []
          try{
            const cause=JSON.parse(change.cause)
            if(cause.phase==='recovery')return [{kind:'recovery',receipt:cause.receipt,serial:event.serial,donor:cause.donor}]
            if(cause.phase==='supply')return [{kind:'supply',receipt:cause.source,serial:event.serial}]
          }catch{}
          return []
        }))
        return Object.freeze({unit,receipts:Object.freeze(receipts.map(r=>Object.freeze(r)))})
      })
      return Object.freeze({...product,inputs:Object.freeze(inputs??[])})
    },
    sample(key:string){
      const pulse=pulses.get(key)
      if(pulse)return Object.freeze({unit:key,...pulse,...(pulse.value!==undefined?indicator(pulse.value,time+2-pulse.until):{})})
    },
    bindBike(b:Target){
      if(b.on!=='bicycle'||b.use!=='signal'||!b.id||bikes.has(b.id))throw Error('Invalid bicycle socket')
      bikes.set(b.id,b)
      return ()=>{if(bikes.get(b.id)===b)bikes.delete(b.id)}
    },
    on(type:string,listener:(event:Notice)=>void){
      const fn=(e:Notice)=>{if(e.type===type)listener(e)}
      listeners.add(fn);return ()=>listeners.delete(fn)
    }}
  if(typeof window!=='undefined'&&['127.0.0.1','localhost'].includes(location.hostname)&&location.search.includes('qa')){
    Object.assign(window,{electronicsQA:{sun:()=>new DirectionalLight(),pane:()=>new Mesh(new PlaneGeometry(2,2),new MeshBasicMaterial({transparent:true,opacity:.18,color:0x94adbf})),stations,money:ctx.get('economy'),physics:ctx.get('physics-and-ragdoll'),advance,draw,service,activity,get held(){return held},get loading(){return loading},
      set probeGap(n:number){probeGap=n},set switchGap(n:number){switchGap=n}}})
    ctx.onCleanup(()=>Reflect.deleteProperty(window,'electronicsQA'))
  }
  ctx.onCleanup(()=>{
    finish('unload');listeners.clear();held?.dispose()
    for(const b of stations.values())b.dispose()
    kit?.dispose()
  })
  ctx.onCleanup(inv.subscribe({},event=>{
    if(!kit&&!loading&&event.ids.includes(inv.selection(actor))&&handled(selected()?.def.kind))void ensure()
  }))
  if(handled(selected()?.def.kind)||c.stations().some(key=>c.station(key)?.family===id))void ensure()
  return {service,save:()=>({aliases:[...confirmed].sort()}),update({dt}:{dt:number}){advance(dt)}}
}
export function accepts(v:unknown){
  if(!v||typeof v!=='object'||Array.isArray(v))return false
  if(!Object.keys(v).length)return true
  if(Object.keys(v).length!==1||!('aliases' in v)||!Array.isArray(v.aliases))return false
  return new Set(v.aliases).size===v.aliases.length&&v.aliases.every(id=>positions.some(r=>r.id===id))
}
export default {id:'electronics-bench',scope:'world',version:1,accepts,
  requires:['makerspace-equipment','crafting-system','home-electronics','player-activity-state','inventory-and-ownership',
    'interaction-arbitration','furniture-asset-contract','audio-system','save-state','economy','physics-and-ragdoll'],setup} satisfies Thing
