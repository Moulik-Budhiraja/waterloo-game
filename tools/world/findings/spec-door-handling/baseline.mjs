// Node 24 from the shared source root. Output must be a separate scratch directory.
// This records existing behaviour. It does not install or emulate door handling.
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {mkdirSync,writeFileSync,realpathSync} from 'node:fs'
import {resolve,sep} from 'node:path'
import {strict as assert} from 'node:assert'
import {chromium} from 'playwright-core'
import {withViewBuild} from '../../../build.mjs'
import {athletics} from '../../../../src/life-desk.ts'
import {unionWorld} from '../../../../src/union-plan.ts'
import {local} from '../../../../src/geo.ts'

const dir=resolve(process.argv[2])
mkdirSync(dir,{recursive:true})
assert(realpathSync(dir)!==process.cwd()&&!realpathSync(dir).startsWith(process.cwd()+sep))
const utc='2026-10-06T17:00:00Z',yaw=.463022251
const desk=(x,z)=>unionWorld(...athletics(x,z))
const eit=(x,z)=>local(-10.607905429112236,-197.45402601795905,yaw,x,z)
const xyz=([x,z],y)=>[x,y,z]
const wide=[xyz(eit(.32,2.24),4.18),xyz(eit(-.4,0),3.09)]
const gate=desk(-2.358,5.429),card=desk(-2.563,4.855)
const poses=[
  ['plate',-11.578200961616574,-196.27667195923152,yaw,.47,...wide],
  ['push',...eit(-.25,.53),yaw,.42,...wide],
  ['pull',...eit(-.25,-.53),yaw+Math.PI,.42,xyz(eit(1.08,-2.45),4.01),wide[1]],
  ['gate',...card,1.32,.51,xyz(desk(-3.63,2.44),7.15),xyz(gate,6.04)],
  ['slide',...local(5.488019653474011,111.52673065925114,-2.6820630717948974,0,4.25),-2.6820630717948974,.04,[-.3,9,103],[5.488,6,111.527]]
]
await withViewBuild(dir,async root=>{
  const server=spawn(process.execPath,['tools/server.mjs','--view-root',root],
    {env:{...process.env,HOST:'127.0.0.1',PORT:'0'},stdio:['ignore','pipe','inherit']})
  let browser
  try{
    const [line]=await once(server.stdout,'data')
    const url=line.toString().match(/http:\/\/127\.0\.0\.1:\d+\//)[0]+'?qa'
    browser=await chromium.launch({channel:'chrome',headless:true,
      args:['--mute-audio','--enable-gpu','--use-angle=metal','--ignore-gpu-blocklist']})
    const page=await browser.newPage({viewport:{width:960,height:540},deviceScaleFactor:1})
    const errors=[]
    page.on('pageerror',e=>{errors.push(e.message);console.error(e.message)})
    await page.clock.setFixedTime(new Date(utc))
    await page.route('**/conditions',r=>r.fulfill({json:{clock:Date.parse(utc),report:null}}))
    await page.addInitScript(()=>{
      let s=12345
      Math.random=()=>((s=(Math.imul(s,1664525)+1013904223)>>>0)/4294967296)
      localStorage.setItem('waterloo.atmosphere.v1',JSON.stringify({sky:'Clear'}))
      const watcher=new MutationObserver(()=>{
        if(window.walk&&document.body.classList.contains('ready')){walk.freeze();watcher.disconnect()}
      })
      watcher.observe(document,{subtree:true,attributes:true,attributeFilter:['class']})
    })
    await page.goto(url)
    await page.waitForFunction(()=>{
      if(!document.querySelector('#retry').hidden)throw Error(document.querySelector('#status').textContent)
      return window.walk&&walk.things.ready&&document.body.classList.contains('ready')&&
        +getComputedStyle(document.querySelector('#loading')).opacity===0
    },null,{timeout:90000})
    await page.evaluate(utc=>walk.clockQA.pin(Date.parse(utc),'Clear'),utc)
    const log=[]
    const save=(name,b64)=>writeFileSync(resolve(dir,name+'.jpg'),Buffer.from(b64.split(',')[1],'base64'))
    const sample=async(name,ticks=0,view=false)=>{
      const {shot,...row}=await page.evaluate(({ticks,view})=>{
        for(let i=0;i<ticks;i++)walk.update(1/60)
        const {arch,plan,rooms,renderer,chase,controls,waterloo,p}=walk
        if(view)walk.render()
        const {x,y,z,inside,blocked,wet}=walk.info()
        const g=rooms.active?.group
        const target=chase.camera.position.clone().set(-285.2090680367879,6.0765,-264.26944566835186)
        const xy=target.clone().project(chase.camera),error=Math.hypot(xy.x*480,xy.y*270)
        const bank=arch.live.get(plan.layouts.find(l=>l.b.ref==='AL'))?.panels.find(d=>d.telescoping)
        return {x,y,z,inside,level:rooms.active?.level,blocked,wet,sky:waterloo.value.sky,minute:waterloo.value.minute,
          time:p.elapsed,aim:controls.arbitration.service.current().interact?.label,eye:chase.camera.position.toArray(),
          readerError:inside==='Student Life Centre'?error:undefined,control:!!g?.getObjectByName('ControlFace'),angle:g?.getObjectByName('Domtar inner door · left')?.rotation.y,
          travel:g?.getObjectByName('EIT door control face')?.position.z,open:bank?.open,panels:bank?.parts?.length,
          shot:view?renderer.domElement.toDataURL('image/jpeg',.87):null}
      },{ticks,view})
      if(shot)save(name,shot)
      log.push({name,...row})
      console.log(name,JSON.stringify(row))
      return row
    }
    for(const pose of poses){
      const [id]=pose
      console.log(JSON.stringify(pose))
      await page.evaluate(async([,x,z,a,b])=>{
        walk.waterloo.set({sky:'Clear',minute:780})
        walk.chase.distance=2.7
        if(!await walk.go(x,z,a,b))throw Error('Travel failed')
        walk.chase.place(a,b)
        walk.update(0,true)
        walk.render()
      },pose)
      if(id==='plate')await page.waitForFunction(()=>walk.rooms.active?.group.getObjectByName('ControlFace')!==undefined)
      const start=await sample(id,0,true)
      assert(Math.hypot(start.x-pose[1],start.z-pose[2])<.001&&!start.blocked&&!start.wet)
      if(id==='slide')assert.equal(start.panels,4)
      else assert.equal(start.level,1)
      if(id==='gate')assert(start.readerError<3)
      else if(id!=='slide')assert(start.control&&Number.isFinite(start.angle))
      assert.equal(start.sky,'Clear')
      assert.equal(start.minute,780)
      const {shot,...wideInfo}=await page.evaluate(([,,,,,eye,look])=>{
        const c=walk.chase.camera,copy=c.clone()
        try{
          c.position.set(...eye);c.lookAt(...look);c.updateMatrixWorld(true)
          walk.render()
          return {fov:c.fov,shot:walk.renderer.domElement.toDataURL('image/jpeg',.87)}
        }finally{c.copy(copy);c.updateMatrixWorld(true)}
      },pose)
      save(id+'-wide',shot)
      log.push({pose,...wideInfo})
      if(id==='plate'){
        assert.equal(start.aim,'Press door control')
        const perf=await page.evaluate(()=>{
          const gl=walk.renderer.getContext(),buf=new Uint8Array(4),samples=[]
          for(let i=-5;i<20;i++){
            const t=performance.now()
            walk.render()
            gl.readPixels(480,270,1,1,gl.RGBA,gl.UNSIGNED_BYTE,buf)
            if(i>=0)samples.push(performance.now()-t)
          }
          const {calls,triangles,textures}=walk.info()
          samples.sort((a,b)=>a-b)
          return {p50:samples[9],p95:samples[18],calls,triangles,textures,samples}
        })
        console.log(perf);log.push(perf)
        await page.keyboard.press('p')
        await page.keyboard.press('e')
        await sample('phone',24,true)
        await page.keyboard.press('Escape')
        await sample('return',6)
        await page.keyboard.press('e')
        for(let n=1;n<=36;n++)await sample('use-'+n,1,true)
        await sample('use-198',162,true)
        await sample('use-300',102,true)
        await page.keyboard.press('e')
        await sample('restart-hold',240,true)
        await sample('settled',540,true)
      }else if(id==='slide'){
        await page.keyboard.down('w')
        for(let i=1;i<=48;i++)await sample('approach-'+i,1,i>=18)
        await sample('cross',156,true)
        await page.keyboard.up('w')
        await sample('clear',90,true)
        await page.keyboard.down('s')
        await sample('reverse',210,true)
        await page.keyboard.up('s')
        await sample('outside',90,true)
      }else{
        await page.keyboard.press('e')
        await sample(id+'-try',35,true)
        if(id==='gate'){
          await page.evaluate(()=>{walk.chase.place(1.2798,.51);walk.update(0,true)})
          await page.keyboard.down('a')
          await sample('sidestep',12)
          await page.keyboard.up('a')
          await page.keyboard.down('w')
          await sample('past-posts',66,true)
          await page.keyboard.up('w')
        }
      }
    }
    writeFileSync(resolve(dir,'baseline.json'),JSON.stringify(log,null,2)+'\n')
    const frame=name=>log.find(row=>row.name===name)
    assert.equal(frame('phone').angle,0)
    assert.equal(frame('return').aim,'Press door control')
    assert.equal(Math.abs(frame('use-15').travel),0)
    assert.equal(frame('use-18').travel,-.002)
    assert.equal(Math.abs(frame('use-34').travel),0)
    assert.equal(frame('use-198').angle,1.5)
    assert.equal(frame('restart-hold').angle,1.5)
    assert.equal(frame('settled').angle,0)
    const past=frame('past-posts')
    const [dx,dz]=desk(-3.0325,5.842)
    const depth=-(past.x-dx)*Math.sin(1.2798)-(past.z-dz)*Math.cos(1.2798)
    console.log('PAC distance past gates',depth)
    assert(depth>.30&&!past.blocked)
    assert.equal(frame('approach-23').open,0)
    assert.equal(frame('approach-24').open,.065)
    assert.equal(frame('approach-39').open,1)
    assert.equal(frame('cross').inside,'Arts Lecture Hall')
    assert(!frame('outside').inside&&frame('outside').open===0)
    assert.deepEqual(errors,[])
  }finally{
    try{await browser?.close()}finally{server.kill()}
  }
})
