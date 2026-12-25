import assert from 'node:assert/strict'
import {variants} from '../../../src/things/beds-and-bedroom-furniture/index.ts'
export async function trials({call,capture,setup}){
 const at=ms=>call('advanceTo',ms)
 const use=(id,actor='P',variant=0)=>call('request',actor,id,variant)
 for(const model of variants.filter(k=>!['child','crib'].includes(k))){
  const low=model==='floor',pair=['double','double-raised','wide','wide-raised','queen','queen-raised','king','king-raised','bunk'].includes(model)
  for(const variant of [0,1,2,...(pair?[3]:[])]){
   const m=await setup(model,model+'-v'+variant)
   const both=pair&&variant!==3
   await at(100)
   assert(await use(m.points[0].id,'P',variant%3))
   if(both)assert(await use(m.points[1].id,'R2',variant))
   await at(110);assert(!await use(m.points[0].id,'third'))
   for(const ms of low?[850,1100,1300,1780,2440]:[650,850,1330,1990])await capture(ms)
   const state=await call('inspect')
   assert.equal(state.record.occupants.length,both?2:1)
   assert(!state.markers.some(m=>m.type==='missed'),model+' failed skin bearing '+variant)
   assert.equal(state.markers.filter(m=>m.type==='supported').length,both?2:1)
   assert.deepEqual(state.events.filter(e=>e.actor==='P').map(e=>e.time),low?[100,850,1100,1300,1780,2440,2440,2440]:[100,650,850,1330,1990,1990,1990])
   await at(low?2600:2200);assert(await use('exit'));if(both)assert(await use('exit','R2'))
   await capture(low?4640:3690)
   const end=await call('inspect')
   assert.equal(end.record.occupants.length,0)
   assert.deepEqual(end.folds,pair?[600,both?600:0]:[600])
  }
 }
 await setup('day','day-seats');await at(100);assert(await use('seat-a'))
 await capture(650);await capture(850);await at(900);assert(!await use('centre','R2'))
 await at(1000);assert(await use('exit'));await capture(1350)
 await at(1400);assert(await use('centre'));assert(!await use('seat-a','R2'));assert(!await use('seat-b','R2'))
 await capture(3290)
 for(const [i,mm] of [600,250,0,0].entries()){
   await setup('double','tidy-'+i,i/3);assert.deepEqual((await call('inspect')).folds,[mm,mm])
   await at(100);assert(await use('west'));await capture(1990);await at(2200);assert(await use('exit'))
   await capture(3690);assert.deepEqual((await call('inspect')).folds,[600,mm])
   await at(5000);assert(await call('make',0,'make'));await capture(5000)
   await at(5010);assert(!await call('make',0,'make'));assert.deepEqual((await call('inspect')).folds,[0,mm])
 }
}
