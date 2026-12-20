import assert from 'node:assert/strict'
const near=(a,b)=>assert(Math.abs(a-b)<.0001,JSON.stringify({actual:a,expected:b}))

function signals({taps},reverse){
  const {radio,hall,overheard,rain,bell,A}=taps
  const expected=reverse?[1,.625,.25,.25,.25,.625,.4375,.25,.25,.625,1]:[1,.625,.25,.25,.25,.625,1,1,1,1,1]
  for(const [i,v] of expected.entries()){
    near(radio[i],v*.1)
    const crowd=(1-(1-v)*2/3)*.1
    near(hall[i],crowd)
    near(overheard[i],reverse&&i>=8?0:crowd)
    near(bell[i],.1);near(rain[i],.1)
  }
  near(A[0],.1)
}

async function shotPair(page,snap,name,where){
  await page.evaluate(()=>walk.render())
  await snap(name)
  await page.evaluate(where=>{window.undo=walk.mixQA.pair(where);walk.render()},where)
  try{await snap(name+'-wide')}finally{await page.evaluate(()=>{undo();walk.render()})}
}

import {readFileSync,existsSync} from 'node:fs'
import {factsOf,resolve} from '../../../src/things/audio-mix-and-priorities/index.ts'

export function registry(expected){
  const base='public/assets/things/landmark-register/'
  const json=file=>JSON.parse(readFileSync(base+file,'utf8'))
  const {revision}=json('placements/sites/manifest.json')
  const {records}=json(revision+'.json')
  let vectors=0
  const counts=['Waterloo','Kitchener'].map(city=>{
    let doors=0
    for(const site of records.filter(s=>s.city===city))for(const part of site.parts)for(const door of part.entrances){
      assert(door.point)
      for(const mask of [0,1]){
        assert.deepEqual(Object.values(resolve(factsOf(mask))),[1,1,1,1,1,1,mask?.5:1])
        vectors++
      }
      doors++
    }
    return doors
  })
  assert.deepEqual(counts,expected)
  return {revision,counts,vectors,additions:[counts[0]-1886,counts[1]-2867]}
}

export async function milestone({page,report,pose,O,P,enable,snap}){
  const read=(name,...args)=>page.evaluate(([key,args])=>walk.mixQA[key](...args),[name,args])
  await pose(O);await enable()
  report.installed=report.consumers.filter(id=>existsSync('src/things/'+id+'/thing.ts'))
  assert.equal(report.consumers.length,6)
  const start=await page.evaluate(()=>{
    const a=walk.sound.service,c=walk.sound.engine.ctx
    const probe=c.createBuffer(2,c.sampleRate,c.sampleRate);probe.getChannelData(1).fill(.1)
    const routes=[['radio','radio',{}],['hall','ambience',{crowd:true}],['overheard','speech',{address:'other',crowd:true}],
      ['rain','ambience',{}],['bell','effects',{}],['addressed','speech',{address:'player'}]]
    const handles=routes.map(([key,bus,mix])=>a.register('mix-probes',key,{bus,mix,asset:probe,send:0,
      textKey:bus==='speech'?'subtitles-and-captions.speech.arrival':undefined,language:'en-CA'}))
    a.batchLevels(()=>handles.forEach(h=>h.start({loop:true})))
    window.dropProbes=()=>a.batchLevels(()=>handles.forEach(h=>h.dispose()))
    return a.activeCues().filter(q=>q.owner==='mix-probes').map(q=>[q.key,q.gain])
  })
  report.liveProbes=Object.fromEntries(start)
  assert.deepEqual(report.liveProbes,{radio:.25,hall:.5,overheard:.5,rain:1,bell:1,addressed:1})
  await shotPair(page,snap,'speech','O')
  await page.evaluate(()=>dropProbes())
  await page.waitForFunction(()=>walk.mixQA.levels().factors.buses.radio.duck===1,null,{timeout:2000})
  report.envelopes=[]
  for(const reverse of [false,true]){
    const data=await read('speech',reverse)
    signals(data,reverse);report.envelopes.push(data)
  }
  report.exclusions=await read('exclusions')
  console.log('Passed selective levels, hold and reversal')
  await pose(P)
  await shotPair(page,snap,'desk','P')
  const straight=await read('phrases'),seek=await read('phrases',true)
  report.speechClock={straight,seek}
  assert.deepEqual(straight.samples.map(s=>s.occurrence),[0,1,1,0,0])
  assert.deepEqual(straight.samples.map(s=>s.duck),[1,.25,.25,.25,1])
  assert.deepEqual(seek.samples.map(s=>s.occurrence),[0,1,0,0,2])
  assert.deepEqual(seek.samples.map(s=>s.duck),[1,.25,.25,1,.25])
  assert.equal(seek.commits,1);assert.notEqual(...seek.sequences);near(seek.offsets[1],.2)
  console.log('Passed phrase clock, steal and phone handover')
  report.pool=await read('pressure',false)
  assert.deepEqual(await read('pressure',true),report.pool)
  report.paths=await read('paths')
  report.steals=await read('steals')
  report.livePressure=await livePressure(page)
  console.log('Passed allocation',report.livePressure)
  report.travel=[]
  for(const mode of ['commit','rollback','revoked','decoder','restart'])report.travel.push(await read('travel',mode))
  await pose(O)
  await page.evaluate(()=>{
    const a=walk.sound.service,c=walk.sound.engine.ctx
    const h=a.register('departure','late',{asset:c.createBuffer(1,c.sampleRate,c.sampleRate),priority:40})
    walk.audioQA.record();h.start({delay:.5})
    walk.sound.travel(true)
    h.dispose()
  })
  await pose(P)
  assert(await page.evaluate(()=>!walk.audioQA.trace().some(e=>e.owner==='departure')))
  report.hooks=await read('consumers')
  const {rows}=report.hooks
  assert.deepEqual(rows.map(r=>r.mask),[0,8,2,0,2,0])
  assert.deepEqual(rows.map(r=>r.receivers.length),[1,0,1,0,0,0])
  assert.equal(rows[0].receivers[0].gain,1)
  assert.deepEqual(rows[1].levels,[.5,.5,.4,.5,.25,1,.25])
  assert.equal(rows[2].score,.4);assert.equal(rows[3].levels[1],0)
  report.inserts=[]
  for(const stage of ['world','accessibility'])for(const factor of [1,0]){
    const gain=await read('insert',stage,factor)
    near(gain,factor?.3:stage==='world'?.2:0)
    report.inserts.push({stage,factor,gain})
  }
  console.log('Passed travel, inserts and six consumer adapters',report.registry)
}

async function livePressure(page){
  return page.evaluate(async()=>{
    const a=walk.sound.service,c=walk.sound.engine.ctx,m=walk.mixQA
    const wait=async condition=>{
      const end=performance.now()+2000
      while(!condition()){
        if(performance.now()>end)throw Error('Live slot timeout '+JSON.stringify(a.stats()))
        await new Promise(done=>setTimeout(done,5))
      }
    }
    const leases=['road','rail','beds','footsteps'].map(f=>a.replace(f)),handles=[]
    const readings=[]
    try{
      await wait(()=>!a.stats().releasing&&!a.stats().sounding)
      const asset=c.createBuffer(1,2*c.sampleRate,c.sampleRate)
      a.batchLevels(()=>{
        for(let i=255;i>=0;i--){
          const h=a.register('load',String(i).padStart(3,'0'),{asset,bus:i===255?'speech':i===254?'radio':'ambience',
            mix:i===255?{address:'player'}:undefined,priority:i===255?30:i===254?20:0})
          handles.push(h);h.start({loop:true})
        }
      })
      for(const [n,muted] of [[48,false],[32,false],[32,true],[32,false],[40,false],[48,false]]){
        m.capacity(n);m.configure({speech:{percent:100,muted}})
        await wait(()=>a.stats().sounding===n&&!a.stats().releasing)
        const {active,virtual}=a.stats()
        const expected=Array.from({length:n-(muted?1:2)},(_,i)=>String(i).padStart(3,'0'))
        expected.push('254');if(!muted)expected.push('255')
        if(active.sort().join()!==expected.join())throw Error('Live prefix '+active.join())
        readings.push([n,virtual,a.activeCues().find(q=>q.key==='255')?.sequence])
      }
      if(readings[1][2]===readings[3][2])throw Error('Stale speech sequence')
      return readings
    }finally{
      a.batchLevels(()=>{for(const h of handles)h.dispose();for(const remove of leases)remove()})
      m.capacity(48);m.reset()
    }
  })
}

// The Lester inputs follow spec-voice-pipeline/replay.mjs. Use the staged game without a caption double.
export async function conversation(browser,url,report,spoken,save){
  const page=await browser.newPage({viewport:{width:960,height:540},deviceScaleFactor:1})
  try{
    page.on('pageerror',e=>report.errors.push(e.message))
    const epoch=Date.parse('2026-09-17T21:03:00Z')
    await page.route('**/conditions',r=>r.fulfill({json:{clock:epoch,report:null}}))
    await page.addInitScript(t=>{
      let s=12345
      Math.random=()=>((s=(Math.imul(1664525,s)+1013904223)>>>0)/4294967296)
      Date.now=()=>t
      localStorage.setItem('waterloo.atmosphere.v1',JSON.stringify({sky:'Clear'}))
      Object.defineProperty(window,'walk',{configurable:true,set(w){w.freeze();Object.defineProperty(window,'walk',{value:w})}})
    },epoch)
    await page.goto(url,{timeout:120000})
    await page.waitForFunction(()=>window.walk?.things.ready&&document.body.classList.contains('ready')&&
      getComputedStyle(document.querySelector('#loading')).opacity==='0',null,{timeout:120000})
    const pose=async x=>{
      await page.evaluate(async x=>{
        if(!await walk.go(x,-688.55,-.32,.17))throw Error('Lester travel failed')
        walk.chase.distance=2.7;walk.chase.place(-.32,.17)
        walk.update(0,true);walk.render()
        await document.fonts.ready
      },x)
      await page.waitForLoadState('networkidle')
    }
    await pose(461.62)
    await page.click('#audio')
    await page.evaluate(async()=>{await walk.sound.engine.ready;walk.audioQA.record();await walk.streaming.auditTown()})
    const name=spoken?'spokenRefusal':'writtenRefusal'
    await page.evaluate(()=>{window.restoreCamera=walk.mixQA.pair('fixed');walk.render()})
    save(name+'.jpg',await page.screenshot({type:'jpeg',quality:88}))
    await page.evaluate(()=>{restoreCamera();walk.render()})
    const data=report[name]=[]
    for(const input of ['rest','e','1','Escape','e','1','2','e','1','Escape','away','e','return','e','1','Escape']){
      if(input==='away'||input==='return')await pose(input==='away'?460.9:461.62)
      else if(input!=='rest')await page.keyboard.press(input)
      const row=await page.evaluate(([input,spoken])=>{
        if(input!=='rest')walk.step(.04)
        const h=walk.homes,p=document.querySelector('#phonePanel')
        // Only the committed decline can supply the test utterance. A
        // cancelled or missed conversation never triggers the instrument.
        if(spoken&&input==='2'&&h.s.phase==='retry'){
          const ctx=walk.sound.engine.ctx,asset=ctx.createBuffer(1,ctx.sampleRate,ctx.sampleRate)
          asset.getChannelData(0).fill(.01)
          window.refusal=walk.sound.service.register('test','decline',{bus:'speech',asset,
            mix:{address:'player',occurrence:'decline'},textKey:'subtitles-and-captions.speech.arrival',language:'en-CA'})
          refusal.start()
        }
        const duck=walk.mixQA.levels().factors.buses.radio.duck
        if(spoken&&input==='2')refusal.dispose()
        return {input,duck,phase:h.s.phase,revision:h.s.revision,holder:h.s.inventory.books,
          minute:Math.floor(walk.waterloo.value.minute),meetings:walk.residents.service.edge('p0003','player').familiarity,
          panel:p.getClientRects().length?p.innerText:'',speech:walk.audioQA.trace().filter(e=>e.bus==='speech').length}
      },[input,spoken])
      data.push(row)
    }
    await page.waitForFunction(()=>walk.mixQA.levels().factors.buses.radio.duck===1,null,{timeout:2000})
    console.log('Lester',data.map(r=>[r.input,r.phase,r.meetings,r.speech]))
    assert.match(data[2].panel,/missed our pickup/)
    assert.equal(data[3].panel,'')
    assert.equal(data[6].phase,'retry')
    assert.match(data[8].panel,/walk over/)
    assert.equal(data[11].meetings,data[9].meetings)
    assert.equal(data[14].panel,data[8].panel)
    assert.equal(data[6].revision,2)
    assert.equal(data[15].meetings,4)
    assert.equal(data[0].minute,1023)
    assert.equal(data[0].holder,'p0003')
    assert(data.every(r=>r.holder===data[0].holder))
    assert.equal(data[6].duck,spoken?.25:1)
    const starts=await page.evaluate(()=>walk.audioQA.trace().filter(e=>e.phase==='start'&&e.bus==='speech').length)
    assert.equal(starts,+spoken)
    if(spoken){
      const outcome=rows=>rows.map(({phase,revision,holder,meetings,panel})=>({phase,revision,holder,meetings,panel}))
      assert.deepEqual(outcome(data),outcome(report.writtenRefusal))
    }else assert(data.every(r=>r.duck===1&&!r.speech))
  }finally{await page.close()}
}
