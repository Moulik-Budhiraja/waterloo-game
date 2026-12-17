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
