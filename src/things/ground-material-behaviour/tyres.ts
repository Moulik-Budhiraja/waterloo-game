import type {Handle} from '../physics-and-ragdoll/body.ts'
import type {Tread} from '../physics-and-ragdoll/ground.ts'
import type {Wheel} from '../physics-and-ragdoll/wheels.ts'
import type {Contact,Feel} from './resolve.ts'
import {clamp} from './feel.ts'
import {createSkid,dt} from './skid.ts'
import {graphicsDetail} from '../../graphics-quality.ts'

// Each wheel reads its own ground every 12 solver steps, and the value in use
// moves by at most 4 a second, as design/specs/vehicle-handling-physics.md has it.
const every=12,most=4*dt
// A tyre that rests in place asks again after this many readings, for weather.
const rest=5,still=.02
// Below this speed over the ground a braked tyre creeps rather than skids.
const creep=.3
// A spinning wheel slips against at least this much road speed.
const least=3

export type TyreEvent=Readonly<{
  vehicle:Handle,wheel:number,phase:'skid-start'|'skid-end',point:Readonly<{x:number,y:number,z:number}>,feel:Feel
  // `slip` is 1 at the peak of the tyre. `slipSpeed` and `speed` are in m/s.
  slip:number,slipSpeed:number,speed:number
}>
// What a wheel model knows of its own tyres. Its slip replaces ours.
export type Handling=Readonly<{read(vehicle:Handle):Readonly<{wheels:readonly (Readonly<{slip:number,locked?:boolean}>|null|undefined)[]}>|null|undefined}>
// `close` says where a player could tell one wheel's ground from the next.
// Traffic beyond it shares one reading between all tyres on a part, a second at
// a time in full detail.
type World={at(contact:Contact):Feel,report(message:string,error:unknown):void,close?(x:number,z:number):boolean}
// A whole city of cars can touch down in one step. The first reading at a place
// is slow, so distant traffic takes turns and rolls as on dry road until then.
type Listener={owner:string,fn(event:TyreEvent):void}
export type Patch={key:(wheel:Wheel)=>string,target:(wheel:Wheel,feel:Feel,vehicle:Handle)=>number}
type Tyre={
  patch?:string
  feel:Feel|null,down:boolean,grip:number,drag:number,goal:Tread,x:number,z:number,age:number
  slip:number,slipSpeed:number,skid:ReturnType<typeof createSkid>,last?:TyreEvent
  spot:Spot
}
// Where a tyre touches, the rise of the ground there per metre east and south,
// and its speed over that ground.
export type Spot={x:number,y:number,z:number,east:number,south:number,u:number,w:number}
type Rig={vehicle:Handle,tyres:Tyre[],step:number,read:number,seen:boolean}

const firm:Tread=Object.freeze({grip:1,drag:0})
const fresh=():Tyre=>({feel:null,down:false,grip:1,drag:0,goal:firm,x:0,z:0,age:0,slip:0,slipSpeed:0,skid:createSkid(),
  spot:{x:0,y:0,z:0,east:0,south:0,u:0,w:0}})
const toward=(a:number,b:number)=>a+clamp(b-a,-most,most)

// How fast the rubber rubs along the ground, from how far past its peak it is.
export const rubbing=(slip:number,speed:number)=>slip>1?(1-1/slip)*speed:0

export function createTyres({at,report,close=()=>true}:World){
  let patch:Patch|undefined
  const rigs=new Map<Handle,Rig>(),listeners:Listener[]=[],queue:TyreEvent[]=[]
  let model:{owner:string,source:Handling}|undefined,count=0,clock=0,asked=0
  const far=new Map<string,{feel:Feel,until:number}>()
  function rig(vehicle:Handle){
    let r=rigs.get(vehicle)
    // Cars that arrive together must not all ask in the same step.
    if(!r)rigs.set(vehicle,r={vehicle,tyres:[0,1,2,3].map(fresh),step:0,read:1+count++%every,seen:false})
    return r
  }
  function send(r:Rig,wheel:number,phase:TyreEvent['phase'],now:Pick<TyreEvent,'point'|'feel'|'slip'|'slipSpeed'|'speed'>){
    const t=r.tyres[wheel],event:TyreEvent=Object.freeze({...now,vehicle:r.vehicle,wheel,phase})
    t.last=event
    if(listeners.length)queue.push(event)
  }
  // The wheel left the ground, or its vehicle stopped being simulated.
  function lift(r:Rig,wheel:number){
    const t=r.tyres[wheel]
    if(t.skid.step(undefined)&&t.last)send(r,wheel,'skid-end',{...t.last,slip:0,slipSpeed:0})
    if(t.down||t.feel)Object.assign(t,{feel:null,down:false,grip:1,drag:0,goal:firm,slip:0,slipSpeed:0})
  }
  function read(t:Tyre,w:Wheel){
    const {x,y,z}=w.point,ask=()=>at({x,y,z,body:t,time:clock*dt,moving:true})
    if(close(x,z)||t.patch)return ask()
    // Bridges and decks have no part of their own, so they go by place.
    const key=w.part==='floor'?w.world??w.part:w.part
    const {shared,turns}=graphicsDetail().tyres
    let row=far.get(key)
    if(!row||row.until<=clock){
      if(asked>=turns)return row?.feel
      asked++
      if(far.size>=512)far.clear()
      far.set(key,row={feel:ask(),until:clock+shared})
    }
    return row.feel
  }
  function ground(r:Rig,wheels:readonly Wheel[],supplied=false){
    r.step++;r.seen=true
    const due=r.step>=r.read
    if(due)r.read=r.step+every
    for(const [i,t] of r.tyres.entries()){
      const w=wheels.find(w=>w.index===i&&w.load>0)
      if(!w){lift(r,i);continue}
      // A plate, a ramp or another car is a body, not ground we can name.
      if(w.support){
        if(t.feel)lift(r,i)
        t.down=true
        continue
      }
      const landed=!t.feel,{x,z}=w.point
      const key=patch?.key(w),crossed=t.patch!==key
      t.patch=key
      if(!landed&&!crossed&&!due)continue
      if(!landed&&!crossed&&++t.age<rest&&(x-t.x)**2+(z-t.z)**2<still**2)continue
      const feel=read(t,w)
      t.down=true
      if(!feel)continue
      t.feel=feel
      t.x=x;t.z=z;t.age=0
      // The fitted model has already asked the grip owner before solving.
      const grip=supplied?feel.tyre:patch?.target(w,feel,r.vehicle)??feel.tyre
      t.goal={grip,drag:t.feel.drag}
      if(landed)Object.assign(t,t.goal)
    }
    for(const t of r.tyres)if(t.feel){t.grip=toward(t.grip,t.goal.grip);t.drag=toward(t.drag,t.goal.drag)}
    return r
  }
  function emit(event:TyreEvent){
    for(const l of listeners.slice())try{l.fn(event)}catch(error){
      const i=listeners.indexOf(l)
      if(i>=0)listeners.splice(i,1)
      report('Removed tyre listener '+l.owner,error)
    }
  }
  function decided(vehicle:Handle){
    if(!model)return
    try{return model.source.read(vehicle)?.wheels}catch(error){
      report('Removed wheel model '+model.owner,error)
      model=undefined
    }
  }
  return {
    patch(reader:Patch){
      if(patch)throw Error('Tread reader already bound')
      patch=reader
      return ()=>{if(patch===reader)patch=undefined}
    },
    treads(vehicle:Handle,wheels:readonly Wheel[]):readonly Tread[]{return ground(rig(vehicle),wheels).tyres},
    rolled(vehicle:Handle,wheels:readonly Wheel[]){
      const r=rig(vehicle)
      // Tyre forces that came from elsewhere have not asked for a tread.
      if(!r.seen)ground(r,wheels,true)
      const theirs=decided(vehicle)
      for(const w of wheels){
        const t=r.tyres[w.index]
        if(!t?.feel)continue
        const speed=w.slip.length(),through=w.slip.dot(w.normal),over=Math.sqrt(Math.max(0,speed*speed-through*through))
        const {x,y,z}=w.point,{normal:n,slip:s}=w,spot=t.spot
        spot.x=x;spot.y=y;spot.z=z;spot.east=-n.x/n.y;spot.south=-n.z/n.y
        spot.u=s.x-through*n.x;spot.w=s.z-through*n.z
        const own=theirs?.[w.index],driving=!own&&!!w.driving
        const asked=own?own.slip:(w.asked??0)*(driving?1:Math.min(1,over/creep))
        t.slip=Number.isFinite(asked)?clamp(asked,0,10):0
        t.slipSpeed=own?.locked?over:rubbing(t.slip,driving?Math.max(over,least):over)
        const phase=t.skid.step(t.slip)
        if(phase)send(r,w.index,phase,{point:Object.freeze({x:w.point.x,y:w.point.y,z:w.point.z}),feel:t.feel,
          slip:t.slip,slipSpeed:t.slipSpeed,speed:over})
        else if(t.skid.active&&t.last)t.last={...t.last,point:{x:w.point.x,y:w.point.y,z:w.point.z},feel:t.feel,speed:over}
      }
    },
    settle(){
      clock++;asked=0
      for(const [vehicle,r] of rigs){
        if(r.seen){r.seen=false;continue}
        for(const i of r.tyres.keys())lift(r,i)
        rigs.delete(vehicle)
      }
    },
    publish(){for(const event of queue.splice(0))emit(event)},
    onTyre(owner:string,fn:(event:TyreEvent)=>void){
      if(typeof owner!=='string'||!owner.trim()||typeof fn!=='function')throw Error('Invalid tyre listener '+owner)
      const entry={owner,fn}
      listeners.push(entry)
      return ()=>{const i=listeners.indexOf(entry);if(i>=0)listeners.splice(i,1)}
    },
    // Front left, front right, rear left, rear right. Null is a wheel in the
    // air, on another body, or on a distant car whose turn has not come.
    rolling:(vehicle:Handle):readonly (Feel|null)[]=>Object.freeze(rigs.get(vehicle)?.tyres.map(t=>t.feel)??[null,null,null,null]),
    // The numbers in use now, for our own sound and spray.
    wheels:(vehicle:Handle)=>rigs.get(vehicle)?.tyres.map(({feel,down,grip,drag,slip,slipSpeed,skid})=>({feel,down,grip,drag,slip,slipSpeed,skidding:skid.active})),
    // Every vehicle the solver rolls, for what its tyres throw.
    each(fn:(vehicle:Handle,tyres:readonly Readonly<Tyre>[])=>void){for(const r of rigs.values())fn(r.vehicle,r.tyres)},
    handling(owner:string,source:Handling){
      if(typeof owner!=='string'||!owner.trim()||typeof source?.read!=='function')throw Error('Invalid wheel model '+owner)
      if(model)throw Error('Wheels already modelled by '+model.owner)
      const entry=model={owner,source}
      return ()=>{if(model===entry)model=undefined}
    },
    // Something changed what the ground is, so shared readings are void.
    // Tyres near the player read again at once. The rest still take turns.
    changed(){
      far.clear()
      for(const r of rigs.values())if(r.tyres.some(t=>t.feel&&close(t.x,t.z))){r.read=r.step;for(const t of r.tyres)t.age=rest}
    },
    stop(){rigs.clear();far.clear();queue.length=0;listeners.length=0;model=undefined}
  }
}
export type Tyres=ReturnType<typeof createTyres>
