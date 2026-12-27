// Diagnostic geometry only. Probe the existing room and a hypothetical clear
// aperture in a private Room. No change to the live room or saved world.
import assert from 'node:assert/strict'
import {data,where,interior,navigation,plan,labels} from '../../../../tests/world.mjs'
import {actions} from '../../../../tests/activity.mjs'
import {buildInterior} from '../../../../src/interiors.ts'
import {Room} from '../../../../src/room.ts'
import {Walker,Physics} from '../../../../src/physics.ts'
import {SimulatedRooms} from '../../../../tests/routes.mjs'

const l=where(39606061),room=interior(l,1),grid=navigation(room,.05)
const hits=data.shops.filter(q=>/walk[ -]?in/i.test(q.name??''))
console.log('Campus',data.date,data.shops.length,'walk-in names',hits.map(q=>q.id))
console.log('Seats',actions(room).filter(q=>q.seat!==undefined).length,'other actions',
  actions(room).filter(q=>q.seat===undefined).length,'patrons',room.patrons.length)
const window=[1.65,1.52],chair=[3.829,1.273],staff=[3.829,.45],rear=[.59,-1]
const worker=[window,[1.20,-.34],rear,[.59,-1.27],[3.829,-1.27],staff]
const patient=[[.4475,7.426],[.4475,6.47],[1.92,6.47],[1.92,5.24],[1.30,5.16],[1,3.2],[1.5,2.6],window,[.72,1.52],[-3.78,.728]]
const call=[patient.at(-1),[.72,1.52],[1.20,-.34],rear]
console.log('Main',grid.main,'visitor',grid.component(window),'staff',grid.component(staff),'chair',grid.component(chair))
console.log('Worker and visitor waypoints',worker.map(p=>grid.component(p)),patient.map(p=>grid.component(p)))
assert.notEqual(grid.component(staff),grid.main)
const trial=new Room(l,plan,labels,1)
const divider=trial.divider.bind(trial)
let seen=0
trial.divider=(x,z,w,...rest)=>{
  if(x!==3.344||z!==-.606||w!==3.391)return divider(x,z,w,...rest)
  seen++
  const a=x-w/2,b=x+w/2,left=staff[0]-.55,right=staff[0]+.55
  divider((a+left)/2,z,left-a,...rest)
  divider((right+b)/2,z,b-right,...rest)
}
buildInterior(trial)
assert.equal(seen,1)
const open=navigation(trial,.05)
console.log('Open',open.main,open.component(staff),open.component(chair))
assert.equal(open.component(staff),open.main)
const world=new Physics(plan),rooms=new SimulatedRooms(world,labels)
rooms.live.set(l,trial)
rooms.enter(trial)
for(const [role,path] of Object.entries({worker,patient,call})){
  const player=new Walker()
  const [x,z]=trial.world(...path[0])
  player.teleport(x,trial.y,z,trial.yaw)
  let worst=0
  for(const p of [...path.slice(1),...path.slice(0,-1).reverse()]){
    const [u,v]=trial.world(...p)
    const error=()=>Math.hypot(player.x-u,player.z-v)
    for(let i=0;i<540&&error()>.045;i++){
      player.tick(1/90,{right:0,forward:1,run:false,jump:false},Math.atan2(player.x-u,player.z-v),world)
      rooms.scan(player)
    }
    player.vx=player.vz=0
    if(error()>.045)console.log('Blocked',role,p,trial.toRoom([player.x,player.z]))
    assert.equal(rooms.active,trial)
    worst=Math.max(worst,error())
  }
  console.log(role,'maximum waypoint error in metres',worst)
  if(worst>.045)process.exitCode=1
}
