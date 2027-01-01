// node tools/things/tree-framework/check.mjs OUT [private staged view root]
// Acceptance checks 1 and 2 of design/specs/tree-framework.md in the running
// game, with the earlier mesh of each tree at the same poses and its frame cost.
// The page asks for the trees, because the game does not show them yet.
import {withViewBuild,withStagedViews} from '../../build.mjs'
import {select} from '../capture-harness/schema.mjs'
import {prime,settle,boundary,draw} from '../../../src/things/capture-harness/browser.mjs'
import {SPRIGS,sprig} from '../../../src/things/tree-framework/growth.ts'
import {chromium} from 'playwright-core'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {setTimeout as delay} from 'node:timers/promises'
import {join,resolve} from 'node:path'
import {mkdirSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {createCanvas,loadImage} from '@napi-rs/canvas'

const out=resolve(process.argv[2]),when='2026-07-16T13:00:00-04:00',sky='Clear'
mkdirSync(out)
// The game keeps the exposure of eight views at most, the player's among them.
const sites=[
  {name:'summer',row:3784,pose:[-727,-688,0,-.18],last:6,cameras:[
    {id:'wide',at:[-729,34,-664],angles:[0,.43]},
    {id:'ring',at:[-728.98,16.8445,-691.6],angles:[0,0]},
    {id:'fork',at:[-728.98,21,-689],angles:[0,0]},
    {id:'foot',at:[-728.2,16.35,-691.3],angles:[.54,.42]},
    {id:'level',at:[-728.98,21.5,-674],angles:[0,0]},
    {id:'nearby',at:[-716,17.6,-676],angles:[-1.9,.02]}]},
  {name:'street',row:11742,pose:[1072,-638,0,-.15],last:9,cameras:[
    {id:'wide',at:[1074,26,-625],angles:[0,.6]},
    {id:'foot',at:[1074.9,2.6,-642.2],angles:[.58,.52]},
    {id:'sky',at:[1073.2,2.9,-640.4],angles:[-.25,-.8]}]}
]
const near=(a,b,by=.001)=>assert.ok(Math.abs(a-b)<=by,a+' is not '+b)
const report={},failures=[]
// A failed check is reported at the end, so that one launch shows all of them.
async function step(name,fn){
  try{return await fn()}catch(e){failures.push(name+': '+e.message.slice(0,3000));console.error('not ok',name,e.message.slice(0,3000));process.exitCode=1}
}
async function pixels(png){
  const image=await loadImage(png),g=createCanvas(image.width,image.height).getContext('2d')
  g.drawImage(image,0,0)
  return g.getImageData(0,0,image.width,image.height).data
}
// The number of pixels that differ by more than one code in any channel.
async function changed(a,b){
  const [p,q]=await Promise.all([a,b].map(pixels))
  let n=0
  for(let i=0;i<p.length;i+=4)n+=+(Math.max(Math.abs(p[i]-q[i]),Math.abs(p[i+1]-q[i+1]),Math.abs(p[i+2]-q[i+2]))>1)
  return n
}
async function check(browser,url,site){
  const {name,row,pose,last}=site,summer=row===3784,c=select('design/specs/capture-harness.md','quad')
  c.wait.push('environment-state/published','tree-framework/ready')
  Object.assign(c,{ticks:1,seed:17,inputs:[],stills:[0],level:'ground',pose,when,sky,
    fixtures:{'game-clock':{instant:Date.parse(when)},'environment-state':{global:{sky,wind:[0,0]}},'tree-framework':{row}},
    cameras:[{id:'chase',type:'player'},...site.cameras.map(v=>({type:'fixed',...v}))]})
  const page=await browser.newPage({viewport:{width:960,height:540},deviceScaleFactor:1,locale:'en-CA',timezoneId:'America/Toronto',reducedMotion:'reduce'})
  const errors=[],log=report[name]={views:{}},views=new Map(c.cameras.map(v=>[v.id,v]))
  page.on('pageerror',e=>errors.push(String(e)))
  page.on('console',m=>{if(m.type()==='error'||/GL_INVALID_|Shader Error/.test(m.text()))errors.push(m.text().slice(0,1200))})
  await page.route('**/conditions',r=>r.fulfill({json:{clock:Date.parse(when),report:null}}))
  await page.addInitScript(()=>{window.elapsedNow=performance.now.bind(performance)})
  await page.addInitScript(prime,c)
  await page.addInitScript({content:'window.__draw='+draw})
  await page.goto(url+'?qa&trees',{timeout:120000})
  // The capture clock stands still, so keep time here.
  for(const limit=Date.now()+180000;!await page.evaluate(()=>{
    if(!document.querySelector('#retry').hidden)throw Error(document.querySelector('#status').textContent)
    return !!window.walk&&document.body.classList.contains('ready')&&getComputedStyle(document.querySelector('#loading')).opacity==='0'
  });await delay(250))assert.ok(Date.now()<limit,'The game did not load')
  // A failed shader only shows in the console, so name it with the failure.
  await page.evaluate(settle,c).catch(async e=>{
    const logs=await page.evaluate(()=>{
      const gl=walk.renderer.getContext()
      return walk.renderer.info.programs.filter(p=>!gl.getProgramParameter(p.program,gl.LINK_STATUS))
        .map(p=>[p.name,gl.getProgramInfoLog(p.program),gl.getShaderInfoLog(p.vertexShader),gl.getShaderInfoLog(p.fragmentShader)].join(' '))
    })
    throw Error([e.message.split('\n')[0],...logs,...errors].join('\n'))
  })
  const snapshot=await page.evaluate(boundary,{views:c.cameras,tick:0})
  // Choose the trees of each camera afresh. A fixed view restores the arrays
  // of the walking camera but not the record of what each slot holds. Time
  // stands still here, so also visit the wind once, as every frame of the game
  // does. It gives a new crown the cutout of its shadow.
  const fresh=()=>page.evaluate(()=>{
    const {woods,p,chase,atmosphere,renderer}=walk
    for(const a of woods.layers.flat())a.slots.length=0
    woods.update(p.x,p.z,chase.camera)
    atmosphere.view(renderer,chase.camera,true)
  })
  async function take(id,label){
    await fresh()
    const {png,calls,triangles}=await page.evaluate(view=>{
      const shot=__draw({view,tick:0})
      return {...shot,png:walk.renderer.domElement.toDataURL().split(',')[1]}
    },views.get(id))
    const gl=await page.evaluate(()=>{const g=walk.renderer.getContext();return [g.getError(),g.isContextLost(),walk.renderer.info.programs.length]})
    await step(`${name} ${label} ${id} draws cleanly`,()=>{assert.deepEqual(gl.slice(0,2),[0,false]);assert.deepEqual(errors.splice(0),[])})
    const image=Buffer.from(png,'base64')
    writeFileSync(join(out,`${name}-${label}-${id}.png`),image)
    log.views[label+'-'+id]={calls,triangles,programs:gl[2]}
    return {image,calls,triangles}
  }
  // Every other tree within 20 m, and each tree that is drawn for the player.
  const others=async()=>{
    await fresh()
    return page.evaluate(row=>{
      const {woods,p}=walk,own=[...woods.grid.around(p.x,p.z,40)].find(t=>t.row===row)
      return {rows:[...woods.grid.around(p.x,p.z,20)].filter(t=>t!==own).map(t=>[t.row,t.type,t.variant,t.x,t.y,t.z,t.turn,t.sx,t.sz]),
        drawn:woods.layers.flat().flatMap(({bark})=>Array.from({length:bark.count},(_,i)=>Array.from(bark.instanceMatrix.array.slice(16*i,16*i+16))))
          .filter(m=>Math.hypot(m[12]-own.x,m[14]-own.z)>.01).map(String).sort()}
    },row)
  }
  const swap=old=>page.evaluate(([row,old])=>old?walk.treeQA.revert(row):walk.treeQA.restore(),[row,old])
  async function state(){
    const list=await page.evaluate(()=>walk.treeQA.observe()),t=list.find(t=>t.row===row)
    assert.ok(t,'The tree has not grown')
    return t
  }
  async function verify(s){
    const t=await state(),[wood,leaf]=await page.evaluate(row=>walk.treeQA.inspect(row),row)
    near(t.rings.exported,.222289);near(t.rings.posed,t.dbh/100)
    assert.equal(t.colliders.length,1)
    const [X,Z]=summer?t.crown:[4.66995,5.53385]
    let reach=0
    for(const list of summer?[leaf]:[wood,leaf])for(let i=0;i<list.length;i+=3)reach=Math.max(reach,Math.hypot(list[i]/X,list[i+2]/Z))
    assert.ok(reach<=1.0001,'The tree leaves its outline: '+reach)
    // The sides of every print fix the size of the blades on it.
    const [length,width]=[t.blade.length,t.blade.width],full=sprig(t.blade)
    let worst=0
    for(let i=0;i<leaf.length;i+=12)for(let k=0;k<4;k++){
      const a=i+3*k,b=i+3*((k+1)%4),side=Math.hypot(leaf[a]-leaf[b],leaf[a+1]-leaf[b+1],leaf[a+2]-leaf[b+2])
      worst=Math.max(worst,Math.min(...SPRIGS.map(v=>Math.abs(side/(v*full)-1))))
    }
    assert.ok(worst<.03,'A blade is stretched by '+worst)
    assert.deepEqual(t.parts,['stem','sprays'])
    assert.equal(t.sockets.length,t.name.startsWith('tiered')?33:13)
    assert.equal(t.sprigs,t.name.startsWith('tiered')?768:2304)
    ;(log.seconds??=[]).push({s,name:t.name,height:t.height,dbh:t.dbh,inferred:t.inferred,rings:t.rings,base:t.base,crown:t.crown,foot:t.foot,
      colliders:t.colliders,blade:[length,width],reach,stretch:worst,cost:t.cost,texture:t.texture,yaw:t.yaw})
    return t
  }
  const before=await others()
  const calm=label=>step(name+' '+label+' leaves the other trees alone',async()=>assert.deepEqual(await others(),before))
  const same=(id,label,note)=>step(name+' '+note+' '+id,async()=>{
    const n=await changed((await take(id,label)).image,start[id].image)
    ;(log.changed??={})[label+'-'+id]=n
    assert.equal(n,0,n+' pixels differ')
  })
  const first=await verify(0)
  log.programs=await page.evaluate(()=>walk.renderer.info.programs.length)
  const start={}
  for(const {id} of c.cameras)start[id]=await take(id,0)
  writeFileSync(join(out,name+'-player.png'),await page.screenshot())
  // The same poses with the mesh that this tree had before.
  await swap(true)
  for(const {id} of c.cameras){
    const {image}=await take(id,'old')
    ;(log.changed??={})['old-'+id]=await changed(image,start[id].image)
  }
  if(summer)await step('summer nearby place is unchanged',()=>assert.equal(log.changed['old-nearby'],0))
  await calm('the earlier mesh')
  // Time both in turn through a one pixel read, as the baseline probe does.
  log.growMs=await page.evaluate(()=>{const ms=[];for(let i=0;i<8;i++){const t=elapsedNow();walk.treeQA.restore();ms.push(elapsedNow()-t)}return ms.sort((a,b)=>a-b)})
  const frames={old:[],new:[]}
  for(let round=0;round<10;round++)for(const mesh of round%2?['new','old']:['old','new']){
    await swap(mesh==='old');await fresh()
    const {ms,...rest}=await page.evaluate(()=>{
      const gl=walk.renderer.getContext(),px=new Uint8Array(4),ms=[]
      for(let i=0;i<24;i++){
        const t=elapsedNow()
        walk.render()
        gl.readPixels(480,270,1,1,gl.RGBA,gl.UNSIGNED_BYTE,px)
        if(i>=4)ms.push(elapsedNow()-t)
      }
      const {calls,triangles}=walk.renderer.info.render,{geometries,textures}=walk.renderer.info.memory
      return {ms,calls,triangles,geometries,textures}
    })
    frames[mesh].push(...ms)
    ;(log.cost??={})[mesh]=rest
  }
  await swap(false)
  // Other work on this computer slows some rounds, so give the faster frames too.
  for(const [mesh,ms] of Object.entries(frames)){
    ms.sort((a,b)=>a-b)
    const at=k=>+ms[Math.floor(k*ms.length)].toFixed(2)
    Object.assign(log.cost[mesh],{frames:ms.length,p10:at(.1),p25:at(.25),median:at(.5),p95:at(.95)})
  }
  if(summer){
    await step('summer measures',()=>{
      assert.equal(first.name,'upright-a');near(first.height,9.74,1e-6);near(first.dbh,22.228916,1e-5);assert.equal(first.inferred,true)
      near(first.base,3.3116,1e-6)
    })
    for(const [i,[dbh,h]] of [[3,3.65],[14,7.008],[41,15.972],[61,22],[90,22]].entries()){
      await page.evaluate(([row,dbh])=>walk.treeQA.replace(row,{dbh}),[row,dbh])
      await step('summer trunk of '+dbh+' cm',async()=>{
        const t=await verify(i+1)
        near(t.height,h,1e-6);near(t.rings.posed/2,dbh/200);near(t.crown[0],.28*h,1e-6)
        assert.deepEqual(t.blade,{length:.08,width:.045,form:'oval'})
      })
      for(const id of ['chase','ring','wide'])await take(id,i+1)
      await calm('a trunk of '+dbh+' cm')
    }
  }else{
    await step('street measures',()=>{
      near(first.height,7.58,1e-6);near(first.yaw,.47022,1e-6);near(first.colliders[0],.234934,1e-6)
      assert.equal(first.name,'upright-b')
    })
    await step('street probe touches at .283934 and clears at .285934',async()=>assert.deepEqual(log.probe=await page.evaluate(()=>{
      const {outdoor}=walk.phys,probe=new outdoor.constructor(),y=walk.treeQA.tree(11742).position[1]+1
      for(const w of outdoor.grid.at(1074,-643.57))if(w.a[0]===1074&&w.a[1]===-643.57)probe.line(w.a,w.b,w.r,w.base,w.top)
      return [.283934,.285934].map(x=>probe.blocked(1074+x,y,-643.57,.05,.01))
    }),[true,false]))
    await step('street rejects bad records',async()=>assert.deepEqual(log.rejected=await page.evaluate(()=>{
      const q=walk.treeQA
      return [()=>q.registerSpecies({key:'upright',kind:1,revision:1}),()=>q.validateGraph([[-1,0,0],[2,.5,0],[1,.5,0]])]
        .map(f=>{try{f();return ''}catch(e){return e.message}})
    }),['Duplicate species name in upright','Cyclic or unknown parent of axis 1']))
    for(const id of ['chase','wide'])await same(id,2,'a rejected record leaves the view')
    for(let s=3;s<9;s++){
      const kind=Math.floor((s-3)/2),variant=(s-3)%2
      await page.evaluate(([row,kind,variant])=>walk.treeQA.replace(row,{kind,variant}),[row,kind,variant])
      await step('street second '+s,async()=>{
        const t=await verify(s)
        assert.equal(t.name,['spreading','upright','tiered'][kind]+'-'+'ab'[variant])
        near(t.height,7.58,1e-6);near(t.yaw,.47022,1e-6);near(t.colliders[0],.234934,1e-6)
        assert.deepEqual([t.blade.length,t.blade.width],[[.11,.1],[.08,.045],[.04,.002]][kind])
      })
      await take('chase',s)
      const whole=await take('wide',s),masks={}
      for(const part of ['wood','leaves']){
        await page.evaluate(([row,wood])=>walk.treeQA.mask(row,wood,!wood),[row,part==='wood'])
        masks[part]=await take('wide',s+'-'+part)
        await step('street mask '+s+' '+part,()=>assert.ok(masks[part].triangles<whole.triangles&&!masks[part].image.equals(whole.image)))
      }
      await page.evaluate(row=>walk.treeQA.mask(row,true,true),row)
      await calm('second '+s)
    }
  }
  await swap(false)
  await step(name+' restores the record',()=>verify(last))
  await calm('the restored tree')
  for(const id of ['chase','wide'])await same(id,last,'restores the view')
  await step(name+' moves nobody',async()=>assert.deepEqual((await page.evaluate(boundary,{views:c.cameras,tick:0})).actors,snapshot.actors))
  if(!summer){
    // Walk to the other tree and back, and see that each mesh is made once and freed.
    const visits=[]
    for(const pose of [sites[0].pose,sites[1].pose,sites[0].pose,sites[1].pose])visits.push(await page.evaluate(async pose=>{
      if(!await walk.go(...pose))throw Error('No way there')
      await __take.drain();await walk.treeQA.settled()
      return {trees:walk.treeQA.observe().map(t=>t.row),stands:walk.woods.layers[0].filter(a=>a.own).length,meshes:walk.woods.group.children.length}
    },pose))
    log.visits=visits
    await step('street trees follow the walk',()=>{
      for(const [i,v] of visits.entries()){
        assert.ok(v.trees.includes(i%2?11742:3784));assert.equal(v.stands,v.trees.length)
      }
      assert.deepEqual(visits[2],visits[0]);assert.deepEqual(visits[3],visits[1])
    })
  }
  assert.deepEqual(errors,[])
  await page.evaluate(()=>{__take.close();capture.dispose()})
  await page.close()
}
// Without its model, or while the model is still on the way, the earlier tree
// keeps standing and the walk goes on.
async function without(browser,url,answer){
  const page=await browser.newPage({viewport:{width:960,height:540},deviceScaleFactor:1})
  try{
    await page.route('**/things/tree-framework/**',answer)
    await page.goto(url+'?qa&trees',{timeout:120000})
    await page.waitForFunction(()=>window.walk&&document.body.classList.contains('ready'),null,{timeout:180000})
    const state=await page.evaluate(async pose=>{
      // A step of the game would replace this journey with its own.
      walk.freeze()
      const late=new Promise(next=>setTimeout(()=>next('late'),40000)),start=performance.now()
      const arrived=await Promise.race([walk.go(...pose),late]),ms=performance.now()-start
      walk.woods.update(walk.p.x,walk.p.z,walk.chase.camera)
      return {ms,arrived,grown:walk.treeQA.observe().length,
        drawn:walk.woods.layers.flat().some(({bark})=>Array.from({length:bark.count},(_,i)=>bark.instanceMatrix.array.slice(16*i+12,16*i+15)).some(p=>Math.hypot(p[0]+728.98,p[2]+692.6)<.01))}
    },sites[0].pose)
    const {ms,...rest}=state
    assert.deepEqual(rest,{arrived:true,grown:0,drawn:true})
    return Math.round(ms)
  }finally{await page.close()}
}
const run=()=>withViewBuild(out,async root=>{
  const server=spawn(process.execPath,['tools/server.mjs','--view-root',root],{env:{...process.env,HOST:'127.0.0.1',PORT:'0'},stdio:['ignore','pipe','inherit']})
  let browser
  try{
    const [line]=await once(server.stdout,'data'),url=line.toString().match(/http:\/\/127\.0\.0\.1:\d+\//)[0]
    browser=await chromium.launch({channel:'chrome',headless:true,timeout:90000,
      args:['--mute-audio','--enable-gpu','--disable-accelerated-2d-canvas','--disable-gpu-rasterization','--use-angle=metal']})
    for(const [name,job] of [...sites.map(s=>[s.name,()=>check(browser,url,s)]),
      ['missing',async()=>{report.missing=await without(browser,url,r=>r.abort())}],['stalled',async()=>{report.stalled=await without(browser,url,()=>{})}]]){
      const n=failures.length
      await step(name,job)
      if(failures.length===n)console.log('ok',name)
    }
  }finally{
    writeFileSync(join(out,'report.json'),JSON.stringify({...report,failures},null,1))
    try{await browser?.close()}finally{if(server.exitCode===null){const done=once(server,'exit');server.kill();await done}}
  }
})
await (process.argv[3]?withStagedViews(process.argv[3],run):run())
