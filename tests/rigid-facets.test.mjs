import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import test from 'node:test'
import * as T from 'three'
import {clipSurfaces,sourceVersion} from '../src/things/level-of-detail/clip.ts'
import {rigidFacets} from '../src/things/level-of-detail/facets.ts'
import {glass,leaf} from '../src/things/storefront-kit/index.ts'
import {stress} from '../src/things/storefront-kit/stress.ts'

function renderer(){
  const draws=[]
  let target
  const r={
    getCurrentViewport:v=>v.set(0,0,960,540),
    getRenderTarget:()=>target,setRenderTarget:t=>{target=t},
    info:{autoReset:true,reset(){this.render={calls:0,triangles:0}}},
    renderBufferDirect(c,s,g,m,o){
      const {start,count}=g.drawRange
      const index=g.index,available=index?.count??g.attributes.position.count
      const n=Math.min(count,available-start)
      const instances=o.isInstancedMesh?o.count:1
      this.info.render.calls++
      this.info.render.triangles+=instances*n/3
      draws.push({instances,indices:index&&Array.from(index.array.subarray(start,start+n)),n})
      if(this.fail)throw Error('draw failed')
    },
    render(scene,camera){
      camera.updateMatrixWorld();scene.updateMatrixWorld()
      scene.traverseVisible(o=>{
        if(!o.isMesh)return
        const g=o.geometry,source=g.index?.array,range={...g.drawRange}
        this.renderBufferDirect(camera,scene,g,scene.overrideMaterial??o.material,o,null)
        assert.equal(g.index?.array,source)
        assert.deepEqual(g.drawRange,range)
      })
    }
  }
  clipSurfaces(r)
  r.info.reset()
  return {r,draws}
}

test('the original two storefront scenes keep all 160 placements, both passes and every pane',async()=>{
  const {r,draws}=renderer(),pane=glass().material,original=globalThis.fetch
  try{
    globalThis.fetch=async path=>new Response(readFileSync('public'+path))
    const result=await stress(r,pane,new AbortController().signal)
    assert.deepEqual(result.ids,['source','destination'].flatMap(side=>
      Array.from({length:80},(_,i)=>side+'/'+(i<4?'near':i<16?'middle':'far')+'/'+i)))
    assert.deepEqual(result.batches.map(b=>[b.side,b.pass,b.calls]),
      [['source','colour',6],['source','depth',3],['destination','colour',6],['destination','depth',3]])
    assert.ok(draws.every(d=>d.instances===80&&d.n>0))
    assert.deepEqual(draws.slice(0,9),draws.slice(9))
    for(let j=0;j<3;j++){
      assert.equal(draws[j*2+1].n/3,[34,4,4][j])
      assert.deepEqual(draws[j*2].indices,draws[6+j].indices)
    }
    assert.ok(result.batches.reduce((n,b)=>n+b.triangles,0)<=352000)
  }finally{globalThis.fetch=original;pane.dispose()}
})

function fixture(){
  const {r,draws}=renderer(),scene=new T.Scene(),material=new T.MeshStandardMaterial()
  const camera=new T.OrthographicCamera(-5,5,3,-3,.1,100)
  camera.position.z=10
  const p=new T.Float32BufferAttribute([
    -2,-2,0,2,-2,0,2,2,0, -2,-2,0,2,2,0,-2,2,0, // complete opaque panel
    0,0,-1,1,0,-1,0,1,-1, // behind
    1,0,-1,1.9999,0,-1,1,1,-1, // touches the panel edge after rounding
    0,0,1,.5,.50001,1,1,1,1, // uncertain winding
    0,0,1,0,1,1,1,0,1, // back face
    0,0,1,0,1,1,0,1,2 // edge on
  ],3)
  const g=new T.BufferGeometry().setAttribute('position',p)
  const mesh=new T.Mesh(g,material)
  rigidFacets(mesh)
  const full=Array.from(g.index.array),kept=[...full.slice(0,6),...full.slice(9,15)]
  function draw(obj=mesh,eye=camera,pass=material){
    eye.updateMatrixWorld();obj.updateMatrixWorld()
    const source=g.index.array
    try{
      r.renderBufferDirect(eye,scene,g,pass,obj,null)
      return draws.at(-1).indices
    }finally{assert.equal(g.index.array,source);assert.deepEqual(g.drawRange,{start:0,count:Infinity})}
  }
  return {r,camera,material,draw,g,mesh,p,full,kept}
}

test('source edits, gaps and unsupported passes restore visible faces and the CPU index',()=>{
  const {r,draw,material,mesh,g,p,full,kept}=fixture()
  const initial=sourceVersion(g.index)
  assert.deepEqual(draw(),kept)
  const version=g.index.version
  assert.deepEqual(draw(),kept)
  assert.equal(g.index.version,version)
  p.setX(3,-1.95);p.needsUpdate=true
  assert.deepEqual(draw(),full.slice(0,15))
  p.setX(3,-2);p.needsUpdate=true
  assert.deepEqual(draw(),kept)
  material.side=T.DoubleSide
  assert.deepEqual(draw(),full)
  material.side=T.FrontSide
  mesh.scale.x=-1
  assert.deepEqual(draw(),full)
  mesh.scale.x=1
  const shadow=new T.MeshDepthMaterial({side:T.BackSide})
  assert.deepEqual(draw(mesh,undefined,shadow),full)
  r.fail=true
  assert.throws(()=>draw(),/draw failed/)
  r.fail=false
  assert.deepEqual(draw(),kept)
  assert.deepEqual(Array.from(g.index.array),full)
  assert.equal(sourceVersion(g.index),initial)
  g.index.array.set([0,2,1])
  g.index.needsUpdate=true
  const edit=sourceVersion(g.index)
  assert.notEqual(edit,initial)
  draw()
  assert.equal(sourceVersion(g.index),edit)
  material.side=T.DoubleSide
  assert.deepEqual(draw(),Array.from(g.index.array))
  assert.equal(sourceVersion(g.index),edit)
})

test('only translated copies with parallel rays and an intact near plane share a selection',()=>{
  const {g,draw,material,full,kept}=fixture()
  const batch=new T.InstancedMesh(g,material,2)
  batch.setMatrixAt(1,new T.Matrix4().makeTranslation(1,2,0))
  assert.deepEqual(draw(batch),kept)
  batch.setMatrixAt(1,new T.Matrix4().makeRotationY(.01))
  assert.deepEqual(draw(batch),full)
  batch.setMatrixAt(1,new T.Matrix4().makeTranslation(0,0,9.95))
  assert.deepEqual(draw(batch),full)
  batch.setMatrixAt(1,new T.Matrix4())
  const eye=new T.PerspectiveCamera()
  eye.position.z=10
  assert.deepEqual(draw(batch,eye),full)
  assert.deepEqual(draw(batch),kept)
})

test('the two working storefront leaves use the same selector in the player camera',()=>{
  const {r,draws}=renderer(),scene=new T.Scene(),eye=new T.PerspectiveCamera(56,16/9,.052,1250)
  const walls=new T.MeshLambertMaterial(),pane=glass().material
  for(const notice of [undefined,()=>{}]){
    const door=leaf(walls,pane,notice),metal=door.children[0].children[0],g=metal.geometry
    const full=Array.from(g.index.array)
    scene.add(door)
    for(const x of [-4,4]){
      eye.position.set(x,1.4,5);eye.lookAt(2.5,1.4,0)
      door.rotation.y=x/10
      draws.length=0
      r.render(scene,eye)
      assert.ok(draws[0].n>0&&draws[0].n<full.length)
      assert.deepEqual(Array.from(g.index.array),full)
    }
    scene.remove(door)
  }
})
