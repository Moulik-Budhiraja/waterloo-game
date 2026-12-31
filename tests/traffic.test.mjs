import test from 'node:test'
import assert from 'node:assert/strict'
import {phys,ground} from './world.mjs'
import {Traffic} from '../src/traffic.ts'
import {Walker} from '../src/physics.ts'
import {trafficLight} from '../src/streets.ts'

function overlap(a,b){
  const dx=a.x-b.x,dz=a.z-b.z
  if(dx*dx+dz*dz>31)return false
  const cross=Math.abs(a.rx*b.rz-a.rz*b.rx),dot=Math.abs(a.rx*b.rx+a.rz*b.rz)
  const axis=(u,v)=>Math.abs(u.rx*dx+u.rz*dz)<u.half+v.half*dot+cross*.894-.053&&
    Math.abs(u.rz*dx-u.rx*dz)<.89*(1+dot)+cross*v.half-.055
  return axis(a,b)&&axis(b,a)
}
const loc=d=>d.lane.line.name+' lane '+d.lane.index+' at '+d.s.toFixed(1)+' m'
const minutes=Number(process.env.TRAFFIC_MINUTES||4)
test('Street simulation clears queues, signals and crossings without car overlap',t=>{
  const traffic=new Traffic(phys),p=new Walker()
  p.x=70;p.z=60
  const rail={closed:index=>(p.elapsed+index*9)%100<24}
  const dt=.061
  let passed=0,peak=0,wait=0,worst='',hadStop=0,gates=0
  for(let i=1;i<=minutes*60/dt;i++){
    p.elapsed=i*dt
    for(const d of traffic.cars){d.prevS=d.s;d.prevL=d.lane}
    traffic.advance(dt,p.elapsed,p,rail)
    peak=Math.max(peak,traffic.cars.length)
    for(const d of traffic.cars){
      d.seconds=d.velocity<.09?(d.seconds||0)+dt:0
      if(d.seconds>wait){wait=d.seconds;worst=loc(d)}
      if(d.prevL!==d.lane)continue
      for(const [index,[s,k,offset]] of d.lane.line.stops.entries()){
        if(d.prevS+d.half>=s||d.s+d.half<s)continue
        passed++
        const stamp='crossed '+loc(d)+' at '+p.elapsed.toFixed(1)+' s'
        if(k===-2){
          gates++
          assert.equal(rail.closed(offset),false,'Closed gate '+stamp)
        }else if(k===-1){
          hadStop++
          assert.equal(d.lastStop,index,'Stop sign '+stamp)
        }else assert.notEqual(trafficLight(p.elapsed,k,offset),'red','Red light '+stamp)
      }
      if((i&1)===0)for(const o of traffic.cells.at(d.x,d.z)||[]){
        if(o.id<=d.id||!overlap(d,o))continue
        assert.fail('Overlap between '+loc(d)+' and '+loc(o)+' at '+p.elapsed.toFixed(1))
      }
    }
  }
  t.diagnostic(passed+' stop lines, '+traffic.transfers+' transfers, '+peak+' peak drivers, '+wait.toFixed(1)+' s longest wait')
  assert.ok(passed>320*minutes&&hadStop>10*minutes&&gates>24*minutes)
  assert.ok(traffic.transfers>24*minutes)
  assert.ok(peak<780&&traffic.cars.length>300)
  assert.ok(wait<90,worst+' queued for '+wait.toFixed(1)+' s')
})

function approach(){
  const traffic=new Traffic(phys),p=new Walker()
  const lane=traffic.lanes.find(l=>l.line.name==='Columbia Street West'&&l.line.stops.some(s=>s[1]===-2))
  const [at,,link]=lane.line.stops.find(s=>s[1]===-2)
  const [x,z]=lane.at(at)
  p.teleport(x,ground.at(x,z),z,0)
  for(const l of traffic.lanes)l.entering=300
  traffic.cars.length=0
  traffic.cells.cells.clear()
  const d=traffic.spawn(lane,at-46)
  const advance=(seconds,closed=false,people=[])=>{
    for(let i=0;i<seconds*36;i++){
      p.elapsed+=1/36
      traffic.advance(1/36,p.elapsed,p,{closed:index=>index===link&&closed},people)
    }
  }
  return {d,p,at,advance}
}

test('A driver yields at a railway gate then starts when it opens',()=>{
  const {p,d,at,advance}=approach()
  p.x+=10
  advance(7,true)
  assert.equal(d.velocity,0)
  assert.ok(at-d.s-d.half>=.42&&at-d.s-d.half<.72)
  advance(5)
  assert.ok(d.s>at+8&&d.velocity>6)
})

test('A person in the road can cross and the queue resumes',()=>{
  for(const npc of [false,true]){
    const {p,d,at,advance}=approach()
    const people=npc?[{x:p.x,y:p.y,z:p.z,a:0,route:{speed:1.45,moving:0}}]:[]
    if(npc)p.x+=10
    advance(7,false,people)
    assert.equal(d.velocity,0)
    assert.ok(at-d.s-d.half>1.15&&at-d.s-d.half<1.74)
    p.z+=10
    advance(5)
    assert.ok(d.s>at+8&&d.velocity>6)
  }
})


test('no new car arrives with traffic off, even one already due',()=>{
  const traffic=new Traffic(phys),p=new Walker(),rail={closed:()=>false}
  p.x=70;p.z=60
  const run=share=>{
    traffic.share=share
    traffic.cars.length=0;traffic.cells.cells.clear()
    for(const l of traffic.lanes)l.entering=-1
    traffic.advance(1/36,1,p,rail)
    return traffic.cars.length
  }
  assert.equal(run(0),0)
  assert(run(.4)>0)
})
