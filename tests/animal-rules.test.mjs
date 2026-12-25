import test from 'node:test'
import assert from 'node:assert/strict'
import {acts,decide,pressure,flight,nerves,normal,reach,speedFactor,catalogue,starters,footsteps,hearing,sense} from '../src/things/animal-behaviour-framework/index.ts'
import {Perception} from '../src/things/perception/index.ts'
const {species}=catalogue(),s=species('squirrel'),r=species('rabbit')
const adult={kind:'adult',speed:1.33}
// Invert a standard Gaussian by accumulating midpoints of equal probability.
function draws(n){
 const values=[]
 let x=-5,p=0
 for(let i=0;i<n;i++){
  while(p<(i+.5)/n){p+=Math.exp(-x*x/2)*.00001/Math.sqrt(2*Math.PI);x+=.00001}
  values.push(nerves(x))
 }
 return values
}
test('Eason distribution, limits, walking and gaze',()=>{
 assert.deepEqual([0,.5,1.93,3.1,5.8,10].map(v=>+speedFactor(v).toFixed(2)),[.6,.75,1.18,1.53,2.34,2.4])
 assert.equal(flight(s,{...adult,speed:0,onPath:true,gaze:21,wariness:.3,memory:.6}).F,.5)
 assert.equal(flight(species('deer'),{...adult,speed:10,pathDistance:50,wariness:2,memory:1.6}).F,40)
 const mean=draws(122).reduce((a,wariness)=>a+flight(s,{...adult,speed:3.1,wariness}).F,0)/122
 const counts=[true,false].map(onPath=>draws(200).filter(wariness=>flight(s,{...adult,onPath,gaze:onPath?90:0,wariness}).F>=2).length)
 console.log({mean,counts})
 assert.ok(Math.abs(mean-9.23)<.01)
 assert.deepEqual(counts,[11,190])
 assert.equal(normal(73),normal(73))
 assert.deepEqual([2,8,12].map(miss=>flight(species('goose'),{kind:'car',speed:10,miss}).F),[36,25,0])
})
test('all act pairs and overrides',()=>{
 for(const [i,a] of acts.entries())for(const b of acts.slice(i+1))assert.equal(decide({[b]:true,[a]:true}).act,a)
 assert.equal(decide({claimed:true,hit:true,stand:true}).act,'stand')
 assert.equal(decide({stand:true,sound:255}).act,'stand')
 assert.deepEqual(decide({stand:true,sound:256}),{act:'flight',distanceScale:.5})
 assert.equal(decide({sound:31}).act,'alert')
 const t={id:'a',F:10,d:10,x:10,z:0}
 for(const F of [11,12])assert.equal(pressure([t,{...t,id:'b',F}],'a').id,F===11?'a':'b')
})
test('scent distances and sound radii',()=>{
 for(const [w,c,d] of [[0,1,24],[.5,1,42],[1,1,60],[6,1,60],[4,Math.SQRT1_2,30],[4,0,0],[4,-1,0],[12,1,30]])
  assert.ok(Math.abs(reach(60,w,c)-d)<.1)
 assert.equal(reach(60,4,1,true),30)
 assert.deepEqual([0,.5,.8,3].map(footsteps),[0,2,6,12])
 assert.equal(hearing(r,{kind:'gunshot'}).R,512)
})
test('immutable registration, nested replacement, bad fields',()=>{
 const c=catalogue()
 assert.equal(starters.length,16)
 const off=c.registerSpecies({...s,base:3}),last=c.registerSpecies({...s,base:9})
 off();off();assert.equal(c.species(s.id).base,9)
 last();assert.equal(c.species(s.id),s)
 for(const [k,v] of Object.entries(s)){
  assert.throws(()=>c.registerSpecies({...s,[k]:typeof v==='number'?NaN:null}),k)
 }
 assert.throws(()=>c.registerSpecies({...s,prey:['player']}))
 assert.throws(()=>s.refuge.push('water'))
})
test('frozen events, no duplicate notice, no disruption to residents',()=>{
 const p=new Perception(),got=[]
 const pose={world:'w',x:0,y:0,z:0,yaw:0}
 p.registerScene(()=>({hits:()=>[]}))
 p.track('human',()=>pose);p.listen('human',undefined,n=>got.push(n))
 const e={world:'w',revision:0,time:0,owner:'qa',serial:1,points:[],sound:{...pose,kind:'gunshot'}}
 let count=0
 p.onEvent(copy=>{copy.sound.kind='quiet'})
 const release=p.onEvent(copy=>{if(Object.isFrozen(copy.sound)&&Object.isFrozen(copy))count++})
 p.emit(e);p.emit(e);release();release();p.emit({...e,serial:2})
 assert.equal(count,1);assert.deepEqual(got.map(n=>n.heard.kind),['gunshot','gunshot'])
})
test('near touch and night vision are separate from sleeping and glass',()=>{
 const p=new Perception(),o={world:'w',x:0,y:0,z:0,yaw:0,night:.4}
 let layers=[]
 p.registerScene(()=>({hits:()=>layers,light:()=>0}))
 const probe=(z,extra={})=>sense(p,r,{...o,...extra},{...adult,id:'p',x:0,y:0,z,height:1.58,scent:'person'},{wind:[0,4],wet:false})
 assert.equal(probe(-18.4).seen,true);assert.equal(probe(-18.41).seen,false)
 assert.equal(probe(-4.01,{night:0}).seen,false)
 assert.equal(probe(-12).heard.kind,'step');assert.equal(probe(-12.01).heard,undefined)
 assert.equal(probe(-.5,{sleep:true}).touched,true)
 layers=[{kind:'clear',id:'glass'}]
 assert.equal(probe(-.5,{sleep:true}).touched,false)
 assert.equal(probe(-7).canFlee,false);assert.equal(probe(-7).scent,undefined)
})
