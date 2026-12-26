import {steering} from './steering.ts'
import {Euler,Group,Mesh,Quaternion,Vector3 as V} from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import type {Context} from '../feature-modules/index.ts'
import {hosts} from '../vehicle-framework/providers.ts'
import {labs} from '../physics-and-ragdoll/lab.ts'
import {dt,type Handle} from '../physics-and-ragdoll/body.ts'
import {centre,type Request} from '../physics-and-ragdoll/wheels.ts'
import {check,clamp,type Vec} from '../physics-and-ragdoll/shapes.ts'
import {family} from '../../road-contact.ts'
import type {Build,Car} from '../../stalls.ts'
import {lookup,properties,register,rowFor,rows} from './rows.ts'
import {roads,initial,attitude,solve,type Control,type Surface} from './model.ts'
import {bench,loads} from './bench.ts'

const sizes:Record<string,Vec>={minivan:[5.15,2,1.73],pickup:[5.89,2.03,1.96],boxtruck:[7,2.4,3.1],bus:[12.19,2.59,3.15]}
type Place={id:string,row:string,load?:Parameters<typeof loads>[1],at?:Vec,yaw?:number,speed?:number,
  seat?:boolean,up?:number,gravity?:boolean,wheels?:boolean,traffic?:boolean}
type Script<T>=[number,number,T][]
type Entry={car:Car,handle:Handle,row:string,cg:Vec,state:ReturnType<typeof initial>,faults:number,
  controls:Script<Control>,lane:Script<Omit<Request,'grip'>>,samples:unknown[],events:unknown[],start:V,yaw:number,speed:number,box?:Group}
export const handlingLabs=new WeakMap<Context['physics'],ReturnType<typeof install>>()
export function install(ctx:Context,fixture:Group){
  const lab=labs.get(ctx.physics)!
  const host=hosts.get(ctx.city)
  const entries=new Map<string,Entry>(),byHandle=new Map<Handle,Entry>()
  let remove:(()=>void)|undefined,enabled=true,epoch=Infinity
  let surface:Surface|undefined,wind=[0,0],coach:[number,number]|null=null
  let lean=attitude(rows.bus,undefined,0,0)
  const coaches=[host?.site.coachGroup,host?.run?.coach].filter((o):o is Group=>!!o)
  const rotations=new Map(coaches.map(o=>[o,o.quaternion.clone()]))
  const find=(id:string|Handle)=>{
    const entry=typeof id==='string'?entries.get(id):byHandle.get(id)
    check(entry,'unknown handling fixture')
    return entry
  }
  const current=<T>(script:Script<T>,t:number)=>script.find(([a,b])=>a<=t&&t<b)?.[2]
  function read(id:string|Handle){
    const {handle,row,state,faults,car}=find(id),pose=lab.service.read(handle)!
    const speed=new V(...pose.velocity).dot(new V(0,0,-1).applyQuaternion(new Quaternion(...pose.orientation!)))
    return {...structuredClone(state),speed:Math.abs(speed)<.005?0:speed,row,faults,redline:lookup(row)!.redline,
      engine:current(find(id).controls,lab.tick*dt-epoch)?.engine!==false&&car===ctx.city.drive.car?'running':'off',position:pose.position,orientation:pose.orientation,
      velocity:pose.velocity,spin:pose.spin,time:lab.time}
  }
  function stop(){remove?.();remove=undefined}
  function restart(){
    if(remove||!lab.active||!enabled||ctx.signal.aborted)return
    remove=lab.service.cars!.useWheels((b,sample,request)=>{
      const e=byHandle.get(b.handle)
      if(!e)return
      const t=lab.tick*dt-epoch,r=lookup(e.row)!
      const input={...(current(e.controls,t)??(t<0?{brake:1}:{}))}
      if(!Number.isFinite((input.throttle??0)+(input.steer??0)+(input.brake??0)+(input.hand??0)+(input.hold??0))){
        e.faults++;e.state=initial(r,read(e.handle).speed)
        return
      }
      if(input.line){
        const error=e.yaw-new Euler().setFromQuaternion(b.q,'YXZ').y
        const offset=b.p.clone().sub(e.start).dot(new V(Math.cos(e.yaw),0,-Math.sin(e.yaw)))
        input.steer=clamp(-4*Math.atan2(Math.sin(error),Math.cos(error))-.08*offset,-1,1)
      }
      const lane=current(e.lane,t)
      steering.set(e.car.matrix,e.state)
      const drive=ctx.city.drive
      if(e.car===drive.car&&drive.moving)drive.moving.brake=Number(!!input.brake)
      return solve(r,e.cg,e.state,b,sample,input,surface,wind,lane?{...request,...lane}:undefined,surface?undefined:roads.get(ctx.physics))
    })
  }
  function reset(){
    stop()
    for(const e of entries.values())e.box?.removeFromParent()
    entries.clear();byHandle.clear();epoch=Infinity;enabled=true;surface=undefined;wind=[0,0];coach=null
    for(const [o,q] of rotations)o.quaternion.copy(q)
    lean=attitude(rows.bus,undefined,0,0)
    host?.traffic.refreshVehicles(ctx.player)
  }
  const unsubscribe=lab.session(service=>{
    if(!service){reset();return}
    ctx.physics.vehicles.grid.cells.clear()
    service.on('*',event=>{
      for(const h of [event.a,event.b])if(h)byHandle.get(h)?.events.push(event)
    })
    service.beforeStep(()=>{
      const t=lab.tick*dt-epoch
      for(const e of entries.values())if(current(e.controls,t)!==current(e.controls,t-dt))service.wake(e.handle)
    },'tick')
    service.afterStep(tick=>{
      if(!entries.size&&!coach)return
      if(coach){
        attitude(rows.bus,lean,...coach)
        for(const [o,q] of rotations)o.quaternion.copy(q).multiply(new Quaternion().setFromEuler(new Euler(lean.pitch,0,lean.roll)))
      }
      for(const e of entries.values()){
        const snapshot=read(e.handle)
        snapshot.time=tick*dt
        if(!remove){
          const wheels=service.cars!.wheels(e.car)
          for(const [i,w] of snapshot.wheels.entries()){
            const hit=wheels.find(x=>x.index===i)
            w.load=hit?.load??0;w.z=(hit?.compression??0)-.2;w.omega=snapshot.speed/lookup(e.row)!.R
            if(hit)w.point=hit.point
          }
          snapshot.airborne=!wheels.length
          e.state.wheels=snapshot.wheels;e.state.airborne=snapshot.airborne
        }
        if(e.box){
          const r=lookup(e.row)!
          for(const [i,w] of snapshot.wheels.entries()){
            const tyre=e.box.children[i+1]
            tyre.position.y=r.R+w.z
            if(i<2)tyre.rotation.y=-snapshot.steerAngle
          }
          e.box.matrixWorldNeedsUpdate=true
        }
        const prev=e.samples.at(-1) as typeof snapshot|undefined
        if(snapshot.shifting&&!prev?.shifting)e.events.push({type:'shift',from:prev?.gear,to:snapshot.gear,tick})
        if(snapshot.held&&!prev?.held)e.events.push({type:'held',tick})
        for(const [wheel,w] of snapshot.wheels.entries()){
          if(w.locked&&!prev?.wheels[wheel].locked)e.events.push({type:'lock',wheel,tick})
        }
        e.samples.push(snapshot)
      }
    })
  })
  ctx.onCleanup(()=>{unsubscribe();reset();handlingLabs.delete(ctx.physics)
    fixture.traverse(o=>{if(o instanceof Mesh){o.geometry.dispose();o.material.dispose()}})})
  const api={
    rows,register,bench,read,stop,restart,
    place({id,row,load,at=[0,0,0],yaw=ctx.player.heading,speed=0,seat=false,up=0,gravity=true,wheels=true,traffic=false}:Place){
      check(lab.active&&!entries.has(id),'reset first or duplicate id')
      restart()
      const faults=lookup(row)?0:1
      if(faults)row='sedan'
      const r=lookup(row)!,props=properties(r,loads(r,load))
      const familyId=['exotic','coupe'].includes(row)?3:row==='hatch06'?2:['ev','suv'].includes(row)?1:0
      const size=sizes[row]
      let build:Build|undefined
      if(size)build={mass:r.m,half:size[1]/2,len:size[0]/2,top:size[2],track:r.track/2,axle:r.wb/2,
        radius:r.R,owner:()=>id,tune:family({body:familyId,coat:0})}
      const free=!gravity||!wheels,base=centre(build??familyId)
      const position:Vec=[at[0],at[1]+up+(free?base:0),at[2]]
      const result=lab.cars!.place({id,car:free?'free':seat?'player':traffic?'traffic':'parked',
        family:familyId,position,yaw,speed:traffic?speed:0,build})
      check(result.ok,result.ok?'':result.reason)
      const {handle}=result,car=lab.cars!.vehicle(id)!
      if(seat)lab.cars!.keyboard=true
      rowFor(car,row)
      // A lab id is not a parking seed. Use the untrimmed catalogue
      // acceleration for the ordinary fallback sedan, independent of its id.
      if(seat&&row==='sedan')Object.assign(ctx.city.drive.profile,{electric:false,worn:false,rare:false,
        mass:r.m,top:51,acceleration:5.6,steer:.223,brake:10.8})
      const [x,y,z]=props.centre
      const changed=lab.service.setMassProperties(handle,{centre:[x,y-base,z],inertia:props.inertia},props.mass)
      check(changed.ok,changed.ok?'':changed.reason)
      const start=new V(...lab.service.read(handle)!.position)
      const entry:Entry={handle,car,row,cg:props.centre,state:initial(r,speed),faults,controls:[],lane:[],samples:[],events:[],start,yaw,speed}
      if(size){
        const group=entry.box=new Group(),shell=fixture.getObjectByName('shell')!.clone()
        // Leave the lower side open so all four contact cylinders can be
        // inspected even on the wide bus. The collision box is unchanged.
        const sill=r.R*1.55
        shell.scale.set(size[1],size[2]-sill,size[0]);shell.position.y=(size[2]+sill)/2;group.add(shell)
        for(let i=0;i<4;i++){
          const tyre=fixture.getObjectByName('tyre')!.clone()
          tyre.scale.set(.22,r.R,r.R);tyre.position.set((i%2?.5:-.5)*r.track,r.R,(i<2?-.5:.5)*r.wb)
          group.add(tyre)
        }
        group.matrixAutoUpdate=false;group.matrix=car.matrix;ctx.scene.add(group)
      }
      entries.set(id,entry);byHandle.set(handle,entry)
      return handle
    },
    park(id:string){
      const {drive,cam}=ctx.city
      check(drive.car===find(id).car&&drive.park(ctx.player,cam),'cannot park fixture')
      ctx.avatar.group.visible=true
    },
    enter(id:string){
      const {car}=find(id)
      const {drive,cam}=ctx.city
      ctx.player.teleport(car.x-1.52*Math.cos(car.a),car.y,car.z+1.52*Math.sin(car.a),car.a)
      check(!drive.car&&drive.enter(car,ctx.player,cam),'cannot enter fixture')
      lab.cars!.keyboard=true
      ctx.avatar.group.visible=false
      cam.tick(0,ctx.player,ctx.physics,true)
    },
    start(){
      epoch=lab.tick*dt
      for(const e of entries.values()){
        e.samples=[];e.events=[]
        lab.service.wake(e.handle)
        const body=lab.service.read(e.handle)!
        e.start.fromArray(body.position)
        if(!e.speed)continue
        const v=new V(0,0,-e.speed).applyQuaternion(new Quaternion(...body.orientation!))
        const impulse=v.sub(new V(...body.velocity)).multiplyScalar(body.mass)
        lab.service.impulseAt(e.handle,body.position,impulse.toArray())
        e.state=initial(lookup(e.row)!,e.speed)
      }
    },
    script(id:string,script:Entry['controls']){find(id).controls=structuredClone(script)},
    guide(id:string,lane:Entry['lane']){find(id).lane=structuredClone(lane)},
    coach(value:typeof coach){coach=value;if(!coach)for(const [o,q] of rotations)o.quaternion.copy(q)},
    trace(id:string){const {samples,events}=find(id);return {samples,events}},
    surface(value:Surface|null){surface=value??undefined},
    setWind(value:[number,number]){wind=value},
    wheelsOff(){enabled=false;stop()},
    wheelsOn(){enabled=true;restart()},
    view(position:Vec,target:Vec,fov=55){
      const camera=ctx.camera,old=camera.clone()
      try{
        camera.position.fromArray(position);camera.lookAt(...target);camera.fov=fov
        return lab.record()
      }finally{camera.copy(old);camera.updateMatrixWorld()}
    },
    clear(){lab.clear();host?.traffic.refreshVehicles(ctx.player)}
  }
  return api
}
export async function setupLab(ctx:Context){
  const {scene}=await new GLTFLoader().loadAsync('/assets/things/vehicle-handling-physics/fixture.glb')
  ctx.signal.throwIfAborted()
  handlingLabs.set(ctx.physics,install(ctx,scene))
}
