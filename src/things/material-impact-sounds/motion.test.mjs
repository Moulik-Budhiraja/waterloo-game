import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {motion,validateMotion} from './motion.ts'
import {Phase,Travel} from './travel.ts'
import {rows} from './bank.ts'
import {classify} from '../../../tools/things/subtitles-and-captions/inventory.mjs'
import report from '../../../tools/things/material-impact-sounds/motion-report.json' with {type:'json'}

test('load, slip and travel use independent inclusive gates',()=>{
  for(const args of [[0,1,1],[1,.149,0],[1,0,0],[1,Infinity,2],[2,-1,1]])assert.equal(motion(...args),undefined)
  assert.equal(motion(2,.999,2).family,'roll')
  assert.equal(motion(2,1,2).family,'scrape')
  assert.equal(motion(8,.15,0).q,.5375)
  assert.equal(motion(16,9,0).q,2)
  for(const [m,v,g] of [[8,.15,.07746],[2,2,.2],[.5,4,.2],[8,4,.4],[16,4,.4]])
    assert(Math.abs(motion(m,0,v).gain-g)<.00001)
})
test('phase integrates interrupted ramps and virtual intervals',()=>{
  const phase=new Phase(0,1)
  phase.set(2,2)
  assert(Math.abs(phase.read(2.01).q-1.5)<1e-8)
  phase.set(2.01,.5)
  assert(Math.abs(phase.read(4.03).elapsed-3.0325)<1e-8)
})
test('all sustained sets pass full-length meter and corner peaks',()=>{
  validateMotion()
  for(const f in rows)for(const family of ['scrape','roll']){
    const r=report.sets[f+family]
    assert(r.pass&&r.takes.length===4&&r.takes.every(t=>t.frames===768000))
    assert(r.peaks.flat().length===16&&Math.max(...r.peaks.flat())<=-2)
  }
})
test('only the classified tone and band source and two movement routes are allowed',()=>{
  const path='src/things/material-impact-sounds/',file=path+'motion.ts',src=readFileSync(file,'utf8')
  assert.deepEqual(classify(file,src),[])
  for(const call of ['createBufferSource','createOscillator'])
    assert.throws(()=>classify(file,src+'\nc.'+call+'()'),/Unclassified/)
  const index=path+'index.ts'
  for(const family of ['roll','scrape'])
    assert.throws(()=>classify(index,readFileSync(index,'utf8').replace('material-'+family,'impact')),/Unclassified/)
})
const row={parent:'p',actor:'a',point:{x:0,y:0,z:0},parts:['a','b'],pair:['wood','glass'],mass:2,slip:0,travel:2}
test('coincident parts, single missed step, family transfer, rest and fresh occurrence',()=>{
  const t=new Travel(),out=[]
  for(const step of [1,3,4,6,7]){
    if(step!==6)t.add({...row,step,time:step/120,slip:step===4?1:0})
    if(step===1)t.add({...row,step,time:step/120,parts:['b','c']})
    t.flush({tick:step},step/120,1,(v,end)=>out.push([v.key,v.family,end,v.parts]))
  }
  assert.deepEqual(out.map(r=>r[2]),[undefined,undefined,'transfer',undefined,'rest',undefined])
  assert.equal(out[0][0],out[1][0]);assert.notEqual(out[0][0],out.at(-1)[0])
  assert.deepEqual(out[0][3],row.parts)
})
test('world seam keeps phase and moving handle, suspension stops even without a missing-region event',()=>{
  const t=new Travel(),h={owner:'props',id:'m',generation:1},out=[]
  const s={read:x=>x===h?{mode:'awake',mass:2,velocity:[2,9,0],level:1}:undefined,location:()=>({suspended:s.tick===3})}
  for(const step of [1,2,3]){
    s.tick=step
    const event={step,time:step/120,a:h,b:{owner:'world',id:String(step),generation:0},normal:[0,1,0],
      point:[step,0,0],parts:[['a','b']],materials:['glass','wood']}
    for(const kind of ['slide','roll'])t.capture({resolve:(_,p,x,material)=>({material})},s,{...event,kind,slip:.001})
    t.flush(s,step/120,1,(v,end)=>out.push([v.key,v.family,end,v.point.x]))
  }
  assert.equal(new Set(out.map(r=>r[0])).size,1)
  assert(out.every(r=>r[1]==='roll'))
  assert.deepEqual(out.map(r=>r[3]),[1,2,3,3])
  assert.equal(out.at(-1)[2],'suspended');assert.equal(t.active.size,0)
})
test('a quiet slide retains its point and materials when a roll makes it audible',()=>{
  const t=new Travel(),out=[]
  const a=Object.freeze({owner:'rig/FootL',id:'player',generation:4})
  const b=Object.freeze({owner:'world',id:'floor',generation:0})
  let reads=0,resolves=0
  const s={tick:1,read:()=>assert.fail('full snapshot'),location:()=>{},
    motion(h){
      assert.equal(h,a)
      reads++
      return {mode:'awake',mass:2,velocity:[2,9,0],level:1}
    }}
  const bank={resolve(h,p,x,material){resolves++;return {material,inferred:false}}}
  const slide={kind:'slide',step:1,time:1/120,a,b,point:[1,2,3],normal:[0,1,0],
    parts:[['sole','floor']],materials:['rubber','wood'],slip:.001}
  t.capture(bank,s,{...slide,b:{...a,owner:'rig/ShinL'}})
  assert.equal(reads,0)
  t.capture(bank,s,slide)
  t.capture(bank,s,{...slide,kind:'roll',point:[9,9,9],materials:['glass','ceramic'],slip:0})
  t.flush(s,0,1,(v,end)=>out.push([v,end]))
  assert.equal(resolves,2)
  assert.equal(out.length,1)
  const [[shot]]=out
  assert.deepEqual(shot.point,{x:1,y:2,z:3})
  assert.deepEqual(shot.pair,['rubber','wood'])
  assert.equal(shot.family,'roll')
  assert.equal(shot.slip,.001)
  assert.equal(shot.travel,2)
  assert.equal(shot.player,true)
})
test('reusing silent contacts keeps the order of qualifying parts and leaves published samples untouched',()=>{
  const t=new Travel(),out=[]
  const bodies=['one','two'].map(id=>Object.freeze({owner:'tools',id,generation:1}))
  const s={tick:0,location:()=>{},motion:()=>({mode:'driven',mass:2,velocity:[2,0,0],level:1})}
  const bank={resolve:(_,p,x,material)=>({material,inferred:false})}
  const slide=(i,part,slip)=>t.capture(bank,s,{kind:'slide',step:s.tick,time:s.tick/120,
    a:bodies[i],b:{owner:'world',id:'floor',generation:0},normal:[0,1,0],point:[s.tick,i,0],
    parts:[[part,'floor']],materials:['sheet','wood'],slip})
  const flush=()=>t.flush(s,s.tick/120,3,(v,end)=>{if(!end)out.push(v)})
  slide(0,'edge',.01);slide(1,'edge',.01);flush()
  assert.equal(out.length,0)
  s.tick++
  slide(0,'edge',.01);slide(1,'corner',.3);slide(0,'corner',.2);flush()
  assert.deepEqual(out.map(x=>[x.handles[0].id,x.parts[0],x.key]),[
    ['two','corner','motion/3/1'],['one','corner','motion/3/2']])
  const held=structuredClone(out)
  s.tick++
  slide(0,'heel',.4);slide(1,'tip',.4);flush()
  assert.deepEqual(out.slice(0,2),held)
})

test('only adjacent reports on the same solved contact share a motion read',()=>{
  const t=new Travel(),out=[]
  const a=Object.freeze({owner:'props',id:'A',generation:1}),b=Object.freeze({owner:'world',id:'B',generation:0})
  let reads=0
  const solver={tick:1,notifying:true,location(){},motion(){
    return {mode:'awake',mass:2,velocity:[++reads,1,0],level:1}
  }}
  const bank={resolve:(_,p,x,material)=>({material,inferred:false})}
  const contact={a,b,step:1,time:1/120,normal:Object.freeze([0,1,0]),point:Object.freeze([0,0,0]),
    parts:Object.freeze([Object.freeze(['ball','floor'])]),materials:Object.freeze(['glass','wood'])}
  const report=(kind,extra={})=>t.capture(bank,solver,Object.freeze({...contact,kind,...extra}))
  report('slide',{slip:.01})
  report('roll')
  assert.equal(reads,1)
  report('slide',{slip:.02})
  report('roll',{point:Object.freeze([2,0,0])})
  assert.equal(reads,3)
  t.flush(solver,0,1,v=>out.push(v))
  assert.equal(out.length,1)
  assert.equal(out[0].travel,3)
  assert.equal(out[0].slip,.02)
  assert.equal(out[0].point.x,0)
})

import {MaterialImpacts} from './index.ts'
import {PhysicsService} from '../physics-and-ragdoll/service.ts'
import {AudioService} from '../audio-system/index.ts'
import {Variations} from '../sound-asset-pipeline/variations.ts'
test('real paired roll and slide reduce to one motion, removal inside a batch leaves no intent',()=>{
  const solver=new PhysicsService(),audio=new AudioService()
  const service=new MaterialImpacts(audio,new Variations(),()=>0)
  service.connect(solver,138)
  solver.surface('hard','hard',{friction:0,restitution:0})
  const trace=[]
  service.observe(e=>trace.push(e))
  const a=solver.registerBody({owner:'lab',id:'A',mass:2,position:[-1,.6,-3],spin:[0,0,-10],
    velocity:[2,0,0],resistance:0,parts:[{id:'ball',shape:{kind:'sphere',radius:.2}}]})
  solver.registerBody({owner:'lab',id:'plate',mode:'static',position:[0,.3,-3],
    parts:[{id:'top',shape:{kind:'box',half:[3,.1,.7]}}]})
  solver.advance(.1);solver.remove(a.handle);service.flush()
  const rows=trace.filter(e=>e.phase==='resolved')
  assert.equal(rows.length,12)
  assert(rows.every(e=>e.family==='roll'&&e.key===rows[0].key))
  assert.equal(trace.filter(e=>e.phase==='ended').length,1)
  assert.equal(audio.stats().handles,0)
  service.dispose();audio.dispose();solver.dispose()
})
test('range drop and re-entry preserve occurrence and a new material replaces it',()=>{
  const solver=new PhysicsService(),audio=new AudioService()
  const service=new MaterialImpacts(audio,new Variations(),()=>0)
  service.connect(solver)
  const trace=[]
  service.observe(e=>trace.push(e))
  for(const [step,x] of [0,32,1,1].entries()){
    assert(service.motion({...row,step,time:step/120,normal:[0,1,0],point:{x,y:0,z:0},
      pair:step===3?['sheet','glass']:row.pair}))
    service.flush()
    assert.equal(audio.stats().handles,x===32?0:1)
  }
  const resolved=trace.filter(e=>e.phase==='resolved')
  assert.equal(resolved[0].key,resolved[2].key)
  assert.notEqual(resolved[2].key,resolved[3].key)
  assert(resolved[3].attack)
  service.dispose();audio.dispose();solver.dispose()
})
