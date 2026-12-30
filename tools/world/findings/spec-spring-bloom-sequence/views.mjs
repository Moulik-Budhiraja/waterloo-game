// Adapted from the serviceberry survey. From source with a fresh absolute output directory beside it. Captures only the existing game.
import {withViewBuild} from '../../../build.mjs'
import {prime,settle,draw} from '../../../../src/things/capture-harness/browser.mjs'
import {chromium} from 'playwright-core'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {resolve,join,dirname} from 'node:path'
import {mkdirSync,writeFileSync,readFileSync} from 'node:fs'
import assert from 'node:assert/strict'

const out=resolve(process.argv[2])
assert.equal(dirname(out),dirname(process.cwd()))
mkdirSync(out)
const c=JSON.parse(readFileSync('tools/things/seasonal-phenology/april.json'))
c.when='2026-04-29T12:00:00-04:00'
c.fixtures['game-clock']={instant:Date.parse(c.when)}
c.level='ground'
const anchor=[1217.46,-4.67],paving=[1217.46,-3.67]
c.pose=[1216,1,-.10,-.08]
c.cameras=[
  {id:'player',type:'player'},
  {id:'wide',type:'fixed',at:[1218,15,-11],angles:[Math.PI,.92]},
  {id:'fruit',type:'fixed',at:[1217.46,6.7,-2.8],angles:[0,0]},
  {id:'walk',type:'fixed',at:[1217.46,4.1,-3.67],angles:[0,Math.PI/2]},
  {id:'flight',type:'fixed',at:[1217.46,545,-4.67],angles:[0,Math.PI/2]}
]
await withViewBuild(out,async root=>{
  const server=spawn(process.execPath,['tools/server.mjs','--view-root',root],{env:{...process.env,HOST:'127.0.0.1',PORT:'0'},stdio:['ignore','pipe','inherit']})
  let browser
  try{
    const [line]=await once(server.stdout,'data')
    const url=line.toString().match(/http:\/\/127\.0\.0\.1:\d+\//)[0]+'?qa'
    browser=await chromium.launch({channel:'chrome',headless:true,args:['--mute-audio','--enable-gpu',...(process.platform==='darwin'?['--use-angle=metal']:[])]})
    const page=await browser.newPage({viewport:{width:960,height:540},deviceScaleFactor:1,locale:'en-CA',timezoneId:'America/Toronto',reducedMotion:'reduce'})
    const errors=[]
    page.on('pageerror',e=>errors.push(String(e)))
    await page.route('**/conditions',r=>r.fulfill({json:{clock:Date.parse(c.when),report:null}}))
    await page.addInitScript(()=>{window.nativeNow=performance.now.bind(performance)})
    await page.addInitScript(prime,c)
    await page.goto(url)
    await page.waitForFunction(()=>{
      if(!document.querySelector('#retry').hidden)throw Error(document.querySelector('#status').textContent)
      return window.walk&&document.body.classList.contains('ready')&&getComputedStyle(document.querySelector('#loading')).opacity==='0'
    },null,{timeout:100000})
    const start=await page.evaluate(settle,c)
    console.log('setup',JSON.stringify(start))
    const site=await page.evaluate(([root,walkway])=>{
      const ground=walk.terrain.ground
      const trees=[...walk.woods.grid.around(...root,10)].filter(t=>Math.hypot(t.x-root[0],t.z-root[1])<6)
        .map(({x,y,z,h,type,variant,sx,sz})=>({x,y,z,h,type,variant,sx,sz}))
      return {trees,surfaces:[root,walkway].map(([x,z])=>[ground.at(x,z),ground.surface(x,z),ground.surfaces.groundAt(x,z)])}
    },[anchor,paving])
    console.log('site',JSON.stringify(site))
    for(const date of ['04-22','04-29','04-30','05-01','05-02','05-05','05-06','05-09','05-15','05-18','05-26','06-25','07-04','07-11','roof']){
      if(date==='roof'){
        const car=await page.evaluate(async()=>{
          let pose
          for(const p of [[1220.49,-84.71,0,.25],[1216.49,-89.71,-Math.PI/2,.24],
            [1224.49,-89.71,Math.PI/2,.24],[1220.49,-94.71,Math.PI,.25]]){
            if(!await walk.go(...p))continue
            walk.update(0,true)
            const {x,z,wet,inside,blocked}=walk.info()
            if(!wet&&!inside&&!blocked&&Math.hypot(x-p[0],z-p[1])<.01){pose=p;break}
          }
          if(!pose)throw Error('Car pose rejected')
          await walk.terrain.loadStart(1220.49,-84.71,410)
          await __take.drain()
          walk.update(0,true)
          const car=walk.site.cars.find(c=>c.parking?.key==='1220.49/-89.71/0')
          if(!car)throw Error('No sedan')
          const {x,y,z,a,body,matrix}=car
          const {bins,receivers}=walk.motors
          const slot=receivers[0].slice(0,bins[0].count).indexOf(matrix)
          const g=bins[0].geometry,pos=g.getAttribute('position'),hits=[]
          for(let i=0;i<g.index.count;i+=3){
            const abc=[i,i+1,i+2].map(j=>g.index.getX(j))
            const [a,b,c]=abc.map(j=>[pos.getX(j),pos.getY(j),pos.getZ(j)])
            const edge=(u,v)=>u[0]*v[2]-u[2]*v[0]
            const w=[edge(b,c),edge(c,a),edge(a,b)]
            const d=w[0]+w[1]+w[2]
            if(!d||w.some(n=>n/d<0))continue
            hits.push({face:i/3,surface:g.getAttribute('_surface').getX(abc[0]),height:(w[0]*a[1]+w[1]*b[1]+w[2]*c[1])/d})
          }
          return {pose,x,y,z,a,body,slot,matrix:matrix.toArray(),hits:hits.sort((a,b)=>b.height-a.height).slice(0,2)}
        })
        console.log('car',JSON.stringify(car))
        writeFileSync(join(out,'vehicle.json'),JSON.stringify(car,null,2))
        c.cameras=[c.cameras[0],{id:'lot',type:'fixed',at:[1220.49,12,-89.71],angles:[0,Math.PI/2]},
          {id:'panel',type:'fixed',at:[1220.49,3.45,-89.71],angles:[0,Math.PI/2]}]
      }

      const instant=Date.parse('2026-'+(date==='roof'?'04-30':date)+'T12:00:00-04:00')
      const sample=await page.evaluate(async t=>{
        walk.clockQA.live()
        walk.clockQA.pin(t,'Clear')
        walk.update(0,true)
        await __take.drain()
        const s=walk.phenologyQA.service,env=walk.environmentQA.current()
        const keys=['canada-serviceberry','magnolia','ornamental-pear','redbud','harvest-gold','common-lilac','ivory-silk','linden']
        const profiles=keys.map(key=>{
          const {flower,petals,cover}=s.plant(key)
          return [flower,petals[0],cover]
        })
        const info=walk.info()
        if(t===Date.parse('2026-04-29T12:00:00-04:00')){
          for(const [march,want] of [[2,3/7],[-2,3/7],[0,1]]){
            walk.phenologyQA.setDepartures(march,0)
            if(Math.abs(s.plant(keys[0]).flower-want)>1e-7)throw Error('Shift mismatch')
          }
          for(const [hours,n] of [[0,0],[3,1],[24,8],[48,16],[72,24],[168,56],[216,56]]){
            const delta=s.between(keys[0],t,t+hours*3600000).petal
            if(Math.abs(delta*56-n)>1e-7)throw Error('Release mismatch')
          }
        }
        return {instant:s.current().instant,sky:env.sky,wind:env.wind,weather:[env.celsius,env.humidityPct,env.cloud,env.precipitation,env.rateMmH,env.storm],profiles,
          wet:info.wet,blocked:info.blocked,inside:info.inside}
      },instant)
      console.log(date,JSON.stringify(sample))
      assert.equal(sample.instant,instant)
      assert.equal(sample.sky,'Clear')
      assert.deepEqual(sample.wind,[0,0])
      assert.deepEqual(sample.weather,[15,60,0,'none',0,false])
      assert(!sample.blocked&&!sample.wet&&!sample.inside)
      const state=await page.evaluate(async views=>{
        await capture.region()
        await __take.drain()
        __take.animations(0)
        const seed=__take.seed
        for(const v of views)if(v.at)await __take.region(v.id,v.at[0],v.at[2])
        await __take.drain()
        __take.seed=seed
        const {crowd,traffic,chase}=walk
        return {seed,info:walk.info(),playerCamera:chase.camera.position.toArray(),views,
          people:crowd.selected.map(({id,x,y,z,a,action,route})=>[id,x,y,z,a,action,route?.tag,route?.phase,route?.time]),
          traffic:traffic.visible.map(({id,x,z,segment,s,velocity})=>[id,x,z,segment,s,velocity])}
      },c.cameras)
      const metrics={}
      for(const view of c.cameras){
        const {png,...cost}=await page.evaluate(draw,{view,tick:0})
        const path=join(out,date+'-'+view.id+'.png')
        if(png)writeFileSync(path,Buffer.from(png,'base64'))
        else await page.screenshot({path})
        metrics[view.id]=cost
        assert.equal(await page.evaluate(()=>walk.renderer.getContext().getError()),0)
      }
      if(date==='04-30'||date==='roof'){
        const bench=await page.evaluate(()=>{
          const gl=walk.renderer.getContext(),px=new Uint8Array(4),ms=[]
          for(let i=0;i<35;i++){
            const t=nativeNow()
            walk.render()
            gl.readPixels(480,270,1,1,gl.RGBA,gl.UNSIGNED_BYTE,px)
            if(i>=5)ms.push(nativeNow()-t)
          }
          ms.sort((a,b)=>a-b)
          return {median:ms[14],p95:ms[28],ms,calls:walk.renderer.info.render.calls,triangles:walk.renderer.info.render.triangles,
            size:[gl.drawingBufferWidth,gl.drawingBufferHeight],error:gl.getError()}
        })
        console.log('render',JSON.stringify(bench))
        assert.equal(bench.error,0)
      }
      writeFileSync(join(out,date+'.json'),JSON.stringify({state,site,sample,metrics},null,2))
    }
    assert.deepEqual(errors,[])
    await page.evaluate(()=>{__take.close();capture.dispose()})
  }finally{
    try{await browser?.close()}finally{server.kill()}
  }
})
