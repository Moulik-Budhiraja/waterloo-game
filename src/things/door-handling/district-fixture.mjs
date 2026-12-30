import assert from 'node:assert/strict'
import {Group,Mesh} from 'three'
import {DoorWorld} from './world.ts'
import {PhysicsService} from '../physics-and-ragdoll/service.ts'
import {createActivity} from '../player-activity-state/index.ts'
import {createResolver} from '../interaction-arbitration/index.ts'
import {liveWorld} from '../physics-and-ragdoll/world.ts'

export function fixture(options={},saved,enabled=()=>true,walls){
  // Pass a Bounds of wall strips to test against the shapes the game uses.
  const solver=new PhysicsService(walls&&liveWorld({physics:{walls},ground:{},rooms:{live:new Map()},sound:{},
    plan:{floor:()=>0,blocks:{around:()=>[]}}})),activity=createActivity(),resolver=createResolver(activity)
  const register=solver.beforeStep.bind(solver)
  solver.beforeStep=fn=>register((...args)=>{if(enabled())fn(...args)})
  const services={'physics-and-ragdoll':solver,'player-activity-state':activity,'interaction-arbitration':resolver}
  const cleanup=[],events=[],architecture={live:new Map()}
  const ctx={controls:{input:{forward:0,right:0,run:false}},physics:{bodies:solver,height:()=>0,blocked:()=>false},sound:{architecture},saved,
    people:{selected:[]},rooms:{live:new Map()},clock:{current:()=>({minute:780})},checkpoint(){},
    plan:{layouts:[],blocks:{around:()=>[layout]}},player:{elapsed:0,x:0,y:0,z:1.75,grounded:true},get:id=>services[id],onCleanup:fn=>cleanup.push(fn)}
  const layout={doors:[{x:0,z:0,edge:0}],b:{id:101,ref:'QA'},edges:[{}]}
  const world=new DoorWorld(ctx),group=new Group()
  const panel={width:1.8,center:[0,0],yaw:0,y:0,height:2.3,open:0,...options}
  panel.parts=Array.from({length:panel.single?1:2},()=>{
    const p=new Group();p.add(new Mesh(),new Mesh());group.add(p);return p
  })
  const item={panels:[panel],group};architecture.live.set(layout,item)
  world.subscribe('',e=>events.push(e))
  const enter=()=>assert(architecture.operate(layout,item,panel))
  const close=()=>{world.dispose();cleanup.reverse().forEach(fn=>fn());assert.equal(solver.states().length,0);solver.dispose()}
  const run=n=>{for(let i=0;i<n;i++){ctx.player.elapsed+=1/120;solver.advance(1/120)}}
  return {world,ctx,enter,close,run,layout,item,panel,events,solver}
}
