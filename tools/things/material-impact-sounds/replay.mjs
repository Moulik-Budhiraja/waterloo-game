import assert from 'node:assert/strict'
import {writeFileSync} from 'node:fs'
import {resolve} from 'node:path'

export async function replay(page,mode,out,result){
  const {frames,...data}=await page.evaluate(async mode=>{
    const lab=walk.impactLab,l=walk.bodyLab,audio=walk.sound.service
    const slide=mode==='slide',ball=slide||mode.startsWith('roll')
    const origin=await lab.reset(ball?slide?'S':'R':'empty',138,slide?['plastic','concrete']:['glass','wood'])
    const frames=[],listener=structuredClone(audio.pose)
    if(ball){
      for(let i=0;i<=30;i++){
        if(i)l.advance(1/30,60)
        frames.push(l.record(mode==='rollWide'?'wide':'normal'))
      }
    }else if(mode==='recover'){
      frames.push(l.record())
      for(let i=0;i<60;i++){
        lab.clock(i/120)
        if(i===6)audio.gate(false)
        if(i===18)audio.gate(true)
        if(i===30||i===59)lab.remove()
        else lab.motion(0,i<12?2:4)
      }
    }else{
      frames.push(l.record())
      const long=mode==='continuous',mute=mode==='mute'
      for(let i=0;i<(long?1920:64);i++){
        lab.clock(i/120)
        if(mute&&i===12)audio.gate(false)
        if(mute&&i===24)lab.remove()
        if(mute&&i===36)audio.gate(true)
        if(!mute||i<24)lab.motion(long?0:i<30?.999:i<60?1:0,long||i<60?2:0)
      }
      if(long){lab.clock(16);lab.remove()}
    }
    return {origin,frames,listener,after:audio.pose,trace:lab.trace(),events:l.trace().events,
      states:l.trace().states.map(s=>[s.id,s.position]),levels:audio.levels().buses.effects}
  },mode)
  for(const [i,url] of frames.entries())writeFileSync(resolve(out,mode+i+'.jpg'),Buffer.from(url.split(',')[1],'base64'))
  result.cases[mode]=data
  writeFileSync(resolve(out,'motion.json'),JSON.stringify(result))
  const starts=data.trace.filter(e=>e.phase==='admitted'),ends=data.trace.filter(e=>e.phase==='ended')
  console.log(mode,starts.map(e=>[e.family,e.take,e.time,e.gain,e.q]),ends.map(e=>[e.time,e.reason]))
  assert.deepEqual(data.levels,{user:1,policy:1,duck:1})
  if(mode==='recover'){
    assert.deepEqual(starts.map(e=>e.take),[2,2,3])
    assert.equal(starts[0].key,starts[1].key)
    assert.notEqual(starts[1].key,starts[2].key)
    assert.equal(starts[1].q,1.5)
    return
  }
  assert.deepEqual(starts.map(e=>e.family),mode==='transfer'?['roll','scrape']:[mode==='slide'?'scrape':'roll'])
  assert(starts.every(s=>s.take===2))
  assert.equal(ends.length,starts.length)
  const near=(a,b)=>assert(Math.abs(a-b)<.0001,a+' vs '+b)
  near(starts[0].gain,.2);near(starts[0].q,1)
  if(frames.length===31){
    const rows=data.trace.filter(e=>e.phase==='resolved')
    assert.equal(rows.length,90)
    const correction=data.events.find(e=>e.kind==='impact')
    near(correction.closing,.08175);near(correction.energy,.006683)
    assert.deepEqual(data.listener,data.after)
    for(const [i,r] of rows.entries()){
      near(r.point.x-data.origin[0],-1+2*(i+1)/120)
      near(r.gain,.2);near(r.q,1)
    }
    near(ends[0].time,.75)
    near(rows[0].slip,mode==='slide'?2:.001703125)
    assert.deepEqual(data.states.map(s=>s[0]),['plate'])
    near(data.states[0][1][0],data.origin[0])
    if(mode==='rollNormal'){
      const wide=result.cases.rollWide
      assert.deepEqual(wide.after,data.after)
      assert.deepEqual(wide.trace.map(({audioTime,...r})=>r),data.trace.map(({audioTime,...r})=>r))
    }
  }
  if(mode==='transfer'){
    near(starts[1].time,.25);near(starts[1].gain,.14142);near(ends[0].time,.25)
    near(ends[1].time,61/120)
  }
  if(mode==='mute'){near(ends[0].time,.2);return}
  for(const rate of mode==='continuous'?[48000,44100]:[48000]){
    const samples=await page.evaluate(rate=>walk.impactLab.dry(undefined,rate),rate)
    assert(samples.every(Number.isFinite))
    const last=samples.findLastIndex(x=>x!==0)
    console.log(rate,samples.length,last)
    assert(Math.abs(last-(ends.at(-1).time+.02)*rate)<=2)
    if(mode==='continuous'){
      // The modulated signal has 96 load cycles. Check every 10 ms of audio.
      const bins=[]
      for(let i=0;i<1600;i++){
        let sum=0
        for(let j=i*rate/100;j<(i+1)*rate/100;j++)sum+=samples[j]**2
        bins.push(Math.sqrt(sum/(rate/100)))
      }
      const component=f=>Math.hypot(...[Math.sin,Math.cos].map(fn=>
        bins.reduce((s,x,i)=>s+x*fn(2*Math.PI*i*f/100),0)))
      const peak=Array.from({length:18},(_,i)=>i+1).sort((a,b)=>component(b)-component(a))[0]
      console.log('load Hz, minimum RMS',peak,Math.min(...bins))
      assert.equal(peak,6);assert(Math.min(...bins)>.0001)
    }
    writeFileSync(resolve(out,mode+rate+'.f32'),new Float32Array(samples))
  }
}
