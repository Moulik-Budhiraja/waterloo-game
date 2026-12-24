import {Matrix4,Quaternion} from 'three'
import type {Context} from '../feature-modules/index.ts'
import type {Inventory,View} from '../inventory-and-ownership/index.ts'
import type {Car,Build} from '../../stalls.ts'
import type {Vec} from '../physics-and-ragdoll/shapes.ts'
import {made} from '../physics-and-ragdoll/cars.ts'
import {centre} from '../physics-and-ragdoll/wheels.ts'
import {wrap} from '../../geo.ts'
import {vehicles,type Crafting,type Placement} from './index.ts'
import type {Bay,Point,Product} from './catalogue.ts'

// Clearance under the swept body, so a level floor is support and never an obstacle.
const lift=.03,margin=.3
type Turn=[number,number,number,number]
const turn=(yaw:number):Turn=>[0,Math.sin(yaw/2),0,Math.cos(yaw/2)]
const metres=(size:readonly number[])=>size.map(n=>n/1000)
function frame(v:View,quality:number,owner:()=>string):Build{
  const [length,width,top]=metres(v.def.size),q=quality/100
  // A 1000 W motor pulls hard from rest and runs out of breath near 30 km/h. Rough joints cost a little of both.
  return {mass:v.gross/1000,half:width/2,len:length/2,top,axle:length*.34,track:width*.43,radius:.14,owner,
    tune:{electric:true,worn:quality<50,rare:false,mass:v.gross/1000,top:7+2*q,acceleration:2.2+.8*q,steer:.36,brake:6}}
}

// Built vehicles are ordinary parked cars to the driving and physics owners. This
// file only decides where one may stand and keeps the inventory's record of where it is.
export function createGarage(ctx:Context,inventory:Inventory){
  const cars=new Map<string,Car>(),{drive}=ctx.city
  const bodies=()=>ctx.physics.bodies
  let crafting:Crafting|undefined,stale=true
  function check(bay:Bay,p:Product,worker?:Point){
    const solver=bodies()
    if(!solver)return 'output'
    const [length,width,height]=metres(p.def.size),half:Vec=[width/2,(height-lift)/2,length/2]
    const {position:to,exit:from,yaw}=bay,orientation=turn(yaw)
    const at=({x,y,z}:Point)=>({position:[x,y+lift+half[1],z] as Vec,orientation})
    if(solver.sweep({kind:'box',half},at(from),at(to)).length)return 'output'
    // The worker need not be a solid body, so measure them against the swept footprint.
    const local=(q:Point,o:Point)=>{
      const dx=q.x-o.x,dz=q.z-o.z,c=Math.cos(yaw),s=Math.sin(yaw)
      return [c*dx-s*dz,s*dx+c*dz]
    }
    if(worker&&Math.abs(worker.y-to.y)<1.8){
      const [x,z]=local(worker,to),[u,v]=local(from,to)
      if(x>Math.min(0,u)-half[0]-margin&&x<Math.max(0,u)+half[0]+margin&&z>Math.min(0,v)-half[2]-margin&&z<Math.max(0,v)+half[2]+margin)return 'output'
    }
    const c=Math.cos(yaw),s=Math.sin(yaw)
    for(const [i,j] of [[-1,-1],[1,-1],[-1,1],[1,1]]){
      const u=i*half[0]*.9,v=j*half[2]*.7,x=to.x+c*u+s*v,z=to.z-s*u+c*v
      if(!solver.ray([x,to.y+.1,z],[x,to.y-.05,z]).some(h=>Math.abs(h.point[1]-to.y)<=.03&&h.normal[1]>.9))return 'support'
    }
  }
  function build(id:string,v:View,quality:number,xyz:readonly number[],q:readonly number[]){
    const [x,y,z]=xyz,rotation=new Quaternion(...q as Turn),build=frame(v,quality,()=>inventory.get(id)?.owner??'')
    const car:Car={x,y,z,a:2*Math.atan2(q[1],q[3]),body:2,coat:0,build,matrix:new Matrix4().makeRotationFromQuaternion(rotation).setPosition(x,y,z),
      parking:{key:made+id,half:build.half,len:build.len,top:build.top,walls:[]}}
    return car
  }
  function put(id:string,car:Car){
    cars.set(id,car)
    drive.store(car)
  }
  function drop(id:string){
    const car=cars.get(id)
    if(!car)return
    if(drive.car===car)drive.park(ctx.player,ctx.city.cam,true)
    cars.delete(id)
    drive.unstore(car)
  }
  const placement:Placement={
    check,
    stage(id,p,bay,quality){
      if(!bodies()?.cars||cars.has(id)||check(bay,p))return
      return {
        // Only now does the inventory know the finished unit and its real mass.
        commit(){
          const v=inventory.get(id)
          if(v)put(id,build(id,v,quality,[bay.position.x,bay.position.y,bay.position.z],turn(bay.yaw)))
        },
        dispose(){}
      }
    }
  }
  function sync(){
    const solver=bodies()
    if(!crafting||!solver?.cars)return
    stale=false
    const wanted=inventory.at(vehicles).filter(v=>'xyz' in v.place&&crafting!.result(v.def.kind)?.output==='bay')
    for(const id of [...cars.keys()])if(!wanted.some(v=>v.id===id)){drop(id);solver.cars.discard(made+id)}
    for(const v of wanted){
      if(cars.has(v.id)||!('xyz' in v.place))continue
      const [x,,z]=v.place.xyz
      if(solver.regions&&!solver.regions.ready(x,z)){stale=true;continue}
      // Physics remembers the last solved pose. The inventory only hears about it at rest.
      const last=solver.cars.recall(made+v.id),car=build(v.id,v,crafting.product(v.id)?.quality??50,v.place.xyz,v.place.q)
      if(last){
        const rotation=new Quaternion(...last.orientation),up=centre(car.build!)
        const foot=[0,1,2].map(i=>last.position[i]-new Matrix4().makeRotationFromQuaternion(rotation).elements[4+i]*up)
        Object.assign(car,build(v.id,v,crafting.product(v.id)?.quality??50,foot,last.orientation))
      }
      put(v.id,car)
    }
  }
  ctx.onCleanup(inventory.subscribe({place:vehicles},()=>{stale=true}))
  ctx.onCleanup(()=>{for(const id of [...cars.keys()])drop(id)})
  return {placement,
    connect(service:Crafting){crafting=service},
    pose:(id:string)=>{const c=cars.get(id);return c&&{x:c.x,y:c.y,z:c.z,a:c.a,matrix:c.matrix.toArray(),handle:bodies()?.cars?.handle(c),driven:drive.car===c}},
    car:(id:string)=>cars.get(id),
    update(where:{city:string,room:string,level:number}){
      if(stale)sync()
      for(const [id,car] of cars){
        const place=inventory.get(id)?.place
        if(car===drive.car||!place||!('xyz' in place)||(bodies()?.cars?.speed(car)??1)>.01)continue
        const [x,y,z]=place.xyz
        if(Math.hypot(car.x-x,car.y-y,car.z-z)<.05&&Math.abs(wrap(car.a-2*Math.atan2(place.q[1],place.q[3])))<.02)continue
        crafting?.parked(id,[car.x,car.y,car.z],turn(car.a),where)
      }
    }}
}
