// Baseline evidence only. Run from source with a new output path outside source.
import assert from 'node:assert/strict'
import {writeFileSync} from 'node:fs'
import {join} from 'node:path'
import {game} from '../../../things/performance-budget/session.mjs'
import {cases} from '../../../things/performance-budget/cases.mjs'
import {destination} from '../../../things/performance-budget/probe.mjs'

const touch=process.argv[3]==='--touch'
const out=destination(process.argv[2])
const university=[509.08,-265.14,Math.PI,-.15],columbia=[-539.32,-414.91,0,-.15]
const scenes={
 U:[university,[513,32,-309],[524,17,-269]],
 C:[columbia,[-511,46,-387],[-519,24,-428]],
 R:[university,[535,27,-233],[524,17,-269]],
 M:[[510.08,-265.14,Math.PI,-.15],[513,32,-309],[524,17,-269]]
}
await game(out,async open=>{
 for(const [id,[pose,at,to]] of Object.entries(scenes)){
  const night=id==='R'
  const c={...cases[touch?1:0],id:'utility-'+id.toLowerCase(),pose,viewport:touch?[844,390]:[960,540],
   sky:night?'Rain':'Clear',when:night?'2026-10-06T21:00:00-04:00':'2026-10-06T13:00:00-04:00',
   ticks:210,inputs:[],wait:['game','fonts','terrain','pose','level-of-detail/settled']}
  await open(c,'images',async ({page,start})=>{
   const report=await page.evaluate(async({id,at,to,university})=>{
    await walk.materialQA.settled()
    await __take.drain()
    const [tx,tz]=id==='C'?[-539.32,-418.31]:[509.08,-261.74]
    const [u,v,w]=at.map((n,i)=>n-to[i])
    const views=[{id:'normal',type:'player'},
     {id:'wide',type:'fixed',at,angles:[Math.atan2(u,w),Math.atan2(v,Math.hypot(u,w))]}]
    const row=await sampleBoundary({tick:0,views})
    const images={},points=[]
    budgetMeter.begin()
    for(const view of views){
     const {png}=sampleView({view,tick:0})
     const {calls,triangles}=budgetMeter.finish()
     images[view.id]={calls,triangles,png:png||walk.renderer.domElement.toDataURL().split(',')[1]}
    }
    const hits=walk.phys.outdoor.grid.at(tx,tz).filter(e=>Math.hypot(e.a[0]-tx,e.a[1]-tz)<.005)
     .map(e=>[e.a,e.r,e.base,e.top])
    const {p}=walk
    const press=(state,code)=>dispatchEvent(new KeyboardEvent('key'+state,{code}))
    for(let t=1;t<=210;t++){
     if(t===1)press('down','KeyW')
     if(t===121){
      if(id==='R')dispatchEvent(new Event('blur'))
      else press('up','KeyW')
     }
     if(t===151)press('down','KeyS')
     if(t===181)press('up','KeyS')
     __take.advance(t)
     points.push([t,p.x,p.y,p.z,Math.hypot(p.x-tx,p.z-tz),[...walk.controls.keys]])
    }
    let flight
    if(id==='C'){
     const [x,z,yaw,pitch]=university
     let active=true,tick=210
     const from=[p.x,p.z],trace=[]
     budgetMeter.finish()
     const trip=walk.travel(0,{x,z,yaw,pitch}).finally(()=>{active=false})
     while(active){
      await new Promise(requestAnimationFrame)
      const {calls,triangles}=budgetMeter.finish()
      trace.push([walk.chase.camera.position.y,calls,triangles])
      if(active)__take.advance(++tick)
     }
     await trip
     flight={from,to:[p.x,p.z],peak:[0,1,2].map(i=>Math.max(...trace.map(r=>r[i])))}
    }
    return {env:row.environment,at:row.cameras.normal.at,wide:views[1].angles,hits,images,flight,
     first:points.find(r=>r[4]<.474001)??null,min:Math.min(...points.map(r=>r[4])),
     samples:[60,120,121,150,180,210].map(t=>points[t-1])}
   },{id,at,to,university})
   for(const [key,img] of Object.entries(report.images)){
    writeFileSync(join(out,id+'-'+key+'.png'),Buffer.from(img.png,'base64'))
    delete img.png
   }
   writeFileSync(join(out,id+'.json'),JSON.stringify({start,report},null,2)+'\n')
   console.log(id,report.images,report.first,report.min,report.flight)
   assert.equal(report.hits.length,1)
   assert.equal(report.hits[0][1],.174)
   assert.equal(report.env.sky,c.sky)
   assert.equal(report.env.minute,night?1260:780)
   assert.equal(report.samples[2][5].length,0)
   if(id==='M'){
    assert.equal(report.first,null)
    assert.ok(report.min>=1-.001)
   }else{
    assert.ok(Math.abs(report.min-.474)<.001)
    assert.ok(report.samples.at(-1)[4]>1)
   }
   if(id==='C'){
    assert.deepEqual(report.flight.to,university.slice(0,2))
    const [x,z]=report.flight.from
    const distance=Math.hypot(x-university[0],z-university[1])
    assert.ok(Math.abs(report.flight.peak[0]-Math.min(545,370+.16*distance))<.001)
   }
  })
 }
})
