// Node 24, from source. Pass an external output directory and an optional Chrome binary.
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {mkdirSync,writeFileSync} from 'node:fs'
import {resolve,sep} from 'node:path'
import assert from 'node:assert/strict'
import {chromium} from 'playwright-core'
import {withViewBuild} from '../../../build.mjs'
const out=resolve(process.argv[2])
assert(out!==process.cwd()&&!out.startsWith(process.cwd()+sep))
mkdirSync(out,{recursive:true})
const poses=[
 ['court',442.135,-361.489,2.063547,[487,40,-325],[416,36,-384]],
 ['tea',415.96,-341.02,-1.077944,[358,36,-330],[414,38,-379]],
 ['north',770.795,-153.243,2.245731,[813,34,-190],[750,28,-145]],
 ['sill',439.051,-359.833,2.063547,[444,13,-358],[438,10,-359]],
 ['reader',439.405,-358.752,2.063547,[444,13,-358],[438,10,-359]],
 ['link',212.516,-717.286,-1.071623,[148,53,-634],[258,39,-677]],
 ['south',264.55,-624.397,-1.071671,[148,53,-634],[258,39,-677]],
 ['flight',442.135,-361.489,2.063547,[388,185,-371],[426,10,-389]]
]
await withViewBuild(out,async root=>{
 const server=spawn(process.execPath,['tools/server.mjs','--view-root',root],{
   env:{...process.env,HOST:'127.0.0.1',PORT:'0'},stdio:['ignore','pipe','inherit']})
 let browser
 try{
  const [line]=await once(server.stdout,'data')
  browser=await chromium.launch({...(process.argv[3]?{executablePath:process.argv[3]}:{channel:'chrome'}),headless:true,args:['--mute-audio','--enable-gpu','--use-angle=metal','--ignore-gpu-blocklist']})
  const rows=[]
  for(const [season,date] of [['day','2026-10-06T17:00Z'],['term','2026-10-07T01:00Z'],['summer','2026-07-08T01:00Z']]){
   const page=await browser.newPage({viewport:{width:960,height:540},deviceScaleFactor:1})
   const errors=[]
   page.on('pageerror',e=>{errors.push(e.message);console.error(e)})
   const instant=new Date(date)
   await page.clock.setFixedTime(instant)
   await page.route('**/conditions',r=>r.fulfill({json:{clock:+instant,report:null}}))
   await page.addInitScript(()=>{
    let s=12345
    Math.random=()=>((s=(Math.imul(s,1664525)+1013904223)>>>0)/4294967296)
    localStorage.setItem('waterloo.atmosphere.v1',JSON.stringify({sky:'Clear'}))
    const watcher=new MutationObserver(()=>{
     if(window.walk&&document.body.classList.contains('ready')){walk.freeze();watcher.disconnect()}
    })
    watcher.observe(document,{subtree:true,attributes:true,attributeFilter:['class']})
   })
   await page.goto(line.toString().match(/http:\/\/127\.0\.0\.1:\d+\//)[0]+'?qa')
   await page.waitForFunction(()=>window.walk&&walk.things.ready&&document.body.classList.contains('ready')&&+getComputedStyle(document.querySelector('#loading')).opacity===0,null,{timeout:120000})
   await page.evaluate(ms=>walk.clockQA.pin(ms,'Clear'),+instant)
   for(const [id,x,z,yaw,eye,target] of season==='day'?poses:poses.slice(0,1)){
    assert.ok(await page.evaluate(async({x,z,yaw})=>{
     const ok=await walk.go(x,z,yaw,.1)
     await walk.terrain.loadStart(x,z,410)
     await Promise.all([...walk.terrain.pending.values()])
     walk.chase.distance=2.7;walk.chase.place(yaw,.1);walk.update(0,true)
     return ok
    },{x,z,yaw}))
    for(const wide of [false,true]){
     const name=season+'-'+id+(wide?'-wide':'')
     const row=await page.evaluate(({wide,eye,target})=>{
      const c=walk.chase.camera,original=c.clone()
      if(wide){c.position.set(...eye);c.lookAt(...target);c.fov=72;c.updateProjectionMatrix();c.updateMatrixWorld(true)}
      walk.render()
      const {x,y,z,inside,blocked,wet,calls,triangles,textures}=walk.info()
      const stats={x,y,z,inside,blocked,wet,calls,triangles,textures,minute:walk.waterloo.value.minute,sky:walk.waterloo.value.sky,fov:c.fov,eye:c.position.toArray()}
      if(wide){c.copy(original);c.updateMatrixWorld(true)}
      return stats
     },{wide,eye,target})
     console.log(name,JSON.stringify(row))
     rows.push({name,...row})
     await page.screenshot({path:resolve(out,name+'.png')})
     assert.equal(row.minute,season==='day'?780:1260)
     assert.equal(row.blocked,false)
     assert.equal(row.wet,false)
     assert.equal(row.inside,undefined)
     assert.equal(row.sky,'Clear')
     assert.ok(Math.hypot(row.x-x,row.z-z)<.001)
     assert.ok(row.calls>0&&row.triangles>0)
    }
   }
   assert.deepEqual(errors,[])
   await page.close()
  }
  writeFileSync(resolve(out,'stats.json'),JSON.stringify(rows,null,2)+'\n')
 }finally{try{await browser?.close()}finally{server.kill()}}
})
