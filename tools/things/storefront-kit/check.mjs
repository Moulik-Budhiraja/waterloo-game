import {flight} from './flight.mjs'
import {tour,input} from './tour.mjs'
// Lester camera protocol from spec-business-signage-family/measure.mjs
import assert from 'node:assert/strict'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {mkdirSync,writeFileSync} from 'node:fs'
import {resolve,sep} from 'node:path'
import {chromium} from 'playwright-core'
import {withViewBuild} from '../../build.mjs'

assert(['1','2','3'].includes(process.argv[2]))
const out=resolve(process.argv[3])
assert(out!==process.cwd()&&!out.startsWith(process.cwd()+sep))
mkdirSync(out,{recursive:true})
const rows=[],errors=[]
await withViewBuild(out,async root=>{
  const server=spawn(process.execPath,['tools/server.mjs','--view-root',root],{
    env:{...process.env,HOST:'127.0.0.1',PORT:'0'},stdio:['ignore','pipe','inherit']})
  let browser
  try{
    const [line]=await once(server.stdout,'data')
    const url=line.toString().match(/http:\/\/127\.0\.0\.1:\d+\//)[0]+'?qa'
    browser=await chromium.launch({executablePath:chromium.executablePath(),headless:true,
      args:['--mute-audio','--enable-gpu','--use-angle=metal','--ignore-gpu-blocklist']})
    for(const [stage,utc,minute] of [['day','2026-09-17T21:03:00Z',1023],['night','2026-09-18T03:00:00Z',1380]]){
      const page=await browser.newPage({viewport:{width:960,height:540},deviceScaleFactor:1})
      page.on('pageerror',e=>{console.error(e);errors.push(e.message)})
      await page.clock.setFixedTime(new Date(utc))
      await page.route('**/conditions',r=>r.fulfill({json:{clock:Date.parse(utc),report:null}}))
      page.on('console',msg=>{if(msg.type()==='error'){console.error(msg.text().slice(0,500));if(msg.text().includes('Shader Error'))errors.push(msg.text())}})
      await page.addInitScript(()=>{
        let s=12345
        Math.random=()=>((s=(Math.imul(s,1664525)+1013904223)>>>0)/4294967296)
        localStorage.setItem('waterloo.atmosphere.v1',JSON.stringify({sky:'Clear'}))
        const watch=new MutationObserver(()=>{
          if(window.walk&&document.body.classList.contains('ready')){walk.freeze();watch.disconnect()}
        })
        watch.observe(document,{subtree:true,attributes:true,attributeFilter:['class']})
      })
      await page.goto(url,{timeout:180000})
      await page.waitForFunction(()=>{
        if(!document.querySelector('#retry').hidden)throw Error(document.querySelector('#status').textContent)
        return window.walk&&walk.things.ready&&document.body.classList.contains('ready')&&
          +getComputedStyle(document.querySelector('#loading')).opacity===0
      },null,{timeout:240000})
      await page.evaluate(utc=>walk.clockQA.pin(Date.parse(utc),'Clear'),utc)
      if(process.argv[2]==='2'&&process.env.STOREFRONT_INPUT){
        await input(page,stage,out);await page.close();continue
      }
      if(process.argv[2]==='3')await flight(page,stage,out)
      if(process.argv[2]!=='1'){await tour(page,stage,out,rows);await page.close();continue}
      await page.evaluate(async()=>{
        await walk.go(505.5,-601.5,-1.074,-.08)
        walk.chase.distance=2.7
        walk.chase.place(-1.074,-.08)
        walk.update(0,true)
      })
      const diagnostic=await page.evaluate(async()=>{
        if(!window.storefrontQA)throw Error('No storefront adapter')
        await storefrontQA.ready()
        storefrontQA.snapDoor(0)
        walk.render()
        return storefrontQA.contribution()
      })
      console.log(stage,diagnostic)
      writeFileSync(resolve(out,stage+'.json'),JSON.stringify(diagnostic))
      for(const view of ['follow','wide','return','left','right','reverse','closed','half','open','back','shut','bank','animated']){
        const row=await page.evaluate(view=>{
          const c=walk.chase.camera,gl=walk.renderer.getContext(),pixel=new Uint8Array(4)
          const original=c.clone()
          const pins={closed:0,half:.5,open:1,back:.5,shut:0}
          if(view in pins)storefrontQA.snapDoor(pins[view])
          if(view==='bank'||view==='animated')storefrontQA.swap(view==='bank')
          if(['left','right','reverse'].includes(view)){
            const edge=walk.plan.layouts.find(l=>l.b.id===2100280106).edges[0]
            const a=Math.cos(edge.yaw),b=Math.sin(edge.yaw)
            const at=(u,y,v)=>[edge.x+a*u+b*v,13.935+y,edge.z-b*u+a*v]
            const rear=view==='reverse'
            c.position.set(...(rear?at(0,1.6,-1.7):at(view==='left'?-7:2,2,2)))
            c.lookAt(...(rear?at(-1,1.5,.053):at(-3.35,3.42,.7)))
            c.fov=72
          }else if(view in pins||view==='bank'||view==='animated'){
            const edge=walk.plan.layouts.find(l=>l.b.id===2100280106).edges[0]
            const at=(u,y,v)=>[edge.x+Math.cos(edge.yaw)*u+Math.sin(edge.yaw)*v,13.935+y,edge.z-Math.sin(edge.yaw)*u+Math.cos(edge.yaw)*v]
            c.position.set(...at(1.65,1.46,2.35))
            c.lookAt(...at(2.64,1.17,0))
          }else if(view==='wide'){
            if(view==='wide')c.position.set(498,19,-594)
            else c.position.set(475,57,-585)
            c.lookAt(510,15.65,-601)
            c.fov=72
          }
          c.updateProjectionMatrix()
          c.updateMatrixWorld(true)
          const samples=[]
          for(let i=-1;i<2;i++){
            const t=performance.now()
            walk.render()
            gl.readPixels(480,270,1,1,gl.RGBA,gl.UNSIGNED_BYTE,pixel)
            if(i>=0)samples.push(performance.now()-t)
          }
          samples.sort((a,b)=>a-b)
          const {x,y,z,inside,blocked,wet,calls,triangles,textures}=walk.info()
          const result={x,y,z,inside,blocked,wet,calls,triangles,textures,minute:walk.waterloo.value.minute,
            sky:walk.waterloo.value.sky,fov:c.fov,eye:c.position.toArray(),samples,matrix:c.matrixWorld.toArray(),state:storefrontQA.inspect()}
          c.copy(original)
          c.updateMatrixWorld(true)
          return result
        },view)
        rows.push({stage,view,...row})
        console.log(stage,view,row.calls,row.triangles,row.state.q,row.state.yaw)
        await page.screenshot({path:resolve(out,stage+'-'+view+'.png')})
        assert.equal(row.state.banks,1)
        assert.equal(row.state.leaf,1)
        assert(row.state.room)
        assert(Math.abs(row.state.yaw+1.531*row.state.q)<1e-6)
        assert.equal(row.minute,minute)
        assert.equal(row.sky,'Clear')
        assert.ok(!row.blocked&&!row.inside&&!row.wet)
      }
      await page.evaluate(()=>storefrontQA.reset())
      await page.close()
      assert(diagnostic.clear.n>0&&diagnostic.clear.min>=.81&&diagnostic.clear.max<=.83)
      assert(diagnostic.ink.max<=.01&&diagnostic.removed.min>=.99&&diagnostic.duplicate.max<.81)
    }
    assert.deepEqual(errors,[])
    writeFileSync(resolve(out,'baseline.json'),JSON.stringify(rows,null,2)+'\n')
  }finally{
    try{await browser?.close()}finally{server.kill()}
  }
})
