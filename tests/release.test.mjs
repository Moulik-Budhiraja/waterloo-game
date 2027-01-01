import test from 'node:test'
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {MeshLambertMaterial,BufferAttribute,BufferGeometry} from 'three'
import {Session,sessions} from '../src/things/world-streaming/ground.ts'
import {LocalScene} from '../src/things/world-streaming/local.ts'
import streaming from '../src/things/world-streaming/thing.ts'
import {Terrain} from '../src/terrain.ts'
import {Walker} from '../src/physics.ts'
import {watchRelease} from '../src/release.ts'

const version='a'.repeat(64),later='c'.repeat(64),sha=data=>createHash('sha256').update(data).digest('hex')
const wait=ms=>new Promise(resolve=>setTimeout(resolve,ms))
async function until(done,label,limit=15000){
  for(const end=performance.now()+limit;!done();await wait(20))if(performance.now()>end)assert.fail(label)
}
// A page that was built on `version`, and a server with a small flat town.
// `net.rule` may answer a request in its own way, or throw as a lost connection does.
function town(t){
  const bodies=new Map(),net={asked:[],rule:undefined,version,build:'main.js?v=abc123',pages:{'0_0':'sha256-old'}}
  const put=(data,ext='json')=>{
    const body=Buffer.isBuffer(data)?data:Buffer.from(JSON.stringify(data)),digest=sha(body),url=digest+'.'+ext
    bodies.set(url,body)
    return {digest,url,bytes:body.length}
  }
  const ground=put(Buffer.alloc(133*266+512*256),'bin'),records=put([])
  const picture=key=>put(Buffer.from('picture '+key),'png')
  net.picture=key=>picture(key).url
  function file(name){
    if(bodies.has(name))return new Response(bodies.get(name))
    if(name==='')return new Response('<script src="'+net.build+'"></script>')
    if(name==='start.json')return Response.json({version:net.version})
    if(name==='manifest.json')return Response.json({pages:net.pages})
    const key=name.match(/^(-?\d+_-?\d+)\.json$/)?.[1]
    return key?Response.json({schema:1,key,version:net.version,covered:true,ground,records,land:picture(key),bounds:[0,0,256,256]}):new Response(null,{status:404})
  }
  t.mock.method(globalThis,'fetch',async(url,init)=>{
    const name=String(url).split('?')[0].split('/').pop()
    init?.signal?.throwIfAborted()
    net.asked.push(name)
    return net.rule?.(name)??file(name)
  })
  t.mock.method(console,'error',()=>{});t.mock.method(console,'warn',()=>{})
  for(const [name,value] of Object.entries({createImageBitmap:async()=>({close(){}}),
    document:{getElementById:()=>({getAttribute:()=>'main.js?v=abc123'})}})){
    const old=globalThis[name]
    globalThis[name]=value
    t.after(()=>{if(old)globalThis[name]=old;else delete globalThis[name]})
  }
  return net
}
// The real session, terrain and streaming feature, joined as main.ts joins them.
// `step` does what one frame of the main loop does.
async function game(t,at){
  const session=new Session(version,new ArrayBuffer(8),new LocalScene({})),seen={failed:[],updated:0}
  await session.move(at,'start')
  const terrain=new Terrain({tiles:[]},session.ground,{material:()=>new MeshLambertMaterial()})
  terrain.shape=()=>{
    const g=new BufferGeometry()
    g.setAttribute('position',new BufferAttribute(new Float32Array(9),3));g.setIndex([0,1,2])
    return g
  }
  session.bind(terrain)
  await terrain.loadStart(at.x,at.z,410)
  session.onError=terrain.onError=e=>seen.failed.push(e)
  const release=watchRelease(session.world.version,()=>({'0_0':'sha256-old'}),()=>seen.updated++)
  session.onError=release(session.onError);terrain.onError=release(terrain.onError);session.onAhead=release()
  const p=Object.assign(new Walker(),at),plan={},stop=new AbortController()
  sessions.set(plan,session)
  const feature=await streaming.setup({plan,player:p,signal:stop.signal,onCleanup(){}})
  t.after(()=>{stop.abort();session.stop()})
  function step(dx=0){
    if(!session.supported(p,7))return false
    p.x+=dx
    terrain.update(p.x,p.z)
    feature.update({elapsed:0})
    return true
  }
  return {seen,p,step}
}

test('a release that changes the map is announced before the player is stopped, and is not reported as a failure',async t=>{
  const net=town(t),{seen,p,step}=await game(t,{x:215,z:100})
  net.version=later
  await until(()=>{assert.ok(step(.4),'Stopped at '+p.x);return seen.updated},'the release was never noticed')
  // The player can still turn round.
  assert.ok(step(-.4))
  // Going on to the edge keeps asking for a while, and then gives up quietly.
  for(let i=0;i<300;i++){step(.4);await wait(20)}
  assert.equal(step(),false)
  assert.equal(seen.updated,1)
  assert.deepEqual(seen.failed,[])
})

test('a ground picture that a release removed is not asked for on every step',async t=>{
  const net=town(t),{seen,step}=await game(t,{x:100,z:100}),picture=net.picture('2_0')
  net.version=later
  net.rule=name=>name===picture?new Response(null,{status:404}):undefined
  const count=()=>net.asked.filter(name=>name===picture).length
  step(10)
  await until(()=>seen.updated,'the release was never noticed')
  for(let i=0;i<100;i++){step();await wait(20)}
  assert.equal(count(),1)
  assert.deepEqual(seen.failed,[])
  await until(()=>{step();return count()>1},'the picture was never asked for again')
})

// What three failures of one page lead to, two of them at the same moment.
async function ask(){
  let updated=0
  const error=Error('area'),failed=[],report=watchRelease(version,()=>({'0_0':'sha256-old'}),()=>updated++)(e=>failed.push(e))
  await Promise.all([report(error),report(error)])
  await report(error)
  return updated?'updated '+updated+', failed '+failed.length:'failed '+failed.length
}
// Requests that the server never answers. They end only when their own time limit does.
function silence(t,ms){
  t.mock.method(AbortSignal,'timeout',()=>{
    const limit=new AbortController()
    setTimeout(()=>limit.abort(new DOMException('Timed out','TimeoutError')),ms).unref()
    return limit.signal
  })
  const ask=globalThis.fetch
  return silent=>t.mock.method(globalThis,'fetch',(url,init)=>silent(String(url))?
    new Promise((_,reject)=>init?.signal?.addEventListener('abort',()=>reject(init.signal.reason))):ask(url,init))
}

test('only a release is announced, and every other failure goes on to its handler',async t=>{
  const net=town(t)
  assert.equal(await ask(),'failed 3','a damaged file')
  net.rule=()=>{throw new TypeError('Failed to fetch')}
  assert.equal(await ask(),'failed 3','a lost connection')
  net.rule=()=>new Response('Bad gateway',{status:502})
  assert.equal(await ask(),'failed 3','a server in trouble')
  net.rule=undefined
  for(const [what,change] of [['map',{version:later}],['ground plan',{pages:{'0_0':'sha256-new'}}],['game',{build:'main.js?v=def456'}]]){
    const before={...net}
    Object.assign(net,change)
    assert.equal(await ask(),'updated 1, failed 0',what)
    Object.assign(net,before)
  }
})

test('a server that stops answering does not hold a failure back',async t=>{
  town(t)
  silence(t,50)(()=>true)
  assert.equal(await Promise.race([ask(),wait(3000)]),'failed 3')
})

test('one answer that shows a release is enough, without waiting for the others',async t=>{
  const net=town(t)
  net.version=later
  silence(t,20000)(url=>!url.includes('start.json'))
  assert.equal(await Promise.race([ask(),wait(3000)]),'updated 1, failed 0')
})
