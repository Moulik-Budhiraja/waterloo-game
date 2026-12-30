import test from 'node:test'
import assert from 'node:assert/strict'
import {weights,column,density,drift,bounds,forecast} from '../src/things/clouds/field.ts'
import {march,intervals,solar} from '../src/things/clouds/transport.ts'
import {createClock} from '../src/things/game-clock/index.ts'
import {key} from '../src/things/game-clock/calendar.ts'
import {makePlan,hour} from '../src/things/weather-system/plan.ts'
import {draw} from '../src/things/weather-system/climate.ts'
import {sample} from '../src/things/weather-system/sample.ts'
import {aerosol,sunlight} from '../src/things/sky-and-atmosphere/optics.ts'

const field=(C,month=7,H=15,F=0,B=0,R=0)=>({seed:17,wind:[5,0],offset:[0,0],elapsed:0,C,F,B,R,weights:weights(C,F,0,month,.2,H)})
const near=(a,b,eps=.000001)=>assert.ok(Math.abs(a-b)<eps,a+' != '+b)
test('ordered cover and six families across half-cell grid',()=>{
  for(const f of [field(0),field(.68),field(.25),field(.04),field(.35),field(.68,7,1),field(.68,10,18.83),
    field(1,1),field(.52,7,11.5,.5,.5),field(1,7,13,1,1,1)]){
    const count=[0,0,0,0,0,0]
    let occupied=0
    for(let j=0;j<256;j++)for(let i=0;i<256;i++){
      const x=(i-127.5)*200,z=(j-127.5)*200
      const {layer,shaft,scud,r}=column(f,x,z)
      if(r>=f.C&&f.C<1)continue
      const y=[1370,0,600,7200,3220][layer]
      if(!density(f,{x,y,z}).d[layer])continue
      occupied++;count[layer]++
      if(layer===2){
        if(shaft<.2*f.B&&density(f,{x,y:1200,z}).d[1])count[1]++
        if(scud<.35*f.R&&density(f,{x,y:260,z}).d[5])count[5]++
      }
    }
    const w=f.weights
    console.log(f.C,occupied,count)
    near(occupied/65536,f.C,.05)
    if(f.C===0||f.C===1)assert.equal(occupied,65536*f.C)
    if(f.C===1)assert.equal(count[2],65536)
    const targets=[w.cumulus,w.deck*.2*f.B,w.deck,w.cirrus,w.rows,w.deck*.35*f.R]
    count.forEach((n,i)=>near(n/65536,targets[i],.05))
  }
})
test('seed 17 winter and storm plan, manual and cloud-only pins',()=>{
  const clock=createClock(Date.UTC(2025,11,1,5))
  let hours=0,decks=0
  for(let d=key('2025-12-01');d<key('2026-03-01');d++){
    const plan=makePlan(clock,17,d,(day,i)=>draw(17,day,i))
    for(let t=plan.start;t<plan.end;t+=hour){
      hours++
      const n=sample(plan,t)
      if(n.cloud>=.5){decks++;assert.equal(weights(n.cloud,n.front,n.fog,clock.at(t).month,0,0).D,1)}
    }
  }
  assert.deepEqual([hours,decks],[2160,1371])
  const plan=makePlan(clock,17,key('2026-07-06'),(_,i)=>({1:.2,2:.2,4:.9,7:0,8:.6})[i]??.5)
  const origins={sky:'provider',storm:'provider',precipitation:'provider',rateMmH:'provider',wind:'pin'}
  for(const [i,m] of [660,690,720,780,960,990,1020].entries()){
    const n=sample(plan,plan.start+m*60000),p=plan.phases.find(p=>p.id===n.phaseId)
    const get=e=>forecast({natural:n,effective:{...n,origins,...e}},p,clock,plan.start,plan.end)
    const f=get({})
    near(f.F,[0,.5,1,1,1,.5,0][i]);near(f.B,f.F);near(f.R,Number(i===3));near(f.C,.04+.96*f.F)
    near(get({cloud:.1,origins:{...origins,cloud:'pin'}}).B,f.B)
    assert.deepEqual(bounds(get({cloud:0,storm:false,rateMmH:0,origins:{}})),[])
  }
  clock.stop()
})
test('free wind is independent of detail wrap, held time and reversal',()=>{
  for(const v of [[5,0],[0,25],[0,0]]){
    const out=drift([0,0],v,v,2)
    assert.deepEqual(out,v.map(c=>2*c))
    assert.deepEqual(drift(out,v,v,0),out)
    assert.deepEqual(drift([0,0],v,v.map(c=>-c),1/60),[0,0])
  }
  const f=field(1,1),p={x:57.8,y:600,z:58.1}
  const samples=[479.99,480,480.01].map(elapsed=>{
    const offset=drift([0,0],f.wind,f.wind,elapsed)
    near(offset[0],5*elapsed)
    return density({...f,elapsed,offset},{...p,x:p.x+offset[0]}).d[2]
  })
  near(samples[0],samples[2],.001)
})
test('homogeneous slab, emission and finite depth',()=>{
  const f={...field(1,1),slab:true},p={x:57.8,y:600,z:58.1}
  const model={sun:[0,1,0],cloud:1,m:aerosol(18000),table:new Float32Array(4096)}
  for(const length of [0,100,300,-200]){
    const ray=march(f,model,p,[0,Math.sign(length)||1,0],Math.abs(length),false)
    near(ray.T[0],Math.exp(-.006*Math.abs(length)));near(ray.I[0],1-ray.T[0])
  }
  const red=march(f,model,p,[0,1,0],100,false,()=>[1,0,0])
  near(red.I[0]-red.I[1],1-Math.exp(-.6))
  near(solar(f,p,model.sun),Math.exp(-1.8))
  assert.equal(march(f,model,{...p,y:6},[0,1,0],90,false).first,null)
  assert.deepEqual(intervals(f,1800,-1,2000,true,true),[[900,1400]])
  assert.ok(sunlight(3200,-.001344,model.m)[0]>0)
  assert.equal(sunlight(3200,-.399686,model.m)[0],0)
})
test('first occupied columns, open columns, full deck and shaft side',()=>{
  const model={sun:[0,1,0],cloud:1,m:aerosol(18000),table:new Float32Array(4096)}
  const seen=new Set()
  for(const f of [field(.68),field(.04),field(.68,7,1),field(1,1),field(1,7,13,1,1,1),field(.52,7,11.5,.5,.5)]){
    const first=new Map(),clear=[]
    for(let j=0;j<256;j++)for(let i=0;i<256;i++){
      const x=(i-127.5)*200,z=(j-127.5)*200
      const {r,layer,scud,shaft}=column(f,x,z)
      if(r>=f.C){clear.push({x,y:74,z});continue}
      if(f.C===1)assert.ok(density(f,{x,y:600,z}).d[2]>=.45)
      for(const k of [layer,...(layer===2&&scud<.35*f.R?[5]:[]),...(layer===2&&shaft<.2*f.B?[1]:[])]){
        if(first.has(k))continue
        const y=[1370,900+4800*f.B,600,7200,3220,260][k]
        if(density(f,{x,y,z}).d[k])first.set(k,{x,y,z})
      }
    }
    const empty=clear[0]??{x:0,y:11000,z:0}
    assert.equal(march(f,model,empty,[0,1,0],12000,false).first,null)
    for(const [k,p] of first){
      const [lo,hi]=bounds(f).find(b=>b[2]===k)
      seen.add(k)
      const beam=march(f,model,{...p,y:lo},[0,1,0],hi-lo,false)
      console.log('family',k,p,lo,hi,beam.first,beam.last,beam.T[0],solar(f,p,model.sun))
      assert.ok(beam.T[0]<1&&beam.first>=0&&beam.last<=hi-lo+1e-6)
      if(k===1&&clear.length){
        const range=a=>Math.hypot(p.x-a.x,p.y-a.y,p.z-a.z)
        const origin=clear.reduce((a,b)=>range(a)<range(b)?a:b),len=range(origin)
        const d=[p.x-origin.x,p.y-origin.y,p.z-origin.z].map(v=>v/len)
        const side=march(f,model,origin,d,len,false)
        console.log('side',origin,len,side.first,side.last,side.T[0])
        assert.ok(side.T[0]<1)
      }
    }
  }
  assert.equal(seen.size,6)
})
test('finite ray through July broken cloud against independent midpoints',async()=>{
  const {reference}=await import('../tools/things/clouds/reference.ts')
  const {position}=await import('../src/things/sun-moon-ephemeris/orbits.ts')
  const {observer}=await import('../src/things/sun-moon-ephemeris/index.ts')
  const {diffuseTable}=await import('../src/things/sky-and-atmosphere/diffuse.ts')
  const p={x:57.8,y:74,z:58.1},f=field(.68),{latitude,longitude}=observer(p)
  const {sun}=position(Date.UTC(2026,6,6,19),latitude,longitude),m=aerosol(18000)
  const model={sun,m,cloud:f.C,table:diffuseTable(m)}
  const d=[-Math.sin(-2.15)*Math.cos(.35),Math.sin(.35),-Math.cos(-2.15)*Math.cos(.35)]
  const length=10600/d[1]
  const cpu=march(f,model,p,d,length,false)
  const ref=reference(f,model,p,d,length)
  const delta=Math.max(...['I','T'].flatMap(k=>cpu[k].map((x,i)=>Math.abs(x-ref[k][i]))))
  console.log('Wide linear comparison',delta,cpu.I,cpu.T,ref.I,ref.T,ref.step)
  assert.ok(delta<=.003)
})
