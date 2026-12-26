import assert from 'node:assert/strict'
import {near,verify} from './reference.mjs'

// Time the same camera and snapshot, including a synchronous pixel read,
// with and without the binding. The capture harness freezes performance.now.
export async function budget(page,draw,views){
  const pairs={}
  await page.evaluate(()=>{
    const {renderer,render,sun,dome}=walk,gl=renderer.getContext(),pixel=new Uint8Array(4)
    const current=walk.ephemerisQA.effective(walk.p)
    const screen=walk.lens.screen,shadow=sun.shadow.map
    const requests=performance.getEntriesByType('resource').length
    const allocations={createTexture:0,createFramebuffer:0}
    const restore=[]
    for(const key of Object.keys(allocations)){
      const method=gl[key]
      gl[key]=function(...args){allocations[key]++;return method.apply(this,args)}
      restore.push(()=>{delete gl[key]})
    }
    window.measure={samples:[],render,sun,dome,restore}
    walk.render=()=>{
      // Alternate AB and BA to pair adjacent frames under variable load.
      const n=measure.samples.length%4,active=n===1||n===2
      const start=realNow()
      walk.atmosphere.set(current,walk.p.elapsed,active?walk.p:undefined)
      const setup=realNow()-start
      render()
      gl.readPixels(480,270,1,1,gl.RGBA,gl.UNSIGNED_BYTE,pixel)
      const ms=realNow()-start
      if(measure.sun!==walk.sun||measure.dome!==walk.dome||screen!==walk.lens.screen||
        shadow!==walk.sun.shadow.map||gl.getError())throw Error('Changed lights or GL error')
      measure.samples.push({active,ms,setup,textures:renderer.info.memory.textures,...allocations,
        requests:performance.getEntriesByType('resource').length-requests})
    }
  })
  try{
    for(const view of views){
      const pair=pairs[view.id]={}
      await page.evaluate(()=>{measure.samples.length=0})
      const metrics=[]
      for(let i=0;i<50;i++)metrics.push(await page.evaluate(draw,{view,tick:0,control:true}))
      const samples=await page.evaluate(()=>measure.samples)
      assert.equal(samples.length,50)
      for(const active of [false,true]){
        const group=samples.map((v,i)=>({...metrics[i],...v})).filter(v=>v.active===active).slice(5)
        assert.equal(group.length,20)
        const sorted=key=>group.map(v=>v[key]).sort((a,b)=>a-b)
        const ms=sorted('ms'),setup=sorted('setup')
        const {calls,triangles,draws,textures,createTexture,createFramebuffer,requests}=group[0]
        assert.deepEqual([draws,createTexture,createFramebuffer,requests],[1,0,0,0])
        for(const r of group)assert.deepEqual([r.createTexture,r.createFramebuffer,r.requests],[0,0,0])
        for(const r of group)assert.deepEqual([r.calls,r.triangles,r.draws,r.textures],[calls,triangles,draws,textures])
        pair[active?'bound':'legacy']={calls,triangles,draws,textures,createTexture,createFramebuffer,requests,ms,setup,median:ms[9],p95:ms[18]}
      }
      for(const key of ['calls','triangles','draws','textures'])assert.equal(pair.bound[key],pair.legacy[key],view.id+' '+key)
      console.log(view.id,pair.bound.calls,pair.bound.triangles,'median/p95 ms added',
        pair.bound.median-pair.legacy.median,pair.bound.p95-pair.legacy.p95,'bound setup median',pair.bound.setup[9])
    }
  }finally{
    await page.evaluate(()=>{walk.render=measure.render;measure.restore.forEach(fn=>fn());delete window.measure;walk.update(0,true)})
  }
  return pairs
}

// Exercise an ordinary time preview, cancellation and an interrupted wait
// through the real clock bridge, including the immediate draw after each.
export async function recovery(page,id){
  const read=()=>page.evaluate(id=>{
    walk.render()
    const {sample,actual}=capture.observe(0).observations[id]
    return {committed:walk.clockQA.live().now().instant,projected:walk.waterloo.projection(),sample,actual}
  },id).then(row=>{verify(row,row.sample);return row})
  await page.evaluate(()=>{walk.clockQA.live();walk.clockQA.unpin();walk.update(0,true)})
  const start=await read()
  await page.keyboard.press('m')
  await page.locator('#conditions').click({timeout:5000})
  await page.locator('#dusk').click({timeout:5000})
  const dusk=await read()
  assert.equal(start.committed,dusk.committed)
  assert.notEqual(start.projected,dusk.projected)
  assert.equal(dusk.sample.instant,dusk.projected)
  assert.equal(dusk.actual.power,0)
  await page.locator('#autoClock').click({timeout:5000})
  await page.locator('#resume').click({timeout:5000})
  const restored=await read()
  assert.deepEqual(restored.actual,start.actual)
  assert.equal(restored.sample.instant,start.sample.instant)
  const wait=await page.evaluate(id=>{
    const clock=walk.clockQA.live(),start=clock.now().instant
    const untilMs=start+120000
    const off=clock.registerSchedule('lighting-test','stop',{once:[{id:'break',instant:start+60000,kind:'interrupt'}]})
    try{
      return ['1','2'].map(n=>{
        const {status,reached}=clock.skip({owner:'lighting-test',reason:'wait',id:n,untilMs})
        walk.render()
        const {sample,actual}=capture.observe(0).observations[id]
        return {status,reached,sample,actual}
      })
    }finally{off()}
  },id)
  assert.deepEqual(wait.map(r=>r.status),['interrupted','complete'])
  for(const [i,r] of wait.entries()){
    assert.equal(r.reached,restored.committed+60000*(i+1))
    assert.equal(r.sample.instant,r.reached)
    near(r.sample.activeDirection,r.actual.axis)
  }
  const old=wait[1].sample
  await page.keyboard.down('w')
  try{await page.evaluate(()=>{for(let n=1;n<=15;n++)__take.advance(n)})}
  finally{await page.keyboard.up('w')}
  const moved=await read()
  const distance=Math.hypot(old.point.x-moved.sample.point.x,old.point.z-moved.sample.point.z)
  assert(distance>.1&&moved.sample.instant>old.instant)
  assert.notDeepEqual(moved.actual.axis,wait[1].actual.axis)
  console.log('Preview, Live, interruption and retry. Walked',distance,'m')
  return {start,dusk,restored,wait,moved,distance}
}

// The synced sky now sends the aerial scene through the lens. Read the
// presentation callback rather than expecting a direct backbuffer draw.
export async function trip(page,id){
  await page.emulateMedia({reducedMotion:'no-preference'})
  try{
    const result=await page.evaluate(async id=>{
      const {renderer,skyQA,chase}=walk,frames=[]
      const timers=[window.setTimeout,window.clearTimeout]
      const previous=skyQA.record.flight
      let png
      try{
        ;[window.setTimeout,window.clearTimeout]=window.realTimers
        skyQA.record.flight=()=>{
          const p=chase.camera.position
          const local=walk.environmentQA.at(p)
          const axis=walk.sun.position.clone().sub(walk.sun.target.position).normalize().toArray()
          frames.push({eye:p.toArray(),axis,moon:local.moonDirection,instant:local.instant})
          if(p.y>414&&!png)png=renderer.domElement.toDataURL().split(',')[1]
        }
        await walk.travel(0,{x:46.24,z:44.16,yaw:.644,pitch:.19,label:'Quad'})
      }finally{
        skyQA.record.flight=previous
        ;[window.setTimeout,window.clearTimeout]=timers
      }
      await __take.drain()
      walk.update(0,true);walk.render()
      const {x,y,z,blocked}=walk.info()
      return {frames,png,x,y,z,blocked,landing:capture.observe(0).observations[id]}
    },id)
    assert(result.png&&result.frames.length)
    near([result.x,result.y,result.z],[46.24,5.4864,44.16],.01)
    assert(!result.blocked)
    for(const f of result.frames){
      near(f.axis,f.moon)
      assert.equal(f.instant,result.landing.sample.instant)
    }
    near(result.landing.actual.axis,result.landing.sample.moonDirection)
    console.log('Flight presentations',result.frames.length,'peak',Math.max(...result.frames.map(f=>f.eye[1])))
    return result
  }finally{await page.emulateMedia({reducedMotion:'reduce'})}
}

// Compare two consecutive, pre-HUD draws at the same abrupt clock snap.
// Read inside the render call: Chrome may clear the canvas between tasks.
export function watchSnap(){
  const {renderer,render}=walk,gl=renderer.getContext()
  const w=gl.drawingBufferWidth,h=gl.drawingBufferHeight
  let previous
  walk.render=()=>{
    render()
    const data=new Uint8Array(w*h*4)
    gl.readPixels(0,0,w,h,gl.RGBA,gl.UNSIGNED_BYTE,data)
    if(!previous){previous=data;return}
    walk.render=render
    let pixels=0,max=0,left=w,right=0,top=h,bottom=0
    for(let i=0;i<data.length;i+=4){
      const d=Math.max(...[0,1,2].map(j=>Math.abs(previous[i+j]-data[i+j])))
      if(d<=1)continue
      const x=i/4%w,y=h-1-Math.floor(i/4/w)
      left=Math.min(left,x);right=Math.max(right,x)
      top=Math.min(top,y);bottom=Math.max(bottom,y)
      max=Math.max(max,d);pixels++
    }
    window.lightingSnap={pixels,max,box:pixels?[left,top,right,bottom]:null}
  }
}
