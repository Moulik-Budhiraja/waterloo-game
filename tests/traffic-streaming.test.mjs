import test from 'node:test'
import assert from 'node:assert/strict'
import {data,phys} from './world.mjs'
import {Traffic} from '../src/traffic.ts'
import {Walker} from '../src/physics.ts'
import {overlap} from '../src/road-contact.ts'
import {Grid} from '../src/geo.ts'
import {Driving} from '../src/driving.ts'
import {PhysicsService} from '../src/things/physics-and-ragdoll/service.ts'
import {liveWorld} from '../src/things/physics-and-ragdoll/world.ts'
import {select} from '../src/things/world-streaming/index.ts'
import {Controller} from '../src/things/junction-control-and-signal-timing/index.ts'
import {compile} from '../src/things/junction-control-and-signal-timing/plan.ts'
import {Sockets} from '../src/things/night-light-rendering/vehicles.ts'
import {road} from '../src/things/junction-control-and-signal-timing/adapters.ts'

const dt=.061,quad=[70,60]
function visit(at=quad){
  const traffic=new Traffic(phys,undefined,3,true),p=new Walker()
  const go=([x,z])=>{p.x=x;p.z=z;p.y=phys.plan.floor(x,z);traffic.transfer(select(x,z));traffic.refreshVehicles(p)}
  const run=(seconds,each)=>{
    for(let i=0;i<seconds/dt;i++){
      p.elapsed+=dt
      traffic.advance(dt,p.elapsed,p,{closed:()=>false})
      traffic.refreshVehicles(p)
      each?.(i)
    }
  }
  go(at)
  return {traffic,p,go,run}
}
const fused=t=>t.cars.flatMap(d=>(t.cells.at(d.x,d.z)??[]).filter(o=>o.id>d.id&&overlap(d,o).depth>.1).map(o=>[d.id,o.id]))
function listed(t,ids){
  const all=[...t.vehicles()].map(d=>d.id)
  assert.equal(new Set(all).size,all.length,'A driver is listed twice')
  for(const id of ids)assert(all.includes(id),'Driver '+id+' is lost')
}

test('loaded streets keep their traffic, and travel never fuses the cars that left them',t=>{
  const {traffic,p,go,run}=visit(),ids=[...traffic.vehicles()].map(d=>d.id)
  const near=()=>traffic.visible.length,start=near(),seen=[],known=new Set(traffic.cars)
  let arrivals=0,closest=Infinity
  run(360,i=>{
    if(i>240/dt&&i%160===0)seen.push(near())
    for(const d of traffic.cars)if(!known.has(d)){arrivals++;closest=Math.min(closest,Math.hypot(d.x-p.x,d.z-p.z))}
    known.clear();for(const d of traffic.cars)known.add(d)
  })
  const mean=seen.reduce((a,b)=>a+b)/seen.length
  t.diagnostic(start+' cars in sight at first, '+mean.toFixed(1)+' after 4 to 6 minutes, '+arrivals+' arrivals, closest '+closest.toFixed(0)+' m')
  assert(mean>start/2&&mean<start*2)
  assert(arrivals>200&&closest>500)
  listed(traffic,ids)

  // The busiest place where drivers stopped after leaving.
  const gone=[...traffic.vehicles()].filter(d=>traffic.isDistant(d))
  const crowd=d=>gone.filter(o=>o.lane===d.lane&&Math.abs(o.s-d.s)<4)
  const pile=gone.map(crowd).sort((a,b)=>b.length-a.length)[0],[d]=pile
  assert(pile.length>1)
  go([d.x+25*Math.cos(d.a),d.z-25*Math.sin(d.a)])
  assert(traffic.cars.some(o=>pile.includes(o)))
  assert.deepEqual(fused(traffic),[])
  listed(traffic,ids)
  // From here on drivers may also leave by the edge of the map.
  run(20,i=>{if(i%16===0)assert.deepEqual(fused(traffic),[])})
  listed(traffic,[])
})

test('the traffic setting and the hour still meter arrivals on loaded streets',()=>{
  const {traffic,run}=visit()
  run(60)
  const arrivals=(share,demand)=>{
    Object.assign(traffic,{share,demand,campusDemand:demand})
    const known=new Set(traffic.cars)
    let n=0
    run(60,()=>{for(const d of traffic.cars)if(!known.has(d)){known.add(d);n++}})
    return n
  }
  // Every entrance has a driver already due when the setting changes.
  for(const e of traffic.entrances??[])e.due=-1
  assert.equal(arrivals(0,1),0)
  const full=arrivals(1,1),few=arrivals(.25,1),night=arrivals(1,.02)
  assert(full>50,full+' arrivals')
  assert(few>0&&few<full/2,few+' of '+full)
  assert(night<full/5,night+' of '+full)
})

test('a driver who comes back by another road lets go of the signal it left on',()=>{
  const {traffic,p}=visit(),c=new Controller(compile(data),Date.parse('2026-10-06T13:00:00-04:00'),0)
  const lane=traffic.lanes[9],[bar]=lane.line.stops[4],spawned=[]
  traffic.signals=road(c,traffic)
  traffic.residentSpawn=d=>spawned.push(d.id)
  const step=()=>{p.elapsed+=dt;traffic.advance(dt,p.elapsed,p,{closed:()=>false})}
  for(const q of [...traffic.vehicles()])if(Math.abs(q.s-bar)<80&&q.lane===lane)q.velocity=0
  traffic.cars.length=0;traffic.cells.cells.clear()
  for(const e of traffic.entrances)e.due=Infinity
  // Unload the junction under a car that is crossing it.
  const leave=()=>{
    const d=traffic.spawn(lane,bar+6)
    step()
    assert.equal(c.stats().occupied,1)
    traffic.covered=new Set();traffic.refreshVehicles(p)
    assert(traffic.isDistant(d)&&!traffic.cars.includes(d))
    return d
  }
  leave()
  step()
  assert.equal(c.stats().occupied,0)
  traffic.spare.clear()
  // Bring the next one straight back onto the same approach, short of the bar.
  const d=leave()
  traffic.entrances=[{lane,s:bar-200,due:0}]
  spawned.length=0
  step()
  assert.equal(c.stats().occupied,0)
  assert.deepEqual([...traffic.vehicles()].filter(o=>o===d),[d])
  assert(traffic.cars.includes(d)&&!traffic.isDistant(d))
  assert(Math.abs(d.s-bar+200)<1&&d.lane===lane)
  assert.deepEqual(spawned,[d.id])
  assert.equal(traffic.signals.permit(d,4,1,p.elapsed),c.permit('stop:9:4',1,d.velocity))
})

test('a driver somebody steers, or whose chassis is still standing, is not sent elsewhere',()=>{
  const {traffic,p}=visit()
  traffic.cars.length=0;traffic.cells.cells.clear()
  for(const e of traffic.entrances)e.due=Infinity
  const entrance=traffic.entrances[0],[guided,standing,free]=[0,40,80].map(s=>traffic.spawn(entrance.lane,s))
  traffic.guidance.set(guided,{before:()=>0,after(){}})
  traffic.covered=new Set();traffic.refreshVehicles(p)
  const bodies=phys.bodies
  phys.bodies={cars:{owns:d=>d===standing,route:()=>true}}
  try{
    const arrive=()=>{
      traffic.entrances=[{...entrance,due:0}]
      traffic.advance(dt,p.elapsed+=dt,p,{closed:()=>false});traffic.observed(p.elapsed)
      return traffic.cars.at(-1)
    }
    assert.equal(arrive(),free)
    traffic.cars.length=0;traffic.cells.cells.clear()
    // With nobody free to return, the street gets a new driver.
    const made=arrive()
    assert(![guided,standing,free].includes(made))
    assert(traffic.isDistant(guided)&&traffic.isDistant(standing))
  }finally{phys.bodies=bodies}
})

test('a car never arrives in sight, or right behind a queue',()=>{
  const {traffic,p}=visit(),entrance=traffic.entrances[0],{lane,s}=entrance,[x,z]=lane.at(s)
  const arrives=(away,queue)=>{
    traffic.cars.length=0;traffic.cells.cells.clear()
    if(queue)traffic.spawn(lane,s+queue).velocity=0
    // Streets that load late can leave the player this close to an entrance.
    p.x=x+away;p.z=z
    traffic.entrances=[{...entrance,due:0}]
    traffic.advance(dt,p.elapsed+=dt,p,{closed:()=>false})
    return traffic.cars.some(d=>d.lane===lane&&Math.abs(d.s-s)<5)
  }
  assert(arrives(280))
  assert(!arrives(268))
  assert(!arrives(100))
  assert(!arrives(280,30))
  assert(arrives(280,60))
})

test('a car arrives with its lights off and brings them up over a few seconds',()=>{
  const {traffic,p}=visit(),entrance=traffic.entrances[0]
  const lights=d=>{const s=new Sockets();s.road(d,0,1,0);return Math.max(...s.rows.map(r=>r.dimmer))}
  assert.equal(lights(traffic.cars[0]),1)
  traffic.cars.length=0;traffic.cells.cells.clear()
  const left=traffic.spawn(entrance.lane,0)
  traffic.covered=new Set();traffic.refreshVehicles(p)
  // First the driver who left, then a new one.
  for(const returns of [true,false]){
    traffic.cars.length=0;traffic.cells.cells.clear()
    const step=()=>{traffic.advance(dt,p.elapsed+=dt,p,{closed:()=>false});traffic.observed(p.elapsed)}
    traffic.entrances=[{...entrance,due:0}];step();traffic.entrances=[]
    const [d]=traffic.cars,seen=[lights(d)]
    assert.equal(d===left,returns)
    while(seen.length<5/dt){step();seen.push(lights(d))}
    assert(seen[0]<.02,'Lit '+seen[0]+' on arrival')
    assert(seen.every((v,i)=>!i||v>=seen[i-1]&&v-seen[i-1]<.02))
    assert.equal(seen.at(-1),1)
  }
})

test('a car with a chassis drives on where the ground has not loaded, and gets it back where it has',()=>{
  const {traffic,p}=visit(),square=([x,z])=>Math.floor(x/256)+'_'+Math.floor(z/256)
  // A plain stretch of road from one loaded square into the next.
  let lane,s,from,to
  for(const l of traffic.lanes)for(let q=80;q<l.length-120&&!lane;q++){
    from=square(l.at(q));to=square(l.at(q+1))
    if(from!==to&&traffic.covered.has(from)&&traffic.covered.has(to)&&square(l.at(q-50))===from&&square(l.at(q+90))===to&&
      !l.line.stops.some(([at])=>at>q-60&&at<q+120)){lane=l;s=q}
  }
  traffic.cars.length=0;traffic.cells.cells.clear();traffic.share=0
  const ground=new Set([from]),bodies=new PhysicsService(liveWorld({plan:phys.plan,physics:phys,ground:phys.plan.terrain,rooms:{live:new Map()},sound:{}}))
  const cars=bodies.connectCars({plan:phys.plan,physics:phys,ground:phys.plan.terrain,player:p,checkpoint(){},
    city:{drive:new Driving(new Grid(52),phys),cam:{yaw:0},motors:{update(){}}}})
  bodies.connectRegions({ready:k=>ground.has(k)})
  phys.bodies=bodies
  try{
    const d=traffic.spawn(lane,s-30)
    d.turn=undefined
    const drive=seconds=>{
      for(let i=0;i<seconds*15;i++){
        p.elapsed+=1/15
        phys.vehicles.grid.cells.clear()
        traffic.tick(1/15,p,{closed:()=>false})
        cars.prepare(1/15);bodies.advance(1/15);cars.finish(1/15)
      }
    }
    drive(.2)
    assert(cars.owns(d))
    const begin=d.s
    for(let i=0;i<60&&d.s<s+30;i++)drive(.2)
    assert(d.s>s+30,'Stopped '+(s-d.s).toFixed(1)+' m short of the edge, after '+(d.s-begin).toFixed(1)+' m')
    assert(!cars.owns(d)&&traffic.cars.includes(d))
    ground.add(to)
    const back=d.s
    drive(2)
    assert(cars.owns(d)&&d.s>back+8)
    // Cars are drawn within 274 m of the player. One that stays near 290 m
    // must not lose and regain its body over and over.
    const away=m=>{p.x=d.x+m;p.z=d.z;const at=d.s;drive(.2);assert(traffic.cars.includes(d)&&d.s>at);return cars.owns(d)}
    assert.deepEqual([290,315,290,270].map(away),[true,false,false,true])
  }finally{phys.bodies=undefined;bodies.dispose()}
})
