import assert from 'node:assert/strict'
import test from 'node:test'
import {CENTER,insideWorld,edgeRadius,COVER_SIDE,inRing,distSq,segments} from '../src/geo.ts'
import {places} from '../src/hud.ts'
import {data,ground,plan,phys,venues} from './world.mjs'
import {Physics} from '../src/physics.ts'

const distance=([x,z])=>Math.hypot(x-CENTER[0],z-CENTER[1])
test('a walker can use the full 1300 metre disc and the continuous extension around the lake',()=>{
  const clear={adjust:(x,y,z)=>[x,z]}
  const open={parcels:clear,outdoor:clear,coach:clear,furniture:clear,vehicles:clear,walls:clear,blocked:()=>false,wet:()=>false}
  const tiles=new Set(data.tiles)
  assert.equal(ground.cover.length,COVER_SIDE*COVER_SIDE/2)
  assert.equal(ground.width,data.groundSize)
  let max=0,area=0
  for(let i=0;i<1440;i++){
    const a=i*Math.PI/720,c=Math.cos(a),s=Math.sin(a)
    const point=r=>[CENTER[0]+c*r,CENTER[1]+s*r]
    const r=edgeRadius(...point(100))
    area+=Math.PI*r*r/1440
    assert.ok(r>=1300)
    max=Math.max(max,r)
    assert.ok(insideWorld(...point(1299.999)))
    assert.ok(insideWorld(...point(r-.01)))
    assert.ok(!insideWorld(...point(r+.01)))
    for(const d of [999.95,1000.1,1199.99,1299.99,r-.01]){
      const p=point(d)
      assert.ok(tiles.has(p.map(x=>Math.floor(x/256)).join('_')),'Missing land at '+p)
      assert.ok(ground.surface(...p)>0,'Missing footsteps at '+p)
      assert.ok(p.every(x=>Math.abs(x)<2*ground.half-2))
      assert.ok(Number.isFinite(ground.at(...p)))
    }
    const out=Physics.prototype.move.call(open,...point(r-.03),1,c*.17,s*.17)
    assert.ok(Math.abs(distance(out)-r)<1e-7)
    const back=Physics.prototype.move.call(open,...out,1,-c*.17,-s*.17)
    assert.ok(distance(back)<r-.16)
  }
  assert.ok(max>1519.96&&max<=1520.0001)
  assert.ok(area>5.4e6)
})

test('Silver Lake, both plazas and the full Perimeter Institute fit with room to approach',()=>{
  const lake=data.areas.find(a=>a.type==='water'&&inRing(1123,428,a.p))
  assert.ok(lake&&lake.p.length>60)
  const pi=venues.find(v=>v.b.id===240741299)
  assert.ok(pi)
  const check=[...lake.p,...pi.b.p,[1089,389],[1067,358],[1197.92,504.88],[1296.11,482.6]]
  for(const p of check)assert.ok(insideWorld(...p,15),'Too close to the boundary at '+p)
  for(const name of ['Silver Lake','Perimeter Institute']){
    const {x,z}=places.find(p=>p.label===name)
    assert.ok(insideWorld(x,z,6))
    assert.ok(!phys.wet(x,z)&&!phys.blocked(x,plan.floor(x,z)+.15,z),name)
    assert.ok(data.streets.some(s=>['bike','foot','approach'].includes(s.type)&&
      [...segments(s.p)].some(([a,b])=>distSq(x,z,a,b)<(s.w*.5+1)**2)),name+' needs a walking route')
  }
})

test('the outer ring has functioning doorways, including destinations east and west of campus',()=>{
  const outer=venues.filter(l=>l.doors.some(e=>distance([e.x,e.z])>1000))
  assert.ok(outer.length>=12)
  assert.ok(outer.some(v=>v.origin[0]<-500))
  assert.ok(outer.some(v=>v.origin[0]>800))
  for(const v of outer)for(const e of v.doors){
    assert.ok(insideWorld(e.x,e.z,.29),v.b.name)
    const y=v.b.base+(e.rise||0)
    assert.ok(!phys.walls.blocked(e.x,y+.155,e.z,.298,1.566),v.b.name+' door '+[e.x,e.z])
  }
})
