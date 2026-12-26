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
const poses=[
  ['M',89585912,[1397,550,-1.21,-.28],[1545,48,565],[1466,24,524]],
  ['M2',89585912,[1398,522,-1.60,-.28],[1545,48,565],[1466,24,524]],
  ['M3',89585912,[1383,576,-1.01,-.28],[1545,48,565],[1466,24,524]],
  ['R',67691611,[1331.19,646.81,-2.606,-.14],[1285,46,633],[1355,10,681]],
  ['R2',67691611,[1322,640,-2.43,-.19],[1285,46,633],[1355,10,681]],
  ['O',306589249,[-826.76,-769.56,-2.82,-.14],[-884,60,-818],[-816,26,-738]]]
await withViewBuild(out,async dir=>{
  const server=spawn(process.execPath,['tools/server.mjs','--view-root',dir],{env:{...process.env,PORT:'0',HOST:'127.0.0.1'}})
  let browser
  try{
    const url=(await once(server.stdout,'data'))[0].toString().match(/http:.+\//)[0]
    console.log(url)
    browser=await chromium.launch({channel:'chrome',headless:true,args:['--use-angle=metal','--enable-gpu','--ignore-gpu-blocklist','--mute-audio']})
    const p=await browser.newPage({viewport:{width:1120,height:700}})
    const errors=[]
    p.on('pageerror',e=>errors.push(e.message))
    p.on('console',m=>{if(m.type()==='error')console.log(m.text().slice(0,230))})
    const clock=Date.UTC(2026,9,6,17)
    await p.clock.setFixedTime(clock)
    await p.addInitScript(()=>{let a=37;Math.random=()=>((a=Math.imul(a,1664525)+1013904223>>>0)/4294967296)})
    await p.route('**/*',r=>r.request().url()===url+'conditions'?r.fulfill({json:{clock,report:null,stale:false}}):r.request().url().startsWith(url)?r.continue():r.abort())
    await p.goto(url+'?qa',{timeout:240000})
    await p.waitForFunction(()=>window.walk&&document.body.classList.contains('ready'),null,{timeout:240000}).catch(async e=>{console.log((await p.locator('body').innerText()).slice(-600));throw e})
    for(const [name,id,pose,w,t] of poses){
      const r=await p.evaluate(async({id,pose,w,t})=>{
        const a=window.walk;a.freeze();await a.things.ready;await document.fonts.ready;a.controls.clear();a.waterloo.set({minute:780,sky:'Clear'})
        if(!await a.go(...pose))throw Error('go')
        a.update(0,true);await Promise.all(a.terrain.pending.values());await a.streaming?.drain();a.update(0,true)
        const c=a.chase.camera,old=c.clone(),frames=[]
        for(let k of id===89585912?['C','W','F','E']:['C','W','F']){
          if(k==='E'){c.position.set(1498.9,.35,505.58);c.lookAt(1490.33,.30,510.68)}
          if(k==='W'){c.position.set(...w);c.lookAt(...t)}
          if(k==='F'){c.position.set(t[0],175,t[2]);c.rotation.set(-Math.PI/2,0,0,'YXZ')}
          c.updateMatrixWorld(true);for(let j=0;j<6;j++)a.render()
          const {x,y,z,yaw,pitch,blocked,wet,calls,triangles}=a.info()
          if(a.waterloo.choice.minute!==780||a.waterloo.choice.sky!=='Clear')throw Error('Unexpected conditions')
          if(blocked||wet||![...a.arch.live.keys()].some(l=>l.b.id===id))console.warn('Check landing and layout '+id)
          frames.push({k,live:[...a.arch.live.keys()].some(l=>l.b.id===id),xyz:[x,y,z],yaw,pitch,blocked,wet,calls,triangles,pos:c.position.toArray(),fov:c.fov,data:a.renderer.domElement.toDataURL('image/png')})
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
