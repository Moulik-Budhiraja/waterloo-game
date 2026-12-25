import assert from 'node:assert/strict'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {mkdirSync,readdirSync,writeFileSync} from 'node:fs'
import {resolve,sep} from 'node:path'
import {chromium} from 'playwright-core'
import {withViewBuild} from '../../build.mjs'
import {prime,settle,draw} from '../../../src/things/capture-harness/browser.mjs'
import {select} from '../capture-harness/schema.mjs'

const out=resolve(process.argv[2])
assert(!((out+sep).startsWith(process.cwd()+sep)))
mkdirSync(out,{recursive:true})
assert.equal(readdirSync(out).length,0)
let when='2026-06-21T13:24:00-04:00',id='camera-collision-indoors'
const config={...select('design/specs/capture-harness.md','quad'),seed:17,when,sky:'Clear',level:'ground',
  pose:[588.2,172.3,0,.18],viewport:[640,360],wait:[id+'/indexed','third-person-camera/bound','environment-state/published'],
  fixtures:{'game-clock':{instant:Date.parse(when)},'environment-state':{global:{wind:[0,0],cloud:0,
    storm:false,precipitation:'none',rateMmH:0,wetness:0,snowDepthM:0}},'third-person-camera':{},[id]:{}}}
const failures=[]
function near(key,n,v,t=.0001){
  if(!(Math.abs(n-v)<=t))failures.push([key,n,v])
}
await withViewBuild(out,async root=>{
  const server=spawn(process.execPath,['tools/server.mjs','--view-root',root],
    {env:{...process.env,HOST:'127.0.0.1',PORT:'0'},stdio:['ignore','pipe','inherit']})
  let browser
  try{
    const [line]=await once(server.stdout,'data')
    const url=line.toString().match(/http:\/\/127\.0\.0\.1:\d+\//)[0]+'?qa'
    browser=await chromium.launch({channel:process.env.CAMERA_BROWSER??'chromium',args:['--mute-audio','--enable-gpu','--use-angle=metal','--ignore-gpu-blocklist']})

    const lib=[[-11.983033567,53.271872988,.46342,.146],'ground',[-9,10,58],[.46342,.41],6.763]
    const hall=[[-281.288288,373.127301,.934624,.21],'3',[-284.66356,9.45,370.50997],[-2.23,.23],7.361]
    const cases={turn:lib,night:lib,later:lib,early:lib,
      office:[[-248.500235,-179.749817,2.850396,.18],'2',[-252.50434,7.1,-181.2631],[-1.93,.24],6.126],
      lounge:[[-284.728727,376.354603,.934624,.21],'3',[-282.8627,9.52,375.2589],[2.102,.46],7.361],
      hall,cap:hall,again:hall}
    let day
    for(const name of process.argv[3]?process.argv.slice(3):Object.keys(cases)){
      const [pose,level,wide,angles,height]=cases[name]
      when=config.when=name==='night'?'2026-06-21T23:00:00-04:00':'2026-06-21T13:24:00-04:00'
      config.fixtures['game-clock'].instant=Date.parse(when)
      Object.assign(config,{pose,level})
      const page=await browser.newPage({viewport:{width:640,height:360},deviceScaleFactor:1,locale:'en-CA',timezoneId:'America/Toronto'})
      page.setDefaultTimeout(300000)
      page.on('pageerror',e=>console.error(name,e.message))
      await page.route('**/conditions*',r=>r.fulfill({json:{clock:Date.parse(when),report:null}}))

      await page.addInitScript({content:'window.clockNow=performance.now.bind(performance);('+prime.toString().replace(/window.addEventListener\('mousemove'.*/,'')+')('+JSON.stringify(config)+')'})
      await page.goto(url)
      await page.waitForFunction(()=>{
        if(!document.querySelector('#retry').hidden)throw Error(document.querySelector('#status').textContent)
        return window.walk?.things.ready&&walk.avatar.body&&document.body.classList.contains('ready')&&getComputedStyle(document.querySelector('#loading')).opacity==='0'
      })

      const info=await page.evaluate(settle,config)
      near(name+' support',info.y,height,.002)
      await page.evaluate(name=>{
        const {chase,p,avatar,controls}=walk
        window.route=name;window.tick=0
        if(name==='cap'||name==='again'){
          const solve=chase.safety.resolve.bind(chase.safety)
          window.limit=1.85
          chase.safety.resolve=(q,physics,max)=>solve(q,physics,Math.min(limit,max))
          walk.update(0,true)
        }
        function pixels(points){
          const m=avatar.material,gl=walk.renderer.getContext(),data=new Uint8Array(100)
          const saved=[m.color.getHex(),m.emissive.getHex(),m.emissiveIntensity]
          try{
            m.color.setHex(0);m.emissive.setHex(0xff00ff);m.emissiveIntensity=4
            walk.render()
            gl.bindFramebuffer(gl.FRAMEBUFFER,null)
            return points.map(({x,y})=>{
              gl.readPixels(Math.round(x*gl.drawingBufferWidth)-2,Math.round((1-y)*gl.drawingBufferHeight)-2,5,5,gl.RGBA,gl.UNSIGNED_BYTE,data)
              for(let i=0;i<data.length;i+=4)if(data[i]>165&&data[i+2]>165&&data[i+1]<105)return true
              return false
            })
          }finally{
            m.color.setHex(saved[0]);m.emissive.setHex(saved[1]);m.emissiveIntensity=saved[2]
          }
        }
        window.sample=()=>{
          const {view,penetration}=indoorCameraQA.observe(tick)
          const d=document.querySelector('#crosshair').getBoundingClientRect()
          const {serial,fit,inside,level,leaves}=['turn','night','early','later'].includes(name)?walk.doorQA.pose():{}
          return {tick,penetration,feet:[p.x,p.y,p.z],held:[...controls.keys],yaw:chase.yaw,pose:chase.camera.matrixWorld.toArray(),
            dot:[d.x+d.width/2,d.y+d.height/2,d.width],door:{serial,fit,inside,level,leaves},
            model:avatar.model.visible,...view,pixels:pixels(view.head)}
        }
      },name)
      const rows=[],key=page.keyboard
      const step=async end=>{
        rows.push(...await page.evaluate(end=>{
          const result=[]
          if(!end)return [sample()]
          while(tick<end){
            if(['turn','night','early'].includes(route)&&tick>=240&&tick<300)walk.chase.rotate(-Math.PI/.24,0)
            if(['cap','again'].includes(route))window.limit=tick<6||tick>=11&&tick<18||route==='again'&&tick>=33&&tick<39?1.85:Infinity
            tick++;walk.update(1/60)
            result.push(sample())
          }
          return result
        },end))
        return rows.at(-1)
      }
      const snap=async()=>{
        const {tick,feet}=rows.at(-1),label=name+tick
        await page.evaluate(draw,{view:{id:'follow'},tick})
        await page.screenshot({path:resolve(out,label+'.jpg'),quality:94})
        for(const tracking of [false,true]){
          const at=wide.slice()
          if(tracking){at[0]+=feet[0]-pose[0];at[2]+=feet[2]-pose[1]}
          const {png}=await page.evaluate(draw,{view:{id:'wide',at,angles},tick})
          writeFileSync(resolve(out,label+(tracking?'-tracking':'-wide')+'.png'),Buffer.from(png,'base64'))
        }
      }
      const hold=async(k,end)=>{await key.down(k);await step(end);await key.up(k)}
      await step(0)
      console.log(name,info.y,rows[0].arm,rows[0].pixels)
      if(level==='ground'){
        const early=name==='early',end=early?138:name==='later'?154:218
        await hold('w',end)
        if(end===218){
          await step(272);await snap();await step(300);await snap()
          if(name==='turn'){
            day=rows.slice()
            await hold('ArrowRight',387);await step(410);await hold('s',456);await step(490)
            near('yaw',rows[387].yaw,.473013);near('return',rows[481].arm,4.85)
          }else if(day)for(const r of rows)near('day/night '+r.tick,Math.hypot(...r.eye.map((v,i)=>v-day[r.tick].eye[i])),0,.001)
        }else{
          await hold('e',end+3);await step(early?195:210)
          await hold('w',early?295:320);await step(early?312:360);await snap()
        }
      }else{
        await snap()
        if(name==='office'){
          await hold('w',28);await step(38);await snap();await hold('s',66);await step(84)
        }else if(name==='lounge'){await hold('ArrowLeft',28);await step(60)}
        else if(name==='hall'){await hold('w',54);await step(60)}
        else{
          await step(33);near(name,rows[33].arm,2.23889,.001)
          await step(name==='cap'?51:72);near(name,rows.at(-1).arm,3.35,.001)
          for(const r of rows.slice(0,25))near(name,r.arm,1.85)
        }
        await snap()
      }
      writeFileSync(resolve(out,name+'.json'),JSON.stringify(rows))
      if(name==='hall')for(const r of rows)near('hall '+r.tick,r.arm,3.35,.001)
      if(name==='lounge'){
        near('lounge return',rows.at(-1).arm,3.35,.001)
        for(let i=1;i<rows.length;i++){
          const gain=rows[i].arm-rows[i-1].arm
          if(gain<-.001||gain>.09)failures.push([name,'reversal or step',i,gain])
        }
      }
      if(name==='turn'||name==='night'){
        for(const r of rows){
          if(r.door.leaves?.some(l=>l.q>0))failures.push([name,'door moved',r.tick])
          if(r.tick>=154&&r.tick<=300)near(name+' sill',
            (r.feet[0]+14.16623)*Math.sin(.46342)+(r.feet[2]-48.902994)*Math.cos(.46342),.37,.001)
        }
      }
      const bad=rows.filter(r=>r.penetration||!r.model||!r.pixels[0]||!r.head[0].seen||r.head.filter((p,i)=>p.seen&&r.pixels[i]).length<4||r.dot.join()!=='320,180,5')
      if(bad.length)failures.push([name,'visibility',bad.length,bad[0].tick])
      console.log(name,'range',Math.min(...rows.map(r=>r.arm)),rows.at(-1).arm,'bad',bad.length,failures.slice(0,4))
      await page.close()
    }
    assert.deepEqual(failures,[])
  }finally{await browser?.close();server.kill()}
})
