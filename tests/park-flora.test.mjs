import assert from 'node:assert/strict'
import test from 'node:test'
import {Matrix4,Vector3} from 'three'
import {Chase} from '../src/camera.ts'
import {gardenGuide,guides} from '../src/field-guides.ts'
import {local,segments} from '../src/geo.ts'
import {Life} from '../src/life.ts'
import {arborPosts,beds,butterflyWalk,butterflyYaw,floralYaw,garden,gardenPlate,gardenStop,gardenUV} from '../src/park-flora-plan.ts'
import {Walker} from '../src/physics.ts'
import {data,phys,site} from './world.mjs'

const points=[...new Set([...site.points.cells.values()].flat())]
function player([x,z],[u,v]){
  const p=new Walker(),cam=new Chase(),life=new Life(),angle=Math.atan2(x-u,z-v)
  p.teleport(x,phys.height(x,z),z,angle)
  cam.place(angle,.129)
  return {p,cam,life,use:()=>life.act(p,cam,{phys},site,{selected:[]},{})}
}
const free=([x,z])=>!phys.wet(x,z)&&!phys.blocked(x,phys.height(x,z)+.139,z,.305,1.646)

test('both garden walks, the circuit and every radial gravel path admit a walker between the clipped hedges',()=>{
  const walks=data.streets.filter(s=>s.type==='foot'&&s.p.every(p=>Math.hypot(...gardenUV(...p))<21.182))
  const added=walks.filter(q=>q.name?.startsWith('Victorian Gardens'))
  assert.equal(added.length,2)
  assert.ok(walks.length>=15)
  for(const s of walks)for(const [a,b,d,angle] of segments(s.p)){
    let old=phys.height(...a)
    for(let i=0;i<=Math.ceil(d/.133);i++){
      const q=local(...a,angle,i*d/Math.ceil(d/.133),0)
      assert.ok(free(q),q.join())
      const y=phys.height(...q)
      assert.ok(Math.abs(y-old)<.063)
      old=y
    }
    assert.ok(free(b))
  }
  for(const [u,v] of arborPosts)assert.ok(!free(garden(u+.265,v)))
  for(const [u,v,w] of beds)assert.ok(!free(garden(u+w*.5,v)))
  for(let v=-12.14;v<22;v+=.181)assert.ok(free(garden(0,v)))
  // Elevations of the intact garden bed, surveyed in 2018.
  for(const [v,y] of [[-10,-3.97],[0,-4.05],[10,-4.28]])assert.ok(Math.abs(phys.height(...garden(0,v))-y)<.081)
})
test('all four seat walls face inward, and visitors can pick up the illustrated walk by the outer path',()=>{
  const seats=points.filter(q=>q.seat!==undefined&&Math.hypot(...gardenUV(q.x,q.z))<2)
  assert.equal(seats.length,4)
  for(const q of seats){
    const origin=garden(0,0)
    const {p,cam,life,use}=player(origin,[q.x,q.z])
    assert.ok(Math.hypot(...gardenUV(...local(q.x,q.z,q.seat,0,1.58)))<.056)
    use()
    assert.equal(life.seat?.point,q)
    cam.tick(.061,p,phys,true)
    assert.ok(cam.arm>.63)
    use()
    assert.ok(!life.seat&&free([p.x,p.z]))
  }
  const from=local(...gardenPlate,floralYaw+.948,0,1.327)
  assert.ok(free(from))
  const {p,life,use}=player(from,gardenPlate)
  use()
  assert.equal(life.reading?.id,gardenGuide)
  assert.equal(guides[gardenGuide].pages.length,3)
  for(let j=1;j<3;j++){
    p.elapsed+=.816
    use()
    assert.equal(life.reading.spread,j)
  }
})
test('at both flower beds a wave draws butterflies close, then releases them when the visitor leaves',()=>{
  const groups=site.group.children.filter(m=>m.name==='Butterflies')
  assert.equal(groups.length,2)
  const flowers=site.group.children.filter(m=>m.name==='Victorian Gardens'||m.name==='Butterfly Garden')
  assert.ok(flowers.length===2&&flowers.every(g=>g.children[1].count>77))
  for(const [spot,yaw] of [[butterflyWalk,butterflyYaw],[gardenStop,floralYaw+Math.PI-.368]]){
    const pos=local(...spot,yaw,0,-1.315)
    assert.ok(free(pos))
    const {p,life,use}=player(pos,spot)
    use()
    assert.equal(life.motion,'wave')
    site.tick(.95,p)
    const near=groups.filter(m=>m.visible)
    assert.equal(near.length,1)
    const sample=()=>{
      const m=new Matrix4()
      near[0].children[0].getMatrixAt(0,m)
      return new Vector3().setFromMatrixPosition(m)
    }
    const last=sample(),[x,z]=local(p.x,p.z,p.heading,.54,-.172)
    assert.ok(last.distanceTo(new Vector3(x,p.y+1.681,z))<.35)
    site.tick(.046,p)
    assert.ok(sample().distanceTo(last)>.002)
    p.x+=54
    site.tick(.14,p)
    assert.ok(!groups.some(g=>g.visible))
  }
})
