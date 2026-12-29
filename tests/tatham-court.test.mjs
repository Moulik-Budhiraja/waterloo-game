import {pavingMasks} from '../src/paving-rings.ts'
import test from 'node:test'
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {Box3,Vector3} from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {alongEast,alongNorth,courtConcrete,courtGround,courtMask,courtPaving,rings,strip} from '../src/tatham-court.ts'
import {rackR,ringPath} from '../src/cycle-parking.ts'
import {lawnAt} from '../src/grass.ts'
import {floorType} from '../src/sound.ts'
import {Walker} from '../src/physics.ts'
import {data,phys,plan,site} from './world.mjs'

globalThis.self??=globalThis
const station=site.waste.stations.get('tatham')
const clear=(a,b)=>{
  const n=Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/.05)
  for(let i=0;i<=n;i++){
    const x=a[0]+(b[0]-a[0])*i/n,z=a[1]+(b[1]-a[1])*i/n
    if(phys.blocked(x,phys.height(x,z)+.04,z,.29,1.74))return [x,z]
  }
  return true
}

test('the station stands on a concrete strip that turns round the lawn corner',()=>{
  const c=Math.cos(station.site.yaw),q=Math.sin(station.site.yaw)
  for(const u of [-.78,.78])for(const v of [-.24,.24])
    assert.equal(courtGround(station.x+u*c+v*q,station.z+v*c-u*q),'concrete')
  // Along both arms: pavers, then 1.73 m of concrete, then lawn.
  for(const [along,ends] of [[alongEast,[2.5,6,13]],[alongNorth,[2.5,6,12]]])for(const s of ends){
    assert.deepEqual([-.1,.1,strip.width-.1,strip.width+.1].map(t=>courtGround(...along(s,t))),['pavers','concrete','concrete','lawn'])
  }
  // The reported fault: four metres along the racks, lawn began 3.8 m behind
  // the station's centre line. The aerial has about 1 m.
  const t=s=>{for(let v=0;v<6;v+=.02)if(courtGround(...alongEast(s,.68+v))==='lawn')return v}
  assert.ok(Math.abs(t(5)-1.05)<.1,'lawn starts '+t(5))
  assert.ok(lawnAt(phys,...alongEast(5,2.2))&&lawnAt(phys,...alongNorth(6,2.2)),'turf reaches the new edge')
  assert.ok(!lawnAt(phys,...alongEast(5,1.5))&&!lawnAt(phys,...alongEast(5,-1)))
  assert.equal(floorType(plan.terrain,...alongEast(5,2.5)),'grass')
  assert.equal(floorType(plan.terrain,...alongEast(5,1)),'paving')
  assert.doesNotMatch(pavingMasks(courtMask).body+courtPaving+courtConcrete,/NaN|undefined|--\d/)
})

test('eight rings keep the fitted size, stand on the strip and leave room to pass',async()=>{
  assert.equal(rings.length,8)
  assert.equal(site.parking.racks.R.length,8)
  const bytes=await readFile(new URL('../public/assets/racks.glb',import.meta.url))
  const {scene}=await new GLTFLoader().parseAsync(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.length),'')
  scene.updateMatrixWorld(true)
  for(const name of ['RackR','RackRFar']){
    const b=new Box3().setFromObject(scene.getObjectByName(name)),s=b.getSize(new Vector3())
    assert.ok(Math.abs(s.z-rackR.width)<.012&&Math.abs(b.max.y-rackR.height)<.012,name+' '+s.toArray())
    assert.ok(b.min.y<0&&b.min.y>-.02,'legs enter the concrete')
  }
  assert.ok(Math.abs(Math.max(...ringPath.map(p=>p.y))+rackR.tube-rackR.height)<.002)
  for(const [i,[x,z,yaw]] of rings.entries()){
    for(const v of [-.32,0,.32])assert.equal(courtGround(x+v*Math.sin(yaw),z+v*Math.cos(yaw)),'concrete','ring '+i)
    assert.ok(phys.blocked(x,phys.height(x,z)+.04,z,.1,1.74),'ring '+i+' is solid')
    assert.ok(Math.abs(site.parking.racks.R[i].matrix.elements[13]-plan.terrain.at(x,z))<.02)
  }
  for(const [a,b] of [[0,1],[3,4],[5,6]])assert.ok(Math.abs(Math.hypot(rings[a][0]-rings[b][0],rings[a][1]-rings[b][1])-1.365)<.01)
  // A person can walk between two rings from the pavers to the lawn.
  for(const s of [2.22+.68,2.22+3*1.365+.68])assert.equal(clear(alongEast(s,-.8),alongEast(s,2.6)),true)
})

test('people walk past in both directions, to the door and to the kerb',()=>{
  const routes=[
    [alongEast(-1,-.7),alongEast(13.5,-.7)],   // between the station and the kerb
    [alongEast(-1,-1.6),alongEast(9.5,-1.6)],  // beside the parking kerb
    [alongNorth(-1,-.7),alongNorth(12.4,-.7)], // along the north arm
    [alongEast(-1,-1),[76.4,122.2]],           // corner to the entrance
    [alongNorth(12,-1.2),[76.4,122.2]]         // north walk to the entrance
  ]
  for(const [i,[a,b]] of routes.entries()){
    assert.equal(clear(a,b),true,'route '+i);assert.equal(clear(b,a),true,'return '+i)
  }
  assert.notEqual(clear(alongEast(.98,-1.2),alongEast(.98,2.6)),true,'the station still blocks a straight crossing')
  // The player's own movement: 14 m past the station each way, and a stop at
  // its front when walking straight into it.
  const go=(a,b,seconds)=>{
    const w=new Walker(),yaw=Math.atan2(a[0]-b[0],a[1]-b[1])
    w.teleport(a[0],phys.height(...a),a[1],yaw)
    for(let i=0;i<seconds*60;i++)w.tick(1/60,{forward:1,right:0,jump:false,run:false},yaw,phys)
    return [w.x,w.z]
  }
  const passed=(a,b)=>{
    const [x,z]=go(a,b,12),l=Math.hypot(b[0]-a[0],b[1]-a[1])
    return ((x-a[0])*(b[0]-a[0])+(z-a[1])*(b[1]-a[1]))/l>=l
  }
  const [a,b]=routes[0];assert.ok(passed(a,b)&&passed(b,a))
  const [x,z]=go(alongEast(.98,-1.6),alongEast(.98,3),6)
  assert.ok(Math.hypot(x-station.x,z-station.z)<.75&&courtGround(x,z)!=='lawn','walked through the station')
})

test('only Tatham Centre changes',()=>{
  const other=site.waste.stations.get('physics')
  assert.equal(courtGround(other.x,other.z),undefined)
  for(const p of [[110,118],[78.9,110],[90,105],[86,134]])assert.equal(courtGround(...p),undefined)
  // The two mapped benches stood on bare lawn and path. Four measured ones replace them.
  const near=site.furniture.items.filter(f=>Math.hypot(f.x-station.x,f.z-station.z)<20)
  assert.deepEqual(near.map(f=>f.model).sort(),['Backed','Backed','Backless','Backless'])
  for(const f of near)assert.ok(Math.hypot(f.x-96.42,f.z-115.79)>3)
  assert.ok(data.props.some(p=>p[0]===96.42&&p[2]==='bench'))
  const lamps=site.lamps.filter(l=>Math.hypot(l.x-station.x,l.z-station.z)<12)
  assert.equal(lamps.length,1)
  assert.equal(courtGround(lamps[0].x,lamps[0].z),'lawn')
})
