import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {plan} from '../../../tests/world.mjs'
import {assemble,divide,supports,surveyed,lazeez} from '../../../src/things/storefront-kit/families.ts'
import {accepts,conditions,staging} from '../../../src/things/storefront-kit/state.ts'
import {contact,key} from '../../../src/things/storefront-kit/index.ts'
import {readAsset,loadLevel,costFor,shapesFor,socketsFor} from '../../../src/things/asset-pipeline/index.ts'
const near=(a,b)=>assert(Math.abs(a-b)<1e-6,[a,b].join(' != '))
const frames=plan.layouts.flatMap(surveyed)
const host=id=>frames.find(f=>f.building===id)
test('4 · Lester front and return projections and inferred recess',()=>{
  const a=frames.filter(f=>f.unit===111)
  assert.equal(a.length,2)
  for(const f of a)assert.equal(f.hoods.length,2)
  for(const h of a[0].hoods)near(h.width,3.378022)
  assert.equal(host(2100280112).hoods.length,0)
  for(const hood of ['cloth','metal',undefined]){
    const {pieces,banks}=assemble({family:'street',hood})
    const face=pieces.find(p=>p.id==='hood-face')
    if(hood){
      near(face.size[0],5.9);near(face.center[1]-face.size[1]/2,hood==='cloth'?2.45:2.87)
    }else assert(!face)
    assert.deepEqual(banks,[-.9])
    assert.equal(pieces.filter(p=>p.id.endsWith('-return')&&p.material==='glass').length,2)
  }
  for(const [name,min] of [['walk',1.5],['clearance',2.4]])for(const d of [-.001,0]){
    const a=assemble({family:'street',hood:'cloth',[name]:min+d})
    assert.equal(!!a.omission,d<0)
    assert.equal(a.pieces.some(p=>p.id.startsWith('hood-')),d===0)
  }
  for(const n of [-1,NaN,Infinity])assert.throws(()=>divide(n))
  for(const s of [0,.399,.4,12.399,12.4])near(divide(s).closer,s%12<.4?s%12:0)
  for(let k=1;k<=8;k++)for(const d of [-.001,0,.001]){
    const s=1.5*k+d,{stations,clear,closer}=divide(s)
    const n=k+Number(d>0&&k<8)
    assert.equal(clear.length,n);assert.equal(stations.length,n+1)
    for(const w of clear)near(w,(s-closer)/n-.0628)
  }
})
test('5 · Nuri exceptions, Lazeez print and hardware',()=>{
  const p=host(39606026),l=host(39606058)
  near(p.opening.width,.953);near(p.posts[1].u-p.posts[0].u,4.401)
  for(const post of p.posts){
    near(post.soffit,2.344);near(post.v,2.764);near(post.width,.339);near(post.depth,.341)
  }
  const get=id=>lazeez.find(p=>p.id===id)
  const h=l.print.moving
  near(l.print.fixed,-3.389)
  near(get('pane').size[0]/2+h.center[0]-h.size[0]/2,.068)
  near(get('stile0').size[0],.057)
  near(get('pull').center[0],get('stile0').center[0])
  near(h.center[1]-h.size[1]/2-get('push').center[1]-.0127,.10071605839416)
})
test('6 · two independent banks, single support, and rejected overlap',()=>{
  const b=host(225058919)
  near(b.width,36.387);near(b.opening.width/b.opening.leaves,.99)
  const original=assemble({family:'box',depth:3})
  near(original.gap,.8)
  assert.equal(original.pieces.filter(p=>p.id.endsWith('-push')).length,4)
  assert.throws(()=>assemble({family:'box',depth:2.19}))
  assert.deepEqual(original.banks,[0,-3])
  const slide=assemble({family:'box',depth:3,sliding:true,pocket:1})
  assert(!slide.pieces.some(p=>p.id.endsWith('-push')))
  assert.equal(slide.pieces.filter(p=>p.id.endsWith('-grip')).length,4)
  assert.throws(()=>assemble({family:'box',sliding:true,pocket:.999}))
  const left=assemble({family:'plaza',party:'left'}).pieces.find(p=>p.party)
  const claims=['b','a'].map(owner=>({...left,owner}))
  assert.deepEqual(supports(claims),[claims[1]])
  assert.throws(()=>supports([claims[0],claims[0]]))
  assert(!assemble({family:'plaza',cantilever:true}).pieces.some(p=>p.id.endsWith('-post')))
})
test('7 · missing pane, persistent paper, occupied repair and one transfer',()=>{
  let state=conditions()
  const cast=()=>contact(1.3,1.5,1,-1,0,new Set(state.save().changes.filter(c=>c.state==='missing').map(c=>c.id))).hit
  assert.equal(cast(),'bay3')
  assert(state.apply(1,'bay3',{state:'cracked'}));assert.equal(cast(),'bay3')
  assert(state.apply(2,'bay3',{state:'missing'}));assert.equal(cast(),undefined)
  assert(state.apply(3,'bay2',{paper:true}))
  const saved=state.save()
  assert(accepts(saved));assert(!accepts({...saved,changes:saved.changes.concat(saved.changes)}))
  state=conditions(JSON.parse(JSON.stringify(saved)))
  assert.equal(cast(),undefined);assert(state.read('bay2').paper)
  assert(!state.apply(4,'bay3',{state:'repaired',approved:true,occupied:true}))
  assert(state.apply(5,'bay3',{state:'repaired',approved:true,occupied:false}))
  assert.equal(cast(),'bay3')
  const loss={state:'detached',receipt:'one'}
  assert(state.apply(6,'hood',loss));assert(!state.apply(7,'hood',loss))
  assert.equal(state.read('hood').receipt,'one')
})
test('8 · stale decode, 8+2+8 deadline, failure and explicit retry',async()=>{
  const timers=new Map(),events=[]
  const s=staging((type,error)=>events.push([type,String(error)]),(fn,ms)=>{timers.set(ms,fn);return ()=>timers.delete(ms)})
  let freed=0,deliver
  const value=()=>({release(){freed++}})
  const old=s.start(()=>new Promise(resolve=>{deliver=resolve}))
  await Promise.resolve();s.stop();assert(!await old.ready)
  assert(await s.start(value).ready);deliver(value());await new Promise(r=>setImmediate(r))
  assert.equal(freed,1);assert.equal(s.inspect().generation,1)
  const prior=s.inspect().current
  const slow=s.start(()=>new Promise(()=>{}))
  for(const t of [8000,2000,8000]){
    await Promise.resolve()
    const fn=timers.get(t);timers.delete(t);fn()
  }
  assert(!await slow.ready);assert.equal(timers.size,0)
  assert.equal(s.inspect().current,prior);assert(events.at(-1)[1].includes(key))
  for(const reason of ['invalid floor','duplicate support','corrupt GLB','lost context','denied save']){
    const before=s.inspect().current
    const rejected=s.start(()=>{throw Error(reason)})
    assert(!await rejected.ready);assert.equal(s.inspect().current,before)
    rejected.release()
    assert.equal(s.inspect().current,before)
    assert(await s.start(value).ready)
  }
  s.dispose();s.dispose();assert.equal(freed,7)
  assert.equal(events.filter(([e])=>e==='storefrontReady').length,6)
})
test('eight Blender modules decode at all levels and assembled costs fit full bays',async()=>{
  const fetch=global.fetch,cost={}
  try{
    global.fetch=async path=>new Response(readFileSync('public'+path))
    for(const name of ['street','box','plaza','slide','swing','cloth','metal','lazeez']){
      const a=readAsset(JSON.parse(readFileSync('public/assets/things/storefront-kit/'+name+'/manifest.json')))
      const state={instance:key}
      assert.equal(shapesFor(a,state).length,a.parts.length)
      assert.equal(socketsFor(a,state).length,a.sockets.length)
      cost[name]=costFor(a,'stock',0,state,1)
      for(let i=0;i<3;i++){
        const h=await loadLevel(a,'stock',i,new AbortController().signal)
        assert.equal(h.parts.size,a.parts.length);h.release();h.release()
      }
    }
    for(const mix of [['street','cloth','swing'],['street','metal','swing'],['plaza','swing'],['box',...Array(4).fill('swing')],['box',...Array(4).fill('slide')]]){
      const sum=k=>mix.reduce((n,id)=>n+cost[id][k],0)
      console.log(mix.join('+'),sum('triangles'),sum('colourDraws'),sum('downloadBytes'))
      assert(sum('triangles')<=8000&&sum('colourDraws')<=12)
    }
  }finally{global.fetch=fetch}
})
test('real GLB batches, invalid floor and corrupt replacement preserve active host',async()=>{
  const {Scene,MeshBasicMaterial}=await import('three')
  const {registry}=await import('../../../src/things/storefront-kit/bind.ts')
  const scene=new Scene(),glass=new MeshBasicMaterial(),r=registry(scene,glass)
  const fetch=global.fetch,events=[]
  let corrupt=false
  const off=r.subscribe(e=>events.push(e))
  global.fetch=async path=>new Response(corrupt&&path.endsWith('.glb')?'bad':readFileSync('public'+path))
  try{
    let revision=0
    const bind=(s)=>r.bind('test',++revision,[{key:'demo',at:[0,0,0],yaw:0,floor:1,...s}])
    for(const s of [{family:'street',hood:'cloth'},{family:'street',hood:'metal'},{family:'street'},{family:'plaza'},
      {family:'box',depth:3},{family:'box',depth:3,sliding:true,pocket:1}]){
      const lease=bind(s)
      assert(await lease.ready,events.at(-1)?.error?.message)
      assert.equal(scene.children.length,1)
      const group=scene.children[0]
      let calls=0,shadows=0,triangles=0,bytes=0
      group.traverse(o=>{
        if(!o.isMesh)return
        calls++;shadows+=+o.castShadow
        triangles+=o.geometry.getAttribute('position').count/3
        for(const a of Object.values(o.geometry.attributes))bytes+=a.array.byteLength
      })
      console.log(s.family,calls,shadows,triangles,bytes)
      assert(calls<=12&&shadows<=4&&triangles<=8000&&triangles>1000&&bytes*2<32e6)
      assert(!await bind({...s,floor:0}).ready)
      corrupt=true
      assert(!await bind(s).ready)
      corrupt=false
      assert.equal(scene.children[0],group)
      lease.release();lease.release();assert.equal(scene.children.length,0)
    }
  }finally{off();r.dispose();global.fetch=fetch;glass.dispose()}
})
test('6–8 · shared plaza support, signs, breakaway, half-open disposal and reload',async()=>{
  const {Scene,Matrix4,MeshBasicMaterial}=await import('three')
  const {registry}=await import('../../../src/things/storefront-kit/bind.ts')
  const {handoff}=await import('../../../src/things/storefront-kit/signs.ts')
  const scene=new Scene(),glass=new MeshBasicMaterial(),r=registry(scene,glass)
  const fetch=global.fetch,events=[]
  global.fetch=async path=>new Response(readFileSync('public'+path))
  const rows=[{key:'B',family:'plaza',floor:1,at:[7.5,0,0],party:'axis',hood:'cloth',yaw:0},
    {key:'A',family:'plaza',floor:1,at:[0,0,0],rightParty:'axis',yaw:0}]
  try{
    const lease=r.bind('test',1,rows)
    assert(await lease.ready)
    assert.equal(r.bind('test',1,rows),lease)
    const fronts=[...r.installed('test').values()]
    assert.equal(fronts.flatMap(f=>f.records.pieces.filter(p=>p.party==='axis')).length,1)
    const off=handoff({bindFrontage(owner,revision,records){
      assert.equal(owner,'test');assert.equal(revision,1)
      assert(records.every(r=>r.anchors.some(a=>a.slot==='fascia'&&a.usable)))
      assert.equal(records[0].sweeps.length,1)
      return ()=>events.push('release')
    }},'test',1,fronts)
    const f=fronts[0]
    f.pose(0,1,new Matrix4().makeRotationY(-.7655))
    const transfer=f.detach('first',[0,-1,0])
    assert.equal(transfer.mass,8);assert(transfer.ids.length)
    assert.equal(f.detach('first',[0,-1,0]),undefined)
    assert(!f.records.pieces.some(p=>p.id.startsWith('hood-')))
    off();off();assert.deepEqual(events,['release'])
    lease.release()
    assert.equal(scene.children.length,0)
    assert(await r.bind('test',2,rows).ready)
    assert.equal(scene.children.length,2)
    assert(r.installed('test').get('B').records.pieces.some(p=>p.id==='hood-face'))
  }finally{global.fetch=fetch;r.dispose();glass.dispose()}
})
test('7 · warmed camera index, sound ordinals and world barriers follow removal and repair',async()=>{
  const {phys,where,labels}=await import('../../../tests/world.mjs')
  const {local}=await import('../../../src/geo.ts')
  const {MeshBasicMaterial}=await import('three')
  const {Architecture}=await import('../../../src/buildings.ts')
  const {exterior}=await import('../../../src/things/audio-system/panes.ts')
  const {projection}=await import('../../../src/things/storefront-kit/project.ts')
  const l=where(2100280106),e=l.edges[0],arch=new Architecture(plan,{...labels,walls:new MeshBasicMaterial(),air:{}})
  const model=arch.make(l,true),ctx={physics:phys,sound:{architecture:arch}}
  arch.live.set(l,model)
  const state=conditions(),v=projection(ctx,l,state)
  const at=(u,h,z)=>{
    const [x,y]=local(e.x,e.z,e.yaw,u,z)
    return [x,l.b.base+h,y]
  }
  const cast=p=>arch.viewCast(l,...at(p.center[0],p.center[1],.4),...at(p.center[0],p.center[1],-.4))
  try{
    v.sync()
    const all=exterior.get(model.group),rows=v.records(),host=rows.find(r=>r.p.id==='bay3')
    assert(rows.every(r=>r.face&&r.walls.length===1))
    assert(cast(host.p)<1)
    state.apply(1,'bay3',{state:'missing'});v.sync(true)
    assert.equal(cast(host.p),1)
    assert(host.walls[0].breached)
    assert.deepEqual(exterior.get(model.group),all.filter(p=>p!==host.face))
    for(const r of rows)if(r!==host){assert(cast(r.p)<1);assert(!r.walls[0].breached)}
    state.apply(2,'bay3',{state:'repaired',approved:true,occupied:false});v.sync(true)
    assert(cast(host.p)<1);assert(!host.walls[0].breached)
    assert.deepEqual(exterior.get(model.group),all)
  }finally{v.release()}
})
