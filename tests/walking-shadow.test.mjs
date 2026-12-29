import test from 'node:test'
import assert from 'node:assert/strict'
import {DirectionalLight,Group,PerspectiveCamera,Vector3} from 'three'
import {walkingShadow} from '../src/walking-shadow.ts'
import {covers} from '../src/things/sun-glare-and-god-rays/casters.ts'

test('one phone map keeps every walking texel and covers the chase camera’s solar column',()=>{
  const sun=new DirectionalLight(),parent=new Group(),camera=new PerspectiveCamera()
  parent.add(camera)
  const {centreShadow}=walkingShadow(sun,true)
  const {camera:light,mapSize}=sun.shadow,pitch=56/1536
  assert(mapSize.x*mapSize.y<=1536**2+1016**2)
  assert.equal(mapSize.x,mapSize.y)
  assert(Math.abs(sun.shadow.normalBias-3.7*pitch/2)<1e-12)
  const target=sun.target.position.set(1159.3,3.1,-992.9)
  parent.position.copy(target)
  parent.rotation.y=.37
  sun.target.updateMatrixWorld()
  for(const y of [-1,-.9,-.3,.001,.5,.98,1]){
    const dir=new Vector3(.8*Math.sqrt(1-y*y),y,.6*Math.sqrt(1-y*y))
    sun.position.copy(target).addScaledVector(dir,116)
    light.up.set(0,Math.abs(y)===1?0:1,Math.abs(y)===1?1:0)
    sun.updateMatrixWorld()
    for(const distance of [0,2,4.85,5.5,90])for(let i=0;i<17;i++){
      camera.position.set(Math.cos(i),Math.sin(i*3),Math.sin(i)).setLength(distance)
      centreShadow(camera)
      sun.shadow.updateMatrices(sun)
      const eye=camera.getWorldPosition(new Vector3())
      for(const edge of [light.right,light.top,-light.bottom,-light.left]){
        assert(edge>=28-1e-10)
        assert(Math.abs(edge/pitch-Math.round(edge/pitch))<1e-8)
      }
      assert(Math.abs((light.right-light.left)/mapSize.x-pitch)<1e-12)
      assert(Math.abs((light.top-light.bottom)/mapSize.y-pitch)<1e-12)
      if(distance<=5.5)assert(covers(light,eye,dir))
      if(distance===90)assert(!covers(light,eye,dir))
    }
  }
})

test('disabled shadows and desktop views leave the projection alone',()=>{
  for(const mobile of [true,false]){
    const sun=new DirectionalLight(),camera=new PerspectiveCamera()
    const {extent,centreShadow}=walkingShadow(sun,mobile)
    if(mobile)sun.shadow.autoUpdate=false
    else{
      assert.equal(extent,42)
      assert.equal(sun.shadow.mapSize.x,3072)
    }
    const previous=sun.shadow.camera.projectionMatrix.clone()
    camera.position.set(3,1,-3)
    centreShadow(camera)
    assert(sun.shadow.camera.projectionMatrix.equals(previous))
  }
})
