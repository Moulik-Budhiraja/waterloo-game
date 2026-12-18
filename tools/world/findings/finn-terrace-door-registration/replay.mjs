// Run from the source root with Node 24. Coordinates in the St. Jerome's frame.
import assert from 'node:assert/strict'
import {plan,phys,labels,where} from '../../../../tests/world.mjs'
import {SimulatedRooms} from '../../../../tests/routes.mjs'
import {Physics,Walker} from '../../../../src/physics.ts'
import {sjLocal,sjWorld,sjYaw} from '../../../../src/west-jerome-plan.ts'
import {local} from '../../../../src/geo.ts'

const round=x=>+x.toFixed(3)
const terrace=[33.731,19], sign=[34.271,14.291], dlr=[33.731,13], jrf=[60.969,12]
const doors={}
for(const ref of ['DLR','JRF']){
  const l=where(ref), d=l.doors[0]
  const center=sjLocal(d.x,d.z), outward=[Math.sin(d.yaw-sjYaw),Math.cos(d.yaw-sjYaw)]
  const jambs=[-.5,.5].map(t=>sjLocal(...local(d.x,d.z,d.yaw,t*d.w,0)).map(round))
  const matches=(normal)=>Math.hypot(center[0]-sign[0],center[1]-sign[1])<1.5 &&
    normal[0]*-1+normal[1]*0>Math.cos(Math.PI/6)
  doors[ref]={center:center.map(round),jambs,base:l.b.base,width:d.w,outward:outward.map(round),
    world:[d.x,d.z].map(round),distance:round(Math.hypot(center[0]-sign[0],center[1]-sign[1]))}
  assert.equal(matches(outward),false)
  if(ref==='DLR')assert.equal(matches([-1,0]),true,'rotated positive control')
}
assert.equal(round(doors.DLR.base-doors.JRF.base),1.555)
const traces={}
function route(name,points,expected,fail=false){
  const world=new Physics(plan), rooms=new SimulatedRooms(world,labels), p=new Walker()
  world.outdoor=phys.outdoor
  const [x,z]=sjWorld(...terrace)
  p.teleport(x,world.height(x,z),z,0)
  let maxTick=0,lo=p.y,hi=p.y,t=0
  const state=()=>[...sjLocal(p.x,p.z).map(round),round(p.y),rooms.active?.l.b.ref??'out',
    rooms.active?.level??0,rooms.active?.at(p.x,p.z)??'-']
  const log=[state()],changes=[],zones=new Set(),sample=[]
  for(const [i,q] of points.entries()){
    const [a,b]=sjWorld(...q)
    const distance=()=>Math.hypot(a-p.x,b-p.z)
    const limit=Math.ceil((distance()+2)*65)
    for(let n=0;n<limit&&distance()>.06;n++){
      const r=rooms.active,y=p.y
      p.tick(1/90,{right:0,forward:1,run:false,jump:false},Math.atan2(p.x-a,p.z-b),world)
      rooms.scan(p)
      if(r!==rooms.active)changes.push(state())
      zones.add(rooms.active?.at(p.x,p.z))
      maxTick=Math.max(maxTick,Math.abs(p.y-y))
      lo=Math.min(lo,p.y);hi=Math.max(hi,p.y)
      if(t++%30===0)sample.push(state().slice(0,3))
    }
    log.push(state())
    const stopped=distance()>.06
    assert.equal(stopped,fail&&i===points.length-1,JSON.stringify({name,q,log}))
    if(stopped)assert.ok(distance()>.8)
  }
  assert.deepEqual(changes.map(c=>c[3]),expected,name)
  assert.ok(maxTick<.081)
  if(!fail)assert.ok(Math.abs(p.y-log[0][2])<.05)
  traces[name]={log,changes,zones:[...zones].filter(Boolean),lo:round(lo),hi:round(hi),maxTick:round(maxTick),sample}
}
const thereAndBack=path=>[...path,...path.slice(0,-1).reverse(),terrace]
route('west',thereAndBack([dlr,[35.24,12],[35.24,6]]),['DLR','out'])
route('east',thereAndBack([[60.969,19],jrf,[60.969,9],[68,9]]),['JRF','out'])
route('viaSteps',thereAndBack([[32.5,26],[35.162,27.935],[37.192,29.541],[38.431,30.522],[39.006,30.977],
  [39.937,31.713],[41.768,33.163],[48,30],[55,26],[56.377,21.59],[60.969,18.713],jrf]),['JRF','out'])
route('shell',[sign,[42,14.291]],['DLR'],true)
route('besideOpening',[[37,17],[37,13]],[],true)
route('straightIntoTables',[dlr,[33.731,9]],['DLR'],true)
assert.ok(traces.west.zones.includes('Dining hall'))
assert.ok(traces.east.zones.includes('Residence corridor'))
assert.ok(traces.shell.log.at(-1)[0]>38 && traces.shell.log.at(-1)[0]<38.806)
for(const [name,ref] of [['west','DLR'],['east','JRF'],['viaSteps','JRF']]){
  const [enter,exit]=traces[name].changes
  assert.equal(enter[4],1)
  assert.equal(enter[2],doors[ref].base)
  assert.equal(exit[2],round(doors[ref].base+.025))
}
assert.ok(traces.besideOpening.log.at(-1)[1]>14.958)
assert.ok(traces.straightIntoTables.log.at(-1)[1]>10)
console.log(JSON.stringify({doors,traces},null,2))
