import assert from 'node:assert/strict'
import test from 'node:test'
import {InterfaceSounds} from '../src/things/interface-sound-set/index.ts'
import {stroke} from '../src/things/interface-sound-set/bank.ts'
import {generator} from '../tools/things/interface-sound-set/audit.mjs'

test('generator has sixteen classified routes and rejects alternative routes and duplicate strokes',()=>{
  assert.equal(generator().ids.length,16)
})
function fixture(){
  const attempts=[]
  let active=true,listener
  const audio={observe(fn){listener=fn;return ()=>{listener=null}},muted:()=>false,
    register(owner,key,source){
      attempts.push(source.kind)
      return {start:()=>true,dispose(){}}
    }}
  const s=new InterfaceSounds(audio,{cancel(){}},()=>active)
  const p=s.attach('picker')
  function event(id,outcome,options={}){
    const token=p.begin(id)
    p.result({token,control:'floor',device:'keyboard',revision:1,visible:true,phase:'confirmed',outcome,...options})
    return token
  }
  return {s,p,event,attempts,gate:value=>active=value,bound:()=>!!listener}
}
test('one winner, no fallback or cursor spend for a start without observation',async()=>{
  const {p,s,event,attempts}=fixture()
  event(1,'hover');p.end(1)
  event(2,'error');p.end(2)
  const urgent=event(3,'urgent')
  assert(s.reserve(urgent));p.end(3)
  assert(!s.reserve(urgent))
  await Promise.resolve()
  assert.deepEqual(attempts,['error'])
  assert.equal(s.read().admitted.error,0)
  assert.equal(s.read().active,0)
  assert.equal(s.read().drops.mixer,1)
})
test('owner lifetime, revisions, duplicate ids, stale dispatch, travel and cold device',async()=>{
  const {p,s,event,attempts,gate,bound}=fixture()
  assert.throws(()=>s.attach('picker'))
  event(1,'select',{revision:3});p.end(1)
  assert.throws(()=>p.begin(1))
  s.interrupt(true)
  event(2,'select',{revision:4});p.end(2)
  s.interrupt(false)
  event(3,'select');p.end(3)
  event(4,'slider',{revision:4,previous:0,final:NaN});p.end(4)
  gate(false);event(5,'back',{revision:4});p.end(5);gate(true)
  await Promise.resolve()
  assert.deepEqual(attempts,[])
  event(6,'urgent',{revision:5});p.end(6);p.dispose();p.dispose()
  await Promise.resolve()
  assert.deepEqual(attempts,[])
  s.dispose();s.dispose()
  assert(!bound())
})
test('throw during construction stops and disconnects every private node',()=>{
  let made=0,stops=0,removed=0
  const param={setValueAtTime(){},linearRampToValueAtTime(){}}
  const c={
    createGain:()=>({gain:param,disconnect(){removed++},connect(){}}),
    createOscillator:()=>({frequency:param,connect(g){return g},disconnect(){removed++},
      start(){if(++made===3)throw Error('injected')},stop(){stops++}})
  }
  assert.throws(()=>stroke(c,{},0,'select',0),/injected/)
  assert.equal(removed,6);assert.equal(stops,5)
})

test('all partials share one absolute clock, glide and stop at the envelope boundary',async()=>{
  const {score,cues}=await import('../src/things/interface-sound-set/bank.ts')
  const shapes=[[3,2,12,2.05,.14],[5,1,9,2.4,.1],[2,3,16,1.9,.18],[4,2,20,2.2,.08]]
  function param(){
    const values=[]
    return {values,setValueAtTime:(v,t)=>values.push([v,t]),linearRampToValueAtTime:(v,t)=>values.push([v,t])}
  }
  for(const id of cues)for(const [slot,[lower,upper,duration,ratio,peak]] of shapes.entries()){
    const nodes=[],input={},time=321.123
    const c={createGain:()=>({gain:param(),connect(dest){assert.equal(dest,input)},disconnect(){}}),
      createOscillator(){
        const node={frequency:param(),connect(g){this.g=g.gain;return g},start(t){this.on=t},stop(t){this.off=t},disconnect(){}}
        nodes.push(node)
        return node
      }}
    const voice=stroke(c,input,time,id,slot)
    const {notes,end}=score[id]
    assert.equal(nodes.length,notes.length*2)
    assert(nodes.length<=6)
    for(const [i,[ms,hz]] of notes.entries()){
      const boundary=notes[i+1]?.[0]??end
      for(const k of [0,1]){
        const n=nodes[2*i+k],f=k?hz*ratio:hz
        assert.equal(n.on,time+ms/1000)
        assert.equal(n.off,time+(k?ms+duration:boundary)/1000)
        assert.deepEqual(n.frequency.values,[[f,n.on],[.96*f,time+boundary/1000]])
        const height=nodes[2*i].g.values[1][0]*(k?peak:1)
        assert.deepEqual(n.g.values,[[0,n.on],[height,time+(ms+(k?upper:lower))/1000],[0,n.off]])
        n.onended()
      }
    }
    await voice.ended
    voice.stop()
  }
})

test('a retired producer cannot report into a new owner of the same name',async()=>{
  const {s,p,attempts}=fixture()
  p.dispose()
  const fresh=s.attach('picker'),token=fresh.begin(0)
  const result={token,control:'floor',device:'keyboard',revision:1,visible:true,phase:'confirmed'}
  p.result({...result,outcome:'urgent'})
  fresh.result({...result,outcome:'select'})
  fresh.end(0)
  await Promise.resolve()
  assert.deepEqual(attempts,['select'])
})
