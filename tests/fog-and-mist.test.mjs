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
