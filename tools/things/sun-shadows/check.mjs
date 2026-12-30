import {chromium} from 'playwright-core'
import {withViewBuild} from '../../build.mjs'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {mkdirSync,writeFileSync} from 'node:fs'
import {resolve,sep} from 'node:path'
import {parseArgs} from 'node:util'
const {values:{out,case:n,profile}}=parseArgs({options:{out:{type:'string'},case:{type:'string'},profile:{type:'string'}}})
if(!out||!['1','2','3','4','all'].includes(n)||resolve(out).startsWith(process.cwd()+sep)||resolve(out)===process.cwd())throw Error('--case 1|2|3|4|all --out DIR outside source')
mkdirSync(out,{recursive:true})
async function run(root){
 const server=spawn(process.execPath,['tools/server.mjs','--view-root',root],{env:{...process.env,HOST:'127.0.0.1',PORT:'0'},stdio:['ignore','pipe','inherit']})
 try{
  const [buf]=await Promise.race([once(server.stdout,'data'),once(server,'exit').then(()=>{throw Error('Server exited')})])
  const url=buf.toString().match(/http:.+\//)[0]+'?qa'
  for(const test of n==='all'?['1','4','3','2']:[n])for(const mobile of [false,true]){
   const tag=(mobile?'m':'d')+test
   if(profile&&profile!==tag[0])continue
   const browser=await chromium.launch({channel:'chrome',headless:true,args:['--mute-audio','--enable-gpu',...(process.platform==='darwin'?['--use-angle=metal']:[])]})
   try{
    console.log('Starting',tag,browser.version())
    const page=await browser.newPage({viewport:mobile?{width:390,height:844}:{width:1440,height:900},deviceScaleFactor:mobile?2:1,hasTouch:mobile,isMobile:mobile})
    const errors=[]
    page.on('pageerror',e=>{console.error(e.message);errors.push(e.message)})
    page.on('console',m=>{
      const text=m.text().slice(0,2500)
      if(m.type()==='error'){console.error(text);errors.push(text)}
      else if(m.type()==='warning'&&/GL_INVALID|WebGL:|binding TypeError/.test(text))console.warn(text)
    })
    const t=Date.parse('2026-10-26T17:00Z')
    // Pin civil time only. Playwright's virtual Performance object is not
    // a valid receiver for the live ambient pass's native monotonic timer.
    await page.addInitScript(t=>{
      const Native=Date
      window.Date=new Proxy(Native,{
        apply:()=>new Native(t).toString(),
        construct:(ctor,args,target)=>Reflect.construct(ctor,args.length?args:[t],target),
        get:(ctor,key)=>key==='now'?()=>t:Reflect.get(ctor,key)
      })
    },t)
    await page.route('**/conditions',r=>r.fulfill({json:{clock:t,stale:false,report:null}}))
    await page.addInitScript(()=>{window.__take=true;let seed=37;Math.random=()=>{let z=seed+=0x6D2B79F5;z=Math.imul(z^(z>>>15),z|1);z^=z+Math.imul(z^(z>>>7),z|61);return ((z^(z>>>14))>>>0)/4294967296}})
    await page.goto(url,{timeout:120000})
    await page.waitForFunction(()=>window.walk&&document.body.classList.contains('ready')&&getComputedStyle(document.querySelector('#loading')).opacity==='0',null,{timeout:180000})
    await page.evaluate(async t=>{
      walk.freeze();walk.clockQA.pin(t,'Clear')
      if(!await walk.go(17.65,66.7,2.45,.38))throw Error('Placement failed')
      await walk.streaming.drain();walk.p.elapsed=0;walk.update(0,true);detailQA.lockWorld(37);sunShadowQA.lock(37)
      await detailQA.ready('settled');await sunShadowQA.ready('settled')
      const {x,y,z,wet,blocked}=walk.info()
      if(wet||blocked||Math.hypot(x-17.65,y-5.6905,z-66.7)>.001)throw Error('Unexpected Arts ground')
      const gl=walk.renderer.getContext(),ext=gl.getExtension('WEBGL_debug_renderer_info')
      console.log('Settled',JSON.stringify({x,y,z,eye:walk.chase.camera.position.toArray(),fov:walk.chase.camera.fov,buffer:[gl.drawingBufferWidth,gl.drawingBufferHeight],driver:ext&&gl.getParameter(ext.UNMASKED_RENDERER_WEBGL)}))
    },t)
    const trace=[]
    async function frame(name,opts={}){
     const {pic,...result}=await page.evaluate(o=>{
      const a=sunShadowQA,{renderer}=walk
      if(o.hour){walk.clockQA.pin(Date.parse(`2026-10-26T${o.hour}:00Z`),o.sky??'Clear');walk.update(0,true)}
      if('cloud' in o)a.setCloud(o.cloud??undefined)
      if('beam' in o)a.pinBeams(o.beam)
      if('shift' in o)a.pageCentre(o.shift)
      if('wind' in o)a.windPhase(o.wind)
      const foot='lift' in o?a.poseFoot(o.lift):null
      a.casterMask(o.skip??'');a.cameraAt(o.camera??'C',o.dx);walk.render()
      const court=o.survey?a.sampleCourt(walk.lens.screen):null
      const gl=renderer.getContext(),error=gl.getError()
      if(error||gl.isContextLost())throw Error('GL '+error)
      const observation=a.observe()
      if(observation.pass.revision!==observation.sample.revision)throw Error('Shadow revision is stale')
      return {court,pic:o.omit?null:renderer.domElement.toDataURL(),foot,eye:walk.chase.camera.position.toArray(),...observation}
     },opts)
     trace.push({name,...result});writeFileSync(resolve(out,tag+'.json'),JSON.stringify(trace))
     if(pic){
      writeFileSync(resolve(out,tag+name+'.png'),Buffer.from(pic.split(',')[1],'base64'))
      console.log(tag,name,result.pass.calls,result.pass.triangles,result.offset,result.pass.cloud)
     }
    }
    await frame('C');await frame('W',{camera:'W',survey:test==='2'})
    if(test==='1'){
      for(const skip of ['tree','avatar','bench','building'])await frame(skip,{camera:skip==='avatar'?'C':'W',skip})
      const edges=await page.evaluate(()=>[0,1,10,200].map(d=>sunShadowQA.edge(d)))
      console.log(edges);trace.push({edges});await frame('restore')
      if(process.env.SHADOW_SMOKE){
        // A short, explicitly non-qualifying pass for software rasterizers.
        await frame('night',{hour:'05'});await frame('late',{hour:'22'});await frame('overcast',{hour:'17',sky:'Overcast'})
        await frame('clear',{hour:'17'});await frame('below',{beam:[0,-1,0]});await frame('reset',{beam:null})
        for(const cloud of [.5,0,null])await frame('cloud'+cloud,{cloud})
        for(const dx of [0,1,0])await frame('sweep'+dx,{camera:'W',dx,survey:true,omit:true})
        for(const camera of ['L','X']){
          await frame(camera,{camera});await frame(camera+'Off',{camera,skip:'tree'})
        }
        await frame('wind',{camera:'X',wind:1});await frame('still',{camera:'X',wind:0})
        for(const lift of [0,.15,0])await frame('foot'+lift,{lift})
      }
    }
    if(test==='2'){
      for(const boundary of [false,true])for(let i=0;i<=120;i++)await frame('eye'+boundary+i,{camera:'W',dx:1-Math.abs(i-60)/60,shift:boundary?(i<60?.49:.51):0,omit:true,survey:true})
      for(const camera of ['L','X']){
        await frame(camera,{camera,shift:0});await frame(camera+'Off',{camera,skip:'tree'})
      }
      for(let i=1;i<=60;i++)await frame('wind'+i,{camera:'X',wind:i/60,omit:i!==60})
      await frame('reset',{camera:'X',wind:0})
    }
    if(test==='3'){
      for(const cancel of [false,true])for(let i=0;i<=(cancel?12:18);i++)await frame('shoe'+cancel+i,{lift:cancel&&i===12?0:.15*Math.min(i/12,(18-i)/6),omit:![0,12,18].includes(i)})
      await frame('restore',{camera:'W'})
    }
    if(test==='4'){
      await frame('night',{hour:'05'});await frame('late',{hour:'22'});await frame('overcast',{hour:'17',sky:'Overcast'})
      await frame('noon',{hour:'17'});await frame('below',{beam:[0,-1,0]});await frame('reset',{beam:null})
      for(const cloud of [.5,0,null])await frame('cloud'+cloud,{cloud})
    }
    await page.evaluate(()=>sunShadowQA.dispose())
    if(errors.length)throw Error(errors.join('\n'))
   }finally{await browser.close()}
  }
 }finally{server.kill()}
}
if(process.env.SHADOW_VIEW_ROOT)await run(resolve(process.env.SHADOW_VIEW_ROOT))
else await withViewBuild(out,run)
