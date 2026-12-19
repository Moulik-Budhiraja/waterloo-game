import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {writeFileSync,mkdirSync} from 'node:fs'
import {chromium} from 'playwright-core'
import {withViewBuild} from '../../build.mjs'
import assert from 'node:assert/strict'

const [temp,out]=process.argv.slice(2)
mkdirSync(out,{recursive:true})
await withViewBuild(temp,async root=>{
  const server=spawn(process.execPath,['tools/server.mjs','--view-root',root],{env:{...process.env,HOST:'127.0.0.1',PORT:'0'},stdio:['ignore','pipe','inherit']})
  let browser
  try{
    const url=(await once(server.stdout,'data'))[0].toString().match(/http:\/\/127.0.0.1:\d+\//)[0]+'?qa'
    browser=await chromium.launch({channel:'chrome',args:['--enable-gpu','--use-angle=metal']})
    const errors=[]
    for(const pass of [1,2])for(const wide of [false,true])for(const [name,draw,length] of [['small',.19999,.88],['middle',.2,.98],['large',.8,1.06]]){
      const page=await browser.newPage({viewport:{width:1280,height:720}})
      page.setDefaultTimeout(90000)
      page.on('pageerror',e=>{console.error(e);errors.push(e.message)})
      page.on('console',m=>{if(m.type()==='error'){console.error(m.text());errors.push(m.text())}})
      await page.route('**/conditions',route=>route.fulfill({json:{clock:Date.parse('2026-04-21T14:00Z'),report:null,stale:false}}))
      await page.clock.setFixedTime(new Date('2026-04-21T14:00Z'))
      await page.addInitScript(()=>{
        let seed=731
        Math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
      })
      await page.goto(url)
      await page.waitForFunction(()=>window.walk&&document.body.classList.contains('ready')&&getComputedStyle(document.querySelector('#loading')).opacity==='0')
      const snapshot=await page.evaluate(async draw=>{
        walk.freeze()
        walk.sound.enable(true)
        walk.traffic.tick=walk.crowd.tick=()=>{}
        walk.crowd.group.visible=walk.motors.group.visible=false
        walk.waterloo.set({sky:'Clear',minute:600})
        const {year,month,day,minute,sky}=walk.waterloo.value
        if(year!==2026||month!==4||day!==21||minute!==600||sky!=='Clear')throw Error('Clock')
        if(!await walk.go(-235,-35,0,.26))throw Error('Lawn unavailable')
        walk.update(0,true)
        const wet=walk.phys.wet
        walk.phys.wet=()=>true
        if(await walk.geese.adult(draw)||walk.gooseSnapshot().assets.length)throw Error('Wet support accepted')
        walk.phys.wet=wet
        if(!await walk.geese.adult(draw))throw Error('Dry support refused')
        return walk.gooseSnapshot()
      },draw)
      assert.deepEqual(snapshot.assets,['adult'])
      assert.equal(snapshot.length,length)
      const view=wide?'wide':'chase'
      console.log(pass,view,name,snapshot)
      const result=await page.evaluate(async ({wide,record})=>{
        const {p,chase,crowd,motors,renderer,scene,phys}=walk
        if(!walk.sound.enabled||walk.info().wet||walk.info().inside||walk.life.product)throw Error('Initial conditions')
        const start=p.y
        const frames=[]
        let recorder
        if(record){
          recorder=new MediaRecorder(renderer.domElement.captureStream(15),{mimeType:'video/webm;codecs=vp9',videoBitsPerSecond:2400000})
          recorder.ondataavailable=e=>frames.push(e.data)
          recorder.start()
        }
        for(let i=0;i<480;i++){
          walk.update(1/60)
          if(i%4!==3)continue
          if(!record&&i!==479)continue
          crowd.group.visible=motors.group.visible=false
          const camera=chase.camera,position=camera.position.clone(),rotation=camera.quaternion.clone()
          if(wide){
            camera.position.set(-235,start+10.2,-23)
            camera.lookAt(-235,start,-35)
          }
          walk.render()
          if(i!==479){
            camera.position.copy(position)
            camera.quaternion.copy(rotation)
          }
          if(record)await new Promise(resolve=>setTimeout(resolve,32))
        }
        if(Math.hypot(p.x+235,p.z+35)>.01)throw Error('Player moved')
        const mesh=scene.getObjectByName('Adult0'),point=chase.camera.position.clone()
        let gap=0,count=0
        for(let j=0;j<mesh.geometry.attributes.position.count;j++){
          if(Math.abs(mesh.geometry.attributes.position.getY(j))>1e-6)continue
          mesh.localToWorld(mesh.getVertexPosition(j,point))
          gap=Math.max(gap,Math.abs(point.y-phys.height(point.x,point.z)))
          count++
        }
        if(count<12||gap>.02)throw Error('Foot contact '+gap+' samples '+count)
        let video
        if(record){
          await new Promise(resolve=>{recorder.onstop=resolve;recorder.stop()})
          const blob=new Blob(frames,{type:'video/webm'})
          const player=document.createElement('video')
          player.src=URL.createObjectURL(blob)
          player.muted=true
          player.playbackRate=4
          const sheet=document.createElement('canvas')
          sheet.width=960;sheet.height=180
          let n=0
          player.ontimeupdate=()=>sheet.getContext('2d').drawImage(player,320*(n++%3),0,320,180)
          await player.play()
          await new Promise(resolve=>player.onended=resolve)
          if(!n||player.videoWidth!==1280)throw Error('Bad recording')
          const reader=new FileReader()
          video=await new Promise(resolve=>{reader.onload=()=>resolve([reader.result,sheet.toDataURL()]);reader.readAsDataURL(blob)})
        }
        return {gap,count,video,levels:walk.gooseSnapshot().levels}
      },{wide,record:name==='middle'&&pass===1})
      console.log('contact',result.gap,result.count,result.levels)
      if(result.video){
        writeFileSync(out+'/'+view+'.webm',Buffer.from(result.video[0].split(',')[1],'base64'))
        writeFileSync(temp+'/'+view+'-film.png',Buffer.from(result.video[1].split(',')[1],'base64'))
      }
      if(pass===1)await page.screenshot({path:out+'/'+view+'-'+name+'.png'})
      if(!wide&&pass===1&&name==='middle'){
        await page.evaluate(()=>{
          const camera=walk.chase.camera,y=walk.gooseSnapshot().feet[0]
          camera.position.set(-232.62,y+.48,-37.82)
          camera.lookAt(-233,y+.42,-39)
          walk.render()
        })
        await page.screenshot({path:out+'/detail-'+name+'.png'})
      }
      assert.deepEqual(errors,[])
      await page.close()

    }
  }finally{
    try{await browser?.close()}finally{server.kill()}
  }
})
