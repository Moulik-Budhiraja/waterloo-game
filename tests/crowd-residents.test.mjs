import test from 'node:test'
import assert from 'node:assert/strict'
import {Group} from 'three'
import {Crowd} from '../src/crowd.ts'
import {local} from '../src/geo.ts'
import {deck} from '../src/light-rail.ts'
import {Room} from '../src/room.ts'
import {buildInterior} from '../src/interiors.ts'
import {clerk,evacuation,incident,Repairs,shop} from '../src/repairs.ts'
import {footprint} from '../src/things/level-of-detail/area.ts'
import {residents} from '../src/things/level-of-detail/residents.ts'

function drawing(crowd,player){
  crowd.createBody=()=>({
    group:new Group(),ambient:{},footShade:{},
    bones:Object.fromEntries(['Spine','Chest','Head'].map(k=>[k,{rotation:{x:0,y:0,z:0}}])),
    resident(){return this},outfit(){},
    pose(q,floor,detail,action){this.q={...q,action}}
  })
  return residents(crowd,footprint(player))
}

function crowded(transit){
  const player={x:500,y:0,z:-630,elapsed:1}
  const plan={data:{areas:[],blocks:[],streets:[]},floor:()=>0}
  const crowd=new Crowd({plan},[],true,transit,100000)
  const extras=drawing(crowd,player)
  for(let i=0;i<26;i++){
    const x=player.x+i%6,z=player.z+Math.floor(i/6)
    crowd.seats.add({id:120000+i,x,y:0,z,a:0,action:'seated'},x,z,73)
  }
  function select(){
    crowd.find(player,{live:new Map()})
    assert.equal(crowd.selected.length,26)
    extras.update(player.elapsed)
  }
  return {crowd,player,extras,select}
}

test('an encounter takes precedence over the paused route outside the actor pool',()=>{
  const {crowd,player,extras,select}=crowded()
  const route={tag:17,path:[[510,-631],[510,-621]],times:[0,10],points:2,span:10,speed:1,time:0,priority:0}
  crowd.walks.grid.add(route,player.x,player.z)
  const f={id:17,route,x:527,y:2,z:-630,a:.8,mode:'run',phase:3,speed:.75,hits:1,impact:1}
  crowd.encounters.active.set(f.id,f)
  select()
  const {person}=extras.live.get(f.id)
  const check=()=>{
    const {x,y,z,heading,phase,moving,running,action}=person.q
    assert.deepEqual([x,y,z,heading,phase,moving,running,action],[f.x,f.y,f.z,f.a,f.phase,f.speed,1,'walk'])
  }
  check()
  assert.equal(person.bones.Head.rotation.y,.46)
  const paused=structuredClone(route)
  Object.assign(f,{x:527.4,a:.9,phase:4,speed:.9})
  extras.update(1.1)
  check()
  crowd.encounters.active.delete(f.id)
  extras.update(1.2)
  assert.deepEqual([person.q.x,person.q.y,person.q.z,person.q.running],[510,0,-629.8,0])
  assert.deepEqual(route,paused)
})

test('overflow ION riders follow their own car between crowd selections',()=>{
  const poses=Array.from({length:5},(_,i)=>({x:520+i*5,y:1,z:-630,a:0,grade:0}))
  const train={dir:1,near:true,poses}
  const {crowd,player,extras,select}=crowded({trains:[train]})
  select()
  const passenger=crowd.riders[1],driver=crowd.riders[0]
  const original=passenger.x
  function check(r){
    const {part,u,v,heading,driver}=r.seat,p=train.poses[part]
    const [x,z]=local(p.x,p.z,p.a,u,v)
    const {q}=extras.live.get(r.id).person
    assert.deepEqual([q.x,q.y,q.z,q.heading,q.action],[x,p.y+deck+u*p.grade+(driver?.495:.044),z,p.a+heading,'seated'])
  }
  check(passenger)
  train.poses=poses.map(p=>({...p,x:p.x+1.2}))
  extras.update(player.elapsed+.2)
  check(passenger)
  train.poses[0]={x:521.25,y:1.1,z:-629.98,a:.04,grade:.02}
  train.poses[4]={x:541.26,y:1.2,z:-630.01,a:-.02,grade:-.01}
  extras.update(player.elapsed+.21)
  check(passenger)
  check(driver)
  assert.equal(passenger.x,original)
})

test('the evacuating Lester clerk keeps walking outside the mobile pool',async()=>{
  const {plan,phys,labels,venues}=await import('./world.mjs')
  const x=510.6,z=-598.4,p={x,z,y:plan.floor(x,z),elapsed:44}
  const crowd=new Crowd(phys,[],true),extras=drawing(crowd,p)
  // At Now Tea during the dinner shift, Bea takes one of the 26 slots.
  crowd.reserved=1
  const rooms={live:new Map(),phys:{plan}}
  const lester={...incident(),seconds:9.9}
  const repairs=new Repairs({crowd,p,life:{},state:{data:{lester},save(){}}},rooms)
  for(const l of venues){
    if(!l.b.shop||!l.doors.some(d=>Math.hypot(d.x-x,d.z-z)<60))continue
    const room=new Room(l,plan,labels,1)
    if(l.b.id===shop)room.repair='fire'
    buildInterior(room)
    rooms.live.set(l,room)
  }
  crowd.find(p,rooms,19.5)
  extras.update(p.elapsed)
  const {person}=extras.live.get(clerk)
  repairs.tick(.1)
  extras.update(p.elapsed+.1)
  const {pos:[u,v],a}=evacuation(0,lester.seconds)
  const q=person.q
  assert.deepEqual([q.x,q.y,q.z,q.heading],[u,plan.floor(u,v),v,a])
  assert.deepEqual([q.action,q.moving,q.phase],['walk',1,q.elapsed*6])
  repairs.tick(.11)
  extras.update(p.elapsed+.21)
  assert.deepEqual([person.q.action,person.q.moving],['talk',0])
})
