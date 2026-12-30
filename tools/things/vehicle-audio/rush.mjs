import assert from 'node:assert/strict'
import {writeFileSync} from 'node:fs'
import {resolve} from 'node:path'
import {execFileSync} from 'node:child_process'
const close=(a,b)=>assert(Math.abs(a-b)<.0001,a+' vs '+b)
export async function verify(page,n,out){
  const save=(name,item)=>writeFileSync(resolve(out,name+'.json'),JSON.stringify(item,null,2))
  if(n===9){
    const counts=execFileSync(process.execPath,['tools/world/findings/spec-vehicle-audio/count.mjs'],{encoding:'utf8'})
    const expected=JSON.parse(counts.trim().split('\n').at(-1))
    const {inventory,ports}=await page.evaluate(()=>({inventory:walk.vehicleAudioLab.inventory(),ports:walk.vehicleAudioLab.providers()}))
    save('inventory',{inventory,ports,expected});console.log('Inventory',inventory.sources,inventory.profiles,inventory.missing.length,ports)
    assert.deepEqual(inventory.missing,[])
    assert.equal(inventory.sources.parked,6663)
    for(const [name,r] of Object.entries(expected))assert.equal(inventory.profiles[name==='EV'?name:name.toLowerCase()],r.total)
    assert(ports.braking&&!ports.cleared&&ports.pump.duty===36&&ports.pump.sockets.pump.x===3&&!ports.dry)
    close(ports.cabin,.09);close(ports.full,.18)
    assert.deepEqual([ports.crew,ports.stock,ports.regular,ports.one,ports.none],[1,0,1,['motor'],0])
    return
  }
  const view=async name=>page.evaluate(name=>{
    const frame=walk.vehicleLab.record(name),{calls,triangles}=walk.info()
    return {frame,calls,triangles}
  },name)
  await view('wide')
  const render=async(mode,label=mode)=>{
    const {trace,starts,pcm}=await page.evaluate(mode=>walk.vehicleAudioLab.pool(mode),mode)
    const channels=pcm.map(s=>Float32Array.from(new Float32Array(Uint8Array.from(Buffer.from(s,'base64')).buffer)))
    const data=new Float32Array(channels[0].length*2)
    let peak=0,sum=0
    for(const [i,row] of channels.entries())for(const [j,x] of row.entries()){
      data[j*2+i]=x;peak=Math.max(peak,Math.abs(x));if(i)sum+=x*x
    }
    const rms=Math.sqrt(sum/channels[1].length)
    writeFileSync(resolve(out,label+'.f32'),Buffer.from(data.buffer))
    save(label,{trace,starts,peak,rms})
    console.log(label,trace.map(t=>t.active.length).slice(-8),peak,rms)
    assert(peak<=1&&rms>0)
    if(mode==='pool')assert.equal(channels[1].length,96000)
    return {trace,starts}
  }
  const {trace:t,starts}=await render('pool')
  for(const [j,count,horn] of [[0,47,false],[2,31,false],[4,30,true],[6,31,false]]){
    const motors=t[j].active.filter(a=>a[2]==='motor').map(a=>a[0]).sort()
    assert.deepEqual(motors,[...Array.from({length:count},(_,i)=>String(i).padStart(2,'0')),'63'])
    assert.equal(t[j].active.some(a=>a[2]==='horn'),horn)
    assert.equal(t[j].virtual,63-count)
  }
  assert.equal(new Set(t[0].phases).size,64)
  close(t[6].phases[30],(t[0].phases[30]+152.5)%2)
  assert.equal(starts.filter(k=>JSON.parse(k)[2]==='horn').length,1)
  let previous
  for(const name of ['normal','wide']){
    await view(name)
    const solo=await render('solo',name+'-solo'),queue=await render('queue',name+'-queue')
    assert.equal(solo.trace[0].active.length,1)
    assert.equal(queue.trace[0].active.filter(a=>a[2]==='motor').length,8)
    assert.equal(queue.trace.at(-1).active.filter(a=>a[2]==='motor').length,7)
    for(const [i,row] of queue.trace.entries())close(row.phases[0],solo.trace[i].phases[0])
    const pass=await render('pass',name+'-pass')
    assert.deepEqual(pass.trace.map(r=>r.cues[0].pan),[1,0,-1])
    assert(pass.trace[0].hz>100&&pass.trace[2].hz<100)
    if(previous)assert.deepEqual(pass,previous)
    previous=pass
  }
  const path=await render('path')
  path.trace.forEach((r,i)=>close(r.cues[0].gain/.045,.5/2**i))
  const pair=await page.evaluate(()=>{
    const w=walk,gl=w.renderer.getContext(),adapter=w.sound.roadAdapter
    const frame=()=>{
      w.vehicleLab.record('wide')
      const {calls,triangles}=w.info(),rgb=new Uint8Array(gl.drawingBufferWidth*gl.drawingBufferHeight*4)
      gl.readPixels(0,0,gl.drawingBufferWidth,gl.drawingBufferHeight,gl.RGBA,gl.UNSIGNED_BYTE,rgb)
      return {calls,triangles,rgb}
    }
    if(!adapter)throw Error('Missing road adapter')
    frame()
    try{
      w.sound.roadAdapter=undefined
      const before=frame()
      w.sound.roadAdapter=adapter
      const after=frame()
      let max=0,lit=0
      for(let i=0;i<after.rgb.length;i++)if(i%4!==3){
        max=Math.max(max,Math.abs(after.rgb[i]-before.rgb[i]))
        if(after.rgb[i])lit++
      }
      return {max,lit,pixels:after.rgb.length/4,calls:[before.calls,after.calls],triangles:[before.triangles,after.triangles]}
    }finally{w.sound.roadAdapter=adapter}
  })
  const perf=await page.evaluate(()=>{
    const field=[],w=walk
    let sum=0
    for(let b=0;b<6;b++){
      const start=wallNow()
      for(let i=0;i<10000;i++)sum+=w.sound.field.sample(w.p.x,w.p.z,w.chase.yaw,false).road
      field.push(wallNow()-start)
    }
    return {field,sum,...w.vehicleAudioLab.performance(wallNow)}
  })
  const median=v=>v.slice(1).sort((a,b)=>a-b)[2]
  console.log('Budget',perf.field,perf.times,pair)
  save('budget',{...perf,pair})
  assert(pair.max<=1&&pair.lit&&pair.pixels===576000&&pair.calls[0]===pair.calls[1]&&pair.triangles[0]===pair.triangles[1])
  assert(median(perf.field)<10&&median(perf.times)<1000&&perf.stats.active.length===48)
}
