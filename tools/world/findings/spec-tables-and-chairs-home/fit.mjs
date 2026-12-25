// Run with Node 24 from the source root. These are clearance probes, not new assets.
import assert from 'node:assert/strict'
import {furniture} from '../../../../src/things/furniture-asset-contract/index.ts'
import {describe} from '../../../../src/things/furniture-interactions/support.ts'
import {load} from '../../wishlist.mjs'
import {existsSync} from 'node:fs'
const api=furniture(new AbortController().signal)
const legacy=describe(api,'chair')
const rotation=[0,0,0,1],pose={center:[0,0,0],rotation}
const m=a=>a.map(n=>n/1000)
function box(id,center,size){return {id,center:m(center),size:m(size),rotation,type:'box',kind:'solid'}}
function fit(def,obstacles){
  const r=api.fit(def,pose,{instance:'probe',required:['left'],connected:true,route:()=>true,
    support:{id:'floor',pose,gap:p=>p[1],ancestors:[]},obstacles})
  return r.ok?{entry:r.points[0].entry,exit:r.points[0].exit}:{blocked:r.blocking}
}
for(const [name,width,depth,height,top,offset,pull] of [
  ['dining',550,560,850,750,280,470],['counter',430,450,950,900,225,525]
]){
  const surface=box('top',[0,top-15,offset+200],[1800,30,400])
  // Substitute diagnostic boxes in a detached fit input only. No definition is published.
  const probe=structuredClone(legacy),p=probe.data.points[0]
  probe.asset.parts[0].shapes=[box('envelope',[0,height/2,0],[width,height,depth])]
  p.entry=p.exit=['west','east']
  for(const [i,id] of p.entry.entries()){
    probe.asset.sockets.push({...box(id,[(2*i-1)*(width/2+350),1000,offset-350],[700,2000,700]),part:'frame'})
  }
  const body=probe.asset.sockets.find(s=>s.id===p.body)
  body.center=[0,.8,0];body.size=[.49,1.6,.4]
  const neighbours=pitch=>[-1,1].map(k=>box(k<0?'a':'b',[k*pitch,height/2,0],[width,height,depth]))
  const aisle=distance=>box('aisle',[0,1000,offset-distance-450],[1800,2000,900])
  const swept=box('withdrawal',[0,height/2,(offset-pull)/2],[width,height,depth+pull-offset])
  probe.asset.parts[0].shapes.push(swept)
  const observed={legacy:fit(legacy,[surface]),outer:fit(probe,[surface,neighbours(600)[1]]),
    inner:fit(probe,[surface,...neighbours(600)]),wider:fit(probe,[surface,...neighbours(1300)]),
    at750:fit(probe,[surface,aisle(750)]),at749:fit(probe,[surface,aisle(749)])}
  const both={entry:['west','east'],exit:['west','east']}
  console.log(name,observed)
  assert.deepEqual(observed,{legacy:{blocked:['top']},outer:{entry:['west'],exit:['west']},
    inner:{blocked:['a','b']},wider:both,at750:both,at749:{blocked:['aisle']}})
}
console.log('consumers',load().filter(i=>i.deps.includes('tables-and-chairs-home')).map(i=>i.id).sort())
const providers=['dining-rooms-generator','room-furnishing-generator','interior-layout-generator',
 'enterable-interior-runtime','building-occupancy-registry','daily-routine-planner','household-home-routines',
 'pick-up-and-hold','throw-objects','carry-heavy-objects','material-library','furniture-interactions',
 'furniture-asset-contract','inventory-and-ownership','physics-and-ragdoll','damage-model','breakage-and-debris']
console.log('missing modules',providers.filter(k=>!existsSync('src/things/'+k+'/thing.ts')))
