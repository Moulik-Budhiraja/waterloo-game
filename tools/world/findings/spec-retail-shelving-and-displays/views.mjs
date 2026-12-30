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
  {name:'aisle',id:39606068,feet:[-2.27,-.339,-1,.23],
    wide:[-2.569,2.87,3.9,-1.373,1,-.339,71],detail:[-2.027,1.01,-.339,-1.76,.92,-.339,56],
    flight:[-1.373,96,-.338,-1.373,1,-.339,55]},
  {name:'till',id:39606068,feet:[-.36,6.578,1,.21],
    wide:[1.03,2.67,4.22,-1.616,1.1,6.578,74]},
  {name:'grocer',id:225058918,feet:[-20.6045,-2.189,1,.24],
    wide:[-20.6045,3.46,5.3,-22.149,1,-2.189,72]},
  {name:'gate',id:225058919,feet:[-1.84407,29.75,2,.14],
    wide:[-4.95,3.38,28.5,-1.84407,1,32.317425,71]}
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
    for(const pose of poses.slice(0,2)){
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
    await place(poses[3])
    await sample('away')
    await page.close()
    console.log(actions)
    writeFileSync(resolve(out,'actions.json'),JSON.stringify(actions,null,2)+'\n')
    writeFileSync(resolve(out,'views.json'),JSON.stringify(results,null,2)+'\n')
    assert.deepEqual(errors,[])
    assert.deepEqual(actions.map(a=>a.cash),[45,45,45,45,42,42,42])
    assert(actions.slice(4).every(a=>a.item==='snack'&&a.left===2))
    assert.equal(actions.at(-1).room,225058919)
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
