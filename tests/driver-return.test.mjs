import test from 'node:test'
import assert from 'node:assert/strict'
import {Matrix4} from 'three'
import {Cabins} from '../src/cabins.ts'
import {Driving} from '../src/driving.ts'
import {Encounters} from '../src/encounters.ts'
import {CityState} from '../src/city-state.ts'
import {Grid,local} from '../src/geo.ts'
import {Walker,Bounds} from '../src/physics.ts'

for(const hz of [24,30,60])for(const outcome of ['return','blocked','taken','late']){
  test('Albert driver 132 at '+hz+' Hz, '+outcome,()=>{
    const p=new Walker(),cabins=new Cabins([],{}),encounters=new Encounters()
    const outdoor=new Bounds(),vehicles=new Bounds()
    const phys={plan:{floor:()=>0,at:()=>false},height:()=>0,wet:()=>false,outdoor,vehicles,
      blocked:(...args)=>outdoor.blocked(...args)||vehicles.blocked(...args)}
    const drive=new Driving(new Grid(52),phys),state=new CityState({getItem:()=>null,setItem(){}})
    const city={p,drive,state,life:{},cam:{distance:4,place(){}},motors:{update(){}},
      witnesses:()=>[18],crowd:{encounters}}
    const a=-1.06769+(hz===30?Math.PI:0)
    const [x,z]=local(816.61786,-401.88861,a,1.87,-1.02)
    const driver={x,z,a,id:132,velocity:0,body:1,coat:0,y:0,matrix:new Matrix4()}
    const traffic={cars:[driver],visible:[driver]}
    const pos=(u,v)=>{const [x,z]=local(driver.x,driver.z,a,u,v);p.teleport(x,0,z,a)}
    pos(-1.68,0)
    cabins.start(traffic,p,phys)
    p.elapsed=1.9;cabins.advance(p.elapsed)
    p.elapsed=2.8;cabins.step(traffic,p,city)
    const f=encounters.active.get(800132)
    assert.ok(f)
    if(outcome==='taken')cabins.advance(p.elapsed)
    else cabins.cancel(city)
    if(outcome!=='taken')Object.assign(p,{x:818.97875,z:-402.93785})
    // The recorded pre-fix encounter used the extraction point as its home.
    if(outcome==='return')f.home={x:816.61786,z:-401.88861,y:0}
    Object.assign(f,{x:816.28951,z:-401.75917,mode:'return',until:2.8})
    const [qx,qz]=local(x,z,a,0,5.31)
    vehicles.box(qx,qz,1.93,4.824,a,-.1,2)
    const [bx,bz]=local(x,z,a,-1.72,-.38)
    if(outcome==='blocked'||outcome==='late')vehicles.circle(bx,bz,.31,-.1,2)
    let entry=0,walk=0
    for(let i=0;i<hz*31;i++){
      if(outcome==='late'&&i===hz*2)vehicles.grid.cells.clear()
      p.elapsed+=1/hz
      cabins.step(traffic,p,city)
      encounters.step(1/hz,p,phys,()=>true,()=>{})
      const foot=encounters.active.has(f.id)
      const seat=cabins.returning?.driver===driver
      assert.equal(+foot+(+seat)+traffic.cars.filter(d=>d.id===132).length,1)
      if(seat)entry++
      if(foot){
        assert.equal(vehicles.blocked(f.x,.1,f.z,.26,1.5),false)
        if(f.walking!==undefined&&f.speed)walk++
      }
    }
    if(outcome==='taken'||outcome==='blocked'){
      assert.equal(entry,0)
      assert.ok(walk>hz*2)
      assert.ok(encounters.active.has(f.id))
    }else{
      assert.ok(entry>=hz*1.45)
      assert.equal(traffic.cars[0],driver)
      assert.equal(drive.obstacles.size,0)
      assert.equal(drive.map.at(x,z).length,0)
      assert.equal(outdoor.blocked(x,.1,z,.25,1.6),false)
    }
    assert.equal(state.data.history.filter(v=>v.startsWith('Car theft')).length,+(outcome==='taken'))
    assert.equal(state.data.history.filter(v=>v.startsWith('Assault')).length,1)
    assert.deepEqual(state.data.keys,[])
  })
}

test('the return can start behind a queued SUV and pass its corner without entering it',()=>{
  const vehicles=new Bounds(),encounters=new Encounters()
  vehicles.box(0,0,1.93,4.824,0,-.1,2)
  const phys={plan:{floor:()=>0,at:()=>false},wet:()=>false,blocked:(...args)=>vehicles.blocked(...args)}
  const f=encounters.strike({id:800132,x:0,z:-4,y:0,a:0},0,false)
  Object.assign(f,{mode:'return',vehicle:{a:0},z:3.1})
  for(let i=0;i<300;i++){
    encounters.step(1/30,{x:3,y:0,z:0,elapsed:10+i/30},phys,()=>true,()=>{})
    assert.ok(Math.hypot(Math.max(0,Math.abs(f.x)-.965),Math.max(0,Math.abs(f.z)-2.412))>=.289)
  }
  assert.ok(Math.hypot(f.x,f.z+4)<.14)
})

for(const hz of [24,30,60])for(const entering of [false,true]){
  test('retreat on the final unfinished '+(entering?'entry':'removal')+' frame at '+hz+' Hz',()=>{
    const p=new Walker(),cabins=new Cabins([],{}),encounters=new Encounters()
    const phys={outdoor:new Bounds(),height:()=>0,wet:()=>false,blocked:()=>false}
    const drive=new Driving(new Grid(52),phys),state=new CityState({getItem:()=>null,setItem(){}})
    const city={p,drive,state,motors:{update(){}},witnesses:()=>[18],crowd:{encounters}}
    const driver={x:0,y:0,z:0,a:0,id:132,velocity:0,body:1,coat:0,matrix:new Matrix4()}
    const traffic={cars:[driver],visible:[driver]}
    p.teleport(-1.7,0,0,0)
    cabins.start(traffic,p,phys)
    const step=()=>{p.elapsed+=1/hz;cabins.step(traffic,p,city)}
    for(let i=0;i<Math.ceil(hz*1.92);i++)step()
    cabins.advance(p.elapsed)
    if(entering){
      for(let i=0;i<Math.ceil(hz*.84);i++)step()
      cabins.advance(p.elapsed)
    }
    const frames=Math.ceil(hz*(entering?1.05:.84))-1
    for(let i=0;i<frames;i++)step()
    assert.equal(cabins.pulling.phase,entering?'enter':'remove')
    // Holding movement and tapping interact again cannot restart or commit the action.
    for(let i=0;i<frames+Math.ceil(.36*hz)+1;i++){
      cabins.retreat(p.elapsed)
      cabins.advance(p.elapsed)
      step()
      if(i<frames){
        assert.ok(cabins.pulling)
        assert.ok(driver.stunned)
        assert.equal(cabins.prompt(p.elapsed),undefined)
      }
    }
    assert.equal(cabins.pulling,undefined)
    assert.equal(driver.stunned,0)
    assert.equal(traffic.cars.includes(driver),!entering)
    assert.equal(drive.obstacles.size,+entering)
    assert.equal(drive.car,undefined)
    assert.equal(state.data.owed,entering?15:0)
    assert.deepEqual(state.data.taken,[])
    assert.deepEqual(state.data.keys,[])
  })
}
