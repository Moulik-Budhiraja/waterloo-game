// From source: node tools/world/findings/davis-centre-aisle-contact/replay.mjs ../views
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {mkdirSync,writeFileSync} from 'node:fs'
import {resolve} from 'node:path'
import {chromium} from 'playwright-core'
import {withViewBuild} from '../../../build.mjs'
import {hallX,hallZ,davisWorld} from '../../../../src/davis-plan.ts'

const out=resolve(process.argv[2])
mkdirSync(out,{recursive:true})
await withViewBuild(out,async root=>{
  const server=spawn(process.execPath,['tools/server.mjs','--view-root',root],{env:{...process.env,HOST:'127.0.0.1',PORT:'0'},stdio:['ignore','pipe','inherit']})
  let browser
  try{
    const [line]=await once(server.stdout,'data')
    browser=await chromium.launch({channel:'chrome',args:['--mute-audio','--enable-gpu','--use-angle=metal']})
    const page=await browser.newPage({viewport:{width:1440,height:900}})
    page.on('pageerror',e=>console.error(e))
    await page.goto(line.toString().match(/http:\/\/127\.0\.0\.1:\d+\//)[0]+'?qa')
    await page.waitForFunction(()=>window.walk&&document.body.classList.contains('ready')&&getComputedStyle(document.querySelector('#loading')).opacity==='0',null,{timeout:90000})
    await page.evaluate(()=>{walk.freeze();walk.waterloo.set({sky:'Clear',minute:780})})
    for(const [name,s,from,target,offset,distance,angle,height] of [
      ['demo',-1,60.477,53.05,0,.84,Math.PI-.68,.64],
      ['wide',-1,46.281,53.05,0,3.1,Math.PI,1.25],
      ['mirror',1,46.281,55.67,.25,1.46,Math.PI+.44,.44],
      ['landing',1,59.5,60.5,0,2.48,.2,1.1]
    ]){
      const [start,end]=[from,target].map(x=>davisWorld(hallX(x,s),hallZ+offset))
      const trace=await page.evaluate(async({start,end,distance,angle,height})=>{
        const {go,p,phys,rooms,avatar,chase,life,update,render}=walk
        const yaw=Math.atan2(start[0]-end[0],start[1]-end[1])
        async function approach(enabled){
          await go(...start,yaw,.15)
          const rows=[]
          function tick(forward,d){
            p.tick(1/90,{right:0,forward,run:d>1.05,jump:false},yaw,phys)
            rooms.scan(p)
            chase.tick(1/90,p,phys)
            if(enabled)life.pose(p,avatar,phys,chase)
            else avatar.pose(p,(x,z)=>phys.height(x,z))
            rows.push([p.x,p.y,p.z,chase.camera.position.y,avatar.bones.Hips.position.y+p.y])
          }
          for(let i=0;i<600;i++){
            const d=Math.hypot(p.x-end[0],p.z-end[1])
            if(d<.045)break
            tick(1,d)
          }
          p.vx=p.vz=0
          for(let i=0;i<90;i++)tick(0,0)
          if(rooms.active?.l.b.ref!=='DC'||Math.hypot(p.x-end[0],p.z-end[1])>.06)throw Error(JSON.stringify(walk.info()))
          return rows
        }
        const before=await approach(false),rows=await approach(true)
        const delta=Math.max(...rows.map((row,i)=>Math.abs(row[3]-before[i][3])))
        if(delta>1e-5)throw Error('Camera height changed by '+delta)
        update(0,true)
        const camera=chase.camera
        camera.position.set(p.x+distance*Math.sin(yaw+angle),p.y+height,p.z+distance*Math.cos(yaw+angle))
        camera.lookAt(p.x,p.y+(distance<2?.32:.72),p.z)
        render()
        return rows
      },{start,end,distance,angle,height})
      console.log(name,trace.at(-1))
      writeFileSync(out+'/'+name+'.json',JSON.stringify(trace))
      await page.screenshot({path:out+'/'+name+'.jpg',quality:94})
    }
  }finally{try{await browser?.close()}finally{server.kill()}}
})
