import test from 'node:test'
import assert from 'node:assert/strict'
import {basin,k,lake,layers,vertical,weights} from '../src/things/fog-and-mist/field.ts'
import {grid} from '../src/things/fog-and-mist/column.ts'
import {section} from '../src/things/fog-and-mist/section.ts'
import {fog} from '../src/things/fog-and-mist/service.ts'
import {probes} from '../src/things/weather-system/sandbox.ts'
import {layers as registry} from '../src/things/sky-and-atmosphere/layers.ts'
const near=(a,b)=>assert(Math.abs(a-b)<1e-6,a+' vs '+b)
const p={x:1101,y:-5.267,z:421}
const G={sky:'Fog',precipitation:'none',rateMmH:0,wind:[1,0],celsius:8,snowDepthM:0,origins:{}}
const pair=(effective=G,natural={})=>({effective,natural,revision:1})
test('survey, shore, island and packed field',()=>{
  near(lake.stage,-6.267)
  near(lake.mask(p.x,p.z),1)
  const ring=[[0,0],[200,0],[200,200],[0,200]]
  const hole=ring.map(([x,z])=>[50+x/2,50+z/2])
  const straight=basin([ring,hole],-1)
  assert.deepEqual([0,24,48].map(d=>straight.mask(-d,100)),[1,.5,0])
  near(straight.mask(100,100),0)
  assert.deepEqual([1,5,8].map(vertical),[1,.5,0])
  const packed=grid()
  for(let i=0;i<2304;i++){
    const actual=packed[i>>2]>>>((i&3)*8)&255
    assert(Math.abs(actual/255-lake.mask(902+i%64*7,301+Math.floor(i/64)*7))<=.5/255)
  }
  assert.equal(layers(p,[1,0,0],10,k,()=>0),undefined)
  const [l]=layers(p,[1,0,0],10,k,()=>lake.stage)
  near(l.extinction[1],k);near(l.scattering[1],.98*k);near(l.end,10)
})
test('lit minus black, panes, closed door, two mirror legs and submerged path',()=>{
  for(const d of [0,75,150])for(const pool of [false,true]){
    const s=section(d,pool)
    near(s.lit[1]-s.black[1],20**(-d/(pool?75:150)))
  }
  const leg=section(75),whole=section(150)
  near(section(150,true,75).T[1],.05)
  for(let c=0;c<3;c++){
    near(leg.T[c]**2,whole.T[c])
    near(leg.I[c]*(1+leg.T[c]),whole.I[c])
    for(const alpha of [0,.5,1]){
      const pane=leg.black[c],behind=whole.lit[c]
      const window=section(150,true,0,undefined,alpha)
      near(window.lit[c],[behind,(behind+pane)/2,pane][alpha*2])
      near(window.T[c],whole.T[c]*(1-alpha))
    }
  }
  assert.throws(()=>section(2,true,3),RangeError)
})
test('weather shoulders, overrides, fronts, thaw and wind',()=>{
  const qa=probes(),s=qa.sandbox(17,1791280800000)
  try{
    qa.force({'*':{1:.99,2:0}})
    s.select()
    s.env.replacePins('debug',{wind:[1,0],celsius:8,snowDepthM:0})
    const selection=s.snapshotOverrides()
    const e={...G,origins:{sky:'provider',wind:'pin',celsius:'pin'}}
    for(const m of ['04','10'])for(const i of [0,1,2,3,4,5,5,4,3,2,1,0]){
      const t=Date.parse('2026-'+m+'-06T04:00:00-04:00')+[0,.5,1,4,4.5,5][i]*3600000
      const r=s.at(t),B=weights(pair(s.effectiveAt(t,selection),r)).B
      near(B,[0,.5,1,1,.5,0][i])
      if(B===.5)near(r.visibilityM,9075)
    }
    s.project(1791280800000)
    s.select('Clear')
    near(weights(s.current()).B,0)
    s.select()
    near(weights(s.current()).B,1)
    for(const front of [.5,1])near(weights(pair(e,{fog:.5,front})).B,.5*(1-front))
    for(const sky of ['Clear','Partly cloudy','Snow'])near(weights(pair({...G,sky})).B,0)
    near(weights(pair({...e,origins:{...e.origins,rateMmH:'pin'},rateMmH:1},{fog:1,front:0})).B,0)
    for(const [i,w] of [0,1.5,2.25,3,25].entries())near(weights(pair({...G,wind:[w,0]})).A,[1,1,.5,0,0][i])
    near(weights(pair({...G,celsius:1,snowDepthM:.01})).D,.25)
  }finally{qa.stop()}
})
test('one reader, immediate publication, isolated observers, withdrawal, stale callback and restart',()=>{
  const sky=registry()
  let publish,update
  sky.subscribe=fn=>{update=fn;fn({event:'skyReady'});return ()=>{}}
  sky.invalidateLayer=sky.invalidate
  sky.registerLayer=sky.register
  const start=()=>fog({current:()=>pair(),subscribe:(_,fn)=>{publish=fn;return ()=>{}}},
    {at:()=>({exposure:'open'})},sky,()=>lake.stage,1)
  const {service,stop}=start()
  let count=0
  const off=service.subscribe('test',()=>count++)
  assert.throws(()=>service.subscribe('test',()=>{}),RangeError)
  assert.throws(()=>service.at({...p,x:NaN}),RangeError)
  assert.deepEqual(service.path(p,p).intervals,[])
  near(service.path(p,{...p,x:p.x+10}).depth,k*10)
  near(service.at(p).E,k)
  update({event:'skyFailed'});near(service.at(p).E,0)
  update({event:'skyReady'});near(service.at(p).E,k)
  assert.equal(count,3);off();off()
  publish({...pair({...G,sky:'Clear'}),revision:2})
  assert.equal(sky.count,0);assert.equal(count,3)
  const stale=update
  stop();stop()
  assert.throws(()=>service.current(),{name:'AbortError'})
  const next=start()
  stale({event:'skyFailed'})
  assert.equal(sky.count,1);near(next.service.at(p).E,k)
  next.stop();assert.equal(sky.count,0)
})

import {readFileSync} from 'node:fs'
import {insideWorld} from '../src/geo.ts'
import {survey} from '../src/things/fog-and-mist/survey.ts'
import {field,deep,coefficients,riverLevel} from '../src/things/fog-and-mist/basins.ts'
import {arriving,rime,coverage,skirt,effects} from '../src/things/fog-and-mist/effects.ts'
test('thaw shares the existing fog, is wind independent and cannot stack',()=>{
  const {integrate}=field(()=>0)
  for(const wind of [0,1.5,2.25,3,25]){
    const {B,A,D}=weights(pair({...G,celsius:2,snowDepthM:.02,wind:[wind,0]}))
    const {shallow,thaw}=coefficients(B,A,D)
    near(shallow,0);near(thaw,2*k)
    for(const d of [50,150]){
      const list=integrate({x:0,y:0,z:0},[1,0,0],d,shallow,thaw)
      const depth=list.reduce((s,l)=>s+l.extinction[0]*(l.end-l.start),0)
      near(Math.exp(-k*d-depth),20**(-d/50))
    }
  }
  for(const [i,h] of [40,80,120].entries())near(deep(h),1-i/2)
  for(const [t,d] of [[-70,0],[0,0],[1,.5],[2,1],[4,1],[6,.5],[8,0],[70,0]]){
    for(const [s,f] of [[0,0],[.01,.5],[.02,1]]){
      const weight=(celsius,snowDepthM)=>weights(pair({...G,celsius,snowDepthM})).D
      near(weight(t,s),d*f)
      for(const delta of [-.001,.001]){
        if(s+delta>=0)assert(Math.abs(weight(t,s+delta)-d*f)<.076)
        if(Math.abs(t+delta)<=70)assert(Math.abs(weight(t+delta,s)-d*f)<.001)
      }
    }
  }
})
test('rime eligibility, windward coverage and additive halo footprint',()=>{
  for(const [t,R] of [[-30.001,0],[-30,1],[-2,1],[-1,.5],[-.1,.00725],[0,0]])near(rime(1,t,150),R)
  near(rime(1,-2,477.336),.5);near(rime(1,-2,804.672),0);near(rime(1,-2,150,0),0)
  for(const [w,west,east] of [[1,.8,.2],[-1,.2,.8],[0,.2,.2],[.25,.5,.2]]){
    const [u]=arriving([w,0])
    near(coverage(1,-u,true),west);near(coverage(1,u,true),east)
  }
  near(coverage(1,.75,false),.2);near(coverage(1,.75,true,.5,.5),.35)
  near(coverage(1,.75,true,1),0)
  const h=1-Math.exp(-150*k)
  near(skirt(12,h,.5).diameter,34.8);near(skirt(12,h,.5).energy,.18703125)
  near(skirt(48,1,1).diameter,48);near(skirt(12,0,0).energy,0)
})
test('all dated basins, shared keys, overlap and high bluff',()=>{
  const count=kind=>survey.filter(s=>s.kind===kind).length
  assert.deepEqual(['creek','stream','grass','pitch','marsh'].map(count),[94,8,101,6,29])
  assert(!survey.some(s=>s.kind==='marsh'&&s.id===444))
  const f=field((x,z)=>x>5000?riverLevel(x,z):x>1000&&x<1200?lake.stage:0)
  let outside=0
  for(const [x,z,id] of [[680.14,291.52,'Laurel/'],[-1169,-360,174],[1101,421,55],[-874,-520,'Playing Field 4'],
    [3572,2624,40],[9076,6734,272],[10530,8448,272],[4706,7472,449]]){
    const level=f.sample(x,-100,z).stage,q=f.sample(x,level+1,z)
    assert(q.sourceIds.some(s=>id==='Laurel/'?String(s).startsWith(id):s===id),JSON.stringify(q))
    near(q.M,1)
    if(!insideWorld(x,z))outside++
    console.log(x,z,q.sourceIds,level,q.inferred)
  }
  assert.equal(outside,4)
  near(f.sample(10530,298.040619-330,8448).M,0)
  const {rowSpans}=JSON.parse(readFileSync('tools/world/findings/spec-city-terrain-elevation/readings.json'))
  const keys=new Set()
  for(const rows of Object.values(rowSpans))for(const [j,a,b] of rows)for(let i=a;i<=b;i++)keys.add(i+'_'+j)
  assert.equal(keys.size,3288)
  let edges=0
  for(const order of [[...keys],[...keys].reverse()])for(const key of order){
    const [i,j]=key.split('_').map(Number),x=i*256+128,z=j*256+128
    const q=f.sample(x,0,z)
    near(f.sample(x,q.floor+1,z).W*2*k,2*k)
    for(const [di,dj] of [[0,1],[1,0]])if(keys.has((i+di)+'_'+(j+dj))){
      const u=x+128*di,v=z+128*dj
      near(f.sample(u-1e-7*di,0,v-1e-7*dj).M,f.sample(u+1e-7*di,0,v+1e-7*dj).M)
      edges++
    }
  }
  assert.equal(edges,2*6394)
})
test('vehicle query, fallback and rebind leave no stale ice or glow',()=>{
  const renderer={},sky=registry()
  let status
  sky.registerLayer=sky.register;sky.invalidateLayer=sky.invalidate
  sky.subscribe=fn=>{status=fn;fn({event:'skyReady'});return ()=>{}}
  for(let gen=1;gen<=2;gen++){
    const effective={...G,visibilityM:150,celsius:-2}
    const {service,stop}=fog({current:()=>pair(effective),subscribe:()=>()=>{}},
      {at:()=>({...effective,exposure:'open'})},sky,()=>0,gen,renderer)
    const a={x:0,y:1,z:0},b={...a,x:150},link=effects(renderer)
    near(service.path(a,b).H,.95);near(service.path(a,b).depth,0)
    near(link.ice.value[0],1);near(link.halo(a,b),.95)
    status({event:'skyFailed'});assert(!link.halo);near(link.ice.value[0],0)
    status({event:'skyReady'});near(link.ice.value[0],1)
    stop();stop();assert(!link.halo);near(link.ice.value[0],0)
  }
})

import {PerspectiveCamera,Scene} from 'three'
import {Bounds} from '../src/physics.ts'
import {specimen} from '../src/trees.ts'
import {renderBinding} from '../src/things/night-light-rendering/renderer.ts'
import {source} from '../src/things/night-light-rendering/photometry.ts'

test('a powered static head, opaque interruption, removal and flight share one skirt',()=>{
  const scene=new Scene(),camera=new PerspectiveCamera(55,16/9,.1,1250),renderer={initTexture(){}}
  const physics={walls:new Bounds(),headers:new Bounds(),outdoor:new Bounds()}
  const binding=renderBinding(scene,physics,renderer),original=scene.onBeforeRender
  const lamp=enabled=>source('air',{position:{x:0,y:0,z:-150},id:'head',key:'lamp',world:'waterloo',level:0,
    kind:'spot',axis:{x:0,y:-1,z:0},inner:55,outer:85,gate:'automatic',enabled,candela:320,rangeM:16,
    kelvin:3000,evidence:{position:'isolated'}},1)
  effects(renderer).halo=()=>.95
  function read(world){
    world.onBeforeRender(renderer,world,camera)
    const g=world.children[0].geometry
    return g.drawRange.count?g.getAttribute('fogHalo').getX(0):0
  }
  for(let i=0;i<2;i++){
    binding.stage([lamp(true)])();binding.resume();binding.apply(1)
    near(read(scene),.95)
    binding.stage([lamp(false)])();near(read(scene),0)
    binding.stage([lamp(true)])()
    physics.walls.line([-1,-75],[1,-75],.1,-1,1)
    near(read(scene),0)
    physics.walls=new Bounds()
    near(read(scene),.95)
    const sheet=new Scene()
    binding.view(sheet,1,()=>near(read(sheet),.95))
    assert.equal(sheet.children.length,0)
    binding.stage([])();near(read(scene),0)
    binding.suspend();assert.equal(scene.onBeforeRender,original)
  }
})
test('separate branch masks retain the hazel split and rest geometry at every tier',()=>{
  for(const tier of [0,1,2]){
    const {wood,leaf}=specimen(0,0,tier)
    const {fineWood,bough,position}=wood.attributes
    assert.equal(fineWood.count,position.count)
    assert(fineWood.array.includes(0))
    assert.equal(fineWood.array.includes(1),tier<2)
    assert(!bough.array.includes(1))
    wood.dispose();leaf.dispose()
  }
})
test('ground publication invalidates the entire feather window once and ignores late data after stop',()=>{
  const sky=registry()
  sky.registerLayer=sky.register;sky.invalidateLayer=sky.invalidate
  sky.subscribe=fn=>{fn({event:'skyReady'});return ()=>{}}
  const h=fog({current:()=>pair(),subscribe:()=>()=>{}},{at:()=>({exposure:'open'})},sky,()=>lake.stage,1)
  const before=sky.version,old={},pages=new Map([['4_1',old]])
  h.refresh(pages);h.refresh(pages)
  assert.equal(sky.version,before+1)
  const rejected=new Map([['4_1',{}]])
  // A staged page is not in LocalGround.pages until the owner commits it.
  h.refresh(pages);assert.equal(sky.version,before+1)
  h.refresh(rejected);assert.equal(sky.version,before+2)
  h.stop()
  const after=sky.version
  h.refresh(pages);assert.equal(sky.version,after)
})
