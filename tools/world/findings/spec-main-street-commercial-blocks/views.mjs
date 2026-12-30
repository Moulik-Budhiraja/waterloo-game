// From source run node tools/world/findings/spec-main-street-commercial-blocks/views.mjs ../proof
import assert from 'node:assert/strict'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {mkdirSync,writeFileSync} from 'node:fs'
import {resolve,sep} from 'node:path'
import {chromium} from 'playwright-core'
import {withViewBuild} from '../../../build.mjs'

const out=resolve(process.argv[2])
assert(out!==process.cwd()&&!out.startsWith(process.cwd()+sep))
mkdirSync(out,{recursive:true})
const rows=[],errors=[]
const uptown=process.argv.includes('--uptown')
await withViewBuild(out,async root=>{
  const server=spawn(process.execPath,['tools/server.mjs','--view-root',root],{
    env:{...process.env,HOST:'127.0.0.1',PORT:'0'},stdio:['ignore','pipe','inherit']})
  let browser
  try{
    const [line]=await once(server.stdout,'data')
    const url=line.toString().match(/http:\/\/127\.0\.0\.1:\d+\//)[0]+'?qa'
    browser=await chromium.launch({executablePath:process.env.CHROME_PATH||chromium.executablePath(),headless:true,
      args:['--mute-audio','--enable-gpu','--use-angle=metal','--ignore-gpu-blocklist']})
    for(const [stage,utc,minute] of [['day','2026-09-17T21:03:00Z',1023],['night','2026-09-18T03:00:00Z',1380]]){
      if(uptown&&stage==='night')continue
      const page=await browser.newPage({viewport:{width:960,height:540},deviceScaleFactor:1})
      page.on('pageerror',e=>{console.error(e);errors.push(e.message)})
      await page.clock.setFixedTime(new Date(utc))
      await page.route('**/conditions',r=>r.fulfill({json:{clock:Date.parse(utc),report:null}}))
      page.on('console',msg=>{if(msg.type()==='error')console.error(msg.text().slice(0,500))})
      await page.addInitScript(()=>{
        let s=12345
        Math.random=()=>((s=(Math.imul(s,1664525)+1013904223)>>>0)/4294967296)
        localStorage.setItem('waterloo.atmosphere.v1',JSON.stringify({sky:'Clear'}))
        const watch=new MutationObserver(()=>{
          if(window.walk&&document.body.classList.contains('ready')){walk.freeze();watch.disconnect()}
        })
        watch.observe(document,{subtree:true,attributes:true,attributeFilter:['class']})
      })
      await page.goto(url,{timeout:90000})
      await page.waitForFunction(()=>{
        if(!document.querySelector('#retry').hidden)throw Error(document.querySelector('#status').textContent)
        return window.walk&&walk.things.ready&&document.body.classList.contains('ready')&&
          +getComputedStyle(document.querySelector('#loading')).opacity===0
      },null,{timeout:90000})
      await page.evaluate(async uptown=>{
        const pose=uptown?[1420,400,1.75149585,-.12]:[505.5,-601.5,-1.074,-.08]
        if(!await walk.go(...pose))throw Error('Destination rejected')
        await walk.terrain.loadStart(pose[0],pose[1],410)
        await Promise.all([...walk.terrain.pending.values()])
        await document.fonts.ready
        walk.chase.distance=2.7
        walk.chase.place(pose[2],pose[3])
        walk.update(0,true)
      },uptown)
      for(const view of uptown?['follow','kraft','row','backs']:['follow','wide','left','right','rear','rise1','rise2','rise3']){
        const row=await page.evaluate(view=>{
          const c=walk.chase.camera,gl=walk.renderer.getContext(),pixel=new Uint8Array(4)
          const original=c.clone()
          if(view.startsWith('rise')){
            c.position.set(505.5,[0,original.position.y+17,original.position.y+72,202][Number(view.at(-1))],-601.5)
            c.rotation.set(-Math.PI/2,-1.074,0,'YXZ')
          }else if(['kraft','row','backs'].includes(view)){
            const kraft=view==='kraft',rear=view==='backs'
            c.position.set(...(kraft?[1561,4,400]:rear?[1510,14,477]:[1588,10,482]))
            c.lookAt(...(kraft?[1548.455,2,402.24]:rear?[1540,1,484]:[1566,1,486]))
            c.fov=72
          }else if(view!=='follow'){
            const edge=walk.plan.layouts.find(l=>l.b.id===2100280106).edges[0]
            const a=Math.cos(edge.yaw),b=Math.sin(edge.yaw)
            const at=(u,y,v)=>[edge.x+a*u+b*v,13.935+y,edge.z-b*u+a*v]
            const rear=view==='rear',wide=view==='wide'
            c.position.set(...(rear?at(0,21,-32):wide?at(0,12,20):at(view==='left'?-10:10,2,5)))
            c.lookAt(...at(0,wide?5:rear?4:2,rear?-15.58:0))
            c.fov=72
          }
          c.updateProjectionMatrix()
          c.updateMatrixWorld(true)
          const samples=[]
          for(let i=-2;i<3;i++){
            const t=performance.now()
            walk.render()
            gl.readPixels(480,270,1,1,gl.RGBA,gl.UNSIGNED_BYTE,pixel)
            if(i>=0)samples.push(performance.now()-t)
          }
          samples.sort((a,b)=>a-b)
          const {x,y,z,inside,blocked,wet,calls,triangles,textures}=walk.info()
          const result={x,y,z,inside,blocked,wet,calls,triangles,textures,minute:walk.waterloo.value.minute,
            sky:walk.waterloo.value.sky,fov:c.fov,eye:c.position.toArray(),samples}
          c.copy(original)
          c.updateMatrixWorld(true)
          return result
        },view)
        rows.push({stage,view,...row})
        console.log(stage,view,row.calls,row.triangles,row.eye,row.y,row.sky,row.minute)
        await page.screenshot({path:resolve(out,stage+'-'+view+'.png')})
        assert.equal(row.minute,minute)
        assert.equal(row.sky,'Clear')
        assert.ok(!row.blocked&&!row.inside&&!row.wet)
      }
      await page.close()
    }
    assert.deepEqual(errors,[])
    writeFileSync(resolve(out,'baseline.json'),JSON.stringify(rows,null,2)+'\n')
  }finally{
    try{await browser?.close()}finally{server.kill()}
  }
})
