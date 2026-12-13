import test from 'node:test'
import assert from 'node:assert/strict'
import {data,where,phys,ground} from './world.mjs'
import {walk,floor} from './routes.mjs'
import {local,segments} from '../src/geo.ts'
import {icefieldEntrance as f} from '../src/grounds.ts'

const l=where('CIF'),r=floor(l,1),fh=where('FH')
const outside=world=>{world.outdoor=phys.outdoor}
const close=(a,b,tolerance)=>assert.ok(Math.abs(a-b)<tolerance,a+' vs '+b)

test('six Columbia Icefield doors and both Field House approaches connect in both directions',()=>{
  assert.equal(l.doors.length,6)
  assert.equal(fh.doors.length,2)
  for(const [x,z] of [[-505.04,-610.34],[-541.17,-581.47],[-514.63,-624.52],
    [-490.13,-563.04],[-571.58,-568.57],[-474.84,-618.16],[-585.08,-568.22],[-599.24,-546.19]]){
    const hall=x< -580?fh:l,room=floor(hall,1)
    const d=hall.doors.find(e=>Math.hypot(x-e.x,z-e.z)<.21)
    assert.ok(d,[x,z].join())
    close(phys.height(d.x,d.z),room.y,.069)
    close(ground.at(d.x,d.z),room.y,.181)
    const mark=t=>[...room.toRoom(local(d.x,d.z,d.yaw,0,t)),...(t<0?[hall.b.ref,1]:[])]
    walk([mark(1.786),mark(-2.096),mark(1.786)],1,outside)
  }
})

test('both raised stairs and the covered inner stair meet the south parking aisle',()=>{
  // Independent spot elevations along each stair from the spring laser.
  for(const [x,z,y] of [[13.84,54.68,15.48],[13.84,55.82,15.03],[13.84,56.96,14.39],
    [13.84,58.1,14.19],[13.84,59.81,13.43],[13.84,61.52,12.7],[13.84,63.8,12.61],
    [30.84,45.56,15.29],[30.84,54.68,15.27],[30.84,56.39,14.47],[30.84,58.1,13.97],
    [30.84,59.81,13.19],[30.84,61.52,12.52],[30.84,63.8,12.47]]){
    close(phys.height(...f.world(x,z)),y,.104)
  }
  for(const dx of [-.765,0,.765]){
    const u=13.843+dx
    const route=[[30.836+dx*.594,44.912],[30.836+dx*.594,62.745],[30.578,72.409],
      [14.175,72.409],[13.864,63.879],[u,62.403],[u,50.33,'CIF',1]]
    walk([...route,...route.toReversed().slice(1)],1,outside)
  }
})

test('footpaths around the Icefield follow grade outside the three stair segments',()=>{
  let length=0,flights=0
  for(const path of data.streets){
    if(!['foot','approach','steps'].includes(path.type)||path.bridge||path.sky)continue
    if(path.type==='steps'){
      const [x,z]=f.uv(...path.p[0])
      if(x>12&&x<33&&z>51&&z<57)flights++
      continue
    }
    for(const [a,,len,yaw] of segments(path.p))for(let t=.123;t<len;t+=.411){
      const at=s=>local(...a,yaw,t+s,0)
      const [x,z]=at(0),[u,v]=f.uv(x,z)
      if(u< -97||u>60||v< -45||v>70)continue
      assert.ok(!phys.blocked(x,phys.height(x,z)+.137,z,.289,1.644),[x,z].join())
      if(v<60.95||v>61.87||Math.min(Math.abs(u-13.84),Math.abs(u-30.84))>2)
        assert.ok(Math.abs(phys.height(...at(.651))-phys.height(...at(-.651)))<.245,[u,v].join())
      length+=.411
    }
  }
  assert.ok(length>250)
  assert.equal(flights,3)
})
