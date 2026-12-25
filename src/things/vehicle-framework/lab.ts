import {isolated} from './images.ts'
import {exercise,census} from './coverage.ts'
import type {providers} from './providers.ts'
import {trials} from './fixtures.ts'
import type {DamageModel} from '../damage-model/model.ts'
import {residents} from './residents.ts'
import type {WebGLRenderer} from 'three'
import type {Context} from '../feature-modules/index.ts'
import {identity,placements,resolve,type RoadService} from './index.ts'

import type {SaveState} from '../save-state/service.ts'
import type {PhysicsService} from '../physics-and-ragdoll/service.ts'
import type {WorldStreaming} from '../world-streaming/index.ts'
const poses={B:[194.612,-816.684,-1.100796327,.18],A:[255.994428,-245.412750,-1.08041905,.18],C:[254.025232,-244.020095,2.05725591,.18]} as const
type Game={
  traffic:import('../../traffic.ts').Traffic
  freeze():void,go(x:number,z:number,yaw:number,pitch:number):Promise<boolean>,
  clockQA:{pin(time:number,sky:string):void,unpin():void},chase:{distance:number,arm:number},
  terrain:{loadStart(x:number,z:number,r:number):Promise<unknown>},update(dt:number,snap?:boolean):void,
  render():void,renderer:WebGLRenderer
}
type Command='charge'|'debit'|'lock'|'dark'|'lamps'|'break'|'repeat'|'remove'|'probe'|'lens'|'tank'|'drain'|'fill'|'ignite'|'fail'|'engine'|'pedal'|'bumper'|'race'|'pane'|'floor'|'clear'|'retry'|'contact'|'stale'|'loss'|'release'|'reverse'|'duplicate'|'cycle'|'unsupported'|'abort'
export const vehicleLabs=new WeakMap<object,ReturnType<typeof lab>>()
export function installLab(ctx:Context,service:RoadService,sync:()=>void,fleet:ReturnType<typeof providers>){
  const api=lab(ctx,service,sync,fleet)
  vehicleLabs.set(ctx.city,api)
  return ()=>{if(vehicleLabs.get(ctx.city)===api){api.dispose();vehicleLabs.delete(ctx.city)}}
}

function lab(ctx:Context,service:RoadService,sync:()=>void,fleet:ReturnType<typeof providers>){
  const {city,player:p,camera}=ctx,m=city.motors
  const game=()=> (window as unknown as {walk:Game}).walk
  let time=0,id='',ready=false
  let trial:ReturnType<typeof trials>|undefined
  let fixture:ReturnType<typeof residents>|undefined
  const store=ctx.get<SaveState>('save-state'),world=ctx.get<WorldStreaming>('world-streaming')
  const solver=ctx.get<PhysicsService>('physics-and-ragdoll')
  let lastWalls:import('../../physics.ts').Barrier[]=[]
  let effects=0,stale=0,release:()=>void,loading:Promise<boolean>
  const unsubscribe=service.subscribe(()=>effects++)
  ctx.onCleanup(unsubscribe)
  const log:unknown[]=[]
  const queue:{t:number,input:Command}[]=[]
  function snapshot(){
    const unit=service.read(id)
    const status=store.snapshot(ctx.id).status
    const common={status,effects,stale,lens:service.part(id,'lamp-low-left')?.cp,pages:world.current()?.keys,
      proxies:[...m.map.cells.values()].flat().filter(c=>c.parking?.key===unit?.alias).length}
    if(unit?.presentation==='unloaded')return {...common,time,unit,
      wallRefs:[...ctx.physics.outdoor.grid.cells.values()].flat().filter(w=>lastWalls.includes(w)).length,
      playerSound:!!ctx.sound.engine?.own,handles:solver.states().filter(h=>h.id===unit.alias).length,cash:city.state.data.cash,driving:false,bodies:common.proxies,
      grants:city.state.data.keys.length,activity:city.activity?.read(),offer:city.open,y:p.y}
    const car=city.drive.car??[...m.map.around(p.x,p.z,6)].find(c=>c.parking?.key===unit?.alias)
    if(!car?.parking||!unit||car.parking.key!==unit.alias)throw Error('Missing aimed vehicle')
    const row=service.definition(unit.model)!,h=service.handle(id,unit.leases[0])!
    const grid=(m.map.at(car.x,car.z)??[]).filter(c=>c.parking?.key===unit.alias)
    const walls=lastWalls=car.parking.walls
    const references=[...ctx.physics.outdoor.grid.cells.values()].flatMap(cell=>cell.filter(w=>walls.includes(w)))
    const draws=m.receivers[car.body].slice(0,m.parked[car.body]).filter(matrix=>matrix.equals(car.matrix)).length
    return {...common,time,unit,probe:trial&&service.probe(id),lock:car.parking.key,fixture:fixture?.read(),bounds:row.bounds,hinge:h&&service.socket(h,'hinge-front-left'),grants:city.state.data.keys.length,offer:city.open,driving:!!city.drive.car,draws,
      panes:m.panes[car.body].instanceMatrix===m.bins[car.body].instanceMatrix&&m.panes[car.body].count===m.bins[car.body].count,
      bodies:grid.length,walls:new Set(references).size,wallRefs:references.length,expectedWalls:walls.length,
      activity:city.activity?.read(),cash:city.state.data.cash,arm:game().chase.arm,y:p.y,modelRevision:service.definition('alternate')?.revision}
  }
  function command(input:Command){
    if(['charge','debit','lock','dark','lamps','break','repeat','remove','probe','lens','tank','drain','fill','ignite','fail','engine','pedal','bumper'].includes(input)){
      trial??=trials(id,service,ctx.get<DamageModel>('damage-model'))
      return trial(input,time)
    }
    if(['race','pane','floor','clear','retry','contact','stale','loss'].includes(input)){
      fixture??=residents(id,service.definition(service.read(id)!.model)!)
      return fixture.run(input)
    }
    const unit=service.read(id)!,row=structuredClone(service.definition(unit.model)!)
    if(input==='release'){
      const h=service.handle(id,'0_-1')
      if(!h||unit.leases.length<2)throw Error('Missing duplicate lease')
      service.detach(h)
      return
    }
    row.model='alternate'
    row.revision=(service.definition(row.model)?.revision??0)+1
    for(const list of [row.parts,row.sockets,row.places,row.passages,row.wheels])list.reverse()
    if(input==='duplicate')row.wheels.push(row.wheels[0])
    if(input==='cycle')row.parts.find(p=>p.key==='body')!.parent='door-front-left'
    if(input==='unsupported')row.places[0].support='missing'
    try{
      const alternate=service.define(row,input==='abort'?AbortSignal.abort():undefined)
      const car=city.drive.nearby(p)!,h=service.handle(id,unit.leases[0])!
      return alternate.sockets.map(s=>{
        if(JSON.stringify(resolve(alternate,s.key,car.matrix))!==JSON.stringify(service.socket(h,s.key)))throw Error(s.key)
        return s.key
      })
    }catch(e){return String(e)}
  }
  function advance(seconds:number){
    if(!ready||!Number.isFinite(seconds)||seconds<0)throw Error('Invalid advance')
    const end=time+seconds
    while(queue.length&&queue[0].t<=end+1e-9){
      const {t,input}=queue.shift()!
      step(t)
      log.push({time,input,result:command(input),state:snapshot()})
    }
    step(end)
  }
  function step(end:number){
    while(time<end-1e-10){
      const dt=Math.min(1/60,end-time)
      game().update(dt)
      time+=dt
    }
    time=end
  }
  function dispose(){
    if(ready&&!ctx.signal.aborted){sync();game().clockQA.unpin()}
    trial=fixture=undefined;ready=false;queue.length=log.length=0
  }
  return {exercise,census:()=>{
    const result=census(service,fleet)
    const expected=new Set<string>()
    for(const area of world.current()?.keys??[]){
      const records=world.sample(area,'props','props')
      if(Array.isArray(records))for(const k of records)if(k.startsWith('parked:'))expected.add(k)
    }
    return {...result,expected:expected.size}
  },snapshot,advance,dispose,trace:()=>structuredClone(log),
    checkpoint:ctx.checkpoint,
    restartClock(){time=0},
    stage(){
      const row=structuredClone(service.definition('utility')!)
      row.revision++
      loading=service.replace(()=>new Promise(resolve=>{release=()=>resolve({row,dispose(){stale++}})}))
    },
    cancel:service.cancelLoad,
    async retry(){
      const row=structuredClone(service.definition('utility')!)
      row.revision++
      if(!await service.replace(async()=>({row,dispose(){}})))throw Error('Retry failed')
      release()
      if(await loading)throw Error('Stale load published')
    },
    async reset(pose:keyof typeof poses,preset='Clear',continuing=false){
      dispose()
      const w=game(),[x,z,yaw,pitch]=poses[pose]
      w.freeze();ctx.controls.clear()
      w.clockQA.pin(Date.parse(preset==='Snow'?'2026-12-15T02:00:00Z':'2026-06-16T16:00:00Z'),preset)
      w.chase.distance=4.85
      if(!await w.go(x,z,yaw,pitch))throw Error('Arrival failed')
      await w.terrain.loadStart(x,z,410)
      await (window as unknown as {__take?:{drain():Promise<void>}}).__take?.drain()
      ctx.signal.throwIfAborted()
      if(!continuing&&city.state.data.cash!==45)city.state.money?.adjust?.(4500)
      p.phase=p.elapsed=time=0
      w.update(0,true);sync()
      id=identity(placements[pose==='C'?0:1].source)
      const state=snapshot()
      ready=true
      const people=ctx.people.selected.map(({id,x,y,z,route})=>({id,x,y,z,route:route?.tag,time:route?.time}))
      const traffic=w.traffic.visible.map(({id,x,z,segment,s,velocity})=>({id,x,z,segment,s,velocity}))
      log.push({event:'ready',state,people,traffic})
      return state
    },
    async wait(event:string){if(!ready||event!=='ready')throw Error('Unavailable '+event);return snapshot()},
    at(t:number,input:Command){
      if(!ready||!Number.isFinite(t)||t<time)throw Error('Invalid command time')
      queue.push({t,input});queue.sort((a,b)=>a.t-b.t)
      if(t===time)advance(0)
    },
    isolated(view:'normal'|'wide',body:number,broken:boolean){
      const eye=camera.clone()
      if(view==='wide'){
        eye.position.set(p.x+8,p.y+9,p.z+8);eye.lookAt(p.x,p.y+.7,p.z)
        eye.fov=72;eye.updateProjectionMatrix()
      }
      return isolated(game().renderer,eye,m,body,broken)
    },
    record(view:'normal'|'wide'){
      const saved=camera.clone(),w=game()
      try{
        if(view==='wide'){
          camera.position.set(p.x+8,p.y+9,p.z+8);camera.lookAt(p.x,p.y+.7,p.z)
          camera.fov=72;camera.updateProjectionMatrix()
        }
        w.render()
        if(w.renderer.getContext().isContextLost())throw Error('WebGL context lost')
        return w.renderer.domElement.toDataURL('image/jpeg',.94)
      }finally{camera.copy(saved);camera.updateMatrixWorld()}
    }}
}
