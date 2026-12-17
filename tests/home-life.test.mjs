import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import * as T from 'three'
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js'
import {where,phys,interior,navigation} from './world.mjs'
import {HomeLife,partyNight} from '../src/home-life.ts'

const clock=(day,minute)=>({year:2026,month:12,day,dayOfWeek:new Date(Date.UTC(2026,11,day)).getUTCDay(),minute})
test('a party belongs to its start date through midnight',()=>{
  for(const [day,m,expected] of [[17,1350,false],[18,1350,false],[19,1259,false],[19,1260,true],[20,74,true],[20,75,false],[20,1300,false],[25,1350,true]])
    assert.equal(partyNight(clock(day,m)),expected)
})

test('residence activities use navigable floor space and stop outside the residence',async t=>{
  const loader=new GLTFLoader()
  const asset=async name=>{
    const bytes=readFileSync(new URL('../public/assets/'+name+'.glb',import.meta.url))
    return loader.parseAsync(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.length),'')
  }
  const models=await Promise.all(['pedestrian','reader','scholar','varsity','runner','server'].map(asset))
  const dishes=await asset('sink')
  t.mock.method(GLTFLoader.prototype,'loadAsync',async url=>{
    assert.equal(url,'/assets/sink.glb')
    return dishes
  })
  const old=globalThis.document
  t.after(()=>{globalThis.document=old})
  globalThis.document={createElement:()=>({getContext:()=>({createRadialGradient:()=>({addColorStop(){}}),fillRect(){}})})}
  const room=interior(where('RSH'),1),rooms={active:room},scene=new T.Scene()
  const nav=navigation(room,.1)
  const life=new HomeLife(scene,phys,models.map(m=>m.scene),rooms)
  const p={x:-391.6,z:72.27,elapsed:0}
  life.update(p,clock(17,1140))
  await Promise.resolve()
  const tick=m=>{
    p.elapsed+=.31
    life.update(p,clock(19,m))
    scene.updateMatrixWorld()
    return life.people.filter(a=>a.group.visible)
  }
  const check=a=>{
    const {x,z}=a.group.getWorldPosition(new T.Vector3())
    assert.equal(nav.component(room.toRoom([x,z])),nav.main)
  }
  const [washer]=tick(1140)
  check(washer)
  const plate=life.plate.position.clone()
  tick(1140)
  assert.ok(plate.distanceTo(life.plate.position)>.001)
  // Check the skinned fingers against both moving props through a scrub cycle.
  for(let frame=0;frame<12;frame++){
    p.elapsed=frame*.12
    tick(1140)
    washer.model.traverse(o=>{
      if(!o.isSkinnedMesh)return
      for(const name of ['HandL','HandR']){
        const index=o.skeleton.bones.indexOf(washer.bones[name]),g=o.geometry
        const prop=name==='HandL'?life.plate:life.sponge
        const box=new T.Box3().setFromObject(prop)
        let gap=Infinity
        for(let i=0;i<g.attributes.position.count;i++)if(g.attributes.skinIndex.getX(i)===index){
          gap=Math.min(gap,box.distanceToPoint(o.localToWorld(o.getVertexPosition(i,new T.Vector3()))))
        }
        assert.ok(gap<.025,name+' gap '+gap)
      }
    })
  }
  assert.equal(tick(1170).length,0)
  assert.equal(life.plate.position.y,.9)
  p.x=-382.89;p.z=81.32
  const guests=tick(1350)
  assert.equal(guests.length,5)
  guests.forEach(check)
  const before=guests.map(a=>a.bones.Head.rotation.x)
  tick(1350)
  guests.forEach((a,i)=>assert.notEqual(a.bones.Head.rotation.x,before[i]))
  rooms.active=undefined
  tick(1350)
  assert.equal(life.root.visible,false)
})
