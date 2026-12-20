import assert from 'node:assert/strict'
import fs from 'node:fs'
import {resolve,join,sep} from 'node:path'
import {withViewBuild} from '../../build.mjs'
import {chromium} from 'playwright-core'
import {probe} from './probe.mjs'
import {materials} from './materials.mjs'
import {visits} from './visits.mjs'
import {draw} from '../../../src/things/capture-harness/browser.mjs'

assert(['1','2','3'].includes(process.argv[2]))
const out=resolve(process.argv[3])
assert(!out.startsWith(process.cwd()+sep)&&out!==process.cwd())
fs.mkdirSync(out,{recursive:true})
process.env.TMPDIR=out
await withViewBuild(out,async root=>{
const origin='http://127.0.0.1/?qa',clock=Date.parse('2026-10-06T17:00:00Z')
const browser=await chromium.launch({channel:'chrome',args:['--use-angle=metal','--enable-gpu','--ignore-gpu-blocklist','--mute-audio']})
async function visit(options,run){
  const context=await browser.newContext({viewport:{width:1440,height:900},deviceScaleFactor:1,hasTouch:!!options.touch})
  try{
    const page=await context.newPage(),errors=[]
    page.setDefaultTimeout(180000)
    page.on('pageerror',e=>{errors.push(e);console.error(e)})
    page.on('console',m=>{
      if(m.type()==='error'||/WebGL context lost|Damage listener failed/.test(m.text())){
        errors.push(m.text());console.error(m.text())
      }
    })
    await page.clock.setFixedTime(clock)
    await page.addInitScript(config=>{
      if(!sessionStorage.seeded&&config.slip){
        sessionStorage.seeded='yes'
        localStorage.setItem('waterloo.city.1',JSON.stringify({cash:45,history:[],jobs:0,reports:0,owed:0,people:{},keys:[],taken:[],
          health:{cause:'Slip',rest:0,walk:0,latest:Date.UTC(2026,9,6)/60000+780}}))
      }
      localStorage.setItem('waterloo.atmosphere.v1','{"sky":"Clear","minute":780}')
      let seed=713
      Math.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
      new MutationObserver((_,o)=>{
        if(document.body?.matches('.ready')&&window.walk){
          walk.freeze()
          // Keep the real performance clock for the storage benchmark. Freeze the HUD
          // after loading, and use the harness draw with our own 55 degree projection.
          window.__take={
            observers:new Map(),get seed(){return seed},set seed(n){seed=n},
            animations(){for(const a of document.getAnimations())a.pause()}
          }

          o.disconnect()
        }
      }).observe(document,{subtree:true,attributes:true,attributeFilter:['class'],childList:true})
    },{version:1,...options})
    await page.route('**/*',route=>{
      const u=new URL(route.request().url()),name=u.pathname.slice(1)
      assert.equal(u.hostname,'127.0.0.1')
      if(name==='conditions')return route.fulfill({json:{clock,report:null}})
      const file=join(root,name||'index.html')
      return fs.existsSync(file)?route.fulfill({path:file}):route.fulfill({status:404})
    })
    async function arrive(reload=true,deceased=false){
      if(reload)await page.reload()
      else await page.goto(origin)
      await page.waitForFunction(()=>window.walk?.things.ready&&document.body.matches('.ready')&&getComputedStyle(document.querySelector('#loading')).opacity==='0')
      const pose=await page.evaluate(async deceased=>{
        const {chase,waterloo,terrain,city,crowd,p}=walk
        waterloo.set({minute:780,sky:'Clear'})
        if(!await walk.go(45.899,42.648,5.342,.22))throw Error('Arrival failed')
        walk.update(0,true)
        await Promise.all([...terrain.pending.values(),city.satchels.model,document.fonts.ready])
        const target=crowd.selected.find(r=>r.id===100064)
        if(deceased?target?.actor?.person.group.visible:!target?.actor?.person.group.visible)throw Error('Unexpected resident presence')
        if(target)Object.assign(target,{x:46.57,y:5.54235,z:42.16,a:2.2})
        crowd.find=()=>{}
        for(const r of crowd.selected)delete r.route
        walk.traffic.tick=()=>{}
        walk.render()
        return {eye:chase.camera.position.toArray(),y:p.y,elapsed:p.elapsed,dogs:crowd.dogs.routes.size,info:walk.info()}
      },deceased)
      await page.evaluate(probe,options)
      console.log('trial',options.trial,pose.eye,pose.y,pose.dogs)
      assert(Math.abs(pose.y-5.52955)<.001&&!pose.info.wet&&!pose.info.blocked)
    }
    console.log('loading',options.trial)
    await arrive(false)
    await run(page,arrive)
    const audit=await page.evaluate(()=>walk.damageProbe.audit())
    console.log('audit',audit)
    assert.deepEqual(audit.errors,[])
    assert.deepEqual(errors,[])
  }finally{await context.close()}
}
function sample(){
  const gl=walk.renderer.getContext(),pixel=new Uint8Array(4),samples=[]
  for(let i=-5;i<20;i++){
    const start=performance.now()
    walk.render()
    gl.readPixels(720,450,1,1,gl.RGBA,gl.UNSIGNED_BYTE,pixel)
    if(i>=0)samples.push(performance.now()-start)
  }
  samples.sort((a,b)=>a-b)
  const {calls,triangles,textures}=walk.info()
  return {calls,triangles,textures,median:samples[9],p95:samples[18]}
}
async function performanceCheck(page){
  // No updates or actor movement between paired draws. Isolate M1 body storage
  // without instantiating the material panels from the later milestone.
  for(const wide of [false,true]){
    await page.evaluate(wide=>{
      const c=walk.chase.camera
      if(wide){c.position.set(45.899,17.52955,48.648);c.lookAt(45.899,5.52955,42.648)}
      c.fov=55;c.updateProjectionMatrix();c.updateMatrixWorld()
      walk.gfx.sky.position.copy(c.position)
    },wide)
    await page.evaluate(draw,{view:{id:wide?'damage-wide':'damage-follow'},tick:0,control:true})
    const before=await page.evaluate(sample)
    await page.evaluate(wide=>{
      const name='offscreen-'+Number(wide)
      walk.damageProbe.bind({kind:'resident',maximum:100,key:name,owner:'fixture'})
      walk.damageProbe.submit('counter',{target:name,revision:0})
    },wide)
    const after=await page.evaluate(sample)
    console.log('paired',wide?'wide':'follow',before,after)
    for(const field of ['calls','triangles','textures'])assert.equal(before[field],after[field])
  }
  assert.equal((await audit(page)).contacts.length,2)
}
async function capture(page,name,measure=false){
  for(const wide of [false,true]){
    await page.evaluate(wide=>{
      const c=walk.chase.camera
      window.savedCamera=c.clone()
      window.savedSky=walk.gfx.sky.position.clone()
      if(wide){
        c.position.set(45.899,17.52955,48.648)
        c.lookAt(45.899,5.52955,42.648)
      }
      c.fov=55
      c.updateProjectionMatrix()
      c.updateMatrixWorld()
      walk.gfx.sky.position.copy(c.position)
    },wide)
    await page.evaluate(draw,{view:{id:wide?'damage-wide':'damage-follow'},tick:0,control:true})
    if(measure)console.log(wide?'wide':'follow',await page.evaluate(sample))
    const path=join(out,name+(wide?'-wide':'-close')+'.jpg')
    await page.screenshot({path,quality:93})
    assert(fs.statSync(path).size>10000)
    await page.evaluate(()=>{walk.chase.camera.copy(savedCamera);walk.gfx.sky.position.copy(savedSky);walk.render()})
  }
}
const advance=(page,to)=>page.evaluate(to=>walk.damageProbe.advance(to),to)
const snapshot=page=>page.evaluate(()=>walk.damageProbe.snapshot())
const submit=(page,cause,details)=>page.evaluate(([cause,details])=>walk.damageProbe.submit(cause,details),[cause,details])
const fault=(page,name)=>page.evaluate(k=>walk.damageProbe.fault(k),name)
const audit=page=>page.evaluate(()=>walk.damageProbe.audit())
async function stroke(trial){
  const touch=trial==='touch',hit=trial==='hit'||touch
  await visit({trial,touch},async page=>{
    if(trial==='hit')await capture(page,'1-before',true)
    if(trial==='denied')await fault(page,'blocked')
    if(touch)await page.locator('#primary').tap()
    else{
      await page.mouse.move(720,450)
      await page.mouse.down()
    }
    await advance(page,10)
    if(!touch)await page.mouse.up()
    await advance(page,100)
    if(trial==='cancel')await fault(page,'control')
    await advance(page,132)
    assert.equal((await snapshot(page)).hits,0)
    await advance(page,200)
    if(!touch)await page.mouse.down()
    await advance(page,210)
    if(!touch)await page.mouse.up()
    await advance(page,250)
    if(trial==='hit')await capture(page,'1-contact')
    await advance(page,500)
    const s=await snapshot(page),log=await audit(page)
    console.log('contact',trial,s.resident.hp,s.incident,s.fight,log)
    if(trial==='hit')await capture(page,'1-after')
    assert.equal(s.resident.hp,hit?80:100)
    assert.equal(s.hits,+hit)
    assert.equal(s.incident,+hit)
    assert.equal(log.contacts.length,+hit)
    if(hit){
      assert.equal(s.fight,'fight')
      assert(log.contacts[0][0]>=133&&log.contacts[0][0]<320)
      assert.equal(s.resident.wounds.length,1)
      assert.equal(s.storage,'durable')
    }
  })
}
async function expectHP(page,hp){
  const s=await snapshot(page)
  assert.equal(s.hp,hp,JSON.stringify(s))
  assert.equal(s.health,Math.ceil(hp/20))
  assert.equal(s.pace,Infinity)
  console.log(s.ms,'ms',s.hp,'HP',s.body.state)
  return s
}
async function counters(page,count){
  let receipt
  for(let i=0;i<count;i++){
    if(i)await advance(page,i*1000)
    receipt=await submit(page,'counter')
    assert.equal(receipt.results[0].loss,20)
  }
  return receipt
}
async function healing(page){
  await capture(page,'2-before')
  const fourth=await counters(page,4)
  await advance(page,3100)
  assert.deepEqual(await submit(page,'repeat'),fourth)
  assert.equal((await audit(page)).changes,4)
  await expectHP(page,20)
  for(const [time,hp] of [[8000,20],[8500,21],[23000,50]]){
    await advance(page,time);await expectHP(page,hp)
  }
  await advance(page,24000);await submit(page,'snack');await expectHP(page,55)
  await advance(page,25000)
  await page.evaluate(()=>walk.damageProbe.skip(10))
  await submit(page,'rest',{minutes:10});await expectHP(page,65)
  await advance(page,26000);await submit(page,'professional')
  const s=await expectHP(page,100)
  assert.equal(s.body.wounds[0].care,4)
  assert.equal(s.clock,10)
  await capture(page,'2-after')
}
async function portion(page){
  await submit(page,'counter')
  await page.evaluate(()=>{
    // Issue directly to the right hand through the food owner's real checkout.
    if(!walk.city.state.purchase('snack',false,true))throw Error('Snack checkout refused')
    walk.life.product='snack'
    walk.life.portions=2
    walk.update(0,true)
  })
  await advance(page,100)
  await page.mouse.click(720,450)
  await advance(page,800)
  assert.equal(await page.evaluate(()=>walk.life.motion),'eat')
  await page.evaluate(()=>{
    const a=walk.controls.activity,op=a.read().action
    if(op?.subtype!=='eat'||!a.cancel(op.token,'interrupted'))throw Error('No live portion')
  })
  await advance(page,1850)
  const s=await expectHP(page,80)
  assert.equal(s.left,2)
  assert.equal(s.activity,undefined)
  await advance(page,2000)
  for(let i=0;i<2;i++){
    await page.mouse.click(720,450)
    await advance(page,3400+i*1700)
    await expectHP(page,80+i*5)
    await advance(page,3700+i*1700)
    const after=await expectHP(page,85+i*5)
    assert.equal(after.left,1-i)
  }
  assert.equal((await audit(page)).contacts.length,3)
}
async function movement(page){
  await page.keyboard.down('Shift')
  await page.keyboard.down('w')
  await advance(page,9650)
  await page.keyboard.down('Space')
  await advance(page,9700)
  const {speed,grounded,pace}=await snapshot(page)
  for(const k of ['Space','w','Shift'])await page.keyboard.up(k)
  console.log('movement',speed,grounded,pace)
  assert(!grounded&&speed>3&&pace===Infinity)
  return speed
}
async function fallback(page){
  await fault(page,'unbound')
  await capture(page,'3-before')
  await counters(page,5)
  await advance(page,7999)
  assert((await expectHP(page,0)).down)
  await advance(page,8000)
  assert(!(await expectHP(page,25)).down)
  await advance(page,8500);await submit(page,'bite');await expectHP(page,25)
  await advance(page,9000);await submit(page,'bite');await expectHP(page,5)
  assert.deepEqual((await audit(page)).downs,[[4000,'unconscious'],[8000,'standing']])
  await advance(page,9500)
  const speed=await movement(page)
  await capture(page,'3-after')
  return speed
}
async function legacy(page,reload){
  for(let n=0;n<3;n++){
    if(n)await reload()
    const s=await expectHP(page,90)
    assert.deepEqual(s.episode,{cause:'Slip',rest:0,walk:0,latest:Date.UTC(2026,9,6)/60000+780})
    assert.equal(s.body.wounds.length,1)
    await page.evaluate(()=>walk.things.flush())
    assert.equal((await snapshot(page)).storage,'durable')
  }
}
async function landingBoundaries(page){
  const rows=await page.evaluate(()=>{
    const m=walk.city.damage,p=walk.p,producer='trial-drop'
    return [0,8.999,9,11.999,12,17.999,18,100].map(drop=>[6.999,7].map(speed=>{
      const q={actor:'ground',producer,serial:1,incident:'boundary',event:'boundary',target:'player',
        revision:m.readBody().revision,cause:'landing',zone:'leftLeg',point:[p.x,p.y,p.z],normal:[0,1,0],
        time:m.now,landing:{drop,speed}}
      const r=m.preview([q])
      if(r.status!=='accepted')throw Error(r.reason)
      return r.results[0]?.loss??0
    }))
  })
  console.log('landing speed 6.999 and 7',rows)
  assert.deepEqual(rows,[0,0,30,30,60,60,100,100].map(loss=>[0,loss]))
  assert.equal((await audit(page)).contacts.length,0)
}
async function hardFall(page){
  const result=await page.evaluate(()=>{
    const {p,phys,city}=walk
    p.teleport(p.x,p.y+9.5,p.z,p.heading)
    p.grounded=false
    for(let i=0;i<240&&!p.grounded;i++)walk.update(1/60)
    return {floor:p.y,grounded:p.grounded,physical:!!phys.bodies.falls.player,down:city.out,
      contact:walk.damageProbe.trace().flatMap(t=>t.events).find(e=>e.kind==='resolved')?.contact.landing}
  })
  console.log('hard fall',result)
  assert(result.grounded&&!result.physical&&!result.down&&result.contact.drop>=9&&result.contact.speed>=7)
  const after=await expectHP(page,70)
  assert.equal(after.body.wounds[0].kind,'fracture')
  assert.equal((await audit(page)).contacts.length,1)
}
async function supported(page,landing){
  if(landing){
    await landingBoundaries(page)
    await page.evaluate(()=>{
      const p=walk.p
      p.teleport(p.x,p.y+2,p.z,p.heading)
      p.grounded=false
    })
  }else await counters(page,5)
  const r=await page.evaluate(()=>{
    const {phys,p,city}=walk
    let entered=false,seconds=0
    for(let i=0;i<300;i++){
      const f=phys.bodies.falls.player
      if(f){
        entered=true
        seconds=Math.max(seconds,f.supported)
      }
      if(entered&&!city.out)return {entered,seconds,at:p.elapsed,active:walk.controls.activity.read().status.down}
      walk.update(1/60)
    }
    throw Error(JSON.stringify(walk.damageProbe.snapshot()))
  })
  console.log('supported release',r)
  assert(r.entered&&r.seconds<=3&&!r.active)
  await expectHP(page,landing?100:25)
  await page.keyboard.down('Shift');await page.keyboard.down('w')
  await page.evaluate(()=>{for(let i=0;i<12;i++)walk.update(1/60)})
  await page.keyboard.up('w');await page.keyboard.up('Shift')
  const s=await snapshot(page)
  assert(s.speed>3&&!s.down&&s.pace===Infinity,JSON.stringify(s))
  assert.equal((await audit(page)).contacts.length,landing?0:5)
}
const selected=process.argv.slice(4),failures=[]
async function check(name,run){
  if(selected.length&&!selected.includes(name))return
  try{await run()}catch(error){failures.push(error);console.error(name,error)}
}
try{
  if(process.argv[2]==='3')await materials({visit,check,capture})
  await check('portion',()=>visit({trial:'portion'},portion))
  await check('performance',()=>visit({trial:'performance'},performanceCheck))
  for(const trial of ['hit','denied','cancel','touch'])await check(trial,()=>stroke(trial))
  await check('healing',()=>visit({trial:'healing'},healing))
  await check('wake',async()=>{
    let injured
    await visit({trial:'wake'},async page=>{injured=await fallback(page)})
    await visit({trial:'healthy'},async page=>{
      await advance(page,9500)
      assert(Math.abs(injured-await movement(page))<=.001)
    })
  })
  await check('legacy',()=>visit({trial:'adoption',slip:true},legacy))
  for(const trial of ['bound','drop'])await check(trial,()=>visit({trial},page=>supported(page,trial==='drop')))
  await check('hard',()=>visit({trial:'hard'},hardFall))
  if(process.argv[2]!=='1')await visits({check,visit,capture,advance,snapshot,submit,audit})
  if(failures.length)throw new AggregateError(failures,'Damage checks')
}finally{await browser.close()}
})
