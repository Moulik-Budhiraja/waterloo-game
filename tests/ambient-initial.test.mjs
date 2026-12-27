import test from 'node:test'
import assert from 'node:assert/strict'
import {BoxGeometry,Mesh,MeshLambertMaterial,PlaneGeometry,Vector3} from 'three'
import {bake,cells,height,width} from '../src/things/ambient-light-and-occlusion/atlas.ts'
import {directions} from '../src/things/ambient-light-and-occlusion/index.ts'
import {overlap} from '../src/things/ambient-light-and-occlusion/overlap.ts'
import {request,standby} from '../src/things/ambient-light-and-occlusion/request.ts'
import {names} from '../src/things/ambient-light-and-occlusion/source.ts'
import {snapshot} from '../src/things/ambient-light-and-occlusion/scene.ts'
import {pack,recover,unpack} from '../src/things/ambient-light-and-occlusion/seed.ts'

const here={x:0,y:0,z:0},next={x:16,y:.001,z:0}
const field=()=>new Uint16Array(4*width*height)
const index=4*(48*cells+48),stride=4*cells*cells
const part='brick/4/1',revision=[0,-0,-32768,32767,32768,-2.25,Number.MIN_VALUE,NaN,Infinity,-Infinity]
const wall={part,primitive:7000}

function initial(){
  const history=overlap(here,undefined,true)
  history.trackRevision({part,revision})
  history.finish({blocks:[]})
  history.receiver(index,1,wall)
  history.receiver(index,2,wall,2)
  history.save(new Uint16Array(stride),0,4*cells,new Float32Array(stride))
  return history.saved
}

test('the startup handoff preserves exact revisions and copies only the three active layers',()=>{
  const saved=initial(),seed=pack(saved),data=field()
  assert.ok(seed.rows.byteLength+seed.anchors.byteLength+seed.receivers.byteLength<512*1024)
  assert.equal(recover(seed,data,{...next,x:cells}),undefined)
  assert.equal(recover(seed,new Uint16Array(),next),undefined)
  for(let i=0;i<3;i++)data[4*((width+48)*width+48+i*cells)]=i+21
  const prior=unpack(recover(seed,data,next))
  assert.deepEqual(prior.parts,saved.parts)
  assert.deepEqual(prior.anchors,saved.anchors)
  assert.deepEqual(prior.receivers,saved.receivers)
  assert.notEqual(prior.values.buffer,data.buffer)
  for(let i=0;i<3;i++)assert.equal(prior.values[i*stride+index],i+21)
  saved.parts.get(part).revision=new Array(300000).fill(0)
  assert.equal(pack(saved),undefined)
})

test('wall and ceiling reuse requires the same part, primitive, ray, height and clipping region',()=>{
  const saved=unpack(recover(pack(initial()),field(),next))
  const j=index-4*next.x,output=new Uint16Array(4),up=new Vector3(0,1,0)
  function check(layer,{face=wall,axis=2,version=revision,y=2,base=0,block=false}={}){
    const history=overlap(next,saved)
    history.trackRevision({part,revision:version})
    history.finish({blocks:[{part,extent:{x0:0,x1:2,y0:base,y1:4,z0:0,z1:2}}]})
    // A newly admitted triangle directly in the projected hemisphere.
    if(block)history.change({x:0,y:0,z:0},{x:1,y:3,z:1},{x:1,y:1,z:0})
    const key=history.receiver(j,layer,face,layer===1?0:axis)
    const read=history.reader(new Float32Array(stride),directions(up))
    return read(new Vector3(.5,y,.5),layer===1?new Vector3(0,-1,0):new Vector3(1,0,0),output,0,j,layer,key)
  }
  for(const layer of [1,2]){
    assert.equal(check(layer),true)
    assert.equal(check(layer,{face:{part,primitive:7001}}),false)
    assert.equal(check(layer,{face:{part,primitive:2**26}}),false)
    assert.equal(check(layer,{version:revision.map((n,i)=>i===1?0:n)}),false)
    assert.equal(check(layer,{base:-17}),false)
    assert.equal(check(layer,{block:true}),false)
  }
  assert.equal(check(2,{axis:1}),false)
  assert.equal(check(2,{y:5}),false)
})

test('successive seeds distinguish the old receiver order from the new one',()=>{
  const first=initial()
  const middle=overlap(here,first,true)
  const extra={part:'other',primitive:wall.primitive}
  middle.trackRevision({part:extra.part,revision})
  middle.trackRevision({part,revision})
  middle.finish({blocks:[]})
  const slot=index/2
  // The other wall was inserted ahead of this one. Look up brick
  // using its original slot, but publish its new position for later.
  assert.equal(middle.receiver(index,1,wall),first.receivers[slot])
  assert.equal(middle.receiver(index,2,extra,2),0)
  middle.save(new Uint16Array(stride),0,4*cells,new Float32Array(stride))
  const saved=unpack(recover(pack(middle.saved),field(),here))
  const last=overlap(here,saved,true)
  last.trackRevision({part,revision})
  last.trackRevision({part:extra.part,revision})
  last.finish({blocks:[]})
  assert.notEqual(last.receiver(index,1,extra),saved.receivers[slot])
  assert.equal(last.receiver(index,1,wall),saved.receivers[slot])
  assert.notEqual(last.receiver(index,2,wall,2),saved.receivers[slot+1])
  assert.equal(last.receiver(index,2,extra,2),saved.receivers[slot+1])
})

test('a queued replacement and a new worker can each reuse the last completed page without touching it',async t=>{
  const original=globalThis.Worker,endpoint=globalThis.self,idle=standby(),timers=[],events=[]
  let launched=0,terminated=0
  t.after(()=>{
    idle.clear()
    if(original)globalThis.Worker=original
    else delete globalThis.Worker
    if(endpoint)globalThis.self=endpoint
    else delete globalThis.self
  })
  t.mock.method(AbortSignal,'timeout',ms=>{
    const timer=new AbortController()
    timers.push({ms,timer})
    return timer.signal
  })
  globalThis.Worker=class {
    constructor(){
      const postMessage=(message,options)=>{
        const data=structuredClone(message,options)
        queueMicrotask(()=>this.onmessage?.({data}))
      }
      this.target=globalThis.self={postMessage}
      this.loaded=import('../src/things/ambient-light-and-occlusion/worker.ts?initial'+(++launched))
    }
    postMessage(message,options){
      const data=structuredClone(message,options)
      events.push([data.job,!!data.seed])
      this.loaded.then(()=>this.target.onmessage({data})).catch(e=>this.onerror(e))
    }
    terminate(){terminated++}
  }
  const material=new MeshLambertMaterial()
  const ground=new Mesh(new PlaneGeometry(20,14).rotateX(-Math.PI/2),material)
  const roof=new Mesh(new BoxGeometry(8,.3,4),material)
  const side=new Mesh(new BoxGeometry(.2,4,7),material)
  const pane=new Mesh(new BoxGeometry(.1,2,3),new MeshLambertMaterial({transparent:true,opacity:.3}))
  roof.position.set(2,3,2);side.position.set(3,2,0);pane.position.set(5,1,-3)
  function capture(centre){
    const packets=snapshot([ground,roof,side,pane],centre,80,undefined,undefined,undefined,true)
    packets[0].ground=true
    return packets
  }
  const first=capture(here)
  const result=await request(first,here,false,undefined,idle,false).ready
  assert.equal('seed' in result,false)
  assert.equal(terminated,1)
  assert.equal(timers.at(-1).ms,30000)
  const expiry=timers.at(-1).timer
  const active=result.page.data
  const prior=Buffer.from(active.buffer)
  assert.equal(Buffer.compare(prior,Buffer.from(bake(first,here).data.buffer)),0)
  timers[0].timer.abort()
  pane.position.z+=.5
  const queued=request(capture(next),next,false,undefined,idle)
  const packets=capture(next)
  const successor=request(packets,next,false,queued,idle)
  await assert.rejects(queued.ready,{name:'AbortError'})
  const {page}=await successor.ready
  assert.deepEqual(events,[[0,false],[0,true]])
  assert.equal(launched,2)
  assert.equal(terminated,1)
  assert.equal(timers.at(-1).ms,5000)
  expiry.abort()
  assert.equal(terminated,1)
  assert.equal(active.byteLength,4*width*height*2)
  assert.equal(Buffer.compare(prior,Buffer.from(bake(first,here).data.buffer)),0)
  assert.equal(Buffer.compare(Buffer.from(page.data.buffer),Buffer.from(bake(packets,next).data.buffer)),0)
  assert.ok(first.every(p=>p.pos.data.byteLength))
  const timeout=timers.at(-1).timer
  const dropped=request(capture(here),here,false,undefined,idle)
  roof.position.y+=.5
  const changed=capture(here)
  const third=request(changed,here,false,dropped,idle)
  await assert.rejects(dropped.ready,{name:'AbortError'})
  const live=(await third.ready).page
  assert.deepEqual(events.at(-1),[2,true])
  assert.equal(launched,2)
  assert.equal(terminated,1)
  timeout.abort()
  assert.equal(terminated,1)
  const expected=Buffer.from(bake(changed,here).data.buffer)
  assert.equal(Buffer.compare(Buffer.from(live.data.buffer),expected),0)
  // Retire the thread. The compact history can still follow the player.
  assert.equal(timers.at(-1).ms,5000)
  timers.at(-1).timer.abort()
  assert.equal(terminated,2)
  const following=capture(next)
  const fresh=(await request(following,next,false,undefined,idle).ready).page
  assert.deepEqual(events.at(-1),[0,true])
  assert.equal(launched,3)
  assert.equal(Buffer.compare(Buffer.from(fresh.data.buffer),Buffer.from(bake(following,next).data.buffer)),0)
  assert.equal(Buffer.compare(Buffer.from(live.data.buffer),expected),0)
  timers.at(-1).timer.abort()
  assert.equal(terminated,3)
  timers.at(-1).timer.abort()
  assert.equal(idle.take(),undefined)
  idle.clear()
  assert.equal(terminated,3)
})

test('a seed expires independently and a failed dispatch cannot leave it for a retry',async t=>{
  const original=globalThis.Worker,idle=standby(),timers=[],sent=[]
  let retired=0
  t.after(()=>{
    idle.clear()
    if(original)globalThis.Worker=original
    else delete globalThis.Worker
  })
  t.mock.method(AbortSignal,'timeout',ms=>{
    const timer=new AbortController()
    timers.push({timer,ms})
    return timer.signal
  })
  const data=field()
  const keep=()=>idle.keep({job:-1,seed:pack(initial()),source:names(),field:new WeakRef(data)})
  keep()
  assert.equal(timers[0].ms,30000)
  timers[0].timer.abort()
  assert.equal(idle.take(),undefined)
  keep()
  idle.clear()
  assert.equal(idle.take(),undefined)
  globalThis.Worker=class {
    postMessage(message,options){
      const {seed}=structuredClone(message,options)
      sent.push(!!seed)
      queueMicrotask(()=>this.onerror({message:'crashed'}))
    }
    terminate(){retired++}
  }
  keep()
  const queued=request([],next,false,undefined,idle)
  queued.cancel()
  await assert.rejects(queued.ready,{name:'AbortError'})
  assert.equal(idle.take(),undefined)
  keep()
  for(let i=0;i<2;i++){
    await assert.rejects(request([],next,false,undefined,idle).ready,/crashed/)
    assert.equal(idle.take(),undefined)
  }
  assert.equal(data.byteLength,4*width*height*2)
  assert.deepEqual(sent,[true,false])
  assert.equal(retired,2)
  keep()
  globalThis.Worker=class {constructor(){throw Error('module failed')}}
  idle.warm()
  await assert.rejects(request([],here,false,undefined,idle,false).ready,/module failed/)
  assert.equal(idle.take(),undefined)
})
