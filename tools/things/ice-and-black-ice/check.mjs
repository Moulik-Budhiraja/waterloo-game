// Use a fresh output directory outside source and one location per process (E, P, R or D).
import {roadChecks,drive,audit} from "./roads.mjs"
import {pedestrians,recovery} from './pedestrians.mjs'
import {withViewBuild} from '../../build.mjs'
import {select} from '../capture-harness/schema.mjs'
import {prime,settle,draw} from '../../../src/things/capture-harness/browser.mjs'
import {chromium} from 'playwright-core'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {resolve,join,sep} from 'node:path'
import {mkdirSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'

import {createCanvas,loadImage} from '@napi-rs/canvas'

async function difference(one,two){
  const canvas=createCanvas(960,540),ctx=canvas.getContext('2d')
  async function read(path){
    ctx.drawImage(await loadImage(path),0,0)
    return ctx.getImageData(0,0,960,540).data
  }
  const a=await read(one),b=await read(two)
  let max=0,pixels=0
  for(let i=0;i<a.length;i+=4){
    const d=Math.max(Math.abs(a[i]-b[i]),Math.abs(a[i+1]-b[i+1]),Math.abs(a[i+2]-b[i+2]))
    max=Math.max(max,d);if(d)pixels++
  }
  return {max,pixels}
}

const dir=resolve(process.argv[2])
assert(!dir.startsWith(process.cwd()+sep))
mkdirSync(dir)
const c=select('design/specs/capture-harness.md','quad')
Object.assign(c,{ticks:2,inputs:[],stills:[0],level:'ground',sky:'Clear',when:'2026-01-15T13:00:00-05:00',seed:17})
assert.ok(['E','P','R','D'].includes(process.argv[3]),'Pass E, P, R or D after the output path')
const rows=[
  ['R',[76,-300,.68,.32],[76,34,-285],[0,1.107149]],
  ['D',[960,474,.812,.24],[960,14,484],[0,1.08]],
  ['E',[165.0124,-371.311,1.4,.16],[169.0124,13.002,-366.311],[.59,.47]],
  ['P',[30.577515,-50.409903,-.08,.27],[33,10,-48],[.34,.78]],
]
await withViewBuild(dir,async root=>{
  const server=spawn(process.execPath,['tools/server.mjs','--view-root',root],{
    env:{...process.env,HOST:'127.0.0.1',PORT:'0'},stdio:['ignore','pipe','inherit']})
  let browser
  try{
    const [line]=await once(server.stdout,'data')
    browser=await chromium.launch({channel:'chrome',headless:true,args:['--mute-audio','--enable-gpu','--js-flags=--expose-gc','--disable-dev-shm-usage']})
    const page=await browser.newPage({viewport:{width:960,height:540},deviceScaleFactor:1,locale:'en-CA',timezoneId:'America/Toronto'})
    const errors=[]
    page.on('pageerror',e=>{console.error(e);errors.push(String(e))})
    page.on('console',m=>{if(m.type()==='error')console.error(m.text().slice(0,1200))})
    await page.route('**/conditions',r=>r.fulfill({json:{clock:Date.parse(c.when),report:null}}))
    await page.addInitScript(prime,c)
    console.log('Opening game view',Date.now())
    await page.goto(line.toString().match(/http:\/\/127\.0\.0\.1:\d+\//)[0]+'?qa')
    console.log('Waiting for ready',Date.now())
    const status=setInterval(()=>page.evaluate(()=>[document.body.className,document.querySelector('#status')?.textContent])
      .then(state=>console.log('Loading',state)).catch(()=>{}),15000)
    status.unref()
    await page.waitForFunction(()=>{
      if(!document.querySelector('#retry').hidden)throw Error(document.querySelector('#status').textContent)
      return window.walk&&document.body.classList.contains('ready')&&getComputedStyle(document.querySelector('#loading')).opacity==='0'
    },null,{timeout:120000})
    clearInterval(status)
    console.log('Ready',Date.now())
    for(const [id,pose,at,angles] of rows){
      if(process.argv[3]!==id)continue
      const start=await page.evaluate(settle,{...c,pose})
      console.log(id,start)
      const views=[c.cameras[0],{id:'wide',type:'fixed',at,angles}]
      if(id==='P')views.push({id:'shoe',type:'fixed',at:[29.8,4.65,-55.1],angles:[-2.334,.58]})
      if(id==='E')views.push({id:'high',type:'fixed',at:[165.0124,126.002,-356.311],angles:[0,1.44]})

      if(process.argv[4]==='car'){
        await drive(page,dir,pose,views)
        await page.evaluate(()=>__take.close())
        continue
      }
      const checks=[]
      for(const rain of id==='E'&&process.argv[4]!=='recovery'?(process.argv[4]==='pedestrians'?[false,true]:[true,false]):[false]){
        const label=id+(rain?'Glaze':'Clear')
        const samples=await page.evaluate(async({id,rain})=>{
          const env=walk.environmentQA
          env.release()
          walk.waterloo.set({sky:rain?'Rain':'Clear',minute:780})
          const global={wind:[0,0],celsius:rain?-2:0,humidityPct:100,precipitation:rain?'freezingRain':'none',rateMmH:rain?4:0}
          await capture.prepare({'environment-state':{global}},17)
          env.refresh()
          walk.update(0,true)
          await __take.drain()
          const weather=rain?'Glaze':'Clear'
          await capture.prepare({'surface-weather-layer':{row:weather},'ice-and-black-ice':{letter:id,weather}},17)
          await capture.ready(['environment-state/published','surface-weather-layer/committed','ice-and-black-ice/committed'])
          const q=walk.iceQA
          if(id==='D'||id==='R'){
            const h=walk.plan.terrain.surfaces.groundAt(...(id==='D'?[960,474,'deck-2']:[76,-300]))
            return [{hit:h,ice:q.probe(h),feel:walk.groundFeel.at(h)}]
          }
          const points=id==='E'?[[165.0124,-371.311],[160.98249,-378.7517]]:[[q.trace().shoe.x,q.trace().shoe.z]]
          return points.map(([x,z])=>{
            const h=walk.plan.terrain.surfaces.groundAt(x,z)
            return {hit:h,ice:q.probe(h),feel:walk.groundFeel.at({x,y:h.y,z})}
          })
        },{id,rain})
        const frame=await page.evaluate(async views=>{
          await capture.region()
          for(const v of views)if(v.at)await __take.region(v.id,v.at[0],v.at[2])
          await __take.drain()
          __take.animations(0)
          return {eye:walk.chase.camera.position.toArray(),seed:__take.seed,ice:walk.iceQA.trace(),
            people:walk.crowd.selected.map(p=>[p.id,p.x,p.y,p.z,p.action,p.route?.phase]),
            traffic:walk.traffic.visible.map(v=>[v.id,v.x,v.z,v.velocity])}
        },views)
        console.log(label,samples.map(({ice,feel})=>[ice.part,ice.E,ice.G,feel.response]))
        const out={samples,frame,draws:{}}
        const save=()=>writeFileSync(join(dir,label+'.json'),JSON.stringify(out,null,2)+'\n')
        save()
        if(['scan','reverse'].includes(process.argv[4])){
          await audit(page,dir,process.argv[4]==='reverse')
          break
        }
        if(id==='D'||id==='R'){
          out.road=await roadChecks(page,id)
          console.log('Phase witnesses',out.road.rows)
          save()
        }
        if(process.argv[4]==='recovery'){
          await recovery(page,dir,pose,views)
          break
        }
        if(id==='E'&&!rain){
          out.pool=await page.evaluate(async()=>{
            const q=walk.iceQA,p=walk.plan.terrain.surfaces.groundAt(165.0124,-371.311)
            const result=[]
            for(const f of [{relief:Array(8).fill(.00199)},{relief:Array(8).fill(.002)},{L:2,contactC:-4}]){
              q.force(f);await q.ready();result.push(q.probe(p))
            }
            q.advanceFilm(7200);await q.ready();result.push(q.probe(p))
            for(const f of [{T:.5},{pin:0},{T:0,pin:null}]){
              q.force(f);await q.ready();result.push(q.probe(p))
            }
            let rejected=false
            try{q.force({L:1001})}catch{rejected=true}
            const failed=q.fault('bind'),fallback=q.probe(p)
            q.stop();q.stop()
            const stopped=q.stats()
            q.restart();await q.ready()
            const late=q.fault('late')
            q.fault('checkpoint')
            const retry=[q.saveReload(),q.saveReload()]
            return {result,rejected,failed,fallback,stopped,late,retry,restored:q.probe(p),trace:q.trace()}
          })
          console.log('pool',out.pool.result.map(v=>[v.pool,v.I,v.H]),out.pool.trace)
          save()
          out.cells=await page.evaluate(async()=>{
            const q=walk.iceQA
            q.reset('E','Clear')
            q.shadeRay('clear')
            q.force({bounds:[163,-373.25,167,-369.25],I:.25})
            await q.ready()
            return Array.from({length:25},(_,i)=>{
              const h=walk.plan.terrain.surfaces.groundAt(164.375+.25*(i%5),-371.875+.25*Math.floor(i/5))
              return [h.part,q.probe(h).H,walk.surfaceWeatherQA.worldDiagnostic(h).ice]
            })
          })
          save()
          assert.ok(out.cells.every(([,a,b])=>a===1&&Math.abs(b-1)<.005))
        }
        if(id==='P'){
          out.outlet=await page.evaluate(async()=>{
            const q=walk.iceQA
            const {shoe}=q.trace(),p=walk.plan.terrain.surfaces.groundAt(shoe.x,shoe.z)
            const heat={reserve:.0625,contactC:-4,roofC:4}
            q.force({...heat,connected:false});q.advanceFilm(3600)
            const disconnected=q.trace()
            q.reset('P','Clear');q.force(heat)
            const flow=q.advanceFilm(3600),wet=q.probe(p)
            const frozen=q.advanceFilm(3600)
            await q.ready()
            const ice=q.probe(p)
            const r={instant:frozen.instant,id:'tip',point:p,part:p.part,material:'pavers',level:'ground',lengthMm:6.25,phase:'liquid'}
            const receipts=[q.acceptMelt(r),q.acceptMelt(r)]
            const balance=q.trace()
            return {disconnected,flow,wet,frozen,ice,receipts,balance}
          })
          console.log('outlet',out.outlet.flow,out.outlet.ice.I,out.outlet.receipts)
          save()
        }
        if(id==='E'&&!rain&&process.argv[4]==='pedestrians'){
          await page.evaluate(()=>window.gc?.())
          await pedestrians(page,dir,pose,views)
        }
        for(const view of views){
          const records={}
          // Warm both states at this camera, including exposure, roof and
          // precipitation targets, before counting any lens work.
          for(const mode of id==='R'||id==='D'?['auto','auto']:['auto','disabled']){
            await page.evaluate(async mode=>{
              walk.iceQA.detail(mode)
              await walk.iceQA.ready()
            },mode)
            await page.evaluate(draw,{view,tick:0,control:true})
          }
          for(const mode of id==='R'||id==='D'?['auto','constrained','full']:['disabled','auto','constrained','full']){
            await page.evaluate(async mode=>{
              const q=walk.iceQA
              q.detail(mode);await q.ready()
              const r=walk.renderer,before=r.render,lens=walk.lens.draw
              let inside=false,passes=0
              walk.lens.draw=function(...args){inside=true;try{return lens.apply(this,args)}finally{inside=false}}
              r.render=function(...args){if(!inside)passes++;return before.apply(this,args)}
              window.finishIce=()=>{
                r.render=before;walk.lens.draw=lens
                return {passes,stats:q.stats(),gl:r.getContext().getError()}
              }
            },mode)
            const {png,...counts}=await page.evaluate(draw,{view,tick:0})
            const record={...counts,...await page.evaluate(()=>finishIce())}
            const file=join(dir,[label,view.id,mode].join('-')+'.png')
            if(png)writeFileSync(file,Buffer.from(png,'base64'))
            else await page.screenshot({path:file})
            records[mode]=record
            if(mode==='auto')console.log(view.id,record)
            if(mode==='constrained'||mode==='full')record.diff=await difference(file,file.replace('-'+mode+'.png','-auto.png'))
          }
          out.draws[view.id]=records
          save()
        }
        if(id==='E'&&!rain&&process.argv[4]==='cost'){
          out.flight={}
          for(const mode of ['auto','constrained','full']){
            const data=await page.evaluate(async mode=>{
              const q=walk.surfaceWeatherQA
              walk.iceQA.detail(mode)
              q.mode(true,mode)
              await q.ready()
              return q.flight()
            },mode)
            const path=join(dir,'flight-'+mode+'.png')
            writeFileSync(path,Buffer.from(data,'base64'))
            out.flight[mode]=await difference(join(dir,'flight-auto.png'),path)
            save()
            assert.ok(out.flight[mode].max<=1)
          }
        }
        out.probes=await page.evaluate(async({samples,rain})=>{
          const q=walk.iceQA
          const reads=samples.map(({hit})=>({cpu:q.probe(hit),gpu:walk.surfaceWeatherQA.worldDiagnostic(hit)}))
          const glaze=[]
          if(rain){
            q.force({bare:true})
            for(const seconds of [60,60,600,300,300]){
              if(seconds===600)q.force({air:{precipitation:'none',rateMmH:0,celsius:0}})
              if(seconds===300)q.force({air:{celsius:4}})
              glaze.push(q.advanceFilm(seconds));await q.ready()
            }
          }
          q.stop()
          const stopped=q.stats()
          q.restart()
          return {reads,glaze,stopped}
        },{samples,rain})
        save()
        console.log('readback',out.probes.reads.map(v=>[v.cpu.H,v.gpu.ice]))
        checks.push(()=>{
          for(const records of Object.values(out.draws))for(const r of Object.values(records)){
            for(const k of ['calls','triangles','draws','passes'])assert.equal(r[k],(records.disabled??records.auto)[k])
            assert.equal(r.gl,0)
            assert.ok(!r.diff||r.diff.max<=1)
            assert.ok(r.stats.bytes<=8388608)
          }
          assert.equal(out.probes.stopped.bytes,0)
          for(const {cpu,gpu} of out.probes.reads)assert.ok(Math.abs(cpu.H-gpu.ice)<.005,
            'CPU '+cpu.H+' GPU '+gpu.ice+' on '+cpu.part)
          if(rain){
            assert.deepEqual(samples.map(v=>v.ice.E),[1,0])
            assert.ok(Math.abs(samples[0].ice.G-.999756367)<.00001)
            assert.deepEqual(samples.map(v=>v.feel.response),[.15,1])
            assert.deepEqual(out.probes.glaze.map(v=>v.glaze),[.5,1,1,.5,0])
            assert.ok(out.probes.glaze.every(v=>v.covered===0))
          }else if(id==='P'){
            const {flow,disconnected,ice,receipts,balance}=out.outlet
            assert.equal(flow.received,.0625)
            assert.equal(disconnected.received,0)
            assert.equal(ice.J,1)
            assert.deepEqual(receipts,['accepted','duplicate'])
            assert.ok(Math.abs(balance.error)<1e-8)
          }else if(id==='E'){
            const {result,rejected,late,retry,restored,stopped}=out.pool
            assert.equal(result[0].pool,null)
            assert.ok(result[1].pool)
            assert.deepEqual(result.slice(3).map(v=>v.H),[1,.5,0,1])
            assert.ok(rejected&&!late&&stopped.channels===0&&restored.I===2)
            assert.deepEqual(retry,[false,true])
          }
        })
      }
      if(id==='R'&&process.argv[4]==='brakes')await drive(page,dir,pose,views)
      if(id==='D'){
        const result=await page.evaluate(async pose=>{
          const q=walk.iceQA,g=walk.plan.terrain.surfaces
          const before=q.probe(g.groundAt(960,474,'deck-2'))
          const terrain=walk.terrain
          terrain.drop(terrain.tiles.get('3_1'))
          const absent=!g.groundAt(960,474,'deck-2')
          await terrain.load(3,1)
          await __take.drain()
          await q.ready()
          return {before,absent,after:q.probe(g.groundAt(960,474,'deck-2'))}
        },pose)
        writeFileSync(join(dir,'travel.json'),JSON.stringify(result,null,2)+'\n')
        assert.ok(result.absent&&result.before.I===result.after.I&&result.before.triangle===result.after.triangle)
      }
      if(id==='P'||['pedestrians','cost'].includes(process.argv[4])){
        const {png,records}=await page.evaluate(()=>walk.surfaceWeatherQA.rig())
        writeFileSync(join(dir,'bench.png'),Buffer.from(png,'base64'))
        writeFileSync(join(dir,'bench.json'),JSON.stringify(records,null,2)+'\n')
      }
      await page.evaluate(()=>{walk.environmentQA.release();__take.close()})
      for(const verify of checks)verify()
    }
    await page.evaluate(()=>capture.dispose())
    assert.deepEqual(errors,[])
  }finally{
    try{await browser?.close()}finally{if(server.exitCode===null){const done=once(server,'exit');server.kill();await done}}
  }
})
