import test from 'node:test'
import assert from 'node:assert/strict'
import {Chase} from '../src/camera.ts'
import {Walker} from '../src/physics.ts'
import {grandstand,warrior} from '../src/grounds.ts'
import {where,navigation,phys} from './world.mjs'
import {walk,floor} from './routes.mjs'

test('CIF and the Field House share a continuous route between the turf and the ice',()=>{
  const ice=floor(where('CIF'),1),house=floor(where('FH'),1)
  assert.equal(ice.l.adjoins,house.l)
  assert.ok(Math.abs(ice.y-house.y)<.005)
  const route=[
    [-25.6,-38.15],[-13.21,-38.15],[-13.21,-23.127],[3.047,-23.127],
    [4.432,-24.694],[6.251,-22.793],[10.927,-19.471],[14.382,-18.595],[14.382,-13.1],
    [14.619,4.416],[14.616,8.142],[8.634,8.126],[-55.315,8.114],[-65.597,7.56]
  ].map(([x,z])=>[x,z,'CIF',1])
  for(const pt of [[54.835,20.17],[54.883,27.813],[30.469,27.825],[30.452,22.316],[26.442,14.022],[22.693,6.28]]){
    route.push([...ice.toRoom(house.world(...pt)),'FH',1])
  }
  walk(route)
  walk(route.reverse().map(([x,z,key,n])=>[...house.toRoom(ice.world(x,z)),key,n]))
})
test('the fitness centre, all gyms and the dressing wing connect to the arena entrance',()=>{
  const r=floor(where('CIF'),1),nav=navigation(r,.172)
  for(const pos of [[-25.6,-38.15],[-45.87,-23.215],[-2.953,-25.993],[-3.616,20.13],[-3.616,38.94],
    [13.996,29.397],[37.271,25.792],[60.19,25.16],[-6.17,-1.107],[-65.957,7.63],...nav.targets]){
    assert.equal(nav.component(pos,.305),nav.main,'Not connected at '+pos)
  }
  assert.ok(nav.components[nav.main]>5000)
})
test('a walking person can reach and leave the top of every Warrior Field aisle',()=>{
  const s=grandstand
  for(const u of s.aisles)for(const dir of [-1,1]){
    const p=new Walker(),cam=new Chase()
    const [x,z]=warrior.world(u,dir===-1?s.front+.925:s.front-s.depth*s.rows+.344)
    const yaw=warrior.angle+(dir>0?Math.PI:0)
    p.teleport(x,phys.height(x,z),z,yaw)
    cam.place(yaw,.16)
    for(let i=0;i<638;i++){
      const y=p.y
      p.tick(1/90,{forward:1,run:false,right:0,jump:false},yaw,phys)
      cam.tick(1/90,p,phys)
      assert.ok(Math.abs(y-p.y)<.105,'Vertical jump '+[u,i,p.y,y])
      assert.ok(cam.arm>.105)
      const v=warrior.uv(p.x,p.z)[1]
      if(dir<0?v<s.front-s.depth*s.rows+.423:v>s.front+.363)break
    }
    assert.ok(Math.abs(p.y-warrior.y-(dir<0?s.rows*s.rise:0))<.36,'Aisle '+u+' height '+p.y)
  }
})
