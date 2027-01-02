import test from 'node:test'
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {readFileSync} from 'node:fs'
import {Worker as Thread} from 'node:worker_threads'
import {MeshLambertMaterial,Texture} from 'three'
import {groundWorker} from '../tools/ground-worker.mjs'
import {Terrain} from '../src/terrain.ts'
import {Plan} from '../src/layout.ts'
import {LocalGround,grid} from '../src/things/world-streaming/ground.ts'
import {Atlas,streamPlans} from '../src/things/ground-surfaces/atlas.ts'
import {Surfaces} from '../src/things/ground-surfaces/index.ts'
import {setupOf} from '../src/things/ground-surfaces/transfer.ts'
import {groundEdges} from '../src/things/ground-surfaces/vertices.ts'
import {TileWorkers,crewSize} from '../src/things/ground-surfaces/workers.ts'

const file=name=>{const b=readFileSync('public/assets/'+name);return b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength)}
const json=name=>JSON.parse(readFileSync('public/assets/'+name))
const data=json('campus.json'),survey=new Int16Array(file('ground.bin')),manifest=json('things/ground-surfaces/manifest.json')
const side=1825
// Every survey vertex in the packed format, which normally holds only some.
function queries(){
  const words=Math.ceil(side*side/32),start=8+8*words,view=new DataView(new ArrayBuffer(start+2*survey.length))
  view.setUint32(0,view.byteLength,true)
  for(let i=0;i<words;i++){view.setUint32(8+8*i,0xffffffff,true);view.setUint32(12+8*i,start+64*i,true)}
  new Int16Array(view.buffer,start).set(survey)
  return view.buffer
}
function page(key){
  const [i,j]=key.split('_').map(Number),buffer=new ArrayBuffer(133*266+512*256),heights=new Int16Array(buffer,0,133*133)
  for(let k=0;k<133;k++){
    const at=(j*128+910+k)*side+i*128+910
    heights.set(survey.subarray(at,at+133),k*133)
  }
  return grid(buffer)
}
const ground=new LocalGround(queries())
ground.surfaces=new Surfaces(data,ground)
const setup=setupOf(data,ground.queries.buffer)
new Plan(data,ground)
// The lawn by the spawn, two excavations, ring road curbs and a far street.
const keys=['0_0','-1_-1','0_-2','1_3']
function surfaces(workers,list=keys){
  const index=new Surfaces()
  index.ring=ground.surfaces.ring;index.base=ground;index.workers=workers
  ground.pages.clear()
  for(const key of list){
    ground.pages.set(key,page(key))
    index.pages.set(key,new Atlas(key,file('things/ground-surfaces/'+key+'.bin'),manifest.splits?.[key]))
  }
  return index
}
function terrainOf(index){
  const source=Object.create(ground)
  source.surfaces=index
  const terrain=new Terrain({tiles:keys},source,{material:()=>new MeshLambertMaterial()})
  terrain.textures=0
  terrain.image=async()=>{
    const texture=new Texture()
    texture.addEventListener('dispose',()=>terrain.textures++)
    return texture
  }
  return terrain
}
const at=key=>key.split('_').map(n=>Number(n)*256)
function same(key,g,faces,page,index){
  const reference=surfaces(undefined,[key]),want=terrainOf(reference).shape(...at(key)),contacts=reference.tiles.get(key)
  assert.deepEqual(g.index.array,want.index.array)
  assert.deepEqual(Object.keys(g.attributes),Object.keys(want.attributes))
  for(const [name,a] of Object.entries(want.attributes)){
    const b=g.attributes[name]
    assert.deepEqual([b.array,b.itemSize,b.normalized,b.count],[a.array,a.itemSize,a.normalized,a.count],key+' '+name)
  }
  assert.deepEqual(g.userData,want.userData)
  assert.deepEqual(groundEdges(g),groundEdges(want))
  const {offset,ids,order,first}=contacts.cells,c=faces.cells
  assert.deepEqual([c.offset,c.ids,c.order,c.first],[offset,ids,order,first])
  assert.deepEqual(faces.owners,contacts.owners)
  assert.equal(faces.parts.length,contacts.parts.length)
  // Survey parts are the page's own objects, as they are when built here.
  const old=reference.pages.get(key).parts
  contacts.parts.forEach((part,i)=>{
    const row=old.indexOf(part)
    if(row<0)assert.deepEqual(faces.parts[i],part)
    else assert.equal(faces.parts[i],page.parts[row])
  })
  const [x,z]=at(key)
  for(let i=0;i<400;i++){
    const u=x+(i*37.31)%256,v=z+(i*91.77)%256,a=index.groundAt(u,v),b=reference.groundAt(u,v)
    assert.deepEqual(a&&{...a,normal:a.normal.toArray()},b&&{...b,normal:b.normal.toArray()})
  }
}

// The shipped script on a real thread, behind the browser's interface.
const {contents,name}=await groundWorker()
const script='data:text/javascript;base64,'+Buffer.from(contents).toString('base64')
function launch(){
  const thread=new Thread(`const {parentPort}=require('node:worker_threads');globalThis.self=globalThis
    globalThis.postMessage=(m,o)=>parentPort.postMessage(m,o?.transfer)
    const queue=[];parentPort.on('message',data=>queue?queue.push(data):0)
    import(${JSON.stringify(script)}).then(()=>{parentPort.removeAllListeners('message');parentPort.on('message',data=>self.onmessage({data}));for(const data of queue.splice(0))self.onmessage({data})})`,{eval:true})
  const worker={postMessage:m=>thread.postMessage(m),terminate:()=>thread.terminate()}
  thread.on('message',data=>worker.onmessage?.({data}))
  thread.on('error',error=>worker.onerror?.(error))
  return worker
}

test('the worker is named after its whole digest, so browsers keep it between visits',()=>{
  assert.equal(name,`/assets/things/ground-surfaces/worker-${createHash('sha256').update(contents).digest('hex')}.js`)
})

test('the shipped worker compiles the same mesh, contacts and seams as the game',async t=>{
  const workers=new TileWorkers(2,launch)
  t.after(()=>workers.stop())
  workers.prepare(setup)
  const index=surfaces(workers),terrain=terrainOf(index),order=[]
  terrain.shape=()=>assert.fail('compiled on the main thread')
  const add=terrain.group.add
  terrain.group.add=function(mesh){order.push(mesh);return add.call(this,mesh)}
  await Promise.all(keys.map((key,i)=>terrain.load(...key.split('_').map(Number),i>1)))
  // Attached in the order of the requests, not of their completion.
  assert.deepEqual(order,keys.map(key=>terrain.tiles.get(key).mesh))
  for(const key of keys)same(key,terrain.tiles.get(key).mesh.geometry,index.tiles.get(key),index.pages.get(key),index)
  assert.deepEqual(workers.stats(),{workers:2,waiting:0,faults:0})
  terrain.clear()
  assert.equal(index.tiles.size,0)
})

// A worker which answers only when told to.
function manual(size=1){
  const made=[],warn=console.warn
  const workers=new TileWorkers(size,()=>{
    const worker={sent:[],postMessage(m){this.sent.push(m)},terminate(){this.dead=true},
      reply(extra={}){this.onmessage({data:{id:this.sent.at(-1).id,...extra}})}}
    made.push(worker)
    return worker
  })
  workers.prepare({})
  console.warn=()=>{}
  return {workers,made,restore(){console.warn=warn;workers.stop()}}
}
const request=key=>({key,plan:new ArrayBuffer(0),height:new Int16Array(0)})
const turn=()=>new Promise(resolve=>setImmediate(resolve))

test('tiles come back in request order and abandoned ones are never sent',async t=>{
  const {workers,made,restore}=manual(2);t.after(restore)
  const order=[],wanted={c:true}
  for(const key of ['a','b','c','d'])void workers.build(request(key),()=>wanted[key]??true).then(tile=>order.push([key,tile]))
  assert.equal(made.length,2)
  wanted.c=false
  made[1].reply({tile:'B'})
  await turn()
  assert.deepEqual(order,[]) // a is still out
  assert.equal(made[1].sent.at(-1).request.key,'d')
  made[1].reply({tile:'D'});made[0].reply({tile:'A'})
  await turn()
  assert.deepEqual(order,[['a','A'],['b','B'],['c',undefined],['d','D']])
  assert.equal(made.flatMap(w=>w.sent).filter(m=>m.request?.key==='c').length,0)
})

test('a crash, a silent worker or a failed load releases every caller, and two end the attempt',async t=>{
  t.mock.timers.enable({apis:['setInterval']})
  const {workers,made,restore}=manual(1);t.after(restore)
  const first=[workers.build(request('a'),()=>true),workers.build(request('b'),()=>true)]
  made[0].onerror({message:'out of memory'})
  assert.deepEqual(await Promise.all(first),[undefined,undefined])
  assert(made[0].dead)
  const second=workers.build(request('c'),()=>true)
  made[1].onmessage({data:{ready:true}})
  t.mock.timers.tick(9000)
  assert.equal(workers.stats().waiting,1)
  t.mock.timers.tick(1000)
  assert.equal(await second,undefined)
  assert(made[1].dead)
  assert.equal(workers.build(request('d'),()=>true),undefined)
  assert.equal(made.length,2)

  // A script that never arrives holds the loading screen for less time.
  const stalled=manual(1);t.after(stalled.restore)
  const late=stalled.workers.build(request('a'),()=>true)
  t.mock.timers.tick(3000)
  assert.equal(await late,undefined)

  const broken=new TileWorkers(1,()=>{throw Error('blocked')})
  broken.prepare({})
  assert.equal(await broken.build(request('a'),()=>true),undefined)
})

test('a rejected tile costs only itself, and idle workers are released',async t=>{
  t.mock.timers.enable({apis:['setInterval']})
  const {workers,made,restore}=manual(1);t.after(restore)
  const tile=workers.build(request('a'),()=>true)
  made[0].reply({error:'Wrong ground page'})
  assert.equal(await tile,undefined)
  assert.deepEqual(workers.stats(),{workers:1,waiting:0,faults:0})
  t.mock.timers.tick(3000)
  assert.equal(workers.stats().workers,0)
  assert(made[0].dead)
  const next=workers.build(request('b'),()=>true)
  assert.deepEqual(made[1].sent[0],{setup:{}}) // A new thread starts with the survey.
  made[1].reply({tile:'B'})
  assert.equal(await next,'B')
})

test('weak devices keep a core for the game',()=>{
  assert.deepEqual([1,2,4,16].map(cores=>crewSize(false,cores)),[0,1,2,3])
  assert.equal(crewSize(true,8),2)
  // A single worker must not take over the loading screen's own work.
  assert.deepEqual([1,2].map(size=>new TileWorkers(size).boots),[false,true])
})

test('a failed worker leaves the tile and its contacts to this thread',async t=>{
  const {workers,made,restore}=manual(1);t.after(restore)
  const index=surfaces(workers,['0_0']),terrain=terrainOf(index),loading=terrain.load(0,0)
  await turn()
  assert.equal(terrain.tiles.size,0)
  made[0].onerror({message:'gone'})
  await loading
  same('0_0',terrain.tiles.get('0_0').mesh.geometry,index.tiles.get('0_0'),index.pages.get('0_0'),index)
  terrain.clear()
})

test('a cancelled or outdated worker tile is never published',async t=>{
  const {tileBuilder}=await import('../src/things/ground-surfaces/builder.ts')
  const build=tileBuilder(setup),{workers,made,restore}=manual(1);t.after(restore)
  const index=surfaces(workers,['0_0']),terrain=terrainOf(index),shape=terrain.shape
  let compiled=0
  terrain.shape=function(...args){compiled++;return shape.apply(this,args)}
  const answer=()=>made[0].reply({tile:build(made[0].sent.at(-1).request).tile})

  const left=terrain.load(0,0)
  await turn();terrain.clear();answer();await left
  assert.deepEqual([terrain.tiles.size,index.tiles.size,terrain.textures,compiled],[0,0,1,0])

  // A curb edit while the tile is out. The mesh must show the edited curb.
  const edited=terrain.load(0,0)
  await turn();index.revision++;answer();await edited
  assert.deepEqual([terrain.tiles.size,index.tiles.size,compiled],[1,1,1])
  terrain.clear()

  const swapped=terrain.load(0,0)
  await turn()
  index.pages.set('0_0',new Atlas('0_0',file('things/ground-surfaces/0_0.bin'),manifest.splits?.['0_0']))
  answer();await swapped
  assert.equal(compiled,2)
  const parts=index.pages.get('0_0').parts
  assert(index.tiles.get('0_0').parts.some(part=>parts.includes(part)))
  terrain.clear()
})

test('runtime edits, the original survey and replaced compilers stay on this thread',t=>{
  const {workers,made,restore}=manual(1);t.after(restore)
  const index=surfaces(workers,['0_0']),wanted=()=>true
  assert(index.cook('0_0',wanted))
  index.original=true;assert.equal(index.cook('0_0',wanted),undefined);index.original=false
  index.overrides.set('curb-317-0',.5);assert.equal(index.cook('0_0',wanted),undefined);index.overrides.clear()
  index.compile=g=>g;assert.equal(index.cook('0_0',wanted),undefined);delete index.compile
  index.compileSteps=function*(g){return g};assert.equal(index.cook('0_0',wanted),undefined);delete index.compileSteps
  assert.equal(index.cook('5_5',wanted),undefined)
  assert.equal(made[0].sent.filter(m=>m.request).length,1)
})

test('a cancelled journey stages nothing from a late worker tile',async t=>{
  const {workers,made,restore}=manual(1);t.after(restore)
  const index=surfaces(workers,[]),terrain=terrainOf(index),key='0_0',held=page(key)
  terrain.shape=()=>assert.fail('compiled a cancelled tile')
  index.terrain=terrain
  const read=globalThis.fetch
  t.after(()=>{globalThis.fetch=read})
  globalThis.fetch=async url=>new Response(url.endsWith('.json')?JSON.stringify(manifest):file('things/ground-surfaces/0_0.bin'))
  let provider
  const buffer=new Uint8Array(133*266+512*256)
  buffer.set(new Uint8Array(held.height.buffer))
  const world={current:()=>undefined,register(p){provider=p},payload:async()=>buffer.buffer}
  await streamPlans(world,index,manifest.date)
  const flight=new AbortController(),stage=provider.stage({key,ground:{digest:'d',url:'d.bin',bytes:1}},flight.signal,{visible:true})
  while(!made[0]?.sent.some(m=>m.request))await turn()
  flight.abort()
  made[0].reply({tile:{}})
  await assert.rejects(stage,{name:'AbortError'})
  assert.deepEqual([index.tiles.size,index.pages.size],[0,0])
})
