import test from 'node:test'
import assert from 'node:assert/strict'
import {BufferGeometry,Float32BufferAttribute,Mesh,MeshBasicMaterial,PlaneGeometry} from 'three'
import {geometry,roofs} from '../src/things/environment-state/geometry.ts'

test('a narrow roof keeps an opaque corner when the projected products nearly cancel',()=>{
  // The two products are around 854032. Their difference exceeds the
  // projected area by over 1%, but the original edge weights are 1 and 0.
  const x=924.1384879624367,z=924.1386710679053
  const g=new BufferGeometry()
  const position=new Float32BufferAttribute([
    0,3,0,924.1384887695312,3,924.138671875,924.1385498046875,3,924.1387329101562
  ],3)
  g.setAttribute('position',position)
  g.setIndex([0,1,2])
  const roof=new Mesh(g,new MeshBasicMaterial())
  const glass=new Mesh(new PlaneGeometry(2,2).rotateX(-Math.PI/2).translate(x,4,z),new MeshBasicMaterial({transparent:true}))
  const scene=roofs(new Set([roof,glass]))
  scene.sync()
  const read=()=>scene.sample({x,y:0,z})
  assert.deepEqual(read(),{exposure:'covered',clearSky:false})
  position.setX(1,921);position.setX(2,922)
  assert.deepEqual(read(),{exposure:'covered',clearSky:true})
  position.setX(1,924.1384887695312);position.setX(2,924.1385498046875)
  assert.deepEqual(read(),{exposure:'covered',clearSky:false})
  scene.stop()
})

test('weather checks live room layers in order, including room keys outside their footprint',()=>{
  const calls=[]
  const room=(id,y,level)=>({
    l:{b:{id}},level,y,h:3,
    toRoom(p){calls.push(['local',id,...p]);return [p[0]+1,p[1]-1]},
    inside(x,z){calls.push(['inside',id,x,z]);return false}
  })
  const a=room(4,0,0),b=room(6,0,1),upper=room(6,3,2)
  const live=new Map([[4,a],[6,b]])
  b.layers=[upper,b]
  const ctx={rooms:{live},gfx:{lights:{maps:new Map()},air:{illumination:()=>.25,twilight:{value:.5}}},
    ground:{known:()=>true,at:()=>0}}
  const world={groups:new Set(),terrain:{tiles:new Set(['-1_0'])}}
  const sensor=geometry(ctx,world)
  sensor.version()
  const query=(surface,y=0)=>sensor.site({x:-.25,y,z:2,surface})
  const image=Object.getOwnPropertyDescriptor(globalThis,'HTMLImageElement')
  try{
    if(!image)globalThis.HTMLImageElement=class {}
    assert.deepEqual(query('ground/-1/4'),{exposure:'open',clearSky:true,surface:'ground/-1/4',light:.125})
    assert.deepEqual(calls,[['local',4,-.25,2],['inside',4,.75,1],['local',6,-.25,2],['inside',6,.75,1]])
    assert.equal(query().exposure,'open')
    assert.equal(query('room/6/1/-1/40').exposure,'open')
    assert.deepEqual(query('room/6/1/-1/4'),{exposure:'inside',surface:'room/6/1/-1/4',light:0})
    assert.equal(query('room/6/1/-1/4',3).exposure,'open')
    assert.equal(query('room/6/2/-1/4',3).exposure,'inside')
    a.inside=()=>{b.layers=[];return false}
    assert.equal(query('room/6/1/-1/4').exposure,'open')
    delete b.layers
    a.inside=()=>false
    assert.equal(query('room/6/1/-1/4').exposure,'inside')
    Object.defineProperty(a.l.b,'id',{get(){
      b.inside=()=>true
      return 4
    }})
    assert.equal(query('ground/-1/4').surface,'room/6/1/-1/4')
    a.inside=()=>true
    assert.equal(query('room/6/1/-1/4').surface,'room/4/0/-1/4')
    live.clear()
    assert.equal(query('room/4/0/-1/4').exposure,'open')
    world.terrain.tiles.clear()
    assert.deepEqual(query('ground/-1/4'),{exposure:'unknown'})
  }finally{
    sensor.stop()
    if(!image)delete globalThis.HTMLImageElement
  }
})
