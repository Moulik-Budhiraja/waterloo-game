import test from 'node:test'
import assert from 'node:assert/strict'
import {Mesh,MeshBasicMaterial,PerspectiveCamera,PlaneGeometry,Scene} from 'three'
import {Air} from '../../horizon.ts'
import {Shelter} from '../../shelter.ts'

test('the sunshine map reaches feet without blocking other readings of the screen',async t=>{
  const scene=new Scene(),eye=new PerspectiveCamera(),pane=new Mesh(new PlaneGeometry(4,4))
  scene.add(pane)
  const roof=new Shelter(new Air(),scene,[pane],true)
  const copies=[],gl={PIXEL_PACK_BUFFER:35051,bound:null,bindBuffer(target,b){if(target===this.PIXEL_PACK_BUFFER)this.bound=b}}
  const renderer={
    shadowMap:{enabled:false},getRenderTarget:()=>null,setRenderTarget(){},getContext:()=>gl,
    getClearColor:c=>c,getClearAlpha:()=>1,setClearColor(){},clear(){},render(o,camera){camera.updateMatrixWorld()},
    // Three leaves its own buffer bound until the copy arrives.
    async readRenderTargetPixelsAsync(_,x,y,w,h,data){
      gl.bindBuffer(gl.PIXEL_PACK_BUFFER,{})
      await new Promise(done=>copies.push(()=>{data.fill(copies.length);done()}))
    },
    readRenderTargetPixels(_,x,y,w,h,data){
      assert.equal(gl.bound,null,'A direct read fails while a buffer is bound')
      data.fill(200)
    }
  }
  t.after(()=>{
    pane.geometry.dispose();pane.material.dispose();roof.surface.dispose();roof.target.dispose()
    roof.material.dispose();roof.filter.geometry.dispose();roof.filter.material.dispose()
  })
  roof.update(renderer,eye)
  assert.equal(copies.length,0,'No copy without recorded sun')
  roof.light([0,1,0,1])
  roof.update(renderer,eye)
  roof.update(renderer,eye)
  assert.equal(copies.length,1,'One copy for each change')
  assert.equal(gl.bound,null)
  copies[0]()
  await new Promise(setImmediate)
  assert.equal(roof.sunny.data[2],1)
  // A capture reads at once, and the older copy may not replace it.
  roof.light([0,.8,.6,1])
  roof.update(renderer,eye)
  roof.settle(renderer)
  copies[1]()
  await new Promise(setImmediate)
  assert.equal(roof.sunny.data[2],200)
  roof.light([])
  assert.equal(roof.sunny,null)
})
test('a roof with several materials keeps the height map until something it draws changes',t=>{
  const scene=new Scene(),eye=new PerspectiveCamera(),g=new PlaneGeometry(4,4,2,1)
  const glass=new MeshBasicMaterial(),frame=new MeshBasicMaterial(),hall=new Mesh(g,[glass,frame])
  hall.rotation.x=-Math.PI/2
  g.addGroup(0,6,0);g.addGroup(6,6,1)
  scene.add(hall)
  const roof=new Shelter(new Air(),scene,[hall],true)
  let draws=0
  const renderer={
    shadowMap:{enabled:false},getRenderTarget:()=>null,setRenderTarget(){},
    getClearColor:c=>c,getClearAlpha:()=>1,setClearColor(){},clear(){},
    render(root,camera){root.updateMatrixWorld();camera.updateMatrixWorld();draws++}
  }
  t.after(()=>{
    g.dispose();glass.dispose();frame.dispose();roof.surface.dispose();roof.target.dispose()
    roof.material.dispose();roof.filter.geometry.dispose();roof.filter.material.dispose()
  })
  const check=(expected,name)=>{
    const before=draws
    roof.invalidate(true)
    roof.update(renderer,eye)
    assert.equal(draws-before,expected,name)
  }
  check(2,'first')
  for(let i=0;i<3;i++)check(0,'unchanged')
  glass.visible=false
  check(2,'a pane was hidden')
  check(0,'still hidden')
  g.groups[1].count=3
  check(2,'a shorter frame')
  hall.position.x=1
  check(2,'moved')
  check(0,'at rest')
  // A material which refuses the height pass has an unknown shape.
  frame.allowOverride=false
  for(let i=0;i<2;i++)check(2,'own shader')
  frame.allowOverride=true
  check(2,'known again');check(0,'at rest')
})
