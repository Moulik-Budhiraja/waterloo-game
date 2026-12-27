import type {Context,Thing} from '../feature-modules/index.ts'
import {sites} from '../makerspace-equipment/sites.ts'
import type equipment from '../makerspace-equipment/thing.ts'
import type {Crafting,Target,Work} from '../crafting-system/index.ts'
import type {Inventory} from '../inventory-and-ownership/index.ts'
import type {PlayerActivity} from '../player-activity-state/index.ts'
import type {InteractionArbitration,Handle,Offer} from '../interaction-arbitration/index.ts'
import {clear} from '../interaction-arbitration/geometry.ts'
import {caption,original} from '../localized-text-system/controls.ts'
import {load,type Kit} from './fit.ts'
import {mount,type Bench} from './station.ts'
import {carry} from './light.ts'
import {travel} from './index.ts'

const id='electronics-bench',light='bike-tail-light',actor='player'
type Notice=Readonly<{type:string,time:number,station?:string,unit?:string,actor:string,serial:number,revision:number,value?:string}>
type Gesture={handle:Handle,token:string,bench?:Bench,guard?:ReturnType<Bench['reserve']>,side:'R'|'L',unit:string,
  revision:number,t:number,done:boolean,origin:number[]}

function setup(ctx:Context){
  const c=ctx.get<Crafting>('crafting-system'),inv=ctx.get<Inventory>('inventory-and-ownership')
  const host=ctx.get<ReturnType<typeof equipment.setup>['service']>('makerspace-equipment')
  const activity=ctx.get<PlayerActivity>('player-activity-state'),resolver=ctx.get<InteractionArbitration>('interaction-arbitration')
  const stations=new Map<string,Bench>(),pulses=new Map<string,number>(),bikes=new Map<string,Target>()
  const listeners=new Set<(e:Notice)=>void>()
  let time=0,action:Gesture|undefined,kit:Kit|undefined,held:ReturnType<typeof carry>|undefined,loading:Promise<void>|undefined
  let probeGap=0,switchGap=0
  const p=ctx.player
  function emit(type:string,station?:string,unit?:string,value?:string,serial=action?.handle.serial??0){
    const e=Object.freeze({type,station,unit,value,time,serial,actor,revision:inv.get(unit??'')?.revision??1})
    for(const fn of [...listeners])if(listeners.has(fn))try{fn(e)}catch{}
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
      kit=result;held=carry(ctx,inv,kit)
      for(const key of c.stations())attach(key)
    }).catch(e=>{if(!ctx.signal.aborted)console.warn('Electronics instruments',e)}).finally(()=>{loading=undefined})
  }
  ctx.onCleanup(host.subscribe(event=>{
    const {type,id:key}=event as {type:string,id:string}
    if(type==='ready'&&c.station(key)?.family===id){
      if(kit)attach(key)
      else void ensure()
    }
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
      const e=event as {type:string,station:string,result?:{item?:string},sequence:number}
      if(e.type==='result'&&e.result?.item)emit('assembled',e.station,e.result.item,undefined,e.sequence)
    },
    motion(_,parts){
      for(const bench of stations.values())if(bench.rig.head===parts.get('head'))bench.draw()
    }}))
  function activate(work:Work){
    pulses.set(work.unit,time+2)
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
  ctx.onCleanup(c.registerResults(id,1,[{id:light,
    refuse:w=>action?.unit!==w.unit||action.bench||action.t<.15-1e-9||pulses.has(w.unit)?'switch':undefined,act:activate}]))
  ctx.onCleanup(activity.register(id,{use:0}))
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
      if(item?.def.kind===light&&item.holder===actor&&item.grip&&(view.item==='fists'||view.item===item.id)){
        offers.push({id:item.id,generation:1,verb:'signal',slot:'primary',intent:'use',kind:'use',item:view.item,self:item.id,
          priority:161,revision:item.revision,context:{owner:id,target:item.id,movement:'cancel-on-move'},...caption(original('Signal'))})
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
      const bench=o.verb==='test'?stations.get(o.id):undefined,item=bench?bench.inspect(actor)?.item:selected()
      const side=bench?free():item&&'actor' in item.place&&item.place.slot==='left'?'L':'R'
      if(!ctx.avatar.body||ctx.avatar.body.controlled||!item||!side||!bench&&(item.id!==o.id||pulses.has(item.id)||!c.product(item.id)?.uses))return false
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
    const ok=activity.commit(a.token,{effect:()=>{
      if(b)return !!hit&&!!a.guard?.contact()
      return c.use(actor,a.unit).status==='used'
    }})
    if(!ok)return finish('refused')
    a.done=true;a.handle.report('commit')
    if(!b)emit('activated',undefined,a.unit)
    if(b&&hit){
      b.commit(a.unit+'/'+a.revision,hit.text)
      emit('tested',b.id,a.unit,hit.text)
    }
    activity.recover(a.token)
  }
  function draw(){
    for(const b of stations.values())b.draw()
    const key=inv.selection(actor),remaining=(pulses.get(key)??time)-time
    const pressing=action&&!action.bench?travel(action.t):0
    held?.draw(key,remaining>0,pressing,Math.max(pressing,Math.min(1,remaining/.25)))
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
    for(const [key,until] of pulses)if(time>=until-1e-9)pulses.delete(key)
    draw()
  }
  const service={
    stations:(place?:string)=>Object.freeze(c.stations(place).filter(key=>stations.has(key))),
    read(key:string,who:string){
      const b=stations.get(key),s=host.read(key,who)
      if(b&&s?.permitted)return Object.freeze({id:key,ready:s.status==='ready',status:s.status,reading:b.value||'--',
        selected:b.inspect(who)?.item.id,capabilities:c.availability(who,key)?.tools})
    },
    audit(city:string){
      return Object.freeze(sites.flatMap(site=>host.catalogue(site)).filter(row=>row.city===city&&row.family===id)
        .sort((a,b)=>a.id.localeCompare(b.id)).map(row=>Object.freeze({id:row.id,site:row.site,mounted:stations.has(row.id)})))
    },
    previewFrame(who:string,key:string,route:string,pins?:Record<string,string>){
      if(!stations.has(key)||!host.read(key,who)?.permitted)return
      try{
        const [product,method]=JSON.parse(route)
        if(c.result(product)?.routes.some(r=>r.id===method&&r.families.includes(id)))return c.preview(who,key,route,pins)
      }catch{return}
    },
    inspect(who:string,key:string){const v=inv.get(key);if(v?.holder===who||v?.owner===who)return c.product(key)},
    sample:(key:string)=>pulses.has(key)?Object.freeze({unit:key,until:pulses.get(key)}):undefined,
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
    Object.assign(window,{electronicsQA:{stations,advance,draw,service,activity,get held(){return held},get loading(){return loading},
      set probeGap(n:number){probeGap=n},set switchGap(n:number){switchGap=n}}})
    ctx.onCleanup(()=>Reflect.deleteProperty(window,'electronicsQA'))
  }
  ctx.onCleanup(()=>{
    finish('unload');listeners.clear();held?.dispose()
    for(const b of stations.values())b.dispose()
    kit?.dispose()
  })
  ctx.onCleanup(inv.subscribe({},event=>{
    if(!kit&&!loading&&event.ids.includes(inv.selection(actor))&&selected()?.def.kind===light)void ensure()
  }))
  if(selected()?.def.kind===light||c.stations().some(key=>c.station(key)?.family===id))void ensure()
  return {service,save:()=>({}),update({dt}:{dt:number}){advance(dt)}}
}
export default {id:'electronics-bench',scope:'world',version:1,accepts:v=>!!v&&typeof v==='object'&&!Array.isArray(v)&&!Object.keys(v).length,
  requires:['makerspace-equipment','crafting-system','home-electronics','player-activity-state','inventory-and-ownership',
    'interaction-arbitration','furniture-asset-contract','audio-system','save-state','physics-and-ragdoll'],setup} satisfies Thing
