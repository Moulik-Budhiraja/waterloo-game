import assert from 'node:assert/strict'
import {mixer} from './checks.mjs'

export async function directions({page,frame,save}){
  const points=[]
  let ms=0
  async function check(name,action,expected){
    const r=await frame(name,ms,action)
    ms+=40
    const entry=r.active[0]
    if(expected==='silent')assert.equal(r.active.length,0)
    else{
      assert(entry)
      const value=expected==='measured'?points.at(-1).index:expected
      assert.equal(entry.sector,value,name)
      const angle=value==='above'?0:value==='below'?180:value*45
      assert.equal(r.lines[0].arrow,value===undefined?undefined:'rotate('+angle+'deg)',name)
      if(value!==undefined)assert(r.aria.includes(entry.direction.text))
      if(typeof value==='string')assert(r.text.includes(value))
    }
    return r
  }
  for(const x of [0,1,1.001,-1,-1.001]){
    await check('screen'+x,async()=>{
      const data=await page.evaluate(x=>{
        const p=captionProbe.project(x,0,Math.abs(x)===1)
        captionProbe.emit('A',x?'update':'start',p)
        return p
      },x)
      const index=Math.round(Math.atan2(data.right,data.forward)*4/Math.PI+8)%8
      points.push({...data,x,index})
      if(Math.abs(x)>1)assert.equal(Math.sign(data.right),Math.sign(x))
    },Math.abs(x)>1?'measured':undefined)
  }
  save('projection',points)
  const force=(right,forward,elevation=0)=>()=>page.evaluate(([right,forward,elevation])=>{
    captionProbe.outside(true)
    captionProbe.emit('A','update',{right,forward,elevation,position:{x:1,y:2,z:3}})
  },[right,forward,elevation])
  await check('east',force(4,0),2)
  await check('west',force(-4,0),6)
  await check('ear',()=>page.evaluate(()=>{
    captionProbe.emit('A','update',{position:walk.sound.service.pose.ear,forward:0})
  }))
  await check('call',()=>page.evaluate(()=>captionProbe.emit('A','update')))
  for(let k=0;k<8;k++)for(const dt of [-.001,0,.001]){
    const degrees=22.5+k*45+dt,angle=degrees*Math.PI/180
    await check('angle'+degrees,force(Math.sin(angle),Math.cos(angle)),(k+Number(dt>=0))%8)
  }
  for(const h of [0,1,-1,2,-2]){
    await check('height'+h,force(1,0,h*Math.PI/4),h>0?'above':h<0?'below':2)
  }
  const turn=yaw=>()=>page.evaluate(yaw=>{
    captionProbe.outside(false)
    const w=walk,c=w.chase.camera,{ear}=w.sound.service.pose
    if(!window.follow)window.follow=c.clone(false)
    c.position.copy(ear);c.rotation.set(0,yaw,0);c.updateMatrixWorld()
    w.sound.pose(w.p,c,true)
    const position={...ear,z:ear.z+4}
    captionProbe.emit('A','update',{position,...w.audioQA.inject(position)})
  },yaw)
  await check('rear',turn(0),4)
  await check('turned',turn(Math.PI))
  await check('back',turn(0),4)
  for(const gain of [1,.5,.25,.000001,0]){
    await check('gain'+gain,()=>page.evaluate(gain=>{
      const position={...walk.sound.service.pose.ear,z:walk.p.z+4}
      captionProbe.emit('A','update',{position,...walk.audioQA.inject(position),gain})
    },gain),gain?4:'silent')
  }
  await page.evaluate(()=>{
    const c=walk.chase.camera
    c.copy(window.follow,false);walk.sound.pose(walk.p,c,true)
    captionProbe.reset()
  })
}

// Travel through the gameplay owner, then use the measured pose at the lift.
export function visit(library){
  return (async()=>{
    const w=walk,c=w.chase.camera,p=w.p,l=w.plan.layouts.find(l=>l.b.ref==='LIB')
    const [x,z]=library?l.origin:[57.8,58.1]
    await w.travel(0,{x,z,yaw:library?0:1.438,pitch:.084})
    if(library){
      const r=w.rooms.load(l);w.rooms.enter(r)
      p.teleport(r.lift.x,r.y,r.lift.z,r.lift.angle);w.chase.place(r.lift.angle,.063)
      await r.ready
    }
    w.waterloo.set({sky:'Clear',minute:720})
    w.update(0,true);c.fov=56;c.updateProjectionMatrix();c.updateMatrixWorld()
    w.sound.pose(p,c,true);w.render()
    await captionProbe.settled()
    const location=library?[-25.07038,6.788,34.02171]:[57.8,5.207,58.1]
    if(location.some((v,i)=>Math.abs(v-[p.x,p.y,p.z][i])>.01))throw Error('Wrong arrival pose')
  })()
}
const phrase=e=>e.runs.map(r=>r.text).join('')
export async function effects({page,frame,save}){
  for(const site of ['Q','L']){
    await page.evaluate(()=>captionProbe.reset())
    const capture=(name,ms,fn)=>frame(site+name,ms,fn)
    if(site==='L')assert.equal((await capture('library',0,()=>page.evaluate(visit,true))).level,2)
    const dog=await capture('dog',0,()=>page.evaluate(()=>{
      const p=captionProbe,{ear,forward}=walk.sound.service.pose
      const scale=4/Math.hypot(forward.x,forward.z)
      const position={x:ear.x-scale*forward.x,y:ear.y,z:ear.z-scale*forward.z}
      p.outside(true)
      p.describe('dog',{channel:'sound',category:'bark',eventId:'yard'})
      p.emit('dog','start',{bus:'effects',textKey:'subtitles-and-captions.sound.bark',right:0,forward:-4,position})
    }))
    assert.equal(phrase(dog.active[0]),'[Dog barking behind you]')
    assert.equal(dog.active[0].sector,4)
    const start=(category,speed)=>()=>page.evaluate(([category,closingSpeed])=>{
      captionProbe.describe(category,{channel:'sound',category,eventId:category,closingSpeed})
      captionProbe.emit(category,'start',{bus:'effects',textKey:'subtitles-and-captions.sound.'+category})
    },[category,speed])
    await capture('siren',40,start('siren',1))
    const three=await capture('break',80,start('glass'))
    assert.deepEqual(three.active.map(phrase),['[Dog barking behind you]','[Siren approaching]','[Glass breaks]'])
    assert.deepEqual(three.lines.slice(0,2).map(l=>l.text),['[Siren approaching]','[Glass breaks]'])
    assert(three.lines[2].text.startsWith('[Dog barking'))
    assert.equal(three.lines[2].arrow,'rotate(180deg)')
    assert(three.aria.includes('behind you'))
    for(const [i,closingSpeed] of [.5,.499,0,-.499,-.5].entries()){
      const speed=await capture('motion'+i,120+40*i,()=>page.evaluate(closingSpeed=>{
        for(let j=0;j<3;j++)captionProbe.update('siren',{closingSpeed})
      },closingSpeed))
      assert.equal(speed.recent.length,3)
      assert.equal(phrase(speed.active[1]),i===0?'[Siren approaching]':i===4?'[Siren receding]':'[Siren]')
    }
    await capture('replace',320,()=>page.evaluate(()=>{
      captionProbe.emit('dog','start',{bus:'effects',textKey:'subtitles-and-captions.sound.bark',sequence:2})
    }))
    const stale=await capture('stale',360,()=>page.evaluate(()=>captionProbe.emit('dog','end')))
    assert.equal(stale.active.length,3)
    assert.equal(stale.active.filter(e=>phrase(e)==='[Dog barking]').length,1)
    assert(!stale.active.some(e=>e.token===dog.active[0].token))
    const ended=await capture('end',400,()=>page.evaluate(()=>{
      for(const key of ['siren','glass','dog'])captionProbe.emit(key,'end',{sequence:key==='dog'?2:1})
    }))
    assert.equal(ended.active.length,0)
    assert(!ended.lines.some(l=>l.arrow||/receding|approaching|behind/.test(l.text)))
    save(site+'-sound-trace',await page.evaluate(()=>captionProbe.trace()))
    await page.evaluate(()=>captionProbe.reset())
    const bell=await capture('bell',0,start('bell'))
    assert.equal(bell.text.trim(),'[Bell]')
    const held=await capture('held',448,()=>page.evaluate(()=>captionProbe.emit('bell','end')))
    assert(!held.active.length&&held.lines[0].recent)
    assert((await capture('last',1199)).lines[0].recent)
    assert(!(await capture('expired',1200)).lines.length)
    for(const [speech,sounds] of [[true,true],[true,false],[false,true],[false,false]]){
      await page.evaluate(()=>captionProbe.reset())
      const state=await capture('switch'+Number(speech)+Number(sounds),0,()=>page.evaluate(prefs=>{
        const p=captionProbe
        p.configure(prefs)
        p.describe('voice',{category:'shout'});p.emit('voice')
        p.describe('bark',{category:'bark'})
        p.emit('bark','start',{bus:'effects',textKey:'subtitles-and-captions.sound.bark'})
      },{speech,sounds}))
      assert.equal(state.recent.length,Number(speech)+Number(sounds))
      assert.equal(state.active.length,state.recent.length)
      assert.equal(state.active.some(e=>e.channel==='speech'),speech)
      assert.deepEqual(state.signals.map(e=>[e.phase,e.category]),[['start','shout'],['start','bark']])
      assert(!state.aria.includes('private-'))
      if(!speech&&!sounds)assert.equal(state.aria,'')
    }
    await page.evaluate(()=>captionProbe.reset())
    for(const [i,key] of ['C','E','C','E'].entries()){
      const row=await capture('note'+i,i*40,()=>page.evaluate(([key,start])=>{
        const p=captionProbe
        if(start)p.describe(key,{category:'elevator',eventId:'one-chime'})
        p.emit(key,start?'start':'end',{bus:'effects',textKey:undefined})
      },[key,i<2]))
      assert.equal(row.recent.length,1)
      assert.equal(row.active.length,Number(i<3))
      assert.equal(row.recent[0].completed,i===3?120:undefined)
    }
    assert.deepEqual(await page.evaluate(()=>captionProbe.trace().filter(e=>['start','end'].includes(e.type)).map(e=>[e.type,e.now])),[['start',0],['end',120]])
    // Leave the same three events stable through a full reading interval.
    // On the narrow Porter strip, the final bearing may need a continuation.
    await page.evaluate(()=>captionProbe.reset())
    const crowded=await capture('crowded',0,()=>page.evaluate(()=>{
      const p=captionProbe
      p.outside(true)
      for(const category of ['bark','siren','glass']){
        p.describe(category,{category,closingSpeed:category==='siren'?1:undefined})
        p.emit(category,'start',{bus:'effects',textKey:undefined,...category==='bark'?{
          position:{x:1,y:2,z:3},forward:-4}:{}})
      }
    }))
    const next=await capture('continuation',1200)
    const fragments=[crowded,next].map(r=>r.lines.find(l=>l.arrow)?.text)
    assert.equal([...new Set(fragments)].join(' '),'[Dog barking behind you]')
  }
  await page.keyboard.press('m')
  const menu=await frame('menu',1240,async()=>{await page.click('#settings-open');await page.click('#settings-tab-accessibility')})
  assert(menu.speech&&menu.sounds)
  await page.keyboard.press('Tab');await page.keyboard.press('Tab')
  const off=await frame('sounds-off',1280,()=>page.keyboard.press('Enter'))
  assert.equal(off.focus,'settings-subtitles-and-captions-sounds')
  assert(off.speech&&!off.sounds)
  const on=await frame('sounds-on',1320,()=>page.click('#settings-subtitles-and-captions-sounds'))
  assert(on.speech&&on.sounds)
  await page.keyboard.press('Escape');await page.keyboard.press('Escape')
}

export async function recovery({page,frame,save}){
  await mixer({page,save})
  // Real oscillator partials and staggered attacks are a separate path from
  // injected cue shapes. Wait for actual end events in the audio clock.
  await page.evaluate(()=>{captionProbe.reset();walk.audioQA.record()})
  await page.click('#audio')
  await page.evaluate(async()=>{
    const {engine,service}=walk.sound
    await engine.ready
    engine.door(true,service.pose.ear)
    engine.transit()
    engine.elevator(true)
  })
  await page.waitForFunction(()=>walk.audioQA.trace().filter(e=>e.phase==='end'&&e.kind?.startsWith('tone-')).length===7)
  const notes=await page.evaluate(()=>({events:walk.audioQA.trace(),state:captionProbe.snapshot()}))
  save('real-notes',notes)
  assert.deepEqual(notes.state.recent.map(phrase).sort(),['[Door moves]','[Elevator chime]','[Transit chime]'])
  assert.equal(notes.state.active.length,0)
  await page.click('#audio')
  await page.evaluate(()=>captionProbe.reset())
  const speak=key=>()=>page.evaluate(key=>captionProbe.emit(key),key)
  async function stale(key,t){
    const row=await frame('old-'+key,t,()=>page.evaluate(key=>{
      for(const phase of ['start','update','end'])captionProbe.emit(key,phase)
    },key))
    assert(!row.active.length&&!row.lines.length)
    assert.equal(row.recent.filter(e=>e.completed!==undefined).length,row.recent.length)
  }
  await frame('before-blur',0,speak('blur'))
  const blurred=await frame('blur',40,()=>page.evaluate(()=>window.dispatchEvent(new Event('blur'))))
  assert(!blurred.active.length&&!blurred.lines.length)
  await frame('focus',80,()=>page.evaluate(()=>window.dispatchEvent(new Event('focus'))))
  await stale('blur',120)
  await frame('before-failure',160,speak('failure'))
  const away=await frame('depart',200,()=>page.evaluate(()=>walk.sound.travel(true)))
  assert(!away.active.length&&!away.lines.length)
  await frame('restore',240,()=>page.evaluate(()=>{
    captionProbe.emit('missed')
    walk.update(0,true)
    walk.sound.travel(false)
  }))
  await stale('failure',280)
  await frame('before-library',320,speak('out'))
  const library=await frame('porter',360,()=>page.evaluate(visit,true))
  assert.equal(library.level,2)
  await stale('out',400)
  await frame('before-quad',440,speak('return'))
  const quad=await frame('quad',480,()=>page.evaluate(visit,false))
  assert.equal(quad.place,'Arts Quad')
  await stale('return',520)
  const loop=await frame('owned',560,()=>page.evaluate(()=>{
    for(let i=0;i<2;i++)captionProbe.emit('return','start',{sequence:2})
  }))
  assert.equal(loop.active.length,1)
  assert.equal(loop.recent.length,5)
  assert.equal(await page.evaluate(()=>captionProbe.trace().filter(e=>e.type==='start').length),5)
  save('travel-trace',await page.evaluate(()=>captionProbe.trace()))
  const report=await page.evaluate(async()=>{
    const old=captionProbe,oldText=textProbe,handle=oldText.preview({subtitle:2})
    old.fault('setup')
    walk.things.stop();walk.things.stop()
    let message
    try{await walk.things.restart()}catch(error){message=String(error)}
    const rolledBack=!window.captionProbe&&!walk.ui&&!walk.sound.captions&&!document.querySelector('#cc-open,#settings-open,#cc-band,.cc-log')
    walk.things.stop();walk.things.stop()
    await walk.things.restart()
    old.emit('return','start',{sequence:3})
    oldText.preview('confirm',handle)
    walk.update(0,true)
    return {message,rolledBack,size:textProbe.snapshot().settings.subtitle,count:document.querySelectorAll('#settings-open').length}
  })
  save('rollback',report)
  assert.match(report.message,/subtitles-and-captions setup.*caption probe setup/)
  assert(report.rolledBack)
  assert.equal(report.size,1)
  assert.equal(report.count,1)
  const empty=await frame('restarted',0)
  assert(!empty.recent.length&&empty.ready&&empty.observers===1)
  const first=await frame('fresh',40,speak('fresh'))
  assert.equal(first.active.length,1)
  assert.equal(await page.evaluate(()=>captionProbe.trace().filter(e=>e.type==='start').length),1)
}
