import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {resolve,sep} from 'node:path'
import {mkdirSync,realpathSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {chromium} from 'playwright-core'
import {withViewBuild} from '../../../build.mjs'

// Run with Node 24 from the pre-change source. Pass a fresh directory outside it.
// A real staged build serves the streamed world and the normal QA controls.
assert(process.argv[2],'Pass a fresh output directory outside source')
const dir=resolve(process.argv[2])
assert(dir!==process.cwd()&&!dir.startsWith(process.cwd()+sep))
mkdirSync(dir,{recursive:true})
const output=realpathSync(dir)
assert(output!==process.cwd()&&!output.startsWith(process.cwd()+sep))
const utc='2026-10-06T23:00:00Z'
function savePair(name,chase,wide){
  for(const [suffix,shot] of [['',chase],['-wide',wide]]){
    const bytes=Buffer.from(shot.split(',')[1],'base64')
    writeFileSync(resolve(output,name+suffix+'.jpg'),bytes,{flag:'wx'})
  }
}
await withViewBuild(output,async root=>{
 const server=spawn(process.execPath,['tools/server.mjs','--view-root',root],{env:{...process.env,HOST:'127.0.0.1',PORT:'0'},stdio:['ignore','pipe','inherit']})
 let browser
 try{
  const [line]=await once(server.stdout,'data')
  const url=line.toString().match(/http:\/\/127\.0\.0\.1:\d+\//)[0]+'?qa'
  browser=await chromium.launch({channel:'chrome',headless:true,args:['--use-angle=metal','--enable-gpu','--ignore-gpu-blocklist','--mute-audio']})
  const page=await browser.newPage({hasTouch:true,viewport:{width:1152,height:720}})
  const errors=[]
  page.on('pageerror',e=>{console.error(e.message);errors.push(e.message)})
  await page.clock.setFixedTime(new Date(utc))
  await page.route('**/conditions',r=>r.fulfill({json:{clock:Date.parse(utc),report:null}}))
  await page.addInitScript(()=>{
    let s=12345
    Math.random=()=>((s=(Math.imul(s,1664525)+1013904223)>>>0)/4294967296)
    localStorage.setItem('waterloo.atmosphere.v1',JSON.stringify({sky:'Clear'}))
  })
  await page.goto(url)
  await page.waitForFunction(()=>{
    if(!document.querySelector('#retry').hidden)throw Error(document.querySelector('#status').textContent)
    return window.walk&&walk.things.ready&&document.body.classList.contains('ready')&&
      +getComputedStyle(document.querySelector('#loading')).opacity===0
  },null,{timeout:90000})
  await page.evaluate(utc=>{walk.freeze();walk.clockQA.pin(Date.parse(utc),'Clear');walk.waterloo.set({minute:1140,sky:'Clear'});walk.chase.distance=2.7},utc)
  const advance=async(n=5)=>page.evaluate(n=>{for(let i=0;i<n;i++)walk.update(1/30);walk.render()},n)
  const go=async(x,z,a,p=.14)=>{
    await page.evaluate(async v=>{
      if(!await walk.go(...v))throw Error('Travel failed')
      walk.chase.place(v[2],v[3])
      walk.update(0,true)
    },[x,z,a,p])
    await advance()
  }
  const press=async(k='e')=>{await page.keyboard.press(k);await advance()}
  const pick=async name=>{await page.getByRole('button',{name,exact:true}).tap({timeout:5000});await advance()}
  const move=async(k,n)=>{await page.keyboard.down(k);await advance(n);await page.keyboard.up(k);await advance(6)}
  const outside=()=>go(498.7158,-640.2009,-2.648)
  async function snap(name){
    await advance()
    const {a,b,...info}=await page.evaluate(async()=>{
      const {p,chase,renderer,city,waterloo,rooms,arch,plan}=walk
      for(const r of rooms.live.values())if(r.repair)await r.ready
      const c=chase.camera,copy=c.clone(),shot=()=>{walk.render();return renderer.domElement.toDataURL('image/jpeg',.86)}
      const a=shot(),d=city.state.data
      try{
        c.position.set(496,16,-644);c.lookAt(499.9443,13.85,-637.9174);c.updateMatrixWorld(true)
        return {a,b:shot(),at:[p.x,p.y,p.z],inside:rooms.active?.l.b.id,level:rooms.active?.level,minute:waterloo.value.minute,sky:waterloo.value.sky,door:arch.live.get(plan.layouts.find(l=>l.b.id===2100280112))?.panels.map(b=>b.open),phase:d.lester?.phase,step:d.lester?.step,action:document.querySelector('#act').innerText,panel:city.open?city.panel.innerText:'',message:city.message,cash:d.cash}
      }finally{c.copy(copy);c.updateMatrixWorld(true)}
    })
    console.log(name,JSON.stringify(info))
    savePair(name,a,b)
    return info
  }
  // Match the incident and repair choices in tests/repairs-play.mjs.
  // Keep the same walk duration on each attempt, including refusal.
  await outside()
  const start=await snap('approach')
  assert.equal(start.minute,1140)
  assert.equal(start.sky,'Clear')
  await move('w',43);assert.equal((await snap('entered')).inside,2100280112)
  await go(502.4886,-633.3394,Math.atan2(-.8778,-.2386));await snap('buyer')
  await press()
  const fire=await snap('fire')
  assert.equal(fire.phase,'fire')
  assert.equal(fire.cash,start.cash)
  await page.evaluate(()=>walk.chase.place(-2.648,.14))
  await move('s',60);await snap('leaving')
  await move('s',65);assert.equal((await snap('exited')).inside,undefined)
  await advance(275);await outside();await snap('closed')
  await move('w',43)
  const locked=await snap('blocked')
  assert.equal(locked.inside,undefined)
  assert.equal(locked.phase,'secured')
  assert.deepEqual(locked.door,[0])
  await advance(195);await go(501.46,-642.24,-1.075);await snap('meet')
  await press()
  assert.match((await snap('talk')).panel,/fit the dining table/)
  await pick('Offer to work');await pick('Accept kit')
  await outside();await move('w',43)
  const allowed=await snap('allowed')
  assert.equal(allowed.inside,2100280112)
  assert.equal(allowed.phase,'helper')
  assert.deepEqual(allowed.door,[1])
  await go(501.3462,-634.7029,-1.077,.32);await snap('work');await press();await snap('measured')
  await go(495.4898,-638.4653,-2.648);await move('w',43)
  const other=await snap('cafe')
  assert.equal(other.inside,2100280111)
  assert.equal(other.step,1)
  await outside();await move('w',43)
  const back=await snap('return')
  assert.equal(back.inside,2100280112)
  assert.equal(back.step,1)

  // Probe both residential shells and walk on either side of both service boundaries.
  // These are observed legacy doors. Never set a lock, permission or animation.
  for(const [key,id,x,z,yaw,pitch,tx,tz,minutes] of [
    ['house',220675428,-626.195355,705.733436,-.587558,.095,-625.50,704.96,[780]],
    ['lobby',202840540,596.398,-389.683,2.032087,.04,592.281,-388.530,[780]],
    ['plaza',39606010,376.5,-244.87,-1.1088,.16,377.823328,-245.530670,[179,180,659,660]]
  ]){
    for(const minute of minutes){
      const name=key+'-'+minute
      await page.evaluate(t=>walk.clockQA.pin(t,'Clear'),Date.parse('2026-10-06T04:00:00Z')+60000*minute)
      await go(x,z,yaw,pitch)
      const {chase,wide,...row}=await page.evaluate(({id,tx,tz,yaw})=>{
        const {arch,plan,chase,renderer,waterloo,controls}=walk
        const l=plan.layouts.find(l=>l.b.id===id),model=arch.live.get(l)
        const c=chase.camera,original=c.clone()
        const shot=()=>{walk.render();return renderer.domElement.toDataURL('image/jpeg',.88)}
        const {x,y,z,blocked,wet,inside}=walk.info()
        const normal=shot()
        try{
          c.position.set(tx+12*Math.sin(yaw),l.b.base+5,tz+12*Math.cos(yaw))
          c.lookAt(tx,l.b.base+1.2,tz)
          c.updateMatrixWorld(true)
          return {x,y,z,blocked,wet,inside,sky:waterloo.value.sky,minute:waterloo.value.minute,
            near:model?.near,open:model?.panels.map(p=>p.open),aim:controls.arbitration.service.current().interact?.label,
            eye:c.position.toArray(),look:[tx,l.b.base+1.2,tz],chase:normal,wide:shot()}
        }finally{c.copy(original);c.updateMatrixWorld(true)}
      },{id,tx,tz,yaw})
      console.log(name,JSON.stringify(row))
      savePair(name,chase,wide)
      assert.ok(row.near&&!row.blocked&&!row.wet&&!row.inside&&Math.hypot(row.x-x,row.z-z)<.001)
      assert.equal(row.minute,minute)
      assert.equal(row.sky,'Clear')
      if(key!=='plaza')await press()
      await move('w',60)
      const after=await page.evaluate(()=>{const {x,y,z,inside}=walk.info();return {x,y,z,inside,room:walk.rooms.active?.l.b.id}})
      console.log(name+'-after',JSON.stringify(after))
      if(key==='plaza'){
        assert.deepEqual(row.open,[1,0])
        assert.equal(after.room,id)
      }else{
        assert.deepEqual(row.open,[])
        assert.equal(row.aim,undefined)
        assert.equal(after.room,undefined)
      }
    }
  }
  assert.deepEqual(errors,[])
 }finally{try{await browser?.close()}finally{server.kill()}}
})
