// Run from the source root. Pass an empty output directory outside source.
import {withViewBuild} from '../../../build.mjs'
import {select} from '../../../things/capture-harness/schema.mjs'
import {prime,settle,boundary,draw} from '../../../../src/things/capture-harness/browser.mjs'
import {insideWorld} from '../../../../src/geo.ts'
import {davisWorld,dcYaw} from '../../../../src/davis-plan.ts'
import {edition} from '../../../../src/things/events-calendar/catalogue.ts'
import {chromium} from 'playwright-core'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {join,resolve,sep} from 'node:path'
import {load} from '../../wishlist.mjs'
import {mkdirSync,readFileSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'

const out=resolve(process.argv[2])
assert(!out.startsWith(process.cwd()+sep)&&out!==process.cwd())
mkdirSync(out)
const data=name=>JSON.parse(readFileSync('public/assets/'+name+'.json'))
const campus=data('campus'),town=data('population'),sessions=edition(2026)
const count=rows=>Object.fromEntries(Object.entries(rows).map(([k,v])=>[k,v.length]))
const {streets,areas,tiles,rooms,shops,blocks}=campus
const audit={date:campus.date,...count({streets,areas,tiles,rooms,shops,blocks,sessions,
  levels:Object.keys(data('assembly')),
  markets:sessions.filter(r=>r.site==='market'),games:sessions.filter(r=>r.site==='aud'),
  households:town.households,people:town.people}),types:{},examples:[],support:{}}
for(const s of streets)audit.types[s.type]=(audit.types[s.type]??0)+1
for(const r of sessions)if(['market','aud'].includes(r.site)&&/10-(03|16)|12-(23|26)/.test(r.date))
  audit.examples.push([r.date,r.site,r.start,r.end,r.peak,r.parcel])
for(const [x,z] of [[1559.16,648.62],[3988.51,1980.51],[4717.22,2462],[6000.45,2597.55]]){
  const tile=[x,z].map(v=>Math.floor(v/256)).join('_')
  audit.support[tile]={listed:tiles.includes(tile),playable:insideWorld(x,z)}
}
const sample=JSON.parse(readFileSync(new URL('tutte.json',import.meta.url)))
const byDate={}
for(const [t,n,uptime,ok] of sample.rows){
  assert(Number.isInteger(n)&&n>=0&&uptime>=80&&ok)
  const day=t.slice(0,10)
  ;(byDate[day]??=[]).push(n)
}
audit.tutte=Object.entries(byDate).map(([day,n])=>{
  assert.equal(n.length,6)
  return [day,...n,n.slice(2).reduce((a,b)=>a+b,0)]
})
audit.consumers=load().filter(t=>t.deps.includes('ambient-population-density')).map(t=>t.id)
console.log(JSON.stringify(audit))
const mode=process.argv[3]??'campus'
if(mode==='inventory')process.exit()
assert(['campus','calendar'].includes(mode))
const base=select('design/specs/capture-harness.md','quad')
const c={...base,when:'2026-10-06T10:00:00-04:00',ticks:60,inputs:[],stills:[0],level:'ground'}
const views=c.cameras
const dc=[...davisWorld(38.514,-44),dcYaw,.12]
const pathPose=[-18.775,-362.65,2.535,.16]
const cases=[
  ['quad','10-06T10:00'],['rain','10-06T10:00','Rain'],['clear','10-06T10:00'],
  ['night','08-23T03:00'],['reading','10-13T10:00'],['hall','10-06T09:55','Clear',dc],
  ['tutte','10-06T10:00','Clear',pathPose],['uptown','07-17T19:00'],['holiday','12-23T10:00'],['closed','12-26T10:00'],
  ['market','10-03T10:00'],['noon','10-06T12:00'],['east','10-16T21:32'],['snow','10-06T10:00','Snow'],['return','10-06T10:00']
]
// Dates with unsupported city destinations use the quad as the control view.
const rows=[]
const subset=mode==='campus'?cases.slice(0,7):cases.slice(7)
let walkEnd
await withViewBuild(out,async root=>{
  const server=spawn(process.execPath,['tools/server.mjs','--view-root',root],{
    env:{...process.env,HOST:'127.0.0.1',PORT:'0'},stdio:['ignore','pipe','inherit']})
  let browser
  try{
    const [line]=await once(server.stdout,'data')
    browser=await chromium.launch({channel:'chrome',headless:true,args:['--mute-audio','--enable-gpu',
      '--disable-accelerated-2d-canvas','--disable-gpu-rasterization','--use-angle=metal']})
    const page=await browser.newPage({viewport:{width:960,height:540},deviceScaleFactor:1,locale:'en-CA',timezoneId:'America/Toronto'})
    const errors=[]
    page.on('pageerror',e=>{console.error(e);errors.push(String(e))})
    await page.route('**/conditions',r=>r.fulfill({json:{clock:Date.parse(c.when),report:null}}))
    await page.addInitScript(prime,c)
    await page.goto(line.toString().match(/http:\/\/127\.0\.0\.1:\d+\//)[0]+'?qa')
    await page.waitForFunction(()=>{
      if(!document.querySelector('#retry').hidden)throw Error(document.querySelector('#status').textContent)
      return window.walk&&document.body.classList.contains('ready')&&getComputedStyle(document.querySelector('#loading')).opacity==='0'
    },null,{timeout:90000})
    await page.evaluate(settle,c)
    for(const [name,when,sky='Clear',pose=c.pose] of subset){
      const instant=Date.parse('2026-'+when+(when.startsWith('12')?':00-05:00':':00-04:00'))
      const current=await page.evaluate(async({instant,sky,pose,dc})=>{
        const w=walk,[x,z,yaw,pitch]=pose
        w.clockQA.pin(instant,sky)
        if(!await w.go(...pose))throw Error('Failed travel')
        if(dc){
          const r=w.rooms.load(w.plan.layouts.find(l=>l.b.ref==='DC'),1)
          await r.ready
          w.rooms.enter(r);w.p.teleport(x,r.y,z,yaw);w.chase.place(yaw,pitch)
        }
        await __take.drain()
        w.update(0,true)
        const s=w.environmentQA.current(),p=w.info(),r=w.clockQA.live().at(instant)
        return {pose:[p.x,p.y,p.z],blocked:p.blocked,inside:p.inside,level:w.rooms.active?.level,
          phase:r.phase,sky:w.waterloo.value.sky,instant:s.instant,rate:s.rateMmH}
      },{instant,sky,pose,dc:name==='hall'})
      const cameras=structuredClone(views)
      if(name==='hall'){
        const [x,z]=davisWorld(38.514,-40)
        cameras[1]={id:'wide',type:'fixed',at:[x,7.065,z],angles:[dcYaw,.21]}
      }
      if(name==='tutte')cameras[1]={id:'wide',type:'fixed',at:[-14.775,current.pose[1]+6,-368.41],angles:[2.535,.55]}
      const take=async tick=>{
        assert.deepEqual(errors,[])
        const state=await page.evaluate(boundary,{tick,views:cameras})
        const agents=await page.evaluate(()=>walk.crowd.selected.filter(r=>r.actor?.person.group.visible).length)
        const row={name,tick,...current,player:state.player,selected:state.actors.people.length,enabled:agents,views:[]}
        for(const view of cameras){
          const {png,calls,triangles}=await page.evaluate(draw,{view,tick})
          row.views.push({id:view.id,at:state.cameras[view.id].at,calls,triangles})
          const path=join(out,name+'-'+tick+'-'+view.id+'.png')
          if(png)writeFileSync(path,Buffer.from(png,'base64'))
          else await page.screenshot({path})
        }
        if(tick===60&&name!=='tutte'){
          const {x,z,activity}=state.player
          assert.equal(activity,'idle')
          walkEnd??=[x,z]
          assert(Math.hypot(x-walkEnd[0],z-walkEnd[1])<.01)
        }
        rows.push(row)
        console.log(name,tick,JSON.stringify(row))
      }
      if(name==='hall')assert.equal(current.level,1)
      assert.deepEqual(errors,[])
      await take(0)
      assert.equal(current.instant,instant);assert.equal(current.sky,sky);assert(!current.blocked)
      if(['quad','rain','clear','tutte'].includes(name)){
        await page.keyboard.down('w')
        await page.evaluate(()=>{for(let i=1;i<30;i++)__take.advance(i)})
        await take(30)
        await page.keyboard.up('w')
        await page.evaluate(()=>{for(let i=31;i<60;i++)__take.advance(i)})
        await take(60)
      }
    }
    await page.evaluate(()=>{__take.close();capture.dispose()})
    assert.deepEqual(errors,[])
    writeFileSync(join(out,'baseline.json'),JSON.stringify({audit,c,rows},null,2))
  }finally{
    try{await browser?.close()}finally{if(server.exitCode===null){const done=once(server,'exit');server.kill();await done}}
  }
})
