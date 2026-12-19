import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {Vector3} from 'three'
import {random} from '../../../src/geo.ts'
import {sampleTree} from '../../../src/things/tree-norway-maple/profile.ts'

for(const [d,height,width,fork,count] of [[3,3,1.2,1.45,4],[14,6,4,2.1,6],[41,13,11,2.7,8],[61,16,14,3,10],[90,20,18,3.2,12]]){
  test('Unpruned Blender profile at '+d+' cm',async()=>{
    const profile=sampleTree(d)
    assert.deepEqual([profile.height,profile.width,profile.fork,profile.limbs],[height,width,fork,count])
    const bytes=readFileSync('public/assets/things/tree-norway-maple/broad-'+d+'.glb')
    const {scene}=await new GLTFLoader().parseAsync(Uint8Array.from(bytes).buffer,'')
    const points=m=>{
      const pos=m.geometry.attributes.position
      return Array.from({length:pos.count},(_,i)=>new Vector3().fromBufferAttribute(pos,i))
    }
    const close=(actual,expected)=>assert.ok(Math.abs(actual-expected)<.01,actual+' vs '+expected)
    const stem=scene.getObjectByName('Stem')
    close(stem.material.roughness,.83)
    assert.ok(stem.material.color.r<.21&&stem.material.color.r>stem.material.color.b)
    const trunk=points(stem)
    const ring=trunk.filter(v=>Math.abs(v.y-1.30)<.0001)
    close(Math.max(...ring.map(v=>v.x))-Math.min(...ring.map(v=>v.x)),d/100)
    close(Math.max(...trunk.map(v=>v.y)),height)
    close(Math.min(...trunk.map(v=>v.y)),-.1)
    const limbs=scene.children.filter(m=>m.name.startsWith('Limb'))
    assert.equal(limbs.length,count)
    const first=points(scene.getObjectByName('Limb01')).filter(v=>Math.hypot(v.x,v.z)<d/200)
    // Caps duplicate the side vertices with flat normals.
    const ringPoints=[...new Map(first.map(v=>[v.toArray().join(','),v])).values()]
    assert.equal(ringPoints.length,9)
    close(ringPoints.reduce((sum,v)=>sum+v.y,0)/ringPoints.length,fork)
    const twigs=scene.children.filter(m=>m.name.startsWith('Twigs')).flatMap(points)
    const angle=random(24)()*Math.PI*2
    const along=v=>v.x*Math.cos(angle)+v.z*Math.sin(angle)
    const span=twigs.map(along)
    close(Math.max(...span)-Math.min(...span),width)
    for(const sign of [1,-1]){
      const tip=twigs.reduce((a,b)=>sign*along(a)>sign*along(b)?a:b)
      close(sign*along(tip),width/2)
      close(tip.y,fork+.52*(height-fork))
    }
    const solids=scene.children.filter(m=>m.name==='Collision')
    assert.equal(solids.length,1)
    close(Math.max(...points(solids[0]).map(v=>v.x)),Math.max(.085,d/200))
    assert.equal(profile.stem.slender,d<=14)
    assert.ok(scene.children.reduce((n,m)=>n+m.geometry.index.count/3,0)<6400)
  })
}

test('Broad curve interpolates between sizes and keeps oversized stems',()=>{
  const mid=sampleTree(27.5)
  assert.deepEqual([mid.height,mid.width,mid.limbs],[9.5,7.5,7])
  assert.equal(sampleTree(1).dbh,3)
  assert.equal(sampleTree(120).width,18)
  assert.equal(sampleTree(120).stem.radius,.6)
  assert.equal(sampleTree(121).review,true)
  for(const d of [0,NaN,121])assert.equal(sampleTree(d).dbh,38)
})
