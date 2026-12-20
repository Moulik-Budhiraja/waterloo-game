// Measure existing built views. Pass an external, disposable output directory.
import {withViewBuild} from '../../../build.mjs'
import {prime,settle} from '../../../../src/things/capture-harness/browser.mjs'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {mkdirSync,writeFileSync} from 'node:fs'
import {resolve,isAbsolute} from 'node:path'
import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'

const out=process.argv[2]
assert(isAbsolute(out)&&resolve(out)!==process.cwd()&&!resolve(out).startsWith(process.cwd()+'/'))
mkdirSync(out,{recursive:true})
const sites=[
  ['local',[85.053,-446.389,.48830654,-.18]],
  ['back',[83.388,-449.524,-2.65328611,-.18]],
  ['mixed',[47.608,-426.610,.48830654,-.18]],
  ['street',[67.185,-295.369,-2.48869633,-.18]],
  ['rain',[85.053,-446.389,.48830654,-.18]],
]
await withViewBuild(out,async root=>{
  const server=spawn(process.execPath,['tools/server.mjs','--view-root',root],{
    env:{...process.env,HOST:'127.0.0.1',PORT:'0'},stdio:['ignore','pipe','inherit']})
  let browser
  try{
    const [line]=await once(server.stdout,'data')
    const url=line.toString().match(/http:\/\/127\.0\.0\.1:\d+\//)[0]+'?qa'
    browser=await chromium.launch({channel:'chrome',headless:true,
      args:['--mute-audio','--enable-gpu','--use-angle=metal','--ignore-gpu-blocklist']})
    for(const [id,pose] of sites){
      if(process.argv.length>3&&!process.argv.slice(3).includes(id))continue
      const page=await browser.newPage({viewport:{width:960,height:540},deviceScaleFactor:1})
      const errors=[]
      page.on('pageerror',e=>errors.push(String(e)))
      const wet=id==='rain'
      const c={when:'2026-12-17T'+(wet?'20:16':'08:16')+':00-05:00',seed:1262,sky:wet?'Rain':'Clear',wait:[],pose}
      await page.route('**/conditions',r=>r.fulfill({json:{clock:Date.parse(c.when),report:null}}))
      await page.addInitScript(prime,c)
      page.setDefaultTimeout(90000)
      await page.goto(url)
      await page.waitForFunction(()=>{
        if(!document.querySelector('#retry').hidden)throw Error(document.querySelector('#status').textContent)
        return window.walk?.things.ready&&walk.navigation?.ready&&document.body.classList.contains('ready')&&
          getComputedStyle(document.querySelector('#loading')).opacity==='0'
      })
      const setup=await page.evaluate(settle,c)
      const record=async (name,eye=null)=>{
        const {jpeg,...data}=await page.evaluate(eye=>{
          const w=walk,cam=w.chase.camera
          if(eye){
            cam.position.fromArray(eye)
            if(eye.length===4)cam.rotation.set(-Math.PI/2,eye[3],0,'YXZ')
            else cam.lookAt(...eye.slice(3))
            cam.updateMatrixWorld()
          }
          const frames=[]
          for(let i=0;i<2;i++){
            w.render()
            const {calls,triangles}=w.renderer.info.render
            frames.push([calls,triangles])
          }
          const jpeg=w.renderer.domElement.toDataURL('image/jpeg',.94).split(',')[1]
          return {eye:cam.position.toArray(),frames,jpeg}
        },eye)
        writeFileSync(resolve(out,name+'.jpg'),Buffer.from(jpeg,'base64'))
        console.log(name,JSON.stringify(data))
      }
      console.log(id,JSON.stringify(setup))
      await record(id)
      if(id==='local'){
        const result=await page.evaluate(()=>{
          const w=walk,s=w.transit.shift
          const checks=[[83.941,-447.807],[87.009,-447.541],[85.818,-446.908],[87.29,-447.01]].map(([x,z])=>{
            const y=w.plan.floor(x,z)
            return [x,z,y,w.phys.blocked(x,y+.2,z),w.phys.wet(x,z)]
          })
          const baseline=s.now,rows=[]
          const read=()=>rows.push([s.now,s.boarding()?.id??null,s.connection()?.id??null])
          read()
          try{
            s.now=29775
            read()
            s.full.add(4235941)
            read()
            s.full.delete(4235941)
            s.cancelled.add(4235941)
            read()
            s.cancelled.delete(4235941)
            read()
            s.now=29820
            read()
          }finally{
            s.now=baseline
            s.full.delete(4235941)
            s.cancelled.delete(4235941)
          }
          return {checks,rows}
        })
        console.log(JSON.stringify(result))
        assert.deepEqual(result.checks.map(p=>p.slice(3)),[[true,false],[false,false],[false,false],[false,false]])
        assert.deepEqual(result.rows,[[29760,null,4235941],[29775,4235941,4235941],
          [29775,null,4235942],[29775,null,4235942],[29775,4235941,4235941],[29820,null,4235942]])
        await record('wide',[78,16,-420,90,7,-447])
        for(const y of [24.075706,79.075706,202]){
          await record('flight-'+y,[85.053,y,-446.389,.48830654])
        }
        await record('flag',[85.066,9.385,-446.366,84.221,9.385,-447.956])
        await record('case',[84.606,8.005,-447.231,84.221,8.005,-447.956])
        // Exercise the current inspection camera on an empty mount. No new in-game action.
        const inspection=await page.evaluate(()=>{
          const w=walk,view=w.chase.detail
          w.update(0,true)
          view.look({x:84.22113555,y:8.00493578,z:-447.95551276,
            yaw:.48830654,width:.32,height:.56,seconds:8},w.p)
          for(let i=0;i<24;i++)w.update(1/60)
          return {blend:view.blend,eye:w.chase.camera.position.toArray(),fov:w.chase.camera.fov}
        })
        console.log('case camera fixture',JSON.stringify(inspection))
        assert.equal(inspection.blend,1)
        assert(Math.abs(inspection.fov-49.824)<.002)
        await record('inspection')
        await page.evaluate(()=>{
          walk.chase.detail.release()
          for(let i=0;i<15;i++)walk.update(1/60)
          if(walk.chase.detail.blend!==0)throw Error('Inspection camera did not return')
        })
        await page.evaluate(settle,c)
      }
      if(id==='local'||id==='rain'){
        const walkFor=async (key,ticks)=>{
          if(key)await page.keyboard.down(key)
          const report=await page.evaluate(ticks=>{
            for(let i=0;i<ticks;i++)walk.update(1/60)
            const {x,y,z,blocked,wet}=walk.info()
            return {x,y,z,blocked,wet,grounded:walk.p.grounded}
          },ticks)
          if(key)await page.keyboard.up(key)
          console.log(id,key||'idle',ticks,report)
          assert(report.grounded&&!report.blocked&&!report.wet)
          return Math.hypot(report.x-pose[0],report.z-pose[1])
        }
        await walkFor('d',12)
        assert(await walkFor(null,18)>.30)
        await record(id+'-step')
        await walkFor('a',12)
        assert(await walkFor(null,18)<.01)
        await record(id+'-return')
      }
      await page.close()
      assert.deepEqual(errors,[])
    }
  }finally{
    try{await browser?.close()}finally{server.kill()}
  }
})
