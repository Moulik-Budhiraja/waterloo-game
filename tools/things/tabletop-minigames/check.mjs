// Play Last Knock and the two control exercises at the Grebel counter in the built game.
// node tools/things/tabletop-minigames/check.mjs OUTPUT [--only=name,name] [--desktop|--touch|--phone]
import {withViewBuild} from '../../build.mjs'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {mkdirSync,writeFileSync} from 'node:fs'
import {join,resolve} from 'node:path'
import {chromium} from 'playwright-core'
import {cases} from './cases.mjs'

const [folder,...flags]=process.argv.slice(2)
if(!folder)throw Error('node tools/things/tabletop-minigames/check.mjs OUTPUT')
const out=resolve(folder),only=flags.find(f=>f.startsWith('--only='))?.slice(7).split(',')
const devices=['desktop','touch','phone'].filter(d=>!flags.some(f=>/^--(desktop|touch|phone)$/.test(f))||flags.includes('--'+d))
mkdirSync(out,{recursive:true})
await withViewBuild(out,async root=>{
  const server=spawn(process.execPath,['tools/server.mjs','--view-root',root],{env:{...process.env,HOST:'127.0.0.1',PORT:'0'},stdio:['ignore','pipe','inherit']})
  let browser
  // A page that never answers fails every case left, and the build is still cleared away.
  const limit=setTimeout(()=>{console.log('Stopped after ten minutes');process.exitCode=1;void browser?.close();server.kill()},600000)
  try{
    const [line]=await once(server.stdout,'data'),url=line.toString().match(/http:\/\/127\.0\.0\.1:\d+\//)[0]
    browser=await chromium.launch({channel:'chrome',headless:true,args:['--mute-audio','--enable-gpu',...process.platform==='darwin'?['--use-angle=metal']:[]]})
    const report=[]
    for(const device of devices){
      const game=await start(browser,url,device)
      for(const [name,run] of Object.entries(cases)){
        if(only?!only.includes(name):run.on&&!run.on.includes(device))continue
        const began=Date.now(),row={device,name,ok:true}
        try{row.result=await run(game)}catch(e){row.ok=false;row.error=e.message;await game.shot(name+'-failed').catch(()=>{});row.state=await game.see().catch(()=>null)}
        row.errors=game.errors.splice(0)
        if(row.errors.length)row.ok=false
        report.push(row)
        console.log((row.ok?'ok   ':'FAIL ')+device+' '+name+' '+((Date.now()-began)/1000).toFixed(1)+' s'+(row.ok?'':' '+(row.error??row.errors.join(' | '))))
      }
      await game.context.close()
    }
    writeFileSync(join(out,'report.json'),JSON.stringify(report,null,1))
    if(report.some(r=>!r.ok))process.exitCode=1
  }finally{clearTimeout(limit);await browser?.close();server.kill()}
})

async function start(browser,url,device){
  const phone=device==='phone',touch=device!=='desktop'
  const context=await browser.newContext({viewport:phone?{width:430,height:820}:{width:960,height:540},deviceScaleFactor:1,
    hasTouch:touch,isMobile:touch,timezoneId:'America/Toronto',locale:'en-CA'})
  const page=await context.newPage(),errors=[],epoch=Date.parse('2026-10-06T16:00:00Z')
  page.setDefaultTimeout(90000)
  page.on('pageerror',e=>errors.push(String(e)))
  page.on('response',r=>{if(r.status()>=400)errors.push(r.status()+' '+r.url())})
  await page.route('**/conditions',r=>r.fulfill({json:{clock:epoch,report:null}}))
  await page.addInitScript(epoch=>{
    Date.now=()=>epoch
    let s=421
    Math.random=()=>((s=(Math.imul(1664525,s)+1013904223)>>>0)/4294967296)
    localStorage.setItem('waterloo.atmosphere.v1',JSON.stringify({minute:720,sky:'Clear'}))
  },epoch)
  await page.goto(url+'?qa')
  await page.waitForFunction(()=>window.walk&&walk.things.ready&&document.body.classList.contains('ready')&&getComputedStyle(document.querySelector('#loading')).opacity==='0')
  await page.evaluate(async()=>{
    walk.freeze();await document.fonts.ready
    walk.waterloo.set({sky:'Clear',minute:720})
    const [x,z]=walk.tabletopQA.start()
    await walk.go(x,z,2.505421,.48)
    const room=walk.rooms.load(walk.plan.layouts.find(l=>l.b.id===43250610),2)
    await room.ready
    walk.rooms.enter(room)
    walk.p.teleport(x,room.y,z,2.505421);walk.update(0,true)
    for(let i=0;i<50&&!walk.tabletopQA.observe().partner;i++){walk.update(.05);await new Promise(r=>setTimeout(r,20))}
    await walk.tabletopQA.ready()
  }).catch(async e=>{
    await page.screenshot({path:join(out,device+'-setup-failed.png')})
    const near=await page.evaluate(()=>({...walk.tabletopQA.observe(),room:[walk.rooms.active?.l.b.id,walk.rooms.active?.level],
      people:walk.city.crowd.selected.filter(r=>Math.hypot(r.x+301.82,r.z-365.8)<1.5).map(r=>[r.id,r.x,r.y,r.z])}))
    throw Error(e.message+' '+JSON.stringify(near)+' '+errors.join(' | '))
  })
  const cdp=touch?await context.newCDPSession(page):undefined
  const see=()=>page.evaluate(()=>walk.tabletopQA.observe())
  const save=(name,url)=>writeFileSync(join(out,device+'-'+name+'.png'),Buffer.from(url.split(',')[1],'base64'))
  const middle=async id=>{const b=await page.locator('#'+id).boundingBox();if(!b)throw Error('#'+id+' is not on screen');return [b.x+b.width/2,b.y+b.height/2]}
  const fingers=new Map()
  const finger=async(type,key,x,y)=>{
    if(type==='touchEnd')fingers.delete(key);else fingers.set(key,{x,y,id:key})
    await cdp.send('Input.dispatchTouchEvent',{type,touchPoints:[...fingers.values()]})
  }
  const game={context,page,errors,touch,device,see,
    call:(name,...args)=>page.evaluate(([name,args])=>walk.tabletopQA[name](...args),[name,args]),
    to:t=>page.evaluate(t=>walk.tabletopQA.advanceTo(t),t),
    // The page as the player sees it, readouts and prompts included.
    async shot(name){await page.evaluate(()=>{walk.render()});await page.screenshot({path:join(out,device+'-'+name+'.png')})},
    async wide(name,eye=[-302.630115,6.73,363.132451],target=[-302.244344,5,365.555688]){
      save(name,await page.evaluate(([eye,target])=>{
        const c=walk.chase.camera,old=c.clone()
        c.fov=65;c.position.set(...eye);c.lookAt(...target);c.updateProjectionMatrix();c.updateMatrixWorld()
        walk.render()
        const url=walk.renderer.domElement.toDataURL('image/png')
        c.copy(old);c.updateProjectionMatrix();c.updateMatrixWorld()
        return url
      },[eye,target]))
    },
    // A readout row as it is drawn, with its label unless there was no room for one.
    async reads(text){
      await page.waitForFunction(t=>[...document.querySelectorAll('.readout-extra')].some(n=>[...n.children].map(c=>c.textContent).filter(Boolean).join(' ')===t),text,{timeout:5000})
        .catch(async()=>{throw Error('no readout '+text+' in '+JSON.stringify(await page.locator('.readout-extra').allTextContents()))})
    },
    seen:selector=>page.evaluate(q=>{const n=document.querySelector(q);return !!n&&n.checkVisibility({visibilityProperty:true})&&!!n.textContent.trim()},selector),
    // Play on for a moment, leaving time for a room that is being read.
    arrive:seconds=>page.evaluate(async s=>{for(let t=0;t<s;t+=.05){walk.update(.05);await new Promise(r=>setTimeout(r,10))}},seconds),
    async speak(locale){
      // A notice left over from the last language would stay as it is through the restart.
      if(await page.evaluate(()=>document.documentElement.lang)!==locale)await game.arrive(4.5)
      await page.evaluate(async locale=>{
        if(document.documentElement.lang===locale)return
        walk.things.stop();localStorage.setItem('waterloo.thing.1.localized-text-system',JSON.stringify({version:1,data:{locale,text:1,subtitle:1}}))
        await walk.things.restart()
      },locale)
      await game.arrive(.5);await game.call('ready')
      if(await page.evaluate(()=>document.documentElement.lang)!==locale)throw Error('still not '+locale)
    },
    // The context action: E, or the button under a finger.
    async act(down){
      if(!touch)await page.keyboard[down?'down':'up']('KeyE')
      else if(down)await finger('touchStart',1,...await middle('act'))
      else await finger('touchEnd',1)
    },
    async tapAct(at){await game.act(true);await game.to(at+.05);await game.act(false)},
    // The cursor: the mouse, or a finger drawn over the canvas.
    async aim(u,v){
      const [x,y]=await page.evaluate(([u,v])=>walk.tabletopQA.screen(u,v),[u,v])
      if(!touch){await page.mouse.move(x,y);return}
      await finger('touchStart',2,x+6,y+6);await finger('touchMove',2,x,y);await finger('touchEnd',2)
    },
    async primary(down){
      if(!touch)await page.mouse[down?'down':'up']()
      else if(down)await finger('touchStart',3,...await middle('primary'))
      else await finger('touchEnd',3)
    },
    // One push to a side: a key, or the stick.
    async push(x,down){
      if(!touch){await page.keyboard[down?'down':'up'](x>0?'KeyD':'KeyA');return}
      if(!down){await finger('touchEnd',4);return}
      const b=await page.locator('#stick').boundingBox(),cx=b.x+b.width/2,cy=b.y+b.height/2
      await finger('touchStart',4,cx,cy);await finger('touchMove',4,cx+x*b.width*.45,cy)
    }}
  return game
}
