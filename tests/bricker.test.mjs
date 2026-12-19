import {clayfield,clayfieldCurbs} from '../src/clayfield.ts'
import test from 'node:test'
import assert from 'node:assert/strict'
import {Graphics} from '../src/graphics.ts'
import {brickerEntrance,brickerPanels} from '../src/bricker.ts'
import {curb} from '../src/streets.ts'
import {data,ground,phys,plan} from './world.mjs'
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

test('33 Bricker gutter joins the Clayfield curb and slopes down on both sides of the opening',()=>{
  const cuts=data.streetPlan.curbs.map(brickerEntrance).filter(Boolean)
  assert.equal(cuts.length,1)
  const {before,flush,after}=cuts[0]
  assert.deepEqual(before.at(-1),flush[0])
  assert.deepEqual(after[0],flush[1])
  const heights=[]
  const site={plan,add(x,z,draw){
    draw({quad(...args){
      for(const [x,y,z] of args.slice(0,4)){
        const u=(.9*(x-1247.5)-.435*(z+258.49))/(.9**2+.435**2)
        heights.push([u,y-ground.at(x,z)])
      }
    }})
  }}
  curb(site,before)
  curb(site,flush,0)
  curb(site,after)
  const peak=(u,r=.03)=>Math.max(...heights.filter(([s])=>Math.abs(s-u)<r).map(([,h])=>h))
  for(const [edge,dir] of [[-2.77,-1],[2.07,1]]){
    assert.ok(peak(edge)<.015&&peak(edge)>.005)
    assert.ok(Math.abs(peak(edge+dir*.56)-.078)<.002)
    assert.ok(peak(edge+dir*1.12)>.14)
  }
  assert.ok(peak(-.35,2.4)<.015)
  assert.ok(roundTrip(point(-6,0),point(5,0),100)<25)
})

test('the Bricker sidewalk uses full concrete panels even at the centre of the drive',()=>{
  const material=Graphics.prototype.material.call({textures:{},air:{uniforms:{}}},{})
  const shader={uniforms:{},vertexShader:'',fragmentShader:'#include <color_fragment>'}
  material.onBeforeCompile(shader)
  assert.ok(shader.fragmentShader.includes(brickerPanels))
  assert.ok(brickerPanels.includes('concreteSlabs(uv+vec2(.65,.9),1.8)'))
  assert.ok(brickerPanels.includes('max(driveway,frontage*crossing)'))
  assert.ok(brickerPanels.includes('mix(apron,panels,crossing)'))
})

test('both Clayfield crossings stay paved and walkable in either direction',()=>{
  for(const [i,[a,b]] of [
    [[1212.72,-240.05],[1222.7,-245.89]],
    [[1256.91,-166.58],[1270.48,-172]]
  ].entries()){
    const length=Math.hypot(b[0]-a[0],b[1]-a[1])
    for(const offset of [-.74,0,.74]){
      const path=[a,b].map(([x,z])=>[x+offset*.525,z+offset*.8512])
      for(let j=0;j<=1500;j++){
        const p=path[0].map((v,k)=>v+(path[1][k]-v)*j/1500)
        const surface=ground.surface(...p)
        assert.ok([3,5].includes(surface),String([p,surface]))
        if(j===0||j===1500)assert.equal(surface,3)
        if(j===750)assert.equal(surface,5)
      }
      assert.ok(roundTrip(...path,Math.ceil(length*12))<=25)
    }
    const {bars}=clayfield[i]
    assert.equal(bars.length,2)
    for(const bar of bars){
      assert.equal(bar.kind,'white')
      for(const p of bar.p)assert.equal(ground.surface(...p),5)
    }
  }
})

test('Clayfield gutters connect four flush landings between the white borders',()=>{
  const cuts=data.streetPlan.curbs.map(clayfieldCurbs).filter(Boolean)
  assert.equal(cuts.length,2)
  for(const {before,first,middle,last,after} of cuts){
    assert.deepEqual(before.at(-1),first[0])
    assert.deepEqual(first[1],middle[0])
    assert.deepEqual(middle.at(-1),last[0])
    assert.deepEqual(last[1],after[0])
    for(const drop of [first,last]){
      const length=Math.hypot(...drop[0].map((v,k)=>v-drop[1][k]))
      assert.ok(length>2.35&&length<2.37)
      const heights=[]
      curb({plan,add(x,z,draw){
        draw({quad(...args){
          for(const [x,y,z] of args.slice(0,4))heights.push(y-ground.at(x,z))
        }})
      }},drop,0)
      assert.ok(heights.length&&Math.max(...heights)<.012)
    }
  }
})

test('the rounded east return at Ezra meets the continuing sidewalk without a grass notch',()=>{
  for(let i=1420;i<=1650;i+=2)for(let j=0;j<=100;j+=2){
    assert.equal(ground.surface(...clayfield[1].point(i/100,j/100)),3)
  }
})
