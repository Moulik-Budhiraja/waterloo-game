import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Perception} from '../../../src/things/perception/index.ts'
import {createResidents,accepts} from '../../../src/things/resident-model/index.ts'
import {stationActions,observer,Actions} from '../../../src/things/perception/actions.ts'
import {Response} from '../../../src/response.ts'

const scene={light:()=>1,hits:()=>[]}
const p={x:44,y:0,z:-425,elapsed:0,heading:0,speed:0},world='waterloo'
const event={world,owner:'fixture',serial:1,revision:0,points:[],time:0,actor:'player',sound:{...p,kind:'impact',subtype:'thump'}}
function environment(){
 const r=createResidents(780),s=new Perception()
 s.attach(r);s.registerScene(()=>scene)
 const ids=['A','B','C'].map(k=>r.role('test',k))
 s.track(ids[0],()=>({...p,x:55,yaw:0,world}))
 return {s,r,ids}
}
test('receipt snapshots survive reload, interruption and duplicate delivery without promotion',()=>{
 const {s,r,ids:[a,b,c]}=environment()
 let h
 s.listen(a,undefined,n=>{h=n.handle;n.heard.kind='changed'})
 assert.equal(s.emit(event).status,'committed')
 assert.equal(s.emit(event).status,'duplicate')
 const fields=['visible','heard','actor']
 assert.deepEqual(s.account(a,h,fields).heard,{kind:'impact',band:1,sector:6})
 assert.equal(s.account(b,h,fields),undefined)
 const delivery={id:'one',kind:'message',confirmed:true,time:1}
 assert.equal(s.relay(a,b,h,fields,{...delivery,confirmed:false}),undefined)
 assert.equal(s.relay(a,b,h,['visible'],delivery),undefined)
 const h2=s.relay(a,b,h,fields,delivery)
 const data=r.save()
 assert.ok(accepts(data))
 const restored=new Perception()
 const registry=createResidents(780,undefined,data)
 registry.role('test','C')
 restored.attach(registry)
 assert.equal(restored.relay(a,b,h,fields,delivery),undefined)
 const h3=restored.relay(b,c,h2,fields,{...delivery,id:'two',time:2})
 const account=restored.account(c,h3,fields)
 assert.equal(account.origin,a);assert.equal(account.source,b);assert.equal(account.channel,'retelling')
 assert.equal(account.visible,undefined)
 const correction=restored.correct(a,h,['heard'],3)
 assert.equal(restored.account(a,correction,fields).corrects,restored.account(a,h,fields).sequence)
})
test('invalid actor, rejected action and stale reader cannot add an account',()=>{
 const {s,r,ids:[a]}=environment()
 assert.equal(s.emit({...event,actor:'missing'}).status,'invalid')
 const pending=s.prepare(event)
 assert.equal(r.serial('perception'),0)
 s.stop();s.stop()
 assert.equal(pending.commit(),false)
 assert.equal(r.recall(a).length,0)
})
test('officer needs fresh visual contact, then loses pursuit on occlusion',()=>{
 const r=new Response({plan:{floor:()=>0},blocked:()=>false})
 const [c]=r.cases,u=r.officer
 r.active=c;c.state='contact'
 Object.assign(u,{x:44,z:-423,heading:Math.PI})
 const s=new Perception()
 s.registerScene(()=>scene)
 s.track(u.id,()=>({...u,y:0,world,yaw:u.heading}))
 r.perception=stationActions(s,new Map(r.residents.map(w=>[w.id,w.id])),()=>0)
 const player={...p}
 assert.equal(r.act(player),'repeat')
 assert.equal(c.grounds,undefined);assert.equal(c.state,'contact')
 u.heading=0
 assert.equal(r.act(player),'repeat')
 assert.equal(c.state,'follow');assert.equal(c.grounds.what,'assault')
 s.registerScene(()=>({...scene,hits:()=>[{kind:'wall',id:'partition'}]}))
 r.tick(.04,{...player,x:45,elapsed:.04},{},{})
 assert.equal(c.state,'search');assert.equal(r.last.x,44)
})
test('a medical condition prevents sight and hearing until it expires',()=>{
 const {r,ids:[a]}=environment()
 r.commit('care',1,{[a]:0},[{kind:'condition',key:'unconscious',id:a,end:781}])
 assert.equal(observer(r,a,{...p,world}).unconscious,true)
 r.advanceTo(781)
 assert.equal(observer(r,a,{...p,world}).unconscious,false)
})
test('hearing alone can draw attention but cannot identify a follower',()=>{
 const {s,r}=environment(),w={x:44,y:0,z:-428,a:0,id:123}
 const city={p:{...p,speed:1.5},crowd:{encounters:{active:new Map()}}}
 const actions=new Actions(s,r,city)
 assert.deepEqual(actions.following(w),{noticed:true,known:false})
 assert.deepEqual(actions.following({...w,a:Math.PI}),{noticed:true,known:true})
 s.registerScene(()=>({...scene,hits:()=>[{kind:'wall',id:'wall'}]}))
 assert.deepEqual(actions.following(w),{noticed:false,known:false})
})
test('late geometry reads use the original pose and reject the wrong revision',async()=>{
 const s=new Perception(),events=[],o={...p,z:-422,world,yaw:0}
 s.track('a',()=>o)
 s.listen('a',undefined,n=>events.push(n))
 const e={...event,sound:undefined,points:[{...p,y:1.38,role:'target'}]}
 const pending=s.delayed(e,Promise.resolve({revision:0,scene}))
 o.yaw=Math.PI
 assert.equal((await pending).status,'committed')
 assert.equal(events.length,1)
 assert.equal((await s.delayed({...e,serial:2},Promise.resolve({revision:1,scene}))).status,'invalid')
 assert.equal(events.length,1)
})
