import test from 'node:test'
import assert from 'node:assert/strict'
import {data} from './world.mjs'
import {specimen} from '../src/trees.ts'
import {canopy,spread} from '../src/canopy.ts'
import {Grid,segments,bounds,distSq,inRing,local} from '../src/geo.ts'

test('The wind-swept canopy encloses every branch and leaf at all three detail levels',()=>{
  for(const k of [0,1,2])for(const variant of [0,1])for(const lod of [0,1,2]){
    const mesh=specimen(k,variant,lod)
    for(const shape of [mesh.wood,mesh.leaf]){
      const p=shape.getAttribute('position')
      for(let j=0;j<p.count;j++){
        const r=Math.hypot(Math.abs(p.getX(j))+.108,Math.abs(p.getZ(j))+.039)
        assert.ok(r<spread(k),'Increase pruning radius for type '+k)
      }
    }
  }
})

test('Tree crowns stay out of buildings across the district',t=>{
  const blocks=new Grid(36)
  for(const b of data.blocks)blocks.addBox(b,bounds(b.p),21)
  let shaped=0
  for(const tree of data.trees){
    const [x,z,h,type]=tree
    const {sx,sz,angle=0}=canopy(tree)
    assert.ok(h>.1&&sx>0&&sz>0)
    if(tree.length>4)shaped++
    const transform=([u,v])=>{
      const [a,b]=local(0,0,-angle,u-x,v-z)
      return [a/(sx*spread(type)),b/(sz*spread(type))]
    }
    // Transform each outline into unit-circle space. This checks the
    // swept hull directly, independently of the map builder's fit.
    for(const b of blocks.at(x,z)||[]){
      const polys=[b.p,...b.holes||[]]
      assert.ok(!inRing(x,z,b.p)||b.holes?.some(h=>inRing(x,z,h)),b.name+' contains a trunk')
      for(const poly of polys)for(const [a,c] of segments(poly,true)){
        if(distSq(x,z,a,c)>Math.max(sx,sz)**2*spread(type)**2)continue
        const d=distSq(0,0,transform(a),transform(c))
        assert.ok(d>.9999,(b.name||b.ref||b.id)+' intersects a canopy at '+[x,z])
      }
    }
  }
  t.diagnostic(data.trees.length+' trees checked, '+shaped+' crowns shaped at walls')
})
