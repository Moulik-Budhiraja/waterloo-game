import {readFileSync,readdirSync} from 'node:fs'
import {where,interior,navigation} from '../../../../tests/world.mjs'
import {actions} from '../../../../tests/activity.mjs'
import {PHARM} from '../../../../src/plaza.ts'
const read=p=>JSON.parse(readFileSync(p,'utf8'))
const items=readdirSync('design/wishlist').filter(f=>f.endsWith('.json')).flatMap(f=>read('design/wishlist/'+f))
const campus=read('public/assets/campus.json')
const candidates=campus.shops.filter(s=>/pharm/i.test(s.name))
const shops=candidates.filter(s=>s.id===PHARM)
console.log({date:campus.date,candidates:candidates.map(s=>s.id),matches:shops.length,consumers:items.filter(x=>x.deps?.includes('job-pharmacy-assistant')).map(x=>x.id)})
for(const s of shops){
 const l=where(s.id),r=interior(l,1)
 const nav=navigation(r,.05)
 console.log("door component",nav.main)
 for(const p of [[-.18,-2.76],[-.18,-3.72],[0,3.4],[-.4,-.52],[-.794,-2.496],[-1.25,-3.45],[.27,-.87],[1.68,-1.86],[1.68,-.85],[1.68,.02],[0,.39],[0,1.31],[0,2.23],[0,5.8],[1.0915,7.42]])console.log(p,nav.component(p))
 console.log({origin:l.origin,yaw:l.yaw,door:l.doors[0],levels:l.b.levels,patrons:r.patrons,actions:actions(r).length})
}
// Test only the collision footprint of a shorter return in an isolated room.
import {Room} from '../../../../src/room.ts'
import {plan,labels} from '../../../../tests/world.mjs'
import {buildInterior} from '../../../../src/interiors.ts'
const testRoom=new Room(where(PHARM),plan,labels,1)
const block=testRoom.block.bind(testRoom)
testRoom.block=(x,z,w,...rest)=>x===.861&&z===-2.736&&w===2.68?
  block(x,-2.038,1.284,...rest):block(x,z,w,...rest)
buildInterior(testRoom)
const route=navigation(testRoom,.05)
console.log('inferred gap, door component',route.main)
for(const p of [[-.18,-2.76],[-.18,-3.72],[1.68,-3.2],[.861,-3.2],[-.18,-3.2],[1.68,-1.86],[1.68,-.85],[0,-.82],[.28,-.88],[-1.25,-3.45]])console.log(p,route.component(p))
// Exercise normal walking against the isolated barrier set, without actors.
import {Physics,Walker} from '../../../../src/physics.ts'
import {SimulatedRooms} from '../../../../tests/routes.mjs'
import assert from 'node:assert/strict'
const world=new Physics(plan),rooms=new SimulatedRooms(world,labels),player=new Walker()
rooms.live.set(testRoom.l,testRoom)
rooms.enter(testRoom)
const [x,z]=testRoom.world(0,3.4)
player.teleport(x,testRoom.y,z,testRoom.yaw)
const path=[[-.4,-.52],[1.68,-.85],[1.68,-3.2],[-.18,-3.2],[-.18,-2.76],[-.18,-3.72]]
for(const [u,v] of [...path,...path.slice(0,-1).reverse(),[0,3.4]]){
 const [tx,tz]=testRoom.world(u,v)
 const remaining=()=>Math.hypot(tx-player.x,tz-player.z)
 for(let i=0;i<540&&remaining()>.045;i++){
  player.tick(1/90,{right:0,forward:1,run:false,jump:false},Math.atan2(player.x-tx,player.z-tz),world)
  rooms.scan(player)
 }
 player.vx=player.vz=0
 console.log('walk to',u,v,'error',remaining())
 assert.equal(rooms.active,testRoom,'room changed')
 assert.ok(remaining()<=.045,'waypoint unreachable')
}
