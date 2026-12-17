import test from 'node:test'
import assert from 'node:assert/strict'
import {blockWall,exitSign,heater,upperGlass} from '../src/eng-earth-lobby.ts'
import {domtarDoors,landing} from '../src/eng-earth-door.ts'
import {domtarFloor} from '../src/eng-east-plan.ts'
import {where} from './world.mjs'
import {floor,walk} from './routes.mjs'

const l=where('EIT')
// Every flat upward quad in a floor's batch, as [x0,z0,x1,z1,y].
function treads(r){
  const P=r.m.positions,N=r.m.normals,out=[]
  for(let i=0;i+11<P.length;i+=12){
    if(N[i+1]<.99)continue
    const q=[0,3,6,9].map(k=>P.slice(i+k,i+k+3))
    if(Math.max(...q.map(v=>v[1]))-Math.min(...q.map(v=>v[1]))>1e-4)continue
    const x=q.map(v=>v[0]),z=q.map(v=>v[2])
    out.push([Math.min(...x),Math.min(...z),Math.max(...x),Math.max(...z),q[0][1]])
  }
  return out
}

test('the landing is drawn right up to the window, where people can walk',()=>{
  const r=floor(l,1),tops=treads(r)
  for(let x=-26.85;x<-19.95;x+=.23)for(let z=57.6;z<59.2;z+=.19){
    if(x>-22.1&&x<-21.7)continue
    assert.equal(domtarFloor(x,z),landing)
    assert.ok(tops.some(([a,b,c,d,y])=>x>=a&&x<=c&&z>=b&&z<=d&&Math.abs(y-landing)<.02),'hole at '+[x.toFixed(2),z.toFixed(2)])
  }
})

test('the heater stands on the landing in front of the glass and stops a walker',()=>{
  const r=floor(l,1),world=(u,v)=>r.world(u,v)
  assert.ok(heater.high-heater.low>.25&&heater.high<.45)
  for(const u of [-26,-24,-22.6]){
    const [x,z]=world(u,(heater.back+heater.front)/2)
    assert.ok(r.barriers.blocked(x,r.y+landing+.17,z,.2,1.6))
    const [a,b]=world(u,heater.front+.32)
    assert.ok(!r.barriers.blocked(a,r.y+landing+.17,b,.25,1.6),'room to stand at the window')
  }
})

test('the block wall meets the door frame and leaves the way through clear',()=>{
  const opening=domtarDoors.x+domtarDoors.w/2
  assert.ok(blockWall.face-opening>.03&&blockWall.face-opening<.08)
  // Hugging the wall, both ways, from the stair to the vestibule.
  const line=[[-20.6,66.9],[-20.21,64.6],[-20.21,60.1],[-20.5,58.2]].map(p=>[...p,'EIT',1])
  walk(line,1);walk(line.slice().reverse(),1)
})

test('level 2 has glass over the doors under a solid bulkhead',()=>{
  const r=floor(l,2),P=r.m.positions,{left,right,z,head}=upperGlass
  const x=(left+right)/2
  // No opaque quad facing the foyer across the middle of the pane.
  for(let i=0;i+11<P.length;i+=12){
    const q=[0,3,6,9].map(k=>P.slice(i+k,i+k+3)),span=a=>[Math.min(...q.map(v=>v[a])),Math.max(...q.map(v=>v[a]))]
    const [X,Y,Z]=[0,1,2].map(span)
    if(Z[0]<z-.2||Z[1]>z+.2||X[0]>x||X[1]<x)continue
    assert.ok(Y[1]<.1||Y[0]>head-.06,'opaque at '+Y)
  }
  const [a,b]=r.world(x,z)
  assert.ok(r.barriers.blocked(a,r.y+.17,b,.1,1.6),'glass still stops people')
  // The sign hangs on the beam, centred on the doors.
  assert.ok(Math.abs(exitSign.x-domtarDoors.x)<.02&&exitSign.y-exitSign.h/2>2.7)
})
