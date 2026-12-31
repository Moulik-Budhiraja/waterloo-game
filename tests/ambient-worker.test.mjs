import {test} from 'node:test'
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {Vector3} from 'three'
import {directions} from '../src/things/ambient-light-and-occlusion/index.ts'
import {indexFaces} from '../src/things/ambient-light-and-occlusion/grid.ts'
import {hierarchy} from '../src/things/ambient-light-and-occlusion/trace.ts'
import {capacity,collect,eachFace,pageBuilder} from '../src/things/ambient-light-and-occlusion/triangles.ts'
import {request,standby,transport} from '../src/things/ambient-light-and-occlusion/request.ts'

const centre={x:-11.25,y:2.125,z:-4.75}
const channel=(data,stride,offset=0,scale=1)=>({data,stride,offset,scale})
function packet(part,vertices,extra={}){
  return {
    part,ground:false,room:false,metal:0,transmission:0,bounds:[centre.x,centre.y,centre.z,40],
    pos:channel(new Float32Array(vertices),3),first:0,end:vertices.length/3,tint:[.8,.75,.62],
    transform:[1,0,0,0,0,1,0,0,0,0,1,0,centre.x,centre.y,centre.z,1],...extra
  }
}
const quad=[-4,0,-3,4,0,-3,4,.125,3,-4,.125,3]
const index=new Uint16Array([0,1,2,0,2,3])
const colours=channel(new Uint8Array([9,32,64,80,9,100,40,20,9,255,150,32,9,98,64,32]),4,1,1/255)
const surface=channel(new Uint16Array([14,0,73,3]),1)
function fixture(){
  const mask={width:3,height:2,flip:true,cut:127.5,alpha:new Uint8ClampedArray([127,128,0,255,255,127])}
  const uv=channel(new Uint16Array([0,0,65535,0,65535,65535,0,65535]),2,0,1/65535)
  const plane=(part,y,extra={})=>packet(part,quad,{end:6,ix:index,
    transform:[.99,0,.05,0,0,1,0,0,-.05,0,.99,0,centre.x,centre.y+y,centre.z,1],...extra})
  return [
    plane('pavers',0,{ground:true}),
    plane('glass',1.02,{transmission:.48}),
    plane('glass seam',1.02,{transmission:.75}),
    plane('canopy',2.45,{mask,uv,col:colours}),
    plane('roof',4.5,{col:colours,surface}),
    packet('wall',[-.12,0,-3,-.12,0,3,-.12,4,3,-.12,4,-3],{end:6,ix:index,surface,col:colours}),
    packet('door',[1.4,0,-1,1.4,2,-1,1.4,2,2,1.4,0,2],{end:6,ix:index,dynamic:true,col:colours}),
    packet('furniture',[0,0,0,0,0,0,0,0,0,.1,.08,-.5,1,.2,-.5,.8,.123,.7],{room:true,first:3,metal:.25}),
    packet('degenerate',[0,0,0,0,0,0,0,0,0]),
    packet('out of frame',[99,0,0,99,2,1,99,2,0])
  ]
}

test('streamed faces preserve transforms, colours, cutouts, draw ranges and ordered crossings',()=>{
  const packets=fixture(),before=structuredClone(packets)
  const {faces}=collect(packets,centre,80,true)
  const builder=pageBuilder(centre,80)
  builder.add(packets.slice(0,2));builder.add(packets.slice(2))
  const page=builder.finish()
  assert.equal(page.length,faces.length)
  assert.equal(page.ground,2)
  assert.deepEqual(page.inferred,packets.map(p=>p.part))
  let i=0
  eachFace(page,({covered,...face})=>{
    const {covered:reference,...expected}=faces[i++]
    assert.deepEqual(face,expected)
    for(const [s,t] of [[0,0],[.2,.3],[.1,.789],[.8,.1],[1,0]])
      assert.equal(covered?.(s,t),reference?.(s,t))
  })
  assert.equal(i,faces.length)
  const grid=indexFaces(page,centre,80),reference=hierarchy(faces)
  const up=new Vector3(0,1,0),o=new Vector3().copy(centre)
  o.y+=.2
  for(const dir of [...directions(up),up,new Vector3(-1,0,0),new Vector3(1,0,0)]){
    for(const min of [0,1,2.6]){
      const hit=grid.first(o,dir,32,min),original=reference.first(o,dir,32,min)
      assert.equal(hit?.distance,original?.distance)
      assert.equal(hit?.face.part,original?.face.part)
      assert.equal(hit?.face.primitive,original?.face.primitive)
      assert.deepEqual(hit?.face.colour,original?.face.colour)
    }
  }
  assert.deepEqual(packets,before)
})

test('packed city colours and cutouts survive a recycled worker buffer without expanding the mesh',()=>{
  const raw=fixture()[3],packet=structuredClone(raw)
  for(const [key,Index] of [['col',Uint8Array],['uv',Uint16Array]]){
    const c=packet[key],ids=new Index([3,0,2,1]),data=c.data.slice()
    for(let i=0;i<4;i++)data.set(c.data.subarray(i*c.stride,(i+1)*c.stride),ids[i]*c.stride)
    packet[key]={...c,data,ids}
  }
  const first=transport([packet])()
  const {objects,masks}=structuredClone(first,{transfer:[first.buffer]})
  for(const item of objects)item.mask=masks[item.mask]
  assert.equal(packet.uv.ids.length,4)
  assert.equal(packet.col.ids.length,4)
  assert.deepEqual(objects[0].uv.ids,packet.uv.ids)
  const expected=collect([raw],centre,80,true).faces
  function compare({covered,...face},i){
    const {covered:reference,...rest}=expected[i]
    assert.deepEqual(face,rest)
    for(let j=0;j<=10;j++)for(let k=0;k<=10-j;k++)assert.equal(covered(j/10,k/10),reference(j/10,k/10))
  }
  collect(objects,centre,80,true).faces.forEach(compare)
  const builder=pageBuilder(centre,80)
  builder.add(objects)
  let count=0
  eachFace(builder.finish(),face=>compare(face,count++))
  assert.equal(count,expected.length)
})

test('dense overlapping spans retain the first primitive across packed block boundaries',()=>{
  const n=capacity+3
  const ix=new Uint16Array(n*3)
  for(let i=0;i<ix.length;i++)ix[i]=i%3
  const face=packet('panel',[-.9,1,-.9,0,1,.9,.9,1,-.9],{ix,end:ix.length})
  const builder=pageBuilder(centre,4)
  builder.add([face])
  const page=builder.finish()
  assert.equal(page.length,n)
  assert.equal(page.blocks.length,2)
  for(const block of page.blocks){
    assert.equal(block.positions.length,9)
    assert.equal(block.materials.length,4)
  }
  // Deliberately provide less space than the index needs.
  const grid=indexFaces(page,centre,4,{words:new Uint32Array(2),octants:new Uint8Array(1)})
  const hit=grid.first(centre,new Vector3(0,1,0))
  assert.equal(hit.distance,1)
  assert.equal(hit.face.primitive,0)
})

test('the staging buffer alone changes owners and interleaved channels keep their offsets',()=>{
  const array=new Float32Array(180000)
  array.set([0,1,2,3,4,5])
  const pos=channel(array,6),col=channel(array,6,3)
  const p=packet('instance',[],{pos,col,end:3})
  const second=packet('other',[],{pos:channel(new Float32Array(array),6),end:3})
  const next=transport([p,second])
  const first=next()
  const copy=structuredClone(first,{transfer:[first.buffer]})
  assert.equal(first.buffer.byteLength,0)
  assert.equal(copy.objects[0].pos.data,copy.objects[0].col.data)
  assert.equal(copy.objects[0].col.offset,3)
  assert.deepEqual([...copy.objects[0].pos.data.slice(0,6)],[0,1,2,3,4,5])
  assert.equal(copy.more,true)
  const recycled=structuredClone(copy.buffer,{transfer:[copy.buffer]})
  const final=next(recycled)
  assert.equal(final.buffer,recycled)
  assert.equal(final.more,false)
  assert.equal(final.objects[0].part,'other')
  assert.deepEqual([...array.slice(0,6)],[0,1,2,3,4,5])
  assert.equal(second.pos.data.length,array.length)
})

test('worker messages preserve all progress stages and the complete reference lighting page',async t=>{
  const packets=fixture(),before=structuredClone(packets)
  // Force multiple batches and exercise the packed texture mask from snapshot.
  for(const p of packets){
    if(p.mask)p.mask={...p.mask,bits:true,alpha:Uint8Array.of(0b011010)}
    const data=new Float32Array(175000)
    data.set(p.pos.data)
    p.pos=channel(data,3)
  }
  const worker=globalThis.Worker,prior=globalThis.self
  t.after(()=>{
    if(worker)globalThis.Worker=worker
    else delete globalThis.Worker
    if(prior)globalThis.self=prior
    else delete globalThis.self
  })
  let instance,terminated=false,batches=0
  const stages=[]
  function deliver(message,options){
    const data=structuredClone(message,options)
    if(data.stage)stages.push(data.stage)
    queueMicrotask(()=>instance?.onmessage({data}))
  }
  globalThis.self={postMessage:deliver}
  await import('../src/things/ambient-light-and-occlusion/worker.ts')
  globalThis.Worker=class{
    constructor(){instance=this}
    postMessage(message,options){
      batches++
      const data=structuredClone(message,options)
      queueMicrotask(()=>globalThis.self.onmessage({data}))
    }
    terminate(){terminated=true}
  }
  const {page}=await request(packets,centre).ready
  assert.ok(batches>1)
  assert.equal(terminated,true)
  assert.deepEqual(stages,['module','received','faces','floor','contacts',
    ...Array.from({length:12},(_,i)=>'row'+i*8),'near','far'])
  assert.equal(page.faces,15)
  assert.equal(page.ground,2)
  assert.deepEqual(page.inferred,before.map(p=>p.part))
  // All RGBA16 words from the original object-per-triangle implementation.
  assert.equal(createHash('sha256').update(page.data).digest('hex'),
    'a6bd8dd2a25740b5886fe068205733dde807a267ad8fd83c79d9631f5da4963b')
  packets.forEach((p,i)=>assert.deepEqual(p.pos.data.subarray(0,before[i].pos.data.length),before[i].pos.data))
})

test('cancelling a partially sent page ends its worker without detaching any scene attributes',async t=>{
  const prior=globalThis.Worker
  t.after(()=>{if(prior)globalThis.Worker=prior;else delete globalThis.Worker})
  const first=Promise.withResolvers()
  let sent=0,terminated=0
  globalThis.Worker=class{
    postMessage(message,options){
      sent++
      first.resolve(structuredClone(message,options))
    }
    terminate(){terminated++}
  }
  const packets=[0,1].map(i=>packet('part'+i,[],{pos:channel(new Float32Array(175000),3)}))
  const work=request(packets,centre)
  const batch=await first.promise
  assert.ok(batch.more)
  work.cancel()
  await assert.rejects(work.ready,{name:'AbortError'})
  assert.equal(sent,1)
  assert.equal(terminated,1)
  for(const p of packets)assert.equal(p.pos.data.length,175000)
})

function batchQueue(t){
  const prior=globalThis.Worker,queue=[]
  let worker,sent
  t.after(()=>{if(prior)globalThis.Worker=prior;else delete globalThis.Worker})
  globalThis.Worker=class{
    constructor(){worker=this}
    postMessage(batch,options){
      queue.push(structuredClone(batch,options))
      sent.resolve()
    }
    terminate(){}
  }
  return {queue,reply(data){
    if(data.buffer)data=structuredClone(data,{transfer:[data.buffer]})
    worker.onmessage({data})
  },async begin(parts,stationary=()=>true,previous){
    sent=Promise.withResolvers()
    const job=request(parts,centre,false,previous,undefined,false,stationary)
    await sent.promise
    return job
  }}
}

// Each packet takes one transfer. Its index only uses the first quad.
function bigPackets(n,size=180000){
  return Array.from({length:n},(_,i)=>{
    const pos=channel(new Float32Array(size),3)
    pos.data.set(quad)
    pos.data[0]+=i*.01
    return packet('tile'+i,quad,{pos,ix:index,end:6})
  })
}

test('the ambient scan keeps packet order through the last in-flight batch',async t=>{
  const {queue,reply,begin}=batchQueue(t),parts=bigPackets(11)
  const job=await begin(parts),build=pageBuilder(centre,80)
  let peak=0
  for(let i=0;i<parts.length;i++){
    peak=Math.max(peak,queue.length)
    assert.ok(queue.reduce((n,b)=>n+b.buffer.byteLength,0)<=10*1024*1024)
    const b=queue.shift()
    assert.equal(b.more,i<parts.length-1)
    if(i)assert.equal(b.masks,undefined)
    assert.deepEqual(b.objects.map(p=>p.part),[parts[i].part])
    build.add(b.objects)
    reply(b)
  }
  assert.equal(peak,3)
  assert.equal(queue.length,0)
  const single=pageBuilder(centre,80)
  single.add(parts)
  assert.deepEqual(build.finish(),single.finish())
  reply({job:0,page:{x:centre.x}})
  assert.equal((await job.ready).page.x,centre.x)
  for(const p of parts)assert.equal(p.pos.data.length,180000)
})

test('ambient staging grows only at rest and stays serial for large buffers',async t=>{
  const {queue,reply,begin}=batchQueue(t)
  for(const large of [false,true]){
    queue.length=0
    let still=large
    const job=await begin(bigPackets(6,large?1350000:175000),()=>still)
    for(let i=0;i<2;i++){
      reply(queue.shift())
      assert.equal(queue.length,1)
    }
    still=true
    reply(queue.shift())
    assert.equal(queue.length,large?1:2)
    job.cancel()
    await assert.rejects(job.ready,{name:'AbortError'})
  }
})

test('a replacement ignores every outstanding buffer of the superseded lighting page',async t=>{
  const {queue,reply,begin}=batchQueue(t),parts=bigPackets(9)
  const first=await begin(parts)
  for(let i=0;i<3;i++)reply(queue.shift())
  const old=queue.splice(0)
  assert.equal(old.length,3)
  const failed=assert.rejects(first.ready,{name:'AbortError'})
  const next=await begin(parts.slice(0,2),()=>true,first)
  await failed
  for(const b of old)reply(b)
  for(let i=0;i<2;i++){
    assert.equal(queue.length,1)
    assert.equal(queue[0].objects[0].part,'tile'+i)
    reply(queue.shift())
  }
  assert.equal(queue.length,0)
  reply({job:1,page:{x:42}})
  assert.equal((await next.ready).page.x,42)
})

test('only completed batches from the current page restart the two-second stall clock',async t=>{
  const prior=globalThis.Worker,timers=[],sent=Promise.withResolvers()
  t.after(()=>{if(prior)globalThis.Worker=prior;else delete globalThis.Worker})
  t.mock.method(AbortSignal,'timeout',ms=>{
    assert.equal(ms,2000)
    const ctrl=new AbortController()
    timers.push(ctrl)
    return ctrl.signal
  })
  let worker,terminated=0
  const batches=[]
  globalThis.Worker=class{
    constructor(){worker=this}
    postMessage(batch,options){
      batches.push(structuredClone(batch,options))
      sent.resolve()
    }
    terminate(){terminated++}
  }
  const packets=[0,1].map(i=>packet('part'+i,[],{pos:channel(new Float32Array(175000),3)}))
  const work=request(packets,centre)
  await sent.promise
  worker.onmessage({data:{job:0,stage:'received'}})
  assert.ok(batches[0].more)
  worker.onmessage({data:batches[0]})
  assert.equal(batches[1].more,false)
  timers[1].abort()
  worker.onmessage({data:batches[1]})
  timers[2].abort()
  worker.onmessage({data:{job:1,buffer:new ArrayBuffer(8)}})
  assert.equal(timers.length,4)
  timers[3].abort()
  await assert.rejects(work.ready,/two seconds after batch/)
  assert.equal(terminated,1)
})

test('an immediate replacement takes over the worker and rejects late batches, timers and results',async t=>{
  const prior=globalThis.Worker
  t.after(()=>{if(prior)globalThis.Worker=prior;else delete globalThis.Worker})
  const sent=Array.from({length:3},()=>Promise.withResolvers())
  let worker,workers=0,terminated=0,messages=0
  globalThis.Worker=class{
    constructor(){workers++;worker=this}
    postMessage(batch,options){
      messages++
      sent[batch.job].resolve(structuredClone(batch,options))
    }
    terminate(){terminated++}
  }
  const packets=[0,1].map(i=>packet('part'+i,[],{pos:channel(new Float32Array(175000),3)}))
  const first=request(packets,centre)
  const stale=await sent[0].promise
  assert.equal(stale.more,true)
  const second=request(fixture(),centre,false,first)
  await assert.rejects(first.ready,{name:'AbortError'})
  await sent[1].promise
  const last=request(fixture(),centre,false,second)
  await assert.rejects(second.ready,{name:'AbortError'})
  await sent[2].promise
  assert.equal(terminated,0)
  assert.equal(workers,1)
  worker.onmessage({data:stale})
  worker.onmessage({data:{job:1,stage:'near'}})
  worker.onmessage({data:{job:1,page:{x:110}}})
  worker.onmessage({data:{job:2,page:{x:90}}})
  assert.equal((await last.ready).page.x,90)
  assert.equal(messages,3)
  assert.equal(terminated,1)
  assert.equal(last.handoff(),undefined)
})

test('only a successful page can lend its thread to a later page and only briefly',async t=>{
  const prior=globalThis.Worker,timeout=AbortSignal.timeout
  const idle=standby(),timers=[]
  t.after(()=>{
    idle.clear()
    if(prior)globalThis.Worker=prior
    else delete globalThis.Worker
  })
  t.mock.method(AbortSignal,'timeout',ms=>{
    if(ms!==5000)return timeout(ms)
    const ctrl=new AbortController()
    timers.push(ctrl)
    return ctrl.signal
  })
  let worker,created=0,terminated=0,sent
  globalThis.Worker=class{
    constructor(){created++;worker=this}
    postMessage(batch){sent.resolve(batch.job)}
    terminate(){terminated++}
  }
  const start=async job=>{
    sent=Promise.withResolvers()
    const item=request(fixture(),centre,false,undefined,idle)
    assert.equal(await sent.promise,job)
    if(job>0)worker.onmessage({data:{job:job-1,page:'stale'}})
    return item
  }
  const done=async job=>{
    const item=await start(job)
    worker.onmessage({data:{job,page:'fresh'}})
    assert.equal((await item.ready).page,'fresh')
    assert.equal(worker.onmessage,null)
  }
  await done(0)
  await done(1)
  timers[0].abort()
  assert.equal(created,1)
  assert.equal(terminated,0)
  timers[1].abort()
  assert.equal(terminated,1)
  await done(0)
  const failed=await start(1)
  worker.onerror({message:'lost'})
  await assert.rejects(failed.ready,/lost/)
  assert.equal(terminated,2)
  const cancelled=await start(0)
  cancelled.cancel()
  await assert.rejects(cancelled.ready,{name:'AbortError'})
  assert.equal(terminated,3)
  await done(0)
  worker.onmessageerror()
  assert.equal(terminated,4)
  await done(0)
  idle.clear();idle.clear()
  assert.equal(terminated,5)
  assert.equal(created,5)
})

test('switching a running bake discards incomplete faces and tracing work from both older jobs',async t=>{
  const prior=globalThis.self
  t.after(()=>{if(prior)globalThis.self=prior;else delete globalThis.self})
  const done=Promise.withResolvers(),messages=[]
  globalThis.self={postMessage(message,options){
    const data=structuredClone(message,options)
    messages.push(data)
    if(data.stage==='row0'&&data.job===1)queueMicrotask(()=>send(2,[]))
    if(data.page)done.resolve(data)
  }}
  await import('../src/things/ambient-light-and-occlusion/worker.ts?replacement')
  function send(job,objects,more=false){
    const batch=transport(objects)()
    self.onmessage({data:{...batch,more,job,centre}})
  }
  send(0,fixture(),true)
  send(1,fixture())
  const {job,page}=await done.promise
  assert.equal(job,2)
  assert.equal(page.faces,0)
  assert.deepEqual(page.inferred,[])
  assert.equal(messages.filter(m=>m.page).length,1)
  assert.equal(messages.some(m=>m.job===1&&m.stage==='near'),false)
})

test('texture masks keep the original cutoff, flip and wrapped barycentric sampling',async t=>{
  const {Mesh,MeshLambertMaterial,PlaneGeometry,Texture}=await import('three')
  const {snapshot}=await import('../src/things/ambient-light-and-occlusion/scene.ts')
  const {maskAt}=await import('../src/things/ambient-light-and-occlusion/triangles.ts')
  const alpha=new Uint8ClampedArray([0,127,128,255,13,190,164,1,250,90])
  const data=new Uint8ClampedArray(alpha.length*4)
  alpha.forEach((a,i)=>{data[4*i+3]=a})
  const saved=globalThis.document
  globalThis.document={createElement:()=>({getContext:()=>({drawImage(){},getImageData:()=>({data})})})}
  const map=new Texture({width:5,height:2})
  const mesh=new Mesh(new PlaneGeometry(1,1),new MeshLambertMaterial({map,alphaTest:.5}))
  t.after(()=>{
    if(saved)globalThis.document=saved
    else delete globalThis.document
    mesh.geometry.dispose();mesh.material.dispose();map.dispose()
  })
  const [p]=snapshot([mesh],{x:0,y:0,z:0},8)
  assert.equal(p.mask.alpha.byteLength,2)
  const expected=maskAt({...p,mask:{...p.mask,bits:false,alpha}},0,1,2)
  const actual=maskAt(p,0,1,2)
  for(let i=-20;i<=20;i++)for(let j=-12;j<=12;j++)
    assert.equal(actual(i/17,j/11),expected(i/17,j/11))
})

test('large occupied volumes preserve ranks across storage blocks and discard previous surfaces',async()=>{
  const {volume}=await import('../src/things/ambient-light-and-occlusion/volume.ts')
  const {DataUtils}=await import('three')
  const grid={side:96,rows:9,pitch:1,base:0,offset:0}
  const cells=grid.side**2,size=cells*grid.rows,storage=[]
  const data=new Uint16Array(4*size).fill(123)
  const origin={x:0,y:0,z:0}
  function layer(y,code,colour){
    return {a:new Vector3(-100,y,-100),b:new Vector3(-100,y,200),c:new Vector3(200,y,-100),
      part:'sheet',primitive:0,colour,code,transmission:0}
  }
  const layers=Array.from({length:8},(_,i)=>layer(i+.25,8,[1,1,1]))
  layers.push(layer(7.4,1,[1,0,0]),{...layer(8.5,8,[0,0,0]),dynamic:true})
  volume(data,layers,origin,grid,()=>{},storage)
  for(const i of [0,127,128,4095,4096,65535,65536,8*cells-1]){
    assert.equal(DataUtils.fromHalfFloat(data[4*i+2]),2048)
    assert.equal(data[4*i],123)
    assert.equal(data[4*i+1],123)
  }
  assert.equal(DataUtils.fromHalfFloat(data[4*8*cells+2]),-1)
  assert.equal(data[4*8*cells+3],123)
  const next=new Uint16Array(4*size)
  volume(next,[layer(.25,1,[1,0,0])],origin,grid,()=>{},storage)
  assert.equal(DataUtils.fromHalfFloat(next[2]),16)
  assert.equal(DataUtils.fromHalfFloat(next[4*8*cells+2]),-8)
})

function startupWorker(t){
  const prior=globalThis.Worker,workers=[],timers=[],sent=Promise.withResolvers(),armed=Promise.withResolvers()
  const idle=standby()
  t.after(()=>{idle.clear();if(prior)globalThis.Worker=prior;else delete globalThis.Worker})
  t.mock.method(AbortSignal,'timeout',ms=>{
    const timer=new AbortController()
    timers.push({ms,timer})
    if(ms===2000)armed.resolve(timer)
    return timer.signal
  })
  globalThis.Worker=class{
    constructor(){workers.push(this)}
    terminated=0
    messages=0
    postMessage(batch){this.messages++;sent.resolve(batch)}
    terminate(){this.terminated++}
  }
  return {workers,idle,timers,sent:sent.promise,armed:armed.promise}
}

test('an unclaimed startup worker expires, and a superseding cold page owns its replacement',async t=>{
  const {workers,idle,timers,sent}=startupWorker(t)
  idle.warm();idle.warm()
  assert.equal(workers.length,1)
  assert.deepEqual(timers.map(t=>t.ms),[5000])
  timers[0].timer.abort()
  assert.equal(workers[0].terminated,1)
  const first=request([],centre,false,undefined,idle,false)
  assert.equal(workers.length,2)
  assert.equal(workers[1].messages,0)
  const next=request([],centre,false,first,idle,false)
  await assert.rejects(first.ready,{name:'AbortError'})
  const {job,reuse}=await sent
  assert.equal(reuse,false)
  assert.equal(workers[1].messages,1)
  assert.deepEqual(timers.map(t=>t.ms),[5000,5000,2000])
  timers[1].timer.abort()
  workers[1].onmessage({data:{job:job-1,page:'stale'}})
  workers[1].onmessage({data:{job,page:'fresh'}})
  assert.equal((await next.ready).page,'fresh')
  assert.deepEqual(workers.map(w=>w.terminated),[1,1])
  assert.equal(idle.take(),undefined)
})

test('a cold module leaves the full two-second stall check on the actual page',async t=>{
  const {workers,idle,timers,armed}=startupWorker(t)
  idle.warm()
  const stalled=request([],centre,true,undefined,idle,false)
  assert.deepEqual(timers.map(t=>t.ms),[5000])
  const alarm=await armed
  assert.deepEqual(timers.map(t=>t.ms),[5000,2000])
  assert.equal(workers[0].messages,0)
  alarm.abort()
  await assert.rejects(stalled.ready,/two seconds after start/)
  assert.equal(workers[0].terminated,1)
})

test('startup worker launch and load errors reach the requesting page without a silent retry',async t=>{
  const {workers,idle}=startupWorker(t)
  const WorkerClass=globalThis.Worker
  globalThis.Worker=class{constructor(){throw Error('blocked')}}
  idle.warm()
  globalThis.Worker=WorkerClass
  const page=()=>request([],centre,false,undefined,idle,false)
  await assert.rejects(page().ready,/blocked/)
  assert.equal(workers.length,0)
  idle.warm()
  workers[0].onerror({message:'bad module'})
  await assert.rejects(page().ready,/bad module/)
  assert.equal(workers.length,1)
  const pending=page()
  workers[1].onmessageerror()
  await assert.rejects(pending.ready,/Invalid surface page/)
  assert.deepEqual(workers.map(w=>w.messages),[0,0])
  assert.deepEqual(workers.map(w=>w.terminated),[1,1])
})
