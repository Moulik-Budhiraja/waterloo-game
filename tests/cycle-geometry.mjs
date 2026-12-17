import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js'
import {Box3,Vector3} from 'three'
import fs from 'node:fs'
import assert from 'node:assert/strict'
const glb=fs.readFileSync('public/cycles.glb')
const {scene}=await new GLTFLoader().parseAsync(glb.buffer.slice(glb.byteOffset,glb.byteOffset+glb.length),'')
scene.updateMatrixWorld(true)
const part=name=>scene.getObjectByName(name)
const bounds=name=>new Box3().setFromObject(part(name),true)
const length=bounds('moto').getSize(new Vector3()).z
const base=part('motoFront').position.distanceTo(part('motoRear').position)
console.log({length,base})
assert.ok(Math.abs(length-2.205)<.001&&Math.abs(base-1.49)<.001)
for(const side of ['L','R']){
 const peg=bounds('PassengerPeg'+side),boot=bounds('GuestBoot'+side)
 assert.ok(Math.abs(boot.min.y-peg.max.y)<.001&&boot.intersectsBox(peg.clone().expandByScalar(.001)))
 assert.ok(peg.distanceToPoint(part('DriverPeg'+side).position)>.3)
}
// Separate the complete meshes along the upward normal of the sloping pipe.
const normal=new Vector3(0,.76,-.116).normalize()
function projected(name){
 const mesh=part(name),a=mesh.geometry.attributes.position,v=new Vector3(),values=[]
 for(let i=0;i<a.count;i++)values.push(v.fromBufferAttribute(a,i).applyMatrix4(mesh.matrixWorld).dot(normal))
 return values
}
const gap=Math.min(...projected('GuestBootR'))-Math.max(...projected('Muffler'))
console.log({gap})
assert.ok(gap>.02)
assert.ok(bounds('Plate').min.z>bounds('motoRear').max.z)
assert.ok(Math.abs(bounds('motoSeat').max.y-.69)<.001)
for(const [end,width,diameter] of [['Front',.13,.296],['Rear',.15,.240]]){
 const disc=bounds('moto'+end+'Disc').getSize(new Vector3())
 for(const d of [disc.y,disc.z])assert.ok(Math.abs(d-diameter)<.001)
 const w=bounds('moto'+end+'Tire').getSize(new Vector3()).x
 console.log(end,w);assert.ok(Math.abs(w-width)<.001)
}
