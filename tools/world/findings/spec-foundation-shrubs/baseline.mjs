// Current game only. Pass an empty sibling output folder. No new planting.
import {withViewBuild} from '../../../build.mjs'
import {load} from '../../wishlist.mjs'
import {project} from '../../../things/placement-data/geometry.mjs'
import {Ground} from '../../../../src/height.ts'
import {villas} from '../../../../src/west-villa-plan.ts'
import {chromium} from 'playwright-core'
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs'
import {dirname,resolve,join} from 'node:path'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import assert from 'node:assert/strict'

const read=f=>readFileSync('public/assets/'+f)
const city=JSON.parse(read('campus.json'))
const ground=new Ground(read('ground.bin').buffer,read('cover.bin').buffer)
console.log(city.date,{blocks:city.blocks.length,gardens:city.areas.filter(a=>a.type==='garden').length,
  hedges:city.streets.filter(s=>s.type==='hedge').length,shrubs:city.props.filter(p=>p[2]==='shrub').length,
  villaRows:villas.length,readers:load().filter(i=>i.deps.includes('foundation-shrubs')).map(i=>i.id)})
for(const [east,north,picks] of [[538085,4813795,[[195,200],[216,205]]],[540970,4809570,[[395,707],[403,737]]]]){
  const [[a,b],[c,d]]=picks
  console.log('separation m',Math.hypot(c-a,d-b)/10)
  for(const [u,v] of picks){
    const map=[east+u/10,north-v/10],p=project(map,'EPSG:26917').map(n=>n/100)
    console.log([u,v],map,p,'base',ground.surface(...p))
  }
}
for(const p of [[1064,-655],[1069,-655],[532.07,822.81]])console.log('raw',p,ground.surface(...p),ground.at(...p))
// Count all half-metre base cells touching the interior of the one-metre QA square.
const square=[]
for(const x of [1063.75,1064.25])for(const z of [-655.25,-654.75])square.push([x,z,ground.surface(x,z)])
console.log('Hazel base cells',square)
if(!process.argv[2])process.exit(0)
const out=resolve(process.argv[2])
assert.equal(dirname(out),dirname(process.cwd()))
mkdirSync(out)
const keys='yew juniper spirea hydrangea burning-bush forsythia ninebark potentilla barberry common-lilac rose-of-sharon dwarf-globe-cedar'.split(' ')
await withViewBuild(out,async root=>{
  const server=spawn(process.execPath,['tools/server.mjs','--view-root',root],
    {env:{...process.env,HOST:'127.0.0.1',PORT:'0'},stdio:['ignore','pipe','inherit']})
  let browser
  try{
    const [line]=await once(server.stdout,'data')
    browser=await chromium.launch({channel:'chrome',headless:true,args:['--mute-audio','--enable-gpu',...(process.platform==='darwin'?['--use-angle=metal']:[])]})
    const page=await browser.newPage({viewport:{width:960,height:540},deviceScaleFactor:1,timezoneId:'America/Toronto'})
    const errors=[]
    page.on('pageerror',e=>{console.error(e);errors.push(e.message)})
    page.on('console',m=>{if(m.type()==='error'){console.error(m.text());errors.push(m.text())}})
    page.setDefaultTimeout(150000)
    const epoch=Date.UTC(2026,6,25,16)
    await page.clock.setFixedTime(new Date(epoch))
    await page.route('**/conditions',r=>r.fulfill({json:{clock:epoch,report:null}}))
    await page.addInitScript(()=>{
      let s=17
      Math.random=()=>((s=(Math.imul(1664525,s)+1013904223)>>>0)/4294967296)
      const raf=requestAnimationFrame.bind(window)
      window.requestAnimationFrame=f=>raf(t=>{window.walk?.freeze();f(t)})
    })
    await page.goto(line.toString().match(/http:\/\/127\.0\.0\.1:\d+\//)[0]+'?qa')
    await page.waitForFunction(()=>window.walk?.things.ready&&document.body.classList.contains('ready')&&+getComputedStyle(document.querySelector('#loading')).opacity===0)
    await page.evaluate(async()=>{
      walk.freeze()
      walk.controls.clear()
      await document.fonts.ready
      walk.phenologyQA.setDepartures(0,0)
      walk.phenologyQA.setWater(20)
    })
    for(const [name,pose,eye,target,date,wind] of [
      ['villa',[532.07,822.81,-.799856,.20],[523,12,832],[535,-1,819],epoch,0],
      ['hazel',[1069,-655,1.2,.28],[1079,15,-649],[1064,2,-655],epoch,0],
      ['spring',null,null,null,Date.UTC(2026,3,20,16),5],
      ['autumn',null,null,null,Date.UTC(2026,9,15,16),10],
      ['winter',null,null,null,Date.UTC(2026,0,15,17),0]
    ]){
      const result=await page.evaluate(async({pose,date,wind,keys})=>{
        const w=walk
        w.clockQA.pin(date,undefined)
        w.environmentQA.replacePins('shrub-check',{wind:[wind,0],celsius:15,humidityPct:60,sky:'Clear',precipitation:'none',rateMmH:0,cloud:0,storm:false})
        if(pose&&!await w.go(...pose))throw Error('Arrival failed')
        await w.streaming.drain()
        w.update(0,true)
        await Promise.all([...w.gfx.lights.maps.values()].map(m=>m.ready))
        await Promise.all([...w.terrain.pending.values()])
        await w.groundQA?.settled()
        w.update(0,true)
        const e=w.environmentQA.current(),{x,y,z,inside,blocked,wet}=w.info()
        if(e.instant!==date||e.sky!=='Clear'||e.wind[0]!==wind||inside||blocked||wet)throw Error(JSON.stringify({e,x,y,z,inside,blocked,wet}))
        if(pose&&Math.hypot(x-pose[0],z-pose[1])>.001)throw Error('Player moved')
        const {service}=w.phenologyQA
        const plants=keys.map(k=>{const p=service.plant(k);return [k,p.cover,p.coloured,p.showy?p.flower:0]})
        const g=w.terrain.ground
        return {x,y,z,date:e.instant,wind:e.wind,base:g.surface(x,z),plants,
          sample:pose?.[0]===1069?[g.surface(1064,-655),g.finished(1064,-655)]:null}
      },{pose,date,wind,keys})
      console.log(name,JSON.stringify(result))
      for(const view of name==='hazel'?['player','wide','flight']:pose?['player','wide']:['player']){
        const {image,...data}=await page.evaluate(({view,eye,target})=>{
          const w=walk,c=w.chase.camera,normal=c.clone()
          try{
            if(view==='wide'){c.position.set(...eye);c.lookAt(...target)}
            if(view==='flight'){c.position.set(1064,175,-655);c.rotation.set(-Math.PI/2,0,0,'YXZ')}
            c.updateMatrixWorld(true)
            w.render()
            const {calls,triangles}=w.info()
            return {eye:c.position.toArray(),fov:c.fov,calls,triangles,image:w.renderer.domElement.toDataURL('image/png')}
          }finally{c.copy(normal);c.updateMatrixWorld(true)}
        },{view,eye,target})
        console.log(name,view,JSON.stringify(data))
        writeFileSync(join(out,name+'-'+view+'.png'),Buffer.from(image.split(',')[1],'base64'))
      }
    }
    assert.deepEqual(errors,[])
  }finally{await browser?.close();server.kill()}
})
