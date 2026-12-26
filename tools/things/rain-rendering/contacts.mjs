import assert from 'node:assert/strict'
import {writeFileSync} from 'node:fs'
import {join} from 'node:path'
import {draw} from '../../../src/things/capture-harness/browser.mjs'

export async function contacts(page,place,c,out,show,task){
  const rows=[]
  const save=()=>writeFileSync(join(out,place+'-contacts.json'),JSON.stringify(rows))
  const step=t=>page.evaluate(t=>walk.rainQA.step(t),t)
  const lake=place==='L'
  const set=async(rate,wind)=>page.evaluate(({rate,wind})=>{
    const qa=walk.rainQA
    qa.setWeather({sky:rate?'Rain':'Clear',precipitation:rate?'rain':'none',rateMmH:rate,wind:[wind,0]})
    walk.update(0,true)
    qa.step(0)
  },{rate,wind})
  if(task==='audit'){
    const report=await page.evaluate(async()=>{
      const q=walk.rainQA
      const scan=await walk.surfaceWeatherQA.scan()
      const forward=q.audit(),back=q.audit(true)
      return {scan,forward,back}
    })
    rows.push(report);save()
    const {scan,forward,back}=report
    console.log('coverage',forward.length,scan.attachments,scan.total,scan.additionalHandles)
    assert.deepEqual(forward.map(r=>r.key),Object.keys(scan.pages).sort())
    assert.deepEqual(forward,back.reverse())
    assert(forward.every(r=>r.D===1)&&!scan.additionalHandles&&!scan.duplicate&&!scan.missed)
    return
  }
  if(place==='B')return
  if(!lake)await set(4,0)
  await page.evaluate(()=>walk.rainQA.reset())
  await step(.2)
  await show('shower',c.cameras.slice(0,2))
  const trials=lake?['lake','far','open']:['hard','stop','cover','crown','pool','rim','ice','hole','deck']
  for(const name of trials){
    const x=lake?(name==='far'?1080:name==='open'?1073.2665190734108:1074.2665190734108):name==='rim'?163.45:163
    const z=lake?(name==='far'?412:403.85558492335474):-372
    const y=lake?-6.267:name==='deck'?6.41:['pool','rim','ice','hole'].includes(name)?6.01:6.002
    const start=await page.evaluate(({x,y,z,name,lake})=>{
      const q=walk.rainQA
      q.reset()
      if(!lake&&y>6.002)q.receiver([163,-372,y,name==='hole'?.1:.5,['ice','deck'].includes(name)?'solid':'liquid',1])
      const args=name==='cover'?[160.98249,6.395088,-378.7517]:name==='crown'?[168.8102278391396,6.381738,-369.2313185949112]:
        [x-(lake?.117:0),y+1.3,z]
      const column=q.column(x,z)
      return {column,state:q.forceSlot(...args),pose:[walk.p.x,walk.p.y,walk.p.z]}
    },{x,y,z,name,lake})
    const contact=await step(.1)
    const row={name,start,contact}
    rows.push(row);save()
    console.log(name,JSON.stringify(start.column),JSON.stringify(contact.contacts),contact.primary.slot)
    if(name==='stop')await set(0,0)
    const liquid=['pool','rim','hole','lake','far','open'].includes(name)
    const peak=row.peak=await step(liquid?.15:.1)
    if(['hard','lake','pool','rim','far','hole'].includes(name))await show(name,c.cameras.slice(0,2))
    if(name==='rim'){
      row.dry=await page.evaluate(()=>{walk.rainQA.step(.01);walk.rainQA.receiver();return walk.rainQA.step(.01)})
      await page.evaluate(()=>walk.rainQA.receiver([163,-372,6.01,.5,'liquid',2]))
    }
    if(lake){
      if(name==='lake'&&peak.queues)row.owners=await page.evaluate(()=>{
        const q=walk.rainQA,step=q.trace().step,frame=q.impacts('primary',step)
        const rings=walk.scene.getObjectByName('Rain rings')
        const claimed=q.shadeRings('water-surface-weather',frame[0].receiver,()=>true)
        q.redraw()
        const bound=rings.visible
        claimed()
        const throws=q.shadeRings('water-surface-weather',frame[0].receiver,()=>{throw Error('fixture')})
        q.redraw()
        const fallback=rings.visible
        throws();q.redraw()
        const readers=['weather-transitions','thunderstorms-and-lightning','vehicle-headlight-lighting','water-surface-weather',
          'puddles-and-pooling','rain-on-glass','runoff-and-drips']
        const samples=readers.map(owner=>{
          const sample=q.sample({...frame[0].point,y:frame[0].point.y+.5})
          return {owner,incident:sample.incident,rate:sample.rateMmH,exposure:sample.exposure,radius:frame[0].radius}
        })
        return {bound,fallback,absent:rings.visible,samples,stale:q.impacts('primary',step-1).length}
      })
      // Save raw pixels from an identical lens draw with only returns hidden.
      const frames=[]
      for(const on of [true,false]){
        await page.evaluate(on=>{
          const w=walk,render=w.render
          w.lens.exposure?.forget('close')
          w.render=()=>{
            w.render=render
            const rings=w.scene.getObjectByName('Rain rings'),visible=rings.visible
            if(!on)rings.visible=false
            try{
              render()
              const gl=w.renderer.getContext(),data=new Uint8Array(960*540*4)
              gl.readPixels(0,0,960,540,gl.RGBA,gl.UNSIGNED_BYTE,data)
              if(on){
                window.rimImage=data
                const g=rings.geometry
                const point=w.chase.camera.position.clone().fromBufferAttribute(g.attributes.centre,0).project(w.chase.camera)
                window.rimProbe={width:gl.drawingBufferWidth,height:gl.drawingBufferHeight,error:gl.getError(),
                  pixel:[480*(1+point.x),270*(1-point.y)],visible:rings.visible,instances:g.instanceCount,
                  centre:Array.from(g.attributes.centre.array.slice(0,4)),axis:Array.from(g.attributes.axis.array.slice(0,4)),
                  range:data.some((v,i)=>i%4!==3&&v>0)}
              }
              else{
                const changes=[]
                for(let i=0;i<data.length;i+=4)if([0,1,2].some(k=>data[i+k]!==rimImage[i+k]))
                  changes.push([i/4%960,539-Math.floor(i/3840)])
                window.rimChanges=changes
              }
            }finally{rings.visible=visible}
          }
        },on)
        frames.push(await page.evaluate(draw,{view:c.cameras[0],tick:0,control:true}))
      }
      row.probe=await page.evaluate(()=>window.rimProbe)
      console.log('rim probe',row.probe)
      row.changes=await page.evaluate(()=>window.rimChanges)
      console.log('water difference',name,frames,row.changes.length,row.changes.slice(0,6))
    }
    if(name==='hole')row.clipped=await step(.05)
    row.end=await step(name==='hole'?.1:liquid?.15:.1)
    row.pose=await page.evaluate(()=>[walk.p.x,walk.p.y,walk.p.z])
    if(name==='stop')await set(4,0)
    save()
    console.log(name,'peak',peak.contacts,'end',row.end.queues)
  }
  for(const row of rows){
    const {name,contact,peak,end}=row
    assert.deepEqual(row.pose,row.start.pose)
    assert.equal(end.queues,0,name)
    if(['cover','crown'].includes(name)){assert.equal(contact.queues,0);continue}
    assert.equal(contact.queues,1,name)
    const hit=contact.contacts[0],accent=peak.contacts[0]
    assert(Math.abs(hit.birth-row.start.state.step-.1)<.001)
    assert.equal(hit.kind,['hard','stop','ice','deck'].includes(name)?'hard':'liquid')
    assert(Math.abs(accent.radius-(hit.kind==='hard'?.045:.096))<.00001)
    if(hit.kind==='hard')assert(Math.abs(accent.height-.04905)<.00001)
    else assert(Math.abs(accent.alpha-.5)<.00001)
    if(row.dry)assert.equal(row.dry.queues,0)
    if(name==='lake'){
      assert(!row.owners.bound&&row.owners.fallback&&row.owners.absent&&!row.owners.stale)
      assert(row.owners.samples.every(s=>s.incident.every(Number.isFinite)&&Number.isFinite(s.radius)))
    }
    // At this avatar pose the near crest can be entirely behind the
    // sleeve. Also check the neighbouring unoccluded patch, one metre west.
    if(lake)assert(row.probe.error===0&&row.probe.range)
  }
  if(lake){
    const visible=rows.filter(r=>r.changes.some(([x,y])=>Math.hypot(x-r.probe.pixel[0],y-r.probe.pixel[1])<10))
    console.log('visible lake crests',visible.map(r=>r.name))
    assert(visible.length,'No changed pixels at any lake crest')
  }
}
