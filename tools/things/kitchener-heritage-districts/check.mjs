import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {createRequire} from 'node:module'
const {chromium}=createRequire(process.cwd()+'/package.json')('playwright-core')
const {withGame}=await import(process.cwd()+'/tools/world/findings/eit-exit-frame-height/view.mjs')
let poses=[[8833.63,9021.96,-3.12307],[4787.71,1621.32,-2.11125],[3734.19,2819.29,-.31905],[3943.76,3608.37,2.41411],[3686.23,2803.45,1.25175],[246.28,-244.24,-1.15]]
const folder=process.argv[2]
if(!folder)throw Error('Specify an empty output directory outside source')
await withGame(folder,async out=>{ (await import('../world-streaming/pack.mjs')).pack(out)
 const server=spawn(process.execPath,['tools/server.mjs','--view-root',out],{env:{...process.env,HOST:'127.0.0.1',PORT:'0'}})
 let browser
 try{
 const url=(await once(server.stdout,'data'))[0].toString().match(/http:.+\//)[0]+'?qa'
 browser=await chromium.launch({channel:'chrome',headless:true,args:['--use-angle=metal','--enable-gpu','--ignore-gpu-blocklist','--mute-audio']})
 const p=await browser.newPage({viewport:{width:960,height:540},deviceScaleFactor:1})
 p.on('console',msg=>{if(msg.type()==='error')console.error(msg.text().slice(0,400))})
 p.on('pageerror',e=>console.error(e))
 await p.route('**/conditions',r=>r.fulfill({status:200,json:{clock:Date.parse('2026-10-06T16:00:00Z'),report:null}}))
 await p.route('**/core.js',r=>r.fulfill({path:process.cwd()+'/node_modules/three/build/three.core.js',contentType:'text/javascript'}))
 await p.addInitScript(()=>{localStorage.setItem('waterloo.atmosphere.v1',JSON.stringify({sky:'Clear',minute:720}));let ob=new MutationObserver(()=>{if(window.walk&&document.body.classList.contains('ready')){walk.freeze();ob.disconnect()}});ob.observe(document,{subtree:true,attributes:true,attributeFilter:['class']});let s=17;Math.random=()=>((s=Math.imul(s,1664525)+1013904223>>>0)/4294967296);Date.now=()=>Date.parse('2026-10-06T16:00:00Z')})
 await p.goto(url);await p.waitForSelector('body.ready',{timeout:100000}).catch(async e=>{console.error(await p.evaluate(()=>document.body.innerText.slice(-500)));throw e})
 await p.waitForFunction(()=>getComputedStyle(document.querySelector('#loading')).opacity==='0')
 await p.evaluate(()=>{walk.freeze();walk.waterloo.skew=0;walk.waterloo.set({sky:'Clear',minute:720})})
 await p.waitForFunction(()=>window.heritageProbe,{},{timeout:10000})
 await p.evaluate(()=>heritageProbe.wait())
 console.log(await p.evaluate(()=>heritageProbe.counters()))
 const {audit}=await import('./audit.mjs')
 console.log(await p.evaluate('('+audit.toString()+')(heritageProbe.inspect())'))
 for(const i of [5,0,1,2,3,4]){
  const pose=poses[i]
  await p.evaluate(async([x,z,yaw])=>{
    const w=walk
    w.controls.clear()
    try{await w.go(x,z,yaw,.06)}
    catch(e){
      if(e.message!=='Unavailable destination'||x<3000)throw e
      // Streaming now rejects out-of-world travel. Replay the original QA
      // camera only, at the curator's baseline height, without inventing support.
      w.p.teleport(x,x===4787.71?-.0628:25.83,z,yaw)
      w.chase.place(yaw,.06)
    }
    await w.terrain.loadStart(x,z,410)
    while(w.terrain.pending.size)await Promise.all(w.terrain.pending.values())
    w.update(0,true)
    Object.assign(w.waterloo.value,{windX:0,windZ:0})
    w.chase.camera.fov=56;w.chase.camera.updateProjectionMatrix()
  },pose)
  for(const mode of ['normal','wide','flight']){
    const result=await p.evaluate(async({i,pose,mode})=>{
      const [x,z,yaw]=pose,w=walk,c=w.chase.camera,q=heritageProbe
      const eq=(a,b)=>{if(JSON.stringify(a)!==JSON.stringify(b))throw Error(JSON.stringify({a,b}))}
      const old=c.clone()
      if(mode!=='normal'){
        c.position.set(x,w.p.y+(mode==='wide'?28:240),z)
        c.lookAt(x-18*Math.sin(yaw),w.p.y,z-18*Math.cos(yaw))
        c.updateMatrixWorld();w.gfx.sky.position.copy(c.position)
      }
      const canvas=w.renderer.domElement,gl=w.renderer.getContext()
      function draw(){
        const costs=[]
        for(let j=0;j<2;j++){
          w.render()
          const a=w.info()
          costs.push([a.calls,a.triangles,a.textures,a.geometries])
        }
        const pixels=new Uint8Array(canvas.width*canvas.height*4)
        gl.readPixels(0,0,canvas.width,canvas.height,gl.RGBA,gl.UNSIGNED_BYTE,pixels)
        return {costs,pixels}
      }
      // Let asynchronous world materials finish before measuring the frozen pair.
      let stable=0,last=''
      for(let k=0;k<25&&stable<4;k++){
        w.render()
        const current=JSON.stringify(w.renderer.info.memory)
        stable=current===last?stable+1:0;last=current
        await new Promise(resolve=>setTimeout(resolve,100))
      }
      if(stable<4)throw Error('Unsettled materials')
      q.reset();w.audioQA.record()
      const before=q.counters(),base=draw()
      const state=()=>[document.body.innerText,w.audioQA.trace().length,w.scene.children.length,...Object.values(w.phys).filter(v=>v?.grid).map(v=>Array.from(v.grid.cells.values(),list=>list.length))]
      const previous=state()
      await q.open();await q.wait()
      const r=q.inspect()
      eq(r.districtsAt(x,z).map(d=>d.id),i===5?[]:[[3763,3764,3766,3765,3766][i]])
      if(i===5)eq(r.records.filter(a=>a.point[0]===24628&&a.point[1]===-24424),[])
      if(mode==='normal'){
        eq([1241,1922,679,3].map(n=>[r.property(n).raw.HERITAGE_ADDRESS,r.property(n).buildings[0]]),
          [['1087 DOON VILLAGE RD',2052100],['27 MANSION ST',2010498],['26 SCHNEIDER AVE',2019533],['59 LORNE CRES',2026226]])
        if(i===0){eq(r.districtsAt(9076.61,9065.84),[]);eq(r.byAddress('Kitchener','1165 Doon Village Road').map(a=>[a.id,a.partIV,a.partV]),[[954,true,false]])}
      }else if(mode==='wide'){
        eq(r.byAddress('Kitchener','27 Mansion Street').map(a=>a.buildings),[[2010498,2172021]])
        if(i===0){eq(r.districtsAt(4144.82,2593.23),[]);eq(r.byAddress('Kitchener','112 Benton Street').map(a=>a.raw.CATEGORY),['LISTED'])}
      }else{
        if(i===0)eq(r.byAddress('Kitchener','25 Maynard Avenue').map(a=>[a.id,a.partIV,a.partV]),[[33,true,true]])
        await q.zones(x,z)
        eq(q.counters().handles,0)
        eq(new Set(q.counters().parents.map(a=>a.place)).size,4)
        eq(q.counters().parents,before.parents)
      }
      const after=draw()
      eq(previous,state());eq(base.costs,after.costs)
      const changes=after.pixels.reduce((n,v,j)=>n+Number(v!==base.pixels[j]),0)
      eq(changes,0)
      const jpg=canvas.toDataURL('image/jpeg',.92).split(',')[1]
      c.copy(old);c.updateMatrixWorld();w.gfx.sky.position.copy(c.position)
      return {jpg,cost:after.costs,changes,y:w.p.y}
    },{i,pose,mode})
    const {jpg,...details}=result
    console.log(i,mode,details)
    writeFileSync(folder+'/pose'+i+mode+'.jpg',Buffer.from(jpg,'base64'))
  }
  if(i===0)console.log(await p.evaluate(async()=>{
    const q=heritageProbe
    if(!q.review(0,false)||!q.review(8,false)||q.review(8.01,false)||!q.review(100,true))throw Error('Edge review')
    q.hold()
    const old=q.open().then(()=>false,()=>true)
    const end=performance.now()+15000
    while(!q.counters().waiting){if(performance.now()>end)throw Error('hold timeout');await new Promise(r=>setTimeout(r,10))}
    const n=q.counters().publications
    q.stop();q.stop()
    // The hold only applies to the in-flight page.
    await q.open();q.release()
    if(!await old||q.counters().publications!==n+1||q.counters().live!==1)throw Error('stale publication')
    q.stop();q.fail()
    if(await q.open().then(()=>true,()=>false)||q.counters().rows||q.inspect().available!==false)throw Error('partial publication')
    q.fail(false);await q.open()
    if(q.counters().rows!==1359)throw Error('retry')
    return 'Restart and retry passed'
  }))
 }
 }finally{try{await browser?.close()}finally{server.kill('SIGTERM')}}
})
import {writeFileSync} from 'node:fs'
