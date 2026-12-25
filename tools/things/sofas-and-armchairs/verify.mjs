import assert from 'node:assert/strict'
import {furniture} from '../../../src/things/furniture-asset-contract/index.ts'
import {frames,seating,box} from '../../../src/things/sofas-and-armchairs/index.ts'
import {partsFor,shapesFor,socketsFor} from '../../../src/things/asset-pipeline/index.ts'
import {fixture,furnished} from '../../../src/things/sofas-and-armchairs/room.ts'
import {cover} from '../../../src/things/sofas-and-armchairs/fabric.ts'
export const coffee=z=>box('coffee',4000,z,1050,550,420)
export const end=x=>box('end',x,3000,550,550,510)
export function verify(n){
 const api=furniture(new AbortController().signal),service=seating(api)
 function check(frame,obstacles,expect,gap=0,exit=true){
  const r=service.candidate(fixture(frame,obstacles,gap,exit))
  console.log(frame,obstacles.map(o=>o.center),gap,r.ok,r.blocking,r.reasons)
  assert.equal(r.ok,expect===true)
  if(expect!==true)assert([...r.reasons,...r.blocking].includes(expect))
 }
 if(n===1){
  let seats=0,rests=0
  for(const name of frames){
   const {data,asset}=service.definition(name)
   seats+=data.points.filter(p=>p.verb==='sit').length
   rests+=data.points.filter(p=>p.verb==='lie').length
   assert.equal(data.bearings.length,['left','right'].includes(name)?8:4)
   assert.equal(data.roles.reduce((a,b)=>a+b.grams,0),data.dryGrams)
   assert.equal(data.grips[0].operators.flat().length,4)
   const room=furnished(name,()=>[])
   assert.equal(room.read().grade,100)
   assert.equal(room.seams().length,name==='futon'?0:Math.max(0,data.points.filter(p=>p.id.startsWith('bay')).length-1))
   room.dispose()
   for(const part of asset.parts){
    const removed={instance:'detached',removed:[part.id]}
    assert(!partsFor(asset,removed).some(p=>p.id===part.id))
    assert(!shapesFor(asset,removed).some(p=>p.part===part.id))
    assert(!socketsFor(asset,removed).some(p=>p.part===part.id))
   }
   for(const sockets of data.levels)assert.deepEqual(sockets,asset.sockets)
   for(const p of data.points.filter(p=>p.verb==='sit')){
    const at=k=>asset.sockets.find(s=>s.id===p.targets[k]).center
    assert(Math.abs(at('eye')[1]-at('pelvis')[1]-.76)<1e-8)
    assert(Math.abs(at('rightThigh')[2]-at('pelvis')[2]-.17)<1e-8)
   }
   check(name,[],true,1);check(name,[],'unsupported',1.1)
  }
  assert.deepEqual([seats,rests],[22,6])
  for(let recipe=0;recipe<=24;recipe++)for(let colour=0;colour<24;colour++)for(let wear=0;wear<24;wear++)
   assert(cover({recipe,colour,wear}).roughness>0)
  assert.throws(()=>cover({recipe:25,colour:0,wear:0}))
 }else if(n===2){
  for(const z of [4200,4449,4450])check('track',[coffee(z),end(5475)],z===4450||'coffee')
  check('track',[coffee(4450),end(5474)],'end')
  check('floral',[coffee(4450),end(5600)],true)
  assert.equal(service.propose(fixture('track'),[[coffee(4200)],[coffee(4450)]],false).tables[0].center[2],4.45)
  assert(!service.candidate({...fixture('track'),permitted:false}).ok)
  assert(!service.candidate({...fixture('track'),revision:0}).ok)
  check('right',[end(6375)],'end');check('right',[end(6975)],'east')
  const kept=service.propose(fixture('right'),[[end(6375)],[end(6975)]],true)
  assert.equal(kept.tables.length,0);assert(kept.result.points.find(p=>p.id==='chaise').usable)
  check('track',[coffee(4450)],'unavailable',0,false)
  check('right',[box('elbow',4450,4350,400,250,420)],true)
 }else if(n===3){
  for(const i of [-1,0]){
   check('recliner',[box('barrier',4000,3559+838+i+50,2000,100,2000)],!i||'barrier')
   check('recliner',[box('barrier',4000,2441-102-i-50,2000,100,2000)],!i||'barrier')
   check('futon',[coffee(3485+1130+i+275)],!i||'coffee')
  }
  for(const kind of ['solid','door'])check('futon',[box('handle',5350,2715,550,550,2000,kind)],'handle')
 }else throw Error('Expected case 1, 2 or 3')
 api.clear()
}
