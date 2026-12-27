// Read the five current tool manifests and exercise actual part damage without a game save.
import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {createClock} from '../../../../src/things/game-clock/index.ts'
import {install} from '../../../../src/things/seasonal-phenology/index.ts'
import {DamageModel,accepts} from '../../../../src/things/damage-model/model.ts'

for(const [when,expansion,fallen] of [['2026-05-10',20/42,0],['2026-08-15',1,0],['2026-10-17',1,2/36]]){
 const clock=createClock(Date.parse(when+'T12:00:00-04:00'))
 const ph=install(clock)
 try{
  ph.setDepartures(0,0)
  const {plant,ground,current}=ph.service
  const bed=plant('hosta'),maple=plant('sugar-maple')
  const turf=ground('turf',current(),{liquidMm:20})
  assert.deepEqual([bed.G,bed.flower,maple.leaf,turf.growth],[expansion,0,fallen,1])
  console.log(when,'hosta, flower, fallen maple, turf growth',bed.G,bed.flower,maple.leaf,turf.growth)
 }finally{ph.stop();clock.stop()}
}

let triangles=0
for(const name of ['push','trimmer','blower','rake','spade']){
 const {asset,extension}=JSON.parse(readFileSync('public/assets/things/tools-and-yard-equipment/'+name+'/manifest.json'))
 const {parts,textureBytes}=asset.files['base-l0.glb']
 const sum=Object.values(parts).reduce((v,p)=>v+p.triangles,0)
 triangles+=sum
 console.log(name,extension.size,extension.dryGrams,sum,textureBytes,asset.sockets.filter(s=>s.id.startsWith('palm')).map(s=>s.center))
}
console.log('triangles',triangles)
for(const [profile,dose,expected] of [['glass',19,5],['glass',20,0],['laminated',20,50],['wood',20,80]]){
 const model=new DamageModel(),producer='job-landscaping',target='test/bay/pane'
 model.bindOwner(producer)
 const part={key:target,kind:'glass',owner:'test',source:'test/1',profile,removable:true}
 model.registerPart(part)
 const q={producer,serial:model.next(producer),target,revision:0,cause:'projectile',actor:'operator',
  incident:'test/1',event:'test/stone',zone:'systemic',point:[3.015,1,0],normal:[-1,0,0],time:350,dose,bare:false}
 for(let i=0;i<2;i++)assert.equal(model.applyBatch([q]).status,'accepted')
 const saved=model.save()
 assert(accepts(saved))
 const restored=new DamageModel(saved)
 restored.registerPart(part)
 const {cp,revision,blocking}=restored.readPart(target)
 assert.deepEqual([cp,revision,blocking],[expected,1,expected>0])
 console.log(profile,dose,cp,revision,blocking)
 restored.stop()
 model.stop()
}
