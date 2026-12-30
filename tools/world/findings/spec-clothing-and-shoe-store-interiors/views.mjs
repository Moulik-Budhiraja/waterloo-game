// Node 24, from source. Capture pre-adoption views only, in an external folder.
import assert from 'node:assert/strict'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {mkdirSync,realpathSync,writeFileSync} from 'node:fs'
import {resolve,sep} from 'node:path'
import {chromium} from 'playwright-core'
import {withViewBuild} from '../../../build.mjs'

const out=resolve(process.argv[2])
mkdirSync(out,{recursive:true})
assert(!(realpathSync(out)+sep).startsWith(realpathSync('.')+sep))
const poses=[
  {name:'fold',id:8034219415,feet:[-.85,1.304,-1,.28],
    wide:[-1.18,2.74,4.19,.29,1,1.2,72],detail:[-.38,1.47,1.28,.483,1.079,1.28,56],
    flight:[.29,96,1.21,.29,1,1.2,55]},
  {name:'rail',id:1654542145,feet:[-6.7,4.724,-1,.19],
    wide:[-8.94,2.88,7.67,-5.3,.98,4,76]},
  {name:'front',id:1654542145,feet:[-6.85,7,2,.18],
    wide:[-9.75,2.84,6.99,-6.85,1,8.6,78]}
]
const results=[],errors=[]
await withViewBuild(out,async root=>{
  const server=spawn(process.execPath,['tools/server.mjs','--view-root',root],{
    env:{...process.env,HOST:'127.0.0.1',PORT:'0'},stdio:['ignore','pipe','inherit']})
  let browser
  try{
    const [line]=await once(server.stdout,'data')
    const url=line.toString().match(/http:\/\/127\.0\.0\.1:\d+\//)[0]+'?qa'
    browser=await chromium.launch({channel:'chrome',headless:true,
      args:['--mute-audio','--enable-gpu','--use-angle=metal','--ignore-gpu-blocklist']})
    const page=await browser.newPage({viewport:{width:960,height:540},deviceScaleFactor:1,locale:'en-CA',timezoneId:'America/Toronto'})
    page.on('pageerror',e=>{console.error(e);errors.push(e.message)})
    const utc='2026-10-06T17:00:00Z'
    await page.clock.setFixedTime(new Date(utc))
    await page.route('**/conditions',r=>r.fulfill({json:{clock:Date.parse(utc),report:null}}))
    await page.addInitScript(()=>{
      let s=421
      Math.random=()=>((s=(Math.imul(s,1664525)+1013904223)>>>0)/4294967296)
      localStorage.setItem('waterloo.atmosphere.v1',JSON.stringify({sky:'Clear',minute:780}))
      const watch=new MutationObserver(()=>{
        if(window.walk&&document.body.classList.contains('ready')){walk.freeze();watch.disconnect()}
      })
      watch.observe(document,{subtree:true,attributes:true,attributeFilter:['class']})
    })
    await page.goto(url)
    await page.waitForFunction(()=>{
      if(!document.querySelector('#retry').hidden)throw Error(document.querySelector('#status').textContent)
      return window.walk&&walk.things.ready&&document.body.classList.contains('ready')&&
        +getComputedStyle(document.querySelector('#loading')).opacity===0
    },null,{timeout:90000})
    const place=pose=>page.evaluate(async({id,feet:[u,v,q,pitch]})=>{
        const w=walk,l=w.plan.layouts.find(l=>l.b.id===id),door=l.doors[0]
        w.waterloo.set({minute:780,sky:'Clear'})
        if(!await w.go(door.x,door.z,door.yaw,.14))throw Error('travel')
        const r=w.rooms.load(l,1)
        await r.ready
        await document.fonts.ready
        const [x,z]=r.world(u,v),yaw=r.yaw+q*Math.PI/2
        w.rooms.enter(r)
        w.p.teleport(x,r.y,z,yaw)
        w.chase.distance=4.5
        w.chase.place(yaw,pitch)
        w.update(0,true)
        const args=[w.p,w.chase,w.rooms,w.site,w.crowd]
        return {id:w.rooms.active?.l.b.id,level:w.rooms.active?.level,door:[door.x,door.z,door.yaw],
          offers:w.life.candidates(...args).map(o=>o.label),winner:w.life.offer(...args)?.label,
          prompt:document.querySelector('#act').innerText}
      },pose)
    for(const pose of poses){
      const start=await place(pose)
      console.log(pose.name,start)
      for(const view of ['chase','wide','detail','flight']){
        if(view!=='chase'&&!pose[view])continue
        const row=await page.evaluate(frame=>{
          const w=walk,r=w.rooms.active,c=w.chase.camera,old=c.clone()
          const at=(u,y,v)=>{const [x,z]=r.world(u,v);return [x,r.y+y,z]}
          try{
            if(frame){
              c.position.set(...at(...frame))
              c.lookAt(...at(...frame.slice(3)))
              c.fov=frame[6]
              c.updateProjectionMatrix()
              c.updateMatrixWorld(true)
            }
            const measures=[]
            for(let i=0;i<2;i++){
              w.render()
              const {calls,triangles}=w.info()
              measures.push([calls,triangles])
            }
            const {x,y,z,yaw,pitch,blocked,wet}=w.info()
            return {x,y,z,yaw,pitch,blocked,wet,measures,minute:w.waterloo.value.minute,
              sky:w.waterloo.value.sky,fov:c.fov,eye:c.position.toArray()}
          }finally{c.copy(old);c.updateMatrixWorld(true)}
        },pose[view])
        results.push({pose,view,start,...row})
        console.log(view,row)
        await page.screenshot({path:resolve(out,pose.name+'-'+view+'.png')})
      }
    }
    writeFileSync(resolve(out,'views.json'),JSON.stringify(results,null,2)+'\n')
    assert.deepEqual(errors,[])
    for(const r of results){
      assert.equal(r.start.id,r.pose.id)
      assert.equal(r.start.level,1)
      assert.equal(r.minute,780)
      assert.equal(r.sky,'Clear')
      assert(!r.blocked&&!r.wet,r.pose.name)
      assert.deepEqual(r.measures[0],r.measures[1])
    }
  }finally{
    try{await browser?.close()}finally{server.kill()}
  }
})
