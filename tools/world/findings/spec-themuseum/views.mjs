// Read-only setup survey using the project's local view server. Run from source with a fresh absolute output directory.
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {mkdirSync,realpathSync,writeFileSync} from 'node:fs'
import {dirname,isAbsolute,resolve,sep} from 'node:path'
import {chromium} from 'playwright-core'
import {withViewBuild} from '../../../build.mjs'

const out=process.argv[2]
if(!out||!isAbsolute(out)||realpathSync(dirname(resolve(out))).concat(sep).startsWith(process.cwd()+sep))
  throw Error('Pass a new absolute folder outside source')
mkdirSync(out)
const utc='2026-10-08T17:00:00Z'
const views={
  gallery:[[1294,0,566],[1285,-2.2,569]],
  front:[[4239.405,1.6,2213.384],[4245,1.6,2204]],
  reverse:[[4265,1.6,2228],[4247,4,2210]],
  wide:[[4221,15,2237],[4253,7,2205]],
  atrium:[[4251.71,1.6,2196.25],[4264.16,5.5,2190.78]],
  upper:[[4259.558,13.6,2206.613],[4264,13.4,2200]],
  overhead:[[4259,86,2198],[4259,0,2197]]
}
await withViewBuild(out,async root=>{
  const server=spawn(process.execPath,['tools/server.mjs','--view-root',root],{
    env:{...process.env,HOST:'127.0.0.1',PORT:'0'},stdio:['ignore','pipe','inherit']})
  let browser
  try{
    const [line]=await once(server.stdout,'data')
    const url=line.toString().match(/http:\/\/127\.0\.0\.1:\d+\//)[0]+'?qa'
    browser=await chromium.launch({channel:'chrome',headless:true,args:['--mute-audio','--enable-gpu']})
    const page=await browser.newPage({viewport:{width:1152,height:720},deviceScaleFactor:1})
    const errors=[]
    page.on('pageerror',e=>errors.push(e.message))
    await page.clock.setFixedTime(new Date(utc))
    await page.route('**/conditions',r=>r.fulfill({json:{clock:Date.parse(utc),report:null}}))
    await page.addInitScript(()=>{
      let s=12345
      Math.random=()=>((s=(Math.imul(s,1664525)+1013904223)>>>0)/4294967296)
      localStorage.setItem('waterloo.atmosphere.v1',JSON.stringify({sky:'Clear'}))
    })
    page.setDefaultTimeout(90000)
    await page.goto(url)
    await page.waitForFunction(()=>window.walk&&walk.things.ready&&document.body.classList.contains('ready')&&
      +getComputedStyle(document.querySelector('#loading')).opacity===0)
    const data=await page.evaluate(async({utc,views})=>{
      const w=walk
      w.freeze()
      w.clockQA.pin(Date.parse(utc),'Clear')
      w.waterloo.set({minute:780,sky:'Clear'})
      w.chase.distance=2.7
      if(!await w.go(1290.05602,569.51614,1.52,.14))throw Error('Gallery control rejected')
      w.chase.place(1.52,.14)
      w.update(0,true)
      const room=[...w.rooms.live.values()].find(r=>r.l.b.id===109829660)
      if(room)await room.ready
      const cam=w.chase.camera,orig=cam.clone(),shots={}
      function frame(id){
        w.render()
        const {x,y,z,blocked,wet,calls,triangles,textures}=w.info()
        shots[id]={x,y,z,blocked,wet,calls,triangles,textures,cam:cam.position.toArray(),
          image:w.renderer.domElement.toDataURL('image/jpeg',.92)}
      }
      try{
        frame('normal')
        for(const [id,[from,to]] of Object.entries(views)){
          cam.position.set(...from)
          cam.lookAt(...to)
          cam.updateMatrixWorld(true)
          frame(id)
        }
      }finally{cam.copy(orig);cam.updateMatrixWorld(true)}
      const points=[[4237.1,2207.41],[4261.61,2221.7],[4280.94,2186.34],[4252.46,2174.6],[4259.27,2197.18]]
      const terrain=points.map(([x,z])=>({x,z,y:w.plan.floor(x,z),block:w.plan.at(x,z)?.id??null,wet:w.phys.wet(x,z)}))
      let travel
      try{
        travel=await w.go(4239.405,2213.384,-.527846,.14)
        if(!travel)throw Error('Unexpected travel refusal')
      }catch(e){
        if(e.message!=='Unavailable destination')throw e
        travel=e.message
        const {x,y,z}=shots.normal
        if(x!==w.p.x||y!==w.p.y||z!==w.p.z)throw Error('Refusal moved player')
      }
      const dates=[]
      for(const [date,minutes] of [
        ['2026-05-02',[599,600,945,975,1019,1020]],['2026-05-03',[660,720]],['2026-05-04',[600]],
        ['2026-09-23',[1080]],['2026-09-24',[600]],['2026-10-08',[600,615,720,780,839,840]],
        ['2026-12-16',[959,960,1259,1260]],['2026-12-24',[720]],['2026-12-28',[600,780]],
        ['2027-02-21',[959]],['2027-02-22',[600]]
      ]){
        for(const minute of minutes){
          const instant=w.clockQA.live().resolve(date,minute)[0]
          w.clockQA.pin(instant,'Clear')
          const local=w.clockQA.live().at(instant)
          if(local.date!==date||local.minuteOfDay!==minute||w.waterloo.value.minute!==minute||w.waterloo.value.sky!=='Clear')throw Error('Clock mismatch')
          dates.push([date,minute,w.waterloo.value.minute,w.waterloo.value.sky])
        }
      }
      w.clockQA.pin(Date.parse(utc),'Clear')
      return {shots,terrain,travel,dates,after:[w.p.x,w.p.y,w.p.z],minute:w.waterloo.value.minute,sky:w.waterloo.value.sky}
    },{utc,views})
    for(const [name,shot] of Object.entries(data.shots)){
      writeFileSync(resolve(out,name+'.jpg'),Buffer.from(shot.image.split(',')[1],'base64'),{flag:'wx'})
      delete shot.image
    }
    console.log(JSON.stringify({...data,errors},null,2))
    if(errors.length)throw Error(errors.join('\n'))
  }finally{try{await browser?.close()}finally{server.kill()}}
})
