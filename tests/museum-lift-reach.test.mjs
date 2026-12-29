import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {Group} from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {clone} from 'three/addons/utils/SkeletonUtils.js'
import {labels,plan,where} from './world.mjs'
import {SimulatedRooms} from './routes.mjs'
import {local} from '../src/geo.ts'
import {Walker,Physics} from '../src/physics.ts'
import {liftCallAvailable} from '../src/room.ts'
import {Bindings,sampleBody} from '../src/things/character-animation/rig.ts'
import {PhysicsService} from '../src/things/physics-and-ragdoll/service.ts'
import {liveWorld} from '../src/things/physics-and-ragdoll/world.ts'
import {PlayerController} from '../src/things/player-controller/controller.ts'
import {controllers} from '../src/things/player-controller/thing.ts'
import {calls} from '../src/things/reach-and-press/surfaces.ts'
import {parts} from '../src/things/reach-and-press/fit.ts'
import {createReach} from '../src/things/reach-and-press/service.ts'

const bytes=readFileSync('public/assets/student.glb')
const {scene}=await new GLTFLoader().parseAsync(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.length),'')

for(const [ref,level,name,panel,indices,u,v] of [
  ['EIT',3,'Museum','front pair',[0,1],-.45,.205],
  ['PHY',3,'Museum','single button',[0],-.19,.42],
  ['E2',1,'Coutts passage','upper button',[0],-.60,.26],
  ['E2',0,'Coutts passage','lower button',[0],-.50,.26]
])test(`${ref} ${level} ${name} lift: ${panel} reachable within the lift guard before and after alignment`,t=>{
  const physics=new Physics(plan),rooms=new SimulatedRooms(physics,labels),p=new Walker()
  const room=rooms.load(where(ref),level),lift=room.elevators.find(l=>l.name===name),points=calls.get(lift)
  rooms.enter(room)
  assert.equal(points.length,ref==='EIT'?4:1)
  const solver=physics.bodies=new PhysicsService(liveWorld({physics,plan,rooms,ground:{},sound:{}}))
  const controller=new PlayerController(p,physics,solver,()=>{})
  controllers.set(p,controller)
  const model=clone(scene),body=new Bindings().attach('student',1,model,37),group=new Group()
  group.add(model);body.root=group
  const reach=createReach({player:p,rooms,physics,avatar:{body},controls:{},get:()=>({held:()=>[]})})
  t.after(()=>{reach.stop();controllers.delete(p);controller.dispose();solver.dispose()})
  for(const i of indices){
    assert.ok(liftCallAvailable(room,lift,i,points.length))
    const part=parts.get(points[i]),{center,yaw}=part,key=String(i)
    const guard=()=>rooms.active===part.room&&rooms.liftAt(p,lift)===lift
    reach.registerPart(key,{...part,guard})
    // Approach from the open side of the jamb, in the button's own frame.
    const [x,z]=local(center.x,center.z,yaw,u,v),y=p.standY(x,room.y,z)
    assert.notEqual(y,undefined,`button ${i}: blocked approach`)
    p.teleport(x,y,z,yaw)
    assert.ok(guard(),`button ${i}: outside lift guard`)
    group.position.set(x,y,z);group.rotation.y=yaw;sampleBody(body,p.elapsed)
    const fit=reach.preview('player',key)
    assert.ok(fit,`button ${i}: ${reach.debug().reason}`)
    p.teleport(...fit.stance,yaw)
    assert.ok(guard(),`button ${i}: lost lift guard after alignment`)
  }
})
