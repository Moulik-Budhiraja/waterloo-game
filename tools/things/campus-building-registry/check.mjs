// The capture harness requires at least two ticks. Keep its comparison
// utilities but use the Arts replay for zero-tick imports and independent FOV.
import {withGame} from '../../world/findings/eit-exit-frame-height/view.mjs'
import {difference,entry} from '../capture-harness/compare.mjs'
import {pack} from '../world-streaming/pack.mjs'
import {bundle,setup,live} from './browser.mjs'
import {driver,exercise} from './cases.mjs'
import {chromium} from 'playwright-core'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {realpathSync,mkdirSync,writeFileSync} from 'node:fs'
import {join,sep,resolve} from 'node:path'
import {createCanvas,loadImage} from '@napi-rs/canvas'
import assert from 'node:assert/strict'

const option=k=>process.argv[process.argv.indexOf(k)+1]
const through=Number(option('--through'))
assert([1,2].includes(through))
const path=resolve(option('--out'))
assert(!(path+sep).startsWith(realpathSync('.')+sep))
mkdirSync(path,{recursive:true})
const out=realpathSync(path)
assert(!(out+sep).startsWith(realpathSync('.')+sep))

async function lettering(page,near){
 return page.evaluate(near=>{
  const {arch,plan,gfx}=walk
  const poster=gfx.poster,original=poster.tile,bindings={}
  try{
   for(const l of plan.layouts){
    if(!['LIB','PSE','HLTH','DC','MC'].includes(l.b.ref))continue
    const tiles=bindings[l.b.ref]=[]
    poster.tile=function(...args){
     const uv=original.apply(this,args)
     tiles.push([args,uv])
     return uv
    }
    const model=arch.make(l,near)
    model.group.traverse(o=>o.geometry?.dispose())
   }
  }finally{poster.tile=original}
  return bindings
 },near)
}

const reference={}
let startup
async function trial(browser,url,n,js){
 const d=driver(out)
 const data=d.setCase(n)
 const context=await browser.newContext({viewport:{width:960,height:540},deviceScaleFactor:1})
 try{
  const errors=[],page=await context.newPage()
  page.on('pageerror',e=>{errors.push(String(e));console.error(e)})
  page.on('console',m=>{if(m.type()==='error'||m.text().includes('Missing sign')){errors.push(m.text());console.error(m.text())}})
  const epoch=Date.parse('2026-12-19T17:00:00Z')
  await page.clock.setFixedTime(new Date(epoch))
  await page.route('**/conditions',r=>r.fulfill({json:{clock:epoch,report:null}}))
  await page.addInitScript(()=>{
   let s=12345
   Math.random=()=>((s=(Math.imul(1664525,s)+1013904223)>>>0)/4294967296)
   localStorage.setItem('waterloo.atmosphere.v1',JSON.stringify({sky:'Clear',minute:720}))
   const raf=requestAnimationFrame.bind(window)
   window.requestAnimationFrame=f=>raf(t=>{window.walk?.freeze();f(t)})
  })
  if(js)await setup(page,d.root,n,js)
  await page.goto(url+'?qa')
  await page.waitForFunction(()=>window.walk?.things.ready&&document.body.classList.contains('ready')&&getComputedStyle(document.querySelector('#loading')).opacity==='0'&&walk.gfx.poster.entries.size,null,{timeout:90000})
  await page.evaluate(async()=>{
   const w=walk
   w.freeze()
   await document.fonts.ready
   if(!await w.go(57.8,58.1,1.438,.084))throw Error('Arrival failed')
   await w.terrain.loadStart(57.8,58.1,410)
   await w.streaming?.drain()
   w.update(0,true)
   await Promise.all([...w.gfx.lights.maps.values()].map(m=>m.ready))
   await Promise.all([...w.terrain.pending.values()])
   window.original=w.chase.camera.clone()
   const {sky,minute}=w.waterloo.value
   if(sky!=='Clear'||minute!==720)throw Error('Unexpected sky or time')
  })
  const before={},frames=[]
  let bindings
  for(const phase of ['before','after']){
   if(phase==='after'&&n){
    const result=n<=3?await exercise(n,d,data):await live(page,n,d.trace)
    if(n===4)startup=result.startup
    if(n===9)assert.deepEqual(result.startup,startup)
    console.log('case',n,result)
   }
   const signs=await lettering(page,phase==='before')
   if(bindings){
    // Distant architecture may omit a sign entirely. Compare the actual
    // omitted quads on the same live mounts and keep full detail if visible.
    await page.evaluate(({near,far})=>{
     const restore=[]
     for(const [l,model] of walk.arch.live){
      const ref=l.b.ref
      if(!near[ref]?.length||!model.near)continue
      for(const [args,[u,v,r,t]] of near[ref]){
       if(far[ref].some(([key])=>JSON.stringify(key)===JSON.stringify(args)))continue
       model.group.traverse(o=>{
        const uv=o.geometry?.attributes.uv?.array,idx=o.geometry?.index
        if(!uv||!idx)return
        for(let i=0;i<uv.length;i+=2){
         if(uv[i]!==u||uv[i+1]!==v||uv[i+4]!==r||uv[i+5]!==t)continue
         const j=idx.array.indexOf(i/2)
         if(j<0)continue
         const original=idx.array.slice(j,j+6)
         restore.push(()=>{idx.array.set(original,j);idx.needsUpdate=true})
         idx.array.fill(i/2,j,j+6);idx.needsUpdate=true
        }
       })
      }
     }
     if(!restore.length)throw Error('Missing live lettering mount')
     window.restoreText=()=>restore.reverse().forEach(f=>f())
    },{near:bindings,far:signs})
    for(const view of ['player','wide']){
     await page.evaluate(wide=>{
      const c=walk.chase.camera
      c.copy(window.original)
      if(wide){c.fov=76;c.position.set(36,67,79);c.lookAt(-20,18,29)}
      c.updateProjectionMatrix();c.updateMatrixWorld();walk.render()
     },view==='wide')
     const raw=await page.screenshot({path:join(out,n+'-detail-'+view+'.png')})
     const ctx=createCanvas(960,540).getContext('2d')
     ctx.drawImage(await loadImage(raw),0,0)
     const delta=ctx.getImageData(0,0,960,540).data.reduce((m,v,i)=>Math.max(m,Math.abs(v-before[view].pixels[i])),0)
     console.log(view,'omitted lettering maximum delta',delta)
     assert(delta<=1,'lettering mismatch')
    }
    await page.evaluate(()=>{window.restoreText();walk.chase.camera.copy(window.original)})
   }
   else {bindings=signs;console.log('lettering',Object.entries(signs).map(([k,v])=>[k,v.length]))}
   for(const view of ['player','wide']){
    const info=await page.evaluate(wide=>{
     const w=walk,c=w.chase.camera
     c.copy(window.original)
     if(wide){
      c.fov=76
      c.position.set(36,67,79)
      c.lookAt(-20,18,29)
     }
     c.updateProjectionMatrix();c.updateMatrixWorld()
     w.render()
     const {calls,triangles,inside,blocked,wet,y}=w.info()
     const fov=c.fov
     c.copy(window.original)
     return {calls,triangles,inside,blocked,wet,y,fov}
    },view==='wide')
    console.log(n,phase,view,info)
    assert(!info.blocked&&!info.wet&&!info.inside&&Math.abs(info.y-5.207)<=.001)
    assert.equal(info.fov,view==='wide'?76:55)
    const name=n+'-'+phase+'-'+view+'.png'
    const png=await page.screenshot({path:join(out,name)})
    const canvas=createCanvas(960,540),ctx=canvas.getContext('2d')
    ctx.drawImage(await loadImage(png),0,0)
    const pixels=ctx.getImageData(0,0,960,540).data
    if(n===0)reference[view]={info,pixels}
    if(through===2&&n>=4){
     const original=reference[view]
     assert.deepEqual([info.calls,info.triangles],[original.info.calls,original.info.triangles])
     assert(pixels.every((v,i)=>i%4===3||Math.abs(v-original.pixels[i])<=1),'service changed '+name)
    }
    if(phase==='before')before[view]={info,pixels}
    else{
     assert.equal(difference(before[view].info,info),undefined)
     const other=before[view].pixels
     assert(pixels.every((v,i)=>i%4===3||Math.abs(v-other[i])<=1),'pixel change '+name)
     if(n===(through===1?1:4))writeFileSync(join(out,view+'.jpg'),canvas.toBuffer('image/jpeg',95))
    }
    frames.push({info,...await entry(out,name)})
   }
  }
  assert.deepEqual(errors,[])
  writeFileSync(join(out,n+'.json'),JSON.stringify({frames,bindings,trace:d.trace}))
 }finally{d.dispose();await context.close()}
}

await withGame(out,async root=>{
 pack(root)
 const server=spawn(process.execPath,['tools/server.mjs','--view-root',root],{env:{...process.env,HOST:'127.0.0.1',PORT:'0'},stdio:['ignore','pipe','inherit']})
 let browser
 try{
  const [line]=await once(server.stdout,'data')
  browser=await chromium.launch({channel:'chrome',headless:true,args:['--mute-audio','--enable-gpu','--use-angle=metal','--ignore-gpu-blocklist']})
  const url=line.toString().match(/http:\/\/127\.0\.0\.1:\d+\//)[0]
  const js=through===2?await bundle(out):undefined
  for(const n of through===2?[0,1,2,3,4,5,6,9]:[1,2,3])await trial(browser,url,n,js)
 }finally{
  try{await browser?.close()}finally{server.kill('SIGTERM')}
 }
})
