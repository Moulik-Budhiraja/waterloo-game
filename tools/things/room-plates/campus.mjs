import assert from 'node:assert/strict'
import {ownerLimits} from '../performance-budget/ledger.mjs'
import {join} from 'node:path'
import {writeFileSync,readFileSync} from 'node:fs'

const flags=new Set(process.argv)
const ledger=JSON.parse(readFileSync('tools/things/performance-budget/ledger.json'))
export async function campus({page,evaluate,save,out,initial,c}){
  const ids=initial.state.ids
  const state=async()=>evaluate(()=>qa.stats())
  const report=async name=>{
    const buildings=await evaluate(()=>qa.buildings())
    save(name,buildings)
    console.log(name,buildings.map(r=>[r.code,r.level,r.stage,r.ids.length,r.reason]).filter(r=>r[2]!=='ready'),
      buildings.length,buildings.reduce((n,r)=>n+r.bytes,0))
    return buildings
  }
  async function capture(name,row,distance=.77){
    const {png,...result}=await evaluate(({row,distance})=>{
      const camera=walk.chase.camera,old=camera.clone()
      if(row){
        const {position:[x,y,z],yaw}=row.mount
        camera.position.set(x+distance*Math.sin(yaw),y+.025,z+distance*Math.cos(yaw))
        camera.lookAt(x,y,z);camera.fov=51;camera.updateProjectionMatrix();camera.updateMatrixWorld()
      }
      walk.render()
      const result={png:walk.renderer.domElement.toDataURL().split(',')[1],matrix:camera.matrixWorld.toArray(),
        projection:camera.projectionMatrix.toArray(),info:walk.info()}
      camera.copy(old)
      return result
    },{row,distance})
    writeFileSync(join(out,name+'.png'),Buffer.from(png,'base64'))
    save(name,result)
    console.log(name,result.info.calls,result.info.triangles)
  }
  async function enter(code,level){
    const s=await evaluate(async({code,level})=>{
      const {rooms,plan}=walk
      const r=rooms.load(plan.layouts.find(l=>l.b.ref===code),level)
      await Promise.all((r.layers??[r]).map(q=>q.ready))
      rooms.enter(r)
      const live=await qa.layer()
      if(!live)throw Error('Unbound '+code+' '+level)
      return live
    },{code,level})
    console.log('entered',code,level,s.stage,s.ids.length,s.reason)
    assert.equal(s.stage,'ready',s.reason)
    assert.equal(s.sets,1)
    assert(s.rows.every(row=>row.mount.hits.every(d=>Math.abs(d)<=.001)))
    return s
  }
  async function face(row,offset=1.15){
    return evaluate(async({row,offset})=>{
      const {position:[x,,z],yaw}=row.mount
      const r=walk.rooms.active
      const side=row.kind==='paper'?.82:row.kind==='plan'?.77:-.61
      walk.p.teleport(x+offset*Math.sin(yaw)+side*Math.cos(yaw),r.y,z+offset*Math.cos(yaw)-side*Math.sin(yaw),yaw)
      walk.chase.place(yaw,.06)
      walk.update(0,true)
      await __take.drain()
      walk.render()
      return {info:walk.info(),level:walk.rooms.active?.level,code:walk.rooms.active?.l.b.ref}
    },{row,offset})
  }
  await report('live')
  async function tour(){
    const eit=await enter('EIT',2)
    save('eit-survey',eit)
    const paper=eit.rows.find(r=>r.link==='EIT-DC')
    assert.equal(paper.number,'To the Davis Centre')
    assert.equal(paper.turn,'right')
    const player=await face(paper,.9)
    console.log('approach',player.code,player.level,player.info.blocked,player.info.wet)
    assert.equal(player.code,'EIT')
    assert.equal(player.level,2)
    assert(!player.info.blocked&&!player.info.wet)
    await capture('eit-player')
    await capture('eit-close',paper,.56)
    await capture('eit-context',paper,1.58)
    const close=await evaluate(()=>[true,false,false,true,true].map(open=>[
      qa.link('EIT-DC','PHY',open).length,qa.active().rows.filter(r=>r.link==='EIT-DC').length]))
    assert.deepEqual(close,[[1,1],[0,0],[0,0],[1,1],[1,1]])
    save('link',close)
    const upper=await enter('EIT',3)
    const panel=upper.rows.find(r=>r.kind==='plan')
    if(panel){
      await face(panel,1.45)
      await capture('eit-plan',panel,1.13)
      save('eit-panel',panel)
    }
    const back=await enter('EIT',2)
    assert.deepEqual(back.ids,eit.ids)
    assert.deepEqual(back.rows.map(r=>r.mount),eit.rows.map(r=>r.mount))
    const lecture=await enter('E2',1)
    const door=lecture.rows.find(r=>r.room)
    if(door){
      const info=await face(door,.9)
      save('e2-reader',info);await capture('e2-player');await capture('e2-close',door)
    }
    const directory=lecture.rows.find(r=>r.kind==='directory')
    if(directory){
      await face(directory,1.64)
      await capture('e2-directory',directory,1.15)
      save('e2-directory-rows',directory.entries)
    }
    await report('tour')
  }
  if(flags.has('--tour')&&!flags.has('--cost'))return await tour()
  if(flags.has('--restore')){
    const before=await state()
    const result=await evaluate(async()=>{
      const canvas=walk.renderer.domElement,gl=walk.renderer.getContext()
      const ext=gl.getExtension('WEBGL_lose_context')
      if(!ext)throw Error('WEBGL_lose_context unavailable')
      const once=name=>new Promise(resolve=>canvas.addEventListener(name,()=>resolve(),{once:true}))
      const lost=once('webglcontextlost')
      ext.loseContext()
      await lost
      const {stage,handles,sets,old}=qa.stats()
      const restored=once('webglcontextrestored')
      await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))
      ext.restoreContext()
      await restored
      const s=await qa.settled()
      return {stage,handles,sets,old,after:s,context:gl.isContextLost(),error:gl.getError()}
    })
    save('context',result)
    console.log('restored',result.stage,result.handles,result.sets,result.after.stage,result.after.ids.length,result.error)
    assert(result.old&&!result.handles&&!result.sets&&!result.context)
    assert.equal(result.error,0)
    assert.equal(result.after.stage,'ready')
    assert.deepEqual(result.after.ids,ids)
    assert.equal(result.after.handles,before.handles)
    assert(result.after.generation>before.generation)
    await capture('restored',result.after.rows[0])
    if(!flags.has('--cost'))return
  }
  if(flags.has('--cost')){
    const device=flags.has('--phone')?'phone':'desktop'
    const scene=ledger.scenes['budget-quad-'+device]
    const allocation={...ownerLimits(device==='desktop'?'laptop':device,scene,ledger.shares['room-plates']),maximumMs:scene.maximumMs}
    const charged=await evaluate(({device,allocation})=>qa.charge(device,allocation),{device,allocation})
    save('charged',charged)
    console.log('charge',charged)
    assert.equal(charged.stage,'ready')
    const entryError=await evaluate(()=>walk.renderer.getContext().getError())
    const paired=[]
    for(const mode of ['player','wide','lift-player','lift-wide']){
      const pose=await evaluate(async ({mode,frames})=>{
        const renderer=walk.renderer,gl=renderer.getContext(),sample=new Uint8Array(4)
        walk.chase.camera.copy(normal)
        qa.pose(mode)
        const pairs=[]
        for(const on of [false,true,true,false]){
          qa.visible(on)
          const ms=[]
          for(let i=0;i<frames;i++){
            const t=realNow()
            walk.render()
            gl.readPixels(1,1,1,1,gl.RGBA,gl.UNSIGNED_BYTE,sample)
            if(i>=2)ms.push(realNow()-t)
          }
          const {calls,triangles}=walk.info()
          pairs.push({on,calls,triangles,ms})
        }
        qa.visible(true)
        return {mode,pairs,error:gl.getError()}
      },{mode,frames:device==='phone'?5:8})
      paired.push(pose)
      save('pairs',paired)
    }
    if(device==='phone'){
      const masks=await evaluate(()=>{
        walk.chase.camera.copy(normal);qa.pose()
        try{return [qa.mask(),qa.mask()]}finally{qa.endMasks()}
      })
      assert(masks[0].length&&masks[0].length===masks[1].length)
      assert.deepEqual(masks[0],masks[1])
      console.log('Repeated phone mask',masks[0].length)
    }
    const result=await evaluate(async paired=>{
      const renderer=walk.renderer,gl=renderer.getContext()
      walk.chase.camera.copy(normal);qa.pose()
      const pre=gl.getError(),population=await qa.population(),post=gl.getError()
      const stats=qa.stats()
      qa.release()
      const released=qa.stats(),all=qa.releaseAll()
      return {paired,population,all,pre,post,bytes:stats.bytes,peak:stats.peak,allocation:stats.allocation,handles:released.handles,retained:released.bytes,
        renderer:renderer.info.memory,error:gl.getError()}
    },paired)
    save('cost',{entryError,...result})
    const {population:p}=result
    console.log('population',p.count,p.actual,p.bytes,'GPU',result.bytes,result.peak,result.handles,result.retained)
    assert.equal(p.count,152)
    assert.deepEqual(p.actual,{calls:p.calls,triangles:p.triangles})
    assert(p.calls<=12&&p.triangles<=43600)
    assert(!result.retained&&!result.handles)
    assert.deepEqual(result.all,{allocated:0,handles:0})
    for(const {mode,pairs} of result.paired){
      const value=(on,key)=>pairs.filter(x=>x.on===on).flatMap(x=>x[key]).sort((a,b)=>a-b).at(-1)
      console.log(mode,'p95',value(true,'ms'),value(false,'ms'),'diff',value(true,'calls')-value(false,'calls'),
        value(true,'triangles')-value(false,'triangles'))
    }
    console.log(device,'calibrated room-plates allocation',ledger.shares['room-plates']??'none')
    if(flags.has('--tour'))await tour()
    assert.deepEqual([entryError,...paired.map(p=>p.error),result.pre,result.post,result.error],Array(8).fill(0))
    return
  }
  let retired
  if(flags.has('--revision')){
    for(const [epoch,display] of [[1,'2045'],[2,'2045A'],[3,null],[1,'2045']]){
      const result=await evaluate(([e,v])=>qa.change(e,v),[epoch,display])
      console.log('revision',epoch,display,result.gen,result.state,result.first?.number,result.directory)
      save('revision-'+epoch+'-'+result.gen,result)
      assert.equal(result.state,'ready')
      assert.equal(result.other,undefined)
      assert.equal(result.peer.number,'2045')
      if(epoch===3||result.gen===retired){
        assert.equal(result.first,undefined)
        assert.deepEqual(result.directory,[])
        retired=result.gen
      }else{
        assert.equal(result.first.id,'private-first')
        assert.equal(result.first.entrances.length,4)
        assert(result.first.entrances.every(row=>row.number===display))
        assert.deepEqual(result.directory,[display,display,display])
        if(epoch===2)await capture('changed',result.first.entrances[0])
      }
    }
    await evaluate(()=>qa.fixture())
    assert.deepEqual((await state()).ids,ids)
    assert((await evaluate(()=>qa.catalogue())).every(r=>r.number==='1350'))
  }
  const log=[]
  const wait=async stage=>{
    await page.waitForFunction(s=>qa.stats().stage===s,stage)
    return state()
  }
  const check=(t,s)=>{
    console.log(t,s.stage,s.ids.length,s.handles,s.generation,s.reason)
    log.push({t,stage:s.stage,count:s.ids.length,handles:s.handles,published:s.published,generation:s.generation})
    save('events',log)
  }
  await evaluate(()=>{qa.release();qa.hold();void qa.retry()})
  const cancelled=await wait('held')
  check(3,cancelled)
  await evaluate(()=>{qa.advance(1000);qa.release();qa.release()})
  const off=await state()
  check(4,off)
  assert(!off.handles&&!off.sets&&off.old)
  const retry=await evaluate(async()=>{qa.advance(1000);qa.hold(false);await qa.retry();return qa.settled()})
  check(5,retry)
  const late=await evaluate(async id=>{qa.advance(1000);qa.complete(id);return qa.settled()},cancelled.generation)
  assert.equal(late.published,retry.published)
  check(6,late)
  await evaluate(()=>{qa.release();qa.hold();void qa.retry()})
  await wait('held')
  await evaluate(()=>qa.advance(8000))
  check(11,await wait('retrying'))
  await evaluate(()=>qa.advance(2000))
  check(13,await wait('held'))
  await evaluate(()=>qa.advance(8000))
  const failed=await wait('failed')
  check(21,failed)
  assert(failed.old&&!failed.handles&&!failed.sets&&failed.attempts===2)
  const recovered=await evaluate(async()=>{qa.advance(1000);qa.hold(false);await qa.retry();return qa.settled()})
  check(22,recovered)
  assert.deepEqual(recovered.ids,ids)
  const load=async()=>evaluate(async()=>{
    const {rooms}=walk,r=rooms.active,l=r.l
    rooms.enter(undefined);rooms.unload(r)
    const next=rooms.load(l,1)
    await Promise.all((next.layers??[next]).map(q=>q.ready))
    rooms.enter(next)
    await __take.drain()
    qa.pose('lift-player')
    return qa.settled()
  })
  await evaluate(()=>{qa.damage();qa.damage()})
  const reload=await load()
  check('layer swap',reload)
  assert.deepEqual(reload.ids,ids.slice(1))
  const banks=s=>s.rows.filter(r=>r.kind==='plan'&&['1818','1819'].includes(r.corridor)).map(r=>[r.id,r.mount.reader,r.art.disc])
  assert.deepEqual(banks(reload),banks(initial.state))
  await evaluate(()=>{qa.damage(false);qa.damage(false)})
  assert.deepEqual((await state()).ids,ids)
  await evaluate(()=>qa.revision('stale'))
  const stale=await state()
  assert.equal(stale.published,reload.published)
  assert.equal(stale.stage,'failed')
  await evaluate(()=>qa.revision())
  const walks=[]
  for(const [sky,minute,legacy] of [['Clear',720,false],['Rain',1260,false],['Clear',720,true]]){
    await evaluate(({sky,minute,legacy})=>{
      walk.waterloo.set({sky,minute},true,false)
      if(legacy)qa.release()
      walk.controls.clear();walk.chase.camera.copy(normal);qa.pose()
    },{sky,minute,legacy})
    await page.keyboard.down('w')
    try{
      for(let k=0;k<6;k++)await evaluate(()=>{
        window.tick??=0
        for(let i=0;i<15;i++)__take.advance(++window.tick)
      })
      const end=await evaluate(()=>{
        walk.render()
        return {position:walk.rooms.active.toRoom([walk.p.x,walk.p.z]),blocked:walk.info().blocked,wet:walk.info().wet,
          old:qa.stats().old,count:qa.stats().ids.length,sky:walk.waterloo.value.sky,minute:walk.waterloo.value.minute}
      })
      console.log('walk',end)
      assert(end.position[1]<-53.028&&!end.blocked&&!end.wet&&end.old===legacy)
      assert.equal(end.count,legacy?0:ids.length)
      walks.push(end);save('walks',walks)
    }finally{await page.keyboard.up('w')}
  }
  assert.deepEqual(walks.map(w=>w.position),walks.map(()=>walks[0].position))
  const away=await evaluate(async()=>{
    await qa.retry();walk.controls.clear()
    if(!await walk.go(57.8,58.1,1.438,.35))throw Error('Travel rejected')
    await __take.drain()
    return {handles:probe.trace().live.handles,rooms:qa.catalogue().map(r=>[r.id,r.resident]),live:qa.buildings()}
  })
  save('away',away)
  assert.deepEqual(away.rooms,ids.slice(0,4).map(id=>[id,false]))
  assert(!away.live.some(b=>b.code==='DC'&&b.level===1))
  await evaluate(async pose=>{if(!await walk.go(...pose))throw Error('Return rejected')},c.pose)
  const back=await enter('DC',1)
  assert.deepEqual(back.ids,ids)
  assert.deepEqual(banks(back),banks(initial.state))
  check('return',back)
}

