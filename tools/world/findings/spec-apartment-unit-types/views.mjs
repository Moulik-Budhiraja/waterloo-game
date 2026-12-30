// Replays the current game only. Run from source with Node 24 and an external output directory.
import {realpathSync,writeFileSync} from 'node:fs'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {chromium} from 'playwright-core'
import {isAbsolute} from 'node:path'
import {withViewBuild} from '../../../build.mjs'
const root=process.cwd(),out=process.argv[2]&&isAbsolute(process.argv[2])&&realpathSync(process.argv[2])
if(!out||out===root||out.startsWith(root+'/'))throw Error('Pass an existing absolute output directory outside source')
process.env.TMPDIR=out
import {mkvWorld as m,mkvCentre} from '../../../../src/city-mkv-plan.ts'
const eye=(p,y)=>[p[0],y,p[1]]
const poses=[
  ['M',mkvCentre,[...m(-48.435,1.949),.1-Math.PI,.05],eye(m(-52.3,6.73),8.02),eye(m(-47.827,9.913),6.16)],
  ['A',218039702,[593.04,-845.23,1.9917,-.14],[621,44,-867],[560,21,-820]],
  ['B',466403500,[413.515,-413.579,2.063547,-.12],[464,40,-445],[402,34,-405]]]
await withViewBuild(out,async dir=>{
  const server=spawn(process.execPath,['tools/server.mjs','--view-root',dir],{env:{...process.env,PORT:'0',HOST:'127.0.0.1'}})
  let browser
  try{
    const url=(await once(server.stdout,'data'))[0].toString().match(/http:.+\//)[0]
    console.log(url)
    browser=await chromium.launch({executablePath:chromium.executablePath(),headless:true,args:['--use-angle=metal','--enable-gpu','--ignore-gpu-blocklist','--mute-audio']})
    const p=await browser.newPage({viewport:{width:1120,height:700}})
    const errors=[]
    p.on('pageerror',e=>errors.push(e.message))
    p.on('console',m=>{if(m.type()==='error')console.log(m.text().slice(0,230))})
    const clock=Date.UTC(2026,9,6,17)
    await p.clock.setFixedTime(clock)
    await p.addInitScript(()=>{let a=37;Math.random=()=>((a=Math.imul(a,1664525)+1013904223>>>0)/4294967296)})
    await p.route('**/*',r=>r.request().url()===url+'conditions'?r.fulfill({json:{clock,report:null,stale:false}}):r.request().url().startsWith(url)?r.continue():r.abort())
    await p.goto(url+'?qa',{timeout:90000})
    await p.waitForFunction(()=>window.walk&&walk.things.ready&&document.body.classList.contains('ready')&&+getComputedStyle(document.querySelector('#loading')).opacity===0,null,{timeout:90000}).catch(async e=>{console.log((await p.locator('body').innerText()).slice(-600));throw e})
    for(const [name,id,pose,w,t] of poses){
      const r=await p.evaluate(async({id,pose,w,t})=>{
        const a=window.walk;a.freeze();a.controls.clear();await a.clockQA.pin(Date.UTC(2026,9,6,17),'Clear')
        if(!await a.go(...pose))throw Error('go')
        await a.rooms.active?.ready
        await document.fonts.ready
        await Promise.all([...a.terrain.pending.values()])
        a.update(0,true)
        const c=a.chase.camera,old=c.clone(),frames=[]
        for(let k of ['C','W','F']){
          if(k==='W'){c.position.set(...w);c.lookAt(...t)}
          if(k==='F'){c.position.set(t[0],175,t[2]);c.rotation.set(-Math.PI/2,0,0,'YXZ')}
          c.updateMatrixWorld(true);a.render();a.render()
          const {x,y,z,yaw,pitch,inside,blocked,wet,calls,triangles}=a.info()
          if(a.waterloo.value.minute!==780||a.waterloo.value.sky!=='Clear')throw Error('Unexpected conditions')
          if(blocked||wet||![...a.arch.live.keys()].some(l=>l.b.id===id))throw Error('Check landing and layout '+id)
          frames.push({level:a.rooms.active?.level,lift:!!a.rooms.active?.lift,k,xyz:[x,y,z],yaw,pitch,inside,blocked,wet,calls,triangles,textures:a.info().textures,pos:c.position.toArray(),fov:c.fov,data:a.renderer.domElement.toDataURL('image/png')})
        }
        c.copy(old)
        return frames
      },{id,pose,w,t})
      for(const {data,...d} of r){
        console.log(name,JSON.stringify(d))
        writeFileSync(out+'/'+name+d.k+'.png',Buffer.from(data.split(',')[1],'base64'))
      }
    }
    // A visible bank may still have no portal. Probe the existing Blair approach last.
    await p.keyboard.down('w')
    const advance=n=>p.evaluate(n=>{
      for(let i=0;i<n;i++)walk.update(1/60)
      const {x,y,z,inside,blocked}=walk.info()
      return {x,y,z,inside,blocked}
    },n)
    console.log('W 4 s',await advance(240))
    await p.keyboard.up('w')
    console.log('released 1 s',await advance(60))
    if(errors.length)throw Error(errors.join('\n'))
  }finally{
    server.kill()
    await browser?.close()
  }
})
