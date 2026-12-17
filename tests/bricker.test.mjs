import test from 'node:test'
import assert from 'node:assert/strict'
import {ground,phys,plan} from './world.mjs'

function roundTrip(a,b,n){
  let peak=0
  for(const [start,end] of [[a,b],[b,a]]){
    let [x,z]=start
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
  const point=(u,v)=>[1247.5+.9*u+.435*v,-258.49-.435*u+.9*v]
  for(const u of [-2.4,0,1.95]){
    for(let i=-33;i<=45;i++)assert.equal(ground.surface(...point(u,i/10)),3)
  }
  // The radial free-roam limit crosses the eastern side of the pad.
  // Check the full paved width above and the usable crossing below.
  for(const u of [-2.35,-1,0,.65]){
    assert.ok(roundTrip(point(u,-4),point(u,4.5),40)<25)
  }
  for(const u of [-3.1,2.4])assert.equal(ground.surface(...point(u,-1.8)),1)
  assert.equal(ground.surface(...point(3.5,3)),3)
  assert.equal(ground.surface(...point(3.9,3)),1)
  assert.equal(ground.surface(...point(0,-4)),5)
  assert.ok(roundTrip(point(-14,0),point(1.4,0),64)<25)
})
