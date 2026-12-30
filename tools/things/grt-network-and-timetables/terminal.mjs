import assert from 'node:assert/strict'
import {resolve} from 'node:path'
import {writeFileSync} from 'node:fs'

export async function terminal(page,out){
  const at=Date.parse('2026-12-17T13:16Z'),date='2026-12-17',trip='4235941'
  const A={id:'A',x:87.29,z:-447.01,ready:0,to:'2531',support:'1262',valid:true}
  const B={...A,id:'B',x:86.90,z:-447.65}
  const full=Array.from({length:40},(_,i)=>'r'+i)
  await page.evaluate(async at=>{
    await walk.grtLab.reset()
    walk.clockQA.pin(at,'Clear')
    if(!await walk.go(85.7,-449.7,-2.35,.13))throw Error('Rejected UW pose')
    walk.update(0,true)
    walk.grtLab.detach()
  },at)
  const start=(riders,aboard=[])=>page.evaluate(args=>walk.grtQA.seedActors(...args),[at,date,'4236054',trip,riders,aboard])
  const step=(s,change)=>page.evaluate(([t,c])=>walk.grtQA.step(t,c),[s*1000,change])
  async function record(name,r){
    console.log(name,r.b.phase,r.b.distance,r.b.aboard.length)
    for(const view of ['close','wide']){
      const image=await page.evaluate(view=>{
        const c=walk.chase.camera,old=c.clone()
        try{
          if(view==='wide'){
            c.position.set(78,16,-420);c.lookAt(90,7,-447);c.fov=55;c.updateProjectionMatrix();c.updateMatrixWorld()
          }
          walk.render()
          const {calls,triangles}=walk.info()
          return {calls,triangles,data:walk.renderer.domElement.toDataURL('image/jpeg',.92).split(',')[1]}
        }finally{c.copy(old)}
      },view)
      writeFileSync(resolve(out,name+'-'+view+'.jpg'),Buffer.from(image.data,'base64'))
      r[view]=[image.calls,image.triangles]
    }
    writeFileSync(resolve(out,name+'.json'),JSON.stringify(r))
    assert.equal(r.bodies,1)
    assert.equal(r.closed,r.blocked)
    assert(Math.abs(r.floor-r.pose[1]-.259)<.001)
    return r
  }
  const time=(r,state)=>r.b.events.filter(e=>e.state===state).map(e=>(e.at-at)/1000)
  const first=await record('initial',await start([A,B]))
  assert(first.pose.every((x,i)=>Math.abs(x-[92.980363,6.428704,-447.551523,3.629899][i])<.00001))
  assert.equal(first.b.calls[0].block,'393542')
  assert.equal(first.b.calls[1].stop,'2531')
  for(const t of [15,16,18,20,59,60,68,70]){
    const r=await record('run'+t,await step(t))
    if(t===70){
      assert.deepEqual(['opening','opened','boarded','closing','departed'].map(s=>time(r,s)),[[15],[16],[18,20],[59],[60]])
      assert.deepEqual(r.b.aboard,['A','B'])
      assert.equal(r.b.receipts.length,2)
      assert(r.closed&&r.b.distance>23)
      for(const [p,q] of [[r.reader,first.reader],...r.points.map((p,i)=>[[p[0],p[2]],[first.points[i][0],first.points[i][2]]])])
        assert(Math.abs(Math.hypot(p[0]-q[0],p[1]-q[1])-r.b.distance)<.001)
    }
  }
  await start([A]);await step(16,{merge:false})
  const held=await record('held',await step(60))
  assert.equal(held.prediction,null)
  const free=await record('released',await step(72,{merge:true}))
  assert.deepEqual(time(free,'departed'),[72])
  assert.equal(free.prediction.arrival-at,192000)
  const leg=await page.evaluate(()=>walk.grtQA.leg(120000))
  writeFileSync(resolve(out,'next.json'),JSON.stringify(leg))
  assert.equal(leg.predicted.arrival-at,192000)
  assert.equal(leg.copy.events.filter(e=>e.state==='prediction').length,1)
  assert.equal(leg.copy.index,1)
  for(const [ready,end] of [[58000,61],[59000,60]]){
    await start([{...A,ready}])
    const r=await record('cutoff'+ready,await step(end))
    assert.deepEqual(time(r,'departed'),[end])
    assert.deepEqual(time(r,'boarded'),ready===58000?[60]:[])
  }
  await start([{...A,ready:58000}]);await step(59,{blocked:true})
  const saved=await record('saved',await step(60,{reload:true,duplicate:'A'}))
  assert.equal(saved.b.remaining,1000)
  await step(62,{blocked:false})
  const restored=await record('restored',await step(64))
  assert.deepEqual(time(restored,'boarded'),[63]);assert.deepEqual(time(restored,'departed'),[64])
  assert.equal(restored.b.receipts.length,1)
  await start([A],full)
  const denied=await record('full',await step(16))
  assert.deepEqual(denied.b.events.slice(-3).map(e=>e.state),['denied','missed','replan'])
  assert.equal(denied.b.receipts.length,0);assert.equal(denied.b.aboard.length,40)
  await start([A,B],full.slice(1));await step(15.5,{cancel:'A'})
  const last=await record('last',await step(18))
  assert.deepEqual(last.b.aboard,[...full.slice(1),'B'])
  for(const ramp of [null,true,false]){
    const batch=await page.evaluate(args=>walk.grtQA.batch(...args),[at+60000,date,trip,
      [{id:'x',exit:true},{id:'y',exit:true},A,B,{id:'C',assisted:ramp!==null,ramp}],['x','y']])
    writeFileSync(resolve(out,'batch'+ramp+'.json'),JSON.stringify(batch))
    assert.equal(batch.departed-at,ramp===null?70000:ramp?82000:68000)
    assert.equal(batch.aboard.includes('C'),ramp!==false)
  }
  const shut=await start([{...A,support:'other'}])
  assert(shut.blocked&&!shut.b.aboard.length)
  assert.deepEqual((await record('wrong',await step(18))).b.aboard,[])
}
