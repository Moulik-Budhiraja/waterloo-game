import test from 'node:test'
import assert from 'node:assert/strict'
import {ground,phys,plan} from './world.mjs'
import {insideWorld} from '../src/geo.ts'
import {landing} from '../src/travel.ts'

const point=(u,v)=>[1247.5+.9*u+.435*v,-258.49-.435*u+.9*v]

function roundTrip(a,b,n){
  let peak=0
  for(const [start,end] of [[a,b],[b,a]]){
    let [x,z]=start
    assert.ok(!phys.wet(x,z)&&!phys.blocked(x,plan.floor(x,z)+.14,z))
    for(let i=1;i<=n;i++){
      const [u,v]=start.map((s,k)=>s+(end[k]-s)*i/n)
      const y=plan.floor(x,z)
      const [p,q]=phys.move(x,z,y,u-x,v-z)
      assert.ok(Math.hypot(p-u,q-v)<.005&&!phys.wet(p,q)&&!phys.blocked(p,y+.14,q),String([u,v]))
      peak=Math.max(peak,Math.abs(plan.floor(p,q)-y))
      x=p;z=q
    }
  }
  return Math.ceil(peak*1000)
}

test('Bricker north walk keeps its 401 samples each way and stays open beyond the endpoint',()=>{
  assert.ok(roundTrip([1152.49,-226.014],[1242.245,-270.105],400)<=13)
  assert.ok(roundTrip([1242.245,-270.105],[1245.61,-271.76],16)<25)
})

test('33 Bricker has a continuous paved apron, a wider pad and grass on both sides',()=>{
  for(const u of [-2.4,0,1.95]){
    for(let i=-33;i<=45;i++)assert.equal(ground.surface(...point(u,i/10)),3)
  }
  for(const u of [-2.35,-1,0,.65]){
    assert.ok(roundTrip(point(u,-4),point(u,4.5),40)<25)
  }
  for(const u of [-3.1,2.4])assert.equal(ground.surface(...point(u,-1.8)),1)
  assert.equal(ground.surface(...point(3.5,3)),3)
  assert.equal(ground.surface(...point(3.9,3)),1)
  assert.equal(ground.surface(...point(0,-4)),5)
  assert.ok(roundTrip(point(-14,0),point(1.4,0),64)<25)
})

test('Bricker north sidewalk continues past the old radial limit in both directions',()=>{
  assert.ok(roundTrip([1242.245,-270.105],[1250.16,-273.99],100)<=25)
})

test('the east side of the Bricker pad can be crossed in both directions',()=>{
  for(const u of [1.95,2]){
    assert.ok(roundTrip(point(u,-4),point(u,4.5),100)<=25)
  }
  assert.ok(roundTrip(point(3.55,.65),point(3.55,4.5),100)<=25)
})

test('map pins reach the walk and pad but stop beyond the Bricker edge',()=>{
  for(const p of [[1250.16,-273.99],point(1.95,4.5),point(3.6,4.5)]){
    assert.ok(insideWorld(...p,.65))
    assert.equal(landing(phys,...p)?.offset,0)
  }
  assert.equal(landing(phys,1253,-275),undefined)
})

test('33 Bricker flares east toward the walk while retaining the narrow asphalt opening',()=>{
  for(const [v,east] of [[-3.3,2.09],[-2.2,2.27],[-1.15,2.45]]){
    assert.equal(ground.surface(...point(east-.08,v)),3,`paving at v=${v}`)
    assert.equal(ground.surface(...point(east+.08,v)),1,`verge at v=${v}`)
  }
  assert.ok(roundTrip(point(2,-3.5),point(2.4,-1),40)<25)
  assert.ok(roundTrip(point(2.4,-1),point(2.4,4.5),70)<25)
})

test('the full Bricker curb strip meets asphalt without grass footfalls',()=>{
  for(let i=-276;i<=206;i++){
    let paved=false
    for(let j=-410;j<=-340;j++){
      const s=ground.surface(...point(i/100,j/100))
      assert.ok(s===3||(!paved&&s===5),`surface ${s} at ${i},${j} cm`)
      paved=s===3
    }
    assert.ok(paved)
  }
})
