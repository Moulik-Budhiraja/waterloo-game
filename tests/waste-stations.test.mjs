import test from 'node:test'
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {loadImage} from '@napi-rs/canvas'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {Box3,Vector3,Raycaster,Mesh,MeshBasicMaterial,DoubleSide} from 'three'
import {WasteStations,streams,wasteSize} from '../src/waste-stations.ts'
import {wasteSites} from '../src/waste-sites.ts'
import {data,plan,phys,site} from './world.mjs'

globalThis.self??=globalThis
globalThis.createImageBitmap??=async blob=>loadImage(Buffer.from(await blob.arrayBuffer()))
const bytes=await readFile(new URL('../public/assets/waste-station.glb',import.meta.url))
const load=async()=>(await new GLTFLoader().parseAsync(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.length),'')).scene
const make=async(slope=()=>0)=>{
  const outdoor={box:()=>[{top:1},{top:1},{top:1},{top:1}]}
  const w=new WasteStations({plan:{terrain:{at:slope}},outdoor},new MeshBasicMaterial({side:DoubleSide}))
  for(const s of wasteSites)assert.ok(w.site(...s.from))
  w.adopt(await load());return w
}
const visible=w=>w.group.children.filter(m=>m.visible).map(m=>m.name.slice(6)+':'+m.count).sort()
const near=(a,b,e,message)=>assert.ok(Math.abs(a-b)<e,`${message}: ${a} is not ${b}`)

test('the station keeps the published size and real openings into each bag',async()=>{
  assert.ok(bytes.length<450000)
  const w=await make(),s=w.stations.get('tatham'),copy=w.take('tatham')
  copy.position.set(0,0,0);copy.quaternion.identity();copy.updateMatrixWorld(true)
  const box=new Box3().setFromObject(copy),body=new Box3().setFromObject(w.group.getObjectByName('Waste far'))
  near(box.max.y,wasteSize.front,.002,'height');near(box.min.y,0,.001,'ground contact')
  near(box.max.z-box.min.z,wasteSize.depth,.012,'depth')
  // Only the bolted corner angles stand outside the published width.
  near(box.max.x-box.min.x,wasteSize.width,.07,'width with anchors')
  assert.ok(body.max.x-body.min.x<=wasteSize.width+.001)
  copy.traverse(o=>{if(o instanceof Mesh)o.material=new MeshBasicMaterial({side:DoubleSide})})
  for(const [i,stream] of streams.entries()){
    const x=(i-1)*(wasteSize.width-.061)/3,ray=new Raycaster()
    const hit=(u,y)=>{ray.set(new Vector3(x+u,y,1),new Vector3(0,0,-1));return ray.intersectObject(copy,true)[0].point.z}
    // A 31 x 14.6 cm slot: clear inside the edges, solid just outside.
    for(const u of [-.147,0,.147])for(const y of [.943,1.075])assert.ok(hit(u,y)<.2,`${stream} slot is blocked at ${u},${y}`)
    for(const [u,y] of [[-.163,1.01],[.163,1.01],[0,.925],[0,1.09]])assert.ok(hit(u,y)>.2,`${stream} slot is too large`)
    // Something dropped just inside the slot lands in the bag.
    ray.set(new Vector3(x,.95,.02),new Vector3(0,-1,0))
    const bag=ray.intersectObject(copy,true)[0]
    assert.equal(bag.object.name,'Liner'+stream);assert.ok(bag.point.y<.2)
  }
  assert.equal(s.present,false)
})

test('doors, lid, bags and the whole station open, come off and return',async()=>{
  const w=await make(),s=w.stations.get('tatham')
  w.update(s.x,s.z)
  assert.deepEqual(visible(w),['far:1','labels:1','whole:1'])
  assert.ok(w.set('tatham',{lid:2,bins:{Garbage:{door:1},Papers:{attached:false},Recycling:{liner:false}}}))
  assert.equal(s.lid,1);w.update(s.x,s.z)
  assert.deepEqual(visible(w),['bagGarbage:1','bagPapers:1','doorGarbage:1','doorRecycling:1','far:1','labelGarbage:1','labelRecycling:1','lid:1','shell:1'])
  assert.ok(w.set('tatham',{lid:0,bins:{Garbage:{door:0},Papers:{attached:true},Recycling:{liner:true}}}))
  w.update(s.x,s.z);assert.deepEqual(visible(w),['far:1','labels:1','whole:1'])
  w.set('tatham',{present:false});w.update(s.x,s.z)
  assert.deepEqual(visible(w),['far:1']);assert.ok(s.barriers.every(b=>b.top<0));assert.equal(w.take('tatham'),undefined)
  w.set('tatham',{present:true});assert.ok(s.barriers.every(b=>b.top===s.top))
  w.update(s.x+30,s.z);assert.ok(visible(w).every(n=>n.startsWith('far')))
  assert.equal(w.set('nowhere',{lid:1}),false);assert.equal(w.site(152.98,122.65),false)
})

test('both stations stand clear in the game and can be used from the front',async()=>{
  site.waste.adopt(await load())
  assert.equal(site.waste.stations.size,wasteSites.length)
  for(const s of site.waste.stations.values()){
    assert.ok(data.props.some(p=>p[2]==='bin'&&p[0]===s.site.from[0]&&p[1]===s.site.from[1]))
    assert.equal(plan.at(s.x,s.z),undefined)
    for(const u of [-.75,0,.75])for(const v of [-.22,.22]){
      const c=Math.cos(s.site.yaw),q=Math.sin(s.site.yaw)
      near(plan.terrain.at(s.x+u*c+v*q,s.z+v*c-u*q),s.y,.05,s.id+' foot')
    }
    for(const k of streams){
      const a=site.waste.anchors(s.id,k),{x,z}=a.service,y=phys.height(x,z)
      assert.ok(!phys.blocked(x,y+.04,z,.29,1.74),s.id+' '+k+' service point')
      near(a.opening.y-s.y,1.009,.03,'opening height')
      // Facing points from the worker to the slot.
      near(Math.atan2(a.opening.x-x,a.opening.z-z),Math.atan2(Math.sin(a.facing),Math.cos(a.facing)),.05,'facing')
    }
    const y=phys.height(s.x,s.z)
    assert.ok(phys.blocked(s.x+.3*Math.sin(s.site.yaw),y+.04,s.z+.3*Math.cos(s.site.yaw),.29,1.74),'solid')
  }
})
