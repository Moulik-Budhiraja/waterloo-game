import test from 'node:test'
import assert from 'node:assert/strict'
import {plan,where,labels,site,navigation} from './world.mjs'
import {floor,SimulatedRooms} from './routes.mjs'
import {mcYaw,mathLocal,mathStairs,mathWorld,mathEnd} from '../src/math-plan.ts'
import {Walker,Physics} from '../src/physics.ts'
import {Chase} from '../src/camera.ts'

const l=where('MC')
test('outside steps reach MC 2 and return to the west court with continuous footing',()=>{
  const s=mathStairs
  for(const direction of [-1,1])for(const u of [-.973,0,.973]){
    const main=new Physics(plan)
    main.outdoor=site.physics.outdoor
    const view=new SimulatedRooms(main,labels)
    const on=direction===1,from=on?mathEnd-1.661:s.x+1.376,to=on?s.x+1.376:mathEnd-1.661
    const [x,z]=mathWorld(from,s.z+u)
    const p=new Walker(),cam=new Chase(),yaw=mcYaw-direction*Math.PI/2
    if(!on)view.enter(view.load(l,2))
    p.teleport(x,main.height(x,z),z,yaw)
    cam.place(yaw,.11)
    for(let i=0;i<309;i++){
      const h=p.y
      p.tick(1/90,{right:0,forward:1,run:true,jump:false},yaw,main)
      view.scan(p)
      cam.tick(1/90,p,main,i===0)
      const [a,b]=mathLocal(p.x,p.z)
      assert.ok(Math.abs(h-p.y)<.079,'Landing step at '+[a,b,h,p.y])
      assert.ok(cam.arm>.2,'Camera blocked '+[a,b,h])
      assert.ok(!main.blocked(p.x,p.y+.136,p.z,.276,1.649),'Collision at '+[a,b])
      if((a-to)*direction>=0)break
    }
    assert.ok((mathLocal(p.x,p.z)[0]-to)*direction>=0)
    assert.equal(view.active?.level,on?2:undefined)
  }
})
import {local} from '../src/geo.ts'
import {storeys} from '../src/levels.ts'
import {walk} from './routes.mjs'
for(const n of storeys(l)){
  test('MC '+n+' has a walkable route from the elevators into every named public space',()=>{
    const room=floor(l,n)
    for(const step of [.174,.213]){
      const nav=navigation(room,step)
      for(const zone of room.zones){
        let cells=0
        for(let i=-8;i<=8;i++)for(let j=-8;j<=8;j++){
          const p=local(...zone.p,zone.a,i*zone.w/19,j*zone.d/19)
          if(nav.component(p)===nav.main)cells++
        }
        assert.ok(cells>8,zone.name+' reachable cells '+cells)
      }
    }
  })
}
test('MC coffee lounge, Comfy and upper landing all open off the third floor hall',()=>{
  const route=[[2.089,29.553,'MC',3],[3.811,29.553,'MC',3],[3.811,22.95,'MC',3],[14.628,22.95,'MC',3],[14.628,27.901,'MC',3],[14.628,22.95,'MC',3],[-12.581,22.95,'MC',3],[-12.581,26.842,'MC',3]]
  walk(route)
  walk(route.reverse())
})
test('the closed rooms behind the east arcade leave the full colonnade available to pedestrians',()=>{
  const {physics:phy}=site
  for(const side of [-1,1])for(let v=side<0?-28.50:-27.13;v<(side<0?14.041:16.716);v+=.136){
    const p=mathWorld(side*26.723,v)
    assert.equal(plan.at(...p),undefined)
    assert.ok(!phy.blocked(p[0],phy.height(...p)+.145,p[1],.314,1.733),'Blocked in arcade at '+[side,v])
  }
})
