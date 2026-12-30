import assert from 'node:assert/strict'
import {join} from 'node:path'
import {writeFileSync} from 'node:fs'

export async function landings({evaluate,take,save,out,initial}){
  const {rows}=initial.state
  const panel=state=>state.rows.find(row=>row.opening==='plan-1818')
  const original=panel(initial.state),library=rows.find(row=>row.opening==='plan-1819')
  assert.notEqual(original.id,library.id)
  assert.equal(rows.filter(r=>r.kind==='stair'&&r.corridor===r.number).length,6)
  assert.deepEqual([original.corridor,library.corridor],['1818','1819'])
  for(const row of rows){
    assert.equal(row.mount.hits.length,5)
    assert(row.mount.hits.every(hit=>Math.abs(hit)<=.001))
  }
  const results=[]
  const affected=rows.filter(row=>row.support==='dc-1/rail-1805')
  assert.equal(affected.length,2)
  const rail=await evaluate(()=>{
    const r=walk.rooms.active,[x,z]=r.world(6.7,-27.26)
    return [false,true,true,false,false].map(removed=>{
      qa.damage(removed,'dc-1/rail-1805')
      return [qa.stats().ids.length,r.barriers.blocked(x,r.y+1.35,z,.1,.4)]
    })
  })
  const n=rows.length
  assert.deepEqual(rail,[[n,true],[n-2,false],[n-2,false],[n,true],[n,true]])
  save('rail-support',rail)
  async function detail(row,name,distance){
    const data=await evaluate(({position,yaw,distance})=>{
      const c=walk.chase.camera,[x,y,z]=position
      c.position.set(x+distance*Math.sin(yaw),y+.02,z+distance*Math.cos(yaw))
      c.lookAt(x,y,z);c.fov=55;c.updateProjectionMatrix();c.updateMatrixWorld()
      walk.render()
      const png=walk.renderer.domElement.toDataURL().split(',')[1],matrix=c.matrixWorld.toArray()
      c.copy(normal)
      return {png,matrix}
    },{...row.mount,distance})
    writeFileSync(join(out,name+'.png'),Buffer.from(data.png,'base64'))
    save(name,{matrix:data.matrix,id:row.id})
  }
  await detail(library,'library',1.15)
  await detail(rows.find(row=>row.opening==='plan-1805'),'rail',2.45)
  await detail(rows.find(row=>row.opening==='library-west'),'library-post',.60)
  await detail(rows.find(row=>row.opening==='lift-1819'),'library-lift',.60)
  await detail(rows.find(row=>row.opening==='directory-west'),'entrance',1.15)
  await detail(rows.find(row=>row.number==='1926'),'washroom-1926',.55)
  await detail(rows.find(row=>row.number==='1934'),'washroom-1934',.55)
  await detail(rows.find(row=>row.opening==='1841E-outer'),'west-hall',.6)
  for(const wayfinding of ['rectangle','rotated','first','last','department','washroom','stair','paper']){
    const state=await evaluate(async wayfinding=>{qa.advance(1000);await qa.fixture({wayfinding});return qa.settled()},wayfinding)
    assert.equal(state.stage,'ready',state.reason)
    const row=panel(state)
    console.log('fixture',wayfinding,row.kind,row.number,row.entries?.length,row.art?.branch)
    assert.deepEqual(row.mount.position,original.mount.position)
    if(wayfinding==='rectangle'||wayfinding==='rotated'){
      assert.equal(row.art.scale,6)
      assert(row.art.disc.every(v=>Math.abs(v)<.001))
      assert(Math.hypot(row.art.branch[0]-60,row.art.branch[1]-30)<.001)
      await evaluate(()=>qa.pose('lift-wide'))
      assert.deepEqual(panel(await evaluate(()=>qa.stats())).art.disc,row.art.disc)
    }else if(row.kind==='directory')assert.equal(row.entries.length,wayfinding==='first'?40:1)
    else assert.equal(row.number,{department:'Mathematics',washroom:'Washroom',stair:'Stair A',paper:'DC'}[wayfinding])
    if(wayfinding==='paper')assert.equal(row.turn,'right')
    results.push(row)
    await take('lift-detail',wayfinding)
    if(!row.art)await detail(row,wayfinding+'-close',row.kind==='department'?.86:.54)
  }
  const turns=[]
  for(const degrees of [-180,-151,-150,-31,-30,0,30,31,150,151,180]){
    const turn=await evaluate(async degrees=>{
      await qa.fixture({wayfinding:'paper',degrees})
      await qa.settled()
      return qa.directions()[0]?.turn
    },degrees)
    turns.push(turn)
  }
  assert.deepEqual(turns,['u-right','u-left','left','left','straight','straight','straight','right','right','u-right','u-right'])
  save('turns',turns)
  for(const closed of [true,false]){
    const response=await evaluate(async closed=>{
      const printing=qa.fixture({wayfinding:'paper',closed})
      if(qa.directions().length)throw Error('Stale directions during replacement')
      await printing
      const s=await qa.settled()
      return {stage:s.stage,active:qa.directions().length,count:s.rows.filter(r=>r.kind==='paper').length}
    },closed)
    assert.deepEqual(response,{stage:'ready',active:+!closed,count:+!closed})
    await take('lift-detail',closed?'closed':'reopen')
  }
  await evaluate(async()=>{await qa.fixture();await qa.settled()})
  for(const mode of ['lift-player','lift-wide','lift-detail'])await take(mode,'restored-'+mode)
  assert.deepEqual(panel(await evaluate(()=>qa.stats())).art,original.art)
  save('landings',results)
}

// Feed the normal relative mouse handler and W. Only the initial pose is
// staged. The wall, stair rails, columns and lift retain their real physics.
export async function follow({page,evaluate,save,out}){
  const runs=[]
  for(const [sky,minute,legacy] of [['Clear',720,false],['Overcast',1260,false],['Clear',720,true]]){
    const start=await evaluate(({sky,minute,legacy})=>{
      walk.controls.clear()
      walk.waterloo.set({sky,minute},true,false)
      if(legacy)qa.release()
      const r=walk.rooms.active
      const [x,z]=r.world(9.367,-46.48)
      walk.p.teleport(x,r.y,z,r.yaw)
      walk.chase.camera.copy(normal)
      walk.chase.place(r.yaw,.08)
      walk.update(0,true)
      window.tick=window.tick??0
      return {old:qa.stats().old,local:r.toRoom([walk.p.x,walk.p.z]),info:walk.info()}
    },{sky,minute,legacy})
    assert.equal(start.old,legacy)
    const steps=[]
    for(const [i,[dx,count]] of [[0,29],[-Math.PI/.008,110],[Math.PI/.008,161]].entries()){
      await evaluate(x=>walk.controls.relative(x,0),dx)
      await page.keyboard.down('w')
      try{
        // Yield between short batches so terrain and weather work can settle
        // even on a memory-constrained laptop sharing the renderer.
        for(let left=count;left>0;left-=15)await evaluate(n=>{
          for(let j=0;j<n;j++)__take.advance(++window.tick)
        },Math.min(15,left))
        const {png,...data}=await evaluate(photo=>{
          walk.render()
          const r=walk.rooms.active
          return {local:r.toRoom([walk.p.x,walk.p.z]),yaw:walk.chase.yaw-r.yaw,info:walk.info(),
            png:photo?walk.renderer.domElement.toDataURL().split(',')[1]:null}
        },!legacy)
        if(png)writeFileSync(join(out,sky+'-'+i+'.png'),Buffer.from(png,'base64'))
        steps.push(data)
        console.log('concourse',sky,legacy,i,data.local,data.yaw,data.info.blocked,data.info.wet)
        assert(!data.info.blocked&&!data.info.wet)
      }finally{await page.keyboard.up('w')}
    }
    await evaluate(()=>walk.controls.clear())
    runs.push({sky,minute,legacy,start,steps})
    save('walk',runs)
    assert(steps[0].local[1]<-47&&steps[1].local[0]<6.6&&steps[2].local[1]<-51.718)
    for(const [i,step] of steps.entries())for(const [j,v] of step.local.entries())
      assert(Math.abs(v-runs[0].steps[i].local[j])<.01)
  }
  await evaluate(async()=>{await qa.retry();walk.controls.clear()})
}
