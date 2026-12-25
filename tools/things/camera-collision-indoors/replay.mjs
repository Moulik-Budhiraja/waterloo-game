// Re-run the collision component against recorded room poses without a GPU.
// node tools/things/camera-collision-indoors/replay.mjs /path/to/capture
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {join} from 'node:path'
import {PerspectiveCamera,Vector3} from 'three'
import {where,plan,labels} from '../../../tests/world.mjs'
import {floor,SimulatedRooms} from '../../../tests/routes.mjs'
import {Physics} from '../../../src/physics.ts'
import {Resolver} from '../../../src/things/camera-collision-indoors/resolve.ts'
import {penetration} from '../../../src/things/camera-collision-indoors/verify.ts'

const tan=Math.tan(34*Math.PI/180),aspect=16/9
for(const name of ['office','lounge','hall','cap','again']){
  const physics=new Physics(plan),rooms=new SimulatedRooms(physics,labels)
  const room=name==='office'?floor(where('SLC'),2):floor(where('CGR'),3)
  rooms.enter(room)
  const solver=new Resolver(plan),camera=new PerspectiveCamera(68,aspect,.052,1250)
  const data=JSON.parse(readFileSync(join(process.argv[2],name+'.json')))
  const arms=[]
  for(const row of data){
    const f=new Vector3(...row.ray),right=new Vector3(-f.z,0,f.x).normalize(),up=right.clone().cross(f)
    const eye=new Vector3(...row.requested),pivot=new Vector3(...row.pivot)
    const anchor=pivot.clone().addScaledVector(up,-.18*3.35*tan)
    physics.walkY=row.feet[1]
    // The two probes are .15 m apart at the same depth. Recover the actual
    // head from its projection, leaving the neck as an estimated guard.
    const [p,l,r]=row.head,z=.15/((r.x-l.x)*2*aspect*tan)
    const head=new Vector3(...row.eye).addScaledVector(f,z)
      .addScaledVector(up,(1-2*p.y)*tan*z).addScaledVector(right,(2*p.x-1)*aspect*tan*z)
    const neck=head.clone().setY(head.y-.133)
    const q={anchor,head,pivot,eye,direction:f,distance:3.35,side:.42,aspect,field:68,near:.052,dt:1/60,snap:row.tick===0}
    const t=row.tick
    const cap=['cap','again'].includes(name)&&(t<=6||t>11&&t<=18||name==='again'&&t>33&&t<=39)
    const max=physics.cameraLimit(...anchor.toArray(),...f.clone().negate().toArray(),cap?1.85:3.35)
    const {result,state}=solver.solve(q,max,physics,room,neck)
    camera.position.copy(result.eye)
    camera.lookAt(result.eye.clone().add(f))
    camera.updateMatrixWorld()
    assert.equal(penetration({camera,rooms,physics,plan}),null,name+' lens '+t)
    assert(result.visible&&state.head[0].seen&&state.head.filter(p=>p.seen).length>=4,name+' head '+t)
    const expected=name==='hall'?3.35:row.arm
    assert(Math.abs(result.distance-expected)<.001,name+' arm '+t+' '+result.distance+' vs '+expected)
    arms.push(result.distance)
  }
  console.log(name,arms.length,Math.min(...arms),Math.max(...arms))
}
