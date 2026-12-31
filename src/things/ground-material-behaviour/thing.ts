import type {Thing} from '../feature-modules/index.ts'
import type {Surfaces} from '../ground-surfaces/index.ts'
import type {Kind} from './kinds.ts'
import type {Car} from '../../stalls.ts'
import type {Room} from '../../room.ts'
import {parkFloor} from '../../park-plan.ts'
import {roomPoint} from '../environment-state/geometry.ts'
import type {SurfaceWeather} from '../surface-weather-layer/service.ts'
import {table,type Row} from './feel.ts'
import {createHolds,type Holds} from './replace.ts'
import {createResolver,type Contact,type Feel,type Reader} from './resolve.ts'
import {createSteps,type Steps} from './steps.ts'
import {createCarry,createFooting} from './footing.ts'
import type {PlayerController} from '../player-controller/controller.ts'
import {createTyres,type Tyres} from './tyres.ts'
import {createRolling} from './rolling.ts'
import {createBodies} from './bodies.ts'
import {createPool} from './pool.ts'
import {createDust} from './dust.ts'
import {createFootThrows} from './throws.ts'
import {createSpray,type Rolling,type Tyre} from './spray.ts'
import {Frustum,Matrix4,Sphere} from 'three'
import {graphics} from '../material-library/bridge.ts'
import type {WindField} from '../wind-field/index.ts'
import {groundFeel} from './qa.ts'

export type {Contact,Feel,Reader,Refinement,Source} from './resolve.ts'
export type {Kind,Row}
export type {Hold,Layer} from './replace.ts'
export type {Step} from './steps.ts'
export type {TyreEvent,Handling} from './tyres.ts'
export type GroundMaterials=Readonly<{
  at(contact:Contact):Feel
  // The table every number starts from. Conditions are already in `at`.
  kinds:Readonly<Record<Kind,Row>>
  // The highest priority reader that answers replaces the map's row.
  refine(owner:string,priority:number,reader:Reader):()=>void
  // One holder per layer. A second is refused and must ask again later.
  replace:Holds['replace']
  // Every footstep and landing of the player, on its contact frame, whether
  // or not the sound is on. Returns the call that stops listening.
  onStep:Steps['onStep']
  // Start and end of every skid, for any vehicle the physics service rolls.
  onTyre:Tyres['onTyre']
  // The ground under each wheel, front left to rear right.
  rolling:Tyres['rolling']
  // A wheel model names itself here, so its slip decides what is a skid. It
  // reads `at(contact).tyre` and `.drag` for its forces, which arrive through
  // the physics service and are never multiplied by ours as well.
  handling:Tyres['handling']
  patch:Tyres['patch']
}>

// Metres from the player within which every wheel of a car reads for itself.
const nearby=30
// Metres around a tyre that its material reaches, and the least move of the
// player that counts as travel.
const spread=8,jump=10

const local=new WeakMap<object,ReturnType<typeof groundFeel>>()
export const groundFeelQA=(city:object)=>local.get(city)

export default {
  id:'ground-material-behaviour',requires:['ground-surfaces','surface-weather-layer','player-controller','physics-and-ragdoll','wind-field'],
  setup(ctx){
    const {ground,plan,player:p,sound}=ctx
    const surfaces=ctx.get<Surfaces>('ground-surfaces')
    const weather=ctx.get<SurfaceWeather>('surface-weather-layer'),holds=createHolds()
    const resolver=createResolver({
      index:surfaces,surface:(x,z)=>ground.surface(x,z),data:()=>plan.data,
      floor:(x,z,y)=>parkFloor(x,z,plan.floor(x,z),y),
      weather({x,y,z,room,level,normal,...at}){
        if(room)return weather.sample({...roomPoint({x,y,z},room as unknown as Room),normal})
        if(level==='ground'&&normal&&at.part&&weather.traction)return weather.traction({x,y,z,level,normal,...at})
        const cell=level+'/'+Math.floor(2*x)+'/'+Math.floor(2*z)
        return weather.sample({x,y,z,level,normal,...at,...(level.startsWith('deck')?{}:{surface:cell})})
      },
      report:(message,error)=>console.error(message,error)
    })
    const steps=createSteps({at:resolver.at,held:()=>!!holds.holder('foot-layer'),
      report:(message,error)=>console.error(message,error)})
    sound.ground=steps.strike
    const tyres=createTyres({at:resolver.at,close:(x,z)=>(x-p.x)**2+(z-p.z)**2<nearby**2,report:(message,error)=>console.error(message,error)})
    const rolling=createRolling({held:()=>!!holds.holder('tyre-layer'),wheels(car){
      const handle=ctx.physics.bodies?.cars?.handle(car as Car)
      return handle&&{tyres:tyres.wheels(handle)}
    }})
    sound.tyres=rolling.sounds
    const bodies=createBodies(resolver.at)
    const link=ctx.physics.ground=Object.freeze({
      get version(){return bodies.version},
      material:bodies.material,treads:tyres.treads,rolled:tyres.rolled,settle:tyres.settle,publish:tyres.publish
    })
    const deaf=weather.subscribe(ctx.id,bodies.weather)
    const changed=()=>{bodies.changed();tyres.changed()}
    // Whoever changes what the ground is also changes what things land on.
    const refine:GroundMaterials['refine']=(...reader)=>{
      const release=resolver.refine(...reader)
      changed()
      return ()=>{release();changed()}
    }
    const {city,rooms,physics}=ctx,controller=ctx.get<PlayerController>('player-controller')
    const carried=()=>!!physics.riding||!!city.drive.car
    const footing=createFooting(controller,{at:resolver.at,carried,contact:()=>({room:rooms.active,body:p,time:p.elapsed})})
    const carry=createCarry(()=>[controller.generation,rooms.active],()=>p.grounded&&!p.swimming&&!p.mantle&&!carried())
    steps.onStep(ctx.id,s=>carry.step(s.feel))
    city.stepCarry=carry.share
    // Everything feet and tyres throw goes through this one pool.
    const pool=createPool(),canvas=graphics.get(ctx.gfx)?.renderer.domElement
    const dust=createDust(pool,ctx.gfx.air,()=>canvas?.height??600),wind=ctx.get<WindField>('wind-field')
    let shown=false
    const draw=()=>{if(shown||pool.busy){shown=pool.busy;dust.draw()}}
    const throws=createFootThrows({
      launch(list){pool.launch(list,p.elapsed);draw()},
      held:()=>!!holds.holder('foot-throws'),
      stance:()=>p,
      air(point){
        if(rooms.active)return
        try{return wind.sample(point).wind}catch(error){console.error('No wind at the ground',error)}
      }
    })
    const view=new Frustum(),lens=new Matrix4(),ball=new Sphere(undefined,spread)
    const spray=createSpray({
      launch(list){pool.launch(list,p.elapsed)},
      held:()=>!!holds.holder('tyre-throws'),
      seen(x,y,z){ball.center.set(x,y,z);return view.intersectsSphere(ball)},
      air(point){try{return wind.sample(point).wind}catch(error){console.error('No wind at the ground',error)}}
    })
    // The scooter and the motorcycle follow a route, so their two tyres are
    // read here once for each step they move.
    const bike={},pair:Tyre[]=[]
    function cycle():Rolling|undefined{
      const at=physics.cycle?.()
      if(!at||at.speed<.1)return
      const s=Math.sin(at.yaw),c=Math.cos(at.yaw)
      for(const [i,d] of [-at.half,at.half].entries()){
        const x=at.x+d*s,z=at.z+d*c,y=plan.floor(x,z)
        const feel=resolver.at({x,y,z,body:bike,time:p.elapsed,moving:true}),n=feel.normal
        pair[i]={feel,down:true,slipSpeed:0,spot:{x,y,z,east:n?-n.x/n.y:0,south:n?-n.z/n.y:0,u:-s*at.speed,w:-c*at.speed}}
      }
      return {key:bike,tyres:pair,rear:1}
    }
    let staged:{list:readonly Rolling[],q?:number}|undefined,emitting=0
    function roll(dt:number){
      const list:Rolling[]=[]
      if(staged)list.push(...staged.list)
      else tyres.each((key,tyres)=>list.push({key,tyres,rear:2}))
      const rode=cycle(),car=city.drive.car,mine=rode?.key??(car&&physics.bodies?.cars?.handle(car))
      if(rode)list.push(rode)
      if(list.length){
        const eye=graphics.get(ctx.gfx)?.camera??ctx.camera
        eye.updateMatrixWorld()
        view.setFromProjectionMatrix(lens.multiplyMatrices(eye.projectionMatrix,eye.matrixWorldInverse))
      }
      emitting=spray.step(list,dt,mine,staged?.q)??0
    }
    // Travel leaves nothing behind. A driver's seat also moves the player anew
    // in every frame, so what was thrown goes only with a real distance.
    let place=controller.generation,was=[p.x,p.z]
    function arrive(){
      const far=Math.hypot(p.x-was[0],p.z-was[1])>jump
      was=[p.x,p.z]
      if(place===controller.generation)return
      place=controller.generation
      throws.forget()
      if(far){pool.clear();spray.forget();draw()}
    }
    steps.onStep(ctx.id+'/throws',step=>{arrive();throws.step(step)})
    ctx.scene.add(dust.group)
    ctx.onCleanup(()=>{
      throws.forget();pool.clear();spray.forget();dust.dispose()
      footing.stop();carry.stop()
      if(city.stepCarry===carry.share)city.stepCarry=undefined
      if(sound.ground===steps.strike)sound.ground=undefined
      if(sound.tyres===rolling.sounds)sound.tyres=undefined
      deaf()
      if(physics.ground===link)physics.ground=undefined
      tyres.stop();steps.stop();resolver.stop();holds.stop()
    })
    const service:GroundMaterials=Object.freeze({at:resolver.at,kinds:table,refine,replace:holds.replace,
      onStep:steps.onStep,onTyre:tyres.onTyre,rolling:tyres.rolling,patch:tyres.patch,handling:tyres.handling})
    if(['127.0.0.1','localhost'].includes(location.hostname)&&new URLSearchParams(location.search).has('qa')){
      const standing=()=>{
        if(!p.grounded&&!p.swimming)return null
        return resolver.at({x:p.x,y:p.y,z:p.z,room:ctx.rooms.active,body:p,time:p.elapsed,moving:p.speed>.04})
      }
      const force=(kind?:Kind)=>{resolver.force(kind);changed()}
      const qa=groundFeel(ctx,{...resolver,force},standing,service,holds.holder,steps,controller,tyres,rolling,{pool,dust,draw,
        stage(list,q){staged=list&&{list,q}},emitting:()=>emitting})
      local.set(ctx.city,qa)
      ctx.onCleanup(()=>{local.delete(ctx.city);qa.clear()})
    }
    // A flight or a drive between two questions also ends the last step.
    return {service,update({dt}){
      carry.share();bodies.update(p.elapsed)
      arrive()
      if(carried())throws.forget()
      else throws.update()
      pool.advance(p.elapsed);roll(dt);draw()
    }}
  }
} satisfies Thing
