import test from 'node:test'
import assert from 'node:assert/strict'
import {Box3,BoxGeometry,Mesh,PerspectiveCamera,Matrix4,Vector3,TorusGeometry} from 'three'
import {range,hit,track,extraction} from './geometry.ts'

test('asymmetric shelf and strict floor limits',()=>{
  assert.deepEqual([.94,.941,1.6,1.601].map(d=>range(0,true,d)),['reach','closer','closer','outside'])
  assert.equal(range(.65,true,.5),'outside')
  assert.equal(range(-.65,false,.5),'outside')
  assert.equal(range(1.65,false,.5),'reach')
  assert.equal(range(1.651,false,.5),'outside')
})
test('through a handle, equal depth order, direct touch and hidden meshes',()=>{
  const camera=new PerspectiveCamera(90,1,.1,10)
  const view={lens:camera.position,matrix:camera.projectionMatrix.elements}
  const make=(id,z,geometry=new BoxGeometry(.2,.2,.2))=>{
    const root=new Mesh(geometry)
    root.position.z=z
    return {id,root}
  }
  const rim=make('ring',-1,new TorusGeometry(.5,.1)),a=make('a',-2),b=make('b',-2)
  assert.equal(hit(view,[b,rim,a]).id,'a')
  assert.equal(hit({...view,touch:{x:.5,y:0}},[b,rim,a]).id,'ring')
  a.root.visible=false
  assert.equal(hit(view,[a,rim]),undefined)
})
test('lift before extraction and margin at 3 and 4 mm',()=>{
  const m=new Matrix4(),end=new Matrix4().makeTranslation(0,.2,.3)
  const parts=[{size:[.1,.02,.1],centre:[0,0,0]}]
  assert.deepEqual(new Vector3().setFromMatrixPosition(track(m,end,.76,true)).toArray(),[0,.02,0])
  for(const gap of [.003,.004]){
    const wall=new Box3(new Vector3(.05+gap,0,.25),new Vector3(1,1,1))
    assert.equal(extraction({parts},m,end,true,b=>wall.intersectsBox(b)),gap===.004)
  }
})

import {createInventory,itemId,profiles} from '../inventory-and-ownership/index.ts'
import {required,landing} from './carry.ts'
import {defaults} from '../held-props-and-grips/profiles.ts'

test('packed load including back slot agrees with Inventory independent of visible dimensions',()=>{
  for(const [mass,length,pack,want] of [[1,1,false,1],[5000,600,false,1],[5001,600,false,2],[5000,601,false,2],
    [20000,1200,false,2],[20001,1200,false,'carried'],[20000,1201,false,'grip'],[19400,1200,true,2],[19401,1200,true,'carried']]){
    const g=createInventory(),id=itemId('parcel','case'),actor='player'
    const units=[{key:'case',owner:actor,def:{kind:'parcel',mass,size:[length,1,1],hands:length>=1200?2:1},
      place:{anchor:'fixture',offsite:true}}]
    if(pack)units.push({key:'back',owner:actor,def:profiles.pack,place:{actor,slot:'back'}})
    g.register('parcel',1,{units})
    const q={actor,producer:'parcel',serial:1,minute:720,expected:{},changes:[{kind:'hold',id}]}
    const preview=g.preview(q),need=required(g,id)
    if(typeof want==='number'){
      assert.equal(need,want)
      assert.equal(g.commit({...q,expected:preview.expected}).status,'committed')
      assert.equal(g.get(id).grip,need)
    }else{
      assert.equal(preview.reason,want)
      assert.match(need,want==='grip'?/1201 mm/:/heavy/)
      assert.equal(g.get(id).grip,0)
    }
  }
})
test('release checks the complete sweep, retries other directions and rejects wet ground',()=>{
  const ctx={player:{x:0,y:0,z:0,heading:0},physics:{height:()=>0,blocked:()=>false,wet:()=>false}}
  const from=new Matrix4().makeTranslation(0,1,0)
  const drop=landing(ctx,defaults[1],from,b=>b.min.x<-.18&&b.max.y>.3)
  assert.ok(drop.end.elements[12]>0)
  assert.deepEqual(drop.sample(0),from)
  assert.deepEqual(drop.sample(1),drop.end)
  ctx.physics.wet=()=>true
  assert.equal(landing(ctx,defaults[1],from,()=>false),undefined)
})
