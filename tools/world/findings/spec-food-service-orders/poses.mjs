// Run with Node 24 from source and an empty output directory outside source.
// Use the customer side of the Lazeez half-box point
// and Williams from spec-restaurant-seating/measure.mjs.
import assert from 'node:assert/strict'
import {catalogPlugin} from '../../../things/feature-modules/catalog.mjs'
import {pack as terrain} from '../../../things/world-streaming/pack.mjs'
import {pack as navigation} from '../../../things/navigation/pack.mjs'
import {mkdtempSync,rmSync} from 'node:fs'
import {build} from 'esbuild'
import {readFileSync,writeFileSync,existsSync,mkdirSync,realpathSync} from 'node:fs'
import {chromium} from 'playwright-core'
import {resolve,sep} from 'node:path'


const read=f=>readFileSync(f,'utf8')
const out=resolve(process.argv[2])
mkdirSync(out,{recursive:true})
assert(!(realpathSync(out)+sep).startsWith(realpathSync('.')+sep))
const B={name:'B',id:39606058,feet:[263.72610303606064,-259.307780749278,-.5,.34],
  wide:[267.663454,10.25,-259.17135,263.5,8.855,-260.13,68]}
const C={name:'C',id:39606059,feet:[2.35,4.36,1,.34],
  wide:[3.85,2.56,8.21,.491,.82,4.36,72]}
// Bundle the live entry and worker in memory with the game's view settings.
const {blocks}=JSON.parse(read('public/assets/campus.json'))
const {outputFiles}=await build({plugins:[catalogPlugin()],write:false,preserveSymlinks:true,
  define:{__WIND_HEIGHTS__:JSON.stringify(blocks.map(b=>b.ref||b.shop||b.visit||b.h>=12?null:[b.id,b.base,b.h,...b.holes??[]]))},
  entryPoints:{main:'src/main.ts','assets/things/ambient-light-and-occlusion/worker':'src/things/ambient-light-and-occlusion/worker.ts'},
  bundle:true,external:['/assets/*'],minify:true,target:['es2022','safari16'],format:'esm',outdir:out,legalComments:'none'})
const legacy=process.argv.includes('--legacy')
const rows=[],errors=[]
const url='http://127.0.0.1/?qa'
let browser
const root=mkdtempSync(out+'/.orders-')
try{
    terrain(root)
    navigation(root)
    browser=await chromium.launch({headless:true,channel:'chrome',args:['--mute-audio','--enable-gpu','--use-angle=metal']})
    for(const start of [B,C]){
      const utc='2026-10-06T17:00:00Z'
      const minute=780
      const viewport={width:960,height:540}
      const page=await browser.newPage({viewport,deviceScaleFactor:1,locale:'en-CA',timezoneId:'America/Toronto'})
      page.on('console',m=>{if(m.type()==='error'||/WebGL.*INVALID/.test(m.text()))console.log(m.text().slice(0,1400))})
      page.on('pageerror',e=>{console.error(e);errors.push(e.message)})
      await page.route('**/*',r=>{
        const u=new URL(r.request().url()),path=u.pathname
        if(u.origin!==new URL(url).origin||path.includes('..'))return r.abort()
        if(path==='/')return r.fulfill({body:read('index.html'),contentType:'text/html'})
        const file=outputFiles.find(f=>f.path===out+path)
        if(file)return r.fulfill({body:file.text,contentType:path.endsWith('.css')?'text/css':'text/javascript'})
        const font=path.match(/^\/assets\/([a-z-]+)-(\d+)\.woff2$/)
        if(font)return r.fulfill({path:'node_modules/@fontsource/'+font[1]+'/files/'+font[1]+'-latin-'+font[2]+'-normal.woff2'})
        if(existsSync(root+path))return r.fulfill({path:root+path})
        return existsSync('public'+path)?r.fulfill({path:'public'+path}):r.abort()
      })
      await page.clock.setFixedTime(new Date(utc))
      await page.route('**/conditions',r=>r.fulfill({json:{clock:Date.parse(utc),report:null}}))
      await page.addInitScript(({minute,seed})=>{
        let s=seed
        Math.random=()=>((s=(Math.imul(s,1664525)+1013904223)>>>0)/4294967296)
        localStorage.setItem('waterloo.atmosphere.v1',JSON.stringify({sky:'Clear',minute}))
        const watch=new MutationObserver(()=>{
          if(window.walk&&document.body.classList.contains('ready')){walk.freeze();watch.disconnect()}
        })
        watch.observe(document,{subtree:true,attributes:true,attributeFilter:['class']})
      },{minute,seed:421})
      page.setDefaultTimeout(90000)
      const ready=()=>page.waitForFunction(()=>{
        if(!document.querySelector('#retry').hidden)throw Error(document.querySelector('#status').textContent)
        return window.walk&&walk.things.ready&&document.body.classList.contains('ready')&&
          +getComputedStyle(document.querySelector('#loading')).opacity===0
      })
      await page.goto(url)
      await ready()
      if(legacy)await page.evaluate(async()=>{
        await walk.materialQA.mode({legacy:true})
        walk.renderer.shadowMap.enabled=false
      })
      const row={start,utc,legacy,views:[],actions:[]}
      rows.push(row)
      const place=async pose=>{
        await page.evaluate(async({pose:{id,feet:[u,v,q,pitch]},minute})=>{
          const w=walk,l=w.plan.layouts.find(l=>l.b.id===id),door=l.doors[0]
          w.waterloo.set({minute,sky:'Clear'})
          if(!await w.go(door.x,door.z,door.yaw,.14))throw Error('travel')
          const r=w.rooms.load(l,1)
          await r.ready
          await document.fonts.ready
          const [x,z]=id===39606058?[u,v]:r.world(u,v),yaw=id===39606058?q:r.yaw+q*Math.PI/2
          w.rooms.enter(r)
          w.p.teleport(x,r.y,z,yaw)
          w.chase.distance=id===39606058?2.7:4.5
          w.chase.place(yaw,pitch)
          w.update(0,true)
        },{pose,minute})
      }
      async function views(pose){
        for(const view of ['chase','wide']){
          if(view!=='chase'&&!pose[view])continue
          const sample=await page.evaluate(frame=>{
            const w=walk,r=w.rooms.active,c=w.chase.camera,old=c.clone()
            const at=(u,y,v)=>{if(r.l.b.id===39606058)return [u,y,v];const [x,z]=r.world(u,v);return [x,r.y+y,z]}
            try{
              if(frame){
                c.position.set(...at(...frame))
                c.lookAt(...at(...frame.slice(3)))
                c.fov=frame[6];c.updateProjectionMatrix();c.updateMatrixWorld(true)
              }
              const costs=[],gl=w.renderer.getContext(),pixel=new Uint8Array(4)
              for(let n=-3;n<20;n++){
                const t=performance.now()
                w.render()
                gl.readPixels(1,1,1,1,gl.RGBA,gl.UNSIGNED_BYTE,pixel)
                if(n>=0)costs.push(performance.now()-t)
              }
              const samples=[]
              while(samples.length<8){
                w.render()
                const {calls,triangles}=w.info(),last=samples.at(-1)
                samples.push([calls,triangles])
                if(last?.[0]===calls&&last[1]===triangles)break
              }
              const {x,y,z,yaw,pitch,blocked,wet}=w.info(),{minute,sky,year,month,day}=w.waterloo.value
              return {x,y,z,yaw,pitch,blocked,wet,samples,costs:costs.sort((a,b)=>a-b),minute,sky,date:[year,month,day],eye:c.position.toArray(),
                fov:c.fov,room:r.l.b.id,level:r.level}
            }finally{c.copy(old);c.updateMatrixWorld(true)}
          },pose[view])
          row.views.push({name:pose.name,view,...sample})
          console.log(view,JSON.stringify(sample));await page.screenshot({path:resolve(out,pose.name+'-'+view+'.png')})
          assert.equal(sample.room,pose.id);assert.equal(sample.level,1)
          assert.equal(sample.minute,minute);assert.equal(sample.sky,'Clear')
          assert.deepEqual(sample.date,[2026,10,6])
          assert.deepEqual(sample.samples.at(-2),sample.samples.at(-1))
          assert(!sample.blocked&&!sample.wet)
        }
      }
      async function observe(stage){
        const value=await page.evaluate(()=>{
          const w=walk,{cash,item,history,property}=w.city.state.data
          const id=property?.food,unit=id&&w.inventoryQA?.service.get(id)
          return {cash,item:item?.type,left:item?.left,id,inventory:unit?.def.portions,place:unit?.place,
            hand:w.life.product,motion:w.life.motion,visible:w.life.hands.held?.visible,history:history[0],
            room:w.rooms.active?.l.b.id,position:[w.p.x,w.p.y,w.p.z],notice:w.city.message,
            prompt:document.querySelector('#act').innerText}
        })
        row.actions.push({stage,...value})
        console.log(start.name,stage,JSON.stringify(value))
      }
      const tick=n=>page.evaluate(n=>{for(let i=0;i<n;i++)walk.update(1/60);walk.render()},n)
      await place(start)
      await tick(60)
      if(start===B)console.log('counter',await page.evaluate(()=>{
        const w=walk,r=w.rooms.active,q=[...new Set([...r.activity.points.cells.values()].flat())].find(p=>p.product==='half')
        return {point:[q.x,q.y,q.z],radius:q.radius,service:w.city.servicePoint()?.product,
          offer:w.controls.arbitration.service.current().interact?.label,
          candidates:w.life.candidates(w.p,w.chase,w.rooms,w.site,w.crowd).map(o=>o.label)}
      }))
      const report=await page.evaluate(()=>{
        const w=walk,gl=w.renderer.getContext(),r=w.rooms.active
        return {roomVisible:r.group.visible,failures:w.renderer.info.programs.filter(p=>!gl.getProgramParameter(p.program,gl.LINK_STATUS)).map(p=>gl.getProgramInfoLog(p.program)),error:gl.getError()}
      })
      console.log('GL',JSON.stringify(report))
      row.gl=report
      await views(start)
      await observe('before')
      await page.keyboard.press('e');await tick(1);await observe('first')
      await tick(60);await observe('settled')
      const seat=await page.evaluate(()=>{const w=walk,q=w.life.seat?.point;return q&&w.rooms.active.toRoom([q.x,q.z])})
      console.log('seat',seat)
      row.seat=seat
      await page.screenshot({path:resolve(out,start.name+'-result.png')})
      await page.close()
    }
    writeFileSync(resolve(out,'probe.json'),JSON.stringify({rows,errors},null,2)+'\n')
    assert.deepEqual(errors,[])
  }finally{
    try{await browser?.close()}finally{rmSync(root,{recursive:true,force:true})}
  }
