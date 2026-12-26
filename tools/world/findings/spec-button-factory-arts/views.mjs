// Read-only prebuild survey. Run with Node 24 and a fresh absolute output directory.
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {mkdirSync,writeFileSync} from 'node:fs'
import {resolve,sep,isAbsolute} from 'node:path'
import {chromium} from 'playwright-core'
import {withViewBuild} from '../../../build.mjs'

const out=process.argv[2]
if(!out||!isAbsolute(out)||resolve(out)===process.cwd()||resolve(out).startsWith(process.cwd()+sep))throw Error('Use a fresh directory outside source')
mkdirSync(out)
await withViewBuild(out,async root=>{
 const server=spawn(process.execPath,['tools/server.mjs','--view-root',root],{env:{...process.env,HOST:'127.0.0.1',PORT:'0'},stdio:['ignore','pipe','inherit']})
 let browser
 try{
  const [line]=await once(server.stdout,'data')
  const url=line.toString().match(/http:\/\/127\.0\.0\.1:\d+\//)[0]+'?qa'
  browser=await chromium.launch({channel:'chrome',headless:true,args:['--mute-audio','--enable-gpu']})
  const page=await browser.newPage({viewport:{width:1440,height:900},deviceScaleFactor:1})
  page.on('pageerror',e=>console.error(e.message))
  page.on('console',m=>{if(m.type()==='error')console.error(m.text().slice(0,300))})
  const utc='2026-10-06T17:00:00Z'
  await page.clock.setFixedTime(new Date(utc))
  await page.route('**/conditions',r=>r.fulfill({json:{clock:Date.parse(utc),report:null}}))
  await page.addInitScript(()=>{let s=12345; Math.random=()=>((s=(Math.imul(s,1664525)+1013904223)>>>0)/4294967296); localStorage.setItem('waterloo.atmosphere.v1',JSON.stringify({sky:'Clear'}))})
  page.setDefaultTimeout(90000)
  await page.goto(url)
  await page.waitForFunction(()=>window.walk&&walk.things.ready&&document.body.classList.contains('ready')&&+getComputedStyle(document.querySelector('#loading')).opacity===0)
  await page.evaluate(utc=>{walk.freeze();walk.clockQA.pin(Date.parse(utc),'Clear');walk.waterloo.set({minute:780,sky:'Clear'});walk.chase.distance=2.7},utc)
  for(const [name,...pose] of [['A',1290.05602,569.51614,1.52,.14],['B',1278.0715,568.90685,1.52,.14],['C',1370,550,-1.83,.14]]){
   if(name==='A')console.log('page',await page.evaluate(async()=>{
    const {digest,shells}=await walk.streaming.inspect('6_2')
    return {digest,shells}
   }))

   const data=await page.evaluate(async({pose,name})=>{
    if(!await walk.go(...pose))throw Error('Control rejected')
    walk.chase.place(pose[2],pose[3])
    walk.update(0,true)
    const {renderer,chase,waterloo,phys,plan}=walk,cam=chase.camera,orig=cam.clone()
    const room=[...walk.rooms.live.values()].find(r=>r.l.b.id===109829660)
    if(room)await room.ready
    const shots={}
    function frame(id,from,to){
     if(from){cam.position.set(...from);cam.lookAt(...to);cam.updateMatrixWorld(true)}
     walk.render()
     const {x,y,z,inside,wet,blocked,calls,triangles,textures}=walk.info()
     shots[id]={x,y,z,inside,wet,blocked,calls,triangles,textures,cam:cam.position.toArray(),
      image:renderer.domElement.toDataURL('image/jpeg',.9)}
    }
    try{
     frame('normal')
     if(name==='A')frame('wide',[1294,0,566],[1285,-2.2,569])
     if(name==='B')frame('wide',[1280,-.6,571],[1276,-2.35,568])
     if(name==='C'){
      frame('wide',[1716,16.07,601],[1678,-1.43,631])
      frame('east',[1703,-5.35,622],[1694,-3.1,624])
      frame('west',[1656,-4.5,621],[1663,-4.2,628])
      frame('upper',[1687,-.4,629],[1687,-.6,632])
      frame('flight',[1680,85,640],[1678,-4,631])
     }
    }finally{cam.copy(orig);cam.updateMatrixWorld(true)}
    const terrain=[[1662.08,641],[1696.25,634.93],[1693.84,621.43],[1666.54,626.27],[1667.2,629.95],[1660.32,631.17],[1678,631],[1694.1,623.2]].map(([x,z])=>[x,z,plan.floor(x,z),phys.wet(x,z),plan.at(x,z)?.id])
    return {shots,active:walk.rooms.active?.l.b.id,level:room?.level,terrain,minute:waterloo.value.minute,sky:waterloo.value.sky}
   },{pose,name})
   for(const [id,shot] of Object.entries(data.shots)){
    writeFileSync(resolve(out,name+'-'+id+'.jpg'),Buffer.from(shot.image.split(',')[1],'base64'),{flag:'wx'})
    delete shot.image
   }
   console.log(name,JSON.stringify(data))
  }
 }finally{await browser?.close();server.kill()}
})
