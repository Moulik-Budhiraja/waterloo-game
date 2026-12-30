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

// Test the actual enabled buttons. A visible panel outside the lift guard
// cannot open the picker, even if the arm alone can reach it.
for(const [ref,level,name,indices,u=-.19,v=.42] of [
  ['EIT',3,'Museum',[0,1],-.45,.205],
  ['PHY',3,'Museum',[0]],
  ['EIT',1,'Museum',[0,1],-.45,.205],
  ['EIT',2,'Museum',[2,3]],
  ['PHY',1,'Museum',[0]],
  ['LIB',2,'Dana Porter',[0,1,2,3]],
  ['MC',5,'North A',[0,1]],
  ['MC',1,'North B',[1]],
  ['MC',2,'North B',[0,1]],
  ['MC',3,'North B',[0,1]],
  ['MC',4,'North B',[0,1]],
  ['MC',5,'North B',[0,1]],
  ['MC',6,'North B',[0]],
  ['RCH',3,'Coutts',[0]],
  ['B1',2,'Biology 1',[0,1]],
  ['C2',2,'Chemistry 2',[0,1]],
  ['AL',1,'Arts',[0]],
  ['E2',0,'Coutts passage',[0]],
  ['E2',1,'Coutts passage',[0]],
  ['E3',2,'E5 bridge',[1],-.45,.205],
  ['PHY',2,'Physics',[0,1]],
  ['PHY',3,'Physics',[0,1]],
  ['PHY',4,'Physics',[0]],
  ['EV3',2,'Environment 3',[0,1,2,3]],
  ['EV1',2,'Environment 1',[0,1]],
  ['DWE',2,'West',[0,1]],
  ['QNC',0,'Nanotechnology',[1]],
  ['STC',-1,'STC south',[1]],
  ['STC',0,'STC north',[0,1]],
  ['STC',1,'STC south',[0,1]],
  ['STC',2,'STC north',[0,1]],
  ['WPAV',1,'Community Pavilion',[1]],
  ['REN',0,'English Language Institute',[1]],
  ['REN',1,'English Language Institute',[0,1]],
  ['REN',2,'English Language Institute',[0]],
  ['DC',2,'Concourse',[0,1]],
  ['CIM',2,'CIM',[0,1]]
])test(`${ref} ${level} ${name} lift buttons ${indices} stay within reach through alignment`,t=>{
  const physics=new Physics(plan),rooms=new SimulatedRooms(physics,labels),p=new Walker()
  const room=rooms.load(where(ref),level)
  const lift=room.elevators.find(l=>l.name===name&&(ref!=='AL'||calls.get(l).length===1))
  const points=calls.get(lift)
  rooms.enter(room)
  if(name==='Museum'){
    assert.ok(lift.peer)
    assert.equal(points.length,ref==='EIT'?4:1)
  }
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
    const [x,z]=local(center.x,center.z,yaw,u,v),y=p.standY(x,points[i].y,z)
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
