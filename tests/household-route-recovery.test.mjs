import test from 'node:test'
import assert from 'node:assert/strict'
import {action,clock,distance,liftReady,path,recover,start} from '../src/household.ts'
import {bookParcel} from '../src/neighbours.ts'
import {Bounds} from '../src/physics.ts'

for(const [offset,legacyGap] of [[0],[-.35],[.35],[.35,.722546665],[-.35,.729891139]])
test(`Ivo recovers a dropped box on the route (offset ${offset}, ${legacyGap?'legacy stall':'fresh'})`,()=>{
  const local={year:2026,month:12,day:17,dayOfWeek:4,minute:1022}
  let s=start(local)
  clock(s,local)
  assert.ok(action(s,'accept',s.revision))
  // Ground state after loseGrip, before the player's pickup window expires.
  const box={x:(path[1].x+path[2].x)/2+offset,z:(path[1].z+path[2].z)/2}
  s.position=s.ground=box
  clock(s,{...local,minute:1040})
  assert.equal(s.phase,'retry')
  const phys={walls:new Bounds(),height:()=>0},parcel=bookParcel(phys)
  parcel.reset();parcel.place(box.x,0,box.z)
  const dt=1/60,contacts=[]
  let obstructed=false,waiting=true,elapsed=0,attempts=0
  const blocked=q=>obstructed||phys.parcels.blocked(q.x,.15,q.z,.26,1.6)
  function ready(lifting){
    attempts++
    if(lifting){
      assert.equal(s.target,1)
      assert.ok(distance(s.ivo,box)>=.74&&distance(s.ivo,box)<=.94)
      assert.equal(s.inventory.books,'p0003')
      if(waiting)return false
    }else assert.ok(distance(s.ivo,path[6])<.001)
    elapsed+=dt
    if(!liftReady(elapsed))return false
    contacts.push(lifting);elapsed=0
    return true
  }
  const step=(free=true)=>recover(s,dt,free,blocked,ready)
  if(legacyGap){
    // Intersect the old stopping radius with the inbound segment on the porch side.
    const length=distance(path[1],path[2]),dx=(path[2].x-path[1].x)/length,dz=(path[2].z-path[1].z)/length
    const along=dx*offset+Math.sqrt(legacyGap**2-(dz*offset)**2)
    s.target=1
    s.ivo={x:box.x-offset+dx*along,z:box.z+dz*along}
    s=JSON.parse(JSON.stringify(s))
    const start={...s.ivo}
    assert.ok(Math.abs(distance(start,box)-legacyGap)<1e-9)
    assert.equal(recover(s,dt,true,q=>blocked(q)||distance(q,start)>0,ready),false)
    assert.deepEqual(s.ivo,start)
    assert.equal(step(),true)
    assert.ok(distance(start,s.ivo)<=1.42*dt)
    assert.ok(distance(s.ivo,path[2])<distance(start,path[2]))
    assert.ok(distance(s.ivo,box)>legacyGap)
    assert.equal(attempts,0)
  }
  for(let i=0;i<7200&&!attempts;i++)step()
  assert.equal(attempts,1)
  const stance={...s.ivo}
  s=JSON.parse(JSON.stringify(s))
  assert.equal(step(false),false)
  obstructed=true
  assert.equal(step(),false)
  assert.equal(attempts,1)
  obstructed=false
  for(let i=0;i<120;i++)step()
  assert.deepEqual(s.ivo,stance)
  assert.equal(s.phase,'retry')
  waiting=false
  for(let i=0;i<103;i++)step()
  assert.equal(s.phase,'retry')
  step()
  assert.equal(s.phase,'primary')
  assert.equal(s.inventory.books,'p0001')
  assert.equal(s.target,2)
  assert.equal(s.next,2)
  assert.deepEqual(s.position,stance)
  parcel.reset();s.ground=null
  step()
  assert.ok(distance(s.ivo,path[2])<distance(stance,path[2]))
  for(let i=0;i<7200;i++)step()
  assert.equal(s.phase,'delivered')
  assert.equal(s.inventory.books,'porch')
  assert.equal(s.receipt.helper,'p0001')
  assert.deepEqual(contacts,[true,false])
})
