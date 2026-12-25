import assert from 'node:assert/strict'
import {writeFileSync} from 'node:fs'
import {resolve} from 'node:path'

export async function tour(page,stage,out,rows){
  const visits=[
    ['S',2100280106,505.5,-601.5,-1.074,-.08,13.85],
    ['B',225058919,419.472,1027.063,-.8892163,-.16,-.721155],
    ['A',2100280111,494.823,-639.704,-2.648,-.1,12.546855],
    ['P',39606026,345.5755,-250.51835,.462,-.08,8.238925],
    ['L',39606058,268.272,-254.157,.5,-.08,7.60812]
  ]
  for(const [label,id,x,z,yaw,pitch,elevation] of visits){
    await page.evaluate(async({id,x,z,yaw,pitch})=>{
      await walk.go(x,z,yaw,pitch)
      walk.chase.distance=2.7
      walk.chase.place(yaw,pitch)
      walk.update(0,true)
      await storefrontQA.visit(id)
      walk.render()
    },{id,x,z,yaw,pitch})
    const shots=['C','W','return']
    if(label==='A')shots.push('left','right','corner')
    if(label==='L')shots.push('closed','open','shut')
    if(label==='S'){
      const results=await page.evaluate(async()=>{
        await storefrontQA.ready()
        const q=storefrontQA
        const transmission=q.contribution()
        const load=()=>new Promise(()=>{})
        const first=q.restart(load)
        await Promise.resolve()
        q.advance(8);q.advance(2)
        await Promise.resolve()
        const timeout=q.advance(8)
        await first.ready
        return {transmission,timeout}
      })
      writeFileSync(resolve(out,stage+'-checks.json'),JSON.stringify(results))
      console.log(stage,results)
      assert(Math.abs(results.transmission.banks.min-.6724)<.01)
      assert.equal(results.timeout.pending,0)
      assert.deepEqual(results.timeout.events,['storefrontFailed'])
      for(const [name,schedule] of Object.entries({cloth:{family:'street',hood:'cloth'},metal:{family:'street',hood:'metal'},
        bare:{family:'street'},supported:{family:'plaza'},swing:{family:'box',depth:3},slide:{family:'box',depth:3,sliding:true,pocket:1}})){
        const {image,weight}=await page.evaluate(s=>storefrontQA.renderFixture(s),schedule)
        console.log('fixture',name,weight)
        writeFileSync(resolve(out,stage+'-fixture-'+name+'.png'),Buffer.from(image.split(',')[1],'base64'))
      }
      shots.push('sheltered','wet','sheltered-frost','frost','dry','cracked','missing','paper','repaired')
    }
    for(const view of shots){
      const row=await page.evaluate(async({label,id,view})=>{
        const c=walk.chase.camera,original=c.clone(),gl=walk.renderer.getContext(),pixel=new Uint8Array(4)
        const pin={closed:0,open:1,shut:0}[view]
        const state=await storefrontQA.visit(id,pin)
        const l=walk.plan.layouts.find(l=>l.b.id===id),e=l.edges[label==='B'?6:0]
        const at=(u,h,v)=>[e.x+Math.cos(e.yaw)*u+Math.sin(e.yaw)*v,l.b.base+h,e.z-Math.sin(e.yaw)*u+Math.cos(e.yaw)*v]
        const aim=(a,b)=>{c.position.set(...at(...a));c.lookAt(...at(...b));c.fov=72}
        if(view==='W'){
          if(label==='S'){c.position.set(498,19,-594);c.lookAt(510,15.65,-601);c.fov=72}
          else aim([0,6,label==='B'?22:12],[0,2,0])
        }
        if(view==='left'||view==='right')aim([view==='left'?-5:5,2,3],[0,3,.5])
        if(view==='corner')aim([6,2,5],[2,2.6,0])
        if(pin!==undefined)aim([1.8,1.46,2.15],[2.63,1.18,0])
        if(['sheltered','wet','sheltered-frost','frost','dry'].includes(view)){
          state.film=storefrontQA.coating(view.includes('frost')?'frost':view==='dry'?'dry':'wetness',view.includes('sheltered')?0:1)
          aim([.6,1.6,3],[1,1.35,0])
        }
        if(['cracked','missing','paper','repaired'].includes(view)){
          state.change=storefrontQA.condition(view==='paper'?'bay2':'bay3',view==='paper'?{paper:true}:{state:view,approved:true,occupied:false})
          aim([.6,1.6,3],[1,1.35,0])
        }
        c.updateProjectionMatrix();c.updateMatrixWorld(true)
        const samples=[]
        const a=new Uint8Array(960*540*4),b=new Uint8Array(a.length)
        for(let i=-2;i<5;i++){
          const start=performance.now()
          walk.render();gl.readPixels(480,270,1,1,gl.RGBA,gl.UNSIGNED_BYTE,pixel)
          if(i>=0)samples.push(performance.now()-start)
          if(i===3||i===4)gl.readPixels(0,0,960,540,gl.RGBA,gl.UNSIGNED_BYTE,i===3?a:b)
        }
        const {x,y,z,blocked,inside,wet,calls,triangles}=walk.info()
        let changed=0,peak=0
        for(let i=0;i<a.length;i++)if(a[i]!==b[i]){changed++;peak=Math.max(peak,Math.abs(a[i]-b[i]))}
        const result={changed,peak,x,y,z,blocked,inside,wet,calls,triangles,state,samples,matrix:c.matrixWorld.toArray(),minute:walk.waterloo.value.minute}
        c.copy(original);c.updateMatrixWorld(true)
        return result
      },{label,id,view})
      rows.push({stage,label,view,...row})
      console.log(stage,label,view,row.y,row.state.room,row.calls,row.triangles,row.state.q,row.state.change?.shapes)
      writeFileSync(resolve(out,'tour.json'),JSON.stringify(rows,null,2))
      await page.screenshot({path:resolve(out,[stage,label,view].join('-')+'.png')})
      if(row.changed)console.warn('unstable',stage,label,view,row.changed,row.peak)
      assert.equal(row.minute,stage==='day'?1023:1380)
      assert(row.state.room&&row.state.banks>0)
      assert(Math.abs(row.y-elevation)<.001&&!row.blocked&&!row.inside&&!row.wet)
      if(row.state.change)assert.equal(row.state.change.shapes,view==='missing'?0:1)
      if(label==='L'&&['closed','open','shut'].includes(view)){
        assert.equal(row.state.scale,1)
        assert.equal(row.state.q,view==='open'?1:0)
      }
    }
    if(label==='S')await page.evaluate(()=>storefrontQA.restore())
  }
  await input(page,stage,out)
}
export async function input(page,stage,out){
  // A separate free-roam trial after the frozen no-input tour. Use the
  // entrance normal for setup only. Subsequent travel and taps are real keys.
  const trial=[]
  const observe=async n=>page.evaluate(n=>{
    const l=walk.plan.layouts.find(l=>l.b.id===39606058)
    const d=walk.arch.live.get(l).panels[0]
    for(let i=0;i<n;i++)walk.update(1/60)
    const {x,y,z,blocked,inside}=walk.info()
    return {x,y,z,blocked,inside,events:storefrontQA.interaction(),grip:storefrontQA.grip(l.b.id),q:d.open,v:(x-d.center[0])*Math.sin(d.yaw)+(z-d.center[1])*Math.cos(d.yaw),
      prompt:document.querySelector('#primary')?.textContent}
  },n)
  const key=async(k,n)=>{
    await page.keyboard.down(k)
    try{trial.push(await observe(n))}finally{await page.keyboard.up(k)}
  }
  await page.evaluate(async()=>{
    const l=walk.plan.layouts.find(l=>l.b.id===39606058)
    const d=l.doors[0],yaw=l.edges[0].yaw
    await walk.go(d.x+Math.sin(yaw)*1.02,d.z+Math.cos(yaw)*1.02,yaw,-.08)
    walk.chase.place(yaw,-.08);walk.update(0,true)
    await storefrontQA.visit(l.b.id)
  })
  trial.push(await observe(2))
  await key('e',3);trial.push(await observe(54))
  await key('w',34);trial.push(await observe(5))
  const approach=await page.evaluate(()=>storefrontQA.aim(39606058))
  await key('e',3);trial.push(await observe(60))
  await key('w',44);trial.push(await observe(5))
  trial.push({aimed:approach??null})
  // A second legal stance towards the latch if the player hit the stop.
  if(trial[trial.length-2].v>0){
    const label=await page.evaluate(async()=>{
      const l=walk.plan.layouts.find(l=>l.b.id===39606058),d=l.doors[0],yaw=l.edges[0].yaw
      const u=-.16,v=.48
      await walk.go(d.x+Math.cos(yaw)*u+Math.sin(yaw)*v,d.z-Math.sin(yaw)*u+Math.cos(yaw)*v,yaw,.095)
      walk.chase.place(yaw,.095)
      for(let i=0;i<5;i++)walk.update(1/60)
      await storefrontQA.visit(l.b.id)
      return storefrontQA.aim(l.b.id)
    })
    trial.push({aimed:label??null})
    await key('e',3);trial.push(await observe(60))
    await key('w',44);trial.push(await observe(5))
  }
  // Test reachable stances relative to the supplied grip. The default
  // chase pitch can miss a waist-height pull from the foot of the door.
  if(trial.at(-1).v>0){
    for(const [u,v] of [[-.16,.4],[-.35,.46],[-.52,.48],[-.22,.55],[0,.48],[-.12,.34],[-.157,.465],[-.157,.515],[-.25,.42],[-.06,.39]]){
      const probe=await page.evaluate(async({u,v})=>{
        const l=walk.plan.layouts.find(l=>l.b.id===39606058),d=l.doors[0],yaw=l.edges[0].yaw
        await walk.go(d.x+Math.cos(yaw)*u+Math.sin(yaw)*v,d.z-Math.sin(yaw)*u+Math.cos(yaw)*v,yaw,.095)
        walk.chase.place(yaw,.095)
        await storefrontQA.visit(l.b.id)
        for(let i=0;i<15;i++)walk.update(1/60)
        return {u,v,aimed:storefrontQA.aim(l.b.id)??null,rejected:storefrontQA.rejections(),grip:storefrontQA.grip(l.b.id)}
      },{u,v})
      trial.push(probe)
      if(probe.aimed==='Pull'||probe.aimed==='Push'){
        await key('e',3);trial.push(await observe(60))
        await key('w',44);trial.push(await observe(5))
        if(trial.at(-1).v<0)break
      }
    }
  }
  console.log('approach',trial.filter(r=>'aimed' in r))
  console.log('free roam',stage,trial.map(r=>[r.q,r.v,r.prompt]))
  writeFileSync(resolve(out,stage+'-input.json'),JSON.stringify(trial,null,2))
}
