import test from 'node:test'
import assert from 'node:assert/strict'
import {Group} from 'three'
import {Crowd} from '../src/crowd.ts'
import {footprint} from '../src/things/level-of-detail/area.ts'
import {residents} from '../src/things/level-of-detail/residents.ts'

function crowded(transit){
  const player={x:500,y:0,z:-630,elapsed:1}
  const plan={data:{areas:[],blocks:[],streets:[]},floor:()=>0}
  const crowd=new Crowd({plan},[],true,transit,100000)
  crowd.createBody=()=>({
    group:new Group(),ambient:{},footShade:{},
    bones:Object.fromEntries(['Spine','Chest','Head'].map(k=>[k,{rotation:{x:0,y:0,z:0}}])),
    resident(){return this},outfit(){},
    pose(q,floor,detail,action){this.q={...q,action}}
  })
  const extras=residents(crowd,footprint(player))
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
