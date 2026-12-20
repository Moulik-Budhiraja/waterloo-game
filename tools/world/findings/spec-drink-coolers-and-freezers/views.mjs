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
// Same private build and capture procedure as the retail shelving probe.
// Coordinates are room u, height above floor, room v for recording cameras.
const poses=[
  {name:'pull',id:39606058,feet:[3.90,7.911,-1,.16],
    wide:[2.64,2.32,9.2,5.398,1.1,7.148,64],
    detail:[4.52,1.095,7.911,5.398,1.095,7.911,55],
    flight:[5.398,96,7.149,5.398,1.095,7.148,55]},
  {name:'wall',id:39606068,feet:[.041,-5.7385,0,.19],
    wide:[-2.569,2.63,-3.58,.041,1.08,-6.718,76]},
  {name:'dairy',id:225058918,feet:[-18.388,-21.5415,0,.18],
    wide:[-14.94,3.43,-17.80,-18.388,1.1,-22.536,73]},
  {name:'well',id:225058918,feet:[-19.486,-14.6445,0,.38],
    wide:[-16.45,3.4,-13.84,-19.486,.96,-15.921,74]},
  {name:'pick',id:39606058,feet:[4.25,7.74,-1,.12],
    wide:[2.64,2.32,9.2,5.398,1.1,7.148,64]}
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
    page.setDefaultTimeout(90000)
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
            // The first render after travel may still include the old pass.
            const samples=[]
            while(samples.length<8){
              w.render()
              const {calls,triangles}=w.info()
              const previous=samples.at(-1)
              samples.push([calls,triangles])
              if(previous?.[0]===calls&&previous[1]===triangles)break
            }
            const {x,y,z,yaw,pitch,blocked,wet}=w.info()
            return {x,y,z,yaw,pitch,blocked,wet,samples,minute:w.waterloo.value.minute,
              sky:w.waterloo.value.sky,fov:c.fov,eye:c.position.toArray(),date:[w.waterloo.value.year,w.waterloo.value.month,w.waterloo.value.day]}
          }finally{c.copy(old);c.updateMatrixWorld(true)}
        },pose[view])
        results.push({pose,view,start,...row})
        console.log(view,row)
        await page.screenshot({path:resolve(out,pose.name+'-'+view+'.png')})
      }
    }
    // Replay the same key sequence only after the frozen camera baselines.
    const actions=[]
    async function sample(stage){
      const state=await page.evaluate(()=>{
        const w=walk,{cash,item,history}=w.city.state.data
        return {cash,item:item?.type,left:item?.left,history:history[0],room:w.rooms.active?.l.b.id,
          prompt:document.querySelector('#act').innerText}
      })
      actions.push({stage,...state})
    }
    const tick=n=>page.evaluate(n=>{for(let i=0;i<n;i++)walk.update(1/60);walk.render()},n)
    for(const pose of [poses[1],poses[4]]){
      await place(pose)
      await tick(1)
      await sample(pose.name+' before')
      await page.keyboard.down('e')
      await tick(1)
      await sample(pose.name+' down')
      await page.keyboard.down('e')
      await tick(29)
      await page.keyboard.up('e')
      await tick(30)
      await sample(pose.name+' up')
    }
    await place(poses[2])
    await sample('away')
    await page.close()
    console.log(actions)
    writeFileSync(resolve(out,'actions.json'),JSON.stringify(actions,null,2)+'\n')
    writeFileSync(resolve(out,'views.json'),JSON.stringify(results,null,2)+'\n')
    assert.deepEqual(errors,[])
    assert.deepEqual(actions.map(a=>a.cash),[45,45,45,45,43,43,43])
    assert(actions.slice(4).every(a=>a.item==='drink'&&a.left===3))
    assert.equal(actions.at(-1).room,225058918)
    for(const r of results){
      assert.equal(r.start.id,r.pose.id)
      assert.equal(r.start.level,1)
      assert.deepEqual(r.date,[2026,10,6])
      assert.equal(r.minute,780)
      assert.equal(r.sky,'Clear')
      assert(!r.blocked&&!r.wet,r.pose.name)
      assert.deepEqual(r.samples.at(-2),r.samples.at(-1))
    }
  }finally{
    try{await browser?.close()}finally{server.kill()}
  }
})
