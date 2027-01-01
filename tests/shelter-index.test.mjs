import test from 'node:test'
import assert from 'node:assert/strict'
import {BufferGeometry,Mesh,PerspectiveCamera,PlaneGeometry,Scene,Uint8BufferAttribute,Uint16BufferAttribute,
  Uint32BufferAttribute} from 'three'
import {Air} from '../src/horizon.ts'
import {Shelter} from '../src/shelter.ts'
import {packing} from '../src/things/storefront-kit/detail.ts'

test('rain keeps the height map through lossless pane repacking and follows geometry edits',t=>{
  const scene=new Scene(),eye=new PerspectiveCamera(),pane=new Mesh(new PlaneGeometry(4,4))
  pane.rotation.x=-Math.PI/2
  scene.add(pane)
  const roof=new Shelter(new Air(),scene,[pane],true)
  const g=pane.geometry,pack=packing(g)
  let draws=0
  const renderer={
    shadowMap:{enabled:false},getRenderTarget:()=>null,setRenderTarget(){},
    getClearColor:c=>c,getClearAlpha:()=>1,setClearColor(){},clear(){},
    render(root,camera){root.updateMatrixWorld();camera.updateMatrixWorld();draws++}
  }
  t.after(()=>{
    g.dispose();pane.material.dispose();roof.surface.dispose();roof.target.dispose()
    roof.material.dispose();roof.filter.geometry.dispose();roof.filter.material.dispose()
  })
  function check(expected){
    const before=draws
    roof.invalidate(true)
    roof.update(renderer,eye)
    assert.equal(draws-before,expected)
  }
  check(2)
  // Lawn blades have no positions and are never culled. They come, grow
  // and go without a new height map, and hide no change in a real roof.
  const blades=new Mesh(new BufferGeometry())
  blades.frustumCulled=false
  blades.geometry.setIndex([0,1,2])
  pane.add(blades)
  check(0)
  pane.position.y++
  check(2)
  check(0)
  // A material that refuses the height pass may still draw something there.
  blades.material.allowOverride=false
  check(2)
  check(2)
  pane.remove(blades)
  blades.geometry.dispose();blades.material.dispose()
  check(2)
  check(0)
  for(const level of [1,0,1,0]){
    pack.apply(level)
    check(0)
  }
  g.index.needsUpdate=true
  check(2)
  pack.apply(1)
  check(0)
  g.index.setX(0,2);g.index.needsUpdate=true
  pack.apply(0)
  check(2)
  const indices=Array.from(g.index.array)
  g.setIndex(new Uint8BufferAttribute(indices.toReversed(),1))
  check(2)
  g.setIndex(new Uint32BufferAttribute(g.index.array,1))
  check(0)
  pane.position.y++
  check(2)
  g.setDrawRange(0,3)
  check(2)
  // Vertex 255 becomes a primitive restart when stored in a byte.
  g.setIndex(new Uint16BufferAttribute([0,1,255],1))
  check(2)
  g.setIndex(new Uint8BufferAttribute([0,1,255],1))
  check(2)
})
