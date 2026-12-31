import test from 'node:test'
import assert from 'node:assert/strict'
import {PerspectiveCamera} from 'three'
import {Crowd} from '../src/crowd.ts'

function walkers(xs,{adjust=(x,y,z)=>[x,z],wall=false,water=false,blocked=false}={}){
  const floors=[]
  const plan={
    data:{areas:[],blocks:[],streets:[]},
    at:()=>wall,
    floor(x,z){floors.push([x,z]);return x+z}
  }
  const crowd=new Crowd({plan,vehicles:{adjust},wet:()=>water,blocked:()=>blocked},[],false,undefined,0)
  crowd.next=1
  crowd.selected=xs.map(([x,z],id)=>{
    const person={ambient:{},group:{scale:{y:1}},pose(){},footShade:{}}
    const route={path:[[x,z],[x,z+1]],times:[0,1],points:2,time:0,speed:1,span:1}
    return {actor:{person},id,route}
  })
  crowd.tick({x:0,y:0,z:10,elapsed:0},{},new PerspectiveCamera())
  return {points:crowd.selected.map(r=>[r.x,r.y,r.z]),floors}
}

test('walkers resolve close contacts in order and respect blocked escape routes',()=>{
  const points=positions=>walkers(positions).points
  assert.deepEqual(points([[0,0],[0,0]]),[[0,0,0],[.52,.52,0]])
  assert.deepEqual(points([[0,0],[.52,0],[0,.52]]),[[0,0,0],[.52,.52,0],[0,.52,.52]])
  assert.deepEqual(points([[0,0],[.4,.4]]),[[0,0,0],[.4,.8,.4]])
  const [,,[x,y,z]]=points([[0,0],[1,0],[.1,0]])
  assert.equal(x,.48)
  assert.equal(y,x)
  assert.equal(z,0)
  assert.deepEqual(walkers([[0,0],[.1,.2]],{blocked:true}).points[1],[.1,.1+.2,.2])
})

test('only a vehicle push to a safe position changes the pedestrian floor',()=>{
  const positions=[[1,2]],adjust=(x,y,z)=>[x+3,z+2]
  assert.deepEqual(walkers(positions),{points:[[1,3,2]],floors:[[1,2]]})
  assert.deepEqual(walkers(positions,{adjust}),{points:[[4,8,4]],floors:[[1,2],[4,4]]})
  for(const obstacle of [{wall:true},{water:true}]){
    assert.deepEqual(walkers(positions,{adjust,...obstacle}),{points:[[1,3,2]],floors:[[1,2]]})
  }
})
