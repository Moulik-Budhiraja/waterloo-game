// From source with Node 24, pass an existing external output folder and a free port.
import {withViewBuild} from '../../../build.mjs'
import {chromium} from 'playwright-core'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {writeFileSync} from 'node:fs'
import {join} from 'node:path'
const [out,port]=process.argv.slice(2)
await withViewBuild(out,async root=>{
  const server=spawn(process.execPath,['tools/server.mjs','--view-root',root],{env:{...process.env,PORT:port},stdio:['ignore','pipe','inherit']})
  let browser
  try{
    await Promise.race([once(server.stdout,'data'),once(server,'exit').then(()=>{throw Error('server failed')})])
    browser=await chromium.launch({executablePath:chromium.executablePath(),args:['--use-angle=metal','--enable-gpu','--mute-audio']})
    const page=await browser.newPage({viewport:{width:960,height:540},deviceScaleFactor:1,timezoneId:'America/Toronto'})
    page.on('pageerror',e=>console.error(e))
    page.on('console',m=>{if(m.type()==='error')console.error(m.text().slice(0,350))})
    page.setDefaultTimeout(90000)
    const clock=Date.parse('2026-10-06T16:00:00Z')
    await page.route('**/conditions',r=>r.fulfill({json:{clock,report:null}}))
    await page.addInitScript(epoch=>{
      Date.now=()=>epoch
      let seed=421
      Math.random=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296)
      localStorage.setItem('waterloo.atmosphere.v1',JSON.stringify({minute:720,sky:'Clear'}))
    },clock)
    await page.goto('http://127.0.0.1:'+port+'/?qa')
    await page.waitForFunction(()=>window.walk&&document.body.classList.contains('ready')&&getComputedStyle(document.querySelector('#loading')).opacity==='0')
    await page.evaluate(async()=>{
      const w=walk
      w.freeze()
      await document.fonts.ready
      w.waterloo.set({sky:'Clear',minute:720})
      await w.go(-460,-607,0,.3)
      const room=w.rooms.load(w.plan.layouts.find(l=>l.b.ref==='CIF'),1)
      await room.ready
      w.rooms.enter(room)
    })
    for(const pose of [['aisle',60.19,25.16,-Math.PI/2,.34],['pinch',63.93,14.033,-Math.PI/2,.28],['rack',63.50,17.595,-Math.PI/2,.28],['belt',49.90,14.096,Math.PI/2,.36]]){
      const result=await page.evaluate(([name,u,v,angle,pitch])=>{
        const w=walk,r=w.rooms.active,c=w.chase.camera,[x,z]=r.world(u,v),yaw=r.yaw+angle
        w.p.teleport(x,r.y,z,yaw)
        w.chase.place(yaw,pitch)
        w.update(0,true)
        w.render()
        const pic=()=>w.renderer.domElement.toDataURL('image/png').split(',')[1]
        const info=w.info(),close=pic(),prev=c.clone(),offer=w.life.offer(w.p,w.chase,w.rooms,w.site,w.crowd)?.label??null
        const at=(a,b,h)=>{const [X,Z]=r.world(a,b);return [X,r.y+h,Z]}
        const eye=at(58.8,20.4,3.55),aim=at(62.6,25,1)
        c.position.set(...eye);c.lookAt(...aim);c.updateMatrixWorld()
        w.render()
        const wide=pic(),cost=w.info()
        c.copy(prev)
        const winner=w.controls.arbitration?.service.current().interact?.key??null
        const {year,month,day,minute,sky}=w.waterloo.value
        return {name,info,offer,winner,eye,aim,cost,year,month,day,minute,sky,close,wide}
      },pose)
      for(const key of ['close','wide']){
        writeFileSync(join(out,result.name+'-'+key+'.png'),Buffer.from(result[key],'base64'))
        delete result[key]
      }
      if(result.info.blocked){
        console.log(JSON.stringify({...result,skipped:'blocked stance'}))
        continue
      }
      result.settled=await page.evaluate(()=>{
        for(let i=0;i<20;i++)walk.update(.05)
        return {info:walk.info(),grounded:walk.p.grounded,winner:walk.controls.arbitration?.service.current().interact?.key??null}
      })
      await page.keyboard.down('e')
      await page.evaluate(()=>walk.update(.05))
      await page.keyboard.up('e')
      Object.assign(result,await page.evaluate(()=>{
        for(let i=0;i<20;i++)walk.update(.05)
        return {after:walk.info(),action:walk.controls.activity?.read().action??null}
      }))
      console.log(JSON.stringify(result))
    }
  }finally{server.kill();await browser?.close()}
})
