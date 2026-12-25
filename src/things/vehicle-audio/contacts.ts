import {Vector3,Matrix4} from 'three'
import type {Context} from '../feature-modules/index.ts'
import type {VehicleService} from '../vehicle-framework/index.ts'
import type {PhysicsService} from '../physics-and-ragdoll/service.ts'
import type {DamageModel} from '../damage-model/model.ts'
import type {Car} from '../../stalls.ts'
import type {VehicleAudio} from './index.ts'
import {byAlias,idOf} from '../vehicle-framework/parking.ts'

export function contacts(ctx:Context,fleet:VehicleService,service:VehicleAudio){
  const {city,player}=ctx
  let serial=0,generation=0,solver:PhysicsService|undefined,off:(()=>void)|undefined
  function connect(){
    const next=ctx.get<PhysicsService>('physics-and-ragdoll')
    if(next===solver)return
    off?.();solver=next;generation++
    // The solver emits episodes in step order. A new pair can already
    // exist when this observer attaches. Retire the receipt only on end.
    let through=-1
    const ended=new Set<string>()
    const end=next.on('contactEnd',e=>{
      if(!e.episode||e.a.owner!=='cars'&&e.b?.owner!=='cars')return
      if(e.step>through){through=e.step;ended.clear()}
      ended.add(e.episode)
      service.endEpisode(JSON.stringify([generation,e.episode]))
    })
    const impact=next.on('impact',e=>{
      if(e.step<through||e.step===through&&e.episode&&ended.has(e.episode))return
      if(!e.b||!e.point||!e.impulse||!e.episode)return
      const vehicles=[e.a,e.b].filter(h=>h.owner==='cars')
      if(!vehicles.length||Math.abs(e.normal?.[1]??0)>.9&&e.closing!==undefined&&e.closing<1)return
      const sides=vehicles.flatMap(h=>{
        const body=next.read(h)
        return body&&body.mode!=='static'&&body.mode!=='sensor'?[{mass:body.mass}]:[]
      })
      const [x,y,z]=e.point,episode=JSON.stringify([generation,e.episode])
      const own=city.drive.car&&next.cars?.handle(city.drive.car)
      const id=(own&&vehicles.includes(own)?own:vehicles[0]).id
      service.signal({kind:'impact',id,generation,serial:++serial,time:player.elapsed,receipt:episode,episode,
        point:{x,y,z},impulse:e.impulse,sides},own&&vehicles.includes(own)?{occupied:true}:undefined)
    })
    off=()=>{impact();end()}
  }
  connect()
  ctx.onCleanup(()=>off?.())
  const damage=ctx.get<DamageModel>('damage-model')
  ctx.onCleanup(damage.subscribe(batch=>{
    for(const e of batch){
      if(e.kind!=='partChanged'||e.after.cp>=e.before.cp||!e.target.startsWith('["vehicle-framework",'))continue
      const [,id,part]=JSON.parse(e.target)
      if(!part.startsWith('glass-')&&part!=='windscreen')continue
      const state=fleet.read(id)
      if(!state?.matrix)continue
      const burst=e.broken&&!!e.after.removable
      if(!burst&&e.before.cp!==100)continue
      const hit=e.after.last?.point
      const local=hit?.some(Boolean)?new Vector3(...hit):
        new Vector3(part.endsWith('left')?-.83:part.endsWith('right')?.83:0,state.model==='utility'?1.39:1.16,
          part.startsWith('glass-front')?-.22:part==='windscreen'?-.92:1)
      const {x,y,z}=local.applyMatrix4(new Matrix4().fromArray(state.matrix))
      service.signal({kind:'pane',id,generation:state.generation,serial:++serial,time:player.elapsed,part,
        installation:e.after.revision,burst,receipt:e.after.last?.event??String(serial),point:{x,y,z}},
        {occupied:city.drive.car?.parking?.key===state.alias})
    }
  }))
  function latch(car:Car,sign:number){
    if(car.build)return
    const alias=car.parking?.key??'',row=byAlias.get(alias)
    const id=row?idOf(row):alias.startsWith('driver/')?fleet.identify(alias):'cabin/'+car.body
    const state=row?fleet.read(id):null,side=sign<0?'front-left':'front-right'
    if(state&&fleet.part(id,'door-'+side)?.broken)return
    const socket=state&&fleet.definition(state.model)?.sockets.find(s=>s.key==='handle-'+side)
    const local=socket?new Vector3(...socket.position):new Vector3(sign*.94,1,.033)
    const {x,y,z}=local.applyMatrix4(car.matrix)
    service.signal({kind:'latch',id,generation:state?.generation??1,serial:++serial,time:player.elapsed,
      receipt:String(serial),catch:side,point:{x,y,z}},{occupied:city.drive.car===car})
  }
  return {connect,latch}
}
