import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {strength,material,MaterialImpacts} from './index.ts'
import {validate,rows} from './bank.ts'
import {Variations} from '../sound-asset-pipeline/variations.ts'
import {install} from './qa.ts'
import {labs} from '../physics-and-ragdoll/lab.ts'
import {classify,negativeRoutes} from '../../../tools/things/subtitles-and-captions/inventory.mjs'
import report from '../../../tools/things/material-impact-sounds/report.json' with {type:'json'}

test('energy and speed gates, overflow, mass limits and register',()=>{
  for(const input of [[Infinity,1],[1,NaN],[.199,2],[.2,.00999]])assert.equal(strength(...input),undefined)
  for(const [e,g] of [[.01,.11180],[1,.35355],[4,.5],[8,.59460],[16,.70711],[64,1],[400,1]]){
    const r=strength(.2,e)
    assert(Math.abs(r.gain-g)<.0001);assert.equal(r.firm,e>=4)
  }
  assert.equal(strength(Number.MAX_VALUE,1).pitch,2**(1/6))
  assert.equal(strength(.2,Number.MAX_VALUE).pitch,2**(-.5))
})
test('surface and weather tags',()=>{
  for(const [tag,f] of [['0-ice-0','wood'],['5-ice-4','soil'],['5-ice-5','ceramic'],['10-ice-10','ceramic']])
    assert.equal(material('ground-wood-snow-'+tag,'floor','city'),f)
  assert.equal(material('road','chassis','cars'),'sheet')
  assert.equal(material('wall','glass-front','cars'),'glass')
  assert.equal(material('ground-grass','field','city'),'soil')
})
test('all calibrated strikes satisfy the effects limits',()=>{
  validate()
  for(const f in rows)for(const strength of [0,1]){
    const r=report.sets[f+strength]
    assert(r.pass&&r.takes.length===4&&Math.max(...r.peaks.flat())<=-2)
  }
})
test('strict caption inventory includes only the nonbreaking contact',()=>{
  negativeRoutes()
  const file='src/things/material-impact-sounds/index.ts',src=readFileSync(file,'utf8')
  assert.deepEqual(classify(file,src).map(r=>r.route),['material-hit','material-scrape','material-roll'])
  assert.throws(()=>classify(file,src.replace('material-hit','impact')),/Unclassified/)
  const bank=file.replace('index','bank')
  assert.deepEqual(classify(bank,readFileSync(bank,'utf8')),[])
  assert.throws(()=>classify(bank,'c.createOscillator()'),/Unclassified/)
})
test('delayed admission cutoff, selection failure, local cap and solver replacement',()=>{
  let now=0,stops=0
  const handlers=new Map(),active=new Map(),trace=[]
  const solver={on(kind,fn){handlers.set(kind,fn);return ()=>handlers.delete(kind)}}
  const axis={x:0,y:0,z:0}
  const audio={pose:{ear:axis,right:axis,forward:axis},observe:()=>()=>{},batchLevels:f=>f(),
    register(owner,key,s){
      const h={ready:Promise.resolve(),start({expires}){this.expires=expires;this.requested=true},dispose(){active.delete(key);stops++},s}
      active.set(key,h);return h
    }}
  const service=new MaterialImpacts(audio,new Variations(),()=>now)
  service.connect(solver,138)
  service.observe(()=>{throw Error('isolated')})
  service.observe(e=>trace.push(e))
  for(let i=99;i>=0;i--)service.inject({key:String(i).padStart(3,'0'),actor:String(i),time:0,
    normal:[1,0,0],point:axis,pair:['glass','concrete'],closing:4,energy:8,fail:true})
  service.flush()
  assert.equal(active.size,12);assert(active.has('011')&&!active.has('012'))
  assert.equal(trace.filter(e=>e.phase==='suppressed').length,88)
  const h=active.get('000')
  assert(.039<h.expires&&.040===h.expires)
  assert.throws(()=>h.s.asset.instrument({},null,0),/createWaveShaper/)
  const stale=handlers.get('impact')
  service.connect({...solver})
  stale({})
  service.dispose();service.dispose()
  assert.equal(stops,12);assert.equal(handlers.size,0)
})

import {play} from './bank.ts'
import {PhysicsService} from '../physics-and-ragdoll/service.ts'
import {AudioService} from '../audio-system/index.ts'
test('partial construction disconnects every node and stops scheduled sources',()=>{
  const nodes=[]
  const param={setValueAtTime(){return this},exponentialRampToValueAtTime(){return this},linearRampToValueAtTime(){return this}}
  const create=()=>{
    const n={gain:param,frequency:{},connect(out){return out},start(){this.started=true},
      stop(t){this.end=t},disconnect(){this.disconnected=true}}
    nodes.push(n)
    return n
  }
  const c={createGain:create,createWaveShaper:create,createOscillator:create,sampleRate:48000,
    createBufferSource(){throw Error('driver unavailable')}}
  assert.throws(()=>play(c,{},0,{pair:['glass','wood'],pitch:1,firm:true},2),/driver unavailable/)
  assert(nodes.every(n=>n.disconnected))
  assert.deepEqual(nodes.filter(n=>n.started).map(n=>[n.frequency.value,n.end]),[[1530,undefined],[3670,undefined]])
})
test('real long frame retains two episodes while closed, stale binding cannot erase newer face',()=>{
  const s=new PhysicsService(),audio=new AudioService()
  const service=new MaterialImpacts(audio,new Variations(),()=>0)
  service.connect(s,138)
  const trace=[],other=[]
  service.observe(e=>trace.push(e))
  service.observe(e=>other.push(e))
  s.surface('hard','hard',{friction:0,restitution:.5})
  for(const z of [-2,-4])for(const side of [0,1]){
    const result=s.registerBody({id:z+'-'+side,owner:'lab',gravity:false,position:[side?0:-1.4,1,z],
      velocity:[side?0:4,0,0],mass:2,parts:[{id:'ball',shape:{kind:'sphere',radius:.2}}]})
    assert(result.ok)
    if(!side){
      const off=service.bind(result.handle,'ball',1,'glass')
      service.bind(result.handle,'ball',2,'pipe')
      off();off()
    }
  }
  s.advance(.4);service.flush()
  assert.deepEqual(trace.filter(e=>e.phase==='resolved').map(e=>e.pair),[['pipe','concrete'],['pipe','concrete']])
  assert.equal(trace.filter(e=>e.phase==='suppressed').length,2)
  assert.deepEqual(trace,other)
  for(const [i,e] of trace.entries()){
    for(const v of [e,e.point,e.pair,e.normal,e.parts,e.handles,...e.handles,e.inferred,e.raw])assert(Object.isFrozen(v))
    assert.notEqual(e.handles[0],other[i].handles[0])
    assert.equal(s.read(e.handles[0]),null)
  }
  assert.equal(audio.stats().handles,0)
  service.dispose();s.dispose();audio.dispose()
})

test('the impact lab stops observing at its trace limit and records again after reset',async t=>{
  const physics={},listeners=new Set(),cleanup=[],previous=globalThis.window
  globalThis.window={__take:{drain:async()=>{}}}
  t.after(()=>{
    if(previous===undefined)delete globalThis.window
    else globalThis.window=previous
    labs.delete(physics)
  })
  labs.set(physics,{ready:true,tick:0,reset:async()=>{},service:{surface(){}}})
  const lab=install({physics,player:{grounded:true},signal:new AbortController().signal,onCleanup:f=>cleanup.push(f)},
    {observe(fn){listeners.add(fn);return ()=>listeners.delete(fn)},connect(){}})
  const send=key=>{for(const fn of listeners)fn({key})}
  for(let i=0;i<2050;i++)send(i)
  assert.equal(listeners.size,0)
  assert.deepEqual(lab.trace().map(e=>e.key),Array.from({length:2048},(_,i)=>i))
  await lab.reset('empty')
  send('old')
  await lab.reset('empty')
  send('new')
  assert.deepEqual(lab.trace(),[{key:'new'}])
  for(const fn of cleanup)fn()
  assert.equal(listeners.size,0)
})
