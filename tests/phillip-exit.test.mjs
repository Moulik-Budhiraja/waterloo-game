import test from 'node:test'
import assert from 'node:assert/strict'
import {Cabins} from '../src/cabins.ts'
import {Driving} from '../src/driving.ts'
import {Encounters} from '../src/encounters.ts'
import {CityState} from '../src/city-state.ts'
import {Grid,local,wrap} from '../src/geo.ts'
import {Walker,Bounds} from '../src/physics.ts'
import {Traffic} from '../src/traffic.ts'
import {widths,lengths} from '../src/road-contact.ts'
import {phys as world} from './world.mjs'

for(const hz of [24,30,60])for(const [body,id,delay,queue] of [
  [1,412,0,false],[1,412,2,true],[0,412,0,true],[0,415,1,false],[1,415,0,true]
]){
  test('Phillip exit '+[hz,body,id,delay,queue],()=>{
    const p=new Walker(),cabins=new Cabins([],{}),encounters=new Encounters()
    const outdoor=new Bounds(),vehicles=new Bounds()
    const phys={plan:{floor:()=>0,at:()=>false,terrain:{at:()=>0}},height:()=>0,wet:()=>false,outdoor,vehicles,
      blocked:(...args)=>outdoor.blocked(...args)||vehicles.blocked(...args)}
    const traffic=new Traffic(world)
    traffic.physics=phys
    traffic.cars=[]
    const d=traffic.spawn(traffic.lanes[11],1877)
    Object.assign(d,{body,half:lengths[body],velocity:0,id,y:0})
    if(queue)traffic.spawn(d.lane,1871.5)
    const drive=new Driving(new Grid(52),phys),state=new CityState({getItem:()=>null,setItem(){}})
    const city={p,drive,state,life:{},cam:{distance:4,place(){}},motors:{update(){}},
      witnesses:()=>[18],crowd:{encounters},leave:(travel,side)=>drive.park(p,city.cam,travel,side)}
    const at=(u,v)=>local(d.x,d.z,d.a,u,v)
    const [x,z]=at(-1.73,0)
    p.teleport(x,0,z,d.a)
    let min=Infinity,spin=0,recovery=0,last,exitGap=Infinity
    function tick(n){
      for(let i=0;i<n;i++){
        p.elapsed+=1/hz
        vehicles.grid.cells.clear()
        cabins.step(traffic,p,city)
        traffic.playerCar=drive.car
        traffic.tick(0,p,{})
        encounters.step(1/hz,p,phys,()=>true,()=>{})
        const f=encounters.active.get(800000+id)
        if(!f)continue
        const [u,v]=local(0,0,-d.a,f.x-d.x,f.z-d.z)
        const du=Math.abs(u)-widths[body],dv=Math.abs(v)-d.half
        min=Math.min(min,Math.hypot(Math.max(du,0),Math.max(dv,0))+Math.min(0,Math.max(du,dv))-.29)
        if(cabins.exiting)exitGap=Math.min(exitGap,Math.hypot(f.x-p.x,f.z-p.z))
        if(last){
          const step=Math.hypot(last.x-f.x,last.z-f.z)
          assert.ok(step<=3.56/hz)
          if(f.mode==='return'){
            spin+=Math.abs(wrap(f.a-last.a))
            recovery+=step
          }
        }
        last={...f}
      }
    }
    tick(1)
    cabins.start(traffic,p,phys)
    tick(Math.ceil(1.86*hz));cabins.advance(p.elapsed)
    tick(Math.ceil(.84*hz));cabins.advance(p.elapsed)
    tick(Math.ceil(1.05*hz)+hz*delay)
    assert.ok(drive.car)
    assert.equal(last.mode,id===412?'fight':'run')
    cabins.exit(city)
    tick(Math.ceil(1.4*hz))
    assert.ok(!drive.car)
    for(let i=0;i<3*hz;i++){p.x+=1.5/hz;tick(1)}
    tick(20*hz)
    console.log({min,spin,recovery,exitGap})
    assert.ok(min>=-1e-6&&exitGap>.6)
    assert.ok(spin<Math.PI*4&&recovery>5)
    assert.equal(state.data.history.filter(v=>v.startsWith('Car theft')).length,1)
    assert.deepEqual(state.data.keys,[])
    assert.deepEqual(state.data.taken,["driver/"+id])
    assert.equal(state.data.owed,63)
  })
}

for(const hz of [24,30,60])test('a boxed-in owner holds their heading and takes a reopened side at '+hz+' Hz',()=>{
  const e=new Encounters(),p=new Walker(),walls=new Bounds()
  const phys={plan:{floor:()=>0,at:()=>false},wet:()=>false,blocked:(...args)=>walls.blocked(...args)}
  const f=e.strike({id:800412,x:481,z:-229,y:0,a:0},0,false)
  p.teleport(485,0,-229,0)
  Object.assign(f,{mode:'return',walking:0,vehicle:{a:0}})
  walls.box(f.x,f.z,.66,.66,0,-.1,2)
  const step=()=>e.step(1/hz,Object.assign(p,{elapsed:p.elapsed+1/hz}),phys,()=>true,()=>{})
  for(let i=0;i<hz*2;i++)step()
  assert.deepEqual([f.a,f.x,f.z],[0,481,-229])
  walls.grid.cells.clear()
  walls.line([479,-229.33],[483,-229.33],.01,-.1,2)
  for(let i=0;i<hz*3;i++)step()
  assert.ok(Math.abs(f.x-481)>3&&f.z>=-229.03)
})
