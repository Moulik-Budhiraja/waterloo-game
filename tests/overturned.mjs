import {Euler,Matrix4,Quaternion,Vector3} from 'three'
import {Cabins} from '../src/cabins.ts'
import {Driving} from '../src/driving.ts'
import {Grid,local} from '../src/geo.ts'
import {Bounds,Physics,Walker} from '../src/physics.ts'
import {widths,lengths,roofs} from '../src/road-contact.ts'
import {DamageModel} from '../src/things/damage-model/model.ts'
import {PhysicsService} from '../src/things/physics-and-ragdoll/service.ts'
import {liveWorld} from '../src/things/physics-and-ragdoll/world.ts'
import {createActivity} from '../src/things/player-activity-state/index.ts'
import {PlayerController} from '../src/things/player-controller/controller.ts'
import {Entry} from '../src/things/vehicle-enter-and-exit/entry.ts'
import {createVehicles} from '../src/things/vehicle-framework/index.ts'
import {parking} from '../src/things/vehicle-framework/parking.ts'
import {roadRow} from '../src/things/vehicle-framework/models.ts'
import {roadTransfers} from '../src/things/vehicle-framework/occupancy.ts'
import {playerWheels} from '../src/things/vehicle-handling-physics/thing.ts'

// A player driving one of the four road cars on a plain floor, with the real
// solver, tyres, walker, doors and occupancy. `floor` gives the road height.
export function driver(body,floor=()=>0){
  const player=new Walker(),y=floor(0,0)
  const physics={plan:{terrain:{},floor,blocks:new Grid(16)},height:floor,roof:()=>Infinity,
    swimmable:()=>false,wet:()=>false,move:Physics.prototype.move,blocked:Physics.prototype.blocked,
    ...Object.fromEntries(['outdoor','walls','vehicles','coach','parcels','furniture'].map(k=>[k,new Bounds()]))}
  const bodies=physics.bodies=new PhysicsService(liveWorld({physics,plan:physics.plan,rooms:{live:new Map()},ground:{finished:()=>0},sound:{}}))
  const controller=new PlayerController(player,physics,bodies,()=>{})
  const damage=new DamageModel(),activity=createActivity()
  damage.bindOwner('vehicle-framework')
  activity.register('transport',{enter:0,exit:0,control:0})
  const service=createVehicles(damage),placement=parking.find(p=>p.alias&&p.body===body)
  service.define(roadRow(body))
  const half=widths[body],len=lengths[body],top=roofs[body]
  const car={body,coat:0,x:0,y,z:0,a:0,matrix:new Matrix4().setPosition(0,y,0),
    parking:{key:placement.alias,half,len,top,walls:[]}}
  const {id}=service.attach(placement,'road',car)
  const drive=new Driving(new Grid(52),physics),cam={distance:4,yaw:0,place(){}}
  const transfers=roadTransfers(service,activity,()=>id)
  const city={p:player,drive,cam,transfers,activity,state:{data:{}},motors:{split:()=>()=>{},update(){}},
    crowd:{selected:[],encounters:{active:new Map()}},notify(){},clear(){},
    leave:(travel,side,v,clear)=>transfers.transfer(car,true,side,()=>drive.park(player,cam,travel,side,v,clear))}
  const cars=bodies.connectCars({city,player,physics,plan:physics.plan,ground:physics.plan.terrain,checkpoint(){}})
  cars.useWheels(playerWheels(()=>drive.car,()=>!!drive.moving?.brake,()=>drive.demand))
  drive.store(car)
  player.teleport(-1.61,y,.16,0)
  if(!transfers.transfer(car,false,-1,()=>drive.enter(car,player,cam)))throw Error('Driver must be seated')
  const services={'vehicle-framework':service,'player-activity-state':activity,'localized-text-system':{read:()=>({locale:'en'})}}
  const entry=new Entry({city,physics,player,controls:{input:{},keys:new Set(),stickX:0,stickY:0},
    get:k=>services[k],sound:{},avatar:{group:{scale:{setScalar(){}}}}})
  const cabins=new Cabins([],{}),still={forward:0,right:0,run:false,jump:false}
  function frame(keys={}){
    if(cabins.exiting){player.elapsed+=1/60;cabins.step({},player,city)}
    else if(!entry.step(1/60)&&drive.car)drive.step(1/60,player,{...still,...keys},cam,[])
    physics.vehicles.grid.cells.clear()
    entry.presentExit()
    cars.prepare(1/60);bodies.advance(1/60);cars.finish(1/60)
  }
  const solid=()=>bodies.space.bodies.get([...bodies.space.bodies.keys()].find(k=>k.includes(car.parking.key)))
  return {player,drive,car,entry,cabins,city,service,physics,bodies,frame,solid,
    up:()=>new Vector3(0,1,0).applyQuaternion(new Quaternion(...bodies.read(cars.handle(car)).orientation)).y,
    // Drop the car from just above the road, turned by `roll` degrees, and let it settle.
    tip(roll){
      for(let i=0;i<10;i++)frame()
      const b=solid()
      b.q.setFromEuler(new Euler(0,0,roll*Math.PI/180,'YXZ'));b.p.y=y+(Math.abs(roll)===180?top:half)+.3
      bodies.wake(b.handle)
      for(let i=0;i<180;i++)frame()
    },
    // A wall in the map, in the car's own axes.
    wall(u,v,w,d){
      const [x,z]=local(car.x,car.z,car.a,u,v)
      physics.outdoor.box(x,z,w,d,car.a,y,y+3)
    },
    climbOut(framework=true){
      if(framework){if(!entry.beginExit(car,cabins,'keyboard'))return false}
      else{cabins.exit(city);if(!cabins.exiting)return false}
      for(let i=0;i<240&&(entry.active||cabins.exiting);i++)frame()
      return !drive.car
    },
    // How far the standing player's nearest edge is from the shell, in metres.
    gap(){
      const inverse=car.matrix.clone().invert(),p=new Vector3();let least=Infinity
      for(let h=.33;h<=1.5;h+=.1){
        p.set(player.x,player.y+h,player.z).applyMatrix4(inverse)
        least=Math.min(least,Math.hypot(Math.max(0,Math.abs(p.x)-half),Math.max(0,-p.y,p.y-top),Math.max(0,Math.abs(p.z)-len)))
      }
      return least-.33
    },
    // Hold forward with the real walker, away from the car, for one second.
    walkOff(){
      const {x,z}=player,yaw=Math.atan2(car.x-x,car.z-z)
      for(let i=0;i<60;i++){
        controller.frame()
        controller.collect(1/60,{...still,forward:1},yaw)
        frame()
      }
      return Math.hypot(player.x-x,player.z-z)
    }
  }
}
