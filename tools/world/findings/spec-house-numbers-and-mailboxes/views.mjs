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
// Match the fixed house front, shared lobby and an independently numbered suffix.
const poses=[
  ['H',219956329,[440.44544,-738.24039,-1.13077,-.12],[435.92,13.5,-736.11],[442.25,12.45,-739.09]],
  ['L',565144326,[460.56794,-688.03331,-1.09917,-.18],[455.22,14,-685.31],[464.13,13.25,-689.85]],
  ['A',461743253,[461.57644,-632.71869,2.05995,-.16],[465.11,14,-634.6],[458.93,13.65,-631.31]],
  ['B',219956329,[442.010951,-738.441387,-1.13076942,.07],[440.35,12.62,-736.15],[442.54,12.23,-738.48]],
  ['D',219963692,[638.605528,-1029.848633,.484921,-.12],[640.93622,16.15,-1025.42507],[637.67,15.25,-1031.62]]]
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
    await p.addInitScript(()=>{const raf=requestAnimationFrame.bind(window)
      window.requestAnimationFrame=fn=>raf(t=>{window.walk?.freeze();fn(t)})
      let a=37;Math.random=()=>((a=Math.imul(a,1664525)+1013904223>>>0)/4294967296)})
    await p.route('**/*',r=>r.request().url()===url+'conditions'?r.fulfill({json:{clock,report:null,stale:false}}):r.request().url().startsWith(url)?r.continue():r.abort())
    await p.goto(url+'?qa',{timeout:90000})
    await p.waitForFunction(()=>window.walk&&document.body.classList.contains('ready'),null,{timeout:90000}).catch(async e=>{console.log((await p.locator('body').innerText()).slice(-600));throw e})
    for(const [name,id,pose,w,t] of poses){
      const r=await p.evaluate(async({id,pose,w,t})=>{
        const a=window.walk;a.freeze();a.controls.clear();a.waterloo.set({minute:780,sky:'Clear'})
        if(!await a.go(...pose))throw Error('go')
        await a.rooms.active?.ready
        await a.terrain.loadStart(pose[0],pose[1],410)
        a.chase.distance=2.7
        a.chase.place(pose[2],pose[3])
        a.update(0,true)
        await Promise.all([...a.terrain.pending.values()])
        a.update(0,true)
        const c=a.chase.camera,old=c.clone(),frames=[]
        for(let k of ['C','W','left','right','F']){
          if(k==='W'){c.position.set(...w);c.lookAt(...t)}
          if(k==='left'||k==='right'){
            const u=k==='left'?-3:3
            c.position.set(w[0]+u*Math.cos(pose[2]),w[1],w[2]-u*Math.sin(pose[2]))
            c.lookAt(...t)
          }
          if(k==='F'){c.position.set(t[0],175,t[2]);c.rotation.set(-Math.PI/2,0,0,'YXZ')}
          c.updateMatrixWorld(true);a.render();a.render()
          const {x,y,z,yaw,pitch,inside,blocked,wet,calls,triangles}=a.info()
          if(a.waterloo.choice.minute!==780||a.waterloo.choice.sky!=='Clear')throw Error('Unexpected conditions')
          if(blocked||wet||![...a.arch.live.keys()].some(l=>l.b.id===id))throw Error('Check landing and layout '+id)
          frames.push({level:a.rooms.active?.level,lift:!!a.rooms.active?.lift,k,xyz:[x,y,z],yaw,pitch,inside,blocked,wet,calls,triangles,textures:a.info().textures,minute:a.waterloo.value.minute,sky:a.waterloo.value.sky,pos:c.position.toArray(),fov:c.fov,data:a.renderer.domElement.toDataURL('image/png')})
        }
        c.copy(old)
        return frames
      },{id,pose,w,t})
      for(const {data,...d} of r){
        console.log(name,JSON.stringify(d))
        writeFileSync(out+'/'+name+d.k+'.png',Buffer.from(data.split(',')[1],'base64'))
      }
    }
    if(errors.length)throw Error(errors.join('\n'))
  }finally{
    server.kill()
    await browser?.close()
  }
})
