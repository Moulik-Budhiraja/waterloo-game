// Current-game baseline. Supply a new absolute output folder outside source.
// A second argument selects an already staged diagnostic game for setup checks only.
import {mkdirSync,realpathSync,writeFileSync} from 'node:fs'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {chromium} from 'playwright-core'
import {dirname,join,isAbsolute} from 'node:path'
import {withViewBuild} from '../../../build.mjs'
import assert from 'node:assert/strict'

const [out,diagnostic,group]=process.argv.slice(2)
assert(isAbsolute(out)&&!(realpathSync(dirname(out))+'/').startsWith(realpathSync('.')+'/'))
mkdirSync(out)
const poses=[
  ['H',222365343,19,[-243.36,556.05,-.6246,-.08],[-252,13,566],[-240,6,550]],
  ['S',222365343,2,[-243.36,556.05,-.6246,-.08],[-252,13,566],[-240,6,550]],
  ['D','DC',2,[-18.775,-362.65,2.535,-.08],[-4,20,-381],[-35,10,-330]],
  ['B',466403500,2,[413.515,-413.579,2.063547,-.32],[459,54,-445],[402,38,-405]]
]
async function run(dir){
  const server=spawn(process.execPath,['tools/server.mjs','--view-root',dir],{env:{...process.env,PORT:'0',HOST:'127.0.0.1'},stdio:['ignore','pipe','inherit']})
  let browser
  try{
    const url=(await once(server.stdout,'data'))[0].toString().match(/http:\/\/127\.0\.0\.1:\d+\//)[0]
    browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-gpu','--mute-audio',...(process.platform==='darwin'?['--use-angle=metal']:[])]})
    const p=await browser.newPage({viewport:{width:960,height:540},deviceScaleFactor:1,timezoneId:'America/Toronto'})
    const errors=[]
    p.on('pageerror',e=>errors.push(e.message))
    p.on('response',r=>{if(r.status()>=400)errors.push(r.url())})
    const clock=Date.UTC(2026,11,11,0)
    await p.clock.setFixedTime(clock)
    await p.addInitScript(()=>{let a=37;Math.random=()=>((a=Math.imul(a,1664525)+1013904223>>>0)/4294967296)})
    await p.route('**/conditions',r=>r.fulfill({json:{clock,report:null,stale:false}}))
    await p.goto(url+'?qa',{timeout:90000})
    await p.waitForFunction(()=>window.walk&&walk.things.ready&&document.body.classList.contains('ready')&&+getComputedStyle(document.querySelector('#loading')).opacity===0,null,{timeout:90000})
    for(const [name,id,hour,pose,w,t] of poses){
      if(group&&!group.includes(name))continue
      const result=await p.evaluate(async({name,id,hour,pose,w,t})=>{
        const a=window.walk
        a.freeze();a.controls.clear()
        await a.clockQA.pin(Date.UTC(2026,11,10,hour+5),'Clear')
        if(!await a.go(...pose))throw Error('go')
        await document.fonts.ready
        while(a.terrain.pending.size)await Promise.all(a.terrain.pending.values())
        a.update(0,true)
        const c=a.chase.camera,old=c.clone(),frames=[]
        const b=[...a.arch.live.keys()].find(l=>l.b.id===id||l.b.ref===id)?.b
        const {year,month,day,minute,sky}=a.waterloo.value
        const {x,y,z,yaw,pitch,inside,blocked,wet}=a.info()
        const info=a.renderer.info,reset=info.reset.bind(info)
        let calls=0,triangles=0
        info.reset=()=>{calls+=info.render.calls;triangles+=info.render.triangles;reset()}
        try{
          for(const k of name==='B'?['C','W','F']:['C','W']){
            if(k==='W'){c.position.set(...w);c.lookAt(...t)}
            if(k==='F'){c.position.set(520,202,-486);c.lookAt(...t)}
            c.updateMatrixWorld(true);a.render()
            reset();calls=triangles=0;a.render()
            frames.push({k,pos:c.position.toArray(),fov:c.fov,calls:calls+info.render.calls,triangles:triangles+info.render.triangles,data:a.renderer.domElement.toDataURL()})
          }
        }finally{c.copy(old);info.reset=reset}
        return {frames,place:{year,month,day,minute,sky,x,y,z,yaw,pitch,inside,blocked,wet,id:b?.id,levels:b?.levels,name:b?.name}}
      },{name,id,hour,pose,w,t})
      console.log(name,result.place)
      for(const {data,...d} of result.frames){
        console.log(name,JSON.stringify(d))
        writeFileSync(join(out,name+d.k+'.png'),Buffer.from(data.split(',')[1],'base64'))
      }
      const v=result.place
      assert(v.id&&!v.blocked&&!v.wet&&!v.inside&&v.minute===hour*60&&v.sky==='Clear'&&v.year===2026&&v.month===12&&v.day===10)
    }
    assert.deepEqual(errors,[])
  }finally{
    server.kill()
    await browser?.close()
  }
}
if(diagnostic){
  console.log('Diagnostic setup only',diagnostic)
  await run(realpathSync(diagnostic))
}else await withViewBuild(out,run)
