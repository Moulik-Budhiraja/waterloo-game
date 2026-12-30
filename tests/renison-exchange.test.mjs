import {Person} from '../src/people.ts'
import {Exchange} from '../src/renison-exchange.ts'
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js'
import {Vector3,Group} from 'three'
import {readFileSync} from 'node:fs'
globalThis.document={createElement:()=>({getContext:()=>({createRadialGradient:()=>({addColorStop(){}}),fillRect(){}})})}
async function load(file){return (await new GLTFLoader().parseAsync(Uint8Array.from(readFileSync('public/assets/'+file+'.glb')).buffer,'')).scene}
const a=new Person(await load('pedestrian')),b=new Person(await load('server'),3),asset=await load('exchange')
const bag={item:'renison-empty',dirty:0},e=new Exchange(asset,a,b,bag),room=new Group()
room.add(e.root);room.rotation.y=.2
import assert from 'node:assert/strict'
import test from 'node:test'
import {Matrix4,Box3} from 'three'
import {staffed} from '../src/renison-exchange.ts'

test('the actual skinned hands stay outside the closed lid and leave the green loop open at 60 Hz',()=>{
  const hands=[]
  for(const [actor,side] of [[a,-1],[b,1]])actor.model.traverse(mesh=>{
    if(!mesh.isSkinnedMesh)return
    for(const box of [true,false]){
      const key=(side<0)===box?'HandL':'HandR'
      const bone=mesh.skeleton.bones.indexOf(actor.bones[key])
      const indices=[],skin=mesh.geometry.attributes.skinIndex
      for(let i=0;i<skin.count;i++)if(skin.getX(i)===bone)indices.push(i)
      assert.ok(indices.length>100)
      hands.push({mesh,side,box,indices})
    }
  })
  assert.equal(hands.length,4)
  const box=e.root.getObjectByName('ReturnBox'),clip=e.root.getObjectByName('Clip')
  const width=new Box3().setFromObject(asset.getObjectByName('ReturnBox')).max.x
  assert.ok(Math.abs(width-.12)<.0001)
  const v=new Vector3(),m=new Matrix4()
  assert.ok(e.start(17,720))
  for(let i=0;i<240;i++){
    e.root.updateMatrixWorld(true)
    for(const {mesh,side,box:holdsBox,indices} of hands){
      m.copy(e.root.matrixWorld).invert().multiply(mesh.matrixWorld)
      const prop=holdsBox?box:clip
      const gripping=holdsBox?(side<0?i<=60:i>=96):(side<0?i>=165:i<=171)
      let gap=Infinity
      for(const j of indices){
        mesh.getVertexPosition(j,v).applyMatrix4(m)
        assert.ok(v.y>=.94,'hand through worktop')
        v.sub(prop.position)
        const x=side*v.x
        if(holdsBox){
          assert.ok(x>=width,'hand inside closed container at frame '+i)
          gap=Math.min(gap,Math.hypot(x-width,v.y-.067,v.z))
        }else{
          assert.ok(x>=.046,'hand across loop at frame '+i)
          gap=Math.min(gap,Math.hypot(x-(side<0?.048:.05),v.y-(side<0?-.004:.001),v.z))
        }
      }
      if(gripping)assert.ok(gap<.008,JSON.stringify({i,side,holdsBox,gap}))
    }
    e.tick(1/60)
  }
  e.tick(.01)
  assert.deepEqual(bag,{item:'renison-token',dirty:1})
})
test('meal windows, refusal, release and single ownership transfer',()=>{
  for(const [day,m,yes] of [[13,720,false],[17,449,false],[17,450,true],[17,630,false],[17,690,true],[17,840,false],[19,569,false],[20,809,true],[20,1140,false],[21,720,false]])assert.equal(staffed(day,m),yes)
  const account={item:'renison-token',dirty:0}
  const station=new Exchange(asset,a,b,account)
  room.add(station.root)
  const start=()=>station.start(17,720)
  assert.ok(!start())
  account.item='renison-empty'
  assert.ok(!station.start(17,650))
  assert.ok(start()&&!start())
  station.tick(2.99);station.cancel()
  assert.equal(account.item,'renison-empty')
  assert.ok(start())
  station.tick(3);station.cancel()
  assert.ok(!start())
  assert.deepEqual(account,{item:'renison-token',dirty:1})
  account.item='renison-empty'
  assert.ok(start())
  station.tick(1);station.unload()
  assert.ok(!station.root.parent&&!start())
  assert.equal(account.item,'renison-empty')
})

test('the return station loads once near Renison, retries, and can start in the already-open room',async t=>{
  const rooms={rendered:new Set(),live:new Map()}
  const held=Promise.withResolvers()
  let requests=0
  t.mock.method(GLTFLoader.prototype,'loadAsync',async url=>{
    assert.equal(url,'/assets/exchange.glb')
    if(++requests===1)throw Error('transient')
    return held.promise
  })
  const bag={item:'renison-empty',dirty:0}
  const station=Exchange.nearby(rooms,a,b,bag)
  function open(id){
    const r={l:{b:{id}},group:new Group(),ready:Promise.resolve()}
    for(const attach of rooms.rendered)attach(r)
    return r
  }
  open(1)
  assert.equal(requests,0)
  const r=open(1246717243)
  r.group.add(station.root)
  assert.equal(station.start(17,720),false)
  held.resolve({scene:asset})
  await r.ready
  assert.equal(requests,2)
  assert.ok(r.group.getObjectByName('ReturnBox'))
  assert.ok(station.start(17,720))
  station.tick(3)
  assert.deepEqual(bag,{item:'renison-token',dirty:1})
  await open(1246717243).ready
  assert.equal(requests,2)
  station.unload()
})
