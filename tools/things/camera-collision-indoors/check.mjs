import assert from 'node:assert/strict'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {mkdirSync,readdirSync,writeFileSync} from 'node:fs'
import {resolve,sep} from 'node:path'
import {chromium} from 'playwright-core'
import {withViewBuild} from '../../build.mjs'
import {prime,settle,draw} from '../../../src/things/capture-harness/browser.mjs'
import {leafView,solidView} from '../../../tests/leaf-view.mjs'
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
    const bus=[[56.0311463,-427.9235505,2.059103,.131],'ground',[58.68,8.73,-429.33],[2.059103,.17],6.601934]
    const cases={
      foot:[[-266.364935,-648.438802,-2.098,.14],'1',[-262.88,10.5,-647.7],[1.366,.31],8.168],
      spiral:[[-265.382036949,-646.502490628,2.583312654,.14],'1',[-262.88,10.5,-647.7],[1.366,.19],9.1205],
      bus,pole:bus,occupied:[bus[0],bus[1],[52.584,8.95,-426.094],[-1.08249,.32],bus[4]],
      tree:[[24.623530489,73.03987801,4.39251,.25],'ground',[28.1,8.9,78.3],[.58,.35],5.667918],
      turn:lib,night:lib,later:lib,early:lib,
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
      page.on('console',m=>{if(m.type()==='error')console.error(name,m.text().slice(0,1200))})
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
        if(name==='occupied'){indoorCameraQA.passengers(true);walk.update(0,true)}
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
          const {view,penetration,comparison,gap}=indoorCameraQA.observe(tick)
          const d=document.querySelector('#crosshair').getBoundingClientRect()
          const {serial,fit,inside,level,leaves}=['turn','night','early','later'].includes(name)?walk.doorQA.pose():{}
          return {tick,penetration,comparison,gap,feet:[p.x,p.y,p.z],held:[...controls.keys],yaw:chase.yaw,pose:chase.camera.matrixWorld.toArray(),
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
            if(route==='occupied')indoorCameraQA.translate((tick+1)*.05)
            if(route==='occupied'&&tick===32)indoorCameraQA.passengers(false)
            tick++;walk.update(1/60)
            result.push(sample())
          }
          return result
        },end))
        return rows.at(-1)
      }
      // Same production representation in both passes. Capture the canvas
      // without the overlay, then compare after a fixed observer draw.
      const pair=async tick=>{
        const state=()=>page.evaluate(()=>({camera:walk.chase.camera.matrixWorld.toArray(),
          state:indoorCameraQA.observe(tick).view,textures:walk.renderer.info.memory.textures}))
        const read=Function('return ('+draw.toString().replace('!control&&view.at?', '!control?')+')')()
        const player={view:{id:'follow'},tick},remote={view:{id:'wide',at:wide,angles},tick}
        // Establish both exposure histories at this timestamp so neither
        // measured player pass includes a first-sample adaptation draw.
        await page.evaluate(draw,player)
        await page.evaluate(draw,remote)
        const {png,...a}=await page.evaluate(read,player),before=await state()
        const b=await page.evaluate(draw,remote)
        const {png:repeat,...c}=await page.evaluate(read,player),after=await state(),same=!!png&&png===repeat
        const d=await page.evaluate(draw,remote)
        await page.evaluate(()=>{window.savedMask=walk.gfx.followMask.lens.value.w;walk.gfx.followMask.clear()})
        const {png:unused,...control}=await page.evaluate(draw,player)
        await page.evaluate(()=>walk.gfx.followMask.lens.value.w=savedMask)
        console.log(name,'pair',tick,same,b.png===d.png,a,c,control,b.calls,b.triangles,before.textures,after.textures)
        if(!same||b.png!==d.png||JSON.stringify(before)!==JSON.stringify(after)||
           JSON.stringify(a)!==JSON.stringify(c)||JSON.stringify(a)!==JSON.stringify(control))failures.push([name,'pair',tick])
      }
      const snap=async()=>{
        const {tick,feet}=rows.at(-1),label=name+tick
        if(tick===0&&['spiral','occupied','tree'].includes(name)||name==='pole'&&tick===17)await pair(tick)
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
      if(name==='occupied'||name==='spiral'){
        const times=await page.evaluate(()=>{
          const {chase,p,phys}=walk,c=new chase.constructor()
          c.camera.aspect=chase.camera.aspect;c.head=chase.head
          c.follow={...chase.follow,look:new chase.follow.look.constructor(),emit(){},present(){}}
          c.place(chase.yaw,chase.pitch)
          c.safety.resolver=chase.safety.resolver
          const result=[true,false].map(snap=>{
            const ms=[]
            for(let i=-1;i<20;i++){
              const start=clockNow()
              for(let j=0;j<20;j++)c.tick(1/60,p,phys,snap)
              if(i>=0)ms.push((clockNow()-start)/20)
            }
            ms.sort((a,b)=>a-b)
            return [ms[9],ms[18]]
          })
          if(route==='occupied')indoorCameraQA.translate(0)
          walk.update(0,true)
          return result
        })
        console.log(name,'snap,settled',times)
        if(times.some(([,p95])=>p95>1.5))failures.push([name,'cost',times])
      }
      await step(0)
      console.log(name,info.y,rows[0].arm,rows[0].pixels)
      if(['foot','spiral','bus','occupied','pole','tree'].includes(name)){
        await snap()
        if(name==='foot'){await hold('w',34);await step(68)}
        if(name==='spiral'){
          await key.down('w');await step(5);await hold('ArrowRight',24);await key.up('w');await step(60)
          near('spiral turn',rows.at(-1).yaw,1.899313)
          near('spiral rise',rows.at(-1).feet[1],9.47477,.005)
        }
        if(name==='bus'||name==='occupied'){
          await hold('w',32);await snap();await step(name==='bus'?64:100)
        }
        if(name==='pole'||name==='tree'){
          const pole=name==='pole'
          await hold('ArrowLeft',pole?17:20);await snap()
          if(pole){
            const mask=await page.evaluate(()=>indoorCameraQA.coverage())
            console.log('mask',mask)
            near('diameter',mask.diameter,.046)
            near('edge',mask.edge,.5);near('centre',mask.centre,0)
            near('half',mask.half,.5);near('full',mask.full,1)
            near('reentry',mask.before,mask.after)
          }
          await step(pole?34:25)
          await hold('ArrowRight',pole?51:45);await step(75)
          near(name+' return',rows.at(-1).yaw,pose[2])
        }
        await snap()
      }else if(level==='ground'){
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
      if(name==='occupied')for(const r of rows){
        const c=r.comparison
        near('relative '+r.tick,Math.hypot(...c.eye.map((v,i)=>v-r.eye[i])),0,.001)
        if(String(c.blockers)!==String(r.blockers))failures.push([name,'translated blockers',r.tick])
      }
      const bad=rows.filter(r=>r.gap!==null&&r.gap<.024||r.penetration||!r.model||!r.pixels[0]||!r.head[0].seen||r.head.filter((p,i)=>p.seen&&r.pixels[i]).length<4||r.dot.join()!=='320,180,5')
      if(bad.length)failures.push([name,'visibility',bad.length,bad[0].tick])
      console.log(name,'range',Math.min(...rows.map(r=>r.arm)),rows.at(-1).arm,'bad',bad.length,failures.slice(0,4))
      if(name==='pole'){
        for(const success of [true,false]){
          const change=await page.evaluate(async({bus,tree})=>{
            await walk.go(...bus)
            walk.update(0,true)
            const old=indoorCameraQA.observe(0).view.generation
            window.lateSpan=indoorCameraQA.pending()
            walk.things.stop()
            await walk.things.restart()
            await walk.go(...tree)
            await __take.drain()
            walk.update(0,true)
            return [old,indoorCameraQA.observe(0).view.generation]
          },{bus:cases.bus[0],tree:cases.tree[0]})
          await key.down('ArrowLeft')
          const accepted=await page.evaluate(success=>{
            for(let i=0;i<20;i++)walk.update(1/60)
            return lateSpan(success)
          },success)
          await key.up('ArrowLeft')
          await page.evaluate(()=>{for(let i=0;i<5;i++)walk.update(1/60)})
          await key.down('ArrowRight')
          await page.evaluate(()=>{for(let i=0;i<20;i++)walk.update(1/60)})
          await key.up('ArrowRight')
          const final=await page.evaluate(()=>{
            for(let i=0;i<30;i++)walk.update(1/60)
            const {view}=indoorCameraQA.observe(75)
            return {arm:view.arm,fade:view.fade,yaw:walk.chase.yaw,blockers:view.blockers}
          })
          console.log('restart',success,change,accepted,final)
          if(accepted||change[1]<=change[0]||final.fade.length||final.blockers.some(id=>id.includes('21002')))failures.push(['restart',success])
          near('restart arm',final.arm,4.85)
          near('restart yaw',final.yaw,4.39251)
        }
      }
      if(name==='tree'){
        await solidView(page)
        console.log('solid trunk passed')
        try{await leafView(page)}catch(e){
          console.log('leaf test',e.message)
          if(e.message!=='Could not sit at yellow')throw e
          await page.evaluate(()=>{window.bound=walk.chase.safety.resolver;walk.chase.safety.resolver=undefined})
          try{await leafView(page)}catch(control){
            console.log('leaf without resolver',control.message)
            if(control.message!==e.message)throw control
          }finally{await page.evaluate(()=>walk.chase.safety.resolver=bound)}
        }
      }
      await page.close()
    }
    assert.deepEqual(failures,[])
  }finally{await browser?.close();server.kill()}
})
