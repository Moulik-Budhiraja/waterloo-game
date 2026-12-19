import {withViewBuild} from '../../build.mjs'
import {chromium} from 'playwright-core'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {mkdirSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {join} from 'node:path'
import {solidView,leafView,check} from '../../../tests/leaf-view.mjs'

const [scratch,out]=process.argv.slice(2)
mkdirSync(out,{recursive:true})
await withViewBuild(scratch,async root=>{
  const server=spawn(process.execPath,['tools/server.mjs','--view-root',root],
    {env:{...process.env,HOST:'127.0.0.1',PORT:'0'},stdio:['ignore','pipe','inherit']})
  let browser
  try{
    const [line]=await once(server.stdout,'data')
    const url=line.toString().trim().split(' ').pop()+'?qa'
    browser=await chromium.launch({channel:'chrome',args:['--enable-gpu','--use-angle=metal','--mute-audio']})
    const page=await browser.newPage({viewport:{width:960,height:540},deviceScaleFactor:1})
    page.setDefaultTimeout(120000)
    const errors=[]
    page.on('pageerror',e=>errors.push(e.message))
    page.on('console',m=>{if(m.type()==='error')console.error(m.text())})
    await page.route('**/conditions',r=>r.fulfill({json:{clock:Date.parse('2026-07-15T16:00Z'),report:null,stale:false}}))
    await page.goto(url)
    await page.waitForFunction(()=>window.walk&&document.body.classList.contains('ready')&&getComputedStyle(document.querySelector('#loading')).opacity==='0')
    await page.evaluate(async()=>{
      walk.freeze()
      walk.waterloo.set({sky:'Clear',minute:720})
      if(!await walk.go(529.83,-511.16,0,-.12))throw Error('Pose rejected')
      walk.freeze()
    })
    if(process.argv.includes('--sightline')){
      await page.evaluate(()=>walk.maple())
      check(await leafView(page))
      await solidView(page)
      assert.deepEqual(errors,[])
      return
    }
    for(const d of [61,3,14,41,90]){
      const state=await page.evaluate(async d=>{
        const w=walk,x=528.03,z=-518.16
        const profile=await w.maple(d)
        w.chase.camera.fov=56
        w.chase.camera.updateProjectionMatrix()
        w.waterloo.value.windX=w.waterloo.value.windZ=0
        w.update(0,true)
        w.gfx.air.wind.value.set(0,0)
        w.render()
        const bounds=w.phys.outdoor
        const stems=bounds.grid.at(x,z).filter(b=>b.a[0]===x&&b.a[1]===z)
        const meshes=w.woods.group.children.filter(m=>m.name==='Norway maple')
        return {profile,info:w.info(),grade:meshes[0].position.y,trees:meshes.length,
          stems:stems.length,r:stems[0].r,arm:bounds.blocked(x,16.91,z,.01,.1,'arm'),
          solid:bounds.blocked(x,16.91,z,.01,.1),date:w.waterloo.value}
      },d)
      console.log(d,state.trees,state.stems,state.r,state.arm,state.info.arm,state.date.minute)
      assert.deepEqual([state.date.year,state.date.month,state.date.day,state.date.minute,state.date.sky],[2026,7,15,720,'Clear'])
      assert.deepEqual([state.info.yaw,state.info.pitch],[0,-.12])
      assert.equal(state.trees,1)
      assert.equal(state.stems,1)
      assert.equal(state.r,Math.max(.085,d/200))
      assert.equal(state.arm,d>14)
      assert.ok(state.solid&&!state.info.blocked&&!state.info.inside)
      assert.ok(Math.abs(state.grade-15.61)<.01&&Math.abs(state.info.arm-4.85)<.01)
      const movie=spawn(process.env.FFMPEG||'ffmpeg',['-v','error','-y','-f','image2pipe','-framerate','30','-i','-',
        '-c:v','libvpx-vp9','-threads','3','-speed','5','-crf','25','-b:v','0','-pix_fmt','yuv420p',join(out,d+'.webm')],{stdio:['pipe','ignore','inherit']})
      try{
        for(let frame=0;frame<120;frame++){
          const data=await page.evaluate(frame=>{
            const w=walk,c=w.chase.camera
            for(let i=0;i<2;i++)w.update(1/60)
            w.gfx.air.wind.value.set(0,0)
            if(frame>=60){
              c.fov=50
              c.position.set(530.03-4*(frame-60)/59,39.61,-493.16)
              c.lookAt(528.03,21.61,-518.16)
              c.updateProjectionMatrix()
            }
            w.render()
            return w.renderer.domElement.toDataURL('image/png').split(',')[1]
          },frame)
          const png=Buffer.from(data,'base64')
          if(frame===0||frame===90)writeFileSync(join(out,d+(frame?'-wide':'-player')+'.png'),png)
          if(!movie.stdin.write(png))await once(movie.stdin,'drain')
        }
        movie.stdin.end()
        assert.equal((await once(movie,'exit'))[0],0)
      }finally{if(movie.exitCode===null)movie.kill()}
    }
    console.log('Sightline',await solidView(page))
    assert.deepEqual(errors,[])
  }finally{
    try{await browser?.close()}finally{server.kill()}
  }
})
