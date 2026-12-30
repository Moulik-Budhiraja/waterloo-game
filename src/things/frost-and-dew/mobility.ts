import type {VehicleService} from '../vehicle-framework/index.ts'
import {hosts} from '../vehicle-framework/providers.ts'
import type {Matrix4} from 'three'
import {byId,byAlias,idOf,names} from '../vehicle-framework/parking.ts'
import type {Context} from '../feature-modules/index.ts'
import type {SurfaceWeather} from '../surface-weather-layer/service.ts'
import {bind,current,journal,move,type Pose} from './panes.ts'
import {minute,season,possible,type Morning} from './history.ts'

// Service near() includes parked, on-road and owner-backed units. Poll at
// minute boundaries, then retain only non-stationary or exceptional poses.
export function mobility(ctx:Context,layer:SurfaceWeather,dirty:()=>void){
  const cars=ctx.get<VehicleService>('vehicle-framework')
  const changed=new Set<string>()
  let last=-1,x=Infinity,z=Infinity
  ctx.onCleanup(cars.subscribe(key=>{changed.add(key);dirty()}))
  function sync(m:Morning){
    if(!m.rows.length||season(m.month)!=='frost')return false
    if(!m.parts&&!m.rows.some(r=>r.at<m.rise&&possible(m,r.input)))return false
    const t=Math.floor(m.instant/minute)
    const moved=Math.hypot(x-ctx.player.x,z-ctx.player.z)>24
    if(last===t&&!moved&&!changed.size)return false
    const at=last!==t&&t===last+1?t*minute:m.instant
    last=t;x=ctx.player.x;z=ctx.player.z
    const j=m.parts??=journal()
    let edited=false
    const inventory=cars.inventory()
    const ids=cars.near({minX:x-52,maxX:x+52,minZ:z-52,maxZ:z+52})
    for(const key of new Set([...ids,...changed,...j.cuts.map(c=>c.key)])){
      const unit=cars.unit(key,inventory)
      if(!unit||!names.includes(unit.model)||!cars.definition(unit.model)?.parts.some(p=>p.key==='windscreen'))continue
      const road=byId.has(key)?cars.read(key):null
      const part=road?.condition?cars.part(key,'windscreen'):null
      let pane=current(j,key)
      if(pane&&part?.broken){
        pane.removed=m.instant;edited=true;continue
      }
      const prior=[...j.panes].reverse().find(v=>v.key===key)
      if(!pane&&prior&&(!part||part.broken||part.revision<=prior.partRevision))continue
      const y=unit.y??0,h=[1.473,1.772,1.574,1.421][names.indexOf(unit.model)]
      const E=layer.sample({x:unit.x,y:y+h+.02,z:unit.z,level:'object',part:'windscreen',owner:key,normal:[0,1,0]})?.E??1
      const pose:Pose={x:unit.x,y,z:unit.z,yaw:unit.yaw??0,at:changed.has(key)?m.instant:at,E}
      if(!pane){
        pose.at=prior?m.instant:m.rise-60*minute
        bind(j,key,part?.revision??0,pose)
        pane=current(j,key)!
        if(part?.broken)pane.removed=m.instant
        edited=true
      }else if(move(pane,pose))edited=true
    }
    changed.clear()
    return edited
  }
  // Draw transforms can change many times inside a single thermal minute.
  // Resolve live aliases to the same identities used by the minute ledger.
  function origins(){
    const matrices=new Map<string,Matrix4>()
    const traffic=hosts.get(ctx.city)?.traffic
    if(traffic)for(const d of traffic.visible)matrices.set(cars.identify('driver/'+d.id),d.matrix)
    const drive=ctx.city.drive
    for(const car of [...drive.obstacles,drive.car]){
      const alias=car?.parking?.key
      if(!car||!alias)continue
      const parking=byAlias.get(alias)
      matrices.set(parking?idOf(parking):cars.identify(alias),car.matrix)
    }
    return matrices
  }
  return {sync,cars,origins}
}
