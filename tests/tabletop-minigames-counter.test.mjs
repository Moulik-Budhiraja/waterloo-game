import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {createCanvas} from '@napi-rs/canvas'
import {PerspectiveCamera,Vector3} from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {where,plan,labels} from './world.mjs'
import {floor,SimulatedRooms} from './routes.mjs'
import {Person} from '../src/people.ts'
import {Physics} from '../src/physics.ts'
import {grebel as building,gWorld} from '../src/west-grebel-plan.ts'
import * as grebel from '../src/things/tabletop-minigames/grebel.ts'
import {at,valid} from '../src/things/tabletop-minigames/patch.ts'
import {seatPartner} from '../src/things/tabletop-minigames/partner.ts'
import {createHand} from '../src/things/tabletop-minigames/hand.ts'
import {setup} from '../src/things/tabletop-minigames/live.ts'
import {createActivity} from '../src/things/player-activity-state/index.ts'
import {createResolver} from '../src/things/interaction-arbitration/index.ts'
import {Views} from '../src/things/third-person-camera/views.ts'
import {hands,skin} from '../src/things/melee-punching/skin.ts'
import {pose,fitSeat} from '../src/things/furniture-interactions/motion.ts'
import {bindSupport,reserve} from '../src/things/furniture-interactions/support.ts'
import {chairBack,clear} from '../src/things/interaction-arbitration/geometry.ts'
import {createInventory} from '../src/things/inventory-and-ownership/index.ts'
import {DamageModel} from '../src/things/damage-model/model.ts'
import {furniture} from '../src/things/furniture-asset-contract/index.ts'

const room=floor(where(building),grebel.level),physics=new Physics(plan),rooms=new SimulatedRooms(physics,labels)
rooms.enter(room)
const near=(a,b,e=.002)=>assert(Math.abs(a-b)<=e,a+' is not '+b)
test('the counter offers the six stools its room built, each with a patch its sitter can reach',()=>{
  assert(grebel.isLounge(room));assert(!grebel.isLounge(floor(where(building),1)))
  const seats=Array.from({length:grebel.stools},(_,i)=>grebel.seat(room,i))
  assert.equal(new Set(seats.filter(Boolean)).size,6)
  near(seats[0].x,-302.531389);near(seats[0].y,4.462);near(seats[0].z,365.277785)
  for(const [i,q] of seats.entries()){
    const p=grebel.patch(room,i),middle=at(p,.5,.5),forward=q.seat+Math.PI
    assert(valid(p))
    // Straight ahead of the sitter, whose right is the patch's right.
    const dx=middle.x-q.x,dz=middle.z-q.z
    near(-dx*Math.sin(forward)-dz*Math.cos(forward),6.6325+.14-6.307);near(dx*Math.cos(forward)-dz*Math.sin(forward),0)
    near(p.across.x*Math.cos(forward)-p.across.z*Math.sin(forward),.24)
    near(middle.y-room.y,1.0675)
  }
})
test('a partner can come to their stool and leave it again',()=>{
  const q=grebel.seat(room,1),from=grebel.behind(room,1)
  assert(!physics.blocked(from.x,from.y+.11,from.z))
  assert(clear(physics,{...from,y:from.y+1.18},{...q,y:q.y+1.18},chairBack(physics,q)))
  const [x,z]=gWorld(-54,3)
  assert(!physics.blocked(x,room.y+.11,z))
})
test('a partner takes their stool from its owner like any resident',()=>{
  const api=furniture(new AbortController().signal,{inventory:createInventory(),damage:new DamageModel()}),q=grebel.seat(room,1)
  const {id}=bindSupport(api,'chair','CGR/2/stool',q,'CGR',2,()=>{})
  const person={group:{removeFromParent(){}},pose(){},releaseRig(){},identify(){return person}}
  let held
  seatPartner({people:{createBody:()=>person,appearance:()=>({palette:0})}},{actor:who=>({
    begin:()=>!!(held=reserve(api,id,'left',who,'1',{profile:'adult',minute:720,reach:true,level:true,stance:true,clear:true})),
    step(){},draw(){},read:()=>held,cancel(){}
  })},q,grebel.behind(room,1))
  assert(held,'the furniture owner turned them away')
})
test('either hand of both sitters knocks anywhere on their patch and never goes into the wood',async t=>{
  const saved={document:globalThis.document,fetch:globalThis.fetch},file=f=>Uint8Array.from(readFileSync('public'+f)).buffer
  t.after(()=>Object.assign(globalThis,saved))
  globalThis.document={createElement:()=>createCanvas(96,96)}
  globalThis.fetch=async f=>({arrayBuffer:async()=>file(f)})
  const load=async name=>(await new GLTFLoader().parseAsync(file('/assets/'+name+'.glb'),'')).scene
  const player=new Person(await load('student'),-1).owner('player','player'),partner=new Person(await load('reader'),3).identify('tabletop-minigames','partner')
  await hands(player,new AbortController().signal)
  // Fighting closes the same hands. One that is not knocking leaves them as they are.
  const closed=skin(player).morphTargetInfluences,idle=createHand(player,'R','counter',()=>true)
  closed.fill(.6);idle.draw(.1);idle.drop();assert.deepEqual([...closed],[.6,.6]);closed.fill(0)
  for(const [i,a] of [player,partner].entries()){
    const q=grebel.seat(room,i),patch=grebel.patch(room,i),top=patch.corner.y,mesh=skin(a),{skinIndex,skinWeight}=mesh.geometry.attributes
    const sit=()=>{
      a.pose({x:q.x,y:q.y,z:q.z,heading:q.seat+Math.PI,elapsed:0,phase:0,moving:0,running:0,vy:0,land:0,grounded:true},()=>q.y,true,'seated')
      pose(a,450,false);assert(fitSeat(a,q.y+.461))
    }
    for(const side of ['L','R']){
      const bone=mesh.skeleton.bones.indexOf(a.body.bones['Hand'+side]),hand=createHand(a,side,'counter',()=>true)
      const own=Array.from({length:skinIndex.count},(_,n)=>n).filter(n=>[0,1,2,3].reduce((sum,k)=>sum+(skinIndex.getComponent(n,k)===bone?skinWeight.getComponent(n,k):0),0)>.5)
      for(const [u,v] of [[.5,.25],[.5,.75],[0,0],[1,0],[0,1],[1,1]]){
        const wish={patch,over:{u,v}}
        for(let k=0;k<4;k++){sit();hand.draw(.1,wish)}
        sit()
        const {gap,status}=hand.draw(.1,{...wish,strike:{at:{u,v},weight:1}}),name=[i,side,u,v].join(' ')
        assert.equal(status,'fit',name);assert(gap<=.005&&gap>=-.002,name+' gap '+gap)
        a.group.updateMatrixWorld(true)
        const lowest=Math.min(...own.map(n=>mesh.getVertexPosition(n,new Vector3()).applyMatrix4(mesh.matrixWorld).y))-top
        assert(Math.abs(lowest)<=.002,name+' skin is '+(lowest*1000).toFixed(1)+' mm from the wood')
      }
      if(a===player){
        // The hand that knocked opens again once it is back, and only that one.
        const mine=+(side==='R');closed[1-mine]=.6
        for(let k=0;k<4;k++)hand.draw(.1)
        assert.equal(closed[mine],0);assert.equal(closed[1-mine],.6);closed.fill(0)
      }
      hand.drop()
    }
  }
})

// The whole feature in the real room, with stand-ins for the browser, the seats and the bodies.
function lounge(t){
  const box={x:0,y:0,left:0,top:0,width:960,height:540},node={hidden:true,getBoundingClientRect:()=>box},saved={document:globalThis.document,window:globalThis.window}
  Object.assign(globalThis,{window:new EventTarget(),document:Object.assign(new EventTarget(),{hidden:false,getElementById:()=>node})})
  t.after(()=>Object.assign(globalThis,saved))
  const body=()=>({group:{visible:false,removeFromParent(){}},bones:{},model:{traverse(){}},pose(){},releaseRig(){},identify(){return this}})
  const activity=createActivity(),views=new Views(),camera=new PerspectiveCamera(55,16/9,.05,1000),clean=[],told=[],listeners=new Set()
  activity.register('life',{sit:0})
  const life={seat:undefined},clock={minute:720},seen={desk:false}
  const row={publish(){},clear(){},remove(){}},follow={readFollow:()=>({generation:1,mode:views.active?.mode??'follow'}),
    requestView:(name,mode,pose,_,eye)=>views.request(name,mode,pose,activity.read().revision,eye)}
  const furniture={offers:()=>true,binding:()=>({id:'stool'}),subscribe(f){listeners.add(f);return ()=>listeners.delete(f)},player:{read:()=>undefined,cancel(){}},
    actor(who,walker,own){let on;return {begin(q){on=q;return true},step(){if(on)own.seat={point:on}},draw(){},read:()=>on,cancel(){on=own.seat=undefined}}}}
  const services={'furniture-interactions':furniture,'player-activity-state':activity,'interaction-arbitration':createResolver(activity),'third-person-camera':follow,
    'camera-collision-indoors':{sweepView:()=>({fraction:1})},'hud-core-readouts':{attach:()=>row,read:()=>({})},'touch-hud-layout':{read:()=>({enabled:false,bounds:{}})},
    'material-impact-sounds':{register:()=>({hit(){},dispose(){}})}}
  const live=setup({city:{life,notify:m=>told.push(m.key)},physics,camera,player:{x:0,y:0,z:0},avatar:body(),signal:new AbortController().signal,get:id=>services[id],
    controls:{keys:new Set(),stickX:0,stickY:0,bindDesk(){seen.desk=true;return ()=>{seen.desk=false}}},onCleanup:f=>clean.push(f),
    rooms:{active:room},clock:{current:()=>clock},people:{selected:[],createBody:body,appearance:()=>({palette:0})}})
  t.after(()=>{for(const f of clean.reverse())f()})
  const own={x:0,y:9,z:0,yaw:0,pitch:.3,field:55}
  // Frames of 60 Hz, letting a room that is being read finish between them.
  async function run(seconds){
    for(let i=0;i<Math.round(seconds*60);i++){
      const v=views.fixed?views.place(own,1/60,false):own
      camera.position.set(v.x,v.y,v.z);camera.rotation.set(-v.pitch,v.yaw,0,'YXZ');camera.fov=v.field;camera.updateProjectionMatrix();camera.updateMatrixWorld()
      live.update(1/60);await new Promise(setImmediate)
    }
  }
  return {live,life,clock,activity,views,told,seen,run,seats:e=>{for(const f of listeners)f({actor:'player',event:e})},partner:()=>!!live.bound?.partner?.seated}
}
test('the partner keeps to the hours however long the player stays in the room',async t=>{
  const w=lounge(t)
  for(const [minute,there] of [[599.9,false],[600,true],[1379.9,true],[1380,false],[1439,false],[0,false],[720,true]]){
    w.clock.minute=minute;await w.run(.1);assert.equal(w.partner(),there,'minute '+minute)
  }
  // Nobody is swapped for a copy of themselves while the hours do not change.
  const same=w.live.bound;w.clock.minute=900;await w.run(.1);assert.equal(w.live.bound,same)
})
test('closing in the middle of a game ends it and gives everything back but the seat',async t=>{
  const w=lounge(t);await w.run(.1)
  const {shell}=w.live,match=w.live.invite('last-knock',{player:0,partner:1}),seat={point:grebel.seat(room,0)}
  assert(shell.enter(match).accepted);w.life.seat=seat;w.seats('finish');await w.run(1)
  assert.equal(shell.read().phase,'ready');assert(w.seen.desk);assert(w.views.active);assert.equal(w.activity.read().action.owner,'tabletop-minigames')
  w.clock.minute=1380;await w.run(.1)
  assert.equal(shell.read(),undefined);assert.equal(shell.receipt(match).winner,undefined);assert.equal(w.live.play,undefined)
  assert(!w.seen.desk);assert(!w.views.active);assert(!w.activity.read().action);assert.equal(w.life.seat,seat)
  assert.equal(w.told.at(-1),'tabletop-minigames.game.stopped');assert(!w.partner())
})
