// Detached, conservative volumes only. No world registration or art generation.
import assert from 'node:assert/strict'
import {box,pose,room,chair} from '../../../things/furniture-asset-contract/fixture.mjs'
import {furniture} from '../../../../src/things/furniture-asset-contract/index.ts'
const api=furniture(new AbortController().signal)
function envelope(size){
 const {asset,data}=chair()
 asset.model="probe-"+size[0]
 const metric=size.map(v=>v/1000)
 for(const level of asset.levels)level.bounds=metric
 data.kind='decorative';data.reason='QA clearance envelope'
 data.mount='fixed';data.size=size;data.points=[];data.grips=[]
 asset.sockets=asset.sockets.filter(s=>data.bearings.includes(s.id))
 for(const s of asset.sockets){
  s.center=[Math.sign(s.center[0])*metric[0]/2,0,Math.sign(s.center[2])*metric[2]/2]
 }
 data.levels=data.levels.map(()=>structuredClone(asset.sockets))
 // Split the test volume into halves to retain both fixture roles.
 asset.parts.forEach((part,i)=>{
  part.shapes=[box('half-'+i,[(i-.5)*metric[0]/2,metric[1]/2,0],[metric[0]/2,metric[1],metric[2]])]
 })
 const result=api.define(asset,data)
 assert(result.ok,JSON.stringify(result.errors))
 return result.definition
}
function clear(def,z,obstacle,gap=0){
 const r=room()
 r.required=[];r.obstacles=[obstacle]
 return api.fit(def,pose(0,gap/1000,z/1000),r).ok
}
const rug=envelope([1168,8,1829]),cover=envelope([1450,1320,100])
const prism={...box('prism',[0,1,.225],[1.4,2,.45]),kind:'installation'}
const depths=[499,500,501].map(z=>clear(cover,z,prism))
const under=[7,8,9].map(mm=>clear(rug,0,{...box('door',[0,1+mm/1000,0],[1,2,.1]),kind:'door'}))
const gaps=[-1,0,1,2].map(mm=>clear(rug,0,prism,mm))
// The prism intersects the rug, so isolate the bearing check with a remote block.
const bearings=[-1,0,1,2].map(mm=>clear(rug,0,box('remote',[5,1,0],[1,2,1]),mm))
console.log({depths,under,gaps,bearings})
assert.deepEqual(depths,[false,true,true])
assert.deepEqual(under,[false,true,true])
assert.deepEqual(gaps,[false,false,false,false])
assert.deepEqual(bearings,[true,true,true,false])
api.clear()
