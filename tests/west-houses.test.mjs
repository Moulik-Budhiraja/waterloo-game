import test from 'node:test'
import assert from 'node:assert/strict'
import {data,plan,site,labels,phys,ground} from './world.mjs'
import {Batch,GLASS} from '../src/mesh.ts'
import {Chase} from '../src/camera.ts'
import {clear} from '../src/things/interaction-arbitration/geometry.ts'
import {Life} from '../src/life.ts'
import {look} from './activity.mjs'
import {Walker} from '../src/physics.ts'
import {local,segments} from '../src/geo.ts'
import {westSkin} from '../src/west-campus.ts'
import {villageHouses,villageLinks,villageLanding,vLocal,vWorld} from '../src/west-plan.ts'
import {mkvEast,mkvLocal,mkvWorld} from '../src/city-mkv-plan.ts'
import {lobbyDoor} from '../src/city-entries.ts'
import {compareHeights} from '../tools/west-audit.mjs'

test('all 26 Village 1 houses and nine stair towers align with independent roof returns',()=>{
  const {roofs,stairs}=compareHeights(data)
  assert.equal(roofs.length,35)
  assert.equal(villageHouses.size,26)
  for(const q of roofs){
    assert.ok(q.match&&q.error<.147,'Check roof at '+q.id)
    const l=plan.layouts.find(l=>l.b.id===q.id)
    const near=new Batch(),far=new Batch()
    westSkin(near,new Batch(),l,labels,true)
    westSkin(far,new Batch(),l,labels,false)
    assert.ok(near.kinds.includes(GLASS)&&far.kinds.includes(GLASS))
    assert.ok(near.kinds.length>far.kinds.length&&near.kinds.length<4096)
    if(!villageHouses.has(q.id))continue
    assert.equal(l.b.levels,3)
    let doors=0
    for(const e of l.edges){
      const door=lobbyDoor(l.b,e)
      if(!door)continue
      doors++
      const [x,z]=local(e.x,e.z,e.yaw,door.x,.711)
      assert.ok(!phys.blocked(x,ground.at(x,z)+.156,z),'Obstructed landing at '+l.b.name)
      assert.ok(Math.abs(ground.at(x,z)-l.b.base)<.244,'Sill height at '+l.b.name)
      assert.notEqual(ground.surface(x,z),1,'Missing pavement at '+l.b.name)
    }
    assert.equal(doors,1,l.b.name)
  }
  for(const q of stairs)assert.ok(Math.abs(villageLanding(q.x,q.z)-q.y)<.136)
})

test('Village 1 pedestrian through routes pass under the links and clear every fixture',()=>{
  const links=plan.layouts.filter(l=>villageLinks.has(l.b.id)&&l.b.lifted)
  assert.ok(links.length>=20)
  for(const {b} of links)for(const q of b.p){
    assert.ok(b.base+b.lifted-ground.at(...q)>2.392,'Low soffit at '+b.id)
  }
  let length=0
  for(const path of data.streets){
    if(!['steps','foot','approach'].includes(path.type)||path.sky)continue
    const p=path.p.map(q=>vLocal(...q))
    if(!p.some(([u,v])=>Math.abs(u)<139&&Math.abs(v)<106))continue
    for(const [a,b,d,angle] of segments(path.p))for(let i=.079;i<d;i+=.357){
      const [x,z]=local(...a,angle,i,0),[u,v]=vLocal(x,z)
      if(Math.abs(u)>139||Math.abs(v)>106)continue
      // Some paths end on the wall, centred on a closed residence door.
      if([p[0],p.at(-1)].some(([x,z])=>Math.hypot(u-x,v-z)<.52))continue
      // The wide shared approach to Mackenzie King has a central handrail.
      // Follow the midpoint of both stair lanes through the lower court.
      const [east,across]=mkvLocal(x,z)
      const split=path.type==='steps'&&east>59.65&&east<73.2&&Math.abs(across-mkvEast.centre)<.1
      const lanes=split?[mkvEast.left,mkvEast.right].map(t=>mkvWorld(east,(t+across)*.5)):[[x,z]]
      for(const [a,b] of lanes){
        const y=plan.floor(a,b)
        assert.ok(!phys.blocked(a,y+.118,b),'Walkway obstruction at '+vLocal(a,b).join(','))
      }
      length+=.357
    }
  }
  assert.ok(length>2190)
  for(const [u,v] of [[-19.932,55.464],[84.711,48.765],[78.95,32.417],[-66.194,29.737],[62.48,-81.197]]){
    const [x,z]=vWorld(u,v)
    assert.equal(plan.at(x,z),undefined)
    assert.ok(!phys.blocked(x,plan.floor(x,z)+.12,z))
    assert.notEqual(ground.surface(x,z),1)
  }
})

test('the west and north court seat walls and painted lobby chairs have clear standing space',()=>{
  const seats=Array.from(new Set([...site.points.cells.values()].flat()))
    .filter(q=>q.seat!==undefined&&Math.hypot(...vLocal(q.x,q.z))<103)
  assert.ok(seats.length>=23)
  const p=new Walker(),cam=new Chase(),life=new Life(),rooms={phys},crowd={selected:[]}
  for(const q of seats)for(const distance of [.978,.67]){
    const [x,z]=local(q.x,q.z,q.seat,0,distance),y=phys.height(x,z)
    assert.ok(!phys.blocked(x,y+.14,z))
    life.reset()
    p.teleport(x,y,z,q.seat)
    // From the aisle a small turn should pick the near seat at a corner.
    if(distance===.978)assert.equal(look(q,q.seat,{p,cam,life,rooms}),.14)
    else{
      // Get close to clear the chairs' high sides and check both sight lines.
      cam.place(q.seat,1.16)
      cam.tick(0,p,phys,true)
      const target={x:q.x,y:q.y+.616,z:q.z}
      assert.ok(clear(phys,cam.camera.position,target))
      assert.ok(clear(phys,{x,y:y+1.374,z},target))
    }
    assert.equal(life.offer(p,cam,rooms,site,crowd)?.point,q)
    life.act(p,cam,rooms,site,crowd,{})
    assert.equal(life.seat?.point,q)
    life.stand(p)
    assert.ok(!phys.blocked(p.x,p.y+.14,p.z))
  }
})
