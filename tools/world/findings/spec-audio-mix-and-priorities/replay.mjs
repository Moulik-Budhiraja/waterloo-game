// Record the existing game before the mix policy is installed. Supply a new external directory.
import assert from 'node:assert/strict'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {mkdirSync,realpathSync,writeFileSync} from 'node:fs'
import {resolve,sep} from 'node:path'
import {chromium} from 'playwright-core'
import {withViewBuild} from '../../../build.mjs'
import {load} from '../../wishlist.mjs'
import {audit} from '../../../things/subtitles-and-captions/inventory.mjs'

const out=resolve(process.argv[2])
const external=p=>assert(p!==process.cwd()&&!p.startsWith(process.cwd()+sep))
external(out)
external(realpathSync(resolve(out,'..')))
mkdirSync(out)
const save=(name,data)=>writeFileSync(resolve(out,name),data)
const {rows,cities}=audit([])
const report={consumers:load().filter(i=>i.deps.includes('audio-mix-and-priorities')).map(i=>i.id),
  entrances:[cities.Waterloo.entrances,cities.Kitchener.entrances],sites:rows.length,sound:rows.filter(r=>r.channel==='sound').length,speech:rows.filter(r=>r.channel==='speech').length,
  views:{},frames:[],errors:[]}
const O=[-13.771073584,49.693757157,.46342,.146],P=[-22.71,39.35,1.54,.14]
await withViewBuild(out,async root=>{
  const server=spawn(process.execPath,['tools/server.mjs','--view-root',root],{
    env:{...process.env,HOST:'127.0.0.1',PORT:'0'},stdio:['ignore','pipe','inherit']})
  let browser
  try{
    const [line]=await once(server.stdout,'data')
    browser=await chromium.launch({channel:'chrome',args:['--mute-audio','--enable-gpu','--use-angle=metal','--ignore-gpu-blocklist']})
    const page=await browser.newPage({viewport:{width:960,height:540},deviceScaleFactor:1})
    page.on('pageerror',e=>{report.errors.push(e.message);console.error(e.message)})
    const url=line.toString().match(/http:\/\/127\.0\.0\.1:\d+\//)[0]+'?qa'
    const epoch=Date.parse('2026-12-19T17:00:00Z')
    await page.route('**/conditions',r=>r.fulfill({json:{clock:epoch,report:null}}))
    await page.addInitScript(t=>{
      let s=12345
      Math.random=()=>((s=(Math.imul(1664525,s)+1013904223)>>>0)/4294967296)
      Date.now=()=>t
      localStorage.setItem('waterloo.atmosphere.v1',JSON.stringify({sky:'Clear',minute:720}))
      Object.defineProperty(window,'walk',{configurable:true,set(w){w.freeze();Object.defineProperty(window,'walk',{value:w})}})
    },epoch)
    await page.goto(url,{timeout:120000})
    await page.waitForFunction(()=>window.walk?.things.ready&&document.body.classList.contains('ready')&&
      getComputedStyle(document.querySelector('#loading')).opacity==='0',null,{timeout:120000})
    const pose=at=>page.evaluate(async at=>{
      walk.audioQA.fixture(true)
      await walk.audioQA.pose(...at)
      await document.fonts.ready
    },at)
    await pose(O)
    await page.click('#audio')
    await page.evaluate(()=>walk.sound.engine.ready)
    await page.waitForFunction(()=>walk.sound.engine.ctx.state==='running')
    for(const [name,at] of [['O',O],['P',P]]){
      await pose(at)
      const img=()=>page.screenshot({type:'jpeg',quality:84})
      save(name+'.jpg',await img())
      const v=report.views[name]=await page.evaluate(name=>{
        const w=walk,c=w.chase.camera,a=w.sound.service
        window.follow=c.clone()
        c.fov=76
        if(name==='O'){c.position.set(-10.193976,9.763,52.377853);c.lookAt(-13.771074,7.763,49.693757)}
        else{c.position.set(-19.7,9.2,37.9);c.lookAt(-24.45,8.15,38.69)}
        c.updateProjectionMatrix();c.updateMatrixWorld();w.render()
        const {calls,triangles,blocked,wet}=w.info()
        const bench=w.audioQA.bench(),spatial=w.audioQA.spatialBench()
        return {calls,triangles,blocked,wet,ear:a.pose.ear,room:w.rooms.active?.l.b.ref,level:w.rooms.active?.level,
          sky:w.waterloo.value.sky,minute:w.waterloo.value.minute,layouts:w.plan.layouts.length,
          mix:a.levels(),field:w.sound.field.sample(w.p.x,w.p.z,w.chase.yaw,w.rooms.active),
          fieldMs:bench.median,sum:bench.sums[1],spatialMs:spatial.median,slots:spatial.active.length,remaining:spatial.remaining}
      },name)
      save(name+'-wide.jpg',await img())
      await page.evaluate(()=>{walk.chase.camera.copy(follow);walk.render()})
      console.log(name,v)
      assert(!v.blocked&&!v.wet&&v.sky==='Clear'&&v.minute===720)
      assert.equal(v.slots,48)
      assert.equal(v.remaining,0)
    }
    await pose(O)
    await page.evaluate(()=>{
      window.original=walk.sound.engine
      window.frame=0
      window.starts=[]
      walk.sound.service.observe(c=>{
        if(c.phase==='start'&&['foot','tone-184'].includes(c.kind))starts.push([frame,c.kind])
      })
    })
    const pics=[]
    const movie=async i=>{
      await page.evaluate(i=>{window.frame=i},i)
      if(i===1||i===55)await page.keyboard.down('w')
      if(i===36||i===74)await page.keyboard.up('w')
      if(i===38||i===76){
        await page.evaluate(()=>document.exitPointerLock())
        await page.waitForFunction(()=>!document.pointerLockElement)
        await page.locator('#audio').hover()
      }
      if(i===39||i===77)await page.mouse.down()
      if(i===41||i===79)await page.mouse.up()
      if(i===42||i===83)await page.waitForFunction(()=>walk.sound.engine.ctx.state==='suspended')
      if(i===54)await pose(O)
      if(i===82)await page.keyboard.press('m')
      if(i===84)await page.click('#cc-open')
      if(i===85)await page.focus('#cc-scale')
      if(i===86)await page.keyboard.press('ArrowRight')
      if(i===87||i===89)await page.keyboard.press('Escape')
      if(i===79||i===90)await page.waitForFunction(()=>walk.sound.engine.ctx.state==='running')
      const row=await page.evaluate(async i=>{
        const w=walk,e=w.sound.engine
        if(i&&i<82&&i!==54){w.update(1/30);await w.rooms.active?.ready}
        w.render()
        return {i,room:w.rooms.active?.level,on:w.sound.enabled,active:e.active,state:e.ctx.state,steps:e.footsteps,
          same:original===e,map:!document.querySelector('#overlay').hidden,settings:!document.querySelector('#cc-page').hidden,
          range:document.querySelector('#cc-scale').value}
      },i)
      report.frames.push(row)
      pics.push(await page.screenshot({type:'jpeg',quality:70}))
    }
    for(let i=0;i<=91;i++)await movie(i)
    report.starts=await page.evaluate(()=>starts)
    save('porter.mjpeg',Buffer.concat(pics))
    console.log('starts',report.starts,'screens',report.frames.slice(81))
    assert.deepEqual(report.starts,[[15,'foot'],[17,'tone-184'],[28,'foot']])
    assert(report.frames.every(r=>r.same))
    assert.equal(report.frames[71].room,2)
    assert.equal(report.frames[71].on,false)
    assert(report.frames[82].map&&!report.frames[82].active&&report.frames[84].settings)
    assert.equal(report.frames[86].range,'1.25')
    assert(report.frames[90].active&&!report.frames[90].map)
    await pose(P)
    report.pulses=await page.evaluate(async()=>{
      const [l,r]=await walk.audioQA.renderAudio()
      return {peakLeft:l.reduce((a,b)=>Math.max(a,Math.abs(b)),0),
        right:[0,7200,12000,16800,21600,26400,31200,36000,43200,48000].map(i=>r[i])}
    })
    assert.equal(report.pulses.peakLeft,0)
    const expected=[.7,...Array(7).fill(.01),.952319,0]
    assert(report.pulses.right.every((x,i)=>Math.abs(x-expected[i])<.0001))
    await stress(page)
    await routes(page,pose)
    await page.close()
    await conversation(browser,url)
    assert.deepEqual(report.errors,[])
  }finally{
    try{await browser?.close()}finally{
      if(server.exitCode===null&&server.signalCode===null){const done=once(server,'exit');server.kill();await done}
      save('proof.json',JSON.stringify(report,null,2))
    }
  }
})

// Exercise existing APIs with labelled silent fixtures. No new selector is being benchmarked.
async function stress(page){
  await page.evaluate(()=>{
    const {service:a,engine}=walk.sound,asset=engine.ctx.createBuffer(1,48000,48000)
    const handles=[]
    const cues=()=>a.activeCues().filter(e=>e.owner==='load').sort((x,y)=>x.key.localeCompare(y.key))
    window.frame=0
    window.testMix={handles,cues,asset,events:[],many:48}
    testMix.off=a.observe(e=>{if(e.owner==='load'&&e.phase!=='update')testMix.events.push([frame,e.key,e.phase,e.sequence])})
    a.batching=true
    testMix.remove=a.setPolicy(list=>list.filter(e=>e.owner==='load').slice(0,testMix.many).map(e=>e.id))
    for(let i=0;i<256;i++){
      const key=String(i).padStart(3,'0'),bus=i===255?'speech':i===254?'radio':'ambience'
      const h=a.register('load',key,{asset,bed:true,bus,textKey:i===255?'subtitles-and-captions.speech.arrival':undefined,priority:i===255?30:i===254?20:0})
      handles.push(h);h.start({loop:true})
    }
    a.commit(a.pose)
  })
  const shots=[],movie=[]
  for(const [i,n,bus,level] of [[0,48],[1,32],[2,32,'speech',0],[3,32,'speech',1],[4,48]]){
    await page.evaluate(([i,n,bus,level])=>{
      window.frame=i
      const a=walk.sound.service
      testMix.many=n
      if(bus)a.setBus(bus,level)
      a.commit(a.pose)
    },[i,n,bus,level])
    await page.waitForFunction(([n,speech])=>testMix.cues().length===n&&testMix.cues().some(e=>e.bus==='speech')===speech,[n,level!==0])
    const sample=await page.evaluate(()=>({keys:testMix.cues().map(e=>e.key),radio:walk.sound.service.levels().buses.radio}))
    shots.push(sample)
    movie.push(await page.screenshot({type:'jpeg',quality:70}))
    const expected=Array.from({length:n-(level===0?1:2)},(_,k)=>String(k).padStart(3,'0'))
    expected.push('254')
    if(level!==0)expected.push('255')
    assert.deepEqual(sample.keys,expected)
  }
  save('load.mjpeg',Buffer.concat(movie))
  const events=await page.evaluate(()=>{
    window.frame=5
    const a=walk.sound.service
    a.batching=true
    for(const h of testMix.handles)h.dispose()
    testMix.remove();a.commit(a.pose)
    testMix.off()
    return testMix.events
  })
  report.load={shots,events}
  console.log('silent fixtures',shots.map(s=>s.keys.length),'pulses',report.pulses)
}

// The Lester inputs follow spec-voice-pipeline/replay.mjs. Use the staged game without a caption double.
async function conversation(browser,url){
  const page=await browser.newPage({viewport:{width:960,height:540},deviceScaleFactor:1})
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
  const data=report.lester=[],movie=[]
  for(const input of ['rest','e','1','Escape','e','1','2','e','1','Escape','away','e','return','e','1','Escape']){
    if(input==='away'||input==='return')await pose(input==='away'?460.9:461.62)
    else if(input!=='rest')await page.keyboard.press(input)
    const row=await page.evaluate(input=>{
      if(input!=='rest')walk.step(.04)
      const h=walk.homes,p=document.querySelector('#phonePanel')
      return {input,phase:h.s.phase,revision:h.s.revision,holder:h.s.inventory.books,
        minute:Math.floor(walk.waterloo.value.minute),meetings:walk.residents.service.edge('p0003','player').familiarity,
        panel:p.getClientRects().length?p.innerText:'',speech:walk.audioQA.trace().filter(e=>e.bus==='speech').length}
    },input)
    data.push(row)
    movie.push(await page.screenshot({type:'jpeg',quality:72}))
  }
  save('lester.mjpeg',Buffer.concat(movie))
  await page.close()
  console.log('Lester',data.map(r=>[r.input,r.phase,r.meetings,r.speech]))
  assert.match(data[2].panel,/missed our pickup/)
  assert.equal(data[3].panel,'')
  assert.equal(data[6].phase,'retry')
  assert.match(data[8].panel,/walk over/)
  assert.equal(data[11].meetings,data[9].meetings)
  assert.equal(data[14].panel,data[8].panel)
  assert.equal(data[15].speech,0)
}

// Count changes of world state separately from the device clock.
async function routes(page,pose){
  async function sequence(name,last,action){
    const movie=[],rows=report[name]=[]
    for(let i=0;i<=last;i++){
      const event=await action(i)
      const row=await page.evaluate(i=>{
        const w=walk,p=w.p
        if(i)w.step(.04)
        const {blocked,wet,x,y,z}=w.info()
        return {x,y,z,blocked,wet,ear:w.sound.service.pose.ear.y,swimming:p.swimming,dive:p.dive,
          car:!!w.city.drive.car,exiting:!!w.cabins.exiting,menu:w.controls.activity.read().focus?.owner,
          busy:w.phoneQA.route.busy('player'),speech:w.sound.service.activeCues().filter(e=>e.bus==='speech').length}
      },i)
      rows.push({i,event,...row})
      movie.push(await page.screenshot({type:'jpeg',quality:68}))
    }
    save(name+'.mjpeg',Buffer.concat(movie))
    console.log(name,rows.filter((r,i)=>!i||r.event||['swimming','car','busy','exiting','menu'].some(k=>r[k]!==rows[i-1][k])||
      (r.ear< -6.267)!==(rows[i-1].ear< -6.267)))
    return rows
  }
  await pose(O)
  await sequence('call',6,async i=>page.evaluate(i=>{
    const q=walk.phoneQA,r=q.route
    if(i===1){
      r.endpoint(q.first,{open:true})
      window.dial={actor:'player',device:q.phone.status().id,target:q.first,event:'mix',channel:'call'}
      window.h=r.admit(dial)
      return typeof h==='string'?h:'reserved'
    }
    if(i===2)return 'answered '+r.complete(h)
    if(i===3){r.endpoint(q.first,{powered:false});return 'lost'}
    if(i===4){r.endpoint(q.first,{powered:true});return 'stale '+r.complete(h)}
    if(i===5){window.h=r.admit({...dial,event:'again'});return 'new '+r.complete(h)}
    if(i===6)return 'release '+r.release(h)
  },i))
  assert.deepEqual(report.call.map(r=>r.busy),[false,true,true,false,false,true,false])
  assert.deepEqual(report.call.slice(1).map(r=>r.event),['reserved','answered true','lost','stale false','new true','release true'])
  report.carPose=[255.95032047767523,-245.3892017137029,-1.0804190521068007,.3]
  await pose(report.carPose)
  assert(await page.evaluate(()=>!walk.info().blocked&&document.querySelector('#act').innerText.includes('Get in car')))
  await sequence('car',48,async i=>{
    if(i===1||i===4||i===9){await page.keyboard.press('e');return 'E'}
    if(i===2){await page.keyboard.press('Escape');return 'cancel'}
    if(i===5){
      const keys=page.locator('#phonePanel button').filter({hasText:'Get keys'}).first()
      await keys.click({timeout:4000})
      return 'keys'
    }
  })
  assert(report.car[5].car&&report.car[9].exiting&&report.car[41].car&&!report.car[41].exiting)
  await pose([1075.717518399313,397.13139067668806,3.742792653589793,.18])
  await sequence('water',98,async i=>{
    if(i===1){await page.keyboard.down('w');return 'W'}
    if(i===58){await page.keyboard.press('Space');return 'Space'}
    if(i===88){await page.keyboard.up('w');return 'release'}
  })
  const submerged=report.water.filter(r=>r.swimming&&r.ear< -6.267)
  assert(submerged.length&&report.water[98].swimming&&!report.water[98].dive)
  console.log('Ear below Silver Lake',submerged.map(r=>r.i))
}
