import test from 'node:test'
import assert from 'node:assert/strict'
import {phys,where,interior,navigation} from './world.mjs'
import {actions,approaches} from './activity.mjs'
import {walk} from './routes.mjs'
import {storeys} from '../src/room.ts'
import {inRing} from '../src/geo.ts'
import {galleryTop} from '../tools/city-gallery-verify.mjs'

const gallery=where('CCGG')

test('gallery roof sections agree with independent national elevation samples',()=>{
  const b=gallery.b
  assert.deepEqual(storeys(gallery),[1])
  // World x,z and surface elevations. Check both pitches, the flat
  // offices, the round lantern, the tall tower and the lower front bay.
  for(const [x,z,h] of [[1264.36,583.47,3.74],[1275.53,568.44,4.43],[1280.62,573.2,4.83],
    [1268.61,545.26,2.9],[1272.12,546.69,3.37],[1280.27,545.58,4.61],[1271.27,555.74,4.93],
    [1274.43,534.38,8.56],[1278.07,531.56,4.1],[1274.99,591.58,4.97]]){
    assert.ok(inRing(x,z,b.p))
    assert.ok(Math.abs(galleryTop(b,x,z)-h)<.53,'Roof at '+[x,z])
  }
  // The Pollock courtyard is open to daylight. There is no public
  // walk through it in the October 2026 visitor map.
  assert.ok(!inRing(1265.44,568.23,b.p))
})

test('forecourt cylinder barriers follow both spring aerials and leave the entrance off-axis',()=>{
  const [door]=gallery.doors
  assert.ok(door.official&&Math.abs(door.x-1285.06)<.12&&Math.abs(door.z-569.26)<.12)
  const posts=[[1291.151,575.409],[1291.514,568.275],[1291.879,561.086],
    [1292.25,553.785],[1292.613,546.651],[1292.976,539.518]]
  for(const [x,z] of posts){
    const p=phys.outdoor.grid.at(x,z)?.find(w=>Math.abs(w.r-.91)<.047&&Math.hypot(w.a[0]-x,w.a[1]-z)<.214)
    assert.ok(p,'Column at '+[x,z])
    assert.ok(p.top-gallery.b.base>3.67)
  }
})

test('both stairs, the level approach and all ten visitor spaces are walkable in both directions',()=>{
  const gate=[-1.33,-3.82],hub=[-1.33,-8.236],forum=[3.168,-11.294]
  const trips=[
    [[-1.33,14.1],[-1.33,4.63],[-1.33,1.68],gate,hub],
    [[41,1.716],[31.44,1.716],[3.047,1.956],[-1.33,2.048],gate],
    [[-25.02,1.113],[-15.54,1.547],[-2.465,2.17],[-1.33,1.999],gate],
    [hub,[3.116,-8.848],forum,[9.224,-10.936],[9.11,-12.356],[8.47,-13.825],[9.192,-15.817],[11.572,-15.531],[12.426,-16.348],[13.338,-17.256]],
    [hub,[3.116,-8.848],forum,[3.565,-15.308],[6.317,-17.157],[21.54,-17.157],[29.374,-17.157],[30.956,-16.541],[31.695,-13.885],[32.535,-11.231]],
    [forum,[3.141,-13.46],[-11.97,-13.46],[-12.092,-16.383],[-18.543,-16.383]],
    [gate,[-2.716,-7.652],[-7.048,-7.652],[-7.081,-8.371],[-13.585,-8.391],[-14.148,-5.426],[-13.196,-3.154]],
    [hub,[6.414,-8.123],[6.414,-9.201],[16.611,-9.201],[16.592,-6.298],[23.682,-6.118]]
  ]
  for(const trip of trips)for(const route of [trip,trip.slice().reverse()]){
    walk(route.map(([u,v])=>v>0?[u,v]:[u,v,'CCGG',1]),1,world=>world.outdoor=phys.outdoor)
  }
  const room=interior(gallery,1),nav=navigation(room,.173)
  assert.equal(room.zones.length,10)
  const seen=new Set()
  for(let i=0;i<nav.mask.length;i++)if(nav.mask[i]===nav.main){
    const zone=room.at(...room.world(...nav.point(i)))
    if(zone)seen.add(zone)
  }
  for(const zone of room.zones)assert.ok(seen.has(zone.name),zone.name)
})

test('gallery activities are reachable, respond to a visitor and reset for the next one',()=>{
  const r=interior(gallery,1),points=actions(r)
  assert.ok(points.filter(p=>p.seat!==undefined).length>=26)
  const jobs=approaches(r,points)
  for(const {point:p,positions} of jobs){
    assert.ok(positions.length,'No approach to '+p.label+' at '+[p.x,p.z])
    if(!p.run)continue
    assert.ok(!r.barriers.blocked(p.x,p.y+.121,p.z,.29,1.64),'Interaction position '+p.label)
    assert.ok(!phys.walls.blocked(p.x,p.y+.121,p.z,.29,1.64))
  }
  const step=n=>{for(let i=0;i<n;i++)r.activity.tick(1/60,{})}
  const notes=[]
  const run=text=>{
    const action=points.find(p=>p.label===text)
    assert.ok(action?.run,text)
    action.run((...args)=>notes.push(args))
  }
  const mesh=name=>r.group.getObjectByName(name)
  const pot=mesh('Pinch pot').geometry.attributes
  const clay=()=>[pot.position.getY(pot.position.count-1),pot.color.getZ(33)]
  const initial=clay()
  run('Press the clay');step(90)
  assert.ok(clay()[0]<initial[0]-.12)
  run('Pinch up the rim');step(90)
  assert.ok(pot.position.getY(165)>.27)
  run('Colour the bowl');step(90)
  assert.ok(clay()[1]>initial[1]+.09)
  run('Start a new pot');step(90)
  assert.deepEqual(clay(),initial)
  const coil=mesh('Rolled coil bowl').geometry
  run('Roll a coil bowl');step(57)
  assert.ok(coil.drawRange.count>0&&coil.drawRange.count<coil.index.count)
  step(70);assert.equal(coil.drawRange.count,coil.index.count)
  run('Roll another bowl');step(6)
  assert.ok(coil.drawRange.count<coil.index.count*.15)
  const circuit=mesh('Glass circuit 1').material
  const cold=circuit.color.getHex()
  for(let i=0;i<3;i++){
    run('Change the neon colours');step(60)
    assert.equal(circuit.color.getHex()===cold,i===2)
  }
  notes.length=0
  run('Play the glass chimes');step(21)
  assert.equal(notes.length,12)
  const chime=mesh('Glass chime 1')
  assert.ok(Math.abs(chime.rotation.x)>.082)
  step(161)
  assert.equal(chime.rotation.x,0)
})
