import test from 'node:test'
import assert from 'node:assert/strict'
import {ground,phys,plan} from './world.mjs'
import {lawnAt} from '../src/grass.ts'
import {floorType} from '../src/sound.ts'

function walkBothWays(a,b,steps,limit){
  for(const [start,end] of [[a,b],[b,a]]){
    let [x,z]=start
    assert.equal(ground.surface(x,z),3)
    for(let i=1;i<=steps;i++){
      const [u,v]=start.map((s,k)=>s+(end[k]-s)*i/steps)
      const y=plan.floor(x,z)
      const [p,q]=phys.move(x,z,y,u-x,v-z)
      assert.ok(Math.hypot(p-u,q-v)<.005&&!phys.wet(p,q)&&!phys.blocked(p,y+.14,q),String([u,v]))
      assert.ok(Math.abs(plan.floor(p,q)-y)<=limit+.000001)
      assert.equal(ground.surface(p,q),3)
      x=p;z=q
    }
  }
}

test('Lazaridis Lot 32 stays open through the turn and all three approaches',()=>{
  walkBothWays([993.528,-602.829],[1035.423,-624.678],189,.04)
  const turn=[1035.6,-624.77]
  walkBothWays(turn,[988.43,-600.17],220,.04)
  walkBothWays(turn,[1003,-687.69],285,.03)
  walkBothWays(turn,[1049.83,-599.74],116,.01)
  walkBothWays([1029,-619.6],[1037,-623.7],42,.01)
})

test('the widened landing has concrete underfoot and retains the Lot 32 grass strip',()=>{
  const section=v=>[1035.6-.88666*5+.46242*v,-624.77+.46242*5+.88666*v]
  for(let i=-3;i<=30;i++){
    const p=section(i/10)
    assert.equal(floorType(ground,...p),'paving')
    assert.equal(lawnAt(phys,...p),false)
  }
  for(const v of [-.55,3.25])assert.equal(floorType(ground,...section(v)),'grass')
})

test('Lot 32 north arm follows the spring 2026 verge through the flare',()=>{
  // Local metres east of the centreline and north of the turn.
  const point=(u,n)=>[1035.6+.88666*u-.46242*n,-624.77-.46242*u-.88666*n]
  const samples=[]
  for(const [n,edge,outer] of [[5,.8,1.21],[4,1.1,1.41],[3,1.37,1.61]]){
    for(const u of [outer-.2,outer-.1,outer])samples.push(floorType(ground,...point(u,n)))
    assert.equal(ground.surface(...point(edge-.05,n)),3)
  }
  assert.deepEqual(samples,Array(9).fill('grass'))
  // Sample the whole shoulder, including old half-metre paving cells.
  for(const [n,edge] of [[5,.8],[4,1.1],[3,1.37],[5.5,.68]]){
    for(let u=edge+.05;u<=2;u+=.025)assert.equal(ground.surface(...point(u,n)),1)
  }
  walkBothWays(point(.3,7),point(.3,1),30,.04)
})

test('Lot 32 keeps the north shoulder on the aerial edge and the tree in the planting strip',()=>{
  const point=(u,n)=>[1035.6+.88666*u-.46242*n,-624.77-.46242*u-.88666*n]
  for(const [n,edge] of [[7.5,.4],[8,.24],[8.5,.12],[9,.1],[9.5,0]]){
    assert.equal(floorType(ground,...point(edge-.1,n)),'paving')
    for(let u=edge+.1;u<1.6;u+=.025)assert.equal(floorType(ground,...point(u,n)),'grass')
  }
  walkBothWays(point(-.8,5),point(-.8,16),55,.03)
  const trees=plan.data.trees
  assert.ok(!trees.some(([x,z])=>x===1026&&z===-632))
  const tree=trees.find(([x,z])=>Math.hypot(x-1029.4,z+625)<.3)
  assert.ok(tree)
  // A parked car also blocks the old location. Check the trunk separately.
  const trunkAt=(x,z)=>phys.outdoor.grid.at(x,z)?.some(({a,b})=>
    a[0]===x&&a[1]===z&&b[0]===x&&b[1]===z)
  assert.ok(trunkAt(tree[0],tree[1]))
  assert.ok(!trunkAt(1026,-632))
  for(const dx of [-.2,0,.2])for(const dz of [-.2,0,.2])
    assert.equal(ground.surface(tree[0]+dx,tree[1]+dz),1)
})

test('the short Lazaridis spur ends on reachable concrete clear of the wall',()=>{
  const spur=plan.data.streets.find(s=>s.type==='foot'&&s.p[1]?.[0]===1049.83&&s.p[1][1]===-599.74)
  const [end,start]=spur.p
  assert.ok(Math.hypot(end[0]-1046.47,end[1]+597.47)<1)
  walkBothWays(start,end,40,.01)
})
