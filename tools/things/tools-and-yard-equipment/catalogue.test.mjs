import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {catalogue,plan,prepare,store} from '../../../src/things/tools-and-yard-equipment/index.ts'
import {loadLevel} from '../../../src/things/asset-pipeline/index.ts'
const materials={pack:{arrays:[]},attach:()=>()=>{}}
test('catalogue on a level floor',async t=>{
  t.mock.method(globalThis,'fetch',async url=>new Response(readFileSync('public'+url)))
  assert.equal(catalogue.length,18)
  for(const model of catalogue)await t.test(model,async()=>{
    const signal=new AbortController().signal
    const ticket=await prepare(model,signal,materials)
    try{
      const {d,measured}=ticket
      assert.deepEqual(measured.map(n=>Math.ceil(n-.001)),d.data.size)
      assert.ok(ticket.mesh.geometry.getAttribute('color'))
      assert.ok(ticket.cost.triangles<=4000)
      for(const i of [1,2])(await loadLevel(d.asset,'base',i,signal)).release()
      for(const working of [false,true]){
        const extent=ticket.pose(+working)
        const fit=plan(d,{working})
        assert.ok(fit.ok,JSON.stringify(fit.reasons))
        assert.ok(fit.grips.length>=d.data.hands)
        for(const gap of [0,1,2,-1])assert.equal(plan(d,{working,gap}).ok,gap>=0&&gap<=1)
        assert.equal(plan(d,{exit:false}).ok,false)
        if(model==='snow'||model==='ladder')assert.deepEqual(extent.map(Math.round),fit.envelope)
      }
      if(model==='push')assert.equal(plan(d,{width:683}).ok,false)
      if(model==='drill'){
        assert.equal(store({slot:'wire',rods:2},d).ok,false)
        const deep=store({slot:'deep'},d)
        assert.equal(deep.limit,76204800);assert.equal(deep.gross,13700);assert.ok(deep.withdraw)
        assert.equal(store({glass:true},d).withdraw,false)
        assert.equal(store({types:[]},d).ok,false)
      }
      if(model==='rake'){
        assert.equal(plan(d,{backing:[true,true]}).support,'clips')
        assert.equal(plan(d,{backing:[true,false]}).support,'cradle')
        assert.equal(plan(d,{backing:[false,false],floor:false}).ok,false)
      }
    }finally{ticket.release()}
  })
})

import {furniture} from '../../../src/things/furniture-asset-contract/index.ts'
import {DamageModel} from '../../../src/things/damage-model/model.ts'
import {createInventory} from '../../../src/things/inventory-and-ownership/index.ts'
import {owner,roomFor,rackRoom} from '../../../src/things/tools-and-yard-equipment/index.ts'
test('one binding per item with real inventory and damage owners',()=>{
  const inventory=createInventory(),damage=new DamageModel()
  const api=furniture(new AbortController().signal,{inventory,damage})
  const rows=catalogue.map((model,i)=>{
    const {asset,extension}=JSON.parse(readFileSync('public/assets/things/'+owner+'/'+model+'/manifest.json'))
    const {definition:d}=api.define(asset,extension)
    const p={provider:owner,key:model,owner:'G',permitted:['P'],revision:1,
      place:{city:'Waterloo',room:'shed',anchor:'slab',support:'floor',level:0,xyz:[i*3,0,-2],q:[0,0,0,1]}}
    return {p,d}
  })
  inventory.register(owner,1,{units:rows.map(({d,p})=>api.registration(d,p))})
  for(const {p,d} of rows){
    const hooks={room:()=>roomFor({}),ready:()=>true,open:()=>true,clear:()=>true,dismount:()=>{}}
    const handle=api.bind(d,p,hooks)
    assert.equal(api.read(handle.id,'P').grade,100)
    assert.throws(()=>api.bind(d,p,hooks),/occupied/)
    handle.release()
    const retry=api.bind(d,p,hooks)
    assert.equal(api.read(retry.id,'P').condition.length,d.data.roles.length)
    retry.release()
  }
  api.clear()
})

import {HomeStorage} from '../../../src/things/storage-and-shelving-home/index.ts'
test('installed rack and tub accept only compatible loads',()=>{
 const api=furniture(new AbortController().signal)
 const storage=HomeStorage(api,JSON.parse(readFileSync('public/assets/things/storage-and-shelving-home/catalogue.json')))
 for(const model of ['wire','deep','tub']){
   const bay=storage.get(model).data.stores[0]
   const result=storage.candidate(model,{room:rackRoom(model),pose:{center:[0,0,0],rotation:[0,0,0,1]},
     backing:'rated',rating:100000,continuous:true,reach:()=>true,
     load:{size:model==='tub'?[240,220,85]:[560,280,390],grams:model==='tub'?1800:3200,bay:bay.id,margin:5}})
   assert.equal(result.ok,model!=='wire',model+' '+result.reason)
   if(model==='tub')assert.ok(bay.types.includes('tool'))
 }
 storage.dispose();api.clear()
})

import {PerspectiveCamera,Vector3} from 'three'
import {frameDetail} from '../../../src/things/tools-and-yard-equipment/preview.ts'
test('close camera contains every vertex including open ladder feet and upright grips',async t=>{
  t.mock.method(globalThis,'fetch',async url=>new Response(readFileSync('public'+url)))
  for(const model of catalogue){
    const ticket=await prepare(model,new AbortController().signal,materials)
    try{
      for(const working of [false,true]){
        const {mesh}=ticket
        mesh.rotation.set(0,0,0)
        ticket.pose(+working)
        if(['hammer','driver','pliers','wrench','saw'].includes(model)&&(!working||model!=='saw'))mesh.rotation.x=-Math.PI/2
        if(working&&['saw','drill'].includes(model))mesh.rotation.y=-Math.PI/2
        const cam=new PerspectiveCamera(55,16/9,.005,100)
        frameDetail(cam,mesh,model)
        cam.updateMatrixWorld()
        const pos=mesh.geometry.getAttribute('position')
        for(let i=0;i<pos.count;i++){
          const v=new Vector3().fromBufferAttribute(pos,i).applyMatrix4(mesh.matrixWorld).project(cam)
          assert.ok(Math.abs(v.x)<1&&Math.abs(v.y)<1,model+' '+working+' '+v.toArray())
        }
      }
    }finally{ticket.release()}
  }
})

test('barrow undercarriage stays below or behind the open load space',async t=>{
  t.mock.method(globalThis,'fetch',async url=>new Response(readFileSync('public'+url)))
  const {asset}=JSON.parse(readFileSync('public/assets/things/'+owner+'/barrow/manifest.json'))
  const level=await loadLevel(asset,'base',0,new AbortController().signal)
  try{
    const space=new (await import('three')).Box3(new Vector3(-.25,.35,-.434),new Vector3(.25,.60,.266))
    const {Triangle}=await import('three')
    for(const key of ['frame','stand','left','right','wheel']){
      const mesh=level.parts.get(key)
      const g=mesh.geometry,index=g.index,positions=g.getAttribute('position')
      const vertex=i=>new Vector3().fromBufferAttribute(positions,index?index.getX(i):i)
      for(let i=0;i<(index?.count??positions.count);i+=3){
        assert.ok(!space.intersectsTriangle(new Triangle(vertex(i),vertex(i+1),vertex(i+2))),key)
      }
    }
  }finally{level.release()}
})
