import assert from 'node:assert/strict'

export async function speech({page,frame,save}){
  const first=await frame('first',0,()=>page.evaluate(()=>captionProbe.emit('A')))
  assert.equal(first.lines.map(l=>l.text).join(' '),'Speaker: The bus is here.')
  assert.equal(first.active.length,1)
  assert(first.accessibility.some(([,s])=>s.includes('The bus is here.')))
  const pair=await frame('overlap',40,()=>page.evaluate(()=>{
    captionProbe.describe('B',{addressee:'other'})
    captionProbe.emit('B','start',{textKey:'neighbours.speech.later'})
  }))
  assert.deepEqual(pair.active.map(e=>e.name),['Speaker 1','Speaker 2'])
  assert.equal(pair.lines[0].weight,'700')
  assert.equal(pair.lines.at(-1).weight,'600')
  const known=await frame('disclosed',80,()=>page.evaluate(()=>captionProbe.knowledge('A','Alex')))
  assert.equal(known.active.filter(e=>e.name==='Alex').length,1)
  assert(!known.aria.includes('private-'))
  const revoked=await frame('revoked',120,()=>page.evaluate(()=>captionProbe.knowledge('A')))
  assert(!JSON.stringify(revoked.recent).includes('Alex')&&!revoked.aria.includes('Alex'))
  assert.equal((await frame('one',160,()=>page.evaluate(()=>captionProbe.emit('A','end')))).active.length,1)
  assert.equal((await frame('none',200,()=>page.evaluate(()=>captionProbe.emit('B','end')))).active.length,0)
  const old=await frame('stale',240,()=>page.evaluate(()=>{
    for(const phase of ['start','update','end'])captionProbe.emit('A',phase)
    captionProbe.describe('refusal')
  }))
  assert.equal(old.active.length,0)
  assert.equal(old.recent.length,2)
  assert.equal(await page.evaluate(()=>captionProbe.trace().filter(e=>e.type==='start').length),2)
  const no=await frame('refusal',280,()=>page.evaluate(()=>captionProbe.emit('refusal','start',{textKey:'connections.speech.please-give-me-some-space'})))
  assert.equal(no.recent.length,3)
  assert(no.aria.includes('Please give me some space.'))
  const gone=await frame('interrupted',320,()=>page.evaluate(()=>captionProbe.interrupt('refusal')))
  assert.equal(gone.active.length,0)
  assert(!gone.text?.includes('Please'))
  assert.equal(gone.world.length,0)
  const fallback=await frame('fallback',360,()=>page.evaluate(()=>{
    textProbe.configure({locale:'fr-CA'})
    captionProbe.emit('B','start',{sequence:2,gain:.000001,textKey:'neighbours.speech.later'})
    captionProbe.knowledge('B','Alex',2)
  }))
  assert.equal(fallback.active[0].fallback,'translation')
  assert(fallback.active[0].runs.some(r=>r.lang==='en-CA'&&r.text==='I’m expecting Ivo later.'))
  const zero=await frame('silent',400,()=>page.evaluate(()=>captionProbe.emit('B','update',{sequence:2,gain:0})))
  assert.equal(zero.active.length,0)
  save('speech-events',await page.evaluate(()=>captionProbe.trace()))
  await page.evaluate(()=>captionProbe.reset())
}

export async function lift({page,width,frame}){
  const first=await frame('offer',0,()=>page.evaluate(()=>captionProbe.emit('lift')))
  assert.match(first.offer,/Elevator/)
  const large=await frame('large',40,()=>page.evaluate(()=>textProbe.configure({text:1.5,subtitle:2})))
  const picker=await frame('down',80,()=>page.keyboard.down('e'))
  const repeat=await frame('repeat',120,()=>page.keyboard.down('e'))
  const up=await frame('up',160,()=>page.keyboard.up('e'))
  const back=await frame('back',200,()=>page.keyboard.press('Escape'))
  assert.deepEqual([large,picker,repeat,up,back].map(r=>r.ui.owner),['play','lift','lift','lift','play'])
  assert.match(back.offer,/Elevator/)
  for(const row of [large,picker,repeat,up,back]){
    assert.equal(row.level,2)
    assert.equal(row.recent.length,1)
    assert.equal(row.active.length,1)
    assert(row.text?.trim())
    assert(row.accessibility.some(([,s])=>s.includes('The bus is here.')))
    for(const line of row.lines){
      assert.equal(line.size,width===960?'32px':'28px')
      assert.equal(line.line,width===960?'44px':'38px')
    }
  }
  const words=[back]
  for(let i=1;i<back.pages;i++)words.push(await frame('page'+i,200+1200*i))
  assert.equal(words.flatMap(r=>r.lines.map(l=>l.text)).join(' '),'Speaker: The bus is here.')
  const t=200+1200*back.pages
  // The frozen world needs a new offer after the focus change, as on a live tick.
  await page.evaluate(()=>walk.update(0,true))
  await frame('reopen',t,()=>page.keyboard.press('e'))
  const end=await frame('end',t+40,()=>page.evaluate(()=>captionProbe.emit('lift','end')))
  assert.equal(end.ui.owner,'lift')
  assert.equal(end.active.length,0)
  assert.equal((await frame('return',t+80,()=>page.keyboard.press('Escape'))).active.length,0)
  const original='The bus is here. We can take the next one if you need more time to get down the stairs.'
  const long=await frame('long',t+120,()=>page.evaluate(original=>{
    captionProbe.describe('long',{original})
    captionProbe.emit('long')
  },original))
  assert(long.pages>1)
  const turn=[long]
  for(let i=1;i<long.pages;i++)turn.push(await frame('turn'+i,t+120+1200*i))
  assert.equal(turn.flatMap(r=>r.lines.map(l=>l.text)).join(' '),'Speaker: '+original)
  const finish=t+120+1200*long.pages
  await frame('revoked',finish,()=>page.evaluate(()=>{
    captionProbe.interrupt('long')
    captionProbe.fault('revoke')
  }))
  const missing=await frame('ineligible',finish+40,()=>page.keyboard.press('e'))
  assert.equal(missing.ui.owner,'play')
  assert.equal(missing.level,2)
  assert.equal(await page.evaluate(()=>walk.ui.trace().filter(e=>e.type==='open'&&e.snapshot.owner==='lift').length),2)
}

export async function switches({page,frame,load,save}){
  const press=k=>page.keyboard.press(k)
  const map=await frame('map',0,()=>press('m'))
  assert.equal(map.focus,'resume')
  const cc=map.shortcut
  assert.equal(cc.width,44);assert.equal(cc.height,44)
  for(const key of ['resume','place','chart','travel','credit']){
    const r=map.ui.occupied[key]
    assert(cc.right+7.9<=r.x||r.x+r.width+7.9<=cc.left||cc.bottom+7.9<=r.y||r.y+r.height+7.9<=cc.top,key)
  }
  const speech='settings-subtitles-and-captions-speech'
  const open=async()=>{await page.click('#settings-open');await page.click('#settings-tab-accessibility')}
  await frame('settings',40,open)
  assert.equal((await frame('focus',80,()=>press('Tab'))).focus,speech)
  const b=await page.locator('#'+speech).boundingBox()
  const start=async()=>{await page.mouse.move(b.x+12,b.y+15);await page.mouse.down()}
  await frame('hold',120,start)
  const miss=await frame('miss',200,async()=>{await page.mouse.move(2,2);await page.mouse.up()})
  assert(miss.speech)
  await frame('cancel-hold',240,start)
  const cancel=await frame('cancel',320,async()=>{
    await page.dispatchEvent('#'+speech,'pointercancel',{pointerId:1,pointerType:'mouse'})
    await page.mouse.up()
  })
  assert(cancel.speech)
  await frame('commit-hold',360,start)
  const off=await frame('off',440,()=>page.mouse.up())
  assert(!off.speech&&!off.pin&&!off.world.length)
  assert.deepEqual(map.position,off.position)
  assert.equal((await frame('closed',480,()=>press('Escape'))).focus,'settings-open')
  await frame('play',520,()=>press('Escape'))
  const muted=await frame('disabled',560,()=>page.evaluate(()=>{
    captionProbe.emit('off');captionProbe.emit('off','end')
  }))
  assert(!muted.lines.length&&!muted.recent.length)
  await frame('map-again',600,()=>press('m'))
  await frame('settings-again',640,open)
  await press('Tab')
  assert((await frame('on',680,()=>press('Enter'))).speech)
  await page.click('#settings-back')
  await press('Escape')
  const enabled=await frame('enabled',720,()=>page.evaluate(()=>captionProbe.emit('next')))
  assert.equal(enabled.recent.length,1)
  assert.equal(enabled.active.length,1)
  const denied=await page.evaluate(()=>{
    const key='waterloo.thing.1.subtitles-and-captions'
    const committed=localStorage.getItem(key)
    const set=Storage.prototype.setItem
    Storage.prototype.setItem=function(k,v){if(k===key)throw Error('storage denied');return set.call(this,k,v)}
    captionProbe.configure({speech:false})
    walk.things.flush()
    return {...captionProbe.snapshot(),committed}
  })
  assert(!denied.speech&&denied.storage===denied.committed)
  save('denied',denied)
  await load()
  assert((await frame('restored',0)).speech)
  await press('m');await open();await page.click('#'+speech)
  const saved=await frame('saved',40,()=>page.evaluate(()=>walk.things.flush()))
  assert.deepEqual(JSON.parse(saved.storage),{version:1,data:{speech:false,sounds:true}})
  await load()
  const cold=await frame('cold',0,()=>page.evaluate(()=>captionProbe.emit('cold')))
  assert(!cold.speech&&!cold.recent.length&&cold.ui.owner==='play')
  await press('m');await open();await page.click('#settings-reset')
  await press('Escape');await press('Escape')
  await page.evaluate(()=>{
    captionProbe.reset()
    for(let i=0;i<65;i++){
      captionProbe.clock(i*40)
      captionProbe.emit(String(i))
      captionProbe.emit(String(i),'end')
    }
  })
  const history=await frame('eviction',2560)
  assert.equal(history.recent.length,64)
  assert.equal(history.recent[0].onset,2560)
  assert.equal(history.recent.at(-1).onset,40)
  await press('m');await open();await page.click('#settings-subtitles-and-captions-recent')
  await frame('review',2600)
  const count=await page.locator('#cc-transcript').evaluate(n=>{
    for(const child of n.children){
      child.scrollIntoView({block:'nearest'})
      const r=child.getBoundingClientRect(),b=n.getBoundingClientRect()
      if(r.bottom<b.top||r.top>b.bottom)throw Error('Unreachable caption')
    }
    return n.children.length
  })
  assert.equal(count,64)
  await frame('oldest',2640)
  save('burst',await page.evaluate(()=>captionProbe.trace().map(e=>[e.now,e.type,e.entry?.token,e.snapshot.active.length])))
  // The transcript is a page of its own section now, one Escape deeper.
  await press('Escape')
  await press('Escape')
  await press('Escape')
  // A second live panel with no world tick and an unrelated written conversation.
  await page.evaluate(()=>{
    captionProbe.reset()
    textProbe.configure({subtitle:2})
    captionProbe.describe('call',{role:'phone'})
    captionProbe.emit('call')
  })
  const phone=await frame('call',0,()=>press('p'))
  assert.equal(phone.ui.owner,'phone')
  assert.equal(phone.active[0].name,'Phone')
  assert(phone.lines.length)
  await press('Escape')
  const conversation=await frame('conversation',40,()=>page.evaluate(()=>{
    walk.city.show(document.querySelector('h1').textContent,'Meet me here.',[['Close',()=>walk.city.close()]])
  }))
  assert.equal(conversation.recent.length,1)
  assert(!conversation.aria.includes('Meet me here.'))
  assert(conversation.lines.length)
  await press('Escape')
  await page.evaluate(()=>captionProbe.reset())
}

export async function mixer({page,save}){
  await page.evaluate(()=>{captionProbe.reset();walk.audioQA.record()})
  await page.click('#audio')
  await page.evaluate(()=>walk.sound.engine.ready)
  const heard=await page.evaluate(()=>{
    const {engine,service}=walk.sound
    engine.ring(service.pose.ear)
    const asset=engine.ctx.createBuffer(1,engine.ctx.sampleRate,engine.ctx.sampleRate)
    window.voice=service.register('probe','real',{bus:'speech',asset,language:'en-CA',
      textKey:'subtitles-and-captions.speech.arrival',point:service.pose.ear})
    if(!voice.start({loop:true}))throw Error('Mixer refused the buffer')
    const active=service.activeCues().find(c=>c.owner==='probe')
    if(!active||active.phase!=='start')throw Error('Missing current speech')
    active.position.x+=100
    if(service.activeCues().find(c=>c.owner==='probe').position.x!==service.pose.ear.x)throw Error('Aliased mixer snapshot')
    return captionProbe.snapshot()
  })
  assert.equal(heard.active.length,2)
  assert.deepEqual(heard.recent.map(e=>e.runs.map(r=>r.text).join('')).sort(),['Speaker: The bus is here.','[Bicycle bell]'])
  await page.waitForFunction(()=>walk.audioQA.trace().some(e=>e.kind==='bell'&&e.phase==='end'))
  await page.keyboard.press('m')
  await page.waitForFunction(()=>walk.ui.read().owner==='map'&&!walk.sound.engine.active)
  const paused=await page.evaluate(()=>captionProbe.snapshot())
  assert(!paused.active.length&&!paused.lines.length)
  await page.keyboard.press('Escape')
  await page.waitForFunction(()=>walk.audioQA.trace().filter(e=>e.owner==='probe'&&e.phase==='start').length===2)
  const live=await page.evaluate(()=>{
    const resumed=captionProbe.snapshot()
    voice.dispose()
    return {events:walk.audioQA.trace().filter(e=>e.owner==='probe'||e.kind==='bell'),resumed,final:captionProbe.snapshot()}
  })
  save('mixer',{heard,paused,...live})
  assert.equal(live.resumed.active.length,1)
  assert.equal(live.final.active.length,0)
  assert.equal(live.final.recent.length,3)
  assert.deepEqual(live.events.filter(e=>e.kind==='bell').map(e=>e.phase),['start','end'])
  const events=live.events.filter(e=>e.owner==='probe')
  assert.deepEqual(events.map(e=>e.phase),['start','end','start','end'])
  assert(events[2].sequence>events[0].sequence)
  await page.click('#audio')
}
