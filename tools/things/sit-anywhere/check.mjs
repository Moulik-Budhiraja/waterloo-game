// From source, pass a fresh external output directory. This runs ordinary inputs on frozen game views.
import {withViewBuild} from '../../build.mjs'
import {select} from '../capture-harness/schema.mjs'
import {prime,settle,draw} from '../../../src/things/capture-harness/browser.mjs'
import {chromium} from 'playwright-core'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {join,sep} from 'node:path'
import {mkdirSync,realpathSync,writeFileSync} from 'node:fs'
import {createCanvas,loadImage} from '@napi-rs/canvas'
import assert from 'node:assert/strict'

const out=process.argv[2]
const parent=realpathSync(join(out,'..'))+sep
assert(!parent.startsWith(realpathSync('.')+sep),'Choose an output directory outside source')
mkdirSync(out)
const summer='2026-07-16T12:00:00-04:00'
const cases=[
 ['bench',[37.20973230972723,42.02292282666313,.8849697571206094,.78],[39,11,46],[.436,.71],summer,'Clear'],
 ['leaf',[16.7394621138749,67.6884327979255,1.7309163268,.18],[20,10,71],[.83,.65],summer,'Clear'],
 ['yellow',[20.1683224547,82.83550567565,-1.4106763268,.78],[18,10,86],[-.7,.71],summer,'Clear'],
 ['silver',[26.3741073118,80.6177062466,1.7309163268,.78],[29,10,84],[.8,.71],summer,'Clear'],
 ['steps',[-13.2,105,-Math.PI/2,.99],[-15,8,109],[-.71,.59],summer,'Clear'],
 ['grass',[-705,-694,0,1.03],[-702,20,-690],[.56,.61],summer,'Clear']
]
await withViewBuild(out,async root=>{
 const server=spawn(process.execPath,['tools/server.mjs','--view-root',root],{env:{...process.env,HOST:'127.0.0.1',PORT:'0'},stdio:['ignore','pipe','inherit']})
 let browser
 try{
  const [line]=await once(server.stdout,'data')
  browser=await chromium.launch({executablePath:chromium.executablePath(),headless:true,args:['--mute-audio','--enable-gpu','--use-angle=metal','--ignore-gpu-blocklist']})
  const seatReplay={async reset(name,overrides={}){
   const view=overrides.view??({B:'bench',S:'steps',G:'grass'}[name]??'bench')
   const [,pose,at,angles,when,sky]=cases.find(c=>c[0]===view)
   const c=select('design/specs/capture-harness.md','quad')
   c.wait.push('environment-state/published')
   Object.assign(c,{ticks:1,seed:17,inputs:[],stills:[0],level:'ground',pose,when,sky,
    fixtures:{'game-clock':{instant:Date.parse(when)},'environment-state':{global:{sky,wind:[5,0]}}},
    cameras:[{id:'close',type:'player'},{id:'wide',type:'fixed',at,angles}]})
   const page=await browser.newPage({viewport:{width:960,height:540},deviceScaleFactor:1,locale:'en-CA',timezoneId:'America/Toronto',hasTouch:name==='touch',reducedMotion:'reduce'})
   const errors=[]
   page.setDefaultTimeout(360000)
   page.on('pageerror',e=>{console.error(e);errors.push(String(e))})
   try{
    await page.route('**/conditions',r=>r.fulfill({json:{clock:Date.parse(when),report:null}}))

    await page.addInitScript(()=>{window.elapsedNow=performance.now.bind(performance)})
    await page.addInitScript(prime,c)
    await page.goto(line.toString().match(/http:\/\/127\.0\.0\.1:\d+\//)[0]+'?qa')
    await page.waitForFunction(()=>{
     if(!document.querySelector('#retry').hidden)throw Error(document.querySelector('#status').textContent)
     return window.walk?.things.ready&&document.body.classList.contains('ready')&&getComputedStyle(document.querySelector('#loading')).opacity==='0'
    },null,{timeout:360000})
    const {fixtures,...setup}=await page.evaluate(settle,c)
    const {level,minute,sky:actual}=setup
    assert.equal(level,'ground')
    assert.equal(actual,sky)
    assert.equal(minute,720)
    await page.evaluate(()=>{
      const {p,life,avatar,controls}=walk
      if(!avatar.body||!life.bench)throw Error('Missing player binding or seating service')
      p.heading=walk.chase.yaw
      const start=p.elapsed
      window.initial=controls.arbitration.service.registered
      window.A=walk.site.points.at(p.x,p.z)?.find(q=>Math.abs(q.x-36.02867085)<.001)
      window.oldBench=life.bench
      window.saved=life.occupancy
      window.events=[]
      window.inputs=[]
      life.bench.subscribe(e=>events.push({...e,time:(e.time-start)*1000}))
      controls.arbitration.service.subscribe(e=>{if(e.serial)inputs.push([e.event,e.serial,e.reason])})
      window.advanceSeat=ms=>{
        let left=ms-(p.elapsed-start)*1000
        while(left>1e-7){
          const dt=Math.min(.01,left/1000)
          life.step(dt,p,controls.tick(dt,walk.chase),walk.chase,walk.phys)
          controls.binding?.update()
          left-=dt*1000
        }
      }
    })
    const read=()=>page.evaluate(()=>{
      const {p,life,chase,avatar}=walk
      const hip=avatar.bones.Hips
      return {events,inputs,motion:life.motion,portions:life.portions,product:life.product,free:window.A&&life.occupancy?.free(A),state:life.bench?.read(),prompt:document.querySelector('#act').innerText,
       seat:life.seat?.point.x,x:p.x,y:p.y,z:p.z,heading:p.heading,yaw:chase.yaw,
       heels:['L','R'].map(side=>{
         const foot=avatar.bones['Foot'+side]
         return foot.localToWorld(foot.position.clone().set(side==='L'?-.004:.004,-.094,.074)).toArray()
       }),
       patch:hip.localToWorld(hip.position.clone().set(0,-.098,.03)).toArray()}
    })
    const frame=async label=>{
      await page.evaluate(()=>{if(walk.things.ready)walk.update(0,true)})
      const r=await read()
      console.log(name,label,JSON.stringify(r))
      writeFileSync(join(out,name+'-'+label+'.json'),JSON.stringify(r,null,2))
      if(!process.env.PROBE)for(const view of c.cameras){
        const {png,calls,triangles}=await page.evaluate(draw,{view,tick:0})
        const path=join(out,name+'-'+label+'-'+view.id+'.png')
        if(png)writeFileSync(path,Buffer.from(png,'base64'))
        else await page.screenshot({path})
        if(label==='seated'&&process.env.PARITY){
          // These three supports and student have one resident representation.
          const repeat=await page.evaluate(draw,{view,tick:0})
          const second=path.replace('.png','-repeat.png')
          if(repeat.png)writeFileSync(second,Buffer.from(repeat.png,'base64'))
          else await page.screenshot({path:second})
          const pixels=async file=>{
            const ctx=createCanvas(960,540).getContext('2d')
            ctx.drawImage(await loadImage(file),0,0)
            return ctx.getImageData(0,0,960,540).data
          }
          const a=await pixels(path),b=await pixels(second)
          let max=0,changed=0
          for(let i=0;i<a.length;i+=4){
            let diff=0
            for(let j=i;j<i+4;j++)diff=Math.max(diff,Math.abs(a[j]-b[j]))
            if(diff)changed++
            max=Math.max(max,diff)
          }
          console.log('parity',name,view.id,{changed,max,calls,triangles,callDelta:repeat.calls-calls,triangleDelta:repeat.triangles-triangles})
          assert(max<=1&&calls===repeat.calls&&triangles===repeat.triangles)
        }
      }
      return r
    }
    const atTime=async(ms,input,label)=>{
      await page.evaluate(t=>advanceSeat(t),ms)
      if(input)await input()
      return frame(label)
    }
    const key=(down,code='KeyE')=>()=>page.keyboard[down?'down':'up'](code)
    const touch=name==='touch',session=touch&&await page.context().newCDPSession(page)
    async function button(down){
      const b=await page.locator('#act').boundingBox()
      if(down)assert.ok(b)
      await session.send('Input.dispatchTouchEvent',{type:down?'touchStart':'touchEnd',
        touchPoints:down?[{x:b.x+b.width/2,y:b.y+b.height/2}]:[]})
    }
    const press=touch?()=>button(true):key(true),up=touch?()=>button(false):key(false)
    const near=(x,y,tol=.01)=>assert.ok(Math.abs(x-y)<=tol,x+' != '+y)
    const mark=(r,event,n=0)=>r.events.filter(e=>e.event===event)[n]?.time
    Object.assign(seatReplay,{page,keyboard:page.keyboard,read,at:atTime,after:async(event,ms,input,label)=>{
      const t=mark(await read(),event)
      assert(Number.isFinite(t))
      return atTime(t+ms,input,label)
    }})
    const after=seatReplay.after
    const start=await frame('start')
    if(overrides.run)return await overrides.run(seatReplay)
    if(['steps','grass'].includes(name))return
    if(name==='occupied'){
      await page.evaluate(()=>{
        advanceSeat(90)
        walk.life.occupancy={free:q=>q!==A&&saved.free(q),take:q=>q===A?false:saved.take(q)}
      })
    }
    if(name==='leaf'){
      // Also exercise the full game loop used by tests/leaf-view.mjs.
      const ticks=n=>page.evaluate(n=>{for(let i=0;i<n;i++)walk.update(1/60)},n)
      await ticks(30)
      await frame('approach')
      await page.keyboard.press('KeyE')
      await ticks(90)
      const sat=await frame('live')
      assert.ok(sat.seat&&sat.state.phase==='seated')
      await page.keyboard.press('KeyE')
      await ticks(80)
      const stood=await frame('stood')
      assert(!stood.seat&&!stood.state)
      near(stood.x,start.x);near(stood.z,start.z)
      return
    }
    const begin=await seatReplay.at(100,press,'press')
    if(name==='occupied'){
      await atTime(150,up,'release')
      const r=await atTime(1000,()=>page.evaluate(()=>{walk.life.occupancy=saved}),'clear')
      assert(!r.seat&&!r.state&&!r.events.length&&r.free)
      near(r.x,start.x);near(r.z,start.z)
      return
    }
    assert.ok(begin.state)
    const T=100+500*begin.state.length
    if(view==='bench')near(T,511.425,1)
    const normal=['bench','retry','touch'].includes(name)
    await atTime(150,normal?(touch?null:key(true)):up,normal?'repeat':'up')
    if(normal)await atTime(200,up,'up')
    const stance=await atTime(T,null,'stance')
    near(mark(stance,'lowering'),T,1)
    if(name==='glass'){
      // At 100 ms the conservative torso envelope already overlaps:
      // .45 - .6 * smoothstep(.4) = .2388 < .235 + .005.
      await after('lowering',0,()=>page.evaluate(()=>{
        const {x,y,z,seat}=A,c=Math.cos(seat),s=Math.sin(seat)
        const u=x+.395*s,v=z+.395*c
        window.glass=walk.phys.outdoor.line([u-c,v+s],[u+c,v-s],.005,y+.4315-1,y+.4315+1)
        window.before=JSON.stringify(glass)
      }),'glass')
      const r=await atTime(T+800,null,'reversed')
      assert.deepEqual(r.inputs.map(e=>e[0]),['begin','miss','finish'])
      assert(!r.seat&&!r.state&&r.free)
      near(r.x,start.x);near(r.z,start.z)
      assert(await page.evaluate(()=>JSON.stringify(glass)===before))
      return
    }
    if(name==='walk'){
      await after('lowering',50,key(true,'KeyW'),'move')
      const r=await after('lowering',150,key(false,'KeyW'),'release')
      assert.deepEqual(r.inputs.map(e=>e[0]),['begin','cancel'])
      assert(!r.seat&&!r.state&&r.free&&Math.hypot(r.x-stance.x,r.z-stance.z)>.001)
      return
    }
    if(name==='restart'){
      await after('lowering',50,()=>page.evaluate(()=>walk.things.stop()),'stop')
      await after('lowering',150,()=>page.evaluate(async()=>{await walk.things.restart()}),'restart')
      const r=await after('lowering',350,()=>page.evaluate(()=>{
        oldBench.step(.25,walk.controls.input)
        if(walk.controls.arbitration.service.registered!==initial||document.querySelectorAll('#primary').length!==1)throw Error('duplicate binding')
      }),'late')
      assert(!r.seat&&!r.state&&r.free)
      return
    }
    const contact=await atTime(T+250,null,'contact')
    near(mark(contact,'occupied'),T+250,1)
    const sat=await atTime(T+450,null,'sit')
    near(mark(sat,'finish'),T+450,1)
    const {hip}=sat.state
    for(const [i,v] of [hip.x,hip.y,hip.z].entries())near(sat.patch[i],v)
    if(view==='bench'){
      near(sat.seat,36.02867085);near(sat.patch[1],6.0955,.001);assert.equal(sat.free,false)
      for(const [x,,z] of sat.heels)assert((x-sat.x)*Math.sin(.4755609)+(z-sat.z)*Math.cos(.4755609)>.15)
    }
    const look=y=>()=>page.evaluate(y=>walk.chase.yaw=y,y)
    await after('finish',100,look(1.2),'look')
    await after('finish',200,press,'rise')
    await after('finish',250,async()=>{await up();await look(.4)()},'orbit')
    const r=await after('finish',350,null,'unload')
    near(mark(r,'unloaded'),T+800,1)
    if(view==='bench')assert.equal(r.free,true)
    await after('finish',550,null,'stable')
    const end=await atTime(2*T+900,null,'finish')
    near(mark(end,'stable'),T+1000,1)
    near(mark(end,'finish',1),2*T+900,1)
    assert.deepEqual(end.inputs.map(e=>e[0]),Array(2).fill(['begin','contact','commit','finish']).flat())
    near(end.heading,1.2);near(end.yaw,.4);near(end.x,start.x);near(end.z,start.z)
    assert(!end.state&&!end.seat)
   }finally{await page.close();assert.deepEqual(errors,[])}
  }}
  if(process.env.SEAT_REPLAY_MODULE){
    const {default:run}=await import(process.env.SEAT_REPLAY_MODULE)
    await run(seatReplay)
  }else for(const name of process.argv.length>3?process.argv.slice(3):['bench','touch','occupied','glass','walk','restart','retry','yellow','silver','leaf']){
    await seatReplay.reset(name,{view:cases.some(c=>c[0]===name)?name:'bench'})
  }
 }finally{
  try{await browser?.close()}finally{if(server.exitCode===null){const done=once(server,'exit');server.kill();await done}}
 }
})
