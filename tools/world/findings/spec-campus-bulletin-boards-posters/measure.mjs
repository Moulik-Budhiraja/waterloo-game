// Run from source with Node 24, a staged view build and an empty output path.
// Keep browser errors in the record even when the indoor geometry is visible.
import {chromium} from 'playwright-core'
import {mkdirSync,writeFileSync} from 'node:fs'
import {join,resolve} from 'node:path'
import {spawn} from 'node:child_process'
import {once} from 'node:events'

const root=resolve(process.argv[2]),out=resolve(process.argv[3])
mkdirSync(out)
const poses=[
  ['SLC',-286.709684,-181.349013,1.2796,.07],
  ['REV',-988.294358,-46.011974,2.286796,.07]
]
const server=spawn(process.execPath,['tools/server.mjs','--view-root',root],{
  env:{...process.env,HOST:'127.0.0.1',PORT:'0'},stdio:['ignore','pipe','inherit']})
let browser
const errors=[]
try{
  const [line]=await Promise.race([once(server.stdout,'data'),once(server,'exit').then(()=>{throw Error('Server exited')})])
  const url=line.toString().match(/http:\/\/127\.0\.0\.1:\d+\//)[0]+'?qa'
  browser=await chromium.launch({channel:'chrome',headless:true,args:['--mute-audio','--enable-gpu',...(process.platform==='darwin'?['--use-angle=metal']:[])]})
  const page=await browser.newPage({viewport:{width:1440,height:900},deviceScaleFactor:1})
  page.setDefaultTimeout(90000)
  page.on('pageerror',e=>errors.push(e.message))
  page.on('response',r=>{if(r.status()>=400)errors.push(r.status()+' '+r.url())})
  page.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
  const now=Date.parse('2026-10-06T17:00:00Z')
  await page.clock.setFixedTime(now)
  await page.route('**/conditions',r=>r.fulfill({json:{clock:now,report:null,stale:false}}))
  await page.addInitScript(()=>{let s=37;Math.random=()=>((s=(Math.imul(s,1664525)+1013904223)>>>0)/4294967296)})
  await page.goto(url)
  await page.waitForFunction(()=>window.walk&&document.body.classList.contains('ready')&&getComputedStyle(document.querySelector('#loading')).opacity==='0')
  await page.evaluate(()=>{walk.freeze();walk.waterloo.set({sky:'Clear',minute:780})})
  for(const pose of poses){
    const {images,...sample}=await page.evaluate(async ([ref,...coords])=>{
      const w=walk
      if(!await w.go(...coords))throw Error('Destination rejected')
      w.update(0,true)
      const r=w.rooms.active,c=w.chase.camera
      if(r?.l.b.ref!==ref)throw Error('Wrong room '+r?.l.b.ref)
      await r.ready
      await document.fonts.ready
      while(w.terrain.pending.size)await Promise.all(w.terrain.pending.values())
      w.clockQA.pin(Date.parse('2026-10-06T17:00:00Z'),'Clear')
      w.update(0,true)
      const boards=r.group.children.filter(m=>m.name==='SLC notices')
      const saved=c.clone(),images={}
      function shot(name){
        w.render()
        const {x,y,z,inside,blocked,wet,calls,triangles}=w.info()
        if(name)images[name]=w.renderer.domElement.toDataURL('image/jpeg',.95)
        return {x,y,z,inside,blocked,wet,calls,triangles,eye:c.position.toArray(),fov:c.fov}
      }
      const follow=shot('player'),slc=ref==='SLC'
      const aim=(x,y,z)=>{const [a,b]=r.world(x,z);return [a,r.y+y,b]}
      const target=slc?aim(-53.738,1.613,-14.781):aim(9.305,1.516,-6.63)
      function view(eye){
        c.position.set(...eye);c.lookAt(...target);c.fov=56;c.updateProjectionMatrix()
      }
      view(slc?aim(-53.738,2.22,-7.4):aim(16,2.22,-6.63))
      const context=shot('wide')
      for(const m of boards)m.visible=false
      const empty=shot()
      for(const m of boards)m.visible=true
      const restored=shot()
      view(slc?aim(-53.738,1.613,-14.1):aim(10,1.516,-6.63))
      const close=shot('detail')
      // Test distant and flight views without the intervening building shell.
      const rig={}
      if(slc){
        const stage=new w.scene.constructor(),mesh=boards.find(m=>m.position.x===-53.738).clone()
        mesh.position.set(0,0,0)
        const dome=w.dome.clone()
        dome.color.setHex(0xffffff);dome.groundColor.setHex(0xffffff);dome.intensity=3
        stage.add(dome,mesh)
        for(const [name,eye] of [['far',[0,0,60]],['flight',[0,208,120]]]){
          c.position.set(...eye);c.lookAt(0,0,0);c.updateProjectionMatrix()
          const draw=visible=>{
            mesh.visible=visible
            w.lens.draw(w.renderer,stage,c)
            const {calls,triangles}=w.info()
            return {calls,triangles}
          }
          const off=draw(false),on=draw(true)
          rig[name]={eye,off,on}
          images[name]=w.renderer.domElement.toDataURL('image/jpeg',.95)
        }
        stage.remove(mesh)
      }
      c.copy(saved)
      const {sky,minute,year,month,day}=w.waterloo.value
      return {ref,level:r.level,sky,minute,year,month,day,boards:boards.map(m=>[...m.position.toArray(),m.geometry.index.count/3]),target,follow,context,empty,restored,close,rig,images}
    },pose)
    for(const [key,image] of Object.entries(images))writeFileSync(join(out,pose[0]+'-'+key+'.jpg'),Buffer.from(image.split(',')[1],'base64'))
    writeFileSync(join(out,pose[0]+'.json'),JSON.stringify(sample,null,2)+'\n')
    console.log(sample)
  }
}finally{
  writeFileSync(join(out,'errors.json'),JSON.stringify(errors,null,2)+'\n')
  if(errors.length){console.error(errors);process.exitCode=1}
  await browser?.close()
  server.kill()
}
