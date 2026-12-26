import test from 'node:test'
import assert from 'node:assert/strict'
import {ShaderLib} from 'three'
import {data} from './world.mjs'
import {specimen,Woods} from '../src/trees.ts'
import {Graphics} from '../src/graphics.ts'
import {BARK} from '../src/mesh.ts'
import {canopy,spread} from '../src/canopy.ts'
import {Grid,segments,bounds,distSq,inRing,local} from '../src/geo.ts'

test('the wood program draws only bark at every detail level and keeps weather and both finish paths',()=>{
  for(const kind of [0,1,2])for(const variant of [0,1])for(const tier of [0,1,2])for(const hazel of [false,true]){
    const {wood}=specimen(kind,variant,tier,hazel)
    const surfaces=wood.getAttribute('surface')
    assert.ok(surfaces.count>0)
    for(let i=0;i<surfaces.count;i++)assert.equal(surfaces.getX(i),BARK)
  }
  const gfx=new Graphics()
  gfx.textures.canopy=null
  const woods=new Woods({data:{trees:[[-705,-654,10,0]]},nearEntrance:()=>false,terrain:{at:()=>16}},gfx)
  const bark=woods.group.children.find(o=>o.geometry?.hasAttribute('bough')).material
  const wall=gfx.material()
  const shade=m=>{
    const shader={...ShaderLib.lambert,uniforms:{}}
    m.onBeforeCompile(shader,{})
    return shader.fragmentShader
  }
  for(const active of [false,true]){
    gfx.finishes.update(active?{pack:{arrays:[null,null]}}:undefined)
    assert.notEqual(bark.customProgramCacheKey(),wall.customProgramCacheKey())
    const tree=shade(bark),building=shade(wall)
    assert.ok(building.includes('if(m==1.)'))
    assert.ok(!tree.includes('if(m==1.)'))
    assert.ok(tree.includes('iceTexel=barkAt('))
    assert.ok(tree.includes('skyExposure(vPoint)'))
    for(const program of [tree,building]){
      assert.equal(program.includes('diffuseColor.rgb*=barkAt('),!active)
      assert.equal(program.includes('city=citySample('),active)
    }
  }
})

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

test('Every interior trunk edge joins two faces, including across the bark texture wrap',()=>{
  for(const kind of [0,1,2])for(const variant of [0,1])for(const lod of [0,1,2]){
    const {wood,stemCount}=specimen(kind,variant,lod)
    const p=wood.attributes.position,idx=wood.index
    // The texture wrap duplicates positions with different UVs.
    const points=Array.from({length:stemCount},(_,i)=>[p.getX(i),p.getY(i),p.getZ(i)])
    const heights=points.map(v=>v[1]),bottom=Math.min(...heights),top=Math.max(...heights)
    const edges=new Map()
    for(let i=0;i<idx.count;i++){
      const a=idx.getX(i),b=idx.getX(i%3===2?i-2:i+1)
      if(a>=stemCount||b>=stemCount)continue
      if(heights[a]===heights[b]&&(heights[a]===bottom||heights[a]===top))continue
      const key=[points[a].join(','),points[b].join(',')].sort().join('|')
      edges.set(key,(edges.get(key)??0)+1)
    }
    assert.ok(edges.size>0)
    for(const [edge,count] of edges)assert.equal(count,2,'Trunk '+[kind,variant,lod]+' at '+edge)
  }
})
