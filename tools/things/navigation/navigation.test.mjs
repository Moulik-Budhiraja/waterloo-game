import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {partition} from './pack.mjs'
import {search,fits} from '../../../src/things/navigation/search.ts'
const campus=JSON.parse(readFileSync('public/assets/campus.json'))
const pages=partition(campus.streets,campus.streetPlan.signals)
const pose=([x,z])=>({x,z,support:'ground'})
const request=(a,b)=>({actor:'a',trip:'trip',departure:0,start:pose(a),goal:pose(b),profile:{mode:'walk'}})
const foot=(...p)=>({type:'foot',p,w:2})
const edges=(...lines)=>[...partition(lines).values()].flat()
test('two row path partial edge, reverse and zero length',()=>{
 const list=pages.get('0_0'),r=request([43.16,38.32],[37.110433,30.357417])
 const trip=search(list,r)
 assert(Math.abs(trip.metres-10)<.000001)
 assert(trip.sections[0].reverse&&trip.sections.every(e=>e.surface==='paving_stones'))
 assert(trip.sections.slice(1).every(e=>e.metres<.000001))
 assert.equal(search(list,{...r,goal:r.start}).seconds,0)
 assert(!search(list,{...r,goal:{...r.goal,support:'other'}}))
})
test('ladder fragments share one signal wait and continue along pavement',()=>{
 const list=pages.get('1_-1'),r=request([468.41,-244.42],[478.41,-220.64])
 const route=search(list,r)
 assert.equal(route.sections[0].wait,27)
 assert.equal(route.sections.slice(1).reduce((n,e)=>n+e.wait,0),0)
 assert.equal(route.sections.at(-1).surface,'concrete')
 assert(Math.abs(route.metres-Math.hypot(9.71,19.88)-Math.hypot(.29,3.9))<1e-7)
})
test('mid-segment intersections across signed tile seams and directed permissions',()=>{
 const list=edges(foot([-3,1],[3,1]),{...foot([1,0],[1,5]),'oneway:foot':'yes'})
 assert.equal(search(list,request([-3,1],[1,5])).metres,8)
 assert(!search(list,request([1,5],[-3,1])))
 assert(!search(list,request([1,1],[1,0])))
})
test('envelope requires positive clearance and speed',()=>{
 const p={mode:'walk'}
 assert.deepEqual([.599,.6,.601].map(w=>fits(w,p)),[false,false,true])
 for(const key of ['radius','height','pace'])for(const n of [0,-1,Infinity,NaN])assert(!fits(4,{...p,[key]:n}))
})
import {Navigation} from '../../../src/things/navigation/index.ts'
import {Bounds} from '../../../src/physics.ts'
function fixture(){
 const walls=new Bounds(),empty=new Bounds()
 let provider
 const world={register(p){provider=p;return ()=>{}},key:()=> '0_0',current:()=>({keys:['0_0']}),on:()=>()=>{}}
 const phys={plan:{floor:()=>0},wet:()=>false,roof:()=>Infinity,blocked:(...args)=>walls.blocked(...args),
 walls,outdoor:empty,furniture:empty,vehicles:empty,parcels:empty,coach:empty}
 const nav=new Navigation(world,phys)
 const batch=provider.stage({key:'0_0',navigation:edges(foot([0,0],[2,0]))},new AbortController().signal)
 batch.publish()
 return {nav,batch,walls}
}
test('physical gap, overhead and intervening obstacle',()=>{
 for(const gap of [.599,.6,.601]){
  const {nav,walls}=fixture()
  for(const side of [-1,1])walls.line([0,side*gap/2],[2,side*gap/2],0,0,2)
  assert.equal(nav.clear([0,0],[2,0],{mode:'walk'}),gap>.6)
 }
 const {nav,walls}=fixture()
 walls.circle(1,0,.01,1.7,.5)
 assert(!nav.clear([0,0],[2,0],{mode:'walk'}))
 assert(nav.clear([0,0],[2,0],{mode:'walk',height:1.5}))
})
test('publication rollback, duplicate authority and patch removal',()=>{
 const {nav,batch}=fixture(),edge=batch.snapshot()[0],p={mode:'walk'}
 assert(nav.ready)
 assert.throws(()=>nav.registerNetwork('owner',{revision:1,edges:[edge]}))
 const remove=nav.change('owner',1,[{id:edge.id,closed:true}])
 assert.throws(()=>nav.change('owner',1,[]))
 assert.throws(()=>nav.change('other',2,[{id:edge.id,closed:false}]))
 assert('reason' in nav.project(pose([1,0]),p))
 remove();remove()
 assert('edge' in nav.project(pose([1,0]),p))
 batch.rollback();batch.dispose()
 assert(!nav.ready);nav.stop();nav.stop()
})

import {detour,touches} from '../../../src/things/navigation/floor.ts'
test('step-free limits, same coordinates on different floors and direct lift tie break',()=>{
 const a=pose([1,1]),b={...a,support:'upper'},c={...a,support:'middle'}
 const r={...request([1,1],[1,1]),goal:b}
 const lift=(id,from,to)=>({id,a:[1,1],b:[1,1],kind:'lift',gate:'car',support:from.support,to:to.support,width:1,start:0,end:0,gap:.02})
 const net=[lift('a',a,c),lift('b',c,b),lift('z',a,b)]
 assert.deepEqual(search(net,r).sections.map(e=>e.id),['z'])
 r.profile={mode:'walk',stepFree:true,minWidth:1,maxBoardingGap:.02}
 assert(search(net,r))
 assert(!search(net.map(e=>({...e,gap:undefined})),r))
 assert(!search(net.map(e=>({...e,closed:true})),r))
 assert(!search(net.map(e=>({...e,kind:'steps'})),r))
 r.profile.maxGrade=.08
 assert(search(net.map(e=>({...e,kind:'ramp',grade:.08})),r))
 assert(!search(net.map(e=>({...e,kind:'ramp',grade:.081})),r))
})
test('room routing clears furniture and cannot escape through a glass partition',()=>{
 const wall={a:[4,0],b:[4,5],r:.05}
 const graph={outer:[[[0,0],[8,0],[8,8],[0,8]]],holes:[],radius:.3,edge:{a:[1,1],b:[7,1],id:'room'}}
 const path=detour({...graph,walls:[wall]})
 assert(path.length>=3&&path.every(e=>!touches(e.a,e.b,wall,.3)))
 assert.deepEqual(detour({...graph,walls:[{...wall,b:[4,8]}]}),[])
})
