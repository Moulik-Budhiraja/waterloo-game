import test from 'node:test'
import assert from 'node:assert/strict'
import {activity,alarmTimes,Life,Meals} from '../../../src/things/animal-behaviour-framework/routine.ts'
import {catalogue} from '../../../src/things/animal-behaviour-framework/species.ts'
const {species}=catalogue()
function member(id,x,z,kind='goose'){
 return {x,z,id,r:species(kind),life:new Life({x,z},{hunger:.8}),escape:{env:{random:()=>1}}}
}
test('solar transitions and rain',()=>{
 assert.equal(activity(species('goose'),15,true),1)
 assert.equal(activity(species('raccoon'),-20,true),.5)
 assert.equal(activity(species('rabbit'),-11,false),.5)
 assert.equal(activity(species('rabbit'),10,false),1)
 assert.equal(activity(species('rabbit'),15,false),.4)
})
test('nearest seven relay within three hops and ignore a distant bird',()=>{
 const rows=Array.from({length:20},(_,i)=>member(i,i%5,Math.floor(i/5)))
 const times=alarmTimes(rows[0],[...rows,member(21,30,30)],0)
 assert.equal(times.size,20)
 assert.ok(Math.max(...times.values())<=.075001)
})
test('food takeover, expiry and depletion with immutable provider records',()=>{
 const m=new Meals(),p=member(1,.3,0,'pigeon'),g=member(2,1,0)
 let bites=0
 const f=Object.freeze({id:'f',x:0,z:0,class:'food',bites:1,bite:()=>bites++})
 m.providers.add({near:()=>[f]})
 m.refresh([p],0);assert.equal(p.life.meal,f)
 m.refresh([p,g],1);assert.equal(p.life.yieldTo,f);assert.equal(g.life.meal,f)
 m.refresh([p,g],12);assert.equal(m.claims.get('f').until,22)
 m.bite(f,g);m.refresh([p,g],13);assert.equal(g.life.meal,undefined);assert.equal(bites,1)
})
test('rest takes a continuous minute and wakes with a delay',()=>{
 const a=member('a',0,0)
 a.life.tired=.8
 a.escape.env.event=()=>{}
 const tick=i=>a.life.tick(a,i/60,1/60,[],1,.1,()=>false,()=>{})
 for(let i=0;i<3599;i++)tick(i)
 assert.equal(a.state,'rest')
 tick(3599)
 assert.equal(a.state,'sleep')
 a.life.awaken(a,60)
 assert.equal(a.life.wake,60.6)
 assert.equal(a.life.rest,0)
})
test('hourly hunger, tiredness and rest are bounded',()=>{
 const a=member('a',0,0,'pigeon')
 a.life.advance(3600,a)
 assert.equal(a.life.hunger,1)
 assert.equal(a.life.tired,.06)
 a.state='sleep'
 a.life.advance(3600,a)
 assert.equal(a.life.tired,0)
})
