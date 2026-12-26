import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {Air} from '../src/horizon.ts'
import {rendererSky} from '../src/things/sky-and-atmosphere/renderer.ts'
import {aerosol,black,column,density,earth,join,limits,phase,R,sunlight,top,unit,white} from '../src/things/sky-and-atmosphere/optics.ts'
import {atmosphere,materialInputs} from '../src/things/sky-and-atmosphere/service.ts'
import {recovery} from '../src/things/sky-and-atmosphere/recovery.ts'
import {manualClock} from '../src/things/sky-and-atmosphere/qa.ts'
import {ray,transport} from '../src/things/sky-and-atmosphere/transport.ts'
import {reference} from '../tools/things/sky-and-atmosphere/reference.ts'

const close=(x,y,tol=1e-6)=>assert.ok(Math.abs(x-y)<=tol,`${x} vs ${y}`)
const same=(x,y,tol)=>x.forEach((v,i)=>close(v,y[i],tol))
const from={x:57.8,y:0,z:58.1},east=x=>({...from,x:from.x+x})
const sun=unit([.044363631,.658246644,.751493995])
function fixture(){
  let revision=1,visibilityM=30000,missing=false
  const sample=()=>({sun,moonDirection:[0,1,0],altitude:41.166,cloud:0,moonPhase:.5,instant:42,visibilityM,revision})
  const world=atmosphere({environment:{current:sample,at(){if(missing)throw Error('offline');return sample()},subscribe:()=>()=>{}},
    ephemeris:{at:sample},status:()=>({generation:1,mode:'table'}),instant:()=>42,observer:c=>c.position})
  return {...world,...world.service,weather(v){visibilityM=v;revision++},lose(){missing=true}}
}

test('the sky checks each framebuffer allocation once, including resize, probes and recovery',async t=>{
  const world=fixture(),clock=manualClock(),canvas=new EventTarget()
  let queries=0,draws=0,valid=true,bound=null
  const gl={FRAMEBUFFER_COMPLETE:1,checkFramebufferStatus(){queries++;return Number(valid)},getProgramParameter:()=>true}
  const renderer={domElement:canvas,extensions:{has:()=>true},compile(){},initRenderTarget(){},
    properties:{get:()=>({currentProgram:{program:{}}})},getContext:()=>gl,
    getRenderTarget:()=>bound,setRenderTarget(next){bound=next},getActiveCubeFace:()=>0,getActiveMipmapLevel:()=>0,
    render(){draws++},readRenderTargetPixels(){}}
  const gfx={air:new Air(),sky:{material:new T.ShaderMaterial()},textures:{sky:null}}
  const view=rendererSky(renderer,gfx,new T.Scene(),clock)
  t.after(view.stop)
  await Promise.resolve()
  const render=y=>view.bind(world,{...world.sample({...from,y}),zenith:white,horizon:white,direct:white})
  render(1);render(2);render(3)
  assert.deepEqual([draws,queries],[3,1])
  view.select('full')
  render(4);render(5)
  assert.deepEqual([draws,queries],[5,2])
  const model=world.profile(world.sample(from))
  for(let i=0;i<2;i++)view.probe(model,ray(74,sun))
  render(6)
  assert.deepEqual([draws,queries],[8,4])
  canvas.dispatchEvent(new Event('webglcontextlost'))
  canvas.dispatchEvent(new Event('webglcontextrestored'))
  await Promise.resolve()
  valid=false
  render(7)
  assert.equal(bound,null)
  assert.match(view.life.status.reason,/incomplete/)
  assert.deepEqual([draws,queries],[8,5])
  valid=true
  clock.advance(2)
  await Promise.resolve()
  render(8);render(9)
  assert.deepEqual([draws,queries],[10,6])
})
test('sphere roots, shell, inward shadow and density scales',()=>{
  const tangent=Math.sqrt(top*(2*earth+top))
  close(limits(0,1).end,top)
  close(limits(0,0).end,tangent)
  close(limits(0,-1).end,0)
  close(limits(top,1).end,0)
  close(limits(top,-tangent/(earth+top)).end,2*tangent)
  assert.ok(limits(0,-.001).ground)
  assert.deepEqual(sunlight(0,-.001,aerosol(30000)),black)
  for(const H of [1200,8000]){
    close(density(0,H),1);close(density(H,H),Math.exp(-1))
    close(density(top+1,H),0);close(column(-10,0,H),1)
    close(column(-H,H,H),1-Math.exp(-1)/2)
    close(column(H,-H,H),column(-H,H,H))
  }
  close(density(545,8000),.934144);close(density(545,1200),.634977)
})
test('forward Mie lobe, independent species and numerical reference',()=>{
  for(const [mu,r,m] of [[-1,.119366,.004912],[0,.059683,.013640],[1,.119366,3.580986]]){
    close(phase(mu).rayleigh,r,1e-5);close(phase(mu).mie,m,1e-5)
  }
  const w=fixture(),base=w.profile(w.sample(from))
  for(const up of [.658246644,-.001343511,-.111700307]){
    const model={...base,sun:[-Math.sqrt(1-up*up),up,0]}
    const d=ray(74,unit([-.9,.21,.1]))
    const both=transport(model,d)
    const a=transport({...model,mie:false},d),b=transport({...model,rayleigh:false},d)
    if(up>0){
      same(a.I.map((x,i)=>x+b.I[i]),both.I)
      assert.ok(a.I.every(x=>x>0)&&b.I.every(x=>x>0))
    }
    const result=reference(model,d)
    assert.ok(result.change<=.0005)
    same(both.T,result.T,.002)
    same(both.I,result.I,.012)
  }
})
test('optical ranges, zero visibility and both sides of the sea-level datum',()=>{
  const w=fixture()
  for(const v of [0,1,150,1200,4000,15000,25000,30000,200000]){
    w.weather(v)
    const d=Math.max(1,v)
    close(aerosol(v)+R[1],Math.log(20)/d,1e-14)
    for(const f of [0,.5,1]){
      const {T,I}=w.segment(from,east(d*f))
      close(T[1],20**-f)
      if(!f)assert.deepEqual(I,black)
    }
  }
  w.weather(30000)
  close(w.segment({...from,y:545},from).T[1],.95605)
  close(w.segment(from,east(545)).T[1],.947032)
  close(w.segment({...from,y:-4.82},{...east(545),y:-4.82}).T[1],.947032)
  assert.deepEqual(w.segment({...from,y:120000},{...east(545),y:120000}).T,white)
})
test('composition, opaque and neutral sheets, absorbing volumes and order by owner',()=>{
  const w=fixture(),end=east(30000)
  for(const [a,b,m] of [[from,end,east(15000)],[{...from,y:545},from,{...from,y:272.5}]]){
    const full=w.segment(a,b),near=w.segment(a,m),far=w.segment(m,b),both=join(near,far)
    same(full.I,both.I,.003);same(full.T,both.T,.001)
    for(const t of [white,black]){
      const off=w.registerLayer('test',(_,__,[,d])=>({distance:d/2,T:t,I:black}))
      const c=w.segment(a,b)
      same(c.I,t===white?full.I:near.I,.003)
      same(c.T,t===white?full.T:black,.001)
      off();off();same(w.segment(a,b).I,full.I)
    }
  }
  const z=w.registerLayer('z',()=>({distance:0,T:white,I:white}))
  const a=w.registerLayer('a',()=>({distance:0,T:black,I:[.1,.2,.3]}))
  same(w.segment(from,end).I,[.1,.2,.3]);z();a()
  const controller=new AbortController()
  const ext=R.map(r=>r+aerosol(30000))
  w.registerLayer('fog',()=>({start:0,end:30000,total:true,extinction:ext,scattering:black}),controller.signal)
  close(w.segment(from,end).T[1],.05)
  controller.abort()
  w.registerLayer('absorber',()=>({start:1,end:51,extinction:[.01,.01,.01],scattering:black}))
  close(w.segment(from,end).T[1],.05*Math.exp(-.5))
})
test('readers are isolated, diagnostics are immutable and fallback survives a missing sample',()=>{
  const w=fixture(),d=[0,1,0],f=w.frame({position:from})
  assert.ok(Object.isFrozen(f)&&Object.isFrozen(f.sun)&&Object.isFrozen(f.zenith))
  assert.throws(()=>w.skyAt(from,black));assert.throws(()=>w.segment(from,{...from,z:NaN}))
  w.registerLayer('bad',()=>{throw Error('injected')})
  w.registerLayer('recursive',()=>w.skyAt(from,d))
  w.registerLayer('negative',()=>({distance:0,T:[1,1,-1],I:white}))
  assert.throws(()=>w.registerLayer('bad',()=>undefined))
  for(let i=0;i<2;i++)same(w.skyAt(from,d).rgb,f.zenith)
  assert.equal(w.providers.stats().errors,3)
  w.weather(25000);w.skyAt(from,d);assert.equal(w.providers.stats().errors,6)
  w.lose();assert.equal(w.frame({position:from}).visibilityM,25000)
  w.stop();assert.throws(()=>w.skyAt(from,d),{name:'AbortError'})
})
test('5/7/12 second attempt timeline, restoration, late allocations and teardown',async()=>{
  const clock=manualClock(),jobs=[],events=[]
  let disposed=0
  const life=recovery(()=>new Promise(resolve=>jobs.push(()=>resolve({dispose(){disposed++}}))),clock)
  const off=life.subscribe(s=>events.push(s))
  life.retry();clock.advance(5);assert.equal(life.status.reason,'timeout')
  clock.advance(2);assert.equal(jobs.length,2)
  clock.advance(5);assert.equal(life.stats().pending,false)
  assert.equal(events.filter(e=>e.event==='skyFailed').length,2)
  life.lost();life.retry();jobs[2]();await Promise.resolve()
  const ready=life.status
  jobs[0]();jobs[1]();await Promise.resolve()
  assert.equal(ready,life.status);assert.equal(ready.event,'skyReady')
  assert.equal(disposed,2)
  off();life.stop();life.stop();assert.equal(disposed,3)
  assert.deepEqual(life.stats(),{callbacks:0,pending:false,targets:0})
})

test('material inputs preserve changing coatings and remove only owned samplers',()=>{
  const w=fixture(),prior=()=>black
  let coating={wetness:.2,snow:.3,exposure:.6,sky:prior}
  const contribute=materialInputs({surfaceAt:()=>({coating}),setEnvironment:frame=>{coating={...frame}}},{})
  const f=w.frame({position:from})
  contribute(f)
  assert.equal(coating.sky,f.sampleSky)
  assert.ok(Object.isFrozen(coating.reflectionProbe([0,1,0])))
  assert.deepEqual(coating.reflectionProbe([0,1,0]),f.zenith)
  coating={...coating,wetness:.9}
  w.weather(4000)
  contribute(w.frame({position:from}))
  assert.notEqual(coating.sky,f.sampleSky)
  const replacement=()=>white
  coating={...coating,reflectionProbe:replacement}
  contribute()
  assert.deepEqual(coating,{wetness:.9,snow:.3,exposure:.6,sky:prior,reflectionProbe:replacement})
  w.stop()
})
